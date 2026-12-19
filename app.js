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
      if (book === next.join('-')) { if(activeMission!==book) challenge(); return; }
      book = next.join('-');
      try { localStorage.setItem('dbb.guide.book',book); } catch {}
      showBook();
      challenge();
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

const solved = new Set();
try {
  for (const key of Object.keys(missions)) {
    if (localStorage.getItem('dbb.explore.' + key) === 'done') solved.add(key);
  }
} catch {}
const rewards = {
  '7-1':['🤿','深海探险家','你能用正负数表示海面上下的位置。','从水下 8 米上浮 8 米，会到水上吗？','−8 + 8 = 0，刚好到达海面。还要继续向上，位置才是正数。'],
  '7-2':['🏀','球场分析师','你能用平均分反推出一场比赛的得分。','想让三场平均分再多 1 分，最后一场要多得几分？','前两场不变，三场总分要多 3 分，所以最后一场要多得 3 分。'],
  '8-1':['⛰️','回声侦探','你会把声音的往返路程换算成单程距离。','向山崖走近 170 米，回声会早多久？','去和回各缩短 170 米。按每秒 340 米计算，回声会早 1 秒。'],
  '8-2':['⚖️','平衡设计师','你能用力和力臂的乘积判断杠杆能否平衡。','为什么门把手常常装在远离门轴的一侧？','垂直门面用力时，离门轴越远，力臂越长。产生同样的力矩需要的力就越小。'],
  '9-1':['⚡','电路侦探','你能根据电压和电阻计算电流。','电压和电阻同时变为两倍，电流怎么变？','电流不变。电压除以电阻，分子和分母都乘 2，商不变。'],
  '9-2':['🧪','溶液研究员','你能分清糖的质量和糖水的总质量。','如果刚加的水又全部蒸发，甜度会恢复吗？','假设只失去水、糖没有损失且全部溶解，糖和糖水的质量都回到原值，糖的质量分数也会恢复。']
};
function visitMission(key) {
  challenge(key);
  find('#collection').open=false;
  find('#riddle').focus?.({preventScroll:true});
  find('#mission').scrollIntoView?.({block:'start'});
}
function showShelf(current) {
  const shelf=find('#shelf');
  shelf.replaceChildren();
  find('#shelfTitle').textContent='我的探索徽章 · '+solved.size+' / 6　'+(solved.size===6?'全部点亮':'选一题');
  for(const [key,[icon,name,skill]] of Object.entries(rewards)){
    const earned=solved.has(key);
    const tile=element('button','');
    tile.setAttribute('data-earned',String(earned));
    tile.setAttribute('aria-current',String(key===current));
    tile.append(element('span',icon),element('b',name),
      element('small',grades[key[0]]+terms[key[2]]+' · '+(earned?'已点亮':'去探索')),
      element('span',earned?skill:missions[key].title));
    tile.onclick=()=>visitMission(key);
    shelf.append(tile);
  }
}
let activeMission;
function challenge(key=book) {
  activeMission=key;
  const m = missions[key];
  const label = (key,text) => { find('#'+key).textContent=text; };
  const progress = () => label('stars',(solved.has(key)?'本题已完成 · ':'')+'已探索 '+solved.size+' / 6');
  progress();
  showShelf(key);
  find('#award').hidden=true;
  find('#bonus').open=false;
  label('theme',grades[key[0]]+terms[key[2]]+' · 先猜一猜 · '+m.topic);
  label('riddle',m.title);
  label('story',m.story);
  const trial=find('#trial'), guesses=find('#guesses'), slider=find('#knob');
  trial.hidden=true;
  guesses.replaceChildren();
  find('#transfer').hidden=true;
  find('#again').hidden=true;
  find('#solve').hidden=false;
  find('#number').value='';
  label('feedback','');
  const min=m.min||0;
  slider.min=min;
  slider.max=m.max;
  slider.step=m.step||1;
  slider.value=m.start;
  const low=Math.min(m.model(min),m.model(m.max));
  const high=Math.max(m.model(min),m.model(m.max));
  const x=v=>16+270*(v-min)/(m.max-min);
  const y=v=>106-94*(v-low)/(high-low);
  const path=Array.from({length:101},(_,i)=>{
    const v=min+(m.max-min)*i/100;
    return (i?'L':'M')+x(v)+' '+y(m.model(v));
  });
  find('#track').setAttribute('d',path.join(' '));
  find('#goalLine').setAttribute('d','M16 '+y(m.goal)+'H286');
  label('target','拖动滑杆，让'+m.result+'达到 '+m.goal+' '+m.suffix);
  slider.oninput=()=>{
    const v=Number(slider.value), value=m.model(v);
    label('variable',m.label+'　'+v+' '+m.unit);
    label('reading',m.result+'　'+Number(value.toFixed(2))+' '+m.suffix);
    find('#dot').setAttribute('cx',x(v));
    find('#dot').setAttribute('cy',y(value));
    if(value===m.goal){
      label('direction','达成目标！现在试试下面的新问题。');
      find('#transfer').hidden=false;
    } else label('direction','圆点是当前结果，虚线是目标。结果还要再'+(value<m.goal?'大':'小')+'一点。');
  };
  m.choices.forEach((choice,i)=>{
    const btn=element('button',choice);
    btn.onclick=()=>{
      for(const item of guesses.children) item.setAttribute('aria-pressed',String(item===btn));
      label('reason',(i===m.correct?'猜对了！':'答案是“'+m.choices[m.correct]+'”。')+m.why);
      trial.hidden=false;
      slider.oninput();
    };
    guesses.append(btn);
  });
  label('question',m.test);
  find('#solve').onsubmit=e=>{
    e.preventDefault();
    const answer=find('#number').value.trim().normalize('NFKC');
    if(!/^\d+$/.test(answer)||Number(answer)!==m.answer){
      label('feedback','再试试。'+m.hint);
      find('#number').select();
      return;
    }
    const first=!solved.has(key);
    solved.add(key);
    showShelf(key);
    const [icon,name,skill,question,explanation]=rewards[key];
    label('medal',icon+' '+(first?'点亮徽章':'再次完成')+' · '+name);
    label('skill',skill);
    label('wonder','再想想 · '+question);
    label('explain',explanation);
    const keys=Object.keys(rewards);
    const start=keys.indexOf(key)+1;
    const next=keys.slice(start).concat(keys.slice(0,start)).find(k=>!solved.has(k));
    label('nextMission',next?'下一题 · '+rewards[next][1]+' →':'查看全部徽章');
    find('#nextMission').onclick=()=>{
      if(next) return visitMission(next);
      find('#collection').open=true;
      find('#shelfTitle').focus?.();
    };
    find('#award').hidden=false;
    progress();
    let note='';
    try { localStorage.setItem('dbb.explore.'+key,'done'); }
    catch { note='本次完成记录仅在当前页面有效。'; }
    label('feedback','答对了！'+m.solution+note);
    find('#solve').hidden=true;
    find('#again').hidden=false;
  };
  find('#again').onclick=()=>visitMission(key);
}
challenge();

