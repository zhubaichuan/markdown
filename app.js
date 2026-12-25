const LESSONS = [
  {
    id: 'headings-paragraphs',
    title: '1. 标题与段落',
    desc: '# 到 ####、空行分段、硬换行',
    template: `# 一级标题\n## 二级标题\n### 三级标题\n#### 四级标题\n\n普通段落之间需要空一行。段内换行可在行尾加两空格  \n或使用 <br> 标签。`,
    verify: (txt) => /^#{1,4}\s+.+/m.test(txt) && /(?: {2,}\n|<br\s*\/?>)/i.test(txt),
    hint: '挑战：包含分级标题，并使用行尾两空格或 `<br>` 实现段内换行。'
  },
  {
    id: 'emphasis-inline',
    title: '2. 强调与行内元素',
    desc: '加粗、斜体、删除线、高亮、上下标',
    template: `- **加粗文本**\n- *斜体文本*\n- ***粗斜体文本***\n- ~~删除线文本~~\n- 行内代码：\`const x = 42;\`\n- 高亮：==重点标记==\n- 上标/下标：x^2^、H~2~O`,
    verify: (txt) => /\*\*.+\*\*/.test(txt) && /~~.+~~/.test(txt) && /==.+==/.test(txt),
    hint: '挑战：同时包含 `**加粗**`、`~~删除线~~` 和 `==高亮==`。'
  },
  {
    id: 'lists-tasks',
    title: '3. 列表与任务清单',
    desc: '嵌套无序、有序、GFM 复选框',
    template: `- 第一项\n  - 子项 A\n  - 子项 B\n\n1. 初始化环境\n2. 编写示例\n\n- [x] 已完成项\n- [ ] 待完成项`,
    verify: (txt) => /- \[[xX]\]/.test(txt) && /^\d+\.\s+/m.test(txt),
    hint: '挑战：包含有序列表与任务清单 `[x]` / `[ ]`。'
  },
  {
    id: 'quotes-details',
    title: '4. 引用与提示块',
    desc: '一级/嵌套引用、<details> 折叠块',
    template: `> 一级引用\n> > 嵌套引用\n\n<details>\n  <summary>折叠块示例</summary>\n  <p>点击可展开或收起补充内容。</p>\n</details>`,
    verify: (txt) => /^>\s+.+/m.test(txt) && /<details[\s>]/i.test(txt),
    hint: '挑战：同时包含 `>` 引用和 `<details>` 折叠块。'
  },
  {
    id: 'code-blocks',
    title: '5. 代码与代码块',
    desc: '围栏代码块与语言标识',
    template: `\`\`\`python\ndef greet(name: str) -> str:\n    return f"Hello, {name}!"\n\`\`\`\n\n\`\`\`js\nconsole.log('Preview updated');\n\`\`\``,
    verify: (txt) => /```[a-zA-Z0-9_-]+\n[\s\S]*?```/.test(txt),
    hint: '挑战：编写带语言标识（如 `python` 或 `js`）的围栏代码块。'
  },
  {
    id: 'links-images-tables',
    title: '6. 链接、图片与表格',
    desc: '行内/参考链接、图片、对齐表格',
    template: `[CommonMark](https://spec.commonmark.org/) 与 [参考定义][gh-md]\n\n[gh-md]: https://docs.github.com/ "GitHub Docs"\n\n![占位图](https://via.placeholder.com/480x120?text=MD "示例")\n\n| 左对齐 | 居中 | 右对齐 |\n| :--- | :---: | ---: |\n| A | B | C |`,
    verify: (txt) => /\[[^\]]+\]\([^\)]+\)/.test(txt) && /!\[[^\]]*\]\([^\)]+\)/.test(txt) && /\|.+\|/.test(txt),
    hint: '挑战：同时包含链接、图片 `![alt](url)` 与对齐表格。'
  },
  {
    id: 'math-footnotes-hr',
    title: '7. 数学公式、脚注与分隔线',
    desc: '$公式$、$$块公式$$、[^1] 双向跳转、---',
    template: `行内公式：$E = mc^2$\n\n$$\n\\int_{0}^{1} x^2 \\, dx = \\frac{1}{3}\n$$\n\n带脚注的正文[^1]，再次引用[^1]。\n\n---\n\n[^1]: 脚注说明，点击 ↩ 可返回。`,
    verify: (txt) => /\$.+\$/.test(txt) && /\[\^[^\]]+\]/.test(txt) && /^---$/m.test(txt),
    hint: '挑战：包含数学公式、脚注 `[^1]` 与 `---` 分隔线。'
  }
];

