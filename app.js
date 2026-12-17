const find = selector => document.querySelector(selector);
const arm = find('#arm');
function balance() {
  const distance = Number(arm.value);
  const torque = 4 * distance;
  const direction = Math.sign(torque - 12);
  find('#length').textContent = distance + ' 米';
  find('#weight').setAttribute('transform', 'translate(' + (180 + 30 * distance) + ' 0)');
  find('#beam').setAttribute('transform', 'rotate(' + direction * 12 + ' 180 74)');
  find('#result').textContent = '左 12 N·m　右 ' + torque + ' N·m　' +
    ['左侧下沉', '平衡了！', '右侧下沉'][direction + 1];
}
arm.oninput = balance;
balance();

const search = find('input[type=search]');
const grid = find('#grid');
let selected = '全部';
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function render() {
  const keyword = search.value.trim().toLowerCase();
  grid.replaceChildren();
  for (const button of find('nav').children) {
    button.setAttribute('aria-pressed', String(button.textContent === selected));
  }
  for (const {subject, title, description, url, stage} of tools) {
    if (level.value !== '全部学段' && stage !== '初高中' && stage !== level.value) continue;
    if (selected !== '全部' && subject !== selected) continue;
    if (!(subject + title + description).toLowerCase().includes(keyword)) continue;
    if (!url.startsWith('https://')) continue;
    const link = element('a', '');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(element('small', subject + (level.value === '全部学段' ? ' · ' + stage : '') + '　↗'), element('b', title), element('p', description));
    grid.append(link);
  }
  find('#count').textContent = grid.childElementCount + ' 项';
  if (!grid.childElementCount) grid.textContent = '没有找到工具，请切换学科或换个关键词。';
}
for (const subject of new Set(['全部', ...tools.map(tool => tool.subject)])) {
  const button = element('button', subject);
  button.onclick = () => { selected = subject; render(); };
  find('nav').append(button);
}
const level = find('#stage');
level.value = '初中';
function lesson(math) {
  find('#quadratic').hidden = !math;
  find('#balance').hidden = math;
  find('#lever').setAttribute('aria-pressed', String(!math));
  find('#curve').setAttribute('aria-pressed', String(math));
}
find('#lever').onclick = () => lesson(false);
find('#curve').onclick = () => lesson(true);
level.onchange = () => {
  find('#guide').hidden = level.value === '高中';
  lesson(level.value === '高中');
  render();
};
function plot() {
  const h = Number(find('#shift').value);
  const sign = Number(find('#sign').value);
  const y = x => sign * (x - h) ** 2;
  const point = x => [160 + 35*x, 105 - 4*y(x)].join(' ');
  const line = n => 'M' + Array.from({length: 40*n + 1}, (_, i) => point(i/20 - n)).join(' L');
  find('#full').setAttribute('d', line(4));
  find('#part').setAttribute('d', line(2));
  const candidates = [...new Set([-2, Math.max(-2, Math.min(2,h)), 2])];
  const values = candidates.map(y);
  const min = Math.min(...values), max = Math.max(...values);
  const hits = candidates.filter(x => y(x) === min || y(x) === max);
  find('#dots').setAttribute('d', hits.map(x => 'M'+point(x)+'h0.01').join(' '));
  find('#hValue').textContent = h;
  find('#formula').textContent = 'y = ' + (sign < 0 ? '−' : '') + (h ? '(x ' + (h > 0 ? '− ' : '+ ') + Math.abs(h) + ')' : 'x') + '²';
  const label = v => v + '（x = ' + candidates.filter(x => y(x) === v).join(' 或 ') + '）';
  find('#extrema').textContent = '最小值 ' + label(min) + '　最大值 ' + label(max);
}
find('#shift').oninput = find('#sign').onchange = plot;
plot();
search.oninput = render;
render();

const grades = {'7':'七年级','8':'八年级','9':'九年级'};
const terms = {'1':'上册','2':'下册'};
const learn = 'https://learn.dunbaobao.com/';
const units = find('#unit');
let book = '7-1';
try {
  const saved = localStorage.getItem('dbb.guide.book');
  if (Object.hasOwn(guides,saved)) book = saved;
} catch { /* Private browsing can disable storage. */ }

function picker(selector, labels, index) {
  const group = find(selector);
  for (const [value, title] of Object.entries(labels)) {
    const button = element('button', title);
    button.value = value;
    button.onclick = () => {
      const next = book.split('-');
      next[index] = value;
      if (book === next.join('-')) return;
      book = next.join('-');
      try { localStorage.setItem('dbb.guide.book',book); } catch {}
      showBook();
    };
    group.append(button);
  }
}
picker('#grades',grades,0);
picker('#terms',terms,1);

function updateDictionary() {
  find('#dictionary').href = learn + '?book=' + book +
    (units.value ? '&unit=' + encodeURIComponent(units.value) : '') + '#words';
}
units.onchange = updateDictionary;
function showBook() {
  const title = grades[book[0]] + terms[book[2]];
  const [count, topics] = guides[book];
  for (const selector of ['#grades','#terms']) {
    for (const b of find(selector).children) {
      b.setAttribute('aria-pressed',String(b.value === book[selector === '#grades' ? 0 : 2]));
    }
  }
  find('#bookTitle').textContent = title + ' · 参考词表';
  find('#daily').href = learn + '?book=' + book;
  units.replaceChildren();
  const names = book === '7-1' ? ['Starter 1','Starter 2','Starter 3'] : [];
  for (let i=1;i<=count;i++) names.push('Unit '+i);
  for (const name of ['',...names]) {
    const option = element('option',name || '整册');
    option.value = name;
    units.append(option);
  }
  units.value = '';
  updateDictionary();
  find('#topicTitle').textContent = title + ' · 章节推荐';
  const container = find('#topics');
  container.replaceChildren();
  for (const [subject,topic,path] of topics) {
    const link = element('a','');
    link.href = path.startsWith('?tool=') ? 'https://dunbaobao.com/'+path : learn+'#labs/'+path;
    link.append(element('small',subject+'　↗'),element('b',topic));
    container.append(link);
  }
}
showBook();
