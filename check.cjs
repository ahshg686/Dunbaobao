const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function createElement() {
  return {
    value: '', children: [],
    setAttribute(key, value) { this[key] = value; },
    append(...items) { this.children.push(...items); },
    replaceChildren() { this.children = []; },
    get childElementCount() { return this.children.length; }
  };
}
const nodes = {};
const querySelector = key => nodes[key] ??= createElement();
const read = path => fs.readFileSync(path, 'utf8');
const rows = vm.runInNewContext(read('catalog.js') + '\n' + read('app.js') + '\ntools',
  {document: {createElement, querySelector}});
assert.equal(new Set(rows.map(row => row.url)).size, rows.length);
for (const row of rows) {
  const url = new URL(row.url);
  assert.equal(url.protocol, 'https:');
  assert(!url.username && !url.password);
  assert(row.subject && row.title && row.description);
}
const grid = nodes['#grid'];
assert.equal(nodes['#stage'].value, '初中');
assert(read('index.html').includes('<option selected>初中</option>'));
assert(!read('index.html').includes('初高中开源学习工具'));
assert.equal(grid.childElementCount, rows.length);
assert(read('index.html').includes('id="subjectFilters"'));
nodes['#subjectFilters'].children.find(button => button.textContent === '英语').onclick();
assert.equal(grid.childElementCount, rows.filter(row => row.subject === '英语').length);
const search = nodes['input[type=search]'];
search.value = '单词打卡';
search.oninput();
assert.equal(grid.childElementCount, 1);
const arm = nodes['#arm'];
for (const [value, expected] of [[1,'左侧下沉'], [3,'平衡了'], [5,'右侧下沉']]) {
  arm.value = value;
  arm.oninput();
  assert(nodes['#result'].textContent.includes(expected));
}
nodes['#stage'].value = '高中';
nodes['#stage'].onchange();
assert.equal(grid.childElementCount, 0);
assert.equal(nodes['#quadratic'].hidden, false);
for (const [h, sign, low, high] of [[0,1,0,4], [3,1,1,25], [1,-1,-9,0], [-3,-1,-25,-1]]) {
  nodes['#shift'].value = h;
  nodes['#sign'].value = sign;
  nodes['#shift'].oninput();
  assert(nodes['#extrema'].textContent.includes('最小值 ' + low + '（'));
  assert(nodes['#extrema'].textContent.includes('最大值 ' + high + '（'));
}
console.log(rows.length, 'links, filters and balance checks passed');

