// 拆包守门测试：页面文件必须与 bundle 里的同名内容逐字一致，映射要覆盖全部路由。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { compactFile, compactHtml } = require('./compact.cjs');
const { pageFile, writePages } = require('./split.cjs');

assert.equal(pageFile('/open/'), 'index.html');
assert.equal(pageFile('/open/learn/'), 'learn/index.html');
assert.equal(pageFile('/open/learn/axis'), 'learn/axis.html');
assert.equal(pageFile('/open/sitemap.xml'), 'sitemap.xml');
assert.equal(pageFile('/open/learn/science-vote'), 'learn/science-vote.html');

const raw = {};
for (const name of ['index.html', 'practice.html', 'style.css', 'app.js', 'practice.js', 'catalog.js','wordmeta.js']) {
  raw[name] = fs.readFileSync(name, 'utf8');
}
const source = require('./pages.cjs')(raw['catalog.js']);
const pages = {};
for (const [route, html] of Object.entries(source)) pages[route] = compactHtml(html);

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dbb-split-'));
try {
  const result = writePages(pages, dir);
  assert.equal(result.count, Object.keys(pages).length, '每页都要落盘');
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'pages.json'), 'utf8'));
  assert.equal(Object.keys(manifest.pages).length, result.count);
  let bytes = 0;
  for (const [route, file] of Object.entries(manifest.pages)) {
    const body = fs.readFileSync(path.join(dir, file), 'utf8');
    assert.equal(body, pages[route], route + ' 的文件内容应与 bundle 页面一致');
    assert(!/\.\./.test(file), '文件路径不应跳出 pages 目录');
    bytes += Buffer.byteLength(body);
  }
  assert.equal(bytes, result.bytes, '字节统计应一致');

  // 正式主包单独核算，保留原有体积与拆包比例检查。
  const files = {};
  for (const name of Object.keys(raw)) files[name] = compactFile(name, raw[name]);
  const {build}=require('./release.cjs');
  const parts=build('a'.repeat(40),name=>fs.readFileSync(name,name.endsWith('.png')?'base64':'utf8'));
  const thin = JSON.stringify(parts['bundle.json']);
  assert(thin.length < 800000 && Buffer.byteLength(thin) < 1000000, '精简 bundle 也必须在 Worker 上限内');
  const full = JSON.stringify({ sha: 'x', files, pages });
  assert(thin.length < full.length * 0.7, '拆包后 bundle 应至少缩小三成，实得 ' + (thin.length / full.length).toFixed(2));
  console.log('拆包 ' + result.count + ' 页，bundle ' + full.length + ' → ' + thin.length + ' 字符，页面文件合计 ' + result.bytes + ' 字节');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
