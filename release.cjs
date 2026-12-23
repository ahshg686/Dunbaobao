// Emit only the browser files from a specific Git revision.
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const { compactFile, compactHtml } = require('./compact.cjs');
const git = (...args) => execFileSync('git',args,{encoding:'utf8'});
const sha = git('rev-parse','HEAD').trim();
const files = {};
const raw = {};
for (const name of ['index.html','practice.html','style.css','app.js','practice.js','catalog.js','wordmeta.js']) {
  assert.match(git('ls-tree',sha,'--',name),/^100644 blob /);
  const body = git('show',sha + ':' + name);
  assert(body.trim() && !body.includes('\0'));
  assert(!/-----BEGIN .*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30}|github_pat_|AKIA[A-Z0-9]{16}/.test(body));
  raw[name] = body;
  files[name] = compactFile(name, body);
}
// 知识页仍由源文件渲染，只在发布时压掉排版空白；页面文字一字不改。
const sourcePages = require('./pages.cjs')(raw['catalog.js']);
const pages = {};
for (const [path, html] of Object.entries(sourcePages)) pages[path] = compactHtml(html);
const release = JSON.stringify({sha,files,pages});
const bytes = Buffer.byteLength(release);
// 单次响应整包上限：按 Worker 把 bundle.json 读成字符串再 JSON.parse 的用法，1 MB 以内都在安全区，
// 留 800000 字符的字符数闸门更早报警；要继续加内容优先走 --split 拆包，而不是继续抬高这里。
assert(release.length<800000 && bytes<1000000);
// --split <dir>：把知识页写成独立静态文件，bundle.json 只留六个网页文件，配合 Worker 就够绕开体积上限。
const splitAt = process.argv.indexOf('--split');
if (splitAt > 0) {
  const { writePages } = require('./split.cjs');
  const dir = process.argv[splitAt + 1] || 'dist';
  const thin = JSON.stringify({sha,files});
  const written = writePages(pages, dir);
  require('node:fs').writeFileSync(require('node:path').join(dir,'bundle.json'),thin);
  process.stderr.write('拆包 '+written.count+' 页 → '+dir+'，页面 '+written.bytes+' 字节，bundle.json 从 '+release.length+' 字符降到 '+thin.length+' 字符\n');
  process.exit(0);
}
const saved = Object.keys(raw).reduce((sum,name)=>sum+raw[name].length-files[name].length,0)
  + Object.keys(sourcePages).reduce((sum,path)=>sum+sourcePages[path].length-pages[path].length,0);
process.stderr.write('release '+release.length+' 字符 / '+bytes+' 字节，压缩省 '+saved+' 字符，页面 '+Object.keys(pages).length+' 个\n');
process.stdout.write(release);