let unitCount = 0;
let topicCount = 0;
for (const grade of nodes['#grades'].children) {
  grade.onclick();
  for (const term of nodes['#terms'].children) {
    term.onclick();
    const key = grade.value + '-' + term.value;
    assert.equal(new URL(nodes['#daily'].href).searchParams.get('book'),key);
    assert.equal(nodes['#unit'].value,'');
    for(const unit of nodes['#unit'].children.slice(1)) {
      nodes['#unit'].value = unit.value;
      nodes['#unit'].onchange();
      const url = new URL(nodes['#dictionary'].href);
      assert.equal(url.searchParams.get('book'),key);
      assert.equal(url.searchParams.get('unit'),unit.value);
      assert.equal(url.hash,'#words');
      unitCount++;
    }
    for(const link of nodes['#topics'].children) {
      assert.match(link.href,/^https:\/\/(learn\.)?dunbaobao\.com\//);
      topicCount++;
    }
  }
}
assert.equal(unitCount,47);
assert(topicCount >= 28);
console.log(unitCount,'units and',topicCount,'topic links checked');

for(const [i,grade] of nodes['#grades'].children.entries()){
  grade.onclick();
  for(const [j,term] of nodes['#terms'].children.entries()){
    term.onclick();
    const [prediction,target,answer]=[[1,10,15],[2,24,18],[0,4,510],[2,3,4],[1,6,3],[0,150,4]][i*2+j];
    assert(nodes['#trial'].hidden);
    nodes['#guesses'].children[prediction].onclick();
    assert.match(nodes['#reason'].textContent,/猜对/);
    assert(nodes['#transfer'].hidden);
    nodes['#knob'].value=target;
    nodes['#knob'].oninput();
    assert(!nodes['#transfer'].hidden);
    for(const value of [999,answer]){
      nodes['#number'].value=String(value);
      nodes['#number'].select=()=>{};
      nodes['#solve'].onsubmit({preventDefault(){}});
      assert.equal(nodes['#again'].hidden,value!==answer);
    }
    nodes['#again'].onclick();
    assert(nodes['#trial'].hidden);
  }
}
assert.match(nodes['#stars'].textContent,/6 \/ 6/);

assert.equal(nodes['#shelf'].children.length,6);
assert(nodes['#shelf'].children.every(item=>item['data-earned']==='true'));
assert.match(nodes['#shelfTitle'].textContent,/全部点亮/);
const dailyLink=nodes['#daily'].href;
nodes['#shelf'].children[0].onclick();
assert.match(nodes['#theme'].textContent,/七年级上册/);
assert.equal(nodes['#daily'].href,dailyLink);
assert(nodes['#award'].hidden);

const expected=[2,1700,72,6,8,20,30,50,120,32,35,8,16,10];
const plans=vm.runInNewContext(read('catalog.js')+';dailyScience');
assert.equal(plans.length,100);
const subjects=vm.runInNewContext(read('catalog.js')+';scienceSubjects');
for(const [name,count] of Object.entries({'生活物理':25,'趣味数学':20,'神奇化学':15,'生命科学':15,'地理天文':15,'科技与人工智能':10})){
  assert.equal(subjects.filter(s=>s===name).length,count);
}
for(const row of plans.slice(14)){
  const [,choices,correct,[,,min,max,step],,model,,question,answer]=row;
  const input=Number(question.match(/为 (\d+) /)[1]);
  assert(choices[correct]&&Number.isInteger(answer)&&input>=min&&input<=max&&(input-min)%step===0);
  assert.equal(model(input),answer);
  for(let i=min;i<=max;i+=step)assert(Number.isFinite(model(i))&&model(i)>=0);
  expected.push(answer);
}
const calendar=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';({dailyIndex,calendarDay,syncDaily})',
 {document:{createElement,querySelector}});
calendar.syncDaily(new Date(2026,11,31,23,59));
const current=Number(nodes['#past'].value);
assert.equal(nodes['#past'].children.length,100);
const titles=new Set();
for(let d=current;d>current-100;d--){
  const n=calendar.dailyIndex(d);
  nodes['#past'].value=String(d);
  nodes['#past'].onchange();
  titles.add(nodes['#curiosity'].textContent);
  nodes['#predict'].children[0].onclick();
  assert(nodes['#discover'].hidden);
  const slider=nodes['#control'];
  slider.value=slider.max;
  slider.oninput();
  assert(!nodes['#discover'].hidden);
  assert(Number.isFinite(Number(nodes['#marker'].cy)));
  for(const v of [9999,expected[n]]){
    nodes['#guess'].value=String(v);
    nodes['#attempt'].onsubmit({preventDefault(){}});
    assert.equal(nodes['#restart'].hidden,v!==expected[n]);
  }
}
assert.equal(titles.size,100);
assert.match(nodes['#scienceStatus'].textContent,/100 题/);
calendar.syncDaily(new Date(2027,0,1,0,1));
assert.equal(Number(nodes['#past'].value),current+1);
assert.match(nodes['#scienceStatus'].textContent,/100 题/);
assert(nodes['#observe'].hidden);
console.log('100 science questions, retries, archive and calendar rollover OK');

