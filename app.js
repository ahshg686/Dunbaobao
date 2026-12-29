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
  for (const button of find('#subjectFilters').children) {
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
  const more=find('#moreTools');
  more.hidden=!!keyword||selected!=='全部'||grid.childElementCount<=6;
  function expand(open){
    grid.setAttribute('data-fold',String(!open&&!more.hidden));
    more.setAttribute('aria-expanded',String(open));
    more.textContent=open?'收起工具':'查看全部 '+grid.childElementCount+' 项工具 ↓';
    more.onclick=()=>{
      expand(!open);
      if(open)find('#library').scrollIntoView?.();
    };
  }
  expand(false);
  find('#count').textContent = grid.childElementCount + ' 项';
  if (!grid.childElementCount) grid.textContent = '没有找到工具，请切换学科或换个关键词。';
}
for (const subject of new Set(['全部', ...tools.map(tool => tool.subject)])) {
  const button = element('button', subject);
  button.onclick = () => { selected = subject; render(); };
  find('#subjectFilters').append(button);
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
  const saved = localStorage.getItem('dbb.plan.book')||localStorage.getItem('dbb.guide.book');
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
      if(typeof window!=='undefined')selectTaskBook(book);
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
    noteActivity('挑战',key);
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
  return scienceOrder[((day%n)+n)%n];
}
function linkedDay(now,id){
  const index=scienceLinks.findIndex(item=>item.id===id);
  return index<0?now:now-((now-scienceOrder.indexOf(index))%scienceOrder.length+scienceOrder.length)%scienceOrder.length;
}
let sharedId=typeof location==='undefined'?null:new URLSearchParams(location.search).get('science');
const past=find('#past');
const dayWins=new Set();
const subjectPicker=find('#scienceSubject'),questionPicker=find('#sciencePick');
for(const name of ['全部分类',...new Set(scienceSubjects)]){
  const option=element('option',name);
  option.value=name;
  subjectPicker.append(option);
}
function listQuestions(day){
  const current=dailyIndex(day);
  if(subjectPicker.value!==scienceSubjects[current])subjectPicker.value='全部分类';
  questionPicker.replaceChildren();
  dailyScience.forEach(([title],i)=>{
    if(subjectPicker.value!=='全部分类'&&subjectPicker.value!==scienceSubjects[i])return;
    const option=element('option',(dayWins.has(linkedDay(todayNumber,scienceLinks[i].id))?'✓ ':'')+title);
    option.value=scienceLinks[i].id;
    questionPicker.append(option);
  });
  questionPicker.value=scienceLinks[current].id;
}
function pickQuestion(id){
  sharedId=id;
  const day=linkedDay(todayNumber,id);
  past.value=String(day);
  if(typeof location!=='undefined'&&location.protocol==='https:')history.replaceState(null,'','?science='+id+'#science');
  dailyCard(day);
}
subjectPicker.onchange=()=>{
  const first=scienceSubjects.indexOf(subjectPicker.value);
  if(first===-1)listQuestions(Number(past.value));
  else pickQuestion(scienceLinks[first].id);
};
questionPicker.onchange=()=>pickQuestion(questionPicker.value);
let todayNumber;
function dateText(day) {
  const d=new Date(day*86400000);
  return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日';
}
function dailyLabel(day) {
  return (day===todayNumber?'今天 · ':'')+dateText(day)+(dayWins.has(day)?' ✓':'');
}
function dailyCard(day) {
  listQuestions(day);
  const [title,choices,right,[name,unit,min,max,step],result,model,why,question,answer,solution]=dailyScience[dailyIndex(day)];
  const text=(id,value)=>{find('#'+id).textContent=value;};
  const slider=find('#control');
  const input=find('#guess');
  const status=()=>text('scienceStatus',(dayWins.has(day)?'本题已完成':'先猜后验证')+' · '+scienceSubjects[dailyIndex(day)]+' · 已探索 '+dayWins.size+' / 100 题');
  text('curiosity',title);
  find('#shareScience').onclick=()=>openShare(dailyIndex(day));
  find('#backToday').hidden=day===todayNumber&&!sharedId;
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
    listQuestions(day);
    noteActivity('趣题',day);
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
  const completed=Array.from(dayWins,dailyIndex);
  dayWins.clear();
  for(const index of completed)dayWins.add(linkedDay(now,scienceLinks[index].id));
  for(let i=0;i<dailyScience.length;i++){
    const day=now-i;
    try {
      const stored=localStorage.getItem('dbb.science.'+dailyIndex(day));
      if(stored!==null && /^\d+$/.test(stored) && Number(stored)<=now)dayWins.add(day);
    }catch{}
    const option=element('option',dailyLabel(day));
    option.value=String(day);
    past.append(option);
  }
  const chosen=linkedDay(now,sharedId);
  past.value=String(chosen);
  dailyCard(chosen);
}
past.onchange=()=>{
  const day=Number(past.value);
  if(sharedId){
    sharedId=day===todayNumber?null:scienceLinks[dailyIndex(day)].id;
    if(location.protocol==='https:')history.replaceState(null,'',sharedId?'?science='+sharedId+'#science':'/#science');
  }
  dailyCard(day);
};
syncDaily();
if(typeof window!=='undefined'){
  window.addEventListener('pageshow',()=>syncDaily());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncDaily();});
  window.setInterval(()=>syncDaily(),30000);
}

