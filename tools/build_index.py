#!/usr/bin/env python3
"""Build content/takes.json from the Markdown posts in content/take/.

Usage (from the project root):
    python tools/build_index.py

Each post is a .md file that starts with a front matter block:

    ---
    title: Post title            (required)
    date: 2026-12-10             (optional, YYYY-MM-DD)
    game: League of Legends      (optional)
    summary: Short card text.    (optional)
    image: my-image.webp         (optional, file name inside assets/take/)
    alt: Image description       (optional, alt text for the image)
    label: Example article       (optional, small extra label on the card)
    ---

The file name (without .md) is the post address: worlds-finals.md is
opened as article.html?a=worlds-finals. Only the Python standard library is used.
"""
import json
import re
import sys
from datetime import datetime
from pathlib import Path

# Project paths, resolved relative to this script so it works from any folder.
ROOT = Path(__file__).resolve().parent.parent
POSTS_DIR = ROOT / "content" / "take"
IMAGES_DIR = ROOT / "assets" / "take"
OUTPUT = ROOT / "content" / "takes.json"

# Allowed formats for slugs and image file names.
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
IMAGE_RE = re.compile(r"^[A-Za-z0-9_-]+\.(?:webp|png|jpe?g|avif|svg)$", re.IGNORECASE)
KNOWN_KEYS = {"title", "date", "game", "summary", "image", "alt", "label"}


def read_front_matter(path):
    """Return the front matter of a post as a dict, or None if it is missing."""
    text = path.read_text(encoding="utf-8-sig").replace("\r\n", "\n").replace("\r", "\n")
    lines = text.split("\n")
    if not lines or lines[0].strip() != "---":
        return None
    data = {}
    for line in lines[1:]:
        if line.strip() == "---":
            return data
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        key, sep, value = line.partition(":")
        if not sep:
            continue
        value = value.strip()
        # Remove one pair of matching quotes around a value, if present.
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        data[key.strip().lower()] = value
    return None  # The closing --- line was never found.


def main():
    errors, warnings, posts = [], [], []

    if not POSTS_DIR.is_dir():
        print(f"ERROR: folder not found: {POSTS_DIR}")
        return 1

    for path in sorted(POSTS_DIR.glob("*.md")):
        name = path.name
        slug = path.stem
        if not SLUG_RE.match(slug):
            errors.append(f"{name}: file name must use only lowercase letters, digits and hyphens.")
            continue

        meta = read_front_matter(path)
        if meta is None:
            errors.append(f"{name}: missing or unclosed front matter block (--- ... ---).")
            continue

        for key in meta:
            if key not in KNOWN_KEYS:
                warnings.append(f"{name}: unknown field '{key}' is ignored.")

        title = meta.get("title", "").strip()
        if not title:
            errors.append(f"{name}: 'title' is required.")
            continue

        date = meta.get("date", "").strip()
        if date:
            try:
                datetime.strptime(date, "%Y-%m-%d")
            except ValueError:
                errors.append(f"{name}: 'date' must be a real date in YYYY-MM-DD format.")
                continue

        image = meta.get("image", "").strip()
        if image:
            if not IMAGE_RE.match(image):
                errors.append(f"{name}: 'image' must be a file name like my-image.webp (no folders).")
                continue
            if not (IMAGES_DIR / image).is_file():
                errors.append(f"{name}: image file not found: assets/take/{image}")
                continue

        if not meta.get("summary", "").strip():
            warnings.append(f"{name}: no 'summary', the card will show no text.")

        posts.append({
            "slug": slug,
            "title": title,
            "date": date,
            "game": meta.get("game", "").strip(),
            "summary": meta.get("summary", "").strip(),
            "image": f"assets/take/{image}" if image else "",
            "alt": meta.get("alt", "").strip(),
            "label": meta.get("label", "").strip(),
        })

    for message in warnings:
        print(f"WARNING: {message}")
    if errors:
        for message in errors:
            print(f"ERROR: {message}")
        print("Nothing was written. Fix the errors above and run the script again.")
        return 1

    # Newest first; posts without a date are listed last.
    posts.sort(key=lambda post: (post["date"], post["slug"]), reverse=True)
    OUTPUT.write_text(json.dumps({"posts": posts}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OK: wrote {len(posts)} post(s) to {OUTPUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