const mapRegions=vm.runInNewContext(read('catalog.js')+';regions');
assert.equal(mapRegions.length,6);
const puzzles=vm.runInNewContext(read('catalog.js')+';treasures');
assert.equal(puzzles.length,mapRegions.length);
const ids=new Set();
let earnedStations=0;
for (const [i,area] of mapRegions.entries()){
  nodes['#regions'].children[i].onclick();
  assert.equal(area.stops.length,3);
  for(const [j,stop] of area.stops.entries()){
    ids.add(stop[0]);
    nodes['#stops'].children[j].onclick();
    assert.match(nodes['#mapLab'].href,/^https:\/\/(learn\.)?dunbaobao\.com\//);
    assert.equal(nodes['#mapQuestion'].textContent,stop[3]);
    nodes['#mapChoices'].children[(stop[5]+1)%3].onclick();
    assert(nodes['#mapNext'].hidden);
    nodes['#mapChoices'].children[stop[5]].onclick();
    assert(!nodes['#mapNext'].hidden);
    assert.equal(parseInt(nodes['#atlasCount'].textContent),++earnedStations);
    nodes['#mapNext'].onclick();
  }
  assert.equal(nodes['#regions'].children[i]['data-lit'],'true');
  nodes['#loot'].children[i].onclick();
  assert.equal(nodes['#vault'].hidden,false);
  const [icon,title,question,choices,right,hint]=puzzles[i];
  assert.equal(nodes['#vaultQuestion'].textContent,question);
  nodes['#keys'].children[(right+1)%choices.length].onclick();
  assert.equal(nodes['#clue'].textContent,hint);
  assert.equal(nodes['#takeHome'].hidden,true);
  nodes['#keys'].children[right].onclick();
  assert(nodes['#vaultQuestion'].textContent.includes(title));
  assert.equal(nodes['#takeHome'].hidden,false);
  const gift=['几何领结','彩虹窗','晶石摆件','分享苹果','月牙灯','编织地毯'][i];
  assert(nodes['#takeHome'].textContent.includes(gift));
  assert.equal(nodes['#clue'].textContent.includes('极光天幕'),i===5);
  nodes['#loot'].children[i].onclick();
  assert.equal(nodes['#keys'].children.length,0);
}
assert.equal(nodes['#lootCount'].textContent,'🏆 六科探险家');
assert.equal(ids.size,18);
assert.match(nodes['#atlasCount'].textContent,/18 \/ 18 站 · 6 枚徽章/);
console.log('Six regions, 18 stops, hints, links and badges OK');

const weekContext={document:{createElement,querySelector},localStorage:{getItem:key=>key==='dbb.week'?JSON.stringify({20458:{a:true},20451:{a:true,b:true}}):null}};
const report=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';weekReport',weekContext);
assert.equal(report(20458,false).reduce((sum,d)=>sum+d.tasks,0),1);
assert.equal(report(20458,true).reduce((sum,d)=>sum+d.tasks,0),2);
assert.equal(report(20458,false).length,7);
assert.equal(vm.runInNewContext(read('catalog.js')+';homepageQR.every(row=>/^[01]{37}$/.test(row)) && homepageQR.length===37'),true);
console.log('Weekly activity boundaries and QR dimensions OK');

const linksTest=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';({scienceLinks,linkedDay,dailyIndex})',
 {document:{createElement,querySelector}});
assert.equal(new Set(linksTest.scienceLinks.map(card=>card.id)).size,100);
for(const [index,card] of linksTest.scienceLinks.entries()){
  assert.equal(card.url,'https://dunbaobao.com/?science='+card.id+'#science');
  assert(card.rows.every(row=>row.length===card.rows.length));
  for(let day=20400;day<20431;day++){
    const selected=linksTest.linkedDay(day,card.id);
    assert(selected<=day && selected>day-100);
    assert.equal(linksTest.dailyIndex(selected),index);
  }
}
assert.equal(linksTest.linkedDay(20400,'invalid'),20400);
console.log('100 permanent links across 31 calendar days OK');

const pages=require('./pages.cjs')(read('catalog.js'));
const sitemap=pages['/open/sitemap.xml'];
assert.equal((sitemap.match(/<loc>/g)||[]).length,149);
for(const [key,html] of Object.entries(pages)){
  if(!key.startsWith('/open/learn/'))continue;
  assert(html.includes('rel="canonical" href="https://dunbaobao.com'+key+'"'));
  assert(sitemap.includes('<loc>https://dunbaobao.com'+key+'</loc>'));
  assert(html.includes('<h1>'));
  if(key!=='/open/learn/')assert(html.includes('查看答案和原因'));
}
nodes['#lookupText'].value='杠杆';
nodes['#lookupText'].oninput();
assert(nodes['#matches'].children.some(el=>el.href?.endsWith('/seesaw')));
console.log('139 lesson pages, directory, search and sitemap OK');

