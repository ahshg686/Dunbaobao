// 从 ECDICT 的 ecdict.csv 里抽出本站词表用到的词，生成 wordmeta.js。
// 用法：node tools/wordmeta.cjs <path-to-ecdict.csv>
// ECDICT 采用 MIT 许可证：https://github.com/skywind3000/ECDICT
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');

const csvPath = process.argv[2];
if (!csvPath || !fs.existsSync(csvPath)) {
  console.error('用法：node tools/wordmeta.cjs <path-to-ecdict.csv>');
  process.exit(1);
}
const root = path.join(__dirname, '..');
const catalog = require(path.join(root, 'catalog.js'));
const words = [...new Set(catalog.juniorExamples.split('|').map(pair => pair.split(' ')[0]))];
const wanted = new Set(words);

function splitCsv(line) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
      } else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

// ECDICT 用 ASCII 近似写音标，统一成常见的国际音标写法。
function ipa(text) {
  return (text || '')
    .replace(/ә/g, 'ə')
    .replace(/ɔ:/g, 'ɔː')
    .replace(/ɑ:/g, 'ɑː')
    .replace(/i:/g, 'iː')
    .replace(/u:/g, 'uː')
    .replace(/æ:/g, 'æ')
    .trim();
}

const found = new Map();
const rl = readline.createInterface({ input: fs.createReadStream(csvPath), crlfDelay: Infinity });
let header = true;
rl.on('line', line => {
  if (header) { header = false; return; }
  const comma = line.indexOf(',');
  if (comma < 0) return;
  const word = line.slice(0, comma);
  if (!wanted.has(word)) return;
  const cols = splitCsv(line);
  const tags = (cols[7] || '').split(' ');
  found.set(word, [ipa(cols[1]), Number(cols[5]) || 0, tags.includes('zk') ? 1 : 0]);
});
rl.on('close', () => {
  const data = {};
  for (const word of words) data[word] = found.get(word) || ['', 0, 0];
  const body = '// 音标、柯林斯星级（1–5）与中考标记（1 表示 ECDICT 标为中考词）来自 ECDICT（MIT）：https://github.com/skywind3000/ECDICT\n'
    + '// 只保留 catalog.js 词表里出现的词，由 tools/wordmeta.cjs 生成，请勿手改。\n'
    + 'const wordMeta = ' + JSON.stringify(data) + ';\n'
    + "if (typeof module !== 'undefined') module.exports = { wordMeta };\n";
  fs.writeFileSync(path.join(root, 'wordmeta.js'), body);
  const missing = words.filter(word => !found.has(word));
  const phon = Object.values(data).filter(row => row[0]).length;
  const zk = Object.values(data).filter(row => row[2]).length;
  console.log('词条 ' + words.length + '，有音标 ' + phon + '，中考标记 ' + zk + '，词库未收录 ' + missing.length + (missing.length ? '（' + missing.join(' ') + '）' : ''));
});
