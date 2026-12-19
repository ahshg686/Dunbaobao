'use strict';
const examples = {
  初中: 'river 河流|garden 花园|bridge 桥|weather 天气|cloud 云|travel 旅行|picnic 野餐|healthy 健康的|library 图书馆|borrow 借入|return 归还|lesson 课|quiet 安静的|careful 仔细的|share 分享|choose 选择|future 未来|useful 有用的|habit 习惯|protect 保护|forest 森林|museum 博物馆|invite 邀请|practice 练习|prepare 准备|journey 旅程|improve 改进',
  高中: 'hypothesis 假设|evidence 证据|observe 观察|analyze 分析|variable 变量|estimate 估计|accurate 准确的|conclude 得出结论|significant 显著的|adapt 适应|diverse 多样的|sustainable 可持续的|resource 资源|efficient 高效的|perspective 视角|challenge 挑战|potential 潜力|strategy 策略|evaluate 评价|contrast 对比|consequence 后果|independent 独立的|illustrate 举例说明|essential 必不可少的'
};
const dailyLimit = 15;
const intervals = [1,2,4,7,15];
function today(date = new Date()) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}
function schedule(state, words, day) {
  if (state.day === day) {
    // Keep completed days closed and preserve the order of unfinished cards.
    if (state.total === 10 && state.queue.length) {
      const extra = words.filter(w => !state.history[w] && !state.queue.includes(w))
        .slice(0,dailyLimit-state.total);
      state.queue.push(...extra);
      state.total += extra.length;
    }
    return;
  }
  const history = state.history;
  const reviews = words.filter(w => history[w]?.due != null && history[w].due <= day)
    .sort((a,b) => Number(history[b].hard) - Number(history[a].hard)
      || history[a].due - history[b].due || history[b].misses - history[a].misses);
  const fresh = words.filter(w => !history[w]);
  const count = Math.min(reviews.length, Math.max(3, dailyLimit - fresh.length));
  state.queue = reviews.slice(0,count).concat(fresh.slice(0,dailyLimit-count));
  state.total = state.queue.length;
  state.day = day;
}
function record(state, known) {
  const word = state.queue.shift();
  if (!word) return;
  const entry = state.history[word] ??= { misses:0, passes:0, hard:false };
  if (!known) {
    entry.hard = true;
    entry.misses++;
    entry.passes = 0;
  } else if (entry.due <= state.day) {
    entry.passes++;
  }
  entry.due = entry.passes >= intervals.length ? null : state.day + intervals[entry.passes];
  if (entry.due === null) entry.hard = false;
  if (!state.queue.length) state.days++;
}