const labs=vm.runInNewContext(read('catalog.js')+';campLabs');
assert.equal(new Set(labs.map(row=>row[0])).size,21);
const settings=[12,3,1050,6,60,25,102,5,4,8,6,7,5,40,140,44,7,13,25,45,6];
assert(nodes['#certificate'].hidden);
for(const [index,lab] of labs.entries()){
  const [,,,,min,max,step,,,model,target,,correct]=lab;
  const v=settings[index];
  assert(v>=min&&v<=max&&(v-min)%step===0);
  assert(Math.abs(model(v)-target)<1e-7);
  assert.equal(nodes['#campName'].textContent,lab[0]);
  nodes['#campPredict'].children[1].onclick();
  assert(nodes['#campExplain'].hidden);
  nodes['#campInput'].value=v;
  nodes['#campInput'].oninput();
  assert(!nodes['#campExplain'].hidden);
  nodes['#campReasons'].children[1-correct].onclick();
  assert(nodes['#campFinish'].hidden);
  nodes['#campReasons'].children[correct].onclick();
  assert(!nodes['#campFinish'].hidden);
  assert.equal(nodes['#certificate'].hidden,index!==20);
  if(index!==20)nodes['#campNext'].onclick();
}
assert.equal(nodes['#campCount'].textContent,'21 / 21');
console.log('21 camp experiments, retry and certificate gate OK');

const pet=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+'\n;petProgress',{document:{createElement,querySelector}});
const egg={rounds:4,labs:8};
assert.equal(pet(egg,4,8,0).points,0);
assert.equal(pet(egg,4,8,0,18).points,18);
assert.equal(pet(egg,5,8,0).points,9);
assert.equal(pet(egg,4,11,0).points,9);
assert.equal(pet(egg,4,8,9).points,9);
assert.equal(pet(egg,5,9,1).stage,0);
assert.equal(pet(egg,14,8,0).stage,0);
egg.hatched=true;
assert.equal(pet(egg,14,8,0).stage,4);
assert.equal(pet(egg,4,8,36).goal,90);
for(const [n,stage] of [[9,1],[17,1],[18,2],[35,2],[36,3],[89,3],[90,4],[200,4]]){
  assert.equal(pet(egg,4,8,n).stage,stage);
}
console.log('Egg, hatch and accessories passed');

const tasksForDay=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';dailyTasks',{document:{createElement,querySelector}});
const study={day:100,total:4,queue:[]};
assert(tasksForDay(100,study,9,{'实验营-2':true},true,true,false).tasks.every(row=>row[1]));
assert(tasksForDay(101,study,0,{},true,false,true).tasks.every(row=>!row[1]));
assert(tasksForDay(100,{...study,total:0},0,{},false,false,false).tasks[1][1]);
assert(!tasksForDay(100,{...study,queue:['cat']},0,{},false,false,false).tasks[1][1]);
console.log('Daily hub, reduced word load and rollover passed');

const accept=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';acceptStudy',{document:{createElement,querySelector}});
const snapshot={kind:'study-report',day:123,since:0,tasks:{'7-1':{n:2,total:15,done:false}},counts:{123:{n:16,points:15}}};
assert.equal(accept(snapshot,123,0).counts[123].points,15);
assert.equal(accept(snapshot,124,0),null);
assert.equal(accept(snapshot,123,5),null);
snapshot.counts[123].points=16;
assert.equal(accept(snapshot,123,0),null);
console.log('Textbook date, adoption and reward cap checked');

snapshot.counts[123].points=15;
snapshot.reviews={'7-1':{active:3,due:1}};
assert.equal(accept(snapshot,123,0).reviews['7-1'].due,1);
snapshot.reviews['7-1'].due=4;
assert.equal(accept(snapshot,123,0),null);

