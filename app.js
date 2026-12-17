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