const atlas=find('#atlas');
const visited=new Set();
const loot=new Map();
const expeditionGifts=[
  ['bow','🎀','几何领结'],['prism','🌈','彩虹窗'],['crystals','💎','晶石摆件'],
  ['snack','🍎','分享苹果'],['orbit','🌙','月牙灯'],['rug','🧶','编织地毯'],
  ['aurora','✨','极光天幕']
];
function continueTrip(i){
  atlas.open=true;
  chooseRegion(i);
  const ready=lit(regions[i])===regions[i].stops.length;
  find(ready?'#vaultQuestion':'#mapQuestion').focus();
}
function renderPack(room,adopted,stage){
  const list=find('#packList');
  find('#packTitle').textContent='学习宝箱 · '+loot.size+' / '+regions.length+(loot.size===regions.length?' · 已集齐':'');
  find('#feed').hidden=!loot.has(3)||!adopted;
  list.replaceChildren();
  expeditionGifts.forEach(([id,icon,label],i)=>{
    const rare=i===regions.length;
    const owned=rare?loot.size===regions.length:loot.has(i);
    const shown=owned&&adopted&&room[id]!==false;
    find('#'+id).setAttribute('display',shown?'inline':'none');
    const button=element('button',icon+' '+label);
    const target=rare?regions.findIndex((_,j)=>!loot.has(j)):i;
    const status=owned?(!adopted?'先领养伙伴':!stage&&id==='bow'?'破壳后可佩戴':shown?'✓ 已装扮':'点我装扮'):
      rare?'集齐六科解锁':regions[i].name+' · '+lit(regions[i])+'/3 →';
    button.append(element('small',status));
    if(owned&&adopted){
      button.disabled=!stage&&id==='bow';
      button.setAttribute('aria-pressed',String(shown&&!button.disabled));
      button.onclick=()=>{
        if(!saveRoom({[id]:!shown}))return;
        list.children[i].focus();
        find('#packNote').textContent=(shown?'已收起':'已装扮')+label;
      };
    }else{
      button.onclick=()=>owned?find('#petAction').focus():continueTrip(target);
    }
    list.append(button);
  });
}
const lootKey=i=>'dbb.voyage.'+regions[i].stops[0][0];
function loadLoot(){
  try{
    regions.forEach((_,i)=>{
      const value=localStorage.getItem(lootKey(i));
      if(value)loot.set(i,value);
    });
  }catch{}
}
loadLoot();
function lootPoints(){
  return [...loot.values()].filter(v=>v==='pet').length*3;
}
function showLoot(){
  find('#lootCount').textContent=loot.size===regions.length?'🏆 六科探险家':'宝物 '+loot.size+' / '+regions.length;
  const box=find('#loot');
  box.replaceChildren();
  regions.forEach((area,i)=>{
    const [icon,title]=treasures[i],done=loot.has(i);
    const open=lit(area)===area.stops.length;
    const slot=element('button','');
    slot.append(element('b',done?icon:open?'🗝️':'🔒'),element('small',done?title:area.name));
    slot.setAttribute('aria-label',area.name+' · '+(done?title:open?'解谜寻宝':'继续探索'));
    slot.onclick=()=>{
      chooseRegion(i);
      find(open?'#vaultQuestion':'#mapQuestion').focus?.();
    };
    box.append(slot);
  });
}
function showVault(i){
  const area=regions[i],vault=find('#vault');
  const home=find('#takeHome');
  home.hidden=true;
  vault.hidden=lit(area)!==area.stops.length;
  if(vault.hidden)return;
  const [icon,title,question,choices,right,hint,why]=treasures[i];
  const clue=find('#clue'),keys=find('#keys'),next=find('#sailNext');
  keys.replaceChildren();
  find('#vaultQuestion').textContent=question;
  clue.textContent='解开谜题，为小屋赢得「'+expeditionGifts[i][2]+'」。';
  next.hidden=true;
  function finish(message){
    keys.replaceChildren();
    find('#mapNext').hidden=true;
    find('#vaultQuestion').textContent=icon+' '+title+' · 已收藏';
    home.hidden=false;
    home.textContent='回小屋看「'+expeditionGifts[i][2]+'」';
    home.onclick=()=>{
      find('#pack').open=true;
      find('#packTitle').focus();
      find('#pet').scrollIntoView({block:'start'});
    };
    clue.textContent=message+'已解锁「'+expeditionGifts[i][2]+'」。'+(loot.size===regions.length?'六科集齐，额外解锁极光天幕！':'')+question+' 答案是「'+choices[right]+'」。'+why;
    const target=regions.map((_,j)=>(i+j+1)%regions.length).find(j=>!loot.has(j));
    next.hidden=false;
    next.textContent=target===undefined?'已集齐！查看探险家徽章':'去 '+regions[target].name+' →';
    next.onclick=()=>{
      if(target===undefined)return find('#growthOpen').click();
      find('#loot').children[target].onclick();
    };
  }
  if(loot.has(i))return finish('');
  choices.forEach((answer,j)=>{
    const btn=element('button',answer);
    btn.onclick=()=>{
      if(loot.has(i))return;
      if(j!==right){clue.textContent=hint;return;}
      loadLoot();
      if(loot.has(i)){showLoot();return finish('');}
      const adopted=Number.isInteger(localData('dbb.egg').rounds);
      loot.set(i,adopted?'pet':'solo');
      let message=adopted?'伙伴成长值 +3！':'寻宝成功！';
      try{localStorage.setItem(lootKey(i),loot.get(i));}
      catch{message+='本次记录仅保留到刷新前。';}
      noteActivity('寻宝',i);
      showLoot();
      if(typeof window!=='undefined')showPet();
      finish(message);
    };
    keys.append(btn);
  });
}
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
  showLoot();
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
    showVault(i);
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
        markRetry(key,true);
        feedback.textContent='再试试。'+hint;
        return;
      }
      finished=true;
      const wasDone=visited.has(key);
      visited.add(key);
      if(typeof window!=='undefined')renderPack(localData('dbb.room'),Number.isInteger(localData('dbb.egg').rounds),find('#pet').dataset.stage!=='0');
      noteActivity('地图',key);
      markRetry(key,false);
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
      const unlock=lit(region)===region.stops.length&&!loot.has(i);
      if(unlock)next.textContent='打开藏宝谜题 ↓';
      next.onclick=()=>{
        if(unlock&&!loot.has(i)){find('#vaultQuestion').focus?.();return;}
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
const requestedStop=typeof location==='undefined'?null:new URLSearchParams(location.search).get('station');
const selectedRegion=regions.findIndex(r=>r.stops.some(stop=>stop[0]===requestedStop));
if(selectedRegion>=0){
  chooseRegion(selectedRegion,regions[selectedRegion].stops.findIndex(stop=>stop[0]===requestedStop));
  atlas.open=true;
}else chooseRegion(Math.max(0,regions.findIndex(r=>lit(r)<r.stops.length)));
if(typeof location!=='undefined' && location.hash==='#atlas') atlas.open=true;

function localData(key){
  try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}
}
function noteActivity(kind,id){
  const now=calendarDay(new Date());
  const days=localData('dbb.week');
  for(const d of Object.keys(days))if(Number(d)<now-13)delete days[d];
  (days[now]??={})[kind+'-'+id]=true;
  try{localStorage.setItem('dbb.week',JSON.stringify(days));}catch{}
  if(typeof window!=='undefined')renderTasks();
}
function markRetry(key,wrong){
  try{
    if(wrong)localStorage.setItem('dbb.retry.'+key,'1');
    else localStorage.removeItem('dbb.retry.'+key);
  }catch{}
}
function weekReport(now,previous){
  const start=now-(new Date(now*86400000).getUTCDay()+6)%7-(previous?7:0);
  const days=localData('dbb.week'),practice=localData('dbb.open.v1.weeks');
  const quests=localData('dbb.daily');
  const source=localData('dbb.textbook');
  const textbook=source.counts||{};
  const attempts=source.weekly?.[start]?.days||{};
  const old=localData('dunbao-learning-1').days||{};
  return Array.from({length:7},(_,i)=>{
    const day=start+i;
    const date=new Date(day*86400000).toISOString().slice(0,10);
    const rows=Object.values(old[date]||{});
    const tasks=Object.keys(days[day]||{}).length;
    const exercises=(attempts[day]||0)+(textbook[day]?.n||0)+(practice[day]?.english||0)+(practice[day]?.math||0)+(quests[day]?.length||0);
    const answers=rows.reduce((sum,row)=>sum+(row.n||0),0);
    const active=tasks+exercises+answers>0||rows.some(row=>row.sec>0);
    return {day,active,tasks,answers:exercises+answers};
  });
}
const modeTitles=['听音选词','英选中','中选英','拼写'];
function practiceFocus(scores){
  let weakest=-1;
  scores.forEach(([right,total],i)=>{
    if(total<5||right===total)return;
    if(weakest<0||right/total<scores[weakest][0]/scores[weakest][1])weakest=i;
  });
  return weakest;
}
function englishWeek(start,previous){
  const data=localData('dbb.textbook'),row=data.weekly?.[start];
  const stats=find('#modeStats'),link=find('#weekPractice');
  stats.replaceChildren();
  find('#weekWords').textContent=row?'教材背词 '+row.words+' 个 · 新掌握生词 '+row.mastered+' 个':'暂未读取到这周的教材记录。';
  const scores=row?.scores||modeTitles.map(()=>[0,0]);
  const focus=practiceFocus(scores);
  scores.forEach(([right,total],i)=>{
    const line=element('div','');
    const bar=element('progress','');
    bar.max=total||1;bar.value=right;
    bar.setAttribute('aria-label',modeTitles[i]+'答对题数');
    line.append(element('span',modeTitles[i]),bar,element('b',total?right+'/'+total+' · '+Math.round(100*right/total)+'%':'暂无答题'));
    stats.append(line);
  });
  const tips=['先听慢速，再用正常速度辨认同一个词。','看到英文先说出中文，再看选项。','遮住选项，先试着说出对应的英文。','先默写，再对照原词检查漏写的字母。'];
  const prefix=previous?'本周建议':'下周建议';
  const sparse=scores.findIndex(([,n])=>n<5);
  const due=Object.values(data.reviews||{}).reduce((sum,r)=>sum+r.due,0);
  find('#weekAdvice').textContent=focus>=0?prefix+'先练「'+modeTitles[focus]+'」。'+tips[focus]:
    !row?.words&&!scores.some(([,n])=>n)?prefix+'先完成一天教材背词，再用当天的词闯关。':
    sparse>=0?prefix+'试试「'+modeTitles[sparse]+'」。每种题型至少答 5 题才参与薄弱项比较。':
    prefix+'保持四种题型轮换，优先复习到期生词。';
  const target=find('#taskBook').value;
  const study=bookLink(Object.hasOwn(guides,target)?target:book);
  const challenge=focus>=0||scores.some(([,n])=>n)||row?.words;
  link.href=due?study.replace('#study','#wrong'):challenge?study.replace('#study','#challenge'):study;
  link.textContent=due?'今天有 '+due+' 个生词到期，去复习 →':challenge?'去单词闯关 →':'去教材背词 →';
}
// 英语打卡按整册、单单元、只练中考词分成多条记录，这里把它们合起来，同一个词只取最好的进度。
function englishDecks(storage){
  let store=storage;
  if(!store){try{store=localStorage;}catch{return [];}}
  if(!store||typeof store.length!=='number')return [];
  const decks=[];
  for(let i=0;i<store.length;i++){
    const key=typeof store.key==='function'?store.key(i):null;
    if(typeof key!=='string'||!key.startsWith('dbb.open.v1.初中'))continue;
    let state;
    try{state=JSON.parse(store.getItem(key)||'{}');}catch{continue;}
    if(!state||typeof state!=='object')continue;
    const suffix=key.slice('dbb.open.v1.初中'.length),picked=/^\.(\d+)$/.exec(suffix);
    decks.push({unit:picked?Number(picked[1]):-1,zk:suffix==='#zk',history:state.history||{}});
  }
  return decks;
}
function wordMerge(decks){
  const all={};
  for(const deck of decks)for(const [word,row] of Object.entries(deck.history)){
    const seen=all[word]??={passes:0,hard:false,due:0};
    seen.passes=Math.max(seen.passes,row.passes||0);
    seen.hard=seen.hard||!!row.hard;
    if(row.hard)seen.due=seen.due?Math.min(seen.due,row.due):row.due;
  }
  return all;
}
function unitProgress(decks,now,units){
  return decks.filter(deck=>deck.unit>=0&&units[deck.unit]).map(deck=>{
    const rows=Object.values(deck.history),unit=units[deck.unit];
    return {label:unit[2]+' '+unit[0].replace(/^Unit /,'U'),total:unit[1],learned:rows.length,
      mastered:rows.filter(row=>row.passes>=5&&!row.hard).length,
      due:rows.filter(row=>row.hard&&row.due<=now).length};
  });
}
// 家长周报：只用本机已有记录拼一段能直接发出去的文字，不新增打卡和积分。
function parentWeek(){
  const now=calendarDay(new Date()),week=weekReport(now,false),before=weekReport(now,true);
  const start=week[0].day,end=Math.min(now,week[6].day);
  const history=localData('dbb.daily'),rows=subjectReport(history,start,end),older=subjectReport(history,start-7,end-7);
  const days=week.filter(w=>w.active).length,tasks=week.reduce((n,w)=>n+w.tasks,0);
  const answers=week.reduce((n,w)=>n+w.answers,0),shift=answers-before.reduce((n,w)=>n+w.answers,0);
  const total=rows.reduce((n,r)=>n+r.total,0),right=rows.reduce((n,r)=>n+r.right,0);
  const totalOld=older.reduce((n,r)=>n+r.total,0),rightOld=older.reduce((n,r)=>n+r.right,0);
  const decks=englishDecks(),merged=wordMerge(decks);
  const words=Object.entries(merged);
  const mastered=words.filter(([,h])=>h.passes>=5&&!h.hard).length;
  const due=words.filter(([,h])=>h.hard&&h.due<=now).length;
  const units=typeof juniorUnits!=='undefined'?juniorUnits:[];
  const perUnit=unitProgress(decks,now,units);
  const zkDeck=decks.find(deck=>deck.zk);
  const book=localData('dbb.textbook').weekly?.[start]||{};
  const lines=[dateText(start)+' 至 '+dateText(week[6].day)+' 学习周报'];
  lines.push('每日足迹：'+week.map((w,i)=>'周'+'一二三四五六日'[i]+(w.active?'✓':w.day>now?'·':'—')).join(' '));
  lines.push(days?'本周学习 '+days+' 天，探索 '+tasks+' 次，练习与背词作答 '+answers+' 次。':'本周还没有练习记录。');
  if(shift)lines.push('作答次数比上周'+(shift>0?'多':'少')+' '+Math.abs(shift)+' 次。');
  if(total){
    const rate=Math.round(100*right/total),oldRate=Math.round(100*rightOld/totalOld);
    lines.push('三科首次作答 '+right+' / '+total+' 题 · '+rate+'%'+(totalOld>=10?'（上周同期 '+oldRate+'%，'+(rate===oldRate?'持平':(rate>oldRate?'上升 ':'下降 ')+Math.abs(rate-oldRate)+' 个百分点）'):'')+'。');
    lines.push(rows.filter(r=>r.total).map(r=>r.name+' '+subjectLabel(r)).join('；')+'。');
  }
  lines.push('人教版六册单词：已学 '+words.length+' 个，通过五次复习 '+mastered+' 个'+(due?'，'+due+' 个已到期待复习':'')+'。');
  if(perUnit.length){
    const busy=perUnit.slice().sort((a,b)=>b.learned-a.learned||b.due-a.due).slice(0,3);
    lines.push('单元进度：'+busy.map(r=>r.label+' '+r.learned+'/'+r.total+(r.mastered?' · 掌握 '+r.mastered:'')+(r.due?' · '+r.due+' 词到期':'')).join('；')+'。');
    const hot=perUnit.slice().sort((a,b)=>b.due-a.due)[0];
    if(hot&&hot.due)lines.push('到期最多的是 '+hot.label+'（'+hot.due+' 词），先把它过一遍。');
  }
  if(zkDeck){
    const zkRows=Object.values(zkDeck.history);
    const zkDone=zkRows.filter(h=>h.passes>=5&&!h.hard).length;
    const zkAll=typeof wordMeta==='object'&&wordMeta?Object.keys(wordMeta).filter(w=>wordMeta[w][2]===1).length:560;
    if(zkRows.length)lines.push('中考高频词：已练 '+zkRows.length+' 个'+(zkAll?'（全册共 '+zkAll+' 个）':'')+'，掌握 '+zkDone+' 个。');
  }
  if(book.words)lines.push('教材配套背词 '+book.words+' 个，本周新掌握 '+book.mastered+' 个。');
  const weak=rows.filter(r=>r.total>=5&&r.right<r.total&&r.errors.length).sort((a,b)=>a.right/a.total-b.right/b.total)[0];
  if(weak)lines.push('薄弱项：'+weak.name+'，'+skillNote(weak));
  lines.push(days?'下周计划：每天 15 词加三科各 3 题，到期生词先复习，错题隔天重做一次。':'下周计划：每天 10 分钟，先从一个感兴趣的问题开始。');
  return lines;
}
// 学习记录备份：把本机 dbb.* 记录导出成 JSON，换设备时导入恢复；不经过任何服务器，也不含账号信息。
function backupData(storage=localStorage){
  const records={};
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i);
    if(typeof key==='string'&&key.startsWith('dbb.'))records[key]=storage.getItem(key);
  }
  return {v:1,at:calendarDay(new Date()),records};
}
function restoreData(text,storage=localStorage){
  let parsed;
  try{parsed=JSON.parse(text);}catch{return {ok:false,reason:'这不是有效的备份文件。',count:0};}
  const records=parsed&&parsed.v===1?parsed.records:null;
  if(!records||typeof records!=='object')return {ok:false,reason:'备份文件格式不对，请选择这个网站导出的文件。',count:0};
  let count=0;
  for(const [key,value] of Object.entries(records)){
    if(!key.startsWith('dbb.')||typeof value!=='string')continue;
    try{storage.setItem(key,value);count++;}
    catch{return {ok:false,reason:'浏览器拒绝了写入，可能是隐私模式或空间不足。',count};}
  }
  return {ok:true,reason:'',count};
}
let viewingLastWeek=false;
function renderGrowth(previous=false){
  viewingLastWeek=previous;
  const now=calendarDay(new Date());
  const week=weekReport(now,previous);
  englishWeek(week[0].day,previous);
  const report=parentWeek();
  const sheet=find('#parentText');
  sheet.textContent=report.join('\n');
  find('#copyState').textContent='';
  find('#copyParent').onclick=()=>{
    const note=find('#copyState'),done=text=>{note.textContent=text;};
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(sheet.textContent).then(
      ()=>done('已复制，可直接发给家长或老师。'),
      ()=>done('复制未成功，请长按周报文字后手动复制。'));
    else done('当前浏览器不支持一键复制，请长按周报文字后手动复制。');
  };
  find('#printParent').onclick=()=>window.print();
  const saveBackup=find('#backupSave'),loadBackup=find('#backupLoad'),pickFile=find('#backupFile');
  if(saveBackup)saveBackup.onclick=()=>{
    const blob=new Blob([JSON.stringify(backupData())],{type:'application/json'}),url=URL.createObjectURL(blob),link=element('a');
    link.href=url;
    link.download='墩宝宝学习记录-'+calendarDay(new Date())+'.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    find('#backupState').textContent='已导出备份，换设备时用「导入记录」恢复。';
  };
  if(loadBackup&&pickFile){
    loadBackup.onclick=()=>pickFile.click();
    pickFile.onchange=()=>{
      const picked=pickFile.files&&pickFile.files[0];
      if(!picked)return;
      const reader=new FileReader();
      reader.onload=()=>{
        const result=restoreData(String(reader.result));
        find('#backupState').textContent=result.ok?'已恢复 '+result.count+' 项记录，刷新页面后生效。':result.reason;
      };
      reader.readAsText(picked);
    };
  }
  const overview=find('#weeklySubjects');
  overview.replaceChildren();
  for(const r of subjectReport(localData('dbb.daily'),week[0].day,Math.min(now,week[6].day))){
    overview.append(element('p',r.name+' · '+(r.total?subjectLabel(r):'暂无作答')+(r.errors.length>=2&&r.total>=5?'。'+skillNote(r):'')));
  }
  find('#weekTitle').textContent=(previous?'上周':'本周')+' · '+dateText(week[0].day)+' – '+dateText(week[6].day);
  const toggle=find('#weekSwitch');
  toggle.textContent=previous?'回本周':'看上周';
  toggle.onclick=()=>renderGrowth(!previous);
  const strip=find('#weekDays');
  strip.replaceChildren();
  week.forEach(({day,active},i)=>{
    const item=element('span','周'+'一二三四五六日'[i]);
    item.append(element('b',active?'✓':day>now?'·':'—'));
    item.setAttribute('data-active',String(active));
    strip.append(item);
  });
  const days=week.filter(w=>w.active).length;
  find('#summaryText').textContent=days?'学习 '+days+' 天，完成 '+week.reduce((n,w)=>n+w.tasks,0)+' 次探索，练习作答 '+week.reduce((n,w)=>n+w.answers,0)+' 次。':previous?'上周没有可用的练习记录。':'本周还没有记录，从一个感兴趣的问题开始吧。';
  const subjects=find('#subjectsDone'),wall=find('#trophies');
  subjects.replaceChildren();
  wall.replaceChildren();
  for(const area of regions){
    const count=lit(area);
    subjects.append(element('span',area.icon+' '+area.name+' '+count+'/'+area.stops.length));
    if(count===area.stops.length)wall.append(element('span',area.icon+' '+area.badge));
  }
  for(const key of solved)wall.append(element('span',rewards[key][0]+' '+rewards[key][1]));
  campGroups.forEach((name,i)=>{
    if(campEarned(i))wall.append(element('span','🏅 '+name));
  });
  const history=localData('dbb.daily');
  let run=0,last=-2,best=0;
  for(const date of Object.keys(history).map(Number).sort((a,b)=>a-b)){
    if(history[date].length!==9)continue;
    run=date===last+1?run+1:1;
    best=Math.max(best,run);
    last=date;
  }
  for(const n of [1,3,7,21])if(best>=n)wall.append(element('span','★ 连闯 '+n+' 天'));
  if(loot.size===regions.length)wall.append(element('span','🏆 六科探险家'));
  const badges=Array.from(wall.children,item=>item.textContent);
  find('#makeWeekly').onclick=()=>weeklyPoster(week,badges);
  find('#badgeTotal').textContent='徽章收藏 · '+wall.children.length+' / '+(regions.length+Object.keys(rewards).length+campGroups.length+5);
  if(!wall.children.length)wall.append(element('small','答对一题生活挑战，点亮第一枚徽章。'));
  const links=find('#suggestions');
  links.replaceChildren();
  const retry=stations.filter(([key])=>localData('dbb.retry.'+key)===1);
  const items=retry.length?retry.slice(0,3):stations.filter(([key])=>!visited.has(key)).slice(0,2);
  for(const stop of items){
    const go=element('button',(retry.length?'重试':'探索')+' · '+stop[1]);
    go.onclick=()=>{
      find('#growth').close();
      atlas.open=true;
      const i=regions.findIndex(r=>r.stops.includes(stop));
      chooseRegion(i,regions[i].stops.indexOf(stop));
      find('#mapQuestion').focus();
    };
    links.append(go);
  }
  if(!items.length)links.append(element('span','地图已经全部点亮，试试今天的科学趣题吧。'));
  const words=Object.entries(localData('dbb.open.v1.初中').history||{});
  const mastered=words.filter(([,h])=>h.passes>=5&&!h.hard);
  const due=words.filter(([,h])=>h.hard&&h.due<=now);
  find('#englishData').textContent='初中英语（人教版七上七下词表）· 已学 '+words.length+'，通过五次复习 '+mastered.length+'，到期生词 '+due.length+'。'+(mastered.length?'已掌握 '+mastered.map(([w])=>w).join('、'):'');
  if(due.length){
    const link=element('a','复习示例词 →');
    link.href=location.protocol==='file:'?'practice.html#english':'/open/practice.html#english';
    links.append(link);
  }
}
function drawPoster(index){
  const canvas=find('#poster');
  const c=canvas.getContext('2d');
  c.fillStyle='#f4f8eb';
  c.fillRect(0,0,1080,1440);
  c.fillStyle='#124c40';
  c.fillRect(0,0,1080,508);
  c.textAlign='center';
  function line(text,y,size,color,weight=600){
    c.fillStyle=color;
    c.font=weight+' '+size+'px "Microsoft YaHei", "PingFang SC", sans-serif';
    c.fillText(text,540,y,972);
  }
  const card=scienceLinks[index];
  if(card){
    const [title,options]=dailyScience[index];
    line('墩宝宝学习屋   /   每日科学趣题',102,44,'#bbebbc');
    const cut=title.indexOf('，')+1;
    const split=cut|| (title.length>14 ? Math.ceil(title.length/2) : 0);
    const parts=split?[title.slice(0,split),title.slice(split)]:[title];
    parts.forEach((part,i)=>line(part,parts.length===1?303:238+i*101,74,'#fff'));
    line('先选一个答案，再扫码验证',442,42,'#ffdf95');
    options.forEach((opt,i)=>{
      c.fillStyle='#d9ecdf';
      c.fillRect(84+i*470,566,442,112);
      c.fillStyle='#154e40';
      c.font='bold 46px "Microsoft YaHei", "PingFang SC", sans-serif';
      c.fillText((i?'B  ':'A  ')+opt,305+i*470,640,410);
    });
  }else{
  line('墩宝宝学习屋',113,54,'#bbebbc');
  line('冰山为什么只露一角？',274,84,'#fff');
  line('先猜一猜，再动手验证。',376,52,'#ffdf95');
  line('初中七至九年级  ·  免费使用  ·  无需注册',598,42,'#124c40');
  line('六学科探索地图   /   每日科学趣题   /   英语打卡',677,36,'#326855',500);
  }
  const pixels=card?card.rows:homepageQR;
  const scale=Math.floor(444/pixels.length);
  const side=scale*pixels.length, left=Math.floor((1080-side)/2);
  c.fillStyle='white';
  c.fillRect(left,742,side,side);
  c.fillStyle='#102d29';
  pixels.forEach((row,y)=>[...row].forEach((cell,x)=>{
    if(cell==='1')c.fillRect(left+scale*x,742+scale*y,scale,scale);
  }));
  line(card?'扫码打开这道题':'扫码开始探索',1270,50,'#124c40');
  line('dunbaobao.com',1356,46,'#326855');
}
function openShare(index){
  const card=scienceLinks[index];
  const url=card?card.url:'https://dunbaobao.com/';
  const title=card?dailyScience[index][0]:'墩宝宝学习屋';
  find('#publicURL').value=url;
  find('#shareTitle').textContent=card?'分享这道科学趣题':'分享墩宝宝学习屋';
  find('#shareIntro').textContent=card?'扫码直达这道题，答案和学习进度不会分享。':'扫码免费打开，无需注册，不含学习记录。';
  find('#poster').setAttribute('aria-label',title+' · 扫码打开');
  const notice=find('#shareNote');
  notice.textContent='也可以复制网址，粘贴到微信。';
  drawPoster(index);
  find('#share').showModal();
  find('#copyURL').onclick=async()=>{
    try{await navigator.clipboard.writeText(url);notice.textContent='链接已复制，可以粘贴到微信。';}
    catch{find('#publicURL').select();notice.textContent='请长按或按 Ctrl+C 复制选中的网址。';}
  };
  find('#savePoster').onclick=()=>{
    const a=element('a','');
    a.href=find('#poster').toDataURL('image/png');
    a.download=card?'科学趣题-'+card.id+'.png':'墩宝宝学习屋.png';
    a.click();
  };
  const system=find('#systemShare');
  system.hidden=!navigator.share;
  system.onclick=async()=>{
    try{await navigator.share({title,text:card?title+' 你猜会怎样？':'免费的初中互动学习工具，一起试试每日科学趣题。',url});}
    catch(e){if(e.name!=='AbortError')notice.textContent='请改用复制链接或保存海报。';}
  };
}
find('#growthOpen').onclick=()=>{renderGrowth();find('#growth').showModal();};
find('#weekPeek').onclick=()=>find('#growthOpen').click();
find('#mapJump').onclick=()=>{atlas.open=true;};
find('#campJump').onclick=()=>{find('#camp').open=true;};
find('#jumpGuide').onclick=()=>{
  if(level.value==='高中'){level.value='初中';level.onchange();}
};
find('#closeGrowth').onclick=()=>find('#growth').close();
find('#shareOpen').onclick=()=>openShare();
find('#closeShare').onclick=()=>find('#share').close();
if(typeof location!=='undefined'){
  if(location.hash==='#share')openShare();
  if(location.hash==='#sync')queueMicrotask(()=>find('#saveProgressLink').click());
  if(location.hash==='#growth')queueMicrotask(()=>find('#growthOpen').click());
}