const focusMode=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';practiceFocus',{document:{createElement,querySelector}});
assert.equal(focusMode([[0,1],[2,3],[0,0],[5,5]]),-1);
assert.equal(focusMode([[0,1],[4,5],[6,10],[5,5]]),2);
const parentLines=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';parentWeek()',{document:{createElement,querySelector}});
assert(parentLines.length>=5,'家长周报至少五行');
assert(/学习周报$/.test(parentLines[0]));
assert(parentLines[1].startsWith('每日足迹：'));
assert(parentLines.some(line=>line.includes('人教版六册单词')));
assert.equal(parentLines.at(-1).startsWith('下周计划'),true);
{ // 整册、单元、中考词三条进度要能合成一份周报，同一个词不重复计数
  const now=new Date(),today=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
  const data={
    'dbb.open.v1.初中':JSON.stringify({days:3,history:{apple:{passes:5,hard:false},banana:{passes:1,hard:true,due:today-1}}}),
    'dbb.open.v1.初中.0':JSON.stringify({days:1,history:{apple:{passes:2,hard:true,due:today+1},'moon cake':{passes:5,hard:false}}}),
    'dbb.open.v1.初中#zk':JSON.stringify({days:2,history:{ability:{passes:5,hard:false},abroad:{passes:2,hard:true,due:today-2}}}),
    'dbb.week':JSON.stringify({[today]:{reading:2}}),
  };
  const store={data,get length(){return Object.keys(this.data).length;},key(i){return Object.keys(this.data)[i];},getItem(k){return this.data[k]??null;},setItem(k,v){this.data[k]=v;}};
  const lines=vm.runInNewContext(read('catalog.js')+'\n'+read('wordmeta.js')+'\n'+read('app.js')+';parentWeek()',{document:{createElement,querySelector},localStorage:store,Date,Math,JSON,Object,Array,String,Number,Boolean,Set,Map,parseInt,parseFloat,isNaN});
  const decks=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';englishDecks()',{document:{createElement,querySelector},localStorage:store});
  assert.equal(decks.length,3,'应识别出三条英语进度');
  assert.equal(decks.filter(d=>d.zk).length,1);
  const merged=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';wordMerge(englishDecks())',{document:{createElement,querySelector},localStorage:store});
  assert.equal(Object.keys(merged).length,5,'同一个词只算一次');
  assert.equal(merged.apple.passes,5,'同一词取最高通过次数');
  const wordLine=lines.find(line=>line.includes('人教版六册单词'));
  assert(wordLine.includes('已学 5 个'),'已学词数应为 5：'+wordLine);
  assert(wordLine.includes('通过五次复习 2 个'),'掌握词数应为 2：'+wordLine);
  assert(lines.some(line=>line.includes('单元进度：')&&line.includes('七上')),'应给出单元进度：'+lines.join(' | '));
  const zkLine=lines.find(line=>line.includes('中考高频词'));
  assert(zkLine&&zkLine.includes('已练 2 个'),'应给出中考词进度：'+zkLine);
  assert(zkLine.includes('全册共 560 个'),'应说明中考词总量：'+zkLine);
  assert(!lines.join('').includes('undefined')&&!lines.join('').includes('NaN'),'周报不应出现 undefined 或 NaN');
  // 有单元词到期时要点名先复习
  store.data['dbb.open.v1.初中.0']=JSON.stringify({days:1,history:{apple:{passes:2,hard:true,due:today-1},'moon cake':{passes:5,hard:false}}});
  const dueLines=vm.runInNewContext(read('catalog.js')+'\n'+read('wordmeta.js')+'\n'+read('app.js')+';parentWeek()',{document:{createElement,querySelector},localStorage:store,Date,Math,JSON,Object,Array,String,Number,Boolean,Set,Map,parseInt,parseFloat,isNaN});
  assert(dueLines.some(line=>line.includes('到期最多的是 七上')),'单元词到期时要点名：'+dueLines.join(' | '));
}
console.log('Parent weekly report text passed');
{ // 学习记录导出与导入：只处理 dbb.* 键，坏文件要拒绝
  const [backupData,restoreData]=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';[backupData,restoreData]',{document:{createElement,querySelector}});
  const makeStore=(data={})=>({data,get length(){return Object.keys(this.data).length;},key(i){return Object.keys(this.data)[i];},getItem(k){return this.data[k]??null;},setItem(k,v){this.data[k]=v;}});
  const source=makeStore({'dbb.daily':'{"1":[0]}','dbb.open.v1.初中':'{"days":2}','someone.else':'keep'});
  const dump=backupData(source);
  assert.equal(dump.v,1);
  assert.deepEqual(Object.keys(dump.records).sort(),['dbb.daily','dbb.open.v1.初中'],'只导出本站记录');
  const target=makeStore();
  const restored=restoreData(JSON.stringify(dump),target);
  assert.equal(restored.ok,true);
  assert.equal(restored.count,2);
  assert.equal(target.data['dbb.daily'],'{"1":[0]}');
  assert.equal(restoreData('不是 JSON',target).ok,false);
  assert.equal(restoreData(JSON.stringify({v:2,records:{}}),target).ok,false);
  assert.equal(restoreData(JSON.stringify({v:1,records:null}),target).ok,false);
  const ignored=makeStore();
  assert.equal(restoreData(JSON.stringify({v:1,records:{'other.key':'x','dbb.bad':7}}),ignored).count,0,'非本站键与非字符串值都不写入');
  assert.equal(Object.keys(ignored.data).length,0);
  assert(backupData(makeStore()).records,'空记录也能导出成合法备份');
  console.log('Learning record backup and restore passed');
}
snapshot.reviews={};
snapshot.weekly={123:{words:4,mastered:1,scores:[[1,2],[0,0],[0,0],[1,1]],days:{123:3}}};
const monday=123-(new Date(123*86400000).getUTCDay()+6)%7;
snapshot.weekly={[monday]:snapshot.weekly[123]};
assert.equal(accept(snapshot,123,0).weekly[monday].mastered,1);
snapshot.weekly[monday].days[123]=5;
assert.equal(accept(snapshot,123,0),null);
console.log('Weekly totals and minimum sample size passed');
const homeIds=[...read('index.html').matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
assert.equal(new Set(homeIds).size,homeIds.length);
console.log('Homepage identifiers are unique');
const starsForDay=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';starProgress',{document:{createElement,querySelector}});
const historyStars={};
for(let n=1;n<=8;n++){
  const day=n*2;
  assert.equal(starsForDay(historyStars,day,false).points,(n-1)*3);
  const reward=starsForDay(historyStars,day,true);
  assert.equal(reward.earned,true);
  assert.equal(reward.next?.[0],[1,3,7].find(goal=>goal>n));
  historyStars[day]=true;
  assert.equal(starsForDay(historyStars,day,true).earned,false);
  assert.equal(starsForDay(historyStars,day,true).points,n*3);
}
console.log('Daily stars, rest days, milestones and duplicate prevention passed');
const [balanceTrip,cityList]=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';[travelBalance,travelCities]',{document:{createElement,querySelector}});
assert.equal(new Set(cityList.map(row=>row[0])).size,34);
for(const row of cityList)assert(row[3][row[4]]&&row[5]&&row[6]);
assert.equal(balanceTrip({},{},[]).energy,1);
const passport={days:{50:true},cards:{北京:true}};
const tripDays=[{day:51,active:true},{day:52,active:false}];
const tally=balanceTrip(passport,{50:true,51:true},tripDays);
assert.equal(tally.energy,2);
assert.equal(tally.count,1);
assert.equal(balanceTrip({...passport,days:tally.stamps},{},[]).energy,2);
console.log('City prompts, travel days, overlapping rewards and retained energy passed');
const tiles=vm.runInNewContext(read('catalog.js')+';travelTiles');
assert.equal(tiles.length,cityList.length);
for(const key of [0,1])assert.equal(new Set(tiles.map(tile=>tile[key])).size,34);
assert.equal(new Set(tiles.map(tile=>tile.slice(2).join(','))).size,34);
for(const tile of tiles)assert(tile.slice(2).every(n=>Number.isInteger(n)&&n>=1&&n<=9));
for(const row of cityList)assert(row[9]?.startsWith('M')&&row[3].length===3);
const oldCities=['北京','西安','杭州','桂林','成都','敦煌','上海','哈尔滨'];
const legacy=balanceTrip({cards:Object.fromEntries(oldCities.map(c=>[c,true])),days:Object.fromEntries(oldCities.map((_,i)=>[i,true]))},{},[]);
assert.equal(legacy.count,8);
assert.equal(legacy.energy,1);
console.log('34 travel tiles, city scenes and legacy album migration passed');
const [parseFile,mergeFile]=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';[readStudyFile,mergeStudyFile]',{document:{createElement,querySelector}});
const baseStudy={format:'dbb-study-1',daily:{21000:[0]},review:{},stars:{},labs:[2]};
const extraStudy={...baseStudy,daily:{21000:[0,1],21001:[1]},labs:[2,3]};
assert.equal(mergeFile(baseStudy,parseFile(extraStudy,21001)).daily[21000].length,2);
assert.equal(mergeFile(baseStudy,{...extraStudy,daily:{21000:[1,1]}}).conflicts,1);
assert.throws(()=>parseFile({...baseStudy,daily:{21000:[5]}},21001));
assert.throws(()=>parseFile({...baseStudy,labs:[-1]},21001));
console.log('Study backup validation and conflict handling passed');
const missingProgressCheck=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';missingProgress',{document:{createElement,querySelector}});
const withBooks={...baseStudy,books:{'7-1':{days:1,history:{pen:{}},task:{names:['pen'],status:['known']}}}};
assert(!missingProgressCheck(withBooks,withBooks));
assert(missingProgressCheck(withBooks,{...withBooks,books:{}}));
assert(missingProgressCheck(withBooks,{...withBooks,daily:{21000:[1]}}));
assert(missingProgressCheck(withBooks,{...withBooks,books:{'7-1':{days:1,history:{pen:{}},task:{names:['pen'],status:[]}}}}));
console.log('Cloud overwrite guard passed');
const autoMatchesTest=vm.runInNewContext(read('catalog.js')+'\n'+read('app.js')+';autoMatches',{document:{createElement,querySelector}});
const autoAuth={device:'A',revision:'v1'};
assert(autoMatchesTest(autoAuth,{...autoAuth,role:'student'}));
for(const change of [{device:'B'},{revision:'v2'},{role:'parent'},{role:'guest'},{revision:''}]){
  assert(!autoMatchesTest(autoAuth,{...autoAuth,role:'owner',...change}));
}
const withExpired={...withBooks,review:{'21000-1':{passes:3,due:21004}}};
assert(missingProgressCheck(withExpired,withBooks,21059));
assert(!missingProgressCheck(withExpired,withBooks,21060));
console.log('Auto-save device, role, revision and review retention checks passed');
const [stats,priority,drill]=vm.runInNewContext(read('catalog.js')+';[subjectReport,studyPriority,subjectDrill]',{});
const exam={};
for(const day of [21000,21001])exam[day]=vm.runInNewContext(read('catalog.js')+';dailyDeck('+day+',dailyScience)',{}).map((q,i)=>i%3===1?(q[2]+1)%q[1].length:q[2]);
assert.equal(priority(stats(exam,21000,21000)),undefined);
assert.equal(priority(stats(exam,21000,21001)).name,'数学');
for(let i=0;i<3;i++)assert.equal(drill(21000,i).length,3);
console.log('First-attempt summaries, minimum samples and subject drills passed');

