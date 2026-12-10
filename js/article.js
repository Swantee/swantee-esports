// Load and render a Swantee's Take post (Markdown with front matter) without injecting raw HTML.
(() => {
  "use strict";

  const articleRoot = document.querySelector("#article-content");
  if (!articleRoot) return;

  // Convert a small, deliberately limited Markdown subset into safe DOM nodes.
  const renderMarkdown = (source, root) => {
    const lines = source.replace(/\r\n?/g, "\n").split("\n");
    let paragraph = [];
    let list = null;

    // Render inline links and emphasis using text nodes and DOM elements.
    const appendInline = (parent, text) => {
      const pattern = /(!\[[^\]]*\]\([^\s)]+\)|\[[^\]]+\]\([^\s)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
      let cursor = 0;
      for (const match of text.matchAll(pattern)) {
        parent.append(document.createTextNode(text.slice(cursor, match.index)));
        const token = match[0];
        let element;
        if (token.startsWith("![")) {
          const parts = token.match(/^!\[([^\]]*)\]\(([^\s)]+)\)$/);
          element = document.createElement("img");
          element.alt = parts[1];
          element.loading = "lazy";
          // Only local relative image paths are accepted from Markdown content.
          if (/^(assets\/|\.\.\/assets\/)/i.test(parts[2])) {
            // Resolve article-folder image paths from the website root page.
            element.src = parts[2].startsWith("../assets/") ? parts[2].slice(3) : parts[2];
          } else {
            element.alt = `${parts[1]} (image unavailable)`;
          }
        } else if (token.startsWith("[")) {
          const parts = token.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/);
          element = document.createElement("a");
          element.textContent = parts[1];
          // Permit only relative links and standard web links in article content.
          if (/^(https?:\/\/|\.\.?\/|#)/i.test(parts[2])) {
            element.href = parts[2];
            if (/^https?:\/\//i.test(parts[2])) {
              element.rel = "noopener noreferrer";
            }
          } else {
            element.textContent = `${parts[1]} (link unavailable)`;
          }
        } else if (token.startsWith("**")) {
          element = document.createElement("strong");
          element.textContent = token.slice(2, -2);
        } else {
          element = document.createElement("em");
          element.textContent = token.slice(1, -1);
        }
        parent.append(element);
        cursor = match.index + token.length;
      }
      parent.append(document.createTextNode(text.slice(cursor)));
    };

    // Flush accumulated paragraph text before starting a new block.
    const flushParagraph = () => {
      if (!paragraph.length) return;
      const element = document.createElement("p");
      appendInline(element, paragraph.join(" "));
      root.append(element);
      paragraph = [];
    };

    // Close an open unordered list when the next block is not a list item.
    const closeList = () => { list = null; };

    for (const line of lines) {
      const trimmed = line.trim();
      const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
      const listItem = trimmed.match(/^[-*]\s+(.+)$/);

      if (!trimmed) {
        flushParagraph();
        closeList();
      } else if (heading) {
        flushParagraph();
        closeList();
        const element = document.createElement(`h${heading[1].length}`);
        appendInline(element, heading[2]);
        root.append(element);
      } else if (trimmed.startsWith("> ")) {
        flushParagraph();
        closeList();
        const element = document.createElement("blockquote");
        appendInline(element, trimmed.slice(2));
        root.append(element);
      } else if (listItem) {
        flushParagraph();
        if (!list) {
          list = document.createElement("ul");
          root.append(list);
        }
        const item = document.createElement("li");
        appendInline(item, listItem[1]);
        list.append(item);
      } else {
        closeList();
        paragraph.push(trimmed);
      }
    }
    flushParagraph();
  };

  // Split a post into front matter fields and the Markdown body.
  const parsePost = (source) => {
    const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    const meta = {};
    const lines = text.split("\n");
    if (lines[0].trim() !== "---") return { meta, body: text };
    for (let i = 1; i < lines.length; i += 1) {
      if (lines[i].trim() === "---") return { meta, body: lines.slice(i + 1).join("\n") };
      const separator = lines[i].indexOf(":");
      if (separator < 1) continue;
      let value = lines[i].slice(separator + 1).trim();
      if (value.length >= 2 && value[0] === value[value.length - 1] && "\"'".includes(value[0])) {
        value = value.slice(1, -1);
      }
      meta[lines[i].slice(0, separator).trim().toLowerCase()] = value;
    }
    return { meta: {}, body: text }; // Unclosed front matter: show the text as it is.
  };

  // Format an ISO date (YYYY-MM-DD) in a fixed, locale-independent way.
  const formatDate = (iso) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return "";
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const [year, month, day] = iso.split("-").map(Number);
    return months[month - 1] ? `${day} ${months[month - 1]} ${year}` : "";
  };

  // Show a plain message with a link back to the overview page.
  const showMessage = (text) => {
    const message = document.createElement("p");
    message.textContent = text;
    articleRoot.replaceChildren(message);
  };

  // The post is chosen with ?a=<file name without .md>, for example article.html?a=worlds-finals.
  const slug = new URLSearchParams(window.location.search).get("a") || "";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    showMessage("No post was selected. Please choose a post on the Swantee's Take page.");
    return;
  }

  // Fetch the post relative to this page so static hosts can serve the same files.
  fetch(`content/take/${slug}.md`)
    .then((response) => {
      if (!response.ok) throw new Error(`Post request failed: ${response.status}`);
      return response.text();
    })
    .then((source) => {
      const { meta, body } = parsePost(source);
      articleRoot.replaceChildren();

      // Title, small info line and optional cover image come from the front matter.
      if (meta.title) {
        const heading = document.createElement("h1");
        heading.textContent = meta.title;
        articleRoot.append(heading);
        document.title = `${meta.title} — Swantee Esports`;
      }

      const info = [meta.game, formatDate(meta.date), meta.label].filter(Boolean);
      if (info.length) {
        const line = document.createElement("div");
        line.className = "article-meta article-byline";
        info.forEach((text) => {
          const span = document.createElement("span");
          span.textContent = text;
          line.append(span);
        });
        articleRoot.append(line);
      }

      // Only a plain file name inside assets/take/ is accepted as the cover image.
      if (/^[A-Za-z0-9_-]+\.(?:webp|png|jpe?g|avif|svg)$/i.test(meta.image || "")) {
        const cover = document.createElement("img");
        cover.className = "article-cover";
        cover.src = `assets/take/${meta.image}`;
        cover.alt = meta.alt || "";
        articleRoot.append(cover);
      }

      renderMarkdown(body, articleRoot);
    })
    .catch(() => {
      showMessage("This post could not be loaded. Please return to Swantee's Take and try again.");
    });
})();