function calculate(a,b,op,c,d) {
  const formulas = {
    '＋':[a*d+c*b,b*d,'(' + a*d + ' + ' + c*b + ')/' + b*d],
    '−':[a*d-c*b,b*d,'(' + a*d + ' − ' + c*b + ')/' + b*d],
    '×':[a*c,b*d,'(' + a + ' × ' + c + ')/(' + b + ' × ' + d + ')'],
    '÷':[a*d,b*c,a + '/' + b + ' × ' + d + '/' + c]
  };
  const [n,m,step] = formulas[op];
  let x = Math.abs(n), y = m;
  while (y) [x,y] = [y,x%y];
  return {n,m, explanation: step + ' = ' + n + '/' + m + ' = ' + n/x + (m === x ? '' : '/' + m/x)};
}
function matches(answer, result) {
  if (!/^-?\d{1,8}(\/\d{1,8})?$/.test(answer.trim())) return null;
  const [n,m=1] = answer.trim().split('/').map(Number);
  return m ? n*result.m === m*result.n : null;
}
if (typeof document === 'undefined') {
  module.exports = {schedule, record, calculate, matches, examples, today};
} else {
  const el = id => document.getElementById(id);
  const cache = new Map();
  function warning() { el('warning').textContent = '无法使用本地存储，本次进度仅暂存于页面中。'; }
  function read(key, initial) {
    if (!cache.has(key)) {
      try { initial = JSON.parse(localStorage.getItem('dbb.open.v1.' + key)) ?? initial; }
      catch { warning(); }
      cache.set(key,initial);
    }
    return cache.get(key);
  }
  function save(key, value) {
    try { localStorage.setItem('dbb.open.v1.' + key,JSON.stringify(value)); }
    catch { warning(); }
  }
  const grade = el('grade');
  grade.value = read('preference',{grade:'初中'}).grade;
  function countPractice(type) {
    const day=today();
    const weeks=read('weeks',{});
    for(const key of Object.keys(weeks)) if(Number(key)<day-13)delete weeks[key];
    const row=weeks[day]??={english:0,math:0};
    row[type]++;
    save('weeks',weeks);
  }
  function cards() {
    const group = grade.value;
    const bank = Object.fromEntries(examples[group].split('|').map(pair => pair.split(' ')));
    const state = read(group,{days:0,history:{}});
    schedule(state,Object.keys(bank),today());
    save(group,state);
    const word = state.queue[0];
    el('stats').textContent = '累计打卡 ' + state.days + ' 天 · 今日完成 ' + (state.total-state.queue.length) + '/' + state.total;
    el('word').textContent = word || (state.total ? '今日已完成' : '今天暂无到期词');
    el('actions').hidden = !word;
    el('meaning').textContent = word ? '先想想它的意思' : '可以打开下方生词本复习。';
    el('show').onclick = () => { el('meaning').textContent = bank[word]; };
    el('say').onclick = () => {
      if (!window.speechSynthesis) {
        el('meaning').textContent = '当前浏览器不支持朗读。';
        return;
      }
      speechSynthesis.cancel();
      const speech = new SpeechSynthesisUtterance(word);
      speech.lang = 'en-US';
      speech.rate = 0.85;
      speech.onerror = e => {
        if (state.queue[0] === word && !['canceled','interrupted'].includes(e.error))
          el('meaning').textContent = '朗读失败，请检查设备的英语语音包。';
      };
      speechSynthesis.speak(speech);
    };
    function mark(known) {
      if (state.day === today() && state.queue.length) { record(state, known); countPractice('english'); }
      cards();
    }
    el('know').onclick = () => mark(true);
    el('miss').onclick = () => mark(false);
    const hard = Object.keys(state.history).filter(w => state.history[w].hard)
      .sort((a,b) => state.history[a].due - state.history[b].due);
    el('notebook').textContent = '生词本 · ' + hard.length + ' 词';
    el('list').replaceChildren();
    for (const w of hard) {
      const item = document.createElement('li');
      const h = state.history[w];
      const wait = h.due - today();
      item.textContent = w + ' · ' + bank[w] + ' · ' + h.passes + '/5 · ' + (wait > 0 ? wait + ' 天后' : '已到期');
      el('list').append(item);
    }
  }
  grade.onchange = () => {
    const pref = read('preference',{});
    pref.grade = grade.value;
    save('preference',pref);
    cards();
  };
  const progress = read('math',{total:0,correct:0});
  const op = el('operation');
  function problem() {
    const roll = () => 1 + Math.floor(Math.random()*8);
    progress.question ??= [roll(),roll()+1,op.value,roll(),roll()+1];
    const [a,b,sign,c,d] = progress.question;
    op.value = sign;
    el('problem').textContent = a + '/' + b + ' ' + sign + ' ' + c + '/' + d;
    el('score').textContent = '累计答对 ' + progress.correct + ' / ' + progress.total + ' 题';
    el('steps').textContent = progress.feedback || '';
    el('next').hidden = !progress.feedback;
    el('submit').hidden = !!progress.feedback;
    el('answer').disabled = !!progress.feedback;
    el('answer').value = progress.answer || '';
    save('math',progress);
  }
  document.querySelector('form').onsubmit = e => {
    e.preventDefault();
    if (progress.feedback) return;
    const result = calculate(...progress.question);
    const correct = matches(el('answer').value,result);
    if (correct === null) {
      el('steps').textContent = '请输入整数或分数，分母不能为零，每个数最多 8 位。';
      return;
    }
    progress.total++;
    countPractice('math');
    if (correct) progress.correct++;
    progress.answer = el('answer').value;
    progress.feedback = (correct ? '答对了！' : '再看一遍计算过程：') + result.explanation;
    problem();
  };
  op.onchange = el('next').onclick = () => {
    progress.question = progress.answer = progress.feedback = null;
    problem();
  };
  function route() {
    const math = location.hash === '#fractions';
    el('fractions').hidden = !math;
    el('english').hidden = math;
    if (math) problem(); else cards();
  }
  window.onhashchange = route;
  route();
}