const lookup=find('#lookupText');
lookup.oninput=()=>{
  const query=lookup.value.trim().toLowerCase();
  const panel=find('#matches');
  panel.replaceChildren();
  panel.hidden=!query;
  if(!query)return;
  const hits=lessons.filter(item=>[item.subject,item.title,item.question,item.answer,...item.choices].join(' ').toLowerCase().includes(query));
  panel.append(element('small',hits.length?'找到 '+hits.length+' 个知识点':'没有找到，试试更短的词，或浏览全部知识点。'));
  for(const item of hits){
    const link=element('a',item.subject+' · '+item.title);
    link.href='https://dunbaobao.com/open/learn/'+item.id;
    panel.append(link);
  }
};

const campGroups=['现象观察员','力学实验员','生活研究员'];
const campDone=new Set();
const campText=(id,value)=>{find('#camp'+id).textContent=value;};
const campEarned=group=>campLabs.slice(group*7,group*7+7).every((_,i)=>campDone.has(group*7+i));
function campRead(){
  for(let i=0;i<campLabs.length;i++){
    try{if(localStorage.getItem('dbb.camp.v1.'+i)==='done')campDone.add(i);}
    catch{campText('Storage','浏览器限制存储，关闭或刷新页面后进度可能丢失。');}
  }
}
function campChart(lab,value){
  const canvas=find('#campPlot');
  if(!canvas.getContext)return;
  const c=canvas.getContext('2d');
  const [,,label,,min,max,step,,,model,target]=lab;
  const xs=Array.from({length:(max-min)/step+1},(_,i)=>min+i*step);
  const peak=Math.max(...xs.map(model));
  const x=v=>48+(v-min)/(max-min)*580,y=v=>268-222*v/peak;
  function line(points,color,width=4){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();
    points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();
  }
  c.clearRect(0,0,680,340);
  line([[48,28],[48,268],[630,268]],'#9eccc0',3);
  c.setLineDash([10,10]);
  line([[48,y(target)],[634,y(target)]],'#af5816');
  c.setLineDash([]);
  line(xs.map(v=>[x(v),y(model(v))]),'#197560',5);
  c.fillStyle='#143e38';c.font='24px sans-serif';c.textAlign='center';
  for(const n of [min,max])c.fillText(n,x(n),308);
  c.fillText(label,338,310);
  c.beginPath();c.arc(x(value),y(model(value)),12,0,Math.PI*2);
  c.fillStyle='#e65a16';c.fill();c.strokeStyle='white';c.lineWidth=3;c.stroke();
}
function campCertificate(){
  const paper=find('#campPaper');
  if(campDone.size!==21||!paper.getContext)return;
  const c=paper.getContext('2d');
  c.fillStyle='#fff8e6';c.fillRect(0,0,1440,1040);
  c.strokeStyle='#185648';c.lineWidth=9;c.strokeRect(34,34,1372,972);
  c.strokeStyle='#be8832';c.lineWidth=3;c.strokeRect(54,54,1332,932);
  c.textAlign='center';
  function line(s,y,size,color='#144c40'){
    c.fillStyle=color;c.font='bold '+size+'px "Microsoft YaHei", sans-serif';
    c.fillText(s,720,y,1260);
  }
  line('墩宝宝学习屋    ✳    科学实验挑战营',164,44);
  line('探索纪念证书',324,102);
  line(find('#campNickname').value.trim()||'小小科学探索者',475,64,'#94601c');
  line('完成全部 21 项虚拟实验',590,52);
  line(campGroups.join('   ·   '),710,42);
  line('愿你继续大胆猜想，动手验证，寻找自己的答案。',840,36);
  line('dunbaobao.com   ·   自主学习纪念',945,30,'#94601c');
}
function campBoard(index){
  const menu=find('#campDays');
  menu.replaceChildren();
  campText('Count',campDone.size+' / 21');
  campGroups.forEach((name,g)=>{
    const row=element('div','');
    const week=element('small','第 '+(g+1)+' 周 · '+name+(campEarned(g)?' ✓ 已点亮':''));
    row.append(week);
    for(let j=0;j<7;j++){
      const n=g*7+j;
      const btn=element('button',String(n+1)+(campDone.has(n)?'✓':''));
      btn.setAttribute('aria-pressed',String(index===n));
      btn.setAttribute('aria-label','第 '+(n+1)+' 天 '+campLabs[n][0]+(campDone.has(n)?' 已完成':''));
      btn.title=campLabs[n][0];
      btn.onclick=()=>selectCamp(n,true);
      row.append(btn);
    }
    menu.append(row);
  });
  find('#certificate').hidden=campDone.size!==21;
  if(campDone.size===21)campCertificate();
}
let activeExperiment;
function selectCamp(index,focus=false){
  activeExperiment=index;
  const lab=campLabs[index];
  const [name,story,label,unit,min,max,step,metric,suffix,model,target,reasons,right,principle]=lab;
  const slider=find('#campInput'),predict=find('#campPredict'),choices=find('#campReasons');
  campBoard(index);
  campText('Theme','第 '+(index+1)+' 天 · '+(campDone.has(index)?'已完成，可重做':'先预测，再验证'));
  campText('Name',name);
  campText('Story',story);
  find('#campRun').hidden=true;
  find('#campExplain').hidden=true;
  find('#campFinish').hidden=true;
  campText('Message','');
  slider.min=min;slider.max=max;slider.step=step;slider.value=min;
  const mid=min+Math.max(1,Math.floor((max-min)/step/2))*step;
  const compare=model(mid)-model(min);
  predict.replaceChildren();
  predict.append(element('p','把'+label+'从 '+min+' 调到 '+mid+' '+unit+'，'+metric+'会怎样？'));
  let forecast=null,finished=false;
  function read(){
    const v=Number(slider.value),result=model(v);
    campText('Label',label+'　'+v+' '+unit);
    campText('Value',metric+'　'+Number(result.toFixed(2))+' '+suffix);
    campScene(index,v,lab);
    campChart(lab,v);
    const hit=Math.abs(result-target)<1e-7;
    const prediction=(forecast===Math.sign(compare)?'猜对了！':'和预测不同。')+min+' → '+mid+' '+unit+'，读数从 '+Number(model(min).toFixed(2))+' 变为 '+Number(model(mid).toFixed(2))+' '+suffix+'。';
    campText('Tip',prediction+(hit?'达到目标！':result<target?'当前低于目标。':'当前高于目标。'));
    find('#campExplain').hidden=!hit||finished;
  }
  for(const [i,answer] of ['减小','不变','增大'].entries()){
    const button=element('button',answer);
    button.onclick=()=>{
      if(forecast!==null)return;
      forecast=i-1;
      button.setAttribute('aria-pressed','true');
      for(const b of predict.children)if(b!==predict.children[0])b.disabled=true;
      find('#campRun').hidden=false;
      campText('Aim','拖动滑杆，让橙点到达虚线，'+metric+'达到 '+target+' '+suffix+'。');
      read();
    };
    predict.append(button);
  }
  slider.oninput=()=>{
    if(!finished)campText('Message','');
    read();
  };
  choices.replaceChildren();
  reasons.forEach((reason,i)=>{
    const btn=element('button',reason);
    btn.onclick=()=>{
      if(finished||find('#campExplain').hidden)return;
      if(i!==right){
        campText('Message','试试对比曲线两端的读数，再选一次。');
        return;
      }
      finished=true;
      campText('Theme','第 '+(index+1)+' 天 · 已完成，可重做');
      const group=Math.floor(index/7),earned=campEarned(group);
      campDone.add(index);
      if(typeof window!=='undefined')showPet();
      try{localStorage.setItem('dbb.camp.v1.'+index,'done');}
      catch{campText('Storage','无法保存进度，本次完成标记仅在页面打开时有效。');}
      noteActivity('实验营',index);
      if(typeof window!=='undefined')renderTasks();
      campBoard(index);
      campText('Message','解释正确！'+principle+(!earned&&campEarned(group)?'　获得「'+campGroups[group]+'」徽章。':''));
      find('#campExplain').hidden=true;
      find('#campFinish').hidden=false;
      const next=Array.from({length:21},(_,k)=>(index+k+1)%21).find(k=>!campDone.has(k));
      campText('Next',next===undefined?'领取纪念证书':'下一项 · '+campLabs[next][0]);
      find('#campNext').onclick=()=>next===undefined?find('#certificate').scrollIntoView({block:'center'}):selectCamp(next,true);
    };
    choices.append(btn);
  });
  find('#campAgain').onclick=()=>selectCamp(index,true);
  if(focus)find('#campName').focus?.();
}
campRead();
selectCamp(Math.max(0,campLabs.findIndex((_,i)=>!campDone.has(i))));
find('#campNickname').oninput=campCertificate;
find('#campSave').onclick=()=>{
  if(campDone.size!==21)return;
  const a=element('a','');
  a.download='墩宝宝科学实验纪念证书.png';
  a.href=find('#campPaper').toDataURL('image/png');
  a.click();
};
if(typeof window!=='undefined'){
  const openCamp=()=>{if(location.hash==='#camp')find('#camp').open=true;};
  openCamp();
  window.addEventListener('hashchange',openCamp);
}