const SNIPPETS = [
  { label: '标题/换行', text: '\n### 三级标题\n行尾两空格  \n下一行\n' },
  { label: '强调/高亮', text: '**加粗** *斜体* ~~删除~~ ==高亮== x^2^ H~2~O' },
  { label: '任务列表', text: '\n- [x] 已完成\n- [ ] 待办\n' },
  { label: '引用/折叠', text: '\n> 引用\n<details><summary>展开</summary><p>内容</p></details>\n' },
  { label: '代码块', text: '\n```js\nconsole.log("hi");\n```\n' },
  { label: '链接/图表', text: '\n[链接](https://example.com)\n\n| 列1 | 列2 |\n| :--- | ---: |\n| 左 | 右 |\n' },
  { label: '公式/脚注', text: '\n$$a^2 + b^2 = c^2$$\n\n正文[^1]\n\n---\n\n[^1]: 脚注说明\n' }
];

const STORAGE_KEY = 'md_trainer_v3';
const editor = document.getElementById('editor');
const preview = document.getElementById('preview');
const lessonList = document.getElementById('lessonList');
const snippetBar = document.getElementById('snippetBar');
const challengeBox = document.getElementById('challengeBox');
const stats = document.getElementById('stats');
const checkStatus = document.getElementById('checkStatus');

let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
let currentId = state.currentId || LESSONS[0].id;
state.docs = state.docs || {};

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function slugId(label) {
  return encodeURIComponent(label.trim().toLowerCase().replace(/\s+/g, '-'));
}

function extractRefLinks(md) {
  const refs = new Map();
  const kept = [];
  for (const line of md.replace(/\r\n/g, '\n').split('\n')) {
    const m = line.match(/^\[([^\^\]]+)\]:\s*(\S+)(?:\s+"([^"]*)")?\s*$/);
    if (m) {
      refs.set(m[1].trim().toLowerCase(), { url: m[2], title: m[3] || '' });
    } else {
      kept.push(line);
    }
  }
  return { text: kept.join('\n'), refs };
}

function extractFootnotes(md) {
  const defs = new Map();
  const kept = [];
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\[\^([^\]]+)\]:\s*(.*)$/);
    if (m) {
      const key = m[1].trim();
      const parts = [m[2]];
      while (i + 1 < lines.length && /^(?:\s{2,}|\t)/.test(lines[i + 1])) {
        i++;
        parts.push(lines[i].trim());
      }
      defs.set(key, parts.join(' '));
    } else {
      kept.push(lines[i]);
    }
  }
  return { bodyMd: kept.join('\n'), defs };
}