// Count local calendar dates independently of the length of a day.
function calendarDay(date) {
  return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()) / 86400000;
}
function dailyIndex(day) {
  const n=dailyScience.length;
  return ((day%n)+n)%n;
}
const past=find('#past');
const dayWins=new Set();
let todayNumber;
function dateText(day) {
  const d=new Date(day*86400000);
  return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日';
}
function dailyLabel(day) {
  return (day===todayNumber?'今天 · ':'')+dateText(day)+(dayWins.has(day)?' ✓':'');
}
function dailyCard(day) {
  const [title,choices,right,[name,unit,min,max,step],result,model,why,question,answer,solution]=dailyScience[dailyIndex(day)];
  const text=(id,value)=>{find('#'+id).textContent=value;};
  const slider=find('#control');
  const input=find('#guess');
  const status=()=>text('scienceStatus',(dayWins.has(day)?'本题已完成':'先猜后验证')+' · 近 14 天已探索 '+dayWins.size+' 题');
  text('curiosity',title);
  text('insight','答案是“'+choices[right]+'”。'+why);
  text('apply',question);
  text('response','');
  input.value='';
  find('#observe').hidden=true;
  find('#restart').hidden=true;
  find('#discover').hidden=true;
  find('#move').hidden=false;
  find('#attempt').hidden=false;
  const guessBox=find('#predict');
  guessBox.replaceChildren();
  const peak=Math.max(model(min),model(max));
  const points=[];
  for(let v=min;v<=max;v+=step){
    points.push([15+270*(v-min)/(max-min),113-100*model(v)/peak]);
  }
  find('#trace').setAttribute('d','M'+points.map(pair=>pair.join(' ')).join(' L'));
  slider.min=min;
  slider.max=max;
  slider.step=step;
  slider.value=min;
  function measure(){
    const v=Number(slider.value);
    const [x,y]=points[(v-min)/step];
    find('#marker').setAttribute('cx',x);
    find('#marker').setAttribute('cy',y);
    text('parameter',name+'　'+v+' '+unit);
    const raw=model(v), rounded=Number(raw.toFixed(2));
    text('measure',result+(raw===rounded?' = ':' ≈ ')+rounded);
  }
  measure();
  slider.oninput=()=>{
    measure();
    find('#move').hidden=true;
    find('#discover').hidden=false;
  };
  choices.forEach((choice,i)=>{
    const button=element('button',choice);
    button.onclick=()=>{
      for(const b of guessBox.children)b.setAttribute('aria-pressed',String(b===button));
      find('#observe').hidden=false;
      text('prediction',i===right?'猜对了！现在试试改变条件。':'再观察一下，看看结果和预测有什么不同。');
    };
    guessBox.append(button);
  });
  find('#attempt').onsubmit=e=>{
    e.preventDefault();
    const value=input.value.trim().normalize('NFKC');
    if(!/^\d+$/.test(value)||Number(value)!==answer){
      text('response','再想想。'+scienceHints[dailyIndex(day)]);
      input.select?.();
      return;
    }
    dayWins.add(day);
    let notice='';
    try { localStorage.setItem('dbb.science.'+dailyIndex(day),String(day)); }
    catch { notice='进度仅保留到关闭或刷新页面。'; }
    past.children[todayNumber-day].textContent=dailyLabel(day);
    text('response','答对了！'+solution+notice);
    find('#attempt').hidden=true;
    find('#restart').hidden=false;
    status();
  };
  find('#restart').onclick=()=>dailyCard(day);
  status();
}
function syncDaily(date=new Date()){
  const now=calendarDay(date);
  if(now===todayNumber)return;
  todayNumber=now;
  past.replaceChildren();
  for(const old of dayWins)if(old<=now-dailyScience.length||old>now)dayWins.delete(old);
  for(let i=0;i<dailyScience.length;i++){
    const day=now-i;
    try {
      if(localStorage.getItem('dbb.science.'+dailyIndex(day))===String(day))dayWins.add(day);
    }catch{}
    const option=element('option',dailyLabel(day));
    option.value=String(day);
    past.append(option);
  }
  past.value=String(now);
  dailyCard(now);
}
past.onchange=()=>dailyCard(Number(past.value));
syncDaily();
if(typeof window!=='undefined'){
  window.addEventListener('pageshow',()=>syncDaily());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncDaily();});
  window.setInterval(()=>syncDaily(),30000);
}

