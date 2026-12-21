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
      if (state.day === today() && state.queue.length) {
        const word=state.queue[0];
        record(state, known);
        countPractice('english');
        if(group==='初中'){
          try{
            if(localStorage.getItem('dbb.egg')){
              const key='dbb.pet.words';
              const log=JSON.parse(localStorage.getItem(key)||'{}');
              const seen=log[today()]??=[];
              if(!seen.includes(word)){
                seen.push(word);
                localStorage.setItem(key,JSON.stringify(log));
              }
            }
          }catch{warning();}
        }
      }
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
  const daily=setupDaily(el,warning);
  function route() {
    if(location.hash==='#junior')grade.value='初中';
    const active=location.hash==='#daily';
    el('daily').hidden=!active;
    const math = location.hash === '#fractions';
    const pair = location.hash === '#pair';
    el('pair').hidden = !pair;
    document.querySelector('main').classList.toggle('playing',pair);
    el('fractions').hidden = !math;
    el('english').hidden = math || pair || active;
    document.querySelector('footer').hidden=pair || active;
    if(active) return daily();
    if (pair) return;
    if (math) problem(); else cards();
  }
  window.onhashchange = route;
  route();
  setupPair(el);
}

function shuffled(items) {
  const result = items.slice();
  for (let i=result.length-1; i>0; i--) {
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

function pairDeck(topic,science,labs) {
  if (topic===0) return shuffled(science).slice(0,5).map(q=>[q[0],q[1],q[2],q[6]]);
  if (topic===1) return shuffled(labs).slice(0,5).map(q=>[q[0]+' '+q[1],q[11],q[12],q[13]]);
  if (topic===2) {
    const words=shuffled(examples.初中.split('|')).map(s=>s.split(' '));
    return words.slice(0,5).map(([word,meaning],i)=>{
      const [other,translation]=words[i+5];
      return [word,[meaning,translation],0,word+' 是“'+meaning+'”，'+other+' 是“'+translation+'”。'];
    });
  }
  return shuffled(Array.from({length:18},(_,i)=>i+2)).slice(0,5).map(a=>{
    const b=2+Math.floor(Math.random()*10);
    const c=1+Math.floor(Math.random()*12);
    return [c+' − '+a+' × '+b+' = ?',[String(c-a*b),String((c-a)*b)],0,
      '先算乘法，'+a+' × '+b+' = '+a*b+'，再算 '+c+' − '+a*b+' = '+(c-a*b)+'。'];
  });
}
if (typeof document==='undefined') module.exports.pairDeck=pairDeck;

function setupPair(el) {
  const sides=['left','right'], keys=['AS','KL'];
  const next=el('advance'), retry=el('retry'), topic=el('topic');
  let deck, index, scores, misses, picks;
  function start(cards) {
    deck=cards;
    index=0;
    scores=[0,0];
    misses=[];
    retry.hidden=topic.disabled=true;
    show();
  }
  function scoreboard() {
    sides.forEach((side,i)=>{
      el(side+'Score').textContent=['青竹','蓝鲸'][i]+' · '+scores[i]+' 分';
    });
  }
  function show() {
    const [question,choices,answer,why]=deck[index];
    picks=[null,null];
    next.hidden=true;
    el('sides').hidden=false;
    el('round').textContent='第 '+(index+1)+' / '+deck.length+' 题';
    el('ask').textContent=question;
    el('reveal').textContent='请各自选择，左右选项顺序可能不同。';
    scoreboard();
    sides.forEach((side,i)=>{
      const box=el(side+'Keys');
      box.replaceChildren();
      shuffled([0,1]).forEach((choice,j)=>{
        const btn=document.createElement('button');
        btn.textContent=keys[i][j]+' · '+choices[choice];
        btn.onclick=()=>{
          if (picks[i]!==null) return;
          picks[i]=choice;
          box.textContent='已选好 ✓';
          if (picks.includes(null)) return;
          picks.forEach((pick,k)=>{
            if (pick===answer) scores[k]++;
            el(sides[k]+'Keys').textContent=(pick===answer?'答对了 · ':'再想想 · ')+choices[pick];
          });
          if (picks.some(p=>p!==answer)) misses.push(deck[index]);
          scoreboard();
          el('reveal').textContent='答案是「'+choices[answer]+'」。'+why;
          next.textContent=index+1===deck.length?'查看战报':'下一题';
          next.hidden=false;
        };
        box.append(btn);
      });
    });
    el('ask').focus({preventScroll:true});
    el('round').scrollIntoView({block:'start'});
  }
  next.onclick=()=>{
    if (!topic.disabled) return start(pairDeck(topic.selectedIndex,dailyScience,campLabs));
    if (++index<deck.length) return show();
    topic.disabled=false;
    el('round').textContent=deck.length+' 题完成';
    el('ask').textContent=scores[0]===scores[1]?'平分秋色！':(scores[0]>scores[1]?'青竹':'蓝鲸')+'领先！';
    sides.forEach(side=>el(side+'Keys').replaceChildren());
    el('reveal').textContent='共同答对 '+(deck.length-misses.length)+' / '+deck.length+' 题。'+
      (misses.length?'还有 '+misses.length+' 题可以一起再试试。':'默契满分！试试换个主题吧。');
    retry.hidden=!misses.length;
    next.textContent='再来一局';
  };
  topic.onchange=()=>{ retry.hidden=true; };
  retry.onclick=()=>start(shuffled(misses));
  window.addEventListener('keydown',event=>{
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || el('pair').hidden || !next.hidden) return;
    keys.forEach((letters,i)=>{
      const j=letters.indexOf(event.key.toUpperCase());
      if (j>=0) el(sides[i]+'Keys').children[j]?.click();
    });
  });
}

function dailyDeck(day,science) {
  const words=examples.初中.split('|').map(w=>w.split(' '));
  const deck=[];
  for(let i=0;i<3;i++){
    const n=day*3+i;
    const [word,meaning]=words[n%words.length];
    const [other,wrong]=words[(n+1+day%23)%words.length];
    deck.push([word,[meaning,wrong],0,other+' 的意思是“'+wrong+'”。']);
    const a=3+n%13,b=2+n%8,c=2+n%15;
    deck.push([c+' − '+a+' × '+b+' = ?',[String(c-a*b),String((c-a)*b)],0,
      '先算乘法，'+a+' × '+b+' = '+a*b+'，再用 '+c+' 减去 '+a*b+'。']);
    const q=science[n%science.length];
    deck.push([q[0],q[1],q[2],q[6]]);
  }
  return deck.map(([q,options,key,why],i)=>{
    const flip=Math.floor(Math.abs(Math.sin(day*9+i))*10000)%2;
    return [q,flip?options.slice().reverse():options,key^flip,why];
  });
}
if(typeof document==='undefined')module.exports.dailyDeck=dailyDeck;

function setupDaily(el,warning){
  const panel=el('quest');
  let history={},volatile=false;
  function load(){
    if(volatile)return;
    try{history=JSON.parse(localStorage.getItem('dbb.daily'))||history;}
    catch{volatile=true;warning();}
  }
  function add(tag,text,action){
    const node=document.createElement(tag);
    node.textContent=text;
    if(action)node.onclick=action;
    panel.append(node);
    return node;
  }
  function render(feedback=false){
    load();
    const day=today(),deck=dailyDeck(day,dailyScience);
    const answers=history[day]??[];
    const count=answers.length;
    if(!count)feedback=false;
    const stars=answers.filter((a,i)=>a===deck[i][2]).length;
    let streak=0;
    while(history[day-(count===9?0:1)-streak]?.length===9)streak++;
    el('stars').textContent='★ '+stars+' / 9　·　连续完成 '+streak+' 天';
    el('meter').value=count;
    panel.replaceChildren();
    if(count===9&&!feedback){
      add('h2','今日通关！获得 '+stars+' 颗星');
      const goal=[1,3,7,21].find(n=>n>streak);
      add('p',([1,3,7,21].includes(streak)?'达成「连闯 '+streak+' 天」！':'')+
        (goal?'再坚持 '+(goal-streak)+' 天获得下一枚徽章。':'已集齐连续闯关徽章！'));
      add('a','查看我的成长 →').href='index.html#growth';
      if(stars<9)add('h3','今日错题回顾');
      deck.forEach(([q,opts,key,why],i)=>{
        if(answers[i]!==key){
          add('b',q+' → '+opts[key]);
          add('p',why);
        }
      });
      return;
    }
    const i=count-Number(feedback);
    const [q,opts,key,why]=deck[i];
    add('small',['英语','数学','科学'][i%3]+' · 第 '+(i+1)+' / 9 题');
    add('h2',q);
    if(feedback){
      add('p',(answers[i]===key?'答对了！':'再看一遍。')+'答案是「'+opts[key]+'」。'+why);
      add('button',count===9?'查看今日成果':'下一题',()=>render()).className='primary';
    }else opts.forEach((opt,j)=>add('button',opt,()=>{
      load();
      if(day!==today()||(history[day]?.length||0)!==count)return render();
      history[day]=answers.concat(j);
      try{localStorage.setItem('dbb.daily',JSON.stringify(history));}
      catch{volatile=true;warning();}
      render(true);
    }));
  }
  function refresh(){
    if(!el('daily').hidden)render();
  }
  window.addEventListener('storage',e=>{if(e.key==='dbb.daily')refresh();});
  let date=today();
  setInterval(()=>{if(date!==today()){date=today();refresh();}},10000);
  return render;
}