function renderMarkdown(md) {
  const { text: withoutRefDefs, refs } = extractRefLinks(md);
  const { bodyMd, defs } = extractFootnotes(withoutRefDefs);

  const codeBlocks = [];
  const mathBlocks = [];
  const rawDetails = [];

  let text = bodyMd.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(`<pre><code class="lang-${escapeHtml(lang)}">${escapeHtml(code.replace(/\n$/, ''))}</code></pre>`);
    return `@@CODEBLOCK_${idx}@@`;
  });

  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, formula) => {
    const idx = mathBlocks.length;
    mathBlocks.push(`<div class="math-block">${escapeHtml(formula.trim())}</div>`);
    return `@@MATHBLOCK_${idx}@@`;
  });

  text = text.replace(/<details>([\s\S]*?)<\/details>/gi, (_, inner) => {
    const idx = rawDetails.length;
    const summaryMatch = inner.match(/<summary>([\s\S]*?)<\/summary>/i);
    const summaryText = summaryMatch ? escapeHtml(summaryMatch[1].trim()) : '详情';
    const bodyText = inner.replace(/<summary>[\s\S]*?<\/summary>/i, '').trim();
    rawDetails.push(`<details><summary>${summaryText}</summary><div>${inlineMd(bodyText, defs, new Map(), refs)}</div></details>`);
    return `@@DETAILS_${idx}@@`;
  });

  const refCounts = new Map();
  const blocks = [];
  const lines = text.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const cb = line.trim().match(/^@@CODEBLOCK_(\d+)@@$/);
    if (cb) { blocks.push(codeBlocks[Number(cb[1])]); i++; continue; }

    const mb = line.trim().match(/^@@MATHBLOCK_(\d+)@@$/);
    if (mb) { blocks.push(mathBlocks[Number(mb[1])]); i++; continue; }

    const det = line.trim().match(/^@@DETAILS_(\d+)@@$/);
    if (det) { blocks.push(rawDetails[Number(det[1])]); i++; continue; }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) { blocks.push('<hr />'); i++; continue; }

    const hm = line.match(/^(#{1,6})\s+(.*)$/);
    if (hm) {
      const lvl = hm[1].length;
      const id = slugId(hm[2]);
      blocks.push(`<h${lvl} id="${id}">${inlineMd(hm[2], defs, refCounts, refs)}</h${lvl}>`);
      i++; continue;
    }

    if (/^>\s?/.test(line)) {
      const qLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        qLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(`<blockquote>${renderQuoteLines(qLines, defs, refCounts, refs)}</blockquote>`);
      continue;
    }

    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const aligns = parseAligns(lines[i + 1]);
      const headers = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(splitRow(lines[i]));
        i++;
      }
      const ths = headers.map((h, idx) => `<th style="text-align:${aligns[idx] || 'left'}">${inlineMd(h, defs, refCounts, refs)}</th>`).join('');
      const trs = rows.map(r => `<tr>${r.map((c, idx) => `<td style="text-align:${aligns[idx] || 'left'}">${inlineMd(c, defs, refCounts, refs)}</td>`).join('')}</tr>`).join('');
      blocks.push(`<table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`);
      continue;
    }

    if (/^(\s*[-*+]\s+|\s*-\s\[[ xX]\]\s+)/.test(line)) {
      const items = [];
      while (i < lines.length && /^(\s*[-*+]\s+|\s*-\s\[[ xX]\]\s+)/.test(lines[i])) {
        const raw = lines[i];
        const indent = (raw.match(/^\s*/)[0].length >= 2) ? 'style="margin-left:20px"' : '';
        const cb = raw.match(/^\s*-\s\[([ xX])\]\s+(.*)$/);
        if (cb) {
          const checked = cb[1].toLowerCase() === 'x' ? 'checked disabled' : 'disabled';
          items.push(`<li style="list-style:none"><input type="checkbox" ${checked} /> ${inlineMd(cb[2], defs, refCounts, refs)}</li>`);
        } else {
          items.push(`<li ${indent}>${inlineMd(raw.replace(/^\s*[-*+]\s+/, ''), defs, refCounts, refs)}</li>`);
        }
        i++;
      }
      blocks.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${inlineMd(lines[i].replace(/^\d+\.\s+/, ''), defs, refCounts, refs)}</li>`);
        i++;
      }
      blocks.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6}\s|>|@@CODEBLOCK_\d+@@|@@MATHBLOCK_\d+@@|@@DETAILS_\d+@@|\s*[-*+]\s|\d+\.\s|(-{3,}|\*{3,}|_{3,})$)/.test(lines[i])
    ) {
      const l = lines[i];
      const hardBreak = / {2,}$/.test(l) || /<br\s*\/?>\s*$/i.test(l);
      const cleaned = l.replace(/ {2,}$/, '').replace(/<br\s*\/?>\s*$/i, '');
      pLines.push(inlineMd(cleaned, defs, refCounts, refs) + (hardBreak ? '<br />' : ''));
      i++;
    }
    blocks.push(`<p>${pLines.join('\n')}</p>`);
  }

  if (defs.size > 0) {
    const fnItems = [];
    for (const [key, content] of defs.entries()) {
      const slug = slugId(key);
      const count = refCounts.get(key) || 1;
      const backrefs = Array.from({ length: count }, (_, idx) => {
        const refId = `fnref-${slug}-${idx + 1}`;
        return `<a class="fn-backref" href="#${refId}" data-fn-jump="${refId}" title="返回正文">↩${count > 1 ? idx + 1 : ''}</a>`;
      }).join('');
      fnItems.push(`<li id="fn-${slug}">${inlineMd(content, defs, new Map(), refs)} ${backrefs}</li>`);
    }
    blocks.push(`<section class="footnotes"><div class="footnotes-title">脚注（共 ${defs.size} 条）</div><ol>${fnItems.join('')}</ol></section>`);
  }

  return blocks.join('\n');
}

function parseAligns(sepLine) {
  return splitRow(sepLine).map((cell) => {
    const left = cell.startsWith(':');
    const right = cell.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  });
}

function renderQuoteLines(qLines, defs, refCounts, refs) {
  return qLines.filter(l => l.trim() !== '').map((l) => {
    if (/^>\s?/.test(l)) {
      return `<blockquote><p>${inlineMd(l.replace(/^>\s?/, ''), defs, refCounts, refs)}</p></blockquote>`;
    }
    return `<p>${inlineMd(l, defs, refCounts, refs)}</p>`;
  }).join('');
}

function splitRow(row) {
  return row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(s => s.trim());
}

function inlineMd(str, defs, refCounts, refs) {
  let out = escapeHtml(str);
  out = out.replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`);
  out = out.replace(/\$([^$\n]+)\$/g, '<span class="math-inline">$1</span>');
  out = out.replace(/==([^=]+)==/g, '<mark>$1</mark>');
  out = out.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  out = out.replace(/\^([^^\s]+)\^/g, '<sup>$1</sup>');
  out = out.replace(/~([^~\s]+)~/g, '<sub>$1</sub>');

  out = out.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s")]+)(?:\s+&quot;([^&]*)&quot;)?\)/g,
    (_, alt, url, title) => `<img src="${url}" alt="${alt}"${title ? ` title="${title}"` : ''} />`
  );

  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|#[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  out = out.replace(/\[([^\^\]]+)\]\[([^\]]+)\]/g, (match, label, refKey) => {
    const entry = refs.get(refKey.trim().toLowerCase());
    if (!entry) return match;
    return `<a href="${escapeHtml(entry.url)}" target="_blank" rel="noopener noreferrer"${entry.title ? ` title="${escapeHtml(entry.title)}"` : ''}>${label}</a>`;
  });

  if (defs && defs.size > 0) {
    out = out.replace(/\[\^([^\]]+)\]/g, (match, key) => {
      const trimmed = key.trim();
      if (!defs.has(trimmed)) return match;
      const nextCount = (refCounts.get(trimmed) || 0) + 1;
      refCounts.set(trimmed, nextCount);
      const slug = slugId(trimmed);
      const refId = `fnref-${slug}-${nextCount}`;
      const targetId = `fn-${slug}`;
      return `<sup class="fn-ref" id="${refId}"><a class="fn-link" href="#${targetId}" data-fn-target="${targetId}" title="${escapeHtml(defs.get(trimmed))}">[${escapeHtml(trimmed)}]</a></sup>`;
    });
  }
  return out;
}

