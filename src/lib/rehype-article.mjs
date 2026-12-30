/**
 * Article text helpers, applied to every Markdown article:
 *  - [n] becomes a small link to source n (only when that source exists)
 *  - tables get their own scroll box, and number columns align right;
 *    up to five columns, they tighten on phones to fit without scrolling
 *  - runs of Devanagari are marked lang="hi" so they get a suitable font
 */
const TOKEN = /\[(\d{1,3}(?:\s*[,–-]\s*\d{1,3})*)\]|([\u0900-\u097F](?:[\u0900-\u097F\u200C\u200D\s,;:!?.'’‘“”-]*[\u0900-\u097F])?)/g;
const SKIP = new Set(['a', 'code', 'pre', 'script', 'style']);

const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const toText = (n) => (n.type === 'text' ? n.value : (n.children ?? []).map(toText).join(''));
const kids = (n, ...names) => (n.children ?? []).filter((c) => names.includes(c.tagName));

function cite(raw, inner, count) {
  const nums = inner.match(/\d+/g).map(Number);
  if (nums.some((n) => n < 1 || n > count)) return text(raw);
  const parts = inner.split(/(\d+)/).filter(Boolean).map((p) =>
    /^\d+$/.test(p)
      ? el('a', { href: `#source-${p}`, ariaLabel: `Source ${p}` }, [text(p)])
      : text(p));
  return el('sup', { className: ['cite'] }, [text('['), ...parts, text(']')]);
}

function splitText(value, count) {
  const out = [];
  let last = 0;
  for (const m of value.matchAll(TOKEN)) {
    if (m.index > last) out.push(text(value.slice(last, m.index)));
    out.push(m[1] ? cite(m[0], m[1], count) : el('span', { lang: 'hi', className: ['deva'] }, [text(m[2])]));
    last = m.index + m[0].length;
  }
  if (last < value.length) out.push(text(value.slice(last)));
  return out;
}

function alignNumbers(table) {
  const rows = kids(table, 'thead', 'tbody').flatMap((s) => kids(s, 'tr'));
  const body = kids(table, 'tbody').flatMap((s) => kids(s, 'tr')).map((r) => kids(r, 'td'));
  const width = Math.max(0, ...rows.map((r) => kids(r, 'th', 'td').length));
  for (let c = 0; c < width; c++) {
    const cells = body
      .map((r) => toText(r[c] ?? text('')).replace(/\[[\d,\s–-]+\]|[*†]/g, '').trim())
      .filter((t) => t && !/^(-|–|—|n\/?a|not found)$/i.test(t));
    const numeric = cells.length > 0 && cells.every((t) => /^[~≈<>+−–-]?\s*(₹|Rs\.?)?\s*[~≈+−–-]?\d[\d,.]*\s*(%|x|×|crore|lakh|lakh crore)?$/i.test(t));
    if (!numeric) continue;
    for (const r of rows) {
      const cell = kids(r, 'th', 'td')[c];
      if (cell) cell.properties = { ...cell.properties, className: ['num'] };
    }
  }
  return width;
}

export default function rehypeArticle() {
  return (tree, file) => {
    const count = file.data?.astro?.frontmatter?.sources?.length ?? 0;
    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.flatMap((c) => {
        if (c.type === 'text') return splitText(c.value, count);
        if (c.type !== 'element' || SKIP.has(c.tagName)) return [c];
        const cols = c.tagName === 'table' ? alignNumbers(c) : 0;
        walk(c);
        return c.tagName === 'table'
          ? [el('div', { className: cols <= 5 ? ['table-scroll', 'table-scroll--compact'] : ['table-scroll'], role: 'region', ariaLabel: 'Table, scrolls sideways', tabIndex: 0 }, [c])]
          : [c];
      });
    };
    walk(tree);
  };
}