const scopedStudy={...baseStudy,daily:{21000:[0,3]},scopes:{21000:'7-1:0:0'}};
assert.equal(parseFile(scopedStudy,21001).daily[21000][1],3);
assert.throws(()=>parseFile({...scopedStudy,scopes:{21000:'7-1:40:33'}},21001));
assert.equal(mergeFile(baseStudy,scopedStudy).conflicts,1);
assert.equal(mergeFile({...baseStudy,daily:{}},scopedStudy).scopes[21000],'7-1:0:0');
console.log('Scoped archive, four-choice math and legacy conflicts passed');

{
 const s={date:21000,mode:'listen',range:'7-1:0:0',answers:[[0,true]]};
 const k='b'.repeat(32),old={...baseStudy,sessions:{[k]:s}};
 const merged=mergeFile(baseStudy,parseFile(old,21001));
 assert.equal(merged.sessions[k].mode,'listen');
 assert.equal(Object.keys(mergeFile(merged,old).sessions).length,1);
 assert.throws(()=>parseFile({...old,sessions:{[k]:{...s,answers:[[0,'secret']]}}},21001));
 assert(missingProgressCheck({...withBooks,sessions:old.sessions},withBooks));
 console.log('Study sessions restore, deduplication and cloud overwrite protection passed');
}

for(const [type,n] of [['poem',9],['grammar',12]]){
 for(let i=0;i<n;i++){
   const url='/open/learn/'+type+'-'+i;
   assert(pages['/open/learn/'].includes(url+'"'));
   assert(pages[url].includes('/open/practice.html#'+(type==='poem'?'verse':'grammar')+'-'+i+'"'));
 }
}
for(const [mode,n] of [['verse',4],['grammar',3],['calc',5],['lab',1]]){
 const k='a'.repeat(32),s={date:21000,mode,range:'7-1:0:0',answers:Array.from({length:n},(_,i)=>[i,true])};
 const incoming={...baseStudy,sessions:{[k]:s}};
 assert.equal(mergeFile(baseStudy,parseFile(incoming,21001)).sessions[k].mode,mode);
 assert.throws(()=>parseFile({...baseStudy,sessions:{[k]:{...s,answers:[[9900,true]]}}},21001));
}
console.log('21 topic links and four-mode archive compatibility passed');