// Simplified visual models. The adjacent graph shows numerical values.
function campScene(i,v,lab){
  const canvas=find('#campScene');
  if(!canvas.getContext)return;
  const c=canvas.getContext('2d'),y=lab[9](v),t=(v-lab[4])/(lab[5]-lab[4]);
  const green='#164f46',gold='#ed9b3a',blue='#3185aa',aqua='#c1e6ed';
  function line(points,color=green,size=6){
    c.strokeStyle=color;c.lineWidth=size;c.beginPath();
    points.forEach(([a,b],j)=>j?c.lineTo(a,b):c.moveTo(a,b));c.stroke();
  }
  function rect(x,y,w,h,col=green){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  function words(s,x,y){c.textAlign='center';c.font='bold 28px sans-serif';c.fillStyle=green;c.fillText(s,x,y,320);}
  function tank(x,w,depth,col){
    rect(x,222-depth,w,depth,col);
    line([[x,25],[x,222],[x+w,222],[x+w,25]]);
  }
  c.clearRect(0,0,800,250);
  switch(i){
    case 0:
      rect(0,95,800,155,aqua);
      line([[250,10],[390,95],[390+v*9,95+v*6]],'#83a6a2',7);
      line([[250,10],[390,95],[390+v*9,95+y*6]],gold,13);
      words('橙色为看到的位置',590,55);break;
    case 1:
      rect(350,157,100,38,green);
      disk(400,104,74,'#d3dcd5');disk(400,104,68,'#fff6dd');
      if(v)disk(400,104,20+7*v,'rgba(255,180,0,'+(0.25+0.75*t)+')');
      line([[365,155],[380,92],[420,92],[435,155]],green,5);break;
    case 2:
      tank(205,390,154,aqua);
      c.beginPath();c.ellipse(400,v<1050?179:v===1050?139:108-0.12*(v-1050),34,41,0,0,2*Math.PI);
      c.fillStyle='#bd7841';c.fill();words(v<1050?'下沉':v===1050?'悬浮':'漂浮',400,43);break;
    case 3:
      for(let j=0;j<4;j++)rect(60,48+j*42,35+120*t,6,blue);
      c.beginPath();c.moveTo(235,170);c.quadraticCurveTo(265,77,585,177);c.closePath();c.fillStyle=green;c.fill();
      line([[410,120],[410,115-0.98*y]],gold,10);
      line([[397,128-0.98*y],[410,115-0.98*y],[423,128-0.98*y]],gold,6);
      words('升力',645,78);break;
    case 4:
      rect(115,88,570,74,green);
      for(let j=0;j<v;j++)line([[165+470*j/v,75],[177+470*j/v,174]],gold,v>60?3:5);
      words(v+' 匝',400,225);break;
    case 5:{
      const r=v*Math.PI/180;
      line([[400-120*Math.cos(r),173+120*Math.sin(r)],[400+120*Math.cos(r),173-120*Math.sin(r)]],blue,12);
      line([[210,72],[400,173]],gold);
      const a=Math.atan2(101,190)+2*r;
      line([[400,173],[400+160*Math.cos(a),173-160*Math.sin(a)]],green);break;
    }
    case 6:
      rect(80,90,30,105);rect(174+500*t,24,32,196,blue);
      line([[110,105],[167+500*t,105],[110,164]],gold);
      words('往返 '+(2*v)+' 米',400,233);break;
    case 7:{
      const d=60*Math.sqrt(v*v-1);
      line([[65,193],[65+d,133],[65+d,193],[65,193]]);
      rect(44+d,92,42,42,gold);words('高度不变',405,55);break;
    }
    case 8:{
      const angle=(y-24)/140;
      c.save();c.translate(400,129);c.rotate(angle);
      rect(-330,-6,660,12);rect(-145,-68,50,62,blue);rect(40*v-22,-48,44,42,gold);
      c.restore();line([[365,218],[400,136],[435,218]]);break;
    }
    case 9:
      rect(0,30,800,220,aqua);disk(400,52+160*t,20,green);words('水面',145,68);break;
    case 10:
      rect(0,172,800,78,aqua);rect(355-180*t,150,90+360*t,22,blue);
      rect(368,67,64,83,green);words('压力不变',591,80);break;
    case 11:
      rect(0,180,800,8);rect(130,87,161,76,gold);disk(165,162,18,green);disk(255,162,18,green);
      rect(307,117,395*t,9,blue);words('速度 '+v+' 米/秒',480,68);break;
    case 12:
      for(const [n,r,x] of [[24,90,340],[8,30,470]]){
        disk(x,120,r,n===8?gold:blue);disk(x,120,9,'white');
        for(let j=0;j<n;j++)disk(x+r*Math.cos(j*2*Math.PI/n),120+r*Math.sin(j*2*Math.PI/n),6,green);
      }
      words(v+' 圈',135,135);words(y+' 圈',645,135);break;
    case 13:{
      const w=68+v*5;tank(400-w/2,w,7*y,aqua);break;
    }
    case 14:tank(240,320,0.6*(100+v),'rgba(226,147,33,'+(y/12)+')');words('糖 12 克',400,204);break;
    case 15:tank(240,320,145,aqua);rect(245,218-3*y,310,3*y,gold);words('杯底 '+y+' 克',400,48);break;
    case 16:
      for(let n=0;n<v;n++){
        const x=135+106*(n%6),h=n<6?62:161;
        disk(x,h,24,blue);disk(x-22,h+20,13,gold);disk(x+22,h+20,13,gold);
      }
      words('蓝为氧，橙为氢',400,237);break;
    case 17:tank(250,300,1.8*y,aqua);words(y+' 升',400,199);break;
    case 18:
      disk(400,120,110,green);disk(400,120,102,'#daf4db');disk(400,120,2*v,blue);disk(400,120,v/2,green);break;
    case 19:
      rect(50,215,702,6);rect(330,124,8,91);
      rect(338,211,90*y,8,blue);
      line([[334-85*Math.cos(v*Math.PI/180),125-85*Math.sin(v*Math.PI/180)],[334+90*y,215]],gold);
      disk(334-85*Math.cos(v*Math.PI/180),125-85*Math.sin(v*Math.PI/180),17,gold);break;
    case 20:
      for(let j=0;j<12-v;j++)for(let n=0;n<v;n++)rect(400-9*v+18*n,127-9*(12-v)+18*j,16,16,green);
      words(v+' × '+(12-v),615,134);break;
  }
}

const petSteps=['宠物蛋','幼年','成长','成年','特殊'];
const petLevels=[0,9,18,36,90];
function petProgress(egg,rounds,labs,words,bonus=0){
  const points=Math.max(0,rounds-egg.rounds)*9+Math.max(0,labs-egg.labs)*3+words+bonus;
  const stage=egg.hatched?Math.max(1,petLevels.filter(n=>points>=n).length-1):0;
  return {points,stage,goal:petLevels[stage+1]??petLevels[stage]};
}
const petTypes={
  bird:['芽芽','薄荷斑点蛋','朝阳金羽'],dino:['团团','青苔恐龙蛋','森林守卫'],dragon:['星星','紫晶龙蛋','冰晶飞龙'],
  cat:['橘子','蜜糖猫咪蛋','月牙星猫'],redpanda:['栗子','红栗斑点蛋','红枫精灵']
};
const furniture=[['plant','小盆栽',3],['books','小书架',9],['lamp','星星灯',18]];
function saveRoom(change){
  try{
    localStorage.setItem('dbb.room',JSON.stringify({...localData('dbb.room'),...change}));
    showPet();
    return true;
  }catch{
    find('#petNote').textContent='小屋未保存，请允许本站存储后重试。';
    return false;
  }
}
function drawRoom(adopted,points){
  const room=localData('dbb.room');
  const type=Object.hasOwn(petTypes,room.type)?room.type:'bird';
  const paint=['mint','sky','peach'].includes(room.paint)?room.paint:'mint';
  const name=room.nickname||petTypes[type][0];
  find('#species').value=type;
  find('#paint').value=paint;
  find('#pet').setAttribute('data-type',type);
  find('#pet').setAttribute('data-paint',paint);
  find('#decorate').hidden=!adopted;
  find('#nickname').placeholder='默认叫'+petTypes[type][0];
  if(document.activeElement!==find('#nickname'))find('#nickname').value=room.nickname||'';
  const box=find('#furniture');
  box.replaceChildren();
  for(const [id,title,cost] of furniture){
    const open=points>=cost,visible=open&&room[id]!==false;
    find('#'+id).setAttribute('display',visible?'inline':'none');
    const btn=element('button',title+(open?(visible?' ✓':''):' · '+cost+' 点'));
    btn.disabled=!open;
    btn.setAttribute('aria-pressed',String(visible));
    btn.onclick=()=>{if(saveRoom({[id]:!visible}))box.children[furniture.findIndex(item=>item[0]===id)].focus();};
    box.append(btn);
  }
  renderPack(room,adopted,find('#pet').dataset.stage!=='0');
  return [name,...petTypes[type].slice(1)];
}
let petTimer,blinkTimer,petVisible=false;
function petMood(mode,message){
  const pet=find('#pet'), awake=pet.dataset.stage!=='0';
  clearTimeout(petTimer);
  pet.dataset.mood=mode;
  find('#petMood').textContent=message;
  find('#nap').textContent=mode==='nap'?'叫醒它':'打个盹';
  find('#petTouch').setAttribute('aria-label',mode==='nap'?'叫醒伙伴':awake?'摸摸伙伴':'轻敲宠物蛋');
  if(mode!=='nap'&&mode!=='idle')petTimer=setTimeout(()=>petMood('idle',awake?'点点小屋，摸摸伙伴':'点点蛋壳，和它打招呼'),2500);
}
function updateMood(points,stage,adopted){
  const pet=find('#pet');
  find('#nap').hidden=!stage;
  if(!pet.dataset.mood)petMood('idle',stage?'点点小屋，摸摸伙伴':'点点蛋壳，和它打招呼');
  if(!adopted)return;
  const previous=localData('dbb.petSeen').points;
  if(previous===points)return;
  if(Number.isInteger(previous)&&points>previous&&(!petVisible||document.hidden))return;
  try{localStorage.setItem('dbb.petSeen',JSON.stringify({points}));}catch{}
  if(Number.isInteger(previous)&&points>previous){
    petMood('cheer','一起进步啦！成长值 +'+(points-previous));
  }
}
const starMilestones=[[1,'屋顶金星','roofStars'],[3,'双侧星','starPair'],[7,'节日彩灯','starLights']];
function starProgress(history,day,complete){
  const earned=complete&&history[day]!==true;
  const count=Object.values(history).filter(value=>value===true).length+Number(earned);
  const next=starMilestones.find(([goal])=>count<goal);
  return {count,earned,points:count*3,next};
}
let starTimer;
function renderStars(day,completed){
  const history=localData('dbb.stars');
  let state=starProgress(history,day,completed===4);
  let failed=false;
  if(state.earned){
    try{
      localStorage.setItem('dbb.stars',JSON.stringify({...history,[day]:true}));
    }catch{
      failed=true;
      state=starProgress(history,day,false);
    }
  }
  const {count,earned,next}=state;
  const collected=earned||history[day]===true;
  for(const [goal,,id] of starMilestones)find('#'+id).setAttribute('display',count>=goal?'inline':'none');
  find('#starTrack').dataset.collected=String(collected);
  find('#starTitle').textContent='★ '+count+' 颗学习星';
  find('#starGoal').textContent=next?'再集 '+(next[0]-count)+' 颗解锁'+next[1]:'屋顶装饰已集齐';
  find('#taskHint').textContent=failed?'奖励未保存，请允许本站存储后刷新。':collected?
    '今日奖励已到账 · 学习星 +1，成长值 +3':'完成三项学习和课后陪伴可获得学习星。';
  if(!earned)return;
  const prize=starMilestones.find(([goal])=>goal===count);
  const toast=find('#starToast');
  toast.hidden=false;
  toast.textContent='★ 今日学习与陪伴已完成！成长值 +3'+(prize?' · 解锁'+prize[1]:' · 收获第 '+count+' 颗星');
  clearTimeout(starTimer);
  starTimer=setTimeout(()=>{toast.hidden=true;},4200);
  paintPet();
}
function showPet(){
  paintPet();
  renderTasks();
}
function paintPet(){
  campRead();
  const egg=localData('dbb.egg');
  const rounds=Object.values(localData('dbb.daily')).filter(a=>a.length===9).length;
  const words=Object.values(localData('dbb.pet.words')).reduce((n,row)=>n+row.length,0);
  const adopted=Number.isInteger(egg.rounds);
  const {points,stage,goal}=petProgress(adopted?egg:{rounds,labs:campDone.size},rounds,campDone.size,adopted?words:0,adopted?lootPoints()+bookPoints()+starProgress(localData('dbb.stars'),calendarDay(new Date()),false).points:0);
  const button=find('#petAction'),note=find('#petNote'),meter=find('#petMeter');
  const ready=adopted&&!stage&&points>=9;
  find('#pet').setAttribute('data-stage',stage);
  find('#pet').setAttribute('data-crack',points>=3?'yes':'no');
  updateMood(points,stage,adopted);
  const [name,shell,legend]=drawRoom(adopted,points);
  const icon=stage?({bird:'🐥',cat:'🐱',dragon:'🐲',dino:'🦕',redpanda:'🐾'})[find('#species').value]:'🥚';
  for(const tile of find('#regions').children)tile.setAttribute('data-guide',adopted?icon:'');
  find('#crew').textContent=adopted?icon+' '+name+' 和你一起探险':'🗺️ 自由探险';
  const path=find('#petPath');
  path.replaceChildren();
  petSteps.forEach((label,i)=>{
    const item=element('li',label);
    item.append(element('b',petLevels[i]+' 点'));
    if(i===stage)item.setAttribute('aria-current','step');
    if(i<stage)item.className='earned';
    path.append(item);
  });
  find('#petName').textContent=(adopted?name+' · ':'')+(stage?['','幼年','成长 · 薄荷围巾','成年 · 星光皇冠',legend][stage]:
    ready?'听，蛋壳里有动静！':points>=3?'蛋壳裂开了一条缝':shell);
  meter.max=goal;
  meter.value=Math.min(points,goal);
  meter.hidden=!adopted;
  note.textContent=!adopted?'领养后集满 9 点成长值，帮它破壳。':
    '成长值 '+points+' · '+(ready?'可以破壳了！':stage===4?'已解锁特殊形态，换个伙伴看看吧！':
      '再得 '+(goal-points)+' 点'+['就能破壳','解锁围巾','解锁皇冠','解锁「'+legend+'」'][stage]);
  find('#petVisit').textContent=adopted?'学习宠物 · '+points+' 点成长值'+(ready?' · 可破壳':''):'领养宠物蛋';
  button.textContent=!adopted?'领养宠物蛋':ready?'帮它破壳':'去学习';
  button.onclick=event=>{
    if(adopted&&!ready){
      find('#pet details').open=true;
      find('#pet details a').focus();
      return;
    }
    try{
      if(!adopted&&!localStorage.getItem('dbb.egg')){
        localStorage.setItem('dbb.egg',JSON.stringify({rounds,labs:campDone.size,adoptedAt:Date.now()}));
      }else if(ready){
        localStorage.setItem('dbb.egg',JSON.stringify({...egg,hatched:true}));
      }
      showPet();
      requestStudy();
      completeCare();
      if(ready)petMood(event.detail?'hatch':'hello','破壳成功！很高兴见到你！');
      else petMood('hello','一起学习，帮我破壳吧！');
    }catch{note.textContent='浏览器无法保存宠物，请允许本站存储后重试。';}
  };
}
if(typeof window!=='undefined'){
  setupStudy();
  showPet();
  const petBox=find('#pet');
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{
      petVisible=entry.isIntersecting&&entry.intersectionRatio>=.5;
      if(petVisible)showPet();
    },{threshold:[0,.5]});
    observer.observe(find('#petTouch'));
  }else{petVisible=true;showPet();}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)showPet();});
  find('#nap').onclick=()=>petBox.dataset.mood==='nap'?petMood('hello','睡醒啦，一起学习吧！'):petMood('nap','嘘，正在打盹。点一下就醒啦');
  find('#petTouch').onclick=()=>{
    if(Number.isInteger(localData('dbb.egg').rounds))completeCare();
    if(petBox.dataset.mood==='nap')return petMood('hello','睡醒啦，一起学习吧！');
    const today=calendarDay(new Date());
    if(localData('dbb.stars')[today]===true)return petMood('cheer','今天的星星收好啦，辛苦了！');
    if(petBox.dataset.stage==='0'&&Number(find('#petMeter').value)>=9)return petMood('cheer','准备好了！点「帮它破壳」吧！');
    petMood('hello',petBox.dataset.stage==='0'?'咚咚！里面的小家伙回应你了':'收到你的摸摸啦！');
  };
  window.setInterval(()=>{
    if(!petVisible||document.hidden||petBox.dataset.stage==='0'||petBox.dataset.mood!=='idle'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    petBox.classList.add('blink');
    clearTimeout(blinkTimer);
    blinkTimer=setTimeout(()=>petBox.classList.remove('blink'),160);
  },4500);
  find('#species').onchange=e=>{saveRoom({type:e.target.value});};
  find('#paint').onchange=e=>{saveRoom({paint:e.target.value});};
  find('#saveName').onclick=()=>{
    const nickname=find('#nickname').value.trim().slice(0,12);
    if(saveRoom({nickname}))find('#petSaved').textContent=nickname?'昵称已保存':'已恢复默认昵称';
  };
  find('#nickname').oninput=()=>{find('#petSaved').textContent='';};
  window.addEventListener('pageshow',showPet);
  window.addEventListener('storage',e=>{
    if(e.key?.startsWith('dbb.voyage.')){loadLoot();showLoot();}
    showPet();
  });
  find('#petVisit').onclick=()=>{
    find('#growth').close();
    find('#pet').scrollIntoView({block:'center'});
    find('#petAction').focus();
  };
  find('#feed').onclick=()=>{
    if(!loot.has(3))return;
    const reply=petBox.dataset.stage==='0'?'苹果留到破壳后一起吃！':'咔嚓！苹果分你一半。';
    petMood('cheer',reply);
    find('#packNote').textContent=reply+' 分享不限次数，不增加成长值。';
  };
  find('#sail').onclick=()=>{
    atlas.open=true;
    const target=regions.findIndex((_,i)=>!loot.has(i));
    if(target>=0)chooseRegion(target);
    atlas.scrollIntoView({block:'start'});
  };
  find('#petLab').onclick=()=>{find('#camp').open=true;};
}


