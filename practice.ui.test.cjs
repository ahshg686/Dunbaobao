// 章节专练的界面冒烟测试：用最小 DOM 桩跑一遍 practice.js 的渲染与答题流程，确认不会抛错。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function makeElement(tag) {
  const node = {
    tagName: tag, children: [], textContent: '', className: '', hidden: false, disabled: false,
    value: '', options: [], files: null, dataset: {}, type: '',
    setAttribute() {}, removeAttribute() {}, focus() {},
    click() { if (node.onclick) node.onclick({ preventDefault() {} }); },
    append(...kids) { node.children.push(...kids); },
    replaceChildren(...kids) { node.children.length = 0; node.children.push(...kids); },
    add(option) { node.options.push(option); },
    appendChild(kid) { node.children.push(kid); return kid; },
    querySelector() { return null; },
    classList: { toggle() {}, add() {}, remove() {} },
  };
  return node;
}

const ids = new Map();
const document = {
  getElementById(id) {
    if (!ids.has(id)) ids.set(id, makeElement(id === 'list' ? 'ul' : 'div'));
    return ids.get(id);
  },
  createElement(tag) { return makeElement(tag); },
  querySelector(selector) {
    if (!ids.has(selector)) ids.set(selector, makeElement(selector === 'form' ? 'form' : 'div'));
    return ids.get(selector);
  },
};

const store = new Map();
const localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => { store.set(key, String(value)); },
  removeItem: (key) => { store.delete(key); },
  get length() { return store.size; },
  key: (index) => [...store.keys()][index] ?? null,
};

const context = {
  document, localStorage, console, Math, Date, JSON, Object, Array, String, Number, Boolean,
  Set, Map, Intl, parseInt, parseFloat, isNaN, Blob: class {}, URL: { createObjectURL: () => 'blob:', revokeObjectURL() {} },
  AbortSignal: { timeout: () => undefined },
  navigator: { onLine: true },
  location: { hash: '#unit1' },
  window: { addEventListener() {}, onkeydown: null, onhashchange: null },
  setInterval: () => 1, clearInterval() {}, setTimeout: () => 1, clearTimeout() {},
  confirm: () => true, alert() {},
  Option: function Option(text, value) { return { text, value }; },
};
context.globalThis = context;

const source = fs.readFileSync('catalog.js', 'utf8') + '\n' + fs.readFileSync('wordmeta.js', 'utf8') + '\n' + fs.readFileSync('practice.js', 'utf8');
vm.runInNewContext(source, context, { timeout: 5000 });