const atlas=find('#atlas');
const visited=new Set();
const stations=regions.flatMap(r=>r.stops);
try {
  for(const [key] of stations) {
    if(localStorage.getItem('dbb.map.'+key)==='done')visited.add(key);
  }
} catch {}
function mapURL(path){
  return path.includes('/') ? learn+'#labs/'+path : tools.find(item=>item.title===path).url;
}
function lit(region){
  return region.stops.filter(([id])=>visited.has(id)).length;
}
function updateAtlas(){
  const badges=regions.filter(r=>lit(r)===r.stops.length).length;
  find('#atlasCount').textContent=visited.size+' / '+stations.length+' 站 · '+badges+' 枚徽章';
  regions.forEach((region,i)=>{
    const tile=find('#regions').children[i];
    const count=lit(region);
    const complete=count===region.stops.length;
    tile.setAttribute('data-lit',String(complete));
    tile.children[2].textContent=complete?'★ '+region.badge:count+' / '+region.stops.length+' 站';
  });
}
function chooseRegion(i,position){
  const region=regions[i];
  const index=position ?? Math.max(0,region.stops.findIndex(([key])=>!visited.has(key)));
  const [key,topic,path,question,choices,right,hint,why]=region.stops[index];
  const next=find('#mapNext'), feedback=find('#mapFeedback');
  regions.forEach((_,j)=>find('#regions').children[j].setAttribute('aria-pressed',String(i===j)));
  find('#place').textContent=region.name+' · '+topic;
  const buttons=find('#stops');
  buttons.replaceChildren();
  region.stops.forEach(([,label],j)=>{
    const stop=element('button',label);
    stop.setAttribute('aria-pressed',String(j===index));
    stop.onclick=()=>chooseRegion(i,j);
    buttons.append(stop);
  });
  function refresh(){
    updateAtlas();
    region.stops.forEach(([id,label],j)=>{
      buttons.children[j].textContent=(visited.has(id)?'✓ ':'')+label;
    });
    const complete=lit(region)===region.stops.length;
    find('#regionBadge').textContent=(complete?'★ 已点亮 · ':'目标 · ')+region.badge;
  }
  refresh();
  const lab=find('#mapLab');
  lab.href=mapURL(path);
  lab.textContent='动手试试 · '+topic+' ↗';
  find('#mapQuestion').textContent=question;
  feedback.textContent=visited.has(key)?'这一站已点亮，可以再试一次。':'';
  const answers=find('#mapChoices');
  answers.replaceChildren();
  next.hidden=true;
  let finished=false;
  choices.forEach((choice,j)=>{
    const btn=element('button',choice);
    btn.onclick=()=>{
      if(finished)return;
      btn.setAttribute('data-result',j===right?'correct':'retry');
      if(j!==right){
        feedback.textContent='再试试。'+hint;
        return;
      }
      finished=true;
      const wasDone=visited.has(key);
      visited.add(key);
      let warning='';
      try {localStorage.setItem('dbb.map.'+key,'done');}
      catch {warning='进度只能保留到本次页面关闭或刷新。';}
      for(const b of answers.children)b.disabled=true;
      refresh();
      const earned=!wasDone&&lit(region)===region.stops.length;
      feedback.textContent=(earned?'获得「'+region.badge+'」徽章！':wasDone?'答对了！':'点亮一站！')+why+warning;
      const start=stations.indexOf(region.stops[index])+1;
      const target=stations.slice(start).concat(stations.slice(0,start)).find(([id])=>!visited.has(id));
      next.hidden=false;
      next.textContent=target?'下一站 · '+target[1]+' →':'已集齐六枚徽章 · 回看地图';
      next.onclick=()=>{
        if(!target){
          find('#regions').children[0].focus?.();
          atlas.scrollIntoView?.({block:'start'});
          return;
        }
        const area=regions.findIndex(r=>r.stops.includes(target));
        chooseRegion(area,regions[area].stops.indexOf(target));
        find('#mapQuestion').focus?.();
      };
    };
    answers.append(btn);
  });
}
regions.forEach((region,i)=>{
  const tile=element('button','');
  tile.append(element('span',region.icon),element('b',region.name),element('small',''));
  tile.onclick=()=>chooseRegion(i);
  find('#regions').append(tile);
});
chooseRegion(Math.max(0,regions.findIndex(r=>lit(r)<r.stops.length)));
if(typeof location!=='undefined' && location.hash==='#atlas') atlas.open=true;