function dailyTasks(day,words,answers,activities,adopted,cared,ready){
  const scheduled=words.day===day&&Array.isArray(words.queue);
  const total=scheduled?words.total:15;
  const learned=scheduled?total-words.queue.length:0;
  const lab=Object.keys(activities).find(k=>k.startsWith('实验营-'));
  const first=campLabs.findIndex((_,i)=>!campDone.has(i));
  const index=lab?Number(lab.split('-')[1]):first<0?day%campLabs.length:first;
  return {
    index,
    tasks:[
      ['care',adopted&&cared,!adopted?'领养宠物蛋':cared?'今天已陪伴':ready?'帮它破壳':'点小屋打招呼'],
      ['vocab',scheduled&&learned===total,!scheduled?'最多 15 词':total?learned+' / '+total+' 词':'今天无到期词'],
      ['quiz',answers===9,answers+' / 9 题'],
      ['experiment',!!lab,campLabs[index]?.[0]||'完成一次实验']
    ]
  };
}
function completeCare(){
  try{localStorage.setItem('dbb.care',String(calendarDay(new Date())));}
  catch{find('#taskHint').textContent='浏览器未能保存互动记录。';return;}
  renderTasks();
}
function renderTasks(){
  const day=calendarDay(new Date());
  const egg=localData('dbb.egg');
  const {tasks,index}=dailyTasks(day,localData('dbb.open.v1.初中'),localData('dbb.daily')[day]?.length||0,
    localData('dbb.week')[day]||{},Number.isInteger(egg.rounds),localData('dbb.care')===day,
    !egg.hatched&&Number(find('#petMeter').value)>=9);
  updateBookTask(tasks,day);
  let completed=0;
  for(const [id,done,label] of tasks){
    const link=find('#'+id);
    link.dataset.done=String(done);
    link.querySelector('span').textContent=(done?'✓ ':'')+label+(done?'':' →');
    if(done)completed++;
  }
  const log=sessionLog(day),daily=localData('dbb.daily');
  const steps=twentyPlan(day,currentRange(),log,learningSummary(day,daily,savedRanges(),log));
  const remaining=steps.filter(s=>!s.done);
  if(find('#dailyLine')&&typeof mentorStats==='function'){
    const range=currentRange(),t=studyTerms.indexOf(range.term);
    const stats=mentorStats(day,log,daily,savedRanges());
    const done=Object.values(log).some(x=>x.date===day&&x.task==='focus'&&parseRange(x.range)?.term===range.term);
    const due=stats.review.filter(x=>x.c.t===t&&x.due<=day).length;
    const record=journalData(stats.events,day,t);
    const days=record.weeks.reduce((n,w)=>n+w.dates.size,0);
    find('#dailyLine').textContent=range.label+' · '+(done?'今天已完成 ✓':'8 题 · 约 10 分钟');
    find('#dueLine').textContent=due?due+' 题待复习':'暂无到期题';
    find('#trackLine').textContent=days?'近 12 周练习 '+days+' 天':'从今天开始记录';
  }
  find('#twentyHint').textContent=remaining.length?(4-remaining.length)+'/4 · '+remaining[0].title+' →':'4/4 · 查看今日成果 →';
  const studyCount=tasks.filter(([id,done])=>id!=='care'&&done).length;
  find('#taskBar').value=studyCount;
  const review=dailyReview(localData('dbb.daily'),localData('dbb.daily.review'),day);
  const resume=find('#resumeStudy'),quizCount=localData('dbb.daily')[day]?.length||0;
  const plan=localData('dbb.textbook'),which=find('#taskBook').value;
  const row=plan.day===day&&plan.tasks?.[which];
  const due=plan.day===day&&plan.reviews?.[which]?.due;
  const suggestion=quizCount>0&&quizCount<9?['quiz','继续三科练习 · 第 '+(quizCount+1)+' / 9 题']:
    row?.n&&!row.done?['vocab','继续'+grades[which[0]]+terms[which[2]]+'英语 · 还剩 '+(row.total-row.n)+' 词']:
    review.pending.length?['redo','复习三科错题 · '+review.pending.length+' 题']:
    due?['wordReview','复习本册到期生词 · '+due+' 词']:
    !tasks[1][1]?['vocab','开始今日背词 · '+find('#vocab b').textContent]:
    !tasks[2][1]?['quiz','开始三科练习 · 9 题']:
    !tasks[3][1]?['experiment','动手做实验 · '+tasks[3][2]]:null;
  resume.onclick=suggestion?.[0]==='experiment'?()=>find('#experiment').onclick():null;
  resume.hidden=!suggestion;
  if(suggestion){
    resume.href=find('#'+suggestion[0]).href;
    resume.textContent=suggestion[1]+' →';
  }
  const redo=find('#redo');
  redo.dataset.done=String(!review.pending.length&&!!(review.done+review.later));
  redo.querySelector('span').textContent=review.pending.length?'待订正 '+review.pending.length+' 题 →':
    review.later?'下次在 '+(review.soon-day)+' 天后':review.done?'已巩固 '+review.done+' 题':'暂无错题';

  const week=weekReport(day,false);
  lessonOverview(day,week[0].day,review,plan);
  find('#peekText').textContent='已学习 '+week.filter(d=>d.active).length+' 天 · 查看周报';
  const days=find('#peekDays');
  days.replaceChildren();
  week.forEach((d,i)=>{
    const cell=element('span',d.active?'✓':'一二三四五六日'[i]);
    cell.setAttribute('data-active',String(d.active));
    cell.setAttribute('aria-label','周'+'一二三四五六日'[i]+(d.active?'已学习':''));
    if(d.day===day)cell.setAttribute('aria-current','date');
    days.append(cell);
  });
  find('#taskCount').textContent=dateText(day)+' · 常规 '+studyCount+' / 3';
  renderStars(day,completed);
  travelSummary();
  if(typeof window!=='undefined')window.dispatchEvent(new Event('study-updated'));
  find('#experiment').onclick=()=>{
    find('#camp').open=true;
    if(activeExperiment!==index)selectCamp(index,true);
    else find('#campName').focus();
  };
}
if(typeof window!=='undefined'){
  let hubDay=calendarDay(new Date());
  window.setInterval(()=>{
    const day=calendarDay(new Date());
    if(day!==hubDay){hubDay=day;renderTasks();requestStudy();}
  },15000);
}


function bookPoints(){
  return Object.values(localData('dbb.textbook').counts||{}).reduce((sum,row)=>sum+row.points,0);
}
function studySince(){
  const egg=localData('dbb.egg');
  return Number.isInteger(egg.rounds)?egg.adoptedAt||0:Number.MAX_SAFE_INTEGER;
}
function bookLink(value){
  return learn+'?book='+value+(location.hostname==='www.dunbaobao.com'?'&from=www':'')+'#study';
}
function showRange(term){
  const r=rangeFor(term);
  function fill(id,from,to,label,value){
    const input=find(id);
    input.replaceChildren();
    for(let i=from;i<=to;i++){const opt=element('option',label(i));opt.value=String(i);input.append(opt);}
    input.value=String(value);
  }
  fill('#planEnglish',r.first,r.last,i=>juniorUnits[i][0],r.en);
  fill('#planMath',r.start,r.end,i=>mathUnits[i],r.ma);
  const en=find('#focusEnglish'),ma=find('#focusMath');
  en.textContent='单元背词 · '+juniorUnits[r.en][0]+' →';
  ma.textContent='章节专练 · '+mathUnits[r.ma]+' →';
  ma.href=(find('#quiz').href||'practice.html').split('#')[0]+'#unit'+r.ma;
  const day=calendarDay(new Date());
  const fixed=localData('dbb.daily')[day]?.length&&savedRanges()[day]!==r.value;
  find('#planNote').textContent=fixed?'今天已经开始答题，新范围明天生效。':'英语、数学按当前进度出题 · 可随时调整';
}
function selectTaskBook(value){
  if(Object.hasOwn(guides,value)){
    if(book!==value){book=value;showBook();challenge();}
    try{localStorage.setItem('dbb.plan.book',value);localStorage.setItem('dbb.guide.book',value);}catch{}
    showRange(value);
  }
  find('#taskBook').value=value;
  try{localStorage.setItem('dbb.taskBook',JSON.stringify({value,time:Date.now()}));}catch{}
  renderTasks();
}
function updateBookTask(tasks,day){
  const option=find('#taskBook').value||book;
  const data=localData('dbb.textbook');
  const demo=option==='demo'||!['dunbaobao.com','www.dunbaobao.com'].includes(location.hostname);
  const link=find('#vocab');
  find('#petBook').href=bookLink(demo?book:option);
  const review=find('#wordReview'),summary=data.day===day&&data.reviews?.[option];
  review.hidden=demo||!summary?.active;
  if(!review.hidden){
    review.href=bookLink(option).replace('#study','&review=current#wrong');
    review.textContent='本册生词 '+summary.active+' 个 · 今日到期 '+summary.due+' 个 →';
  }
  find('#wordQuest').hidden=demo;
  find('#wordQuest').href=bookLink(option).replace('#study','#challenge');
  link.href=demo?'practice.html#myUnit':bookLink(option);
  link.querySelector('b').textContent=demo?'本单元背词':'英语 · '+['七','八','九'][Number(option[0])-7]+['上','下'][Number(option[2])-1];
  if(demo){
    const unit=rangeFor(option).en;
    const progress=localData('dbb.open.v1.初中.'+unit+(localData('dbb.open.v1.preference').zk?'#zk':''));
    const has=progress.day===day&&Array.isArray(progress.queue);
    tasks[1]=['vocab',!!has&&!progress.queue.length,has?(progress.total-progress.queue.length)+' / '+progress.total+' 词':'单元练习'];
    return;
  }
  const row=data.day===day&&data.tasks?.[option];
  tasks[1]=['vocab',!!row?.done,row?row.n+' / '+row.total+' 词':'教材打卡 · 15 词'];
}
function acceptStudy(data,day,since){
  if(data?.kind!=='study-report'||data.day!==day||data.since!==since||!data.tasks||!data.counts)return null;
  const state=localData('dbb.textbook');
  const counts=state.counts||{},tasks={};
  for(const [key,row] of Object.entries(data.counts)){
    if(!/^\d+$/.test(key)||Number(key)>day||!Number.isInteger(row?.n)||row.n<0||row.n>90||
       !Number.isInteger(row.points)||row.points<0||row.points>Math.min(15,row.n))return null;
    counts[key]={n:Math.max(row.n,counts[key]?.n||0),points:Math.max(row.points,counts[key]?.points||0)};
  }
  for(const [id,row] of Object.entries(data.tasks)){
    if(!Object.hasOwn(guides,id)||!Number.isInteger(row?.total)||row.total<1||row.total>15||
       !Number.isInteger(row.n)||row.n<0||row.n>row.total||row.done!==(row.n===row.total))return null;
    tasks[id]={n:row.n,total:row.total,done:row.done};
  }
  const reviews={};
  for(const [id,row] of Object.entries(data.reviews||{})){
    if(!Object.hasOwn(guides,id)||!Number.isInteger(row?.active)||!Number.isInteger(row.due)||
       row.due<0||row.active<row.due||row.active>5000)return null;
    reviews[id]={active:row.active,due:row.due};
  }
  const weekly={};
  const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000;
  const monday=day-(new Date(day*86400000).getUTCDay()+6)%7;
  for(const start of [monday-7,monday]){
    const row=data.weekly?.[start];
    if(!row)continue;
    if(!valid(row.words)||!valid(row.mastered)||!Array.isArray(row.scores)||row.scores.length!==4||
      !row.scores.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(valid)&&pair[0]<=pair[1]))return null;
    const days={};
    for(let d=start;d<=Math.min(day,start+6);d++){
      const n=row.days?.[d]??0;
      if(!valid(n))return null;
      days[d]=n;
    }
    if(Object.values(days).reduce((a,b)=>a+b,0)!==row.scores.reduce((sum,pair)=>sum+pair[1],0))return null;
    weekly[start]={words:row.words,mastered:row.mastered,scores:row.scores,days};
  }
  return {day,counts,tasks,reviews,weekly};
}
function requestStudy(){
  find('#studyBridge')?.contentWindow?.postMessage({kind:'study-request',since:studySince()},new URL(learn).origin);
}
function setupStudy(){
  const input=find('#taskBook'),status=find('#studyStatus');
  for(const value of Object.keys(guides)){
    const opt=element('option',grades[value[0]]+' '+terms[value[2]]);
    opt.value=value;
    input.append(opt);
  }
  const pref=localData('dbb.taskBook').value;
  input.value=Object.hasOwn(guides,pref)?pref:book;
  const toggle=find('#setRange'),panel=find('#planEdit');
  function edit(open){
    panel.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.textContent=open?'收起':'调整进度';
    if(open)showRange(input.value);
  }
  toggle.onclick=()=>edit(panel.hidden);
  find('#planSave').onclick=()=>{
    const value=[input.value,find('#planEnglish').value,find('#planMath').value].join(':');
    if(!parseRange(value))return;
    try{localStorage.setItem('dbb.plan.'+input.value,value);}
    catch{find('#planNote').textContent='保存失败，请允许浏览器使用本机存储。';return;}
    selectTaskBook(input.value);
    edit(false);
    toggle.focus();
  };
  showRange(input.value);
  if(input.value!==book){book=input.value;showBook();}
  try{localStorage.setItem('dbb.plan.book',book);}catch{}
  input.onchange=()=>selectTaskBook(input.value);
  if(!['dunbaobao.com','www.dunbaobao.com'].includes(location.hostname)){
    status.textContent='教材同步仅在官网可用';
    return;
  }
  const frame=document.createElement('iframe');
  frame.hidden=true;
  frame.id='studyBridge';
  frame.title='本机教材学习摘要';
  frame.src=learn+'study-bridge.html';
  frame.onload=requestStudy;
  status.textContent='正在读取教材进度…';
  const fallback=()=>{status.textContent='教材进度未同步，请允许本站存储后刷新。';};
  const timeout=setTimeout(fallback,8000);
  window.addEventListener('message',e=>{
    if(e.source!==frame.contentWindow||e.origin!==new URL(learn).origin)return;
    clearTimeout(timeout);
    const report=acceptStudy(e.data,calendarDay(new Date()),studySince());
    if(!report){fallback();return;}
    try{
      localStorage.setItem('dbb.textbook',JSON.stringify(report));
      const last=e.data.last,choice=localData('dbb.taskBook');
      if(choice.value!=='demo'&&Object.hasOwn(guides,last?.book)&&Number.isSafeInteger(last.time)&&last.time>(choice.time||0)){
        selectTaskBook(last.book);
      }
      status.textContent='今日教材成长值 +'+(report.counts[report.day]?.points||0)+' / 15';
      showPet();
      if(find('#growth').open)renderGrowth(viewingLastWeek);
    }catch{fallback();}
  });
  document.body.append(frame);
  window.addEventListener('pageshow',requestStudy);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestStudy();});
}

