// 拆包准备：把知识页写成独立静态文件，配合 Worker 直接按路径返回，避免占满 bundle.json 的体积上限。
const fs = require('node:fs');
const path = require('node:path');

// 路由到文件名：/open/ → index.html，/open/learn/ → learn/index.html，
// /open/learn/axis → learn/axis.html，/open/sitemap.xml → sitemap.xml。
function pageFile(route) {
  const tail = String(route).replace(/^\/open\/?/, '');
  if (!tail) return 'index.html';
  if (tail.endsWith('/')) return tail + 'index.html';
  if (/\.[a-z0-9]+$/i.test(tail)) return tail;
  return tail + '.html';
}

// 把压缩后的页面写进 dir/pages，并在 dir/pages.json 里留下「路由 → 文件」映射。
function writePages(pages, dir) {
  const root = path.resolve(dir);
  const target = path.join(root, 'pages');
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(target, { recursive: true });
  const map = {};
  let bytes = 0;
  for (const [route, html] of Object.entries(pages)) {
    const file = pageFile(route);
    const full = path.join(target, file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, html);
    bytes += Buffer.byteLength(html);
    map[route] = 'pages/' + file;
  }
  const manifest = JSON.stringify({ generated: new Date().toISOString().slice(0, 10), pages: map });
  fs.writeFileSync(path.join(root, 'pages.json'), manifest);
  return { count: Object.keys(map).length, bytes, manifest: Buffer.byteLength(manifest) };
}

module.exports = { pageFile, writePages };
