'use strict';
const examples = {
  初中: typeof document==='undefined'?require('./catalog.js').juniorExamples:juniorExamples,
  高中: 'hypothesis 假设|evidence 证据|observe 观察|analyze 分析|variable 变量|estimate 估计|accurate 准确的|conclude 得出结论|significant 显著的|adapt 适应|diverse 多样的|sustainable 可持续的|resource 资源|efficient 高效的|perspective 视角|challenge 挑战|potential 潜力|strategy 策略|evaluate 评价|contrast 对比|consequence 后果|independent 独立的|illustrate 举例说明|essential 必不可少的',
  juniorUnits: typeof document==='undefined'?require('./catalog.js').juniorUnits:juniorUnits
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
// 教材单元反查：词表按单元顺序排列，累加词数即可定位每个词属于哪一单元。
function unitLookup(group, words) {
  const units = group === '初中' ? examples.juniorUnits : null;
  if (!Array.isArray(units) || !units.length) return () => '';
  const map = new Map();
  let at = 0;
  for (const [name, count, grade] of units) {
    for (let i = 0; i < count && at + i < words.length; i++) map.set(words[at + i], '人教版' + (grade || '') + ' · ' + name);
    at += count;
  }
  return word => map.get(word) || '';
}
if (typeof document === 'undefined') {
  module.exports = {schedule, record, calculate, matches, examples, today, unitLookup};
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
  const wordUnit = el('wordUnit');
  grade.value = '初中';
  function fillUnits() {
    const pairs = grade.value === '初中'
      ? examples.juniorUnits.map((unit,index) => [index, unit[2] + ' · ' + unit[0]])
      : [];
    wordUnit.replaceChildren();
    const all = document.createElement('option');
    all.value = '-1';
    all.textContent = '全部单元';
    wordUnit.append(all);
    for (const [index,label] of pairs) {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = label;
      wordUnit.append(option);
    }
    wordUnit.hidden = !pairs.length;
    const pref = read('preference',{});
    wordUnit.value = pairs.some(([index]) => index === pref.unit) ? String(pref.unit) : '-1';
  }
  fillUnits();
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
    const lookup = unitLookup(group, Object.keys(bank));
    const picked = group === '初中' ? Number(wordUnit.value) : -1;
    const zk = group === '初中' && el('zkOnly').checked;
    const info = word => (typeof wordMeta === 'object' && wordMeta ? wordMeta[word] : null) || null;
    const scoped = (picked >= 0 && examples.juniorUnits[picked]
      ? Object.keys(bank).filter(word => lookup(word).endsWith(' · ' + examples.juniorUnits[picked][0]))
      : Object.keys(bank)).filter(word => !zk || (info(word)?.[2] === 1));
    const key = group + (picked >= 0 ? '.' + picked : '') + (zk ? '#zk' : '');
    const state = read(key,{days:0,history:{}});
    schedule(state,scoped,today());
    save(key,state);
    const word = state.queue[0];
    const unit = word ? lookup(word) : '';
    el('stats').textContent = '累计打卡 ' + state.days + ' 天 · 今日完成 ' + (state.total-state.queue.length) + '/' + state.total + (unit ? ' · ' + unit : '') + (zk ? ' · 只练中考词' : '');
    el('word').textContent = word || (state.total ? '今日已完成' : '今天暂无到期词');
    const detail = word ? info(word) : null;
    el('phonetic').textContent = detail && detail[0] ? '/' + detail[0] + '/' : '';
    el('wordTag').textContent = word && detail
      ? [detail[2] === 1 ? '中考高频' : '', detail[1] ? '柯林斯 ' + detail[1] + '★' : ''].filter(Boolean).join(' · ')
      : '';
    el('actions').hidden = !word;
    el('meaning').textContent = word ? '先想想它的意思' : (picked >= 0 ? '本单元今天已练完，可换单元或用下方生词本复习。' : (zk ? '中考高频词今天已练完，取消勾选可以继续练整册。' : '可以打开下方生词本复习。'));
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
    const unitOrder = new Map(examples.juniorUnits.map((unit,index) => ['人教版' + (unit[2] || '') + ' · ' + unit[0], index]));
    const unitOf = word => unitOrder.get(lookup(word)) ?? examples.juniorUnits.length;
    const hard = Object.keys(state.history).filter(w => state.history[w].hard)
      .sort((a,b) => unitOf(a) - unitOf(b) || state.history[a].due - state.history[b].due);
    const perUnit = new Map();
    for (const word of hard) {
      const label = lookup(word).replace('人教版','') || '未归类';
      perUnit.set(label,(perUnit.get(label) || 0) + 1);
    }
    el('notebook').textContent = '生词本 · ' + hard.length + ' 词' + (perUnit.size ? ' · ' + perUnit.size + ' 个单元' : '');
    el('list').replaceChildren();
    let openUnit = '';
    for (const w of hard) {
      const h = state.history[w];
      const wait = h.due - today();
      const unit = lookup(w).replace('人教版','');
      if (unit && unit !== openUnit) {
        openUnit = unit;
        const head = document.createElement('li');
        head.className = 'unitHead';
        head.textContent = unit + ' · ' + perUnit.get(unit) + ' 词';
        el('list').append(head);
      }
      const item = document.createElement('li');
      item.textContent = w + ' · ' + bank[w] + ' · ' + h.passes + '/5 · ' + (wait > 0 ? wait + ' 天后' : '已到期');
      el('list').append(item);
    }
  }
  grade.onchange = () => {
    const pref = read('preference',{});
    pref.grade = grade.value;
    pref.unit = -1;
    save('preference',pref);
    fillUnits();
    cards();
  };
  wordUnit.onchange = () => {
    const pref = read('preference',{});
    pref.unit = Number(wordUnit.value);
    save('preference',pref);
    cards();
  };
  const zkOnly = el('zkOnly');
  zkOnly.checked = !!read('preference',{}).zk;
  zkOnly.onchange = () => {
    const pref = read('preference',{});
    pref.zk = zkOnly.checked;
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
    if(location.hash==='#myUnit')wordUnit.value=String(currentRange().en);
    const active=/^#(daily|review[012]?|drill[012]|unit\d+)$/.test(location.hash);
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
      const [other,translation]=words.slice(i+5).find(([,text])=>text!==meaning);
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

// 章节专练：只取某一章的题，按 seed 决定顺序与选项位置，题量与解析都沿用题库。
function unitDeck(unit,seed,bank=mathBank,units=mathUnits){
  const rows=bank.filter(row=>row[0]===unit);
  const count=Math.min(8,rows.length);
  const used=new Set(),deck=[];
  for(let i=0;i<count;i++){
    let j=((seed*7+i*5)%rows.length+rows.length)%rows.length;
    while(used.has(j))j=(j+1)%rows.length;
    used.add(j);
    const row=rows[j],shift=((seed+i)%4+4)%4;
    deck.push([row[2],row[3].map((_,k)=>row[3][(k+shift)%4]),(row[4]-shift+4)%4,row[5],units[unit]+' · '+row[1]]);
  }
  return deck;
}
if (typeof document==='undefined') module.exports.unitDeck=unitDeck;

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

if(typeof document==='undefined')module.exports.dailyDeck=require('./catalog.js').dailyDeck;

function setupDaily(el,warning){
  const panel=el('quest');
  let history={},volatile=false,scopes=savedRanges();
  function load(){
    if(volatile)return;
    try{scopes=savedRanges();history=JSON.parse(localStorage.getItem('dbb.daily'))||history;}
    catch{volatile=true;warning();}
  }
  function add(tag,text,action){
    const node=document.createElement(tag);
    node.textContent=text;
    if(action)node.onclick=action;
    panel.append(node);
    return node;
  }
  let records={},memoryOnly=false;
  function loadReview(){
    if(!memoryOnly)try{records=JSON.parse(localStorage.getItem('dbb.daily.review'))||{};}
    catch{memoryOnly=true;warning();}
  }
  function review(day,last){
    loadReview();
    const report=dailyReview(history,records,day,scopes);
    const subject=Number(location.hash.slice(7));
    const filtered=/^#review[012]$/.test(location.hash);
    const pending=filtered?report.pending.filter(row=>row.i%3===subject):report.pending;
    const {later,done,soon}=report;
    panel.replaceChildren();
    el('stars').textContent='待复习 '+pending.length+' 题 · 等待下次复习 '+later+' 题 · 已巩固 '+done+' 题';
    if(filtered)el('stars').textContent=['英语','数学','科学'][subject]+' · 待复习 '+pending.length+' 题';
    if(filtered&&!pending.length){
      add('h2','本科今天的错题已复习完');
      if(report.pending.length)add('a','复习其他科目 · '+report.pending.length+' 题 →').href='#review';
      add('a','同科再练 3 题 →').href='#drill'+subject;
      return;
    }
    const item=pending.find(row=>row.id!==last)||pending[0];
    if(!item){
      add('h2',later||done?'今天的错题已复习完':'近 30 天还没有错题');
      if(later)add('p','下一次复习在 '+(soon-day)+' 天后。');
      add('a','继续今日练习 →').href='#daily';
      return;
    }
    const {id,d,i,q,opts,key,why,point,answer,passes}=item;
    add('small',['英语','数学','科学'][i%3]+' · '+(d===day?'今天':(day-d)+' 天前')+' · 第 '+(passes+1)+' 次订正');
    add('h2',q);
    if(point)add('small','知识点：'+point);
    const order=opts.map((_,j)=>(j+passes)%opts.length);
    order.forEach(j=>add('button',opts[j],()=>{
      loadReview();
      if(today()!==day||!dailyReview(history,records,day,scopes).pending.some(row=>row.id===id&&row.passes===passes))return render();
      const correct=j===key;
      records[id]=reviewResult(day,passes,correct);
      for(const k of Object.keys(records))if(Number(k.split('-')[0])<day-59)delete records[k];
      try{localStorage.setItem('dbb.daily.review',JSON.stringify(records));}
      catch{memoryOnly=true;warning();}
      panel.replaceChildren();
      add('h2',correct?'答对了':'再想一想');
      add('b',q);
      add('p','首次选了「'+opts[answer]+'」，正确答案是「'+opts[key]+'」。');
      add('p',why);
      add('small',correct?['明天再复习一次。','3 天后再复习一次。','已完成三次订正。'][passes]:'这道题会保留，再试一次。');
      add('button',pending.length===1?(correct?'查看复习进度':'再试一次'):'下一题',()=>{load();review(today(),id);}).className='primary';
      el('stars').textContent=correct?'本次答对 · 待复习 '+(pending.length-1)+' 题':'仍需练习 · 待复习 '+pending.length+' 题';
    }));
  }
  function drill(subject){
    const cards=subjectDrill(today(),subject);
    el('meter').hidden=true;
    el('practiceTitle').textContent=['英语词义','数学运算顺序','科学现象'][subject]+'专项练习';
    el('practiceIntro').textContent='回练一周前的同科题目，不计入首次正确率。';
    let right=0;
    function ask(index){
      panel.replaceChildren();
      if(index===cards.length){
        el('stars').textContent='专项练习已完成';
        add('h2','答对 '+right+' / 3 题');
        add('a','回到今日学习计划 →').href='index.html#today';
        add('a','查看待复习错题 →').href='#review';
        return;
      }
      const [q,opts,key,why]=cards[index];
      el('stars').textContent='第 '+(index+1)+' / 3 题';
      add('h2',q);
      opts.forEach((opt,j)=>add('button',opt,()=>{
        if(j===key)right++;
        panel.replaceChildren();
        add('b',q);
        add('p',(j===key?'答对了。':'正确答案是「'+opts[key]+'」。')+why);
        add('button',index===2?'查看结果':'下一题',()=>ask(index+1)).className='primary';
      }));
    }
    ask(0);
  }
  function unitRun(unit){
    const deck=unitDeck(unit,today()%97);
    el('meter').hidden=true;
    el('practiceTitle').textContent=(mathUnits[unit]||'章节')+' · 章节专练';
    el('practiceIntro').textContent='按教材一章一组抽 8 题，答完看分步解析，不计入三科首次正确率。可按 1–4 或 A–D 选答案。';
    let right=0;
    const wrong=[];
    function ask(index,list){
      const cards=list||deck;
      panel.replaceChildren();
      if(index>=cards.length){
        el('stars').textContent='章节专练已完成';
        add('h2','答对 '+right+' / '+cards.length+' 题');
        if(wrong.length){
          add('p','错过的题：'+wrong.length+' 道，下面按原题顺序列出。');
          const recap=add('details','');
          const summary=document.createElement('summary');
          summary.textContent='展开错题与解析';
          recap.append(summary);
          wrong.forEach(([q,opts,key,why,point])=>{
            recap.append(add('small',point),add('b',q+' → '+opts[key]),add('p',why));
          });
          add('button','只重做这 '+wrong.length+' 题',()=>{
            const retry=wrong.slice();
            wrong.length=0;
            right=0;
            ask(0,retry);
          }).className='primary';
        }
        add('a','换一章继续 →').href='#daily';
        add('a','查看学习记录 →').href='index.html#growth';
        return;
      }
      const [q,opts,key,why,point]=cards[index];
      el('stars').textContent='第 '+(index+1)+' / '+cards.length+' 题';
      add('small',point);
      add('h2',q);
      const answer=j=>{
        const correct=j===key;
        if(correct)right++;
        else wrong.push(cards[index]);
        panel.replaceChildren();
        el('stars').textContent='第 '+(index+1)+' / '+cards.length+' 题';
        add('small',point);
        add('b',q);
        add('p',(correct?'答对了。':'正确答案是「'+opts[key]+'」。')+why);
        const next=add('button',index===cards.length-1?'查看结果':'下一题',()=>ask(index+1,cards));
        next.className='primary';
        next.focus();
        window.onkeydown=event=>{
          if(event.key==='Enter'||event.key===' '){event.preventDefault();next.click();}
        };
      };
      opts.forEach((opt,j)=>add('button','ABCD'[j]+'. '+opt,()=>answer(j)));
      window.onkeydown=event=>{
        if(event.altKey||event.ctrlKey||event.metaKey)return;
        const picked='1234'.indexOf(event.key)>=0?'1234'.indexOf(event.key):'abcd'.indexOf(event.key.toLowerCase());
        if(picked<0||picked>=opts.length)return;
        event.preventDefault();
        answer(picked);
      };
    }
    ask(0);
  }
  const picker=el('unitPick');
  if(picker&&!picker.options.length)mathUnits.forEach((name,index)=>picker.add(new Option((index<6?'七上 · ':index<12?'七下 · ':index<19?'八上 · ':index<25?'八下 · ':index<31?'九上 · ':'九下 · ')+name,index)));
  if(picker)picker.value=String(currentRange().ma);
  if(el('unitGo'))el('unitGo').onclick=()=>{location.hash='#unit'+picker.value;};
  function render(feedback=false){
    load();
    window.onkeydown=null;
    const unit=location.hash.match(/^#unit(\d+)$/);
    if(unit)return unitRun(Number(unit[1]));
    if(/^#drill[012]$/.test(location.hash))return drill(Number(location.hash.at(-1)));
    const reviewing=location.hash.startsWith('#review');
    el('meter').hidden=reviewing;
    el('practiceTitle').textContent=reviewing?'错题复习':'三科练习';
    el('practiceIntro').textContent=reviewing?'回顾近 30 天的三科错题。答对后隔天、再隔 3 天复习。答错从头复习，首次成绩保持不变。':'英语、数学、科学各 3 题。数学按北师大版七上、七下、八上、八下、九上、九下三十四章出题，每题都能看分步解析。';
    if(reviewing)return review(today());
    const day=today(),range=history[day]?.length?parseRange(scopes[day]):currentRange();
    const deck=dailyDeck(day,dailyScience,range);
    el('practiceIntro').textContent=(range?range.label+' · 英语学至 '+juniorUnits[range.en][0]+'，数学学至「'+mathUnits[range.ma]+'」。':'保留本次原题。')+'英语、数学、科学各 3 题。';
    const answers=history[day]??[];
    const count=answers.length;
    if(!count)feedback=false;
    const stars=answers.filter((a,i)=>a===deck[i][2]).length;
    el('stars').textContent='已答 '+count+' / 9 题 · 正确 '+stars+' 题';
    el('meter').value=count;
    panel.replaceChildren();
    if(count===9&&!feedback){
      add('h2','今日练习完成 · 答对 '+stars+' / 9 题');
      add('a','查看学习记录 →').href='index.html#growth';
      if(stars<9)add('a','重做错题 →').href='#review';
      const recap=add('details','');recap.hidden=stars===9;
      const summary=document.createElement('summary');summary.textContent='查看今日错题与解析';recap.append(summary);
      deck.forEach(([q,opts,key,why,point],i)=>{
        if(answers[i]!==key){
          if(point)recap.append(add('small',point));
          recap.append(add('b',q+' → '+opts[key]),add('p',why));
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
      if(!count&&range)scopes[day]=range.value;
      try{
        if(!count)localStorage.setItem('dbb.daily.scopes',JSON.stringify(scopes));
        localStorage.setItem('dbb.daily',JSON.stringify(history));
      }
      catch{volatile=true;warning();}
      render(true);
    }));
  }
  function refresh(){
    if(!el('daily').hidden)render();
  }
  window.addEventListener('storage',e=>{if(e.key==='dbb.daily'||e.key==='dbb.daily.review')refresh();});
  window.addEventListener('pageshow',refresh);
  let date=today();
  setInterval(()=>{if(date!==today()){date=today();refresh();}},10000);
  return render;
}