// Paint the existing local SVG geometry without importing an image or any text.
function paintCottage(c){
  const svg=find('#cottage');
  const inverse=svg.getCTM().inverse();
  for(const shape of svg.querySelectorAll('path,rect,circle,ellipse')){
    if(shape.closest('#pieces,#love,#spark,#dream'))continue;
    let visible=true;
    for(let parent=shape;parent!==svg;parent=parent.parentElement){
      const style=getComputedStyle(parent);
      if(style.display==='none'||Number(style.opacity)===0){visible=false;break;}
    }
    if(!visible)continue;
    const css=getComputedStyle(shape),m=inverse.multiply(shape.getCTM());
    const value=k=>Number(shape.getAttribute(k));
    const path=new Path2D(shape.getAttribute('d')||'');
    if(shape.localName==='circle')path.arc(value('cx'),value('cy'),value('r'),0,2*Math.PI);
    if(shape.localName==='ellipse')path.ellipse(value('cx'),value('cy'),value('rx'),value('ry'),0,0,2*Math.PI);
    if(shape.localName==='rect')path.rect(value('x'),value('y'),value('width'),value('height'));
    c.save();
    c.transform(m.a,m.b,m.c,m.d,m.e,m.f);
    if(css.fill!=='none'){c.fillStyle=css.fill;c.fill(path);}
    if(css.stroke!=='none'){
      c.strokeStyle=css.stroke;c.lineWidth=parseFloat(css.strokeWidth);
      c.lineJoin='round';c.lineCap='round';c.stroke(path);
    }
    c.restore();
  }
}
let weeklyImageVersion=0;
function weeklyPoster(week,badges){
  const canvas=find('#weekImage'),c=canvas.getContext('2d');
  const start=week[0].day,report=localData('dbb.textbook').weekly?.[start];
  const count=week.filter(d=>d.active).length;
  const year=d=>new Date(d*86400000).getUTCFullYear();
  const range=year(start)+'年'+dateText(start)+' – '+(year(start+6)===year(start)?'':year(start+6)+'年')+dateText(start+6);
  const dark='#104d41',light='#faf8e9',gold='#ffdb81';
  function box(x,y,w,h,color,r=0){
    c.fillStyle=color;c.beginPath();
    if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
    c.fill();
  }
  function text(s,x,y,size,color=dark,align='left',max=950){
    c.fillStyle=color;c.textAlign=align;
    c.font='bold '+size+'px "Microsoft YaHei","PingFang SC",sans-serif';
    c.fillText(String(s),x,y,max);
  }
  box(0,0,1080,1440,light);
  box(0,0,1080,540,dark);
  text('✳  墩宝宝学习屋',62,90,42,'#c7efcf');
  text(range,1018,90,32,'#c7efcf','right',540);
  text('我的学习周报',62,217,68,'white');
  text(count,56,406,172,gold);
  text('个学习日',183,398,51,'white');
  text('当前伙伴',773,466,29,'#c7efcf','center');
  c.save();c.translate(548,124);c.scale(1.5,1.5);paintCottage(c);c.restore();
  box(48,495,984,184,'white',32);
  week.forEach(({day,active},i)=>{
    const x=137+i*134;
    text('周'+'一二三四五六日'[i],x,551,30,'#537368','center');
    box(x-37,575,74,74,active?dark:'#eef2e9',37);
    text(active?'✓':new Date(day*86400000).getUTCDate(),x,625,34,active?'white':'#587469','center');
  });
  const metrics=[['教材背词',report?.words??'—'],['新掌握生词',report?.mastered??'—'],['累计徽章',badges.length]];
  metrics.forEach(([title,n],i)=>{
    const x=210+i*330;
    text(n,x,806,82,dark,'center',265);
    text(title,x,869,35,'#406654','center');
  });
  box(58,918,964,110,'#dfefdb',26);
  text(badges.length?badges.slice(0,3).join('    '):'下一站，去六科地图点亮徽章',540,987,36,dark,'center',912);
  box(0,1080,1080,360,dark);
  text('一起来挑战吧！',64,1203,58,gold);
  text('扫码免费打开学习屋',64,1282,40,'white');
  text('dunbaobao.com',64,1360,38,'#c7efcf');
  box(746,1130,259,259,'white');
  homepageQR.forEach((row,y)=>[...row].forEach((bit,x)=>{
    if(bit==='1')box(746+7*x,1130+7*y,7,7,'#092c26');
  }));
  canvas.setAttribute('aria-label',range+'，学习 '+count+' 天，'+metrics.map(m=>m.join(' ')).join('，'));
  const notice=find('#weekNotice'),share=find('#weekSend'),save=find('#weekSave');
  const filename='学习周报-'+new Date(start*86400000).toISOString().slice(0,10)+'.png';
  notice.textContent=report?'请预览后再分享。':'教材记录未同步，横线表示暂无数据。';
  share.hidden=true;
  save.onclick=()=>{
    const link=element('a','');
    link.download=filename;link.href=canvas.toDataURL('image/png');link.click();
  };
  const modal=find('#weeklyShare');
  modal.showModal();
  find('#closeWeekly').onclick=()=>modal.close();
  const generation=++weeklyImageVersion;
  canvas.toBlob(blob=>{
    if(!blob||!modal.open||weeklyImageVersion!==generation||!navigator.share||!navigator.canShare||!window.File)return;
    const files=[new File([blob],filename,{type:'image/png'})];
    if(!navigator.canShare({files}))return;
    share.hidden=false;
    share.onclick=async()=>{
      try{await navigator.share({files});}
      catch(e){if(e.name!=='AbortError')notice.textContent='可以先保存图片，再从相册分享。';}
    };
  },'image/png');
}

function travelBalance(saved,stars,days){
  const stamps={...saved.days};
  for(const [date,done] of Object.entries(stars))if(done===true)stamps[date]=true;
  for(const row of days)if(row.active)stamps[row.day]=true;
  const cards=travelCities.map(([city])=>saved.cards?.[city]===true);
  const count=cards.filter(Boolean).length;
  return {stamps,cards,count,energy:1+Object.keys(stamps).length-count};
}
function drawPostcard(i,collected){
  const [city,theme,,,,,line,sky,ink,path]=travelCities[i];
  const canvas=find('#postcard'),c=canvas.getContext('2d');
  canvas.setAttribute('aria-label',city+' · '+theme+(collected?' · '+line:' · 明信片预览'));
  c.fillStyle=sky;c.fillRect(0,0,1000,550);
  c.fillStyle='#fff9de';c.beginPath();c.arc(800,173,92,0,Math.PI*2);c.fill();
  c.fillStyle=ink;
  c.font='bold 68px sans-serif';c.fillText(city,46,98);
  c.font='bold 30px sans-serif';c.fillText(String(i+1).padStart(2,'0')+'  /  '+theme,50,154);
  c.fill(new Path2D(path),'evenodd');
  c.fillStyle='#fffaf0';c.fillRect(0,388,1000,162);
  c.fillStyle=ink;c.font='bold 36px sans-serif';
  c.fillText(collected?line:'答对城市小问答，收藏这张明信片',42,458,752);
  c.font='26px sans-serif';c.fillText('墩宝宝学习屋   ·   '+(collected?'旅行纪念':'旅行预览'),44,515);
  c.save();c.translate(795,392);c.scale(.65,.65);paintCottage(c);c.restore();
}
let travelIndex=0,albumFilter=0;
function travelView(mode){
  for(const [n,key] of ['Map','Album','Card'].entries()){
    find('#view'+key).setAttribute('aria-pressed',String(mode===n));
    find('#'+key.toLowerCase()+'View').hidden=mode!==n;
  }
  find('#travel').scrollTop=0;
}
function visitCity(j){
  showTravel(j);
  travelView(2);
  find('#viewCard').focus();
}
function renderAlbum(state){
  const items=find('#albumCards');
  items.replaceChildren();
  Array.from(find('#albumFilters').children).forEach((btn,n)=>{
    btn.setAttribute('aria-pressed',String(albumFilter===n));
    btn.onclick=()=>{albumFilter=n;renderAlbum(travelSummary());};
  });
  travelCities.forEach(([city,theme,,,,,,sky,ink,path],j)=>{
    const owned=state.cards[j];
    if(albumFilter&&owned!==(albumFilter===1))return;
    const btn=element('button','');
    const art=element('canvas','');
    art.width=300;art.height=115;art.setAttribute('aria-hidden','true');
    const c=art.getContext('2d');c.scale(.3,.3);
    c.fillStyle=sky;c.fillRect(0,0,1000,400);
    c.fillStyle='#fff9de';c.beginPath();c.arc(798,164,90,0,Math.PI*2);c.fill();
    c.fillStyle=ink;c.fill(new Path2D(path),'evenodd');
    btn.dataset.owned=String(owned);
    btn.append(art,element('b',(owned?'✓ ':'')+city),element('small',theme));
    btn.setAttribute('aria-label',travelTiles[j][0]+' '+city+' '+theme+(owned?' 已收藏':' 待探索'));
    btn.onclick=()=>visitCity(j);
    items.append(btn);
  });
  if(!items.childElementCount)items.append(element('p',albumFilter===1?'还没有明信片，去地图挑选第一站吧！':'34 站已全部点亮！'));
}
function renderTravelMap(state,i){
  const bar=find('#cities');
  bar.replaceChildren();
  travelTiles.forEach(([region,code,x,y],j)=>{
    const btn=element('button',code);
    btn.style.gridArea=y+' / '+x;
    btn.dataset.owned=String(state.cards[j]);
    btn.setAttribute('aria-pressed',String(i===j));
    btn.title=region+' · '+travelCities[j][0]+(state.cards[j]?' · 已收藏':' · 待探索');
    btn.setAttribute('aria-label',btn.title);
    btn.onclick=()=>visitCity(j);
    bar.append(btn);
  });
  find('#routeTip').textContent=state.count===travelCities.length?'全国 34 站已集齐！点选任意一站回顾旅程。':'点简称选城市，深绿色带勾表示已收藏。还差 '+(travelCities.length-state.count)+' 站集齐。';
  find('#resumeCity').textContent=(state.cards[i]?'回顾':'前往')+' · '+travelCities[i][0]+' →';
  find('#resumeCity').onclick=()=>visitCity(i);
  find('#cityLocation').textContent=travelTiles[i][0]+'（'+travelTiles[i][1]+'） · '+travelCities[i][0];
}

function travelState(){
  const day=calendarDay(new Date()),saved=localData('dbb.travel');
  const state=travelBalance(saved,localData('dbb.stars'),[...weekReport(day,true),...weekReport(day,false)]);
  const changed=Object.keys(state.stamps).length!==Object.keys(saved.days||{}).length;
  if(changed){
    try{localStorage.setItem('dbb.travel',JSON.stringify({...saved,days:state.stamps}));}
    catch{state.failed=true;}
  }
  return state;
}
function travelSummary(){
  const state=travelState();
  find('#travelOpen').textContent='旅行地图 · '+state.count+'/'+travelCities.length+' 张 · 能量 '+state.energy;
  return state;
}
function showTravel(i,message=''){
  const state=travelSummary(),dialog=find('#travel');
  travelIndex=i;
  const [city,theme,question,options,right,hint,line]=travelCities[i];
  const owned=state.cards[i],adopted=Number.isInteger(localData('dbb.egg').rounds);
  const canGo=adopted&&state.energy>0;
  const answers=find('#cityAnswers'),reply=find('#cityReply');
  find('#travelCount').textContent='能量 '+state.energy+' · 明信片 '+state.count+' / '+travelCities.length+(state.count===travelCities.length?' · 已集齐':'');
  renderTravelMap(state,i);
  renderAlbum(state);
  drawPostcard(i,owned);
  find('#cityQuestion').textContent=owned?city+' · '+theme:question;
  answers.replaceChildren();
  reply.textContent=message||(owned?question+' 答案是「'+options[right]+'」。'+line:
    !adopted?'先领养一枚宠物蛋，就能一起出发。':!canGo?(state.stamps[calendarDay(new Date())]?'明天学习后可再得 1 点能量。':'今天开始学习，回来就能获得 1 点能量。'):'答对即可收藏，答错可重试。');
  if(state.failed)reply.textContent+=' 浏览器无法保存，请允许本站存储后重试。';
  if(!owned&&canGo)options.forEach((option,j)=>{
    const button=element('button',option);
    button.onclick=()=>{
      if(j!==right){reply.textContent='再想想。'+hint;return;}
      const fresh=travelState();
      if(fresh.cards[i]||fresh.energy<1)return showTravel(i);
      const cards={...localData('dbb.travel').cards,[city]:true};
      try{localStorage.setItem('dbb.travel',JSON.stringify({days:fresh.stamps,cards}));}
      catch{reply.textContent='未能保存明信片，请允许浏览器存储后重试。';return;}
      showTravel(i,'答对了！已收藏「'+city+'」。'+line);
      find('#saveCity').focus();
    };
    answers.append(button);
  });
  const save=find('#saveCity'),next=find('#nextCity'),go=find('#travelLearn');
  save.hidden=!owned;
  save.onclick=()=>{
    const a=element('a','');
    a.download='宠物旅行-'+city+'.png';
    a.href=find('#postcard').toDataURL('image/png');
    a.click();
  };
  next.hidden=!owned||!canGo||state.count===travelCities.length;
  next.onclick=()=>{
    const target=travelCities.map((_,j)=>(i+j+1)%travelCities.length).find(j=>!state.cards[j]);
    visitCity(target);
  };
  go.hidden=canGo||state.count===travelCities.length;
  go.textContent=adopted?'去今日任务':'去领养';
  go.onclick=()=>{dialog.close();find(adopted?'#quiz':'#petAction').focus();};
}
function setupTravel(){
  const dialog=find('#travel');
  find('#viewMap').onclick=()=>travelView(0);
  find('#viewAlbum').onclick=()=>travelView(1);
  find('#viewCard').onclick=()=>travelView(2);
  find('#travelOpen').onclick=()=>{
    albumFilter=0;
    travelView(0);
    const first=travelState().cards.indexOf(false);
    dialog.showModal();
    showTravel(first<0?0:first);
  };
  find('#travelClose').onclick=()=>dialog.close();
  window.addEventListener('storage',event=>{
    if(dialog.open&&event.key==='dbb.travel')showTravel(travelIndex);
  });
}
if(typeof window!=='undefined')setupTravel();

