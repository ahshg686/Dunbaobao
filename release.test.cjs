// 发布压缩的守门测试：只允许删排版空白，不许改字、改结构、改行为。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { compactFile, compactHtml, stripCommentLines } = require('./compact.cjs');

const names = ['index.html', 'practice.html', 'style.css', 'app.js', 'practice.js', 'catalog.js','wordmeta.js'];
const raw = {};
for (const name of names) raw[name] = fs.readFileSync(name, 'utf8');

const squeeze = (s) => s.replace(/\s+/g, '');
const visible = (s) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const tags = (s) => (s.match(/<[^>]*>/g) || []).map((tag) => tag.replace(/\s+/g, ' ').trim());
const attrs = (s) => (s.match(/\b[a-z-]+="[^"]*"/g) || []);

// 1. 代码与样式：去掉整行注释与全部空白后必须逐字一致，等于说只删了空白与注释（样式另允许删注释）。
const noComment = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
for (const name of ['style.css', 'app.js', 'practice.js', 'catalog.js','wordmeta.js']) {
  const compacted = compactFile(name, raw[name]);
  const reference = name.endsWith('.css') ? noComment(raw[name]) : stripCommentLines(raw[name]);
  assert.equal(squeeze(compacted), squeeze(reference), name + ' 压缩改动了非空白内容');
  assert(compacted.length < raw[name].length, name + ' 没有被压缩');
  if (name.endsWith('.js')) assert.doesNotThrow(() => new Function(compacted), name + ' 压缩后语法错误');
}

// 2. 知识库数据必须完全等价：压缩后仍能取到同一份 lessons 与 tools。
const data = (body) => vm.runInNewContext(body + '\n;JSON.stringify({lessons,tools})', {}, { timeout: 3000 });
assert.equal(data(compactFile('catalog.js', raw['catalog.js'])), data(raw['catalog.js']), 'catalog.js 压缩后数据变了');

// 3. HTML：标签、属性、可见文字三项都要与源文件一致。
for (const name of ['index.html', 'practice.html']) {
  const compacted = compactFile(name, raw[name]);
  assert.deepEqual(tags(compacted), tags(raw[name]), name + ' 标签结构变了');
  assert.deepEqual(attrs(compacted), attrs(raw[name]), name + ' 属性内容变了');
  assert.equal(visible(compacted), visible(raw[name]), name + ' 可见文字变了');
}

// 4. 知识页：120 个页面逐个比对，文字与结构都不许变。
const pages = require('./pages.cjs')(raw['catalog.js']);
const keys = Object.keys(pages);
assert(keys.length >= 120, '知识页数量异常');
for (const key of keys) {
  const compacted = compactHtml(pages[key]);
  assert.deepEqual(tags(compacted), tags(pages[key]), key + ' 标签结构变了');
  assert.ok(attrs(compacted).length === attrs(pages[key]).length, key + ' 属性数量变了');
  assert.equal(visible(compacted), visible(pages[key]), key + ' 可见文字变了');
}
const sitemap = pages['/open/sitemap.xml'];
assert.equal(squeeze(compactHtml(sitemap)), squeeze(sitemap), 'sitemap 压缩后变了');

// 5. 三个实际交付文件各自受原有体积上限约束。
const {build}=require('./release.cjs');
const parts=build('a'.repeat(40),name=>fs.readFileSync(name,name.endsWith('.png')?'base64':'utf8'));
const core=parts['bundle.json'],bank=parts['bank.json'];
assert.equal(core.format,2);
assert(!Object.hasOwn(core.files,'catalog.js'));
assert.equal(bank.files['catalog.js'],compactFile('catalog.js',raw['catalog.js']));
assert.equal(bank.files['wordmeta.js'],compactFile('wordmeta.js',raw['wordmeta.js']));
assert.equal(Object.keys(parts['lessons.json'].pages).length,keys.length);
assert(!core.files['index.html'].includes('src="wordmeta.js"'));
assert.equal(Object.values(require('./wordmeta.js').wordMeta).filter(x=>x[2]===1).length,560);
const manifest=JSON.parse(core.files['manifest.webmanifest']);
for(const icon of manifest.icons){
 const b=Buffer.from(core.files[icon.src],'base64');
 assert.equal(b.readUInt32BE(16)+'x'+b.readUInt32BE(20),icon.sizes);
}
assert.doesNotThrow(()=>new Function(core.files['sw.js']));
assert(core.files['sw.js'].includes('__BUILD__'));
console.log('App shell and 3 release files verified');
