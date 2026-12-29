(function () {
  const languages = {
    python: {
      keywords: "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None not or pass raise return True try while with yield",
      types: "bool bytes complex dict float int list object set str tuple"
    },
    c: {
      keywords: "break case const continue default do else enum extern for goto if inline register restrict return sizeof static struct switch typedef union volatile while",
      types: "auto char double float int long short signed unsigned void _Bool"
    }
  };

  function escapeHtml(value) {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlight(code, language) {
    if (language === "cmd") {
      return code.split("\n").map(function (line) {
        if (!/^[A-Za-z0-9_.-]+@[A-Za-z0-9_.-]+(?::[^$\n]*)?[$#] /.test(line)) {
          return escapeHtml(line);
        }
        return '<span class="code-command">' + escapeHtml(line) + "</span>";
      }).join("\n");
    }

    const config = languages[language];
    if (!config) return escapeHtml(code);

    const keywords = new Set(config.keywords.split(" "));
    const types = new Set(config.types.split(" "));
    const pattern = language === "python"
      ? /#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?)\b|\b[A-Za-z_][A-Za-z0-9_]*\b/g
      : /\/\/[^\n]*|\/\*[\s\S]*?\*\/|#\s*include\b|<[^>\n]+>|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?)\b|\b[A-Za-z_][A-Za-z0-9_]*\b/g;

    let highlighted = "";
    let lastIndex = 0;

    for (const token of code.matchAll(pattern)) {
      const text = token[0];
      const offset = token.index;
      highlighted += escapeHtml(code.slice(lastIndex, offset));

      if ((language === "python" && text.startsWith("#")) ||
          (language === "c" && (text.startsWith("//") || text.startsWith("/*")))) {
        highlighted += '<span class="code-comment">' + escapeHtml(text) + "</span>";
      } else if (language === "c" && /^#\s*include\b/.test(text)) {
        highlighted += '<span class="code-keyword">' + escapeHtml(text) + "</span>";
      } else if (/^["']/.test(text) || (language === "c" && /^<[^>\n]+>$/.test(text))) {
        highlighted += '<span class="code-string">' + escapeHtml(text) + "</span>";
      } else if (/^(?:0[xX]|[\d])/.test(text)) {
        highlighted += '<span class="code-number">' + escapeHtml(text) + "</span>";
      } else if (keywords.has(text)) {
        highlighted += '<span class="code-keyword">' + escapeHtml(text) + "</span>";
      } else if (types.has(text)) {
        highlighted += '<span class="code-type">' + escapeHtml(text) + "</span>";
      } else if (/^[A-Za-z_]\w*$/.test(text) &&
                 /^\s*\(/.test(code.slice(offset + text.length))) {
        highlighted += '<span class="code-function">' + escapeHtml(text) + "</span>";
      } else {
        highlighted += escapeHtml(text);
      }

      lastIndex = offset + text.length;
    }

    return highlighted + escapeHtml(code.slice(lastIndex));
  }

  document.querySelectorAll("pre code[class]").forEach(function (block) {
    const match = block.className.match(/language-(python|cmd|c)\b/);
    if (!match) return;

    block.innerHTML = highlight(block.textContent, match[1]);
  });
})();