function setupStudyFiles(){
  const info=find('#fileInfo'),input=find('#studyFile'),restore=find('#restoreStudy');
  let pending,previous;
  const snapshot=()=>studySnapshot(calendarDay(new Date()));
  const full=find('#backupAll');
  full.hidden=location.hostname!=='dunbaobao.com';
  find('#backupStudy').onclick=()=>download(false);
  full.onclick=()=>download(true);
  async function download(includeBooks){
    try{
      const data=snapshot(),a=element('a','');
      if(includeBooks){
        info.textContent='正在读取六册教材…';
        data.books=(await transferBooks('export')).plans;
        data.selected=find('#taskBook').value;
      }
      const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
      a.href=url;a.download=(includeBooks?'墩宝宝含教材备份-':'墩宝宝学习备份-')+new Date().toISOString().slice(0,10)+'.json';
      a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      info.textContent='已请求下载，请在文件中确认保存。';
    }catch{info.textContent='备份失败，请检查网络和浏览器存储权限后重试。';}
  };
  find('#pickStudy').onclick=()=>{restore.hidden=true;input.value='';input.click();};
  input.onchange=async()=>{
    restore.hidden=true;
    const file=input.files[0];
    if(!file)return;
    try{
      if(file.size>2000000)throw Error();
      const data=readStudyFile(JSON.parse(await file.text()),calendarDay(new Date()));
      if(input.files[0]!==file)return;
      const preview=data.books?await transferBooks('check',data.books):null;
      if(input.files[0]!==file)return;
      previous=snapshot();pending=mergeStudyFile(previous,data,calendarDay(new Date()));
      if(preview){pending.books=data.books;pending.selected=data.selected;}
      info.textContent='文件含 '+Object.keys(data.sessions||{}).length+' 次专项与测验、'+Object.keys(data.daily).length+' 天练习、'+Object.keys(data.review).length+' 条订正、'+Object.keys(data.stars).length+' 颗学习星、'+data.labs.length+' 个实验。'+pending.conflicts+' 天答案冲突。合并后今日可续学 '+Object.keys(pending.plan.drafts).length+' 组，冲突 '+pending.planConflicts+' 组。冲突保留本机，合并后刷新。';
      if(preview)info.textContent+=' 可恢复 '+preview.added+' 册教材，保留本机进度不同的 '+preview.conflicts+' 册。请先关闭教材页。';
      restore.hidden=false;
    }catch{info.textContent='文件无效或无法读取，请选择本站下载的学习备份。';}
  };
  function apply(previous,pending){
    restore.hidden=true;
    const undo=[];
    try{
      if(JSON.stringify(previous)!==JSON.stringify(snapshot())){info.textContent='本机记录已变化，请重新选择文件。';return;}
      const rows=[...planRestoreRows(pending.plan,calendarDay(new Date())),['dbb.sprints',JSON.stringify(pending.sprints||{})],['dbb.sessions',JSON.stringify(pending.sessions||{})],['dbb.daily.scopes',JSON.stringify(pending.scopes||{})],['dbb.daily',JSON.stringify(pending.daily)],['dbb.daily.review',JSON.stringify(pending.review)],['dbb.stars',JSON.stringify(pending.stars)],...pending.labs.map(i=>['dbb.camp.v1.'+i,'done'])];
      for(const [key,value] of rows){
        const old=localStorage.getItem(key);
        if(old===value)continue;
        localStorage.setItem(key,value);
        undo.push([key,old]);
      }
      location.reload();return true;
    }catch{
      info.textContent='合并失败，请检查浏览器空间和存储权限。';
      for(const [key,old] of undo.reverse())old===null?localStorage.removeItem(key):localStorage.setItem(key,old);
    }
  }
  restore.onclick=async()=>{
    restore.hidden=true;
    try{
      if(JSON.stringify(previous)!==JSON.stringify(snapshot()))throw Error('本机进度已变化，请重新选择文件。');
      localStorage.removeItem('dbb.autoStudy');
      if(pending.books){
        await transferBooks('restore',pending.books);

      }
      apply(previous,pending);
    }catch(e){info.textContent=e.message||'无法恢复，请重新选择文件。';}
  };
  setupCloud(snapshot,apply);
}
if(typeof window!=='undefined')setupStudyFiles();
function transferBooks(action,plans){
  return new Promise((resolve,reject)=>{
    const frame=find('#studyBridge')?.contentWindow;
    const nonce=crypto.randomUUID();
    const origin=new URL(learn).origin;
    const finish=result=>{
      clearTimeout(timer);window.removeEventListener('message',receive);
      if(result.error)reject(Error(result.error));else resolve(result);
    };
    function receive(e){
      if(e.origin===origin&&e.source===frame&&e.data?.kind==='books-result'&&e.data.nonce===nonce)finish(e.data);
    }
    const timer=setTimeout(()=>finish({error:'教材站未响应，请联网刷新后重试。'}),15000);
    window.addEventListener('message',receive);
    frame?.postMessage({kind:'transfer-books',action,plans,nonce},origin);
  });
}
function autoMatches(auth,current){
  return !!auth?.device&&!!auth.revision&&['owner','student'].includes(current.role)&&current.device===auth.device&&current.revision===auth.revision;
}
function missingProgress(old,data,day=calendarDay(new Date())){
  return losesDraft(old,data,day)||Object.keys(old.sprints||{}).some(k=>!data.sprints?.[k])||Object.keys(old.sessions||{}).some(id=>!sameStudyValue(old.sessions[id],data.sessions?.[id]))||Object.keys(old.books).some(id=>{
    const a=old.books[id],b=data.books[id];
    if(!b||a.days>b.days||Object.keys(a.history).some(word=>!Object.hasOwn(b.history,word)))return true;
    if(a.days===b.days&&!a.task?.done&&a.task?.status.some(Boolean)){
      return a.task.names.some((name,j)=>a.task.status[j]&&(!b.task?.status[j]||b.task.names[j]!==name));
    }
    return false;
  })||Object.entries(old.daily).some(([d,row])=>old.scopes?.[d]!==data.scopes?.[d]||row.some((answer,i)=>data.daily[d]?.[i]!==answer))||
    Object.entries(old.review).some(([id,r])=>!data.review[id]?Number(id.split('-')[0])>=day-59:data.review[id].due<r.due)||
    old.labs.some(i=>!data.labs.includes(i))||Object.keys(old.stars).some(d=>!data.stars[d]);
}
function setupCloud(snapshot,apply){
  const tools=find('#accountTools'),info=find('#accountInfo'),notice=find('#cloudNotice');
  const check=find('#accountCheck'),consent=find('#accountConsent'),save=find('#cloudSave'),load=find('#cloudLoad'),remove=find('#cloudRemove');
  let session;
  const merge=find('#cloudMerge');
  const choice=find('#autoChoice'),stop=find('#autoStop'),status=find('#autoStatus');
  const autoKey='dbb.autoStudy';
  stop.hidden=!localData(autoKey).device;
  function showAuto(message){
    status.textContent=message;
    status.hidden=!message;
    const homeSync=find('#homeSync');
    homeSync.textContent=message;
    homeSync.hidden=!message||find('#dailyHome').hidden;
    stop.hidden=!localData(autoKey).device;
  }
  function disableAuto(message=''){
    localStorage.removeItem(autoKey);choice.checked=false;showAuto(message);
  }
  stop.onclick=()=>{disableAuto('已关闭自动保存');notice.textContent='已关闭此浏览器的自动保存。';};
  function remember(row){
    localStorage.setItem(autoKey,JSON.stringify({device:row.device,revision:row.revision,saved:row.saved}));
    showAuto('已保存到账号 · '+new Date(row.saved).toLocaleString('zh-CN')+' · 自动保存已开启');
  }
  async function call(action,extra={},auth=session){
    const response=await fetch('/api/study-'+action,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(studyBody(auth,extra)),signal:AbortSignal.timeout(20000)});
    const row=await response.json();
    if(!response.ok||row.error)throw Error(row.error||'无法读取存档。');
    if(row.role==='guest'&&action!=='info')throw Error('请重新登录并查看存档。');
    return row;
  }
  function display(row){
    session=row;
    choice.checked=!!row.device&&localData(autoKey).device===row.device;
    tools.hidden=!['owner','student'].includes(row.role);
    consent.checked=false;
    merge.hidden=load.hidden=!row.revision;remove.hidden=!row.revision||row.role!=='owner';
    info.textContent=tools.hidden?'请先使用手机号或邮箱登录。':
      '学生账号'+(row.saved?' · 上次保存 '+new Date(row.saved).toLocaleString('zh-CN'):' · 还没有存档');
  }
  function bind(button,action){
    button.onclick=async()=>{
      if(location.hostname!=='dunbaobao.com'){notice.textContent='账号存档请在 dunbaobao.com 主站使用。';return;}
      if(button!==check&&!consent.checked){notice.textContent='请先核对学生身份并勾选同意。';return;}
      const buttons=[check,save,load,merge,remove];
      buttons.forEach(b=>b.disabled=true);
      notice.textContent='正在检查…';
      try{notice.textContent=await action()||'';}
      catch(e){notice.textContent=e.message||'操作失败，请检查网络。';}
      finally{buttons.forEach(b=>b.disabled=false);consent.checked=false;}
    };
  }
  find('#saveProgressLink').onclick=()=>{
    find('#growthOpen').click();
    find('#accountFiles').open=true;
    find('#accountFiles summary').focus();
  };
  bind(check,async()=>display(await call('info')));
  bind(save,async()=>{
    const data=snapshot();
    data.books=(await transferBooks('export')).plans;
    data.selected=find('#taskBook').value;
    const n=Object.keys(data.books).length,days=Object.keys(data.daily).length;
    if(!n&&!days&&!Object.keys(data.plan.drafts).length&&!Object.keys(data.sprints||{}).length&&!Object.keys(data.sessions).length&&!data.labs.length&&!Object.keys(data.stars).length)return '本机还没有可保存的记录。';
    if(session.revision){
      const old=(await call('read')).data;
      if(missingProgress(old,data))
        return '云端有本机缺少的学习进度，已停止覆盖。请先恢复或用原设备保存。';
    }
    const enable=choice.checked;
    if(!confirm((enable?'保存并开启本机自动上传。':'手动保存，关闭本机自动上传。')+'将本机冲刺计划、'+n+' 册英语、'+days+' 天三科练习、'+Object.keys(data.sessions).length+' 次专项与测验、'+Object.keys(data.plan.drafts).length+' 组今日续学进度上传到当前学生账号。'+(session.revision?'这会替换上次存档。':'')+'确认保存？'))return '已取消。';
    const payload={data,consent:true};
    if(new Blob([JSON.stringify(payload)]).size>730000)return '存档过大，请下载本地备份。';
    const result=await call('save',payload);
    if(enable)remember(result);else disableAuto();
    display(result);
    return '云端存档已保存。新设备登录同一账号后即可恢复。';
  });
  bind(merge,async()=>{
    const auth=session,before=snapshot();
    const [remote,books]=await Promise.all([call('read',{},auth),transferBooks('export')]);
    const local={...before,books:books.plans,selected:find('#taskBook').value};
    const plan=studySyncPlan(local,remote.data,calendarDay(new Date()));
    if(plan.conflicts.length)return '未修改记录。两边有不同的'+plan.conflicts.join('、')+'，请先分别下载备份，核对后再选择保存或恢复。';
    const preview=await transferBooks('check',remote.data.books);
    if(preview.conflicts)return '两边教材进度不同，已停止合并。';
    const payload={data:plan.data,consent:true};
    if(new Blob([JSON.stringify(payload)]).size>730000)return '合并后超过存档大小限制，请分别下载本地备份。';
    if(!auth||auth!==session||!consent.checked)return '请重新确认账号。';
    if(!confirm('本机将新增 '+plan.download+' 次专项与测验、'+preview.added+' 册教材。账号将新增 '+plan.upload+' 次专项与测验。合并后共有 '+Object.keys(plan.data.daily).length+' 天三科记录，今日可续学 '+Object.keys(plan.data.plan.drafts).length+' 组。将更新本机和云端，暂停自动上传。确认合并？'))return '已取消。';
    const unchangedLocal=async()=>sameStudyValue((await transferBooks('export')).plans,local.books)&&sameStudyValue(before,snapshot())&&auth===session&&consent.checked;
    if(!await unchangedLocal())return '本机记录或账号已变化，请重新预览。';
    disableAuto();
    const saved=await call('save',payload,auth);
    const retry='账号已合并，本机尚未完全恢复。请重新查看账号并恢复到本机。';
    try{
      if(!await unchangedLocal())return retry;
      const result=await transferBooks('restore',remote.data.books);
      if(auth!==session||!consent.checked||result.conflicts||!apply(before,plan.data))return retry;
      display(saved);
      return '合并完成，正在刷新。';
    }catch{return retry;}
  });
  bind(load,async()=>{
    const before=snapshot(),row=await call('read');
    const data=readStudyFile(row.data,calendarDay(new Date()));
    const merged=mergeStudyFile(before,data,calendarDay(new Date()));
    const preview=await transferBooks('check',data.books);
    if(!confirm('将恢复 '+preview.added+' 册英语，保留本机进度不同的 '+preview.conflicts+' 册。冲刺计划同册保留本机。合并 '+Object.keys(data.daily).length+' 天三科练习、'+Object.keys(data.sessions||{}).length+' 次专项与测验，'+merged.conflicts+' 天答案冲突。今日可续学 '+Object.keys(merged.plan.drafts).length+' 组，冲突 '+merged.planConflicts+' 组。冲突保留本机，确认后刷新页面。'))return '已取消。';
    if(JSON.stringify(before)!==JSON.stringify(snapshot()))return '本机进度已变化，请重新恢复。';
    disableAuto();
    const result=await transferBooks('restore',data.books);
    if(result.conflicts!==preview.conflicts)throw Error('教材进度有变化，已保留本机记录。请重新核对。');

    if(!apply(before,merged))return '教材已处理，三科记录未合并，请检查本机存储空间后重试。';
    return '已恢复，正在刷新。';
  });
  bind(remove,async()=>{
    if(!confirm('确定删除这个账号的云端学习存档？无法撤销。本机进度和家庭报告不变。'))return '已取消。';
    display(await call('remove'));disableAuto();
    return '已删除云端存档。';
  });
  find('#growth').addEventListener('close',()=>{tools.hidden=true;session=null;consent.checked=false;info.textContent=notice.textContent='';});
  let timer,running=false,again=false;
  function schedule(){
    if(location.hostname!=='dunbaobao.com'||!localData(autoKey).device||document.hidden)return;
    clearTimeout(timer);
    timer=setTimeout(autoSave,1600);
  }
  function unchanged(auth){
    const now=localData(autoKey);
    return now.device===auth.device&&now.revision===auth.revision;
  }
  async function autoSave(){
    const auth=localData(autoKey);
    if(!auth.device||document.hidden||find('#growth').open)return;
    if(running){again=true;return;}
    running=true;
    try{
      showAuto('正在核对云端进度…');
      const current=await call('info',{},null);
      if(!unchanged(auth))return;
      if(current.device!==auth.device||!['owner','student'].includes(current.role)){
        disableAuto('账号已变化，自动保存已关闭。请重新确认账号。');return;
      }
      if(!autoMatches(auth,current)){
        disableAuto('云端存档已变化，已暂停上传。请先核对账号存档。');return;
      }
      const [remote,books]=await Promise.all([call('read',{},current),transferBooks('export')]);
      if(!unchanged(auth))return;
      const data={...snapshot(),books:books.plans,selected:find('#taskBook').value};
      if(missingProgress(remote.data,data)){
        disableAuto('云端有本机缺少的进度，已暂停上传。请核对存档。');return;
      }
      const stamp='已保存到账号 · '+new Date(current.saved).toLocaleString('zh-CN');
      if(JSON.stringify(remote.data)===JSON.stringify(data)){
        showAuto(stamp+' · 自动保存已开启');return;
      }
      if(find('#growth').open||document.hidden){showAuto('本机有变化，返回首页后自动保存。');return;}
      const payload={data,consent:true};
      if(new Blob([JSON.stringify(payload)]).size>730000){disableAuto('进度文件过大，请下载含教材的备份。');return;}
      const saved=await call('save',payload,current);
      if(unchanged(auth))remember(saved);
    }catch{
      if(unchanged(auth))showAuto('自动保存未完成，记录仍在本机。请联网后返回首页重试。');
    }finally{
      running=false;
      if(again){again=false;schedule();}
    }
  }
  if(localData(autoKey).device)showAuto('本机已开启自动保存，等待核对…');
  window.addEventListener('study-updated',schedule);
  window.addEventListener('pageshow',schedule);
  window.addEventListener('online',schedule);
  window.addEventListener('storage',e=>{if(e.key===autoKey&&!e.newValue)showAuto('本机已关闭自动保存');});
  document.addEventListener('visibilitychange',schedule);
  find('#growth').addEventListener('close',schedule);
  schedule();
}
function subjectLabel(row){
  return row.total?row.right+' / '+row.total+' 题正确 · '+Math.round(row.right*100/row.total)+'%':'本周还未作答';
}
function skillNote(row){
  if(row.id===0)return '先遮住中文，说出 '+row.errors.slice(-2).join('、')+' 的意思，再核对选项。';
  if(row.id===1)return '先算乘法，再算减法。试着写出「'+row.errors.at(-1).replace(' = ?','')+'」的中间步骤。';
  return '想一想「'+row.errors.at(-1)+'」先解释原因，再选答案。';
}
function lessonOverview(day,start,review,bookData){
  const history=localData('dbb.daily');
  const rows=subjectReport(history,start,day),last=subjectReport(history,start-7,day-7);
  const focus=studyPriority(rows);
  const box=find('#subjectRows');
  box.replaceChildren();
  const total=rows.reduce((sum,r)=>sum+r.total,0);
  const right=rows.reduce((sum,r)=>sum+r.right,0);
  find('#reportPeriod').textContent=dateText(start)+' 至 '+dateText(day);
  find('#reportSummary').textContent=total?'首次答对 '+right+' / '+total+' 题 · '+review.pending.length+' 题待复习':'完成三科练习后，这里会显示各科正确率。';
  const due=rows.map(r=>review.pending.filter(item=>item.i%3===r.id).length);
  for(const r of rows){
    const a=element('a',''),bar=element('progress','');
    a.href=find('#redo').href.split('#')[0]+'#'+(due[r.id]?'review':'drill')+r.id;
    const label=due[r.id]?'订正 '+due[r.id]+' 题':'专项练习 3 题';
    const before=last[r.id];
    const change=before.total>=5&&r.total>=5?Math.round(100*r.right/r.total)-Math.round(100*before.right/before.total):null;
    a.append(element('b',r.name),element('span',subjectLabel(r)));
    bar.max=r.total||1;bar.value=r.right;bar.setAttribute('aria-label',r.name+'首次答对题数');
    a.append(bar,element('small',change==null?'':change===0?'与上周同期持平':'较上周同期 '+(change>0?'+':'')+change+' 个百分点'),element('small',label+' →'));
    box.append(a);
  }
  const advice=find('#adviceText'),action=find('#adviceLink');
  const next=focus||rows.find(r=>due[r.id]);
  if(next){
    advice.textContent=focus?skillNote(focus):'有到期错题，先不看答案，试着重新做一遍。';
    action.href=box.children[next.id].href;
    action.textContent=due[next.id]?'订正'+next.name+'错题 →':'练 3 道'+next.name+'题 →';
  }else{
    const enough=rows.every(r=>r.total>=5);
    const finished=history[day]?.length===9;
    advice.textContent=!enough?'本周作答还不多，先做日常练习。每道题答完后都能看解析。':'本周各科错题都少于两道。选一道题，试着把解题过程讲给别人听。';
    action.href=finished?find('#vocab').href:find('#quiz').href;
    action.textContent=finished?'去背词 →':'继续三科练习 →';
  }
  const books=find('#bookQueue');books.replaceChildren();
  if(bookData.day===day)for(const [id,r] of Object.entries(bookData.reviews||{})){
    if(!r.due||!Object.hasOwn(guides,id))continue;
    const link=element('a',grades[id[0]]+terms[id[2]]+' · '+r.due+' 词');
    link.href=bookLink(id).replace('#study','&review=current#wrong');
    books.append(link);
  }
  find('#dueBooks').hidden=!books.childElementCount;
}

