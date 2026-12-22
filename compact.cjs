// 发布时的空白压缩：只动代码与标签之间的排版空白，不动任何可见文字。
const assert = require('node:assert/strict');

// 标记字面量区域（字符串、模板字符串、注释），压缩时一律跳过。
function literalMask(body) {
  const mask = new Uint8Array(body.length);
  const n = body.length;
  let i = 0;
  while (i < n) {
    const c = body[i];
    if (c === '/' && body[i + 1] === '/') {
      while (i < n && body[i] !== '\n') mask[i++] = 1;
      continue;
    }
    if (c === '/' && body[i + 1] === '*') {
      while (i < n && !(body[i] === '*' && body[i + 1] === '/')) mask[i++] = 1;
      if (i < n) { mask[i++] = 1; if (i < n) mask[i++] = 1; }
      continue;
    }
    if (c === "'" || c === '"') {
      mask[i++] = 1;
      while (i < n) {
        if (body[i] === '\\') { mask[i++] = 1; if (i < n) mask[i++] = 1; continue; }
        const ch = body[i];
        mask[i++] = 1;
        if (ch === c || ch === '\n') break;
      }
      continue;
    }
    if (c === '`') {
      mask[i++] = 1;
      while (i < n) {
        if (body[i] === '\\') { mask[i++] = 1; if (i < n) mask[i++] = 1; continue; }
        const ch = body[i];
        mask[i++] = 1;
        if (ch === '`') break;
      }
      continue;
    }
    i += 1;
  }
  return mask;
}

// 标记注释区域（只认 // 与 /* */，字符串与模板一律跳过）。
function commentMask(body) {
  const mask = new Uint8Array(body.length);
  const n = body.length;
  let i = 0;
  while (i < n) {
    const c = body[i];
    if (c === '/' && body[i + 1] === '/') {
      while (i < n && body[i] !== '\n') mask[i++] = 1;
      continue;
    }
    if (c === '/' && body[i + 1] === '*') {
      while (i < n && !(body[i] === '*' && body[i + 1] === '/')) mask[i++] = 1;
      if (i < n) { mask[i++] = 1; if (i < n) mask[i++] = 1; }
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      const quote = c;
      i += 1;
      while (i < n) {
        if (body[i] === '\\') { i += 2; continue; }
        const ch = body[i];
        i += 1;
        if (ch === quote || (quote !== '`' && ch === '\n')) break;
      }
      continue;
    }
    i += 1;
  }
  return mask;
}

// 删掉整行都是注释的行：发布包用，源码保持可读。
function stripCommentLines(body) {
  const text = body.replace(/\r\n/g, '\n');
  const mask = commentMask(text);
  const keep = [];
  let start = 0;
  for (let i = 0; i <= text.length; i += 1) {
    if (i < text.length && text[i] !== '\n') continue;
    const raw = text.slice(start, i);
    const base = start;
    start = i + 1;
    if (raw.trim() === '') { keep.push(raw); continue; }
    let only = true;
    for (let j = 0; j < raw.length; j += 1) {
      if (/\s/.test(raw[j])) continue;
      if (mask[base + j] !== 1) { only = false; break; }
    }
    if (!only) keep.push(raw);
  }
  return keep.join('\n');
}

// JS：去掉行首缩进、行尾空格与空行；整行注释直接删除。
function compactJs(body) {
  const text = stripCommentLines(body);
  const mask = literalMask(text);
  const lines = [];
  let start = 0;
  const out = [];
  for (let i = 0; i <= text.length; i += 1) {
    if (i < text.length && text[i] !== '\n') continue;
    const raw = text.slice(start, i);
    const base = start;
    start = i + 1;
    const prevMasked = base > 0 && mask[base - 1] === 1;
    if (raw === '') {
      if (prevMasked) out.push('');
      continue;
    }
    const first = raw.search(/\S/);
    if (first < 0) {
      if (prevMasked) out.push(raw);
      continue;
    }
    const insideLiteral = mask[base + first] === 1 && mask[base] === 1;
    const lastMasked = mask[base + raw.length - 1] === 1;
    const line = insideLiteral ? raw : raw.slice(first);
    out.push(lastMasked ? line : line.replace(/[ \t]+$/, ''));
  }
  const result = out.join('\n');
  assert(result.trim(), '压缩后不应为空');
  return result + '\n';
}

// CSS：去注释，把连续空白压成一个空格，并收紧结构符号周围的空白。
function compactCss(body) {
  const text = body.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\r\n/g, '\n');
  return text
    .replace(/\s*\n\s*/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\{\s*/g, '{')
    .replace(/\s*\}\s*/g, '}')
    .replace(/\s*;\s*/g, ';')
    .replace(/\s*>\s*/g, '>')
    .replace(/\n+/g, '')
    .trim() + '\n';
}

// HTML：逐行去缩进、丢空行，再把行拼起来。
function compactHtml(body) {
  return body
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .join('');
}

function compactFile(name, body) {
  if (name.endsWith('.css')) return compactCss(body);
  if (name.endsWith('.js')) return compactJs(body);
  if (name.endsWith('.html')) return compactHtml(body);
  return body;
}

module.exports = { compactFile, compactCss, compactHtml, compactJs, literalMask, commentMask, stripCommentLines };