const text = (node) => [node.textContent, ...node.children.map(text)].join(' ');
const panel = ids.get('quest');
assert(panel, '练习面板应已渲染');
const shown = text(panel);
assert(ids.get('practiceTitle').textContent.includes('章节专练'), '标题应进入章节专练：' + ids.get('practiceTitle').textContent);
assert(/A\. /.test(shown), '选项应带 A–D 标号');
assert(!/undefined|NaN|\[object/.test(shown), '渲染结果不应出现 undefined/NaN：' + shown.slice(0, 120));

const buttons = [];
const walk = (node) => { if (node.tagName === 'button' && node.onclick) buttons.push(node); node.children.forEach(walk); };
walk(panel);
assert(buttons.length >= 4, '每题应至少渲染四个可点选项');
const options = buttons.filter((button) => /^[A-D]\. /.test(button.textContent));
assert.equal(options.length >= 4, true, '应有四个带标号的选项');
options[0].click();
const after = text(panel);
assert(/答对了|正确答案是/.test(after), '作答后应给出对错反馈：' + after.slice(0, 80));
assert(/下一题|查看结果/.test(after), '作答后应给出下一步按钮');

// 键盘作答：A–D 与 1–4 都应命中选项
const nextButton = (() => {
  const found = [];
  const scan = (node) => { if (node.tagName === 'button' && /下一题|查看结果/.test(node.textContent)) found.push(node); node.children.forEach(scan); };
  scan(panel);
  return found[0];
})();
assert(nextButton, '应有下一题按钮');
nextButton.click();
assert(context.window.onkeydown, '进入下一题后应监听键盘');
context.window.onkeydown({ key: 'b', preventDefault() {}, altKey: false, ctrlKey: false, metaKey: false });
const answered = text(panel);
assert(/答对了|正确答案是/.test(answered), '按键作答也应给出反馈');

// 走完一整组：每步优先点选项，其次点下一题，直到结算页出现
const buttonsIn = (root) => { const found = []; const scan = (node) => { if (node.tagName === 'button' && node.onclick) found.push(node); node.children.forEach(scan); }; scan(root); return found; };
for (let step = 0; step < 40; step += 1) {
  if (ids.get('stars').textContent.includes('章节专练已完成')) break;
  const list = buttonsIn(panel);
  const option = list.find((button) => /^[A-D]\. /.test(button.textContent));
  const next = list.find((button) => /下一题|查看结果/.test(button.textContent));
  const target = option || next;
  if (!target) break;
  if (option) context.window.onkeydown = null;
  target.click();
}
assert(ids.get('stars').textContent.includes('章节专练已完成'), '应能走到结算页：' + ids.get('stars').textContent);
const summary = text(panel);
assert(/答对 \d+ \/ 8 题/.test(summary), '结算页应给出得分：' + summary.slice(0, 80));
if (summary.includes('错过的题')) {
  assert(/展开错题与解析/.test(summary), '有错题时应给出解析折叠块');
  const retry = buttonsIn(panel).find((button) => /只重做这 \d+ 题/.test(button.textContent));
  assert(retry, '应能只重做错题');
  retry.click();
  assert(/A\. /.test(text(panel)), '重做时应重新渲染题目');
  assert(/\d+ \/ \d+ 题/.test(ids.get('stars').textContent), '重做时应有题号');
}
console.log('章节专练界面冒烟通过：渲染、作答、键盘、结算与错题重做都正常');

const pick = ids.get('wordUnit');
assert(pick.children.length >= 40, '单元下拉应列出初中六册全部单元：' + pick.children.length);
pick.value = '0';
pick.onchange();
const wordNode = ids.get('word');
assert(/^[A-Za-z]+$/.test(wordNode.textContent), '选单元后应给出该单元的单词：' + wordNode.textContent);
assert(ids.get('stats').textContent.includes('人教版七上 · Starter Unit 1'), '统计行应显示所选单元：' + ids.get('stats').textContent);
ids.get('know').click();
const scoped = JSON.parse(store.get('dbb.open.v1.初中.0') || '{}');
assert(scoped.history && Object.keys(scoped.history).length === 1, '单元专练进度应单独存档');
pick.value = '-1';
pick.onchange();
assert(!JSON.parse(store.get('dbb.open.v1.初中')).history[Object.keys(scoped.history)[0]],
  '单元进度不应写进整册进度');
console.log('英语单元打卡冒烟通过：选单元、限词、独立存档都正常');

pick.value = '-1';
pick.onchange();
const phon = ids.get('phonetic').textContent;
assert(/^\/.+\/$/.test(phon), '应显示音标：' + phon);
assert(ids.get('wordTag').textContent.length > 0, '应显示中考或柯林斯标记：' + ids.get('wordTag').textContent);
const zkBox = ids.get('zkOnly');
zkBox.checked = true;
zkBox.onchange();
assert(ids.get('stats').textContent.includes('只练中考词'), '勾选后应提示只练中考词：' + ids.get('stats').textContent);
const zkWord = ids.get('word').textContent;
assert(/^[A-Za-z]+$/.test(zkWord), '勾选后仍应给出单词：' + zkWord);
assert(JSON.parse(store.get('dbb.open.v1.初中#zk')).history !== undefined, '中考词应单独存档');
assert(ids.get('wordTag').textContent.includes('中考高频'), '中考词应标出中考高频：' + ids.get('wordTag').textContent);
zkBox.checked = false;
zkBox.onchange();
console.log('音标与中考筛选冒烟通过：音标、星级、只练中考词都正常');

for (let i = 0; i < 4; i++) ids.get('miss').click();
const listItems = ids.get('list').children;
assert(listItems.some(item => item.className === 'unitHead'), '生词本应按单元分组：' + listItems.map(item => item.textContent).join(' | '));
assert(/个单元/.test(ids.get('notebook').textContent), '生词本标题应给出单元数：' + ids.get('notebook').textContent);
assert(!listItems.map(item => item.textContent).join(' ').includes('undefined'), '生词本不应出现 undefined');
console.log('生词本按单元回看冒烟通过：分组标题、单元数与词条都正常');