// Passwordless account access on the official host only.
const authNames={sms:'手机号',email:'邮箱'};

function authNetMessage(error,connected){
  if(connected===false)return '网络未连接，请检查网络后重试。';
  if(error?.name==='TimeoutError'||error?.name==='AbortError')return '请求超时，请稍后重试。';
  return '网络连接异常，请稍后重试。';
}

async function authRequest(action,body={},path='auth'){
  const connected=typeof navigator==='undefined'||navigator.onLine!==false;
  let response;
  try{
    response=await fetch('/api/'+path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...body}),signal:AbortSignal.timeout(15000)});
  }catch(error){throw Error(authNetMessage(error,connected));}
  let result;
  try{result=await response.json();}catch{throw Error('服务器返回异常，请稍后再试。');}
  if(!response.ok||result.error)throw Error(result.error||'请稍后再试');
  return result;
}

// 校验只依赖传入状态，便于用模拟接口覆盖未开通、过期、重复提交等场景。
function authCheck(state){
  const channel=state.channel==='sms'?'sms':'email';
  const target=(state.target||'').trim();
  if(!target)return '请填写'+authNames[channel]+'。';
  if(channel==='sms'&&!/^1[3-9]\d{9}$/.test(target))return '请填写 11 位中国大陆手机号。';
  if(channel==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(target))return '请填写有效的邮箱地址。';
  if(!state.agree)return '请先确认监护人授权。';
  if(state.verify===false)return '';
  if(!state.nonce)return '请先获取验证码。';
  if(state.expired)return '验证码已过期，请重新获取。';
  if(!/^\d{6}$/.test(state.code||''))return '请输入 6 位数字验证码。';
  if(target!==state.number)return '联系方式已修改，请重新获取验证码。';
  return '';
}

// 学习存档请求只带设备标识和版本号，不携带手机号、邮箱或验证码。
function studyBody(auth,extra={}){
  return {device:auth?.device,revision:auth?.revision,...extra};
}

async function setupAuth(box,hooks={}){
  const api=hooks.api||authRequest;
  const reload=hooks.reload||(()=>{location.reload();});
  const ask=hooks.confirm||(text=>confirm(text));
  const connected=hooks.online||(()=>typeof navigator==='undefined'||navigator.onLine!==false);
  const later=hooks.setTimeout||((fn,ms)=>setTimeout(fn,ms));
  const cancel=hooks.clearTimeout||(id=>clearTimeout(id));
  const codeTtl=300,resendTtl=60;
  const make=(tag,text,className)=>{
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    if(className)node.className=className;
    return node;
  };
  let codeTimer,resendTimer,busy=false;

  function stopTimers(){
    cancel(codeTimer);cancel(resendTimer);
    codeTimer=resendTimer=undefined;
  }

  async function init(message=''){
    stopTimers();busy=false;
    const row=await api('status');
    const channels=Array.isArray(row?.channels)?row.channels:[];
    const linked=Array.isArray(row?.linked)?row.linked:[];
    const canBind=!!row?.canBind;
    const logged=linked.length>0;
    const available=channels.filter(channel=>!linked.includes(channel));
    box.replaceChildren();
    const status=make('p','');
    status.setAttribute('role','status');
    const tabs=make('div','','actions');
    tabs.setAttribute('role','group');
    tabs.setAttribute('aria-label','选择验证方式');
    const form=make('div','','verifyForm');
    const manage=make('p','','manage');
    box.append(status,tabs,form,manage);
    status.textContent=message||(logged?'已登录 · '+linked.map(channel=>authNames[channel]).join('、')+'已绑定':'首次验证将创建账号。换设备请用同一方式登录，或登录后绑定另一种方式。');
    const options={};
    for(const channel of ['sms','email']){
      if(linked.includes(channel))continue;
      const ready=available.includes(channel);
      const button=make('button',(logged?'绑定':'')+authNames[channel]+(ready?'':' · 待开通'));
      button.type='button';
      button.disabled=!ready||(logged&&!canBind);
      button.setAttribute('aria-pressed','false');
      button.onclick=()=>choose(channel);
      tabs.append(button);
      options[channel]=button;
    }
    if(!channels.length&&!logged)status.textContent='验证码登录筹备中。学习进度仍保存在本机，换设备前请下载本地备份。';
    if(logged){
      if(!canBind)status.textContent+=' 如需绑定其他方式或注销账号，请退出后重新登录。';
      const end=async path=>{
        if(path==='delete'&&!ask('确定永久注销账号并删除所有云端学习存档和绑定？无法撤销，本机记录保留。'))return;
        try{await api('',{},path);hooks.onSignedOut?.();reload();}catch(error){status.textContent=error.message;}
      };
      const logout=make('button','退出登录');
      logout.type='button';
      logout.onclick=()=>end('logout');
      manage.append(logout);
      if(canBind){
        const remove=make('button','注销账号');
        remove.type='button';
        remove.onclick=()=>end('delete');
        manage.append(remove);
      }
    }
    if(!logged&&available.length)choose(available[0]);

    function choose(channel){
      stopTimers();busy=false;
      for(const [key,button] of Object.entries(options)){
        button.classList.toggle('primary',key===channel);
        button.setAttribute('aria-pressed',String(key===channel));
      }
      const sms=channel==='sms';
      form.replaceChildren();
      const note=make('p','');
      note.setAttribute('role','status');
      note.setAttribute('aria-live','polite');
      note.id='authNote';
      const targetLabel=make('label',sms?'中国大陆手机号':'邮箱地址');
      const target=make('input');
      target.type=sms?'tel':'email';
      target.setAttribute('autocomplete',sms?'tel':'email');
      target.maxLength=sms?25:254;
      target.placeholder=sms?'11 位手机号':'例如 name@example.com';
      target.setAttribute('aria-describedby','authNote');
      targetLabel.append(make('br'),target);
      const consentLabel=make('label');
      const agree=make('input');
      agree.type='checkbox';
      consentLabel.append(agree,make('span',' 我是监护人或已获监护人同意，允许网站将'+authNames[channel]+'交给'+(sms?'阿里云':'Resend')+'发送验证码。网站保存联系方式的校验摘要用于登录，可注销账号。'));
      const send=make('button','获取验证码');
      send.type='button';
      const codeLabel=make('label','验证码');
      const code=make('input');
      code.inputMode='numeric';
      code.setAttribute('autocomplete','one-time-code');
      code.maxLength=6;
      code.placeholder='6 位数字';
      code.setAttribute('aria-describedby','authNote');
      codeLabel.append(make('br'),code);
      const submit=make('button',logged?'确认绑定':'验证并登录','primary');
      submit.type='button';
      submit.disabled=true;
      const targetRow=make('p');
      targetRow.append(targetLabel);
      const consentRow=make('p');
      consentRow.append(consentLabel);
      const codeRow=make('p');
      codeRow.append(codeLabel);
      form.append(targetRow,consentRow,send,codeRow,submit,note);

      let nonce,number,expired=false;
      function invalidate(flag){
        target.setAttribute('aria-invalid',String(flag));
        code.setAttribute('aria-invalid',String(flag));
      }
      function tickResend(){
        let seconds=resendTtl;
        send.disabled=true;
        send.textContent=seconds+' 秒后重发';
        const step=()=>{
          seconds-=1;
          if(seconds>0){send.textContent=seconds+' 秒后重发';resendTimer=later(step,1000);return;}
          send.textContent='重新获取';
          send.disabled=false;
        };
        resendTimer=later(step,1000);
      }
      async function run(verify){
        if(busy)return;
        const value=target.value.trim();
        const problem=authCheck({channel,target:value,agree:agree.checked,code:code.value,nonce,number,expired,verify});
        if(problem){invalidate(true);note.textContent=problem;return;}
        busy=true;
        const request=verify?submit:send;
        request.disabled=true;
        form.setAttribute('aria-busy','true');
        note.textContent=verify?'正在验证…':'正在发送…';
        try{
          const payload={channel,target:value,consent:true,purpose:logged?'bind':'login'};
          const result=await api(verify?'verify':'send',verify?{...payload,nonce,code:code.value}:payload);
          if(verify){
            stopTimers();
            invalidate(false);
            await init(logged?'绑定成功，两种方式均可登录同一账号。':'已登录。请核对下方存档后再保存或恢复。');
            document.querySelector('#accountCheck')?.click();
            return;
          }
          nonce=result.nonce;
          number=value;
          expired=false;
          invalidate(false);
          submit.disabled=false;
          code.value='';
          code.focus();
          note.textContent='验证码已申请，5 分钟有效。请勿转发。';
          tickResend();
          codeTimer=later(()=>{
            expired=true;
            submit.disabled=true;
            note.textContent='验证码已过期，请重新获取。';
          },codeTtl*1000);
        }catch(error){
          invalidate(true);
          note.textContent=error.message||'操作失败，请重试。';
          if(!verify)send.disabled=false;
        }finally{
          busy=false;
          form.setAttribute('aria-busy','false');
          if(verify)submit.disabled=expired;
        }
      }
      send.onclick=()=>run(false);
      submit.onclick=()=>run(true);
    }
  }

  await init();
  return {init};
}

function connectAuth(){
  const box=document.querySelector('#mobileLogin');
  if(!box||globalThis.location?.hostname!=='dunbaobao.com')return;
  const panel=box.closest('details');
  let started=false;
  const open=()=>{
    if(!panel?.open||started)return;
    started=true;
    setupAuth(box,{onSignedOut:()=>{try{localStorage.removeItem('dbb.autoStudy');}catch{}}}).catch(()=>{
      started=false;
      box.textContent='暂时无法查看登录状态，请重新展开。';
    });
  };
  panel?.addEventListener('toggle',open);
  open();
}
connectAuth();

function setupDailyHome(home){
  const growth=find('#growth');
  document.body.append(growth);
  function renderHome(){
    const show=['','#today','#growth','#sync'].includes(location.hash);
    home.hidden=!show;
    find('#homeSync').hidden=!show||!find('#homeSync').textContent;
    document.body.classList.toggle('dailyView',show);
    if(!show)return;
    const day=calendarDay(new Date());
    const t=studyTerms.indexOf(currentRange().term);
    const practice=find('#quiz').href.split('#')[0];
    dailyHome(home,t,day,sessionLog(day),practice,renderHome,i=>{
      selectTaskBook(studyTerms[i]);
      renderHome();
      home.querySelector('select').focus({preventScroll:true});
    });
  }
  window.addEventListener('hashchange',()=>{
    renderHome();
    if(location.hash==='#growth')find('#growthOpen').click();
    if(location.hash==='#today')window.scrollTo(0,0);
    else if(home.hidden)document.getElementById(location.hash.slice(1))?.scrollIntoView();
  });
  growth.addEventListener('close',()=>{
    if(['#growth','#sync'].includes(location.hash))history.replaceState(null,'','#today');
  });
  window.addEventListener('pageshow',renderHome);
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('dbb.'))renderHome();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderHome();});
  renderHome();
}
if(document.body&&typeof location!=='undefined'&&typeof dailyHome==='function'&&find('#dailyHome'))setupDailyHome(find('#dailyHome'));
