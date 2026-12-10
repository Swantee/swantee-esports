// Load and render the local Markdown article without injecting raw HTML.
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

  // Fetch the article relative to this page so static hosts can serve the same files.
  fetch("content/worlds-finals.md")
    .then((response) => {
      if (!response.ok) throw new Error(`Article request failed: ${response.status}`);
      return response.text();
    })
    .then((markdown) => {
      articleRoot.replaceChildren();
      renderMarkdown(markdown, articleRoot);
    })
    .catch(() => {
      articleRoot.replaceChildren();
      const message = document.createElement("p");
      message.textContent = "The article could not be loaded. Please return to the homepage and try again.";
      articleRoot.append(message);
    });
})();