preview.addEventListener('click', (e) => {
  const link = e.target.closest('[data-fn-target], [data-fn-jump]');
  if (!link) return;
  e.preventDefault();
  const targetId = link.dataset.fnTarget || link.dataset.fnJump;
  const targetEl = preview.querySelector(`#${CSS.escape(targetId)}`);
  if (!targetEl) return;
  targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  targetEl.classList.remove('fn-target-flash');
  void targetEl.offsetWidth;
  targetEl.classList.add('fn-target-flash');
});

function currentLesson() {
  return LESSONS.find((l) => l.id === currentId) || LESSONS[0];
}

function saveState() {
  state.currentId = currentId;
  state.docs[currentId] = editor.value;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function updateView() {
  const md = editor.value;
  preview.innerHTML = renderMarkdown(md);
  const lines = md ? md.split('\n').length : 0;
  stats.textContent = `${md.length} 字 · ${lines} 行`;

  const lesson = currentLesson();
  const passed = lesson.verify(md);
  checkStatus.textContent = passed ? '✓ 词卡格式预览' : '已更改';
  checkStatus.style.color = passed ? '#16a34a' : '#64748b';
  challengeBox.innerHTML = `<strong>${lesson.title}</strong><p style="margin:6px 0 0;color:#cbd5e1">${lesson.hint}</p>`;
  saveState();
}

function loadLesson(id) {
  currentId = id;
  const lesson = currentLesson();
  editor.value = state.docs[id] ?? lesson.template;
  document.querySelectorAll('.lesson-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.id === id);
  });
  updateView();
}

LESSONS.forEach((l) => {
  const btn = document.createElement('button');
  btn.className = 'lesson-btn';
  btn.dataset.id = l.id;
  btn.innerHTML = `<span class="lesson-title">${l.title}</span><span class="lesson-desc">${l.desc}</span>`;
  btn.onclick = () => loadLesson(l.id);
  lessonList.appendChild(btn);
});

SNIPPETS.forEach((s) => {
  const btn = document.createElement('button');
  btn.textContent = `+ ${s.label}`;
  btn.onclick = () => {
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    editor.value = editor.value.slice(0, start) + s.text + editor.value.slice(end);
    editor.focus();
    editor.selectionStart = editor.selectionEnd = start + s.text.length;
    updateView();
  };
  snippetBar.appendChild(btn);
});

document.getElementById('resetBtn').onclick = () => {
  editor.value = currentLesson().template;
  updateView();
};

document.getElementById('exportBtn').onclick = () => {
  const blob = new Blob([editor.value], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${currentId}.md`;
  a.click();
  URL.revokeObjectURL(url);
};

editor.addEventListener('input', updateView);
loadLesson(currentId);
