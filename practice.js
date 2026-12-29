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
function reviewQuota(due,hard,late) {
  // 只把到期生词和已逾期的熟词计为优先任务，避免次日全部回放。
  const pressure=hard+late;
  const target=pressure>=15?15:pressure>=7?10:pressure>=4?6:3;
  return Math.min(due,target);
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
  const hard=reviews.filter(w=>history[w].hard).length;
  const late=reviews.filter(w=>!history[w].hard&&history[w].due<day).length;
  const count=Math.min(reviews.length,Math.max(reviewQuota(reviews.length,hard,late),dailyLimit-fresh.length));
  state.reviewCount=count;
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
    el('stats').textContent = '累计打卡 ' + state.days + ' 天 · 今日完成 ' + (state.total-state.queue.length) + '/' + state.total + (Number.isInteger(state.reviewCount)?' · 复习 '+state.reviewCount+' 词，新学 '+(state.total-state.reviewCount)+' 词':'') + (unit ? ' · ' + unit : '') + (zk ? ' · 只练中考词' : '');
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
  let endCoach;
  function route() {
    if(endCoach)endCoach();
    window.onkeydown=null;
    const landing=el('dailyHome');
    if(landing){landing.hidden=true;document.body?.classList?.remove('dailyView','dailyRun');}
    const tool=location.hash.slice(1).replace(/^(prep|after)-([0-5])-[0-8]$/,'$1-$2').replace(/^(verse|grammar|lab|course|geometry|focus|spaced|sprint|family|studio|journal|mathguide|placement|bridge|causes|scene|after|literacy|englishlab|variants|prep|clinic|language|mathlab|graph|digest|mock|vault|hub|lesson|chapters|reading|sheets|printbook|paper|map)-\d+$/,'$1');
    const coaching=['focus','spaced','sprint','family','studio','journal','mathguide','placement','bridge','causes','scene','after','literacy','englishlab','variants','prep','clinic','language','mathlab','graph','digest','mock','vault','hub','lesson','chapters','reading','sheets','printbook','course','geometry','paper','map','listen','exam','insights','report','plan','verse','grammar','calc','lab'].includes(tool);
    el('coach').hidden=!coaching;
    document.querySelector('main').classList.toggle('studyHub',['hub','after','literacy','englishlab','variants','prep','clinic','language','mathlab','graph','vault','digest','mock'].includes(tool));
    const dock=document.getElementById('studyDock');if(dock)dock.hidden=!['family','after','literacy','englishlab','variants','prep','clinic','language','mathlab','graph','digest','mock','vault','hub','lesson','chapters','reading','sheets','printbook','focus','sprint','spaced','map','paper','studio','journal','mathguide','placement','bridge','causes','scene','course','geometry'].includes(tool);
    const jump=document.querySelector('.planJump');if(jump)jump.hidden=tool==='plan';
    document.querySelectorAll?.('.studyTools a, .pathMenu a').forEach(a=>{
      if(a.hash==='#'+tool)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    const vocab=location.hash.match(/^#vocab-(\d+)$/);
    if(vocab&&juniorUnits[+vocab[1]]){grade.value='初中';fillUnits();wordUnit.value=vocab[1];zkOnly.checked=false;}
    if(location.hash==='#junior')grade.value='初中';
    if(location.hash==='#myUnit')wordUnit.value=String(currentRange().en);
    const active=/^#(daily|review[012]?|drill[012]|unit\d+)$/.test(location.hash);
    el('daily').hidden=!active;
    const math = location.hash === '#fractions';
    const pair = location.hash === '#pair';
    el('pair').hidden = !pair;
    document.querySelector('main').classList.toggle('playing',pair);
    el('fractions').hidden = !math;
    el('english').hidden = math || pair || active || coaching;
    document.querySelector('footer').hidden=pair || active;
    if(coaching){endCoach=studyCoach(el('coach'),tool);return;}
    if(active) return daily();
    if (pair) return;
    if (math) problem(); else cards();
  }
  window.onhashchange = route;
  if(typeof window.addEventListener==='function'){
    const refreshPlan=()=>{if(/^#after(?:-[0-5])?$/.test(location.hash))route();};
    window.addEventListener('pageshow',e=>{if(e.persisted)refreshPlan();});
    window.addEventListener('storage',refreshPlan);
    document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)refreshPlan();});
  }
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

// 一章一例。题干、四个选项、正确下标和解析与原题库保持同一格式。
const extraMath=[
 ['立体图形的面','下列几何体中，只有一个曲面且没有平面的是？',['圆柱','圆锥','球','长方体'],2,'球的表面全是曲面。圆柱与圆锥都有平面底面。'],
 ['乘方与相反数','计算 −(−4)²。',['16','−16','8','−8'],1,'括号内的 −4 平方得到 16，再取相反数得到 −16。'],
 ['合并同类项','化简 7a − 2b − 3a + b。',['4a − b','4a + b','10a − b','3a'],0,'将 a 和 b 的系数分别相加，得到 (7−3)a + (−2+1)b。'],
 ['余角与补角','一个角的余角是 28°，它的补角是多少？',['62°','152°','118°','28°'],2,'原角为 90°−28°=62°，补角为 180°−62°=118°。'],
 ['去括号解方程','解方程 3(x − 2) = x + 8。',['x=1','x=7','x=5','x=2'],1,'展开得 3x−6=x+8，移项得 2x=14，所以 x=7。'],
 ['扇形圆心角','扇形统计图中，步行人数占 35%，对应的圆心角是多少？',['35°','105°','135°','126°'],3,'整圆为 360°，用 360°×0.35 得 126°。'],
 ['幂的乘方','化简 (x³)⁴。',['x⁷','x¹²','4x³','x⁸¹'],1,'幂的乘方，底数不变，指数相乘，3×4=12。'],
 ['同旁内角','两条平行线被第三条直线所截，一对同旁内角相差 34°，较小角是多少？',['73°','56°','107°','34°'],0,'同旁内角互补，较小角为 (180°−34°)÷2=73°。'],
 ['关系式求值','水箱水量 y=42−3t（升），t 为分钟。第 8 分钟末剩多少升？',['24','34','18','39'],2,'代入 t=8，先乘后减，42−3×8=18。'],
 ['三角形内角和','三角形三个内角之比为 2∶3∶4，最大角为多少？',['40°','60°','90°','80°'],3,'180° 平分为 9 份，每份 20°，最大角占 4 份。'],
 ['等腰三角形的底角','等腰三角形的顶角为 46°，一个底角是多少？',['67°','134°','46°','23°'],0,'两底角相等，每个为 (180°−46°)÷2。'],
 ['摸球的概率','袋中有 5 个白球、3 个黑球，除颜色外都一样。随机摸一个，黑球的概率是？',['3/5','5/8','3/8','1/3'],2,'8 个等可能结果中有 3 个黑球。'],
 ['勾股定理求直角边','直角三角形的斜边为 17，一条直角边为 8，另一条直角边多长？',['9','15','19','25'],1,'另一条直角边的平方为 17²−8²=225，正平方根为 15。'],
 ['算术平方根','0.81 的算术平方根是多少？',['±0.9','−0.9','0.09','0.9'],3,'0.9²=0.81，算术平方根取非负值。'],
 ['关于 x 轴对称','点 (−6, 4) 关于 x 轴的对称点是？',['(6,4)','(−6,−4)','(6,−4)','(4,−6)'],1,'横坐标不变，纵坐标变为相反数。'],
 ['与 y 轴的交点','直线 y=−3x+12 与 y 轴的交点是？',['(0,12)','(4,0)','(0,−3)','(12,0)'],0,'在 y 轴上 x=0，因此 y=12。'],
 ['代入消元','已知 y=2x−1 且 x+y=14，求 x。',['4','9','5','7'],2,'代入得 x+2x−1=14，整理得 3x=15。'],
 ['中位数','数据 11、4、8、3、9、7 的中位数是多少？',['8','7','9','7.5'],3,'排成 3、4、7、8、9、11，取中间两个数的平均值。'],
 ['平行线的判定','同一平面内，两直线被第三条直线所截，哪项足以证明两直线平行？',['同旁内角相等','内错角相等','同位角互补','一对对顶角相等'],1,'内错角相等，两直线平行。对顶角相等并不要求两线平行。'],
 ['等腰三角形的周长','等腰三角形两边长分别是 4 和 9，它的周长是多少？',['17','21','22','13'],2,'4+4<9，所以腰不能是 4。两腰为 9，周长为 9+9+4。'],
 ['不等式两边除以负数','解不等式 5−3x ≥ 17。',['x≥−4','x≤−4','x≤4','x≥4'],1,'先得 −3x≥12。两边除以 −3 时改变不等号方向。'],
 ['点的平移','点 (−2,5) 先向右移 6，再向下移 3，得到什么点？',['(4,2)','(−8,2)','(4,8)','(1,−1)'],0,'向右使横坐标加 6，向下使纵坐标减 3。'],
 ['平方差公式','把 25x²−49 分解因式。',['(5x−7)²','(25x−7)(x+7)','(5x+7)²','(5x−7)(5x+7)'],3,'原式是 (5x)²−7²，用两数的差乘两数的和。'],
 ['分式有意义的条件','使分式 4/(2x+7) 有意义的条件是？',['x≠0','x≠7/2','x≠−7/2','x>0'],2,'分母不能为 0，因此 2x+7≠0。'],
 ['平行四边形的邻角','平行四边形的一个内角为 113°，它的邻角是多少？',['67°','113°','77°','57°'],0,'平行四边形的邻角互补，所以用 180° 减 113°。'],
 ['菱形的面积','菱形两条对角线长为 10 和 14，面积是多少？',['140','70','24','35'],1,'菱形面积等于两条对角线长的乘积的一半。'],
 ['根的判别式','方程 x²−6x+11=0 有几个实数根？',['2 个不同的','2 个相同的','没有实数根','无数个'],2,'判别式为 (−6)²−4×11=−8，小于 0。'],
 ['相似三角形的面积比','两相似三角形对应边长比为 3∶7，面积比为多少？',['3∶7','6∶14','9∶7','9∶49'],3,'面积比是相似比的平方，3²∶7²=9∶49。'],
 ['圆柱的俯视图','一个正圆柱的底面水平放置，从正上方向下看到的轮廓是？',['圆','矩形','椭圆','三角形'],0,'沿轴线方向投影，上下两个圆形底面完全重合。'],
 ['顶点坐标','抛物线 y=−2(x+4)²+7 的顶点是？',['(4,7)','(−4,7)','(−4,−7)','(2,7)'],1,'当 x=−4 时平方项为 0，函数取得最大值 7。'],
 ['列表法求概率','同时掷两枚均匀的六面骰子，点数和为 5 的概率是多少？',['1/6','1/12','1/9','5/36'],2,'36 种等可能结果中，符合的是 (1,4)、(2,3)、(3,2)、(4,1)。'],
 ['特殊角的正弦值','计算 2sin30° + sin90°。',['1','1.5','3','2'],3,'sin30°=1/2，sin90°=1，所以结果为 2。'],
 ['求 k 的值','反比例函数 y=k/x 的图象经过 (−3,8)，求 k。',['−24','24','−8/3','5'],0,'由 xy=k，得 k=−3×8=−24。'],
 ['弧长公式','半径为 9 的圆中，80° 圆心角所对的弧长是多少？',['2π','4π','8π','9π'],1,'用圆周长乘以角度所占比例，即 18π×80/360=4π。']
];
function mathFollowup(question,point,bank,units){
  const unit=units.findIndex(name=>point?.startsWith(name+' · '));
  const row=bank.find(r=>r[0]===unit&&r[2]===question);
  if(!row)return null;
  const extra=extraMath[unit];
  const pair=bank.find(r=>r[0]===unit&&r[1]===row[1]&&r[2]!==question);
  const other=bank.filter(r=>r[0]===unit&&r[2]!==question);
  const fallback=other[bank.indexOf(row)%other.length];
  const [topic,q,opts,key,why]=pair?pair.slice(1):extra[0]===row[1]||!fallback?extra:fallback.slice(1);
  return {topic,q,opts,key,why,same:topic===row[1],unit};
}
if(typeof document==='undefined')module.exports.mathFollowup=mathFollowup;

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
  function offerFollowup(question,point){
    const card=mathFollowup(question,point,mathBank,mathUnits);
    if(!card)return;
    const button=add('button',card.same?'同一知识点再试一题':'同章加练 · '+card.topic,()=>{
      const previousKey=window.onkeydown;
      window.onkeydown=null;
      button.disabled=true;
      const box=add('section','');
      box.className='extraMath';
      const line=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;box.append(n);return n;};
      line('small',card.topic+' · 不计入首次成绩');
      const title=line('h3',card.q);
      title.tabIndex=-1;
      title.focus();
      const feedback=line('p','');
      feedback.setAttribute('role','status');
      const choices=card.opts.map((text,j)=>{
        const choice=line('button',text);
        choice.onclick=()=>{
          choices.forEach(b=>b.disabled=true);
          feedback.textContent=(j===card.key?'答对了！':'正确答案是「'+card.opts[card.key]+'」。')+card.why;
          const back=line('button','返回原题');
          back.onclick=()=>{box.remove();window.onkeydown=previousKey;button.disabled=false;button.focus();};
        };
        return choice;
      });
    });
  }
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
      if(i%3===1)offerFollowup(q,point);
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
        if(!correct)offerFollowup(q,point);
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
      if(i%3===1&&answers[i]!==key)offerFollowup(q,deck[i][4]);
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

function studyCoach(root,tool){
  const r=currentRange(),day=today(),words=juniorExamples.split('|').map(w=>w.split(' '));
  const heading={...twentyNames,plan:'20 分钟学习计划',listen:'英语听写',exam:'单元模拟测验',report:'我的学习报告',insights:'数学薄弱点'};
  const history=key=>{try{return JSON.parse(localStorage.getItem('dbb.'+key))||{};}catch{return {};}};
  const sessions=sessionLog(day),summary=learningSummary(day,history('daily'),savedRanges(),sessions);
  let voice=null,active=true;
  function silence(){if(voice){voice.onend=null;voice.onerror=null;window.speechSynthesis?.cancel();voice=null;}}
  function node(tag,text,parent=root,cls=''){
    const n=document.createElement(tag);
    if(text!==undefined)n.textContent=text;
    if(cls)n.className=cls;
    parent.append(n);return n;
  }
  function button(text,click,parent=root,style=''){
    const b=node('button',text,parent,style);b.type='button';b.onclick=click;return b;
  }
  function link(text,url,parent=root){const a=node('a',text,parent);a.href=url;return a;}
  function start(title=heading[tool]){
    silence();root.replaceChildren();
    node('small',r.label+'  /  自主学习',root,'eyebrow');
    const h=node('h1',title);h.id='coachTitle';h.tabIndex=-1;h.focus({preventScroll:true});
    if(root.getBoundingClientRect?.().top<0)root.scrollIntoView({block:'start'});
  }
  function select(label,rows,value){
    const wrapper=node('label',label),s=node('select',undefined,wrapper);
    for(const [key,title] of rows)s.add(new Option(title,String(key)));
    s.value=String(value);return s;
  }
  function ids(from,to){return Array.from({length:to-from+1},(_,i)=>from+i);}
  function unitIds(unit){
    const from=juniorUnits.slice(0,unit).reduce((n,u)=>n+u[1],0);
    return ids(from,from+juniorUnits[unit][1]-1);
  }
  const chapterIds=unit=>mathBank.map((q,i)=>q[0]===unit?i:-1).filter(i=>i>=0);
  function log(mode,answers,range=r.value,meta={}){
    const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
    const data={date:meta.task==='digest'?day:today(),mode,range,answers,...meta};
    sessions[id]=data;
    try{
      const latest=sessionLog(today());latest[id]=data;
      localStorage.setItem('dbb.sessions',JSON.stringify(latest));return true;
    }catch{node('p','本机存储不可用，请在离开前记下本次结果。');}
  }
  function progress(n,total){
    const bar=node('progress');bar.max=total;bar.value=n;bar.setAttribute('aria-label','已完成 '+n+' 题');
    node('small','第 '+(n+1)+' / '+total+' 题');
  }
  function listen(list,retry=false,unit=r.en){
    const answers=[];
    function ask(){
      const i=answers.length,id=list[i],[word,meaning]=words[id];
      start(retry?'错词再听':'听声音，写单词');progress(i,list.length);
      const controls=node('div','',root,'coachRow');
      const msg=node('p','点击播放，可重复听。');msg.setAttribute('role','status');
      function play(rate){
        silence();
        const fallback=()=>{msg.textContent='设备暂时无法朗读，改看中文拼写。'+meaning;};
        if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fallback();
        try{
          const u=new SpeechSynthesisUtterance(word);
          voice=u;u.lang='en-US';u.rate=rate;
          u.onerror=()=>{if(active&&voice===u)fallback();};
          u.onend=()=>{if(voice===u)msg.textContent='听清了吗？可以再播放一次。';};
          msg.textContent='正在播放…';
          speechSynthesis.speak(u);
        }catch{fallback();}
      }
      button('▶ 播放',()=>play(.88),controls,'primary');
      button('慢速播放',()=>play(.58),controls);
      button('看中文提示',()=>{silence();msg.textContent=meaning;},controls);
      const label=node('label','写出英文单词'),input=node('input',undefined,label);
      input.type='text';input.autocomplete='off';input.spellcheck=false;input.maxLength=60;
      input.setAttribute('autocapitalize','none');input.setAttribute('autocorrect','off');
      input.enterKeyHint='done';
      const row=node('div','',root,'coachRow');
      const submit=skip=>{
        if(input.disabled)return;
        const text=input.value.trim().toLowerCase();
        if(!skip&&!text){msg.textContent='请填写单词，或选择「还不会」。';input.focus();return;}
        silence();input.disabled=true;row.replaceChildren();
        const ok=!skip&&text===word.toLowerCase();answers.push([id,ok]);
        const feedback=node('div','',root,'coachFeedback');
        node('b',ok?'拼写正确':'再记一遍',feedback);
        node('p',word+' · '+meaning,feedback);
        const next=button(answers.length===list.length?'查看成绩':'下一个',()=>{
          if(answers.length<list.length)return ask();
          start('听写结果');log(retry?'retry':'listen',answers,[r.term,unit,r.ma].join(':'));
          const missed=answers.filter(a=>!a[1]).map(a=>a[0]);
          node('h2','拼对 '+(list.length-missed.length)+' / '+list.length+' 词');
          if(missed.length){
            for(const index of missed)node('p',words[index].join(' · '));
            button('只听写这 '+missed.length+' 个错词',()=>listen(missed,true),root,'primary');
          }else node('p','全部拼对了。明天再听一次，看看还能记住多少。');
          if(tool==='report')button('返回报告',home);else{link('查看学习报告 →','#report');button('选择其他单元',home);}
        },root,'primary');
        next.focus();
      };
      button('检查拼写',()=>submit(false),row,'primary');
      button('还不会',()=>submit(true),row);
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229)submit(false);};
      play(.88);
    }
    ask();
  }
  function exam(list,label){
    const questions=list.map(id=>{
      const [unit,topic,q,opts,key,why]=mathBank[id];
      const order=shuffled([0,1,2,3]);
      return {id,topic,q,opts:order.map(i=>opts[i]),key:order.indexOf(key),why,unit};
    });
    let index=0;
    function ask(){
      const q=questions[index];start(label);progress(index,list.length);
      node('h2',q.q);
      const choices=node('div','',root,'examChoices');
      const buttons=q.opts.map((opt,i)=>button('ABCD'[i]+'. '+opt,()=>{
        q.answer=i;refresh();
      },choices));
      const nav=node('div','',root,'coachRow');
      const prev=button('上一题',()=>{index--;ask();},nav);prev.disabled=!index;
      const next=button(index===list.length-1?'交卷并批改':'下一题',()=>{
        if(index<list.length-1){index++;ask();return;}
        if(!confirm('交卷后将显示成绩和解析，确认交卷吗？'))return;
        const answers=questions.map(t=>[t.id,t.answer===t.key]);
        start('测验结果');log('math',answers,[r.term,r.en,questions[0].unit].join(':'));
        const right=answers.filter(a=>a[1]).length;
        node('h2',Math.round(100*right/list.length)+' 分 · 答对 '+right+' / '+list.length+' 题');
        node('small','每题同分，按百分制四舍五入。');
        const missed=questions.filter(t=>t.answer!==t.key);
        if(missed.length)button('错题重练 · 不计入本次成绩',()=>retryMath(missed),root,'primary');
        link('查看数学薄弱点 →','#insights');
        for(const [i,t] of questions.entries()){
          const details=node('details');details.open=t.answer!==t.key;
          node('summary',(i+1)+'. '+(details.open?'待订正':'答对')+' · '+t.topic,details);
          node('p',t.q,details);node('p','你选了 '+t.opts[t.answer]+'，正确答案为 '+t.opts[t.key],details);
          node('p',t.why,details);
        }
        button('重新组卷',home);
      },nav,'primary');
      function refresh(){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(q.answer===i)));next.disabled=q.answer==null;}
      refresh();
    }
    ask();
  }
  function retryMath(cards){
    let pos=0;
    function ask(){
      start('知识点巩固');progress(pos,cards.length);
      const card=cards[pos];
      node('small',card.topic);node('h2',card.q);
      const row=node('div','',root,'examChoices');
      for(const [i,option] of card.opts.entries())button(option,()=>{
        row.replaceChildren();
        node('b',i===card.key?'答对了！':'正确答案是 '+card.opts[card.key]);
        node('p',card.why);
        button(pos+1===cards.length?'完成练习':'下一题',()=>{if(++pos<cards.length)ask();else home();},root,'primary');
      },row);
    }
    ask();
  }
  function weak(){
    node('p','近 30 天按数学错题次数排序。最后一次答错后，在两个不同日期独立答对才移出。');
    node('small','统计三科练习中的数学题和已交卷的数学测验。即时重练不计入。');
    if(!summary.weak.length){
      node('h2','目前没有待巩固的数学题');
      link('先做一份单元测验 →','#exam');
    }
    for(const item of summary.weak){
      const card=node('section','',root,'coachFeedback');
      node('small',mathUnits[item.unit]+' · 错 '+item.wrong+' 次 / 共 '+item.total+' 次',card);
      node('h3',item.name,card);
      const ids=chapterIds(item.unit).filter(i=>mathBank[i][1]===item.name);
      const row=mathBank[ids[0]];
      const follow=mathFollowup(row[2],mathUnits[item.unit]+' · '+item.name,mathBank,mathUnits);
      const cards=[{topic:item.name,q:row[2],opts:row[3],key:row[4],why:row[5]}];
      if(follow?.same)cards.push(follow);
      button('练这个知识点',()=>retryMath(cards),card,'primary');
      link('整章专练 →','#unit'+item.unit,card);
    }
    if(summary.stable.length)node('p','已在不同日期答对的知识点：'+summary.stable.map(s=>s.name).join('、'));
  }
  function report(){
    link('查看全科掌握地图 →','#map');
    const {chart,days,testCount}=summary;
    const values=chart.reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]);
    node('h2','近 7 天练习 '+days+' 天');
    node('p','共答 '+values[1]+' 题 · 正确 '+values[0]+' 题 · 完成 '+testCount+' 份测验');
    const grid=node('div','',root,'coachChart');
    chart.forEach(([right,total],i)=>{
      const n=node('div','',grid),date=new Date((day+i-6)*86400000);
      node('b',total?right+'/'+total:'—',n);
      const bar=node('meter',undefined,n);bar.max=total||1;bar.value=right;
      bar.setAttribute('aria-label','正确 '+right+' 题，共 '+total+' 题');
      node('small',(date.getUTCMonth()+1)+'/'+date.getUTCDate(),n);
    });
    node('small','每天答对数 / 作答数。包含每日专项、三科首次作答、听写和数学测验。错词重听与即时加练不重复计分。');
    const rows=Object.values(sessions).filter(s=>s.date>=day-6&&s.date<=day);
    for(const [mode,title] of Object.entries(twentyNames)){
      const answers=rows.filter(s=>s.mode===mode).flatMap(s=>s.answers);
      if(answers.length)node('p',title+' · '+answers.filter(a=>a[1]).length+' / '+answers.length+' 正确');
    }
    const dict=rows.filter(s=>s.mode==='listen').flatMap(s=>s.answers);
    const mistakes=new Set(dict.filter(a=>!a[1]).map(a=>a[0]));
    node('h3','听写 · '+dict.filter(a=>a[1]).length+' / '+dict.length+' 词正确');
    if(mistakes.size){
      node('p','近期拼错过：'+[...mistakes].slice(-10).map(i=>words[i][0]).join('、'));
      button('重听最近的错词',()=>listen([...mistakes].reverse().slice(0,15),true),root,'primary');
    }else link('开始单元听写 →','#listen');
    node('h3','数学 · '+summary.weak.length+' 个知识点待巩固');
    node('p',summary.weak.length?'建议先练「'+summary.weak[0].name+'」。':'通过不同日期的练习检查掌握情况。');
    if(summary.stable.length)node('p','近 30 天已在不同日期答对：'+summary.stable.map(s=>s.name).join('、'));
    link('查看近 30 天薄弱点 →','#insights');
    for(const s of rows.filter(s=>s.mode==='math').reverse().slice(0,5)){
      const t=parseRange(s.range),d=new Date(s.date*86400000);
      node('p',(d.getUTCMonth()+1)+'/'+d.getUTCDate()+' · '+t.label+' '+mathUnits[t.ma]+' · '+s.answers.filter(a=>a[1]).length+'/'+s.answers.length);
    }
  }
  function routePlan(){
    const plan=twentyPlan(today(),r,sessions,summary);
    if(tool==='plan'){
      const n=plan.filter(x=>x.done).length;
      node('p','已完成 '+n+' / 4 项 · 预计还需 '+plan.reduce((m,x)=>m+(x.done?0:x.minutes),0)+' 分钟');
      const bar=node('progress');bar.max=4;bar.value=n;bar.setAttribute('aria-label','今日专项进度');
      const board=node('div','',root,'planBoard');
      for(const card of plan){
        const block=node('section','',board,'planStep');
        node('small',card.done?'✓ 今天已练':card.weight?'近期易错 · 优先巩固':'今日轮换',block);
        node('h2',card.title+' · '+card.minutes+' 分钟',block);
        node('p',card.name,block);
        link(card.done?'再练一次 →':'去练习 →','#'+card.mode,block);
      }
      node('small','建议时长，可分开完成。参考近 14 天专项表现和近 30 天数学薄弱点，完成一组即可点亮该项。');
      link('查看个人报告 →','#report');return;
    }
    const suggestion=plan.find(s=>s.mode===tool);
    const choices={verse:verseBank.map(v=>v[0]+' · '+v[1]),grammar:grammarSets.map(g=>g[0]),calc:calcLabels,
      lab:courseLabs.map(([i])=>(i<14?'物理':'化学')+' · '+campLabs[i][0])};
    const options=choices[tool];
    const direct=Number(location.hash.match(/^#(?:verse|grammar|lab|course|geometry|focus|spaced|sprint|family|studio|journal|mathguide|placement|bridge|causes|scene|after|literacy|englishlab|variants|prep|clinic|language|mathlab|graph|digest|mock|vault|hub|lesson|chapters|reading|sheets|printbook|paper|map)-(\d+)$/)?.[1]);
    const picker=select('选择内容',options.map((v,i)=>[i,v]),options[direct]?direct:suggestion.topic);
    node('small',(suggestion.done?'今日已练 · ':'今日推荐 · ')+suggestion.name+'。完成本组后保存成绩。');
    const intro=node('section','',root,'lessonIntro');
    function show(){
      intro.replaceChildren();
      const topic=Number(picker.value);
      if((tool==='verse'||tool==='grammar')&&location.hostname==='dunbaobao.com'){
        link('打开可分享的知识页 →','/open/learn/'+(tool==='verse'?'poem':'grammar')+'-'+topic,intro);
      }
      if(tool==='verse'){
        const [title,author,path,poem,hint]=verseBank[topic];
        const text=node('div','',intro,'poemText');
        node('h2',title,text);node('small',author,text);
        for(const line of poem.match(/[^。？]+[。？]/g))node('p',line,text);
        const toggle=button('遮住原文，试着背一遍',()=>{
          text.hidden=!text.hidden;toggle.textContent=text.hidden?'显示原文':'遮住原文，试着背一遍';
        },intro);
        node('p',hint,intro);
        node('small','按页面简体版本批改，忽略标点和空格。异文可对照课本核实。',intro);
        link('核对原文 · 维基文库 ↗','https://zh.wikisource.org/wiki/'+encodeURIComponent(path),intro);
        button('开始默写',()=>writePoem(topic),intro,'primary');
      }else if(tool==='grammar'){
        node('p',grammarSets[topic][1],intro);
        button('开始语法练习',()=>grammar(topic),intro,'primary');
      }else if(tool==='calc'){
        node('p','每组 5 题，用整数作答。答完一题就能看计算步骤。',intro);
        button('生成新题',()=>calculation(topic),intro,'primary');
      }else{
        node('p',campLabs[courseLabs[topic][0]][1],intro);
        button('进入虚拟实验',()=>experiment(topic),intro,'primary');
      }
    }
    picker.onchange=show;show();
  }
  function finish(topic,marks){
    log(tool,marks.map((ok,i)=>[topic*16+i,ok]));
    const box=node('section','',root,'coachFeedback');
    const right=marks.filter(Boolean).length;
    node('b','本组完成 · 正确 '+right+' / '+marks.length,box);
    const remaining=twentyPlan(today(),r,sessions,summary).filter(c=>!c.done);
    if(remaining.length)link('接着练 · '+remaining[0].title+' →','#'+remaining[0].mode,box);
    else link('今天四项已完成，查看报告 →','#report',box);
    link('返回 20 分钟计划 →','#plan',box);
    button('换一组',home,box);
  }
  function writePoem(topic){
    const [title,author,,poem]=verseBank[topic];
    start('默写 · '+title);
    node('p',author+' · 每空填写一句。想不起来可留空。');
    const lines=poem.split(/[，。？！]/).filter(Boolean);
    const inputs=lines.map((line,i)=>{
      const label=node('label','第 '+(i+1)+' 句 · '+line.length+' 字');
      const input=node('input',undefined,label);input.maxLength=32;input.autocomplete='off';
      input.spellcheck=false;
      return input;
    });
    const check=button('批改默写',()=>{
      check.disabled=true;
      const marks=inputs.map((field,i)=>{
        field.disabled=true;
        const errors=verseDiff(lines[i],field.value);
        const out=node('span',errors.length?'原句：'+lines[i]+'。'+(field.value.trim()?errors.join('；'):'本句未填。'):'✓ 正确',field.parentElement,errors.length?'correction':'rightLine');
        out.setAttribute('role','status');
        return !errors.length;
      });
      finish(topic,marks);
      inputs[0].scrollIntoView({block:'center'});
    },root,'primary');
    inputs[0].focus();
  }
  function grammar(topic){
    const [name,rule,...items]=grammarSets[topic],marks=[];
    function ask(){
      start(name);progress(marks.length,items.length);
      const [q,answer,...rest]=items[marks.length];
      const sentence=node('h2',q);sentence.lang='en';
      const grid=node('div','',root,'examChoices');
      for(const opt of shuffled([answer,...rest])){
        button(opt,()=>{
          const ok=opt===answer;marks.push(ok);
          grid.replaceChildren();node('b',ok?'✓ 正确':'你选了 '+opt+'，应选 '+answer,grid);
          node('p',q.replace('___',answer),grid);
          node('p',rule,grid);
          if(marks.length<items.length)button('下一题',ask,root,'primary');
          else finish(topic,marks);
        },grid);
      }
    }
    ask();
  }
  function calculation(topic){
    const marks=[],pool=shuffled(ids(0,271)),seen=new Set(),deck=[];
    for(const seed of pool){
      const card=calcCard(topic,seed);
      if(!seen.has(card[0])){deck.push(card);seen.add(card[0]);}
      if(deck.length===5)break;
    }
    function ask(){
      start(calcLabels[topic]);progress(marks.length,deck.length);
      const [q,ans,why]=deck[marks.length];node('h2',q);
      const input=node('input',undefined,node('label','计算结果'));
      input.type='text';input.autocomplete='off';input.maxLength=12;
      const note=node('p','');note.setAttribute('role','status');
      const check=button('检查答案',()=>{
        const text=input.value.trim().normalize('NFKC').replace('−','-');
        if(!/^[+-]?\d+$/.test(text)){note.textContent='请输入整数，负数前加减号。';input.focus();return;}
        input.disabled=true;check.disabled=true;
        const ok=Number(text)===ans;marks.push(ok);
        note.textContent=(ok?'✓ 正确。':'答案是 '+ans+'。')+why;
        if(marks.length===deck.length)finish(topic,marks);
        else button('下一题',ask,root,'primary').focus();
      },root,'primary');
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)check.click();};
      input.focus();
    }
    ask();
  }
  function experiment(topic){
    const [id,pred,a,b,answer,q,options,key,why]=courseLabs[topic];
    const [name,desc,variable,unit,min,max,step,result,out,model,goal,,,principle]=campLabs[id];
    start(name);
    node('p',desc);node('h2','1 · 预测');node('p',pred);
    const grid=node('div','',root,'examChoices');
    [a,b].forEach((option,index)=>button(option,()=>{
      grid.replaceChildren();node('small','你的预测：'+option+'。先用数据验证。',grid);
      node('h2','2 · 调节与观察');
      node('p','改变'+variable+'，让'+result+'达到 '+goal+' '+out+'。');
      const label=node('label',variable+'（'+unit+'）'),slider=node('input',undefined,label);
      slider.type='range';slider.min=min;slider.max=max;slider.step=step;slider.value=min;
      const readings=node('div','',root,'labReadings');
      const number=node('strong','',readings);
      const meter=node('meter',undefined,readings);
      meter.min=0;meter.max=Math.max(model(max),model(min));meter.setAttribute('aria-label',result);
      const change=node('div','',root,'coachRow');
      for(const sign of [-1,1])button((sign<0?'减 ':'加 ')+step,()=>{
        slider.value=Number(slider.value)+sign*step;update();
      },change);
      const hint=node('small','');hint.setAttribute('role','status');
      const record=button('记录观察，进入检测',()=>{
        slider.disabled=true;change.replaceChildren();record.disabled=true;
        node('p',(index===answer?'预测正确。':'对照数据修正预测。')+principle);
        node('h2','3 · 课后检测');node('p',q);
        const test=node('div','',root,'examChoices');
        options.forEach((opt,i)=>button(opt,()=>{
          test.replaceChildren();node('b',i===key?'✓ 正确':'正确答案是 '+options[key],test);
          node('p',why,test);finish(topic,[i===key]);
        },test));
      },root,'primary');
      function update(){
        const x=Number(slider.value),y=model(x);
        meter.value=y;number.textContent=variable+' '+x+' '+unit+' → '+result+' '+Number(y.toFixed(2))+' '+out;
        record.disabled=Math.abs(y-goal)>0.00001;
        hint.textContent=record.disabled?'当前结果比目标'+(y>goal?'大':'小')+'，试着调整。':'达到目标！记下这组数据。';
      }
      slider.oninput=update;update();slider.focus();
    },grid));
  }
  function stepPrompt(x){
    if(x.unit!=null)return [
      '想象把它展开，哪些面会弯曲？','画数轴，先标出 0 和已知数。','标出字母、指数和系数，先看能否合并。','标出端点和角的公共边，分清和与差。','把未知数放到等号一侧，注意移项符号。','区分调查对象、样本以及被调查的数量。',
      '先看底数是否相同，再决定指数怎样运算。','找截线，对照两角所在的位置。','先确认哪个量是主动变化的。','标出已知边和角，检查和差关系。','沿候选直线想象对折，端点能否重合？','列出所有可能结果，再数符合条件的结果。',
      '先找直角对面的边，再写三边平方关系。','先化简，再看能否写成整数之比。','先横后纵，检查两个坐标的正负。','把已知点代入 y = kx + b。','同一对数要同时满足两个方程。','先将数据排序，留意题目要求的统计量。','写下已知条件和待证结论，找连接它们的定理。',
      '标记相等的边和角，留意对应顺序。','两边是否同乘或同除以了负数？','连接对应点，比较方向、距离或旋转角。','先尝试提公因式，再找公式。','分母为零的值要先排除。','看看题目谈的是对边、对角还是对角线。',
      '画出两条对角线，标出相等与垂直关系。','先整理成一般式，区分二次项和一次项。','先配对对应边，再区分长度比和面积比。','沿观察方向看轮廓，哪些边重合了？','把函数写成顶点式，注意括号内的符号。','分步列举，检查是否放回。','标出锐角的对边、邻边和斜边。','同一图像上横纵坐标乘积不变。','连接圆心与端点，标出半径和所对的弧。'
    ][x.unit];
    if(x.audio)return '先读问题，重听时关注转折和时间变化。';
    if(x.subject==='英语')return '找出主语、时间词和上下句的连接词。';
    if(x.subject==='语文')return '把选项放回上下文，看看语意和句式是否连贯。';
    return '找出时间、方向、数量或单位，再逐项排除不符合条件的选项。';
  }
  function mentor(){
    const stats=()=>mentorStats(day,sessions,history('daily'),savedRanges());
    let t=studyTerms.indexOf(r.term),subject='',mode='15 分钟练习';
    const direct=Number(location.hash.match(/^#(?:course|geometry|focus|spaced|sprint|family|studio|journal|mathguide|placement|bridge|causes|scene|after|literacy|englishlab|variants|prep|clinic|language|mathlab|graph|digest|mock|vault|hub|lesson|chapters|reading|sheets|printbook|map|paper)-(\d)(?:-\d)?$/)?.[1]);
    if(studyTerms[direct])t=direct;
    const row=()=>node('div','',root,'coachRow');
    const group=(title)=>{const n=node('section','',root,'mentorBlock');node('h2',title,n);return n;};
    function updateDock(){
      document.querySelectorAll?.('#studyDock a').forEach(a=>{
        if(!a.dataset?.page)return;
        a.href='#'+a.dataset.page+'-'+t;
        a.onclick=e=>{if(a.hash===location.hash){e.preventDefault();window.onhashchange();}};
        if(a.dataset.page===tool)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
      });
    }
    updateDock();
    function header(title,render,filter=false){
      updateDock();
      start(title);
      root.querySelector('small').textContent='初中自学  /  '+studyLabels[t];
      const book=select('练习册',studyLabels.map((s,i)=>[i,s]),t);
      book.onchange=()=>{
        t=+book.value;subject='';
        if(['course','geometry','studio','journal','mathguide','placement','bridge','causes','scene','after','literacy','englishlab','variants','prep','clinic','language','mathlab','graph','digest','mock','vault','hub','lesson','chapters','reading','sheets','printbook','focus','sprint','spaced','map','paper'].includes(tool))window.history.replaceState(null,'','#'+tool+'-'+t);
        render();
      };
      if(filter){
        const topics=[...new Set(mentorBank.filter(c=>c.t===t||mode==='中考综合').map(c=>c.subject))];
        if(!topics.includes(subject))subject='';
        const sub=select('学科',[['','全部学科'],...topics.map(s=>[s,s])],subject);
        sub.onchange=()=>{subject=sub.value;render();};
      }
    }
    const termKey=()=>studyTerms[t];
    function done(task,date=day){
      return Object.values(sessions).find(x=>x.date===date&&x.task===task&&parseRange(x.range)?.term===termKey());
    }
    function preview(deck,g){
      const counts=new Map();
      for(const x of deck)counts.set(x.subject,(counts.get(x.subject)||0)+1);
      node('p',[...counts].map(([name,n])=>name+' '+n+' 题').join(' · '),g);
    }
    function focus(){
      header('今天学什么',focus);
      link(lastTask('placement')?'查看测评建议 →':'第一次来？先做入门测评 →','#placement-'+t);
      const s=stats(),range=rangeFor(termKey()),plan=sprintPlans(day)[termKey()];
      const pool=mentorBank.filter(c=>c.t===t&&(c.unit==null||c.unit<=range.ma||s.seen.has(c.id)));
      const due=s.review.filter(x=>x.c.t===t&&x.due<=day);
      const g=group(done('focus')?'今天的推荐已完成':'今日推荐 · 约 10 分钟');
      if(done('focus'))node('p','可以休息一下，明天回来看看哪些内容需要回想。',g);
      else{
        const deck=focusDeck(pool,s,day,8);
        preview(deck,g);
        node('p','先回想 '+deck.filter(x=>due.some(v=>v.c===x)).length+' 道到期题，再练薄弱点和新题。数学新题截止《'+mathUnits[range.ma]+'》。',g);
        node('small','第一题 · '+deck[0].skill,g);
        button('开始今日推荐',()=>run('今日推荐',deck,focus,'focus'),g,'primary');
      }
      if(plan&&day-plan.start<plan.days)link('继续考前冲刺 · 第 '+(day-plan.start+1)+' 天 →','#sprint-'+t);
      link('本册到期 '+due.length+' 题 · 查看复习安排 →','#spaced-'+t);
      link('选一个知识点练习 →','#map-'+t);
      link('学习记录与账号同步 →','#vault-'+t);
    }
    function spaced(){
      header('间隔复习',spaced,true);
      const tracker=stats();
      const rows=tracker.review.filter(x=>x.c.t===t&&(!subject||subject===x.c.subject));
      const due=rows.filter(x=>x.due<=day),future=rows.filter(x=>x.due>day);
      node('p','错题和看提示的题从次日开始复习。到期独立答对后，再隔 2、4、7、15 天复习。答错或看提示从头开始，同一天不重复升级。');
      const g=group(due.length?'今日到期 · '+due.length+' 题':'今天没有到期题');
      if(due.length){
        const deck=due.slice(0,10).map(x=>x.c);
        preview(deck,g);
        button('开始间隔复习',()=>run('到期复习',deck,spaced,'spaced'),g,'primary');
      }
      if(future.length)node('p','下一次在 '+(future[0].due-day)+' 天后，还有 '+future.length+' 道题在复习计划中。',g);
      const list=group('复习清单');
      if(!rows.length)node('p','完成分册或组卷后，答错和借助提示的题会出现在这里。',list);
      for(const {c,stage,due} of rows.slice(0,20))node('p',(due<=day?'到期':(due-day)+' 天后')+' · '+c.subject+' · '+c.skill+' · 已通过 '+stage+'/5 次',list);
      if(rows.length>20)node('small','按到期日列出前 20 项。',list);
      for(const [i,label] of studyLabels.entries()){
        const count=tracker.review.filter(x=>x.c.t===i&&x.due<=day).length;
        if(i!==t&&count)link(label+' · 另有 '+count+' 道到期题 →','#spaced-'+i);
      }
      link('三科每日练习原题订正 →','#review');
      link('英语听写错词 →','#report');
      link('返回今日推荐 →','#focus-'+t);
    }
    function sprint(){
      header('考前冲刺',sprint);
      const plans=sprintPlans(day),plan=plans[termKey()],s=stats(),range=rangeFor(termKey());
      const pool=(scope,sub)=>mentorPool(t,sub,scope,s,day,range);
      if(plan){
        const index=day-plan.start,active=index>=0&&index<plan.days;
        const g=group(plan.scope+' · '+(plan.subject||'全科')+' · '+(active?'第 '+(index+1)+' / '+plan.days+' 天':'已结束'));
        const names=['基础摸底','补薄弱点','易错回顾','混合自测','考前回想'];
        const stage=i=>i===0?0:i===plan.days-1?4:i===plan.days-2?3:i%2?1:2;
        const schedule=node('div','',g,'sprintGrid');
        for(let i=0;i<plan.days;i++){
          const checked=done('sprint',plan.start+i);
          const n=node('span',(checked?'✓ ':i===index?'今天 · ':'第 '+(i+1)+' 天 · ')+names[stage(i)],schedule);
          if(i===index)n.className='sprintNow';
        }
        if(active&&!done('sprint')){
          const all=pool(plan.scope,plan.subject),step=stage(index);
          const priority=all.filter(x=>step===1?s.skills.get(s.group(x)).state==='需巩固':s.missed.has(x.id));
          const limit=step===4?5:step===3?15:10;
          const first=step===1||step===2||step===4?focusDeck(priority,s,day,Math.ceil(limit/2)):[];
          const deck=first.concat(focusDeck(all.filter(x=>!first.includes(x)),s,day,limit-first.length));
          preview(deck,g);
          node('small','薄弱或错题不足时用同范围题目补足。题量少的科目可能跨天重复。',g);
          if(deck.length)button('开始今天的冲刺',()=>run(names[step],deck,sprint,'sprint'),g,'primary');
        }else if(active)node('p','今日已完成，明天继续。',g);
      }
      const config=group(plan?'调整计划':'制定计划');
      const length=select('天数',[[7,'7 天'],[14,'14 天']],plan?.days||7);
      const scope=select('范围',[['期中复习','期中复习'],['期末复习','期末复习']],plan?.scope||'期末复习');
      const subjectPick=select('学科',[['','全科'],...[...new Set(mentorBank.filter(c=>c.t===t).map(c=>c.subject))].map(x=>[x,x])],plan?.subject||'');
      for(const el of [length,scope,subjectPick])config.append(el.parentElement);
      node('small','从今天起按自然日安排。期中取本册部分专题，理化计算变式按本册复习。请对照学校考试范围。',config);
      const msg=node('p','',config);
      button(plan?'重新安排':'创建冲刺计划',()=>{
        if(!pool(scope.value,subjectPick.value).length){msg.textContent='此范围暂无题目，请改选期末或全科。';return;}
        if(plan&&!confirm('从今天重新安排？原答题和今日完成记录都会保留。'))return;
        try{
          localStorage.setItem('dbb.sprints',JSON.stringify({...sprintPlans(day),[termKey()]:{start:day,days:+length.value,scope:scope.value,subject:subjectPick.value}}));
          sprint();
        }catch{msg.textContent='无法保存，请检查浏览器存储空间。';}
      },config,'primary');
    }
    function family(){
      start('家长学习周报');
      root.querySelector('small').textContent='最近 7 天 · 全部学期';
      const s=stats(),w=weeklyDetails(s.events,day),[a,b]=s.weeks[0];
      node('p','练习 '+w.days+' 天 · 记录 '+b+' 题 · 独立答对 '+a+' 题');
      node('small','统计分册和组卷、可匹配的数学、古诗接句、语法及实验题。含重复练习，含单元听写，独立背词打卡另见学习报告。');
      if(!b)node('p','这周还没有对应记录，先完成一组今日推荐。');
      for(const [name,x] of w.subjects)if(x.total){
        const g=group(name+' · 独立答对 '+x.solo+' / '+x.total);
        const bar=node('progress',undefined,g);bar.max=x.total;bar.value=x.solo;bar.setAttribute('aria-label',name+'独立答对数');
        node('p',x.prior?'前 7 天独立答对 '+x.before+' / '+x.prior+'。题量和难度可能不同。':'前 7 天暂无同科记录。',g);
      }
      const recent=s.events.filter(e=>e.d>=day-6&&e.d<=day);
      const diary=group('这七天的变化');
      const lines=['家庭学习周报 · 最近 7 天','练习 '+w.days+' 天，独立答对 '+a+' / '+b+' 题次。'];
      for(let i=6;i>=0;i--){
        const events=recent.filter(e=>e.d===day-i);
        const date=new Date((day-i)*86400000);
        const label=(date.getUTCMonth()+1)+' 月 '+date.getUTCDate()+' 日';
        const text=label+'　'+(events.length?'独立答对 '+events.filter(e=>e.solo).length+' / '+events.length:'暂无记录');
        lines.push(text);node('small',text,diary);
      }
      const detail=group('本周专项');
      for(const [title,filter] of [['单元听写',e=>e.c.dictation],['数学变式',e=>e.c.subject==='数学'&&e.c.variant]]){
        const items=recent.filter(filter);
        const line=title+' · 独立答对 '+items.filter(e=>e.solo).length+' / '+items.length+' 题次';
        if(items.length){lines.push(line);node('p',line,detail);}
      }
      const tests=Object.values(sessions).filter(x=>x.date>=day-6&&x.date<=day&&['midterm','final'].includes(x.task));
      const record='模拟卷 '+tests.length+' 份 · 当前到期 '+s.review.filter(x=>x.due<=day).length+' 题';
      lines.push(record);node('p',record,detail);
      if(w.recovered.length)lines.push('跨天独立答对过　'+w.recovered.slice(0,3).map(x=>x.name).join('、'));
      lines.push(w.weak.length?'建议陪练　'+w.weak.slice(0,3).map(x=>x.name).join('、'):'下周请孩子选一题，讲讲第一步。');
      const text=node('textarea','',detail);text.readOnly=true;text.rows=6;text.value=lines.join('\n');text.setAttribute('aria-label','可复制的家庭周报');
      const note=node('small','仅汇总题次，重复练习也计入。',detail);
      button('复制本周摘要',async()=>{
        try{await navigator.clipboard.writeText(text.value);note.textContent='已复制，请自行选择是否分享。';}
        catch{text.focus();text.select();note.textContent='请长按选中文字复制。';}
      },detail);
      const g=group('下周怎么陪孩子练');
      if(w.recovered.length)node('p','值得肯定 · '+w.recovered.slice(0,3).map(x=>x.name).join('、')+' 曾遇到困难，后来跨天独立答对。',g);
      node('p',w.weak.length?'优先复习 '+w.weak.slice(0,3).map(x=>x.name).join('、')+'。请孩子讲讲第一步为什么这样做，隔天再试。':'让孩子选一道喜欢的题讲给你听，先听思路，再一起核对。',g);
      node('small','仅在当前设备展示，不自动发送。请与孩子一起查看。');
      link('查看学习报告 →','#report');
      link('账号同步与恢复 →','#vault-'+t);
    }
    const pathCard=(letter,no)=>mentorById.get(letter+t+'.'+no);
    function lastTask(name){
      return Object.values(sessions).reverse().filter(s=>s.task===name&&s.date<=day&&parseRange(s.range)?.term===termKey()).sort((a,b)=>b.date-a.date)[0];
    }
    function placement(){
      header('入门测评',placement);
      const deck=placementDeck(t),previous=lastTask('placement');
      node('p','每册 8 题，选取本册代表性知识点。独立完成后再看建议，使用提示会单独记录。只用于选择练习，不代表整册成绩。');
      const intro=group(studyLabels[t]+' · 约 10 分钟');
      preview(deck,intro);
      button(previous?'重新测评':'开始入门测评',()=>run('入门测评',deck,placement,'placement'),intro,'primary');
      if(previous){
        node('small',(previous.date===day?'今天':(day-previous.date)+' 天前')+'的记录 · 再测使用同一组题。');
        recommend(previous);
      }
      link('查看前置知识 →','#bridge-'+t);
      link('按错因复习 →','#causes-'+t);
    }
    function recommend(result){
      const rows=placementAdvice(result),g=group('按独立作答推荐');
      for(const r of rows)node('p',r.subject+'　独立答对 '+r.solo+' / '+r.total+(r.targets.length?'　先看 '+r.targets[0].skill:''),g);
      const targets=rows.flatMap(x=>x.targets);
      if(!targets.length){
        node('p','这组题全部独立完成了。接下来试试不同情境下的应用。',g);
        button('挑战迁移题',()=>run('迁移练习',[pathCard('h',3),pathCard('e',6)],placement),g);
        return;
      }
      node('small','优先安排独立答对比例较低的学科。答错和用过提示的题都值得再练。',g);
      for(const x of targets){
        if(x.subject==='数学'){
          button('检查基础 · '+x.skill,()=>{location.hash='#bridge-'+t;},g,'primary');
        }else{
          const s=stats(),siblings=s.skills.get(s.group(x)).cards.filter(c=>c.id!==x.id);
          const list=siblings.length?focusDeck(siblings,s,day,2):[x];
          button((siblings.length?'专项练习 · ':'重做 · ')+x.skill,()=>run(x.skill,list,placement),g);
        }
      }
    }
    function bridge(){
      header('前置知识检查',bridge);
      const [unit,skill,first,second]=bridgeLessons[t],record=lastTask('bridge');
      node('p','数学 · '+mathUnits[unit]+'。按本站章节索引安排，实际顺序以老师为准。');
      const g=group(first[0]+' → '+second[0]+' → '+skill);
      node('p','用两道短题分别检查解题步骤。答错一道题不能直接判定原因。',g);
      button('检查两个基础步骤',()=>run('基础检查',[pathCard('h',0),pathCard('h',1)],bridge,'bridge'),g,'primary');
      if(record)bridgeFeedback(record);
      const last=lastTask('transfer');
      if(last)node('p','上次迁移练习 · '+(last.answers[0][1]&&last.flags[0]<6?'独立答对':'建议再回看基础步骤'));
      button('直接试一道应用题',()=>run(skill,[pathCard('h',2)],bridge));
      link('继续数学分步解题 →','#mathguide-'+t);
    }
    function bridgeFeedback(result){
      const g=group('下一步怎么练');
      const weak=result.answers.filter((a,i)=>!a[1]||result.flags[i]>=6).map(a=>mentorById.get(a[0]));
      if(!weak.length)node('p','两步都能独立完成。试着把它们用到一个新情境里。',g);
      for(const c of weak){
        node('p','回看'+c.skill+'。'+c.why,g);
        button('再练 · '+c.skill,()=>run(c.skill,[c],bridge),g);
      }
      button('换个情境复测',()=>run('迁移练习',[pathCard('h',3)],bridge,'transfer'),g,'primary');
    }
    function causes(){
      header('错因分析',causes,true);link('打印或导出错题 →','#printbook-'+t);
      const rows=errorProfile(sessions,day,t,subject);
      node('p','统计最近 14 天和此前 14 天在分册题库里的错误次数，包括重做。分类来自你答题后选的原因，同一天多次出错只算一个出错日。');
      if(!rows.length){node('p','这段时间还没有对应错题。完成测评后可以回来查看。');link('开始测评 →','#placement-'+t);}
      for(const r of rows){
        const g=group(r.name+' · 近 14 天 '+r.recent+' 次');
        node('small','此前 14 天 '+r.previous+' 次。练习量不同，次数仅供参考。',g);
        if(!r.recent)continue;
        node('p',r.advice,g);
        for(const item of [...r.skills.values()].sort((a,b)=>b.dates.size-a.dates.size||b.count-a.count)){
          const deck=[...item.cards.values()].slice(0,5);
          button(item.k+' · '+item.count+' 次 / '+item.dates.size+' 天　重练',()=>run(r.name,deck,causes),g);
          if(item.c.subject==='数学'&&item.c.unit===bridgeLessons[t][0])button('检查本章基础步骤',()=>{location.hash='#bridge-'+t;},g);
        }
      }
      link('按到期日复习 →','#spaced-'+t);
    }
    function scene(){
      header('英语情景练习',scene);link('基础、提高和挑战阅读 →','#reading-'+t);
      const [index,title]=englishScenes[t],source=sceneReference(t);
      node('p',juniorUnits[index][0]+' · '+title);
      const g=group('在对话里用英语');
      const part=(name,list)=>button(name,()=>run(name,list.map(n=>pathCard('e',n)),scene),g);
      part('情景对话 · 两轮回应',[0,1]);part('听力理解',[2]);
      part('单词拼写 · 3 词',[3,4,5]);part('句子翻译 · 排列词块',[6]);
      button('连续练习 7 题',()=>run(title,ids(0,6).map(n=>pathCard('e',n)),scene),g,'primary');
      node('small','本站原创情境，拼写忽略大小写与首尾空格。翻译按所给词块练习语序。使用设备英语朗读，无法播放时可以展开原文。');
      if(source)link('核对人教社公开单元目录 ↗',source);
      else node('small','九下为站内主题，教材单元待核对。');
      link('继续读写训练 →','#studio-'+t);
    }
    function hub(){
      header('墩宝宝学习屋',hub);
      link('今日学习计划 →','#after-'+t);
      node('h2','全部练习');
      const board=node('div','',root,'appBoard');
      for(const [key,name] of [['digest','每日积累'],['mock','模拟卷'],['graph','知识图谱'],['prep','中考分科复习'],['variants','数学举一反三'],['englishlab','英语综合训练'],['literacy','语文专项'],['clinic','错题与计划'],['language','听写与跟读'],['mathlab','几何分步挑战'],['family','家长学习周报'],['chapters','章节导航'],['spaced','间隔复习'],['lesson','数学精讲'],['reading','分级阅读'],['sheets','实验学习单'],['printbook','打印错题本'],['journal','学习档案'],['course','分册学习'],['scene','英语情景']]){
        link(name,'#'+key+'-'+t,board);
      }
      const extra=node('details');
      node('summary','更多练习与学习报告',extra);
      const more=node('div','',extra,'appBoard');
      for(const a of document.querySelectorAll('main.practice > nav a, main.practice > details a')){
        if(!board.querySelector('a[href="'+a.hash+'-'+t+'"]'))link(a.textContent,a.hash,more);
      }
      const info=group('安装与离线学习');
      const standalone=window.navigator.standalone||window.matchMedia('(display-mode: standalone)').matches;
      node('p',standalone?'正在使用主屏幕版。':'iPhone 请用 Safari 打开本页，点分享，选「添加到主屏幕」，打开「作为网页 App 打开」并添加。微信内请先选「在浏览器打开」。Android 请在 Chrome 菜单中选择安装或添加到主屏幕。',info);
      const state=node('small','正在检查此设备的离线资源…',info);
      state.setAttribute('role','status');
      if(window.bundledStudy||window.Capacitor?.isNativePlatform?.()){info.replaceChildren();node('small','已内置学习资源。请在「我的」保存本机快照。',info);return;}

      if(window.isSecureContext&&'serviceWorker' in navigator&&location.protocol!=='file:'){
        navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(async reg=>{
          if(reg.waiting)state.textContent='有新版本，请关闭所有练习窗口后重新打开。';
          const worker=reg.installing;
          if(worker)worker.addEventListener('statechange',()=>{
            if(worker.state==='redundant')state.textContent='本次离线更新未完成，请联网重新打开。';
            if(worker.state==='installed'&&reg.waiting)state.textContent='新版本已备好，请关闭所有练习窗口后再打开。';
          });
          await navigator.serviceWorker.ready;
          if(!reg.waiting)state.textContent='离线练习已就绪。断网也能从主屏幕打开此页。';
        }).catch(()=>{state.textContent='当前浏览器未能准备离线资源，可以继续在线学习。';});
      }else state.textContent='当前环境仅支持直接使用。请在官网用 Safari 或 Chrome 安装。';
      node('small','本机保存学习记录。安装后可能使用独立存储，切换浏览器前请先备份。账号、外部工具和官网背词需要联网。',info);
      link('账号与本机备份 →','#vault-'+t,info);
    }
    function chapters(){
      header('章节导航',chapters);
      const range=rangeFor(termKey());
      node('p','按站内教材索引选章，学习顺序请以学校为准。切换练习册不会更改首页教学进度。');
      const math=group('数学 · 北师大版章节');
      for(const u of ids(range.start,range.end)){
        const pool=mentorBank.filter(c=>c.unit===u);
        button('第 '+(u-range.start+1)+' 章　'+mathUnits[u]+' · '+pool.length+' 题',()=>run(mathUnits[u],focusDeck(pool,stats(),day,5),chapters),math);
        if(mathCases[t][1]===u)link('例题 · '+mathCases[t][0]+' →','#lesson-'+t,math);
      }
      const en=group('英语 · 人教版单元索引');
      for(const i of ids(range.first,range.last)){
        link(juniorUnits[i][0]+' · '+juniorUnits[i][1]+' 词 →','#vocab-'+i,en);
        if(englishScenes[t][0]===i)link('情景对话 →','#scene-'+t,en);
      }
      edition(en);link('单元听写与跟读 →','#language-'+t,en);
      link('英语分级阅读 →','#reading-'+t,en);
      const cn=group('语文与综合学科');
      for(const i of bookPoems[t])link('古诗 · '+verseBank[i][0]+' →','#verse-'+i,cn);
      for(const c of mentorBank.filter(x=>x.t===t&&x.id.startsWith('b')&&x.subject!=='英语'))button(c.subject+' · '+c.skill,()=>run(c.skill,[c],chapters),cn);
      link('理化实验学习单 →','#sheets-'+t,cn);
    }
    function reading(){
      header('英语分级阅读',reading);
      const [title,...passages]=levelTexts[t];
      node('h2',title);
      node('p','同一个主题，三篇原创短文。可以先找细节，再试着解释原因和判断依据。');
      passages.forEach(([text],i)=>{
        const card=mentorById.get('read'+t+'.'+i),g=group(['基础 · 提取信息','提高 · 理解原因','挑战 · 推断与评价'][i]);
        node('p',text.split('. ')[0]+'.',g);
        node('small',text.split(/\s+/).length+' 词左右'+(statsForReading(card)?' · 已练习':''),g);
        button('开始'+['基础','提高','挑战'][i]+'阅读',()=>run(title,[card],reading),g);
      });
      function statsForReading(card){return Object.values(sessions).some(s=>s.mode==='mentor'&&s.answers.some(a=>a[0]===card.id));}
      link('读完写一段 →','#studio-'+t);
    }
    function lesson(){
      header('数学例题精讲',lesson);
      const [name,unit,q,...parts]=mathCases[t];
      node('small',mathUnits[unit]+' · '+name);node('h2',q);
      if(t===1||t===3){
        const chart=node('div','',root,'lessonFigure');
        const pts=t===1?[[144,40,'A'],[61,144,'B'],[255,144,'C'],[20,40,'D'],[294,40,'E']]:[[85,40,'A'],[270,40,'B'],[220,140,'C'],[35,140,'D']];
        const shape=t===1?'M20 40H294 M144 40L61 144H255Z':'M85 40H270L220 140H35Z';
        chart.innerHTML='<svg viewBox="0 0 320 175" aria-hidden="true"><path d="'+shape+'" stroke="#175e48" fill="none" stroke-width="3"/>'+(t===3?'<path d="M85 40L220 140" stroke="#ae522d" stroke-dasharray="6 4" stroke-width="3"/>':'')+pts.map(([x,y,a])=>'<text x="'+x+'" y="'+(y===40?27:164)+'" text-anchor="middle">'+a+'</text>').join('')+'</svg>';
        node('small',t===1?'图中 DE ∥ BC，A 在 DE 上。':'图中 AB ∥ DC、AD ∥ BC，虚线为 AC。');
      }else if(t!==0){
        const chart=node('div','',root,'lessonFigure'),label=node('label',t===5?'调节速度 x':'拖动横坐标 x'),slider=node('input',undefined,label),out=node('output');
        slider.type='range';slider.min=t===5?1:-2;slider.max=t===5?6:4;slider.step=1;slider.value=t===5?2:1;
        function draw(){
          const x=+slider.value,y=lessonY(t,x);
          const X=v=>t===5?30+v*44:120+v*41,Y=v=>196-v*18;
          const path=ids(0,120).map(i=>{
            const a=t===5?0.6+i*5.4/120:-2+i/20;
            return (i?'L':'M')+X(a)+' '+Y(lessonY(t,a));
          }).join(' ');
          chart.innerHTML='<svg viewBox="0 0 320 270" aria-hidden="true"><path d="M10 196H310 M'+X(0)+' 8V255" fill="none" stroke="#718f83"/><text x="302" y="186">x</text><text x="'+(X(0)+7)+'" y="17">y</text><text x="'+(X(0)-14)+'" y="216">0</text><path d="'+path+'" fill="none" stroke="#155d49" stroke-width="3"/><path d="M'+X(0)+' '+Y(y)+'H'+X(x)+'V196" stroke="#a14d28" stroke-dasharray="4 3" fill="none"/><circle cx="'+X(x)+'" cy="'+Y(y)+'" r="6" fill="#a14d28"/></svg>';
          out.textContent='x = '+x+'，y = '+Number(y.toFixed(2))+(t===5?' 小时':'');
        }
        slider.oninput=draw;draw();
      }
      let step=0;
      const steps=node('div','',root,'workedSteps');
      const next=button('先看第一步',()=>{
        node('p',(step+1)+' · '+parts[step],steps);
        if(++step<3)next.textContent='继续第 '+(step+1)+' 步';
        else next.remove();
      });
      button('做一道随堂题',()=>run(name,[mentorById.get('case'+t)],lesson),root,'primary');
      link('打开本册章节 →','#chapters-'+t);
    }
    function printTools(page,title,parent){
      const buttons=node('div','',parent,'coachRow'),note=node('small','可用浏览器打印对话框另存 PDF，或下载可独立打开的 HTML 文件。',parent);
      button('打印 / 保存 PDF',()=>window.print(),buttons,'primary');
      button('下载 HTML',()=>{
        const doc=document.implementation.createHTMLDocument(title);
        const meta=doc.createElement('meta');meta.setAttribute('charset','utf-8');doc.head.prepend(meta);
        const css=doc.createElement('style');css.textContent="@page{size:A4;margin:16mm}\n.paperPage{color:#172f28;background:white;line-height:1.65;text-align:left;overflow-wrap:anywhere;font:12pt/1.65 system-ui,sans-serif}\n.paperPage h1{font-size:18pt}\n.paperPage h2{font-size:14pt}\n.paperPage .printItem{break-inside:avoid;page-break-inside:avoid;padding:8pt 0;border-bottom:1px solid #bbb}\n.paperPage .writeSpace{height:16mm}\n.paperPage .answerKey{break-before:page;page-break-before:always}\n.paperPage p{white-space:pre-wrap;margin:4pt 0}\n";doc.head.append(css);
        doc.body.append(doc.importNode(page,true));
        const file=new Blob(['<!doctype html>'+doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'});
        const a=document.createElement('a');a.download=title+'.html';a.href=URL.createObjectURL(file);
        document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
        note.textContent='已请求下载。如果微信内无法下载，请用系统浏览器打开。';
      },buttons);
    }
    function printbook(){
      header('错题本',printbook,true);
      const span=select('收录时间',[[7,'最近 7 天'],[30,'最近 30 天']],30);
      const answers=select('答案与解析',[[1,'另起一页'],[0,'仅题目']],1);
      const controls=node('div'),page=node('article','',root,'paperPage'),layout=new Map();
      function show(){
        controls.replaceChildren();page.replaceChildren();
        const all=wrongCards(stats(),day,t,subject,+span.value);
        node('small','已交卷的分册题库错题，按题号去重。只在本机生成。',controls);
        if(!all.length){node('p','这个范围没有错题，可以切换册次或学科。',controls);link('去分册练习 →','#course-'+t,controls);return;}
        const title='墩宝宝 · '+studyLabels[t]+' '+(subject||'全科')+'错题本';
        node('h2',title,page);
        node('p','近 '+span.value+' 天 · '+all.length+' 题 · 请在空白处重做',page);
        const key=document.createElement('div');key.className='answerKey';node('h2','答案与解析',key);
        all.forEach((c,i)=>{
          const g=node('div','',page,'printItem');
          node('b',(i+1)+'. '+c.subject+' · '+c.skill,g);
          if(c.material)node('p',(c.audio?'听力转为阅读 · ':'')+c.material,g);
          node('p',c.q,g);
          if(!layout.has(c.id))layout.set(c.id,{order:shuffled(ids(0,c.opts.length-1)),words:c.entry==='order'?shuffled(c.opts[0].split(' ')):[]});
          const {order,words}=layout.get(c.id);
          if(!c.entry)node('p',order.map((v,k)=>'ABCD'[k]+'. '+c.opts[v]).join('　'),g);
          if(c.entry==='order')node('p',words.join(' / '),g);
          node('div','',g,'writeSpace');
          const ans=node('div','',key,'printItem');
          node('b',(i+1)+'. '+(c.entry?'':'ABCD'[order.indexOf(c.key)]+' · ')+c.opts[c.key],ans);node('p',c.why,ans);
        });
        if(+answers.value)page.append(key);
        printTools(page,title,controls);
      }
      span.onchange=answers.onchange=show;show();
    }
    function sheets(){
      header('理化实验学习单',sheets);
      const picker=select('模拟实验',courseLabs.map(([id],i)=>[i,studyLabels[labTerms[i]]+' · '+campLabs[id][0]]),Math.max(0,labTerms.indexOf(t)));
      node('small','按册推荐，可跨册预习。只操作模拟数据。记录在当前页面，离开前可导出。');
      const area=node('div','',root,'sheetArea');
      function show(){
        area.replaceChildren();
        const i=+picker.value,[id,pred,a,b,correct,q,opts,key,why]=courseLabs[i];
        const [name,desc,variable,unit,min,max,step,result,out,model,,,,principle]=campLabs[id];
        const page=node('article','',area,'paperPage');
        node('h2',name,page);node('p','实验目的 · 观察'+variable+'与'+result+'之间的关系。',page);
        node('p',desc,page);
        const log=node('div','',page);
        const predict=node('div','',area);node('b','1 · 先预测　'+pred,predict);
        for(const [index,option] of [a,b].entries())button(option,()=>{
          predict.replaceChildren();node('p','我的预测 · '+pred+'　'+option,log);
          const panel=node('div','',area,'mentorBlock');
          const label=node('label','2 · 调节'+variable+'，记录两组不同的数值',panel),slider=node('input',undefined,label);
          const reading=node('output','',panel);
          slider.type='range';slider.min=min;slider.max=max;slider.step=step;slider.value=min;
          const rows=new Map();
          const save=button('记录数据',()=>{
            rows.set(slider.value,reading.textContent);
            node('p','观察 '+rows.size+' · '+reading.textContent,log);
            if(rows.size<2){draw();return;}
            panel.replaceChildren();
            const values=[...rows.keys()].map(Number),results=values.map(model);
            const chart=node('section','',log,'measure');
            node('b','比较两次观察 · '+result,chart);
            const limit=Math.max(...results.map(Math.abs),1);
            results.forEach((v,j)=>{
              const title=values[j]+' '+unit+' → '+Number(v.toFixed(3))+' '+out;
              node('small',title,chart);
              const m=node('meter',undefined,chart);m.min=Math.min(0,...results);m.max=limit;m.value=v;m.setAttribute('aria-label',title);
            });
            const delta=Number((results[1]-results[0]).toFixed(3));
            node('p','第二次比第一次'+(delta===0?'没有变化':(delta>0?'增加 ':'减少 ')+Math.abs(delta)+' '+out),chart);
            const label=node('label','3 · 根据两组数据，写出你的结论',panel),text=node('textarea',undefined,label);
            text.rows=3;text.maxLength=400;text.placeholder='当……发生变化时，我观察到……';
            const compare=button('核对结论',()=>{
              node('p','我的结论 · '+text.value.trim(),log);
              node('p',(index===correct?'预测符合模型。':'对照模型修正预测。')+principle,log);
              panel.replaceChildren();node('b','4 · 课后练习',panel);node('p',labGiven[i]+' '+q,panel);
              opts.forEach((opt,j)=>button(opt,()=>{
                panel.replaceChildren();
                node('p','课后练习 · '+q+'　我选了 '+opt+'。'+(j===key?'答对了。':'正确答案为 '+opts[key]+'。')+why,log);
                saveLab(i,j===key);
                const holder=node('div','',area);
                printTools(page,name+'学习单',holder);
                button('再做一次',show,panel);
                button('换个条件再想想',()=>{
                  const card=mentorById.get('labplus'+i);
                  t=card.t;
                  run('实验迁移',[card],sheets);
                },panel);
              },panel));
            },panel,'primary');
            compare.disabled=true;text.oninput=()=>{compare.disabled=!text.value.trim();};
          },panel,'primary');
          function draw(){
            reading.textContent=variable+' '+slider.value+' '+unit+' → '+result+' '+Number(model(+slider.value).toFixed(3))+' '+out;
            save.disabled=rows.has(slider.value);
          }
          slider.oninput=draw;draw();
        },predict);
      }
      function saveLab(i,ok){log('lab',[[i*16,ok]],rangeFor(studyTerms[labTerms[i]]).value);}
      picker.onchange=show;show();
    }
    function edition(g){
      node('small',t===5?'九下 5 个单元待核，仅作选练。':'已对照人教社配套目录核对单元主题和顺序。本站选词未逐词核验。',g);
      if(t!==5&&!window.bundledStudy)link('查看人教社本册目录 ↗',sceneReference(t),g);
    }
    function after(){
      const home=document.getElementById('dailyHome');
      const index=location.hash.match(/^#after-[0-5]-([0-8])$/)?.[1];
      const block=planState(t,day,sessions).blocks[index];
      const back=()=>{location.hash='after-'+t;};
      if(block&&!block.record){
        window.scrollTo(0,0);
        document.body.classList.add('dailyRun');
        run(block.title,block.cards,back,block.task,block);
        return;
      }
      if(index!==undefined)window.history.replaceState(null,'','#after-'+t);
      document.body.classList.add('dailyView');
      home.hidden=false;
      window.scrollTo(0,0);
      if(!window.bundledStudy&&window.isSecureContext&&location.protocol!=='file:'&&navigator.serviceWorker){
        navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
      }
      dailyHome(home,t,day,sessions,'',after,value=>{
        try{
          localStorage.setItem('dbb.plan.book',studyTerms[value]);
          localStorage.setItem('dbb.taskBook',JSON.stringify({value:studyTerms[value],time:Date.now()}));
        }catch{window.alert('无法保存年级，请检查本机存储权限。');}
        location.hash='after-'+value;
        window.addEventListener('hashchange',()=>home.querySelector('select')?.focus({preventScroll:true}),{once:true});
      });
    }
    function literacy(){
      header('语文专项',literacy);
      const pool=mentorBank.filter(c=>c.t===t&&c.subject==='语文');
      const poems=group('古诗默写');
      node('small','根据上句默写下句，自动忽略空格和常用标点。',poems);
      for(const n of bookPoems[t]){
        const deck=pool.filter(c=>c.id.startsWith('line'+n+'.'));
        button('《'+verseBank[n][0]+'》 · '+deck.length+' 句',()=>run('古诗默写',deck,literacy),poems);
      }
      const g=group('文言翻译 · '+courseBooks[t][0][0]);
      const line=mentorById.get('af'+t+'z');
      node('p',line.material,g);
      const label=node('label','先试着用自己的话翻译',g);
      const draft=node('textarea','',label);draft.rows=2;draft.maxLength=200;
      const reveal=button('对照译文',()=>{
        node('p',line.opts[0]+'。'+line.why,g);
        node('small','对照关键词自查，练笔离开本页即清除。',g);reveal.remove();
      },g);
      button('字词与翻译辨析',()=>run('文言翻译',[mentorById.get('b'+t+'.0'),line],literacy),g);
      const read=pool.filter(x=>/精读|阅读|依据与推断/.test(x.skill));
      button('阅读理解 · 找依据',()=>run('阅读理解',read,literacy),root,'primary');
      button('语文写作',()=>write(false));
    }
    function englishlab(){
      header('英语综合训练',englishlab);
      const prefix='af'+t;
      const deck=['a','r','c'].map(k=>mentorById.get(prefix+k));
      const g=group(deck[0].skill.split(' · ')[1]);
      node('p','先听短文回答问题，再读原文找证据，最后补全句子。',g);
      button('开始听读与完形',()=>run('英语综合训练',deck,englishlab),g,'primary');
      const cloze=mentorBank.filter(c=>c.t===t&&c.subject==='英语'&&c.skill.startsWith('完形'));
      button('完形填空专项',()=>run('完形填空',cloze,englishlab));
      link('单元听写与逐句跟读 →','#language-'+t);
      link('分级阅读 →','#reading-'+t);
      const writing=group('写作任务');
      node('p',readingStudio[t][7][5],writing);
      button('写一段英文',()=>write(true),writing);
    }
    function variants(){
      header('数学举一反三',variants);
      const s=stats(),pool=mentorBank.filter(c=>c.t===t&&c.subject==='数学'&&(c.variant||c.application));
      const errors=s.events.filter(e=>e.c.t===t&&e.c.subject==='数学'&&e.wrong&&day-e.d<30).sort((a,b)=>b.d-a.d);
      const recent=errors.find(e=>pool.some(c=>c.skill===e.c.skill));
      const unitError=errors.find(e=>pool.some(c=>c.unit===e.c.unit));
      const suggested=recent?.c||pool.find(c=>unitError&&c.unit===unitError.c.unit)||pool.find(c=>c.application);
      node('p',recent?'从最近错过的同类题开始。':unitError?'该错题暂时没有同类变式，先做同章练习。':'选一个知识点，先练基础，再试应用。');
      const topic=select('知识点',[...new Set(pool.map(c=>c.skill))].map(k=>[k,k]),suggested.skill);
      const g=group('分层训练');
      function draw(){
        g.replaceChildren();
        const all=pool.filter(x=>x.skill===topic.value);
        const missed=errors.filter(e=>e.c.skill===topic.value);
        if(missed.length){
          const x=missed[0].c;
          node('small','近 30 天答错 '+missed.length+' 次',g);
          node('p','原题　'+x.q,g);
          button('重做原题',()=>run('重做原题',[x],variants),g);
        }
        const levels=[['基础 · 直接计算',x=>x.variant&&+x.id.split('.')[1]<15],['进阶 · 变换数据',x=>x.variant&&+x.id.split('.')[1]>=15],['应用 · 情境推理',x=>x.application]];
        for(const [label,filter] of levels){
          const cards=all.filter(x=>filter(x)&&x.id!==missed[0]?.c.id);
          if(cards.length)button(label+' · 3 题',()=>run(label,focusDeck(cards,s,day,3),variants),g);
        }
        if(!all.some(x=>x.application))node('small','本知识点当前提供两组计算变式。',g);
      }
      topic.onchange=draw;draw();
      link('分步例题 →','#mathguide-'+t);
    }
    function prep(){
      const pick=location.hash.match(/^#prep-[0-5]-([0-8])$/);
      if(pick)subject=dailySubjects[+pick[1]];
      if(pick)window.history.replaceState(null,'','#prep-'+t);
      header('中考分科复习',prep,true);
      node('small','按册回顾初中知识。本站自编题，考试范围和题型以当地要求为准。');
      const s=stats();
      const pool=mentorBank.filter(c=>c.t===t&&(!subject||c.subject===subject));
      const topics=new Map();
      for(const c of pool){
        const k=c.subject+' · '+(c.subject==='数学'&&c.unit!=null?mathUnits[c.unit]:c.skill.split(' · ')[0]);
        if(!topics.has(k))topics.set(k,[]);
        topics.get(k).push(c);
      }
      const review=pool.filter(x=>s.missed.has(x.id));
      if(review.length)button('先做本月错题 · '+Math.min(8,review.length)+' 题',()=>run('中考错题回顾',focusDeck(review,s,day,8),prep),root,'primary');
      button('本册综合自测',()=>run('中考自测',focusDeck(pool,s,day,10),prep));
      link('期中期末模拟卷 →','#mock-'+t);
      const items=[...topics].map(([key,cards])=>({key,cards,errors:cards.filter(c=>s.missed.has(c.id)).length}));
      for(const {key,cards,errors} of items.sort((a,b)=>b.errors-a.errors)){
        const item=node('div','',root,'topicTrack');
        node('b',key,item);
        node('small','已练 '+cards.filter(c=>s.seen.has(c.id)).length+' / '+cards.length+'　近 30 天错过 '+errors+' 题',item);
        button('练习',()=>run(key,focusDeck(cards,s,day,5),prep),item);
      }
    }
    function clinic(){
      header('错题与学习计划',clinic,true);
      const p=coachPlan(stats(),t,day,subject);
      const g=group(p.recent.length?'今天先练什么':'先了解你的起点');
      if(!p.recent.length){
        node('p','近 30 天还没有本范围的练习。可先做一组，再来看建议。',g);
        link('本册入门测评 →','#placement-'+t,g);
      }else{
        node('p','近 30 天独立答对 '+p.recent.filter(x=>x.solo).length+' / '+p.recent.length+' 题次。今天有 '+p.due.length+' 题到期。',g);
        if(p.weak.length)node('b','建议巩固　'+p.weak.slice(0,2).map(x=>x.skill).join('、'),g);
      }
      const n=Math.min(p.due.length,4);
      node('small','先复习 '+n+' 题，再做 '+(p.deck.length-n)+' 题。优先练多天出错的题，再补薄弱点和新题。',g);
      if(p.deck.length)button('开始我的 '+p.deck.length+' 题',()=>run('我的学习计划',p.deck,clinic),g,'primary');
      const future=group('接下来一周');
      for(let i=1;i<=7;i++){
        const items=p.list.filter(x=>x.due===day+i);
        if(items.length)node('p',(i===1?'明天':i+' 天后')+' · '+items.length+' 题　'+[...new Set(items.map(x=>x.c.skill))].slice(0,2).join('、'),future);
      }
      if(!p.list.some(x=>x.due>day&&x.due<=day+7))node('small','未来 7 天暂无新到期题。完成练习后自动调整。',future);
      node('h2','我的错题本');
      const filter=select('筛选复习题',[['all','全部在复习'],['due','今天到期'],['repeat','多天出错'],['help','近 30 天仅用提示'],...causeNames.map((x,i)=>[i,x])],'all');
      const box=node('section');
      function show(){
        box.replaceChildren();
        const rows=p.list.filter(x=>filter.value==='all'||(filter.value==='due'?x.due<=day:filter.value==='repeat'?x.dates.size>1:filter.value==='help'?!x.count&&p.recent.some(e=>e.c.id===x.c.id&&!e.solo):x.count&&x.cause===+filter.value));
        node('p',rows.length?'共 '+rows.length+' 题，按到期和重复出错优先。':'暂无符合条件的复习题。',box);
        if(rows.length)button('分组重练前 '+Math.min(rows.length,8)+' 题',()=>run('分类订正',rows.slice(0,8).map(x=>x.c),clinic),box);
        let cursor=0;
        function append(){
          for(const x of rows.slice(cursor,cursor+10)){
            const d=node('details','',box);
            node('summary',x.c.skill+' · '+(x.due<=day?'已到期':(x.due-day)+' 天后'),d);
            node('p',x.c.q,d);
            node('small','近 30 天错 '+x.count+' 次，涉及 '+x.dates.size+' 天。'+(x.count?'最近错因 · '+causeNames[x.cause]+'。'+causeAdvice[x.cause]:''),d);
            button('独立重做',()=>run('独立重做',[x.c],clinic),d);
          }
          cursor+=10;
          if(cursor<rows.length){const next=button('再看十题',()=>{next.remove();append();},box);}
        }
        append();
      }
      filter.onchange=show;show();
      link('查看错因变化 →','#causes-'+t);
      link('查看间隔规则 →','#spaced-'+t);
    }
    let listenUnit;
    function language(){
      header('听写与跟读',language);
      const r=rangeFor(termKey());
      if(!(listenUnit>=r.first&&listenUnit<=r.last))listenUnit=r.first;
      const unit=select('选一个单元',ids(r.first,r.last).map(i=>[i,juniorUnits[i][0]]),listenUnit);
      unit.onchange=()=>{listenUnit=+unit.value;language();};
      const pool=dictations.filter(x=>x.sourceUnit===listenUnit),s=stats();
      const g=group('先听再拼 · '+pool.length+' 词');
      edition(g);
      node('p','已练 '+pool.filter(x=>s.seen.has(x.id)).length+' 词。每组最多 5 个，先听到期词。听不清可以慢放，展开原文会记作提示。',g);
      button('开始单元听写',()=>run('单元听写',focusDeck(pool,s,day,Math.min(pool.length,5)),language),g,'primary');
      const clips=mentorBank.filter(x=>x.t===t&&x.audio);
      const clip=select('跟读材料',clips.map((x,i)=>[i,x.skill]),clips.length-1);
      const panel=group('逐句跟读');
      function loadClip(){
        silence();
        panel.replaceChildren();
        const item=clips[+clip.value],lines=item.material.split(/(?<=[.!?])\s+/);
        let index=0;
        const count=node('small','',panel),line=node('p','',panel,'lessonIntro');
        const status=node('small','',panel);status.setAttribute('role','status');
        function update(){
          silence();count.textContent='第 '+(index+1)+' / '+lines.length+' 句';
          line.textContent=lines[index];line.hidden=false;hide.textContent='遮住原文';
          status.textContent='听完后自己跟读，不录音、不评分。';
          prev.disabled=!index;next.disabled=index===lines.length-1;
        }
        function play(rate){
          silence();
          try{
            voice=new SpeechSynthesisUtterance(lines[index]);voice.lang='en-US';voice.rate=rate;
            voice.onend=()=>{status.textContent='轮到你读了。试着模仿停顿和重音。';};
            voice.onerror=()=>{status.textContent='语音不可用，请检查系统英语语音包。';};
            window.speechSynthesis.speak(voice);
          }catch{status.textContent='请使用支持英语语音的浏览器，或直接朗读原文。';}
        }
        const bar=node('div','',panel,'coachRow');
        button('听这一句',()=>play(.92),bar,'primary');button('慢放',()=>play(.65),bar);
        const hide=button('遮住原文',()=>{line.hidden=!line.hidden;hide.textContent=line.hidden?'显示原文':'遮住原文';},bar);
        const nav=node('div','',panel,'coachRow');
        const prev=button('上一句',()=>{index--;update();},nav),next=button('下一句',()=>{index++;update();},nav);
        update();
        const reading=mentorBank.find(c=>!c.audio&&c.t===t&&c.material===item.material&&c.subject==='英语');
        button(reading?'听力与阅读自测':'听力自测',()=>run('听读自测',reading?[item,reading]:[item],language),panel);
      }
      clip.onchange=loadClip;loadClip();
      link('继续分级阅读 →','#reading-'+t);
    }
    function mathlab(){
      header('几何分步挑战',mathlab);
      const kind=[2,7,12,18,24,31][t];
      const pool=mentorBank.filter(c=>c.id.startsWith('p'+kind+'.'));
      const deck=focusDeck(pool,stats(),day,3),x=deck[0],example=workedExample(x);
      const g=group('例题 · '+x.skill);
      node('p',x.q,g);
      const steps=[example.rule,example.work,'答案　'+example.result+'。'+example.trap];
      const out=node('div','',g);
      const reveal=button('第一步 · 找规律',()=>{
        node('p',steps.shift(),out);
        if(!steps.length)reveal.remove();else reveal.textContent=steps.length===2?'第二步 · 列式':'第三步 · 检查易错点';
      },g);
      button('换数字独立练两题',()=>run('几何变式',deck.slice(1),mathlab),g,'primary');
      link('拖动图形观察变化 →','#geometry-'+t);
      link('其他数学题型 →','#mathguide-'+t);
    }
    function graph(initial){
      header('知识关系图',graph,true);
      const s=stats(),links=skillLinks(s);
      const search=node('input');search.type='search';search.placeholder='搜索本册知识点，如「方程」';
      search.setAttribute('aria-label','搜索本册知识点');
      const panel=group('选择知识点'),tree=node('section','',root,'skillTree');
      function draw(x){
        tree.replaceChildren();
        const key=s.group(x);
        const branch=(k,label)=>{
          const y=s.skills.get(k);
          button(label+' · '+studyLabels[y.t]+' '+y.skill,()=>{
            if(y.t!==t){
              t=y.t;subject=y.subject;
              window.history.replaceState(null,'','#graph-'+t);
              graph(k);
            }else draw(y);
          },tree);
        };
        for(const [k,label] of links.get(key))if(['先复习','所属章节'].includes(label))branch(k,label);
        const core=node('div','',tree,'skillCore');
        node('small',x.subject+' · '+x.state+' · '+x.cards.length+' 题',core);
        node('h2',x.skill,core);
        button('练这个知识点',()=>run(x.skill,focusDeck(x.cards,s,day,3),()=>graph(key)),core);
        for(const [k,label] of links.get(key))if(!['先复习','所属章节'].includes(label))branch(k,label);
        if(panel.querySelector('select'))panel.querySelector('select').value=key;
      }

      function filter(){
        panel.replaceChildren();tree.replaceChildren();
        const list=[...s.skills].filter(([,x])=>x.t===t&&(!subject||x.subject===subject)&&x.skill.toLowerCase().includes(search.value.trim().toLowerCase()));
        if(!list.length){node('p','本册没有找到，换个关键词或学科试试。',panel);return;}
        const pick=select('本册匹配 '+list.length+' 项',list.map(([k,x])=>[k,x.subject+' · '+x.skill]),list[0][0]);
        panel.append(pick.parentElement);
        pick.onchange=()=>draw(s.skills.get(pick.value));
        draw(s.skills.get(list.some(([k])=>k===initial)?initial:list.find(([,x])=>x.state==='需巩固')?.[0]||list.find(([,x])=>x.unit!=null)?.[0]||list[0][0]));
      }
      search.oninput=filter;filter();
      node('small','共 '+s.skills.size+' 个分册知识点。点上下分支切换主题。同科拓展只供选练，数学先修顺序供复习参考。');
      link('查看本册单词和章节 →','#chapters-'+t);
    }
    function digest(){
      header('每日积累',digest);
      const deck=digestDeck(t,day),record=done('digest');
      node('p','每天读一段、听一段、积累一条语文知识。材料循环出现，试着比上次少用一次提示。');
      const g=group(record?'今天已完成 · '+record.answers.filter(a=>a[1]).length+' / 3':'今天的三步练习');
      deck.forEach((x,i)=>{
        node('b',['01　读','02　听','03　记'][i]+'　'+x.skill,g);
        if(record)node('p',x.opts[x.key]+' · '+x.why,g);
      });
      button(record?'再练一遍':'开始每日积累',()=>run('每日积累',deck,digest,'digest'),g,'primary');
      node('small','听力使用系统英语语音。离线播放取决于设备语音包，也可展开原文。');
    }
    function mock(){
      header('期中期末模拟卷',mock);
      node('p','本册跨科单选 · 12 题。可回看修改，交卷后统一批改。期中侧重前半册，综合材料按学期选取。');
      for(const [kind,name] of [['midterm','期中'],['final','期末']]){
        const key='paper.'+t+'.'+kind,g=group(studyLabels[t]+' · '+name+'模拟卷');
        const d=history(key),ok=validPaper(t,kind,d.ids)&&Array.isArray(d.picks)&&d.picks.length===12&&d.picks.every((p,i)=>p===null||Number.isInteger(p)&&p>=0&&p<mentorById.get(d.ids[i]).opts.length);
        const last=Object.values(sessions).filter(x=>x.task===kind&&parseRange(x.range)?.term===termKey()).sort((a,b)=>a.date-b.date).at(-1);
        if(last)node('small','上次答对 '+last.answers.filter(a=>a[1]).length+' / 12',g);
        button(ok?'继续作答 · 已答 '+d.picks.filter(p=>p!==null).length+' 题':'开始'+name+'卷',()=>{
          const deck=ok?d.ids.map(id=>mentorById.get(id)):mockDeck(t,kind,shuffled);
          const picks=ok?d.picks:Array(12).fill(null);
          const orders=deck.map((x,i)=>{
            const prev=ok&&d.orders?.[i];
            return Array.isArray(prev)&&prev.length===x.opts.length&&x.opts.every((_,j)=>prev.includes(j))?prev:shuffled(ids(0,x.opts.length-1));
          });
          let i=Math.max(0,picks.indexOf(null));
          function show(){
            start(studyLabels[t]+' · '+name+'模拟卷');
            const count=picks.filter(p=>p!==null).length,x=deck[i];
            try{localStorage.setItem('dbb.'+key,JSON.stringify({ids:deck.map(c=>c.id),orders,picks}));}
            catch{node('small','本机无法暂存，请在本页完成作答。');}
            node('small','第 '+(i+1)+' / 12 题 · '+x.subject+' · 已答 '+count+' 题');
            if(x.material)node('p',x.material,root,'lessonIntro');
            node('h2',x.q);
            const opts=node('div','',root,'examChoices');
            orders[i].forEach(j=>button(x.opts[j],()=>{picks[i]=j;show();},opts).setAttribute('aria-pressed',String(picks[i]===j)));
            const bar=row();
            button('上一题',()=>{i--;show();},bar).disabled=!i;
            button('下一题',()=>{i++;show();},bar).disabled=i===11;
            if(count===12)button('交卷并批改',grade,root,'primary');
            else button('跳到未答题',()=>{i=picks.indexOf(null);show();});
            button('返回选卷',mock);
          }
          function grade(){
            const answers=deck.map((x,j)=>[x.id,picks[j]===x.key]);
            const wrong=deck.filter((x,j)=>!answers[j][1]);
            start(name+'卷 · 答对 '+(12-wrong.length)+' / 12');
            if(log('mentor',answers,rangeFor(termKey()).value,{flags:deck.map(()=>0),task:kind})){
              try{localStorage.removeItem('dbb.'+key);}catch{}
            }
            for(const sub of new Set(deck.map(x=>x.subject))){
              const total=deck.filter(x=>x.subject===sub).length;
              node('b',sub+'　'+(total-wrong.filter(x=>x.subject===sub).length)+' / '+total);
            }
            if(wrong.length)button('订正本卷错题',()=>run('错题订正',wrong,mock),root,'primary');
            button('返回选卷',mock);
            deck.forEach((x,j)=>{
              const item=group((j+1)+' · '+(answers[j][1]?'正确':'待订正')+' · '+x.skill);
              if(x.material)node('p',x.material,item);
              node('b',x.q,item);
              node('p','你的答案　'+x.opts[picks[j]]+'　正确答案　'+x.opts[x.key],item);
              node('p',x.why,item);
            });
          }
          show();
        },g,'primary');
      }
    }
    async function exportStudy(name,text,status){
      if(new Blob([text]).size>5000000&&name.endsWith('.json')){
        status.textContent='备份超过 5 MB，当前版本无法导入。请保留本机数据。';
        return;
      }
      if(window.bundledStudy&&window.Capacitor?.getPlatform?.()==='android'){
        const plugin=window.Capacitor.Plugins.StudyExport;
        status.textContent='请选择文件保存位置。';
        const choice=await plugin.choose({name});
        if(!choice.selected){status.textContent='已取消保存。';return;}
        await plugin.write({text});
        status.textContent='已保存 '+name;
        return;
      }
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([text],{type:name.endsWith('.csv')?'text/csv;charset=utf-8':'application/json'}));
      a.download=name;
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      status.textContent='已请求下载，请在文件中确认保存。';
    }
    function vault(){
      header('进度与备份',vault);
      link('学习日历与历史记录 →','#journal-'+t);
      const files=group('本机备份');
      node('p','保存各册练习、已交卷成绩、每日积累、冲刺和实验打卡。含今日计划的答题位置。其他草稿、独立背词记录和账号信息不包含在内。',files);
      const status=node('p','',files);
      status.setAttribute('role','status');
      const snapshot=()=>studySnapshot(today());
      const save=button('下载学习备份',async()=>{
        save.disabled=true;
        try{await exportStudy('dunbaobao-'+today()+'.json',JSON.stringify(snapshot()),status);}
        catch{status.textContent='无法导出，请检查本机数据和下载权限。';}
        finally{save.disabled=false;}
      },files,'primary');
      button('保存本机快照',()=>{
        try{localStorage.setItem('dbb.checkpoint',JSON.stringify(snapshot()));status.textContent='快照已更新。清除网站数据也会清除快照。';}
        catch{status.textContent='无法保存，请检查存储空间。';}
      },files);
      const label=node('label','从备份文件合并',files),file=node('input',undefined,label);
      file.type='file';file.accept='.json,application/json';
      const confirm=button('确认合并到本机',()=>{},files,'primary');confirm.hidden=true;
      async function preview(source){
        confirm.hidden=true;
        try{
          const data=readStudyFile(await source(),today()),before=snapshot(),merged=mergeStudyFile(before,data,today());
          status.textContent='新增 '+(Object.keys(merged.sessions).length-Object.keys(before.sessions).length)+' 次练习，'+merged.conflicts+' 天打卡冲突。今日可续学 '+Object.keys(merged.plan.drafts).length+' 组，冲突 '+merged.planConflicts+' 组。冲突保留本机记录。'+(data.books?'独立词书请用官网完整恢复。':'');
          confirm.hidden=false;
          confirm.onclick=()=>{
            confirm.hidden=true;
            const undo=[];
            try{
              if(JSON.stringify(snapshot())!==JSON.stringify(before)){status.textContent='本机有新记录，请重新预览。';return;}
              const rows=['sessions','daily','sprints','stars','scopes','review'].map(k=>['dbb.'+(['scopes','review'].includes(k)?'daily.':'')+k,JSON.stringify(merged[k])]);
              for(const i of merged.labs)rows.push(['dbb.camp.v1.'+i,'done']);
              rows.push(...planRestoreRows(merged.plan,today()),['dbb.autoStudy',null]);
              for(const [k,v] of rows){
                const old=localStorage.getItem(k);
                if(old===v)continue;
                if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
                undo.push([k,old]);
              }
              status.textContent='已合并。自动同步已暂停，请在账号页核对后重新启用。';
              const book=studyTerms.indexOf(currentRange().term);
              const home=document.querySelector('#studyDock [data-page="after"]');
              if(home)home.href='#after-'+book;
              link('返回今日计划 →','#after-'+book,files);
            }catch{
              for(const [k,v] of undo.reverse())if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
              status.textContent='恢复失败，请检查本机空间。';
            }
          };
        }catch{status.textContent='无法读取，请检查文件格式、日期或本机快照。';}
      }
      file.onchange=()=>{
        const f=file.files[0];file.value='';
        if(f)preview(async()=>{if(f.size>5000000)throw Error();return JSON.parse(await f.text());});
      };
      button('预览本机快照',()=>preview(()=>history('checkpoint')),files);
      const cloud=group('换设备继续学');
      node('p','在原设备登录并保存，再用同一账号在新设备恢复。没有验证码时可用上方文件迁移。',cloud);
      if(location.hostname==='dunbaobao.com'){
        const info=node('small','联网后查看存档状态。',cloud);
        button('检查账号存档',async()=>{
          try{
            const res=await fetch('/api/study-info',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(10000)});
            const result=await res.json();
            if(!res.ok)throw Error();
            info.textContent=!['owner','student'].includes(result.role)?'尚未登录。':result.saved?'最近保存于 '+new Date(result.saved).toLocaleString('zh-CN'):'账号暂时没有存档。';
          }catch{info.textContent='暂时无法检查，请联网后重试。';}
        },cloud);
        link('手机号或邮箱登录 · 保存与恢复 →','/open/index.html#sync',cloud);
      }
    }
    function calendar(events){
      const {days,month,iso,csv}=journalCalendar(events,day,t,subject);
      const section=group('学习日历');
      node('small','按当前学期与学科统计可匹配题库的练习，含复做。未提交的草稿与独立背词不计入。',section);
      const controls=node('div','',section,'monthControls');
      const prev=button('上月',()=>draw(month(selected).previous),controls);
      const title=node('b','',controls);
      const next=button('下月',()=>draw(month(selected).end),controls);
      const grid=node('div','',section,'monthDays');
      const summary=node('small','',section);
      const detail=node('div','',section,'dayHistory');
      detail.setAttribute('aria-live','polite');
      const actions=node('div','',section,'coachRow');
      button('回到今天',()=>draw(day,true),actions);
      const note=node('small','',section);
      note.setAttribute('role','status');
      const download=button('导出本月 CSV',async()=>{
        download.disabled=true;
        const name='学习记录-'+studyLabels[t]+'-'+(subject||'全部')+'-'+iso(selected).slice(0,7)+'.csv';
        try{await exportStudy(name,csv(selected),note);}
        catch{note.textContent='未能保存，请检查存储空间和保存位置。';}
        finally{download.disabled=!month(selected).active.length;}
      },actions);
      link('完整备份与恢复 →','#vault-'+t,section);
      let selected=day,earliest=day;
      for(const d of days.keys())earliest=Math.min(earliest,d);
      function selectDate(d){
        selected=d;
        for(const b of grid.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.value===d));
        detail.replaceChildren();
        const list=days.get(d)||[];
        node('b',iso(d)+' · '+(list.length?'独立答对 '+list.filter(e=>e.solo).length+' / '+list.length+' 题':'当天没有匹配的记录'),detail);
        const history=node('div','',detail,'dayList');
        for(const {c,solo,wrong} of list){
          const item=node('details','',history);
          node('summary',c.subject+' · '+c.skill+' · '+(solo?'独立答对':wrong?'答错':'提示后答对'),item);
          if(c.material)node('p',c.material,item);
          node('p',c.q,item);
          node('p','参考答案 · '+c.opts[c.key],item);
          node('small',c.why,item);
        }
      }
      function draw(d,todayOnly=false){
        const {first,end,active,offset}=month(d);
        prev.disabled=first<=earliest;
        next.disabled=end>day;
        title.textContent=iso(d).slice(0,7).replace('-',' 年 ')+' 月';
        grid.replaceChildren();
        for(const name of '一二三四五六日')node('span',name,grid);
        for(let j=0;j<offset;j++)node('span','',grid);
        for(let k=first;k<end;k++){
          const b=button(String(k-first+1),()=>selectDate(k),grid,days.has(k)?'studied':'');
          b.value=String(k);b.disabled=k>day;
          if(k===day)b.setAttribute('aria-current','date');
          b.setAttribute('aria-label',iso(k)+(days.has(k)?'，作答 '+days.get(k).length+' 题':''));
        }
        summary.textContent='本月有 '+active.length+' 天练习记录，圆点标出练习日。';
        download.disabled=!active.length;
        selectDate(todayOnly?day:active.at(-1)??Math.min(end-1,day));
      }
      draw(day);
    }
    function journal(){
      header('个人学习档案',journal,true);
      const {events}=stats();
      calendar(events);
      const {weeks,topics}=journalData(events,day,t,subject);
      const total=weeks.reduce((sum,w)=>sum+w.total,0),dates=weeks.reduce((sum,w)=>sum+w.dates.size,0);
      node('p','近 12 周 · '+dates+' 天有练习，共作答 '+total+' 题。含复做，使用提示后答对不计入独立答对。');
      if(!total){node('p','这个范围还没有练习记录。做完一组就能看到变化。');link('去分册学习 →','#course-'+t);return;}
      const g=group('每周独立答对 / 作答数');
      const label=d=>{const date=new Date(d*86400000);return (date.getUTCMonth()+1)+'/'+date.getUTCDate();};
      weeks.forEach((w,i)=>{
        const end=day-(11-i)*7;
        const line=node('div','',g,'historyWeek');
        node('span',label(end-6)+'–'+label(end),line);
        const bar=node('progress',undefined,line);
        bar.max=w.total||1;bar.value=w.right;bar.setAttribute('aria-label',label(end)+' 结束的一周，独立答对 '+w.right+' 题');
        node('b',w.total?w.right+' / '+w.total:'未练',line);
      });
      const list=group('知识点变化');
      node('small','前 6 周 → 近 6 周。每段内最近一次答错或借助提示后，至少两天独立答对才记为跨天答对。点击一项再练。',list);
      topics.sort((a,b)=>Number(b.states[1]==='待巩固')-Number(a.states[1]==='待巩固'));
      for(const item of topics){
        button(item.name+'　'+item.states.join(' → '),()=>{
          const s=stats(),pool=s.skills.get(s.group(item.c)).cards;
          run(item.name,focusDeck(pool,s,day,3),journal);
        },list);
      }
      node('small','包含分册、组卷及可匹配到题库的练习。单词打卡请查看教材背词记录。');
      link('查看近 30 天掌握地图 →','#map-'+t);
    }
    function studio(){
      header('语文与英语读写',studio);link('练习情景对话、拼写和翻译 →','#scene-'+t);
      const [cn,,,en,,,grammar]=readingStudio[t];
      const deck=mentorBank.filter(x=>x.t===t&&x.studio!==undefined);
      const zh=group('语文 · '+cn[0]);
      node('p',cn[1],zh);
      button('精读两问',()=>run(cn[0],deck.slice(0,2),studio),zh,'primary');
      button('写一段中文',()=>write(false),zh);
      const eng=group('英语 · '+en[0]);
      node('p','先听短文抓关键信息，再读原文，最后练习'+grammar[0]+'。',eng);
      button('听力与阅读',()=>run(en[0],deck.slice(2,4),studio),eng,'primary');
      button('语法 · '+grammar[0],()=>run(grammar[0],[deck[4]],studio),eng);
      button('写一段英文',()=>write(true),eng);
      node('small','本站原创练习。朗读用设备英语语音，无法播放时可查看原文。');
      link('返回本册学习 →','#course-'+t);
    }
    function write(en){
      const i=en?5:0,[title,a,b,c,example]=readingStudio[t][7].slice(i,i+5);
      start(en?'英语写作':'语文写作');root.querySelector('small').textContent=studyLabels[t]+' · 读写训练';
      node('h2',title);
      node('p','先想好这三点，再连成一段。'+(en?'建议 40–80 词。':'建议 100–200 字。')+'请勿填写真实姓名或联系方式。');
      const key='dbb.draft.'+t+(en?'.en':'.zh');
      const form=node('label','我的草稿');
      const area=node('textarea',undefined,form);area.rows=8;area.maxLength=4000;
      area.placeholder=[a,b,c].join(' → ');area.lang=en?'en':'zh-CN';
      const info=node('small'),exampleBox=node('details');
      node('summary','看看示例开头',exampleBox);node('p',example,exampleBox);
      const panel=group('写完后逐项自查');
      const checks=[a,b,c,en?'检查时态、大小写和句末标点':'朗读一遍，删去重复的词句'].map(s=>{
        const check=node('label',undefined,panel,'draftCheck'),box=node('input',undefined,check);box.type='checkbox';node('span',s,check);return box;
      });
      const advice=node('p','',panel),status=node('small','只有点保存才写入本机，未保存的修改离开后会丢失。草稿不上传，共用设备请及时清除。');
      status.setAttribute('role','status');
      function update(){
        const count=en?(area.value.match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g)||[]).length:(area.value.match(/[\u3400-\u9fff]/g)||[]).length;
        info.textContent='已写 '+count+(en?' 词':' 字')+' · 最多输入 4000 个字符';
        const missing=checks.find(x=>!x.checked);
        advice.textContent=!count?'从第一句话开始试试。':missing?'再检查一下 · '+missing.parentElement.textContent:'已完成自查。试着换一个更准确的动词。';
      }
      const buttons=row();
      button('保存到本机',()=>{
        if(!area.value.trim()){status.textContent='写下内容后再保存。';return;}
        try{localStorage.setItem(key,JSON.stringify({text:area.value,checks:checks.map(x=>x.checked)}));status.textContent='草稿和自查进度已保存在此浏览器，不会同步。';}
        catch{status.textContent='保存失败，请先复制草稿。';}
      },buttons,'primary');
      button('清除此篇',()=>{
        if(!confirm('清除此篇本机草稿和自查进度？'))return;
        try{localStorage.removeItem(key);area.value='';checks.forEach(x=>x.checked=false);status.textContent='已清除本篇草稿。';update();}
        catch{status.textContent='无法清除，请检查浏览器存储权限。';}
      },buttons);
      try{
        const saved=JSON.parse(localStorage.getItem(key)||'null');
        if(typeof saved?.text==='string'){area.value=saved.text;checks.forEach((x,i)=>x.checked=!!saved.checks?.[i]);status.textContent='已恢复本机草稿。修改后请再次保存。';}
      }catch{status.textContent='无法读取草稿，请检查浏览器存储权限。';}
      for(const x of [area,...checks])x.oninput=()=>{status.textContent='有未保存的修改，离开前请保存或复制。';update();};
      update();button('返回读写训练',studio);
    }
    function mathGuide(){
      header('数学分步解题',mathGuide);link('查看本册精讲例题 →','#lesson-'+t);link('检查本册前置知识 →','#bridge-'+t);
      const pool=mentorBank.filter(x=>x.t===t&&x.subject==='数学'&&x.variant);
      node('p','先自己想，再按需展开提示。完成后对照代入步骤和易错点，换一组数字再试。');
      for(const skill of new Set(pool.map(x=>x.skill))){
        const problems=pool.filter(x=>x.skill===skill);
        button(skill+'　练一道 →',()=>run(skill,shuffled(problems).slice(0,1),mathGuide));
      }
      link('打开动态几何 →','#geometry-'+t);
    }
    function course(){
      header('分册同步学习',course);link('按教材章节找练习 →','#chapters-'+t);
      const [v,c,e,f]=courseBooks[t],pool=mentorBank.filter(x=>x.t===t);
      node('p','建议顺序 · 可跨册自选，不改动首页进度。古文为选段，阅读与练习为本站编写，教材版本和学校进度可能不同。');
      link('本册精读、听力和作文 →','#studio-'+t);
      link('数学分步解题 →','#mathguide-'+t);
      const zh=group('语文 · 品读与积累');
      for(const i of bookPoems[t])link('默写《'+verseBank[i][0]+'》 →','#verse-'+i,zh);
      const drill=(parent,title,filter)=>button(title,()=>run(title,pool.filter(filter),course),parent);
      drill(zh,'文言文 · '+v[0],x=>x.id==='b'+t+'.0');
      link('核对《'+v[0]+'》原文 ↗','https://zh.wikisource.org/wiki/'+encodeURIComponent(v[1]),zh);
      drill(zh,'现代文阅读 · '+c[0],x=>x.id==='b'+t+'.1');
      const en=group('英语 · 听读与运用');
      for(const i of [2*t,2*t+1])link('语法 · '+grammarSets[i][0]+' →','#grammar-'+i,en);
      drill(en,'听力 · '+e[0],x=>x.audio);
      drill(en,'阅读 · '+e[0],x=>x.skill==='阅读 · '+e[0]&&x.subject==='英语');
      drill(en,'完形填空 · '+f[0],x=>x.id.startsWith('b')&&x.skill.startsWith('完形'));
      const math=group('数学 · 北师大版章节');
      link('动态几何 · '+mathUnits[geometryUnits[t]]+' →','#geometry-'+t,math);
      const range=rangeFor(studyTerms[t]);
      const unit=select('选择章节',ids(range.start,range.end).map(i=>[i,mathUnits[i]]),range.ma);
      math.append(unit.parentElement);
      button('分步练习',()=>run(mathUnits[unit.value],shuffled(pool.filter(x=>x.unit===+unit.value)).slice(0,5),course),math);
      const sci=group('生物、地理与历史'+(t>3?' · 含会考回顾':''));
      for(const x of pool.filter(c=>['生物','历史','地理'].includes(c.subject)))button(x.subject+' · '+x.skill,()=>run(x.skill,[x],course),sci);
      const lab=group(t<2?'理化 · 兴趣预习':'理化 · 模拟实验');
      labTerms.forEach((term,i)=>{
        if(t<2||term===t)link(studyLabels[term]+' · '+campLabs[courseLabs[i][0]][0]+' →','#lab-'+i,lab);
      });
      node('small','模拟数据仅供理解原理，实验请听从老师指导。');
      link('按本册组卷 →','#paper-'+t);
    }
    function map(){
      header('我的掌握地图',map,true);link('按错因分析 →','#causes-'+t);link('查看 12 周学习档案 →','#journal-'+t);
      const s=stats(),list=[...s.skills.values()].filter(x=>x.t===t&&(!subject||x.subject===subject));
      const [[a,b],[c,d]]=s.weeks;
      const feedback=group('各册合计 · 近 7 天');
      node('p','独立答对 '+a+' / '+b+' 题。'+(d&&b?'与前 7 天相比，独立答对率'+(a/b>=c/d?'增加':'下降')+Math.abs(Math.round(100*(a/b-c/d)))+' 个百分点。题型不同，仅供参考。':b?'已经开始积累记录，跨天再试一次。':'从本册选一个主题，做完就能看到记录。'),feedback);
      const top=s.causes.slice(1).reduce((k,n,i)=>n>(k?s.causes[k]:0)?i+1:k,0);
      if(top)node('p','近 30 天常选错因 · '+causeNames[top]+'（'+s.causes[top]+' 次）。'+causeAdvice[top],feedback);
      node('small','下方统计近 30 天分册练习、组卷及可对应的旧题。提示后答对单独处理。至少独立答对 5 次、涉及 3 道题，且在最近失误后跨两天答对，才标记较稳定。');
      for(const state of ['需巩固','练习中','较稳定','待检测']){
        const items=list.filter(x=>x.state===state);
        if(!items.length)continue;
        const g=group(state+' · '+items.length+' 项');
        for(const x of items)button(x.subject+' · '+x.skill+(x.total?'　独立 '+x.right+'/'+x.total:'')+' →',()=>run(x.skill,shuffled(x.cards).sort((a,b)=>(s.missed.get(b.id)||0)-(s.missed.get(a.id)||0)).slice(0,5),map),g);
      }
    }
    function paper(){
      const modes=['15 分钟练习','数学当前进度','薄弱专项','近 7 天错题','近 30 天错题','期中复习','期末复习','中考综合'];
      header('自主组卷',paper,mode!=='数学当前进度');
      const pick=select('复习范围',modes.map(x=>[x,x]),mode);
      pick.onchange=()=>{mode=pick.value;if(mode==='数学当前进度')subject='';paper();};
      const range=rangeFor(studyTerms[t]),s=stats(),pool=mentorPool(t,subject,mode,s,day,range);
      node('p',mode==='中考综合'?'跨六册选题，包含初中基础知识，非历年真题。':mode==='数学当前进度'?'从本册开头到《'+mathUnits[range.ma]+'》。':mode==='期中复习'?'数学取前半册，英语取首组语法及听读完形，语文取首篇诗及阅读，生地史为本册专题。理化计算变式按本册复习，实验题请选期末。':mode==='15 分钟练习'?'建议用时 15 分钟，可按自己的节奏完成。':'按本册题库抽取，范围以老师安排为准。');
      if(!pool.length){
        node('p','这个范围还没有可用题目。可以换个范围，或先去做一组练习。');link('回到本册 →','#course-'+t);return;
      }
      const count=select('题量',[...new Set([5,10,15].map(n=>Math.min(n,pool.length)))].map(n=>[n,n+' 题']),Math.min(10,pool.length));
      node('small','可选 '+pool.length+' 题 · 同卷不重复，完成后保存首次作答。');
      button('生成练习卷',()=>{
        const queues=new Map(),deck=[];
        for(const x of shuffled(pool)){
          if(!queues.has(x.subject))queues.set(x.subject,[]);
          queues.get(x.subject).push(x);
        }
        for(const q of queues.values()){
          const visited=new Set(),score=new Map();
          for(const x of q){
            const k=s.group(x);
            score.set(x.id,(s.missed.has(x.id)?0:8)+(visited.has(k)?4:0)+(s.seen.get(x.id)===day?2:s.seen.has(x.id)?1:0));
            visited.add(k);
          }
          q.sort((a,b)=>score.get(a.id)-score.get(b.id));
        }
        while(deck.length<+count.value)for(const q of queues.values())if(q.length&&deck.length<+count.value)deck.push(q.shift());
        run(mode,deck,paper);
      },root,'primary');
    }
    function run(title,deck,back,task,block){
      const answers=block?.draft?.answers||[],flags=block?.draft?.flags||[];
      function checkpoint(){
        if(!block)return;
        try{localStorage.setItem(block.key,JSON.stringify({day,ids:deck.map(x=>x.id),answers,flags,time:Date.now()}));}
        catch{node('small','本机存储不可用，离开后无法续学。');}
      }
      function finish(){
        start('本组完成');
        const saved=log('mentor',answers,rangeFor(studyTerms[t]).value,{flags,task});
        if(block&&!saved){
          button('重试保存',finish,root,'primary');
          button('返回今日计划',back);
          return;
        }
        if(block&&saved){try{localStorage.removeItem(block.key);}catch{}}
        const wrong=deck.filter((x,i)=>!answers[i][1]);
        node('h2','答对 '+(deck.length-wrong.length)+' / '+deck.length+' 题');
        node('p','独立答对 '+answers.filter((a,i)=>a[1]&&flags[i]<6).length+' 题 · 借助提示或原文 '+flags.filter(f=>f>=6).length+' 题。');
        if(task==='placement')recommend({answers,flags});
        if(task==='bridge')bridgeFeedback({answers,flags});
        if(task==='transfer')node('p',answers[0][1]&&flags[0]<6?'已经能独立应用这条思路。':'先回看两个基础步骤，明天再独立试一次。');
        if(wrong.length){
          if(tool!=='causes')link('看看哪些错因反复出现 →','#causes-'+t);
          if(!task&&tool!=='bridge'&&wrong.some(x=>x.subject==='数学'&&x.unit===bridgeLessons[t][0]))link('检查本章前置知识 →','#bridge-'+t);
          const g=group('下次先练 · '+wrong[0].skill);
          for(const x of wrong)node('p',x.q+'　'+x.opts[x.key]+'。'+x.why,g);
          button('再练本组错题',()=>run('错题再练',wrong,back),g,'primary');
        }else node('p','这一组都答对了。明天不看提示，再试着讲一次解题方法。');
        const target=wrong[0]||deck.at(-1);
        const more=(target.dictation?dictations:mentorBank).filter(x=>x.t===target.t&&x.subject===target.subject&&!deck.includes(x));
        const same=more.filter(x=>x.skill===target.skill&&(!target.topic||x.topic===target.topic));
        if(more.length)button(same.length?'再做一道同类题':'再做一道同科题',()=>run('举一反三',shuffled(same.length?same:more).slice(0,1),back));
        if(block){
          const next=planState(t,day,sessions).next;
          if(next)link('继续学习 · '+next.title,'#after-'+t+'-'+next.task.slice(5));
        }
        button(block?'返回今日计划':'返回选择',back);
        if(task)link('同步本次进度 →','#vault-'+t);
        link('查看错题与下一组建议 →','#clinic-'+t);
        if(tool!=='map')link('查看掌握地图 →','#map-'+t);
      }
      function ask(){
        const i=answers.length,x=deck[i];
        start(title);progress(i,deck.length);
        if(block){checkpoint();link('返回今日计划','#after-'+t);}
        node('small',studyLabels[x.t]+' · '+x.subject+' · '+x.skill);
        let helped=false,answered=false;
        if(x.audio){
          const audio=row(),msg=node('small','设备合成英语朗读，可重听。无法播放时请展开原文。');
          function play(rate){
            silence();
            if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){msg.textContent='此设备无法朗读，请展开原文。';return;}
            try{voice=new SpeechSynthesisUtterance(x.material);voice.lang='en-US';voice.rate=rate;
            voice.onerror=()=>{msg.textContent='未能播放，请检查系统英语语音或展开原文。';};
            window.speechSynthesis.speak(voice);}catch{msg.textContent='设备无法朗读，请展开原文。';}
          }
          button('播放听力',()=>play(.95),audio);button('慢速重听',()=>play(.7),audio);
          const d=node('details');node('summary','查看原文（计作提示）',d);node('p',x.material,d);
          d.ontoggle=()=>{if(d.open)helped=true;};
        }else if(x.material)node('p',x.material,root,'lessonIntro');
        node('h2',x.q);
        const hints=node('div','',root,'mentorSteps');
        const worked=workedExample(x);
        const steps=[x.entry==='spell'?'共 '+x.opts[0].length+' 个字母':x.topic||x.skill,x.entry?x.why:worked?.rule||stepPrompt(x),'先独立选一次，作答后对照解析，看看依据是否一致。'];
        const hint=button('给我一点提示',()=>{
          helped=true;node('p',steps.shift(),hints);hint.textContent=steps.length===2?'第一步怎么做':'如何检查';
          if(!steps.length)hint.remove();
        });
        const opts=node('div','',root,'examChoices');
        if(x.entry==='spell'||x.entry==='han'){
          const label=node('label',x.entry==='han'?'输入诗句':'输入英文单词',opts),input=node('input',undefined,label);
          input.type='text';input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;input.maxLength=60;
          input.setAttribute('autocorrect','off');input.enterKeyHint='done';
          const check=()=>{if(input.value.trim()){input.disabled=true;answer(sameSpelling(x.entry==='han'?input.value.replace(/[，。？！；、,.!?\s]/g,''):input.value,x.opts[0])?0:-1,input.value.trim());}else input.focus();};
          input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check();}};
          button(x.entry==='han'?'核对默写':'检查拼写',check,opts,'primary');
          button('还不会',()=>{input.disabled=true;answer(-1,'还不会');},opts);
        }else if(x.entry==='order'){
          const parts=x.opts[0].split(' '),selected=[],out=node('p','点击下方词块开始组句。',opts,'sentenceOut');
          out.setAttribute('aria-live','polite');
          const tray=node('div','',opts,'coachRow'),buttons=[];
          const update=()=>{out.textContent=selected.map(i=>parts[i]).join(' ')||'点击下方词块开始组句。';check.disabled=selected.length!==parts.length;undo.disabled=!selected.length;};
          const order=shuffled(ids(0,parts.length-1));
          if(order.every((x,i)=>x===i))order.reverse();
          for(const k of order)buttons[k]=button(parts[k],()=>{selected.push(k);buttons[k].disabled=true;update();},tray);
          const undo=button('撤回一词',()=>{buttons[selected.pop()].disabled=false;update();},opts);
          const check=button('检查译句',()=>{buttons.forEach(b=>b.disabled=true);answer(out.textContent===x.opts[0]?0:-1,out.textContent);},opts,'primary');
          update();
        }else for(const k of shuffled(ids(0,x.opts.length-1)))button(x.opts[k],()=>answer(k,x.opts[k]),opts);
        function answer(k,chosen){
          if(answered)return;
          answered=true;silence();hint.remove();
          for(const b of opts.children)b.disabled=true;
          const ok=k===x.key;
          answers.push([x.id,ok]);flags.push(helped||!!root.querySelector('details[open]')?6:0);
          checkpoint();
          const g=group(ok?'答对了':'再想想 · '+chosen);
          node('p',(x.entry?'参考答案 · ':'正确选项 · ')+x.opts[x.key],g);
          if(worked){
            node('p','① '+worked.rule,g);
            node('p','② '+worked.work,g);
            node('p','③ 结果为 '+worked.result,g);
            node('b','易错点 · '+worked.trap,g);
          }else node('p',x.why,g);
          if(!ok){
            const why=select('刚才卡在哪里？',causeNames.map((n,j)=>[j,n]),0);
            g.append(why.parentElement);
            const advice=node('p',causeAdvice[0],g);
            why.onchange=()=>{flags[i]=flags[i]-flags[i]%6+Number(why.value);advice.textContent=causeAdvice[why.value];checkpoint();};
          }
          const next=button(i+1===deck.length?'完成并保存':'下一题',i+1===deck.length?finish:ask,g,'primary');
          next.focus({preventScroll:true});g.scrollIntoView({block:'nearest'});
        }
      }
      if(block&&answers.length===deck.length){
        start(title);button('完成并保存',finish,root,'primary');
      }else ask();
    }
    const geometryUnits=[3,9,12,21,27,33];
    function geometry(){
      header('动态几何',geometry);
      const names=['邻补角','等腰三角形','直角三角形','水平平移','相似三角形','圆的周长'];
      const label=['已知角（度）','顶角（度）','直角边 a','向右移动的格数','放大倍数','半径 r'][t];
      const g=group(names[t]),art=node('div',undefined,g,'mentorArt'),cap=node('label',label,g);
      const input=node('input',undefined,cap);input.type='range';input.min=t<2?30:1;input.max=[150,120,8,10,4,6][t];input.step=t<2?10:1;input.value=t<2?60:3;
      const out=node('output','',g),explain=node('div','',g);
      function draw(){
        const n=+input.value,a=n*Math.PI/180;
        const line=(points,color='#16765c')=>'<polyline points="'+points+'" stroke="'+color+'" stroke-width="3" stroke-linejoin="round" fill="none"/>';
        const tri=(x,y,w,h)=>line(x+','+y+' '+(x+w)+','+y+' '+x+','+(y-h)+' '+x+','+y);
        const width=65*Math.tan(a/2);
        const [svg,q,rule,calc,result]=[
          [line('28,130 292,130')+line('160,130 '+(160+100*Math.cos(a))+','+(130-100*Math.sin(a)),'#ba642a'),'另一个角是多少度？','两个邻补角组成平角。','180° − '+n+'°',(180-n)+'°'],
          [line('160,35 '+(160-width)+',100 '+(160+width)+',100 160,35'),'每个底角是多少度？','内角和为 180°，两个底角相等。','(180° − '+n+'°) ÷ 2',(180-n)/2+'°'],
          [tri(65,150,24*n,96),'另一条直角边为 4，斜边多长？','两条直角边平方和等于斜边平方。','√('+n+'² + 4²)','√'+(n*n+16)+' ≈ '+Math.hypot(n,4).toFixed(2)],
          [tri(25,130,48,60)+tri(25+n*20,130,48,60)+line('25,70 '+(25+n*20)+',70','#ba642a'),'原顶点横坐标为 2，新横坐标是多少？','向右平移，横坐标增加，纵坐标不变。','2 + '+n,2+n],
          [tri(20,135,40,30)+tri(105,135,n*40,n*30),'原三角形底 4、高 3，新面积是多少？','面积比等于相似比的平方。','4 × 3 ÷ 2 × '+n+'²',6*n*n],
          ['<circle cx="160" cy="85" r="'+12*n+'" fill="none" stroke="#16765c" stroke-width="3"/>'+line('160,85 '+(160+12*n)+',85','#ba642a'),'圆的周长是多少？','周长等于直径乘以 π。','2 × '+n+' × π',2*n+'π']
        ][t];
        art.innerHTML='<svg viewBox="0 0 320 170" aria-hidden="true">'+svg+'</svg>';
        out.textContent=label+' = '+n+'。'+q;
        explain.replaceChildren();
        const steps=[rule,calc,'结果为 '+result];
        const step=button('提示 · 用什么规律？',()=>{
          node('p',steps.shift(),explain);step.textContent=steps.length===2?'下一步 · 列式':'核对结果';
          if(!steps.length)step.remove();
        },explain);
      }
      input.oninput=draw;draw();
      const unit=geometryUnits[t];
      button('练一练 · '+mathUnits[unit],()=>run(mathUnits[unit],shuffled(mentorBank.filter(x=>x.unit===unit)).slice(0,3),geometry),root,'primary');
      link('返回分册 →','#course-'+t);
    }
    ({course,map,paper,geometry,focus,spaced,sprint,family,studio,journal,placement,bridge,causes,scene,after,literacy,englishlab,variants,prep,clinic,language,mathlab,graph,digest,mock,vault,hub,lesson,chapters,reading,sheets,printbook,mathguide:mathGuide})[tool]();
  }
  function home(){
    if(['course','geometry','paper','map','focus','spaced','sprint','family','studio','journal','mathguide','placement','bridge','causes','scene','after','literacy','englishlab','variants','prep','clinic','language','mathlab','graph','digest','mock','vault','hub','lesson','chapters','reading','sheets','printbook'].includes(tool))return mentor();
    start();
    if(tool==='plan'||Object.hasOwn(twentyNames,tool))return routePlan();
    if(tool==='report')return report();
    if(tool==='insights')return weak();
    if(tool==='listen'){
      node('p','每组最多 10 词，优先听写本单元近期拼错的词。支持慢速重播和中文提示。');
      const unit=select('人教版英语',ids(r.first,r.en).map(i=>[i,juniorUnits[i][0]]),r.en);
      button('开始听写',()=>{
        const missed=new Set(Object.values(sessions).filter(s=>s.mode==='listen'&&s.date>=day-6).flatMap(s=>s.answers).filter(a=>!a[1]).map(a=>a[0]));
        const list=shuffled(unitIds(+unit.value)).sort((a,b)=>Number(missed.has(b))-Number(missed.has(a)));
        listen(list.slice(0,10),false,+unit.value);
      },root,'primary');
    }else{
      node('p','每卷 8 题，选项随机排序。可以返回修改，交卷后查看分数和分步解析。');
      const chapter=select('北师大版数学',ids(r.start,r.ma).map(i=>[i,mathUnits[i]]),r.ma);
      button('开始测验',()=>exam(shuffled(chapterIds(+chapter.value)).slice(0,8),mathUnits[+chapter.value]),root,'primary');
    }
    node('small','只列出本册已学范围。完成后自动保存到本机，途中离开会放弃本轮。');
    link('返回首页调整进度 →','index.html#today');
  }
  home();
  return ()=>{active=false;silence();};
}
