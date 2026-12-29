const assert = require('node:assert/strict');
const {schedule,record,examples,calculate,matches,unitLookup} = require('./practice.js');
for (const group of Object.values(examples).filter(g => typeof g === 'string')) {
  const words = group.split('|').map(pair => pair.split(' ')[0]);
  assert.equal(new Set(words).size,words.length);
  const old = {day:1,total:10,history:{[words[0]]:{}},queue:words.slice(1,10)};
  schedule(old,words,1);
  assert.equal(old.total,15);
  assert.deepEqual(old.queue,words.slice(1,15));
  const done = {day:1,total:10,queue:[],history:{}};
  schedule(done,words,1);
  assert.equal(done.total,10);
  assert.deepEqual(done.queue,[]);
  const state = {days:0,history:{}};
  schedule(state,words,1);
  assert.equal(state.queue.length,15);
  record(state,false);
  schedule(state,words,1);
  assert.equal(state.queue.length,14);
  while(state.queue.length) record(state,true);
  assert.equal(state.days,1);
  schedule(state,words,2);
  assert.equal(state.queue[0],words[0]);
  assert.equal(state.queue.length,15);
  assert.equal(new Set(state.queue).size,15);
  const fresh = words.slice(15,27);
  assert.deepEqual(state.queue.slice(15-fresh.length),fresh);
  if (group === examples.初中) assert.equal(fresh.length,12);
  record(state,true);
  const h = state.history[words[0]];
  assert.equal(h.due,4);
  schedule(state,words,4);
  record(state,false);
  assert.equal(h.passes,0);
  assert.equal(h.misses,2);
  assert.equal(h.due,5);
  for (const [day,next] of [[5,7],[7,11],[11,18],[18,33],[33,null]]) {
    schedule(state,words,day);
    assert.equal(state.queue[0],words[0]);
    record(state,true);
    assert.equal(h.due,next);
  }
  assert.equal(h.hard,false);
  schedule(state,words,60);
  assert(!state.queue.includes(words[0]));
}
{ // 人教版（2024）七上词表与单元反查
  const pairs = examples.初中.split('|').map(pair => pair.split(' '));
  assert(pairs.length >= 150, '初中词表至少 150 词');
  for (const [word, meaning] of pairs) {
    assert.match(word, /^[A-Za-z]+$/, '词条只收单词，不含空格或短语：' + word);
    assert(meaning && !meaning.includes(' '), '释义必须紧跟词后：' + word);
  }
  assert.equal(new Set(pairs.map(pair => pair[0])).size, pairs.length, '词表不应重复');
  assert.equal(examples.juniorUnits.reduce((n, unit) => n + unit[1], 0), pairs.length, '单元词数之和应等于词表长度');
  assert(examples.juniorUnits.every(unit => unit[0] && unit[1] > 0));
  const unitOf = unitLookup('初中', pairs.map(pair => pair[0]));
  assert.equal(unitOf('bell'), '人教版七上 · Starter Unit 1 Hello!');
  assert.equal(unitOf('need'), '人教版七上 · Starter Unit 2 Keep Tidy!');
  assert.equal(unitOf('carrot'), '人教版七上 · Starter Unit 3 Welcome!');
  assert.equal(unitOf('classmate'), '人教版七上 · Unit 1 You and Me');
  assert.equal(unitOf('knee'), "人教版七上 · Unit 2 We're Family!");
  assert.equal(unitOf('locker'), '人教版七上 · Unit 3 My School');
  assert.equal(unitOf('scientist'), '人教版七上 · Unit 4 My Favourite Subject');
  assert.equal(unitOf('wildlife'), '人教版七上 · Unit 5 Fun Clubs');
  assert.equal(unitOf('prepare'), '人教版七上 · Unit 6 A Day in the Life');
  assert.equal(unitOf('chocolate'), '人教版七上 · Unit 7 Happy Birthday');
  assert.equal(unitOf('duckling'), '人教版七下 · Unit 8 Once upon a Time');
  assert.equal(unitOf('fox'), '人教版七下 · Unit 1 Animal Friends');
  assert.equal(unitOf('diary'), '人教版七下 · Unit 7 A Day to Remember');
  assert.equal(examples.juniorUnits.filter(unit => unit[2] === '七下').length, 8);
  assert.equal(examples.juniorUnits.filter(unit => unit[2] === '八上').length, 8);
  assert.equal(unitOf('landslide'), '');
  assert.equal(unitOf('ancient'), '人教版八上 · Unit 1 Happy Holiday');
  assert.equal(unitOf('biscuit'), '人教版八上 · Unit 2 Home Sweet Home');
  assert.equal(unitOf('outgoing'), '人教版八上 · Unit 3 Same or Different?');
  assert.equal(unitOf('cheetah'), '人教版八上 · Unit 4 Amazing Plants and Animals');
  assert.equal(unitOf('tablespoon'), '人教版八上 · Unit 5 What a Delicious Meal!');
  assert.equal(unitOf('essay'), '人教版八上 · Unit 6 Plan for Yourself');
  assert.equal(unitOf('pilot'), '人教版八上 · Unit 7 When Tomorrow Comes');
  assert.equal(unitOf('rehearsal'), "人教版八上 · Unit 8 Let's Communicate!");
  assert.equal(unitOf('yoga'), '人教版八下 · Unit 1 Time to Relax');
  assert.equal(unitOf('dentist'), '人教版八下 · Unit 2 Stay Healthy');
  assert.equal(unitOf('forgive'), '人教版八下 · Unit 3 Growing Up');
  assert.equal(unitOf('waterfall'), '人教版八下 · Unit 4 The Wonders of Nature');
  assert.equal(unitOf('typhoon'), "人教版八下 · Unit 5 Nature's Temper");
  assert.equal(unitOf('blouse'), '人教版八下 · Unit 6 Crossing Cultures');
  assert.equal(unitOf('detective'), '人教版八下 · Unit 7 A Good Read');
  assert.equal(unitOf('charity'), '人教版八下 · Unit 8 Making a Difference');
  assert.equal(examples.juniorUnits.filter(unit => unit[2] === '八下').length, 8);
  assert.equal(unitOf('flashcard'), '人教版九上 · Unit 3 Smart Learning');
  assert.equal(unitOf('telescope'), '人教版九上 · Unit 6 Beyond Earth');
  assert.equal(unitOf('rhythm'), '人教版九上 · Unit 7 Feel the Rhythm');
  assert.equal(examples.juniorUnits.filter(unit => unit[2] === '九上').length, 8);
  assert.equal(unitOf('mooncake'), "人教版九下 · Unit 1 Let's Celebrate!");
  assert.equal(unitOf('artefact'), '人教版九下 · Unit 2 A Look into the Past');
  assert.equal(unitOf('porcelain'), '人教版九下 · Unit 3 A Taste of Art');
  assert.equal(unitOf('landfill'), '人教版九下 · Unit 4 Reduce, Reuse, Recycle');
  assert.equal(unitOf('yearbook'), '人教版九下 · Unit 5 Open to New Beginnings');
  assert.equal(examples.juniorUnits.filter(unit => unit[2] === '九下').length, 5);
  assert.equal(unitOf('notaword'), '');
  assert.equal(unitLookup('高中', ['hypothesis'])('hypothesis'), '');
  assert(require('node:fs').readFileSync(__dirname + '/practice.html', 'utf8').includes('共 ' + pairs.length + ' 个单词'), '页面文案的词数应与词表一致');
  const {wordMeta} = require('./wordmeta.js');
  const words = pairs.map(pair => pair[0]);
  assert.equal(Object.keys(wordMeta).length, words.length, '音标库应覆盖全部单词');
  for (const word of words) {
    const row = wordMeta[word];
    assert(Array.isArray(row) && row.length === 3, word + ' 的音标记录格式不对');
    assert(row[0] === '' || (/^[^\d\u4e00-\u9fa5]+$/.test(row[0]) && /[a-zæɑɒɔəɜɪʊʌθðʃʒŋ]/i.test(row[0])), word + ' 的音标含异常字符：' + row[0]);
    assert(row[1] >= 0 && row[1] <= 5 && Number.isInteger(row[1]), word + ' 的柯林斯星级应为 0–5');
    assert(row[2] === 0 || row[2] === 1, word + ' 的中考标记应为 0/1');
  }
  const phonetics = words.filter(word => wordMeta[word][0]);
  const zhongkao = words.filter(word => wordMeta[word][2] === 1);
  assert(phonetics.length > words.length * 0.95, '有音标的词应占绝大多数：' + phonetics.length);
  assert(zhongkao.length > 450, '中考词标记应覆盖多数常用词：' + zhongkao.length);
  assert(zhongkao.includes('ability') && !zhongkao.includes('ginkgo'), '中考词的取舍应与词库一致');
  assert(require('node:fs').readFileSync(__dirname + '/practice.html', 'utf8').includes('wordmeta.js'), '练习页应加载音标数据');
  console.log(pairs.length,'个人教版七上七下单词、',examples.juniorUnits.length,'个单元映射通过，',phonetics.length,'词有音标、',zhongkao.length,'词标为中考');
}
for (const [op,answer] of [['＋','10/12'],['−','-1/6'],['×','1/6'],['÷','2/3']]) {
  const result = calculate(1,3,op,1,2);
  assert.equal(matches(answer,result),true);
  assert.equal(matches('3',result),false);
  for (const input of ['1/0','', '3.14','1/-2']) assert.equal(matches(input,result),null);
}
assert(matches('0',calculate(1,2,'−',2,4)));
console.log('Both decks, schedule, mastery and all four operators passed');

const {pairDeck}=require('./practice.js');
const [science,labs]=require('node:vm').runInNewContext(
  require('node:fs').readFileSync(__dirname+'/catalog.js','utf8')+';[dailyScience,campLabs]');
for (let topic=0;topic<4;topic++) {
  for (let n=0;n<50;n++) {
    const deck=pairDeck(topic,science,labs);
    assert.equal(new Set(deck.map(q=>q[0])).size,5);
    for (const [question,choices,answer,why] of deck) {
      assert(question && why && choices[answer]);
      assert.equal(new Set(choices).size,2);
      if (topic===3) {
        const [c,a,b]=question.match(/\d+/g).map(Number);
        assert.equal(Number(choices[answer]),c-a*b);
      }
    }
  }
}
console.log('Four pair decks passed');

const {dailyDeck}=require('./practice.js');
const {mathBank,mathUnits}=require('./catalog.js');
assert.equal(mathUnits.length,34);
assert.deepEqual(mathUnits.slice(19,25),['三角形的证明','不等式与不等式组','图形的平移与旋转','因式分解','分式与分式方程','平行四边形'],'八下六章顺序应与北师大版一致');
assert.deepEqual(mathUnits.slice(25,31),['特殊平行四边形','一元二次方程','图形的相似','投影与视图','二次函数','概率的进一步认识'],'九上六章应按北师大版 2026 新教材顺序排列');
assert.deepEqual(mathUnits.slice(31),['直角三角形的边角关系','反比例函数','圆'],'九下三章应按新教材顺序排列（二次函数已上移九上）');
assert.equal(new Set(mathBank.map(row=>row[2])).size,mathBank.length);
for(const [unit,point,q,opts,key,why] of mathBank){
  assert(Number.isInteger(unit)&&unit>=0&&unit<mathUnits.length);
  assert(point&&q&&why&&why.length>=10);
  assert.equal(opts.length,4);
  assert.equal(new Set(opts).size,4);
  assert(Number.isInteger(key)&&key>=0&&key<4);
}
for(const unit of mathUnits.keys()){
  assert(mathBank.filter(row=>row[0]===unit).length>=8,'每章至少 8 题');
}
console.log(mathBank.length,'math items across',mathUnits.length,'units checked');
const seenMath=new Set();
for(let d=20000;d<20365;d++){
  const deck=dailyDeck(d,science);
  assert.deepEqual(deck,dailyDeck(d,science));
  assert.equal(new Set(deck.map(q=>q[0])).size,9);
  deck.forEach(([q,opts,key,why],i)=>{
    assert(why && opts[key] && opts[0]!==opts[1]);
    if(i%3===0)assert(examples.初中.split('|').includes(q+' '+opts[key]));
    if(i%3===1){
      const row=mathBank.find(row=>row[2]===q);
      assert(row,'数学题应来自题库');
      assert.equal(opts.length,4);
      assert.deepEqual(opts.slice().sort(),row[3].slice().sort(),'选项应是题库选项的重新排列');
      assert.equal(opts[key],row[3][row[4]],'正确选项应指向题库答案');
      assert.equal(deck[i][4],mathUnits[row[0]]+' · '+row[1]);
      seenMath.add(q);
    }
    if(i%3===2){
      const row=science.find(row=>row[0]===q);
      assert.equal(row[1][row[2]],opts[key]);
    }
  });
  assert.equal(new Set([deck[1],deck[4],deck[7]].map(card=>card[4].split(' · ')[0])).size,3,'每天三题分属不同章节');
}
assert.equal(seenMath.size,mathBank.length,'一年内覆盖全部数学题库');
console.log('365 daily decks verified');
{ // 章节专练：只出本章题，选项重排后答案跟着走
  const {unitDeck}=require('./practice.js');
  for(const unit of mathUnits.keys()){
    const deck=unitDeck(unit,7,mathBank,mathUnits);
    assert.equal(deck.length,8,'每章专练 8 题');
    assert.equal(new Set(deck.map(row=>row[0])).size,deck.length,'专练不重复出同一道题');
    for(const [q,opts,key,why,point] of deck){
      const row=mathBank.find(row=>row[2]===q);
      assert(row,'专练题应来自题库');
      assert.equal(row[0],unit,'专练只出所选章节');
      assert.deepEqual(opts.slice().sort(),row[3].slice().sort(),'专练选项应是题库选项的重新排列');
      assert.equal(opts[key],row[3][row[4]],'专练正确选项应指向题库答案');
      assert.equal(point,mathUnits[unit]+' · '+row[1]);
      assert(why&&why.length>=10);
    }
    assert.deepEqual(unitDeck(unit,7,mathBank,mathUnits),deck,'同一 seed 的专练结果固定');
    assert.notDeepEqual(unitDeck(unit,8,mathBank,mathUnits).map(row=>row[0]),deck.map(row=>row[0]),'不同 seed 应换一批题');
  }
  console.log('Chapter drills across',mathUnits.length,'units checked');
  const page=require('node:fs').readFileSync(__dirname+'/practice.html','utf8');
  for(const id of ['unitPick','unitGo'])assert(page.includes('id="'+id+'"'),'章节专练的 '+id+' 应存在于练习页');
}
const {dailyReview,reviewResult}=require('./catalog.js');
const answers=dailyDeck(21000,science).map((row,i)=>i<3?(row[2]+1)%row[1].length:row[2]);
const original={21000:answers};
const retries={};
const due=day=>dailyReview(original,retries,day);
assert.equal(due(21000).pending.length,3);
for(const q of due(21000).pending)retries[q.id]=reviewResult(21000,0,true);
assert.equal(due(21000).later,3);
for(const q of due(21001).pending)retries[q.id]=reviewResult(21001,1,true);
assert.equal(due(21003).pending.length,0);
for(const q of due(21004).pending)retries[q.id]=reviewResult(21004,2,q.i!==0);
assert.equal(due(21004).done,2);
assert.equal(due(21004).pending[0].passes,0);
console.log('Independent retries, next day, three-day follow-up and reset passed');

{
 const c=require('./catalog.js');
 for(const term of c.studyTerms){
  const r=c.termRange(term);
  for(let ma=r.start;ma<=r.end;ma++){
   for(let en=r.first;en<=r.last;en++){
    const range=c.parseRange([term,en,ma].join(':'));
    const offset=n=>c.juniorUnits.slice(0,n).reduce((s,u)=>s+u[1],0);
    const pool=new Set(c.juniorExamples.split('|').slice(offset(r.first),offset(en+1)).map(x=>x.split(' ')[0]));
    for(let day=21000;day<21014;day++){
     const deck=c.dailyDeck(day,science,range);
     assert.equal(new Set(deck.map(q=>q[0])).size,9);
     for(let i=0;i<9;i+=3){
      assert(pool.has(deck[i][0]));
      assert.notEqual(...deck[i][1]);
      assert(c.mathUnits.slice(r.start,ma+1).includes(deck[i+1][4].split(' · ')[0]));
     }
     const history={[day]:deck.map(q=>q[2])},scopes={[day]:range.value};
     assert.equal(c.dailyReview(history,{},day,scopes).pending.length,0);
     assert(c.subjectReport(history,day,day,scopes).every(x=>x.right===3));
     history[day][1]=(deck[1][2]+1)%4;
     assert.equal(c.dailyReview(history,{},day+1,scopes).pending[0].q,deck[1][0]);
    }
   }
  }
 }
 console.log('All six terms: grade boundaries, saved questions and reports passed');
}

{
 const words=Array.from({length:40},(_,i)=>'w'+i);
 for(const [hard,late,count] of [[1,0,3],[4,0,6],[3,4,10],[0,15,15]]){
  const history=Object.fromEntries(words.slice(0,15).map((w,i)=>[w,{hard:i<hard,due:i>=hard&&i<hard+late?4:5,misses:0}]));
  const state={history};schedule(state,words,5);
  assert.equal(state.reviewCount,count);
  assert.equal(state.queue.filter(w=>history[w]).length,count);
  assert.equal(new Set(state.queue).size,15);
  const order=state.queue.slice(1);record(state,false);schedule(state,words,5);
  assert.deepEqual(state.queue,order);
 }
 console.log('Adaptive daily review and same-day resume passed');
}

{
 const {mathFollowup}=require('./practice.js');
 const {mathBank:bank,mathUnits:units}=require('./catalog.js');
 let same=0;
 for(const [chapter,point,question] of bank){
  const card=mathFollowup(question,units[chapter]+' · '+point,bank,units);
  assert.equal(card.unit,chapter);
  assert.notEqual(card.q,question);
  assert.equal(card.same,card.topic===point);
  assert.equal(new Set(card.opts).size,4);
  assert(card.opts[card.key]&&card.why);
  if(card.same)same++;
 }
 assert(same>=34);
 console.log('Math follow-up coverage',bank.length,'same skill',same);
}

{
 const c=require('./catalog.js'),day=21041,id='a'.repeat(32);
 const session={date:day-3,mode:'math',range:'7-1:0:0',answers:[[0,false],[1,true]]};
 assert(c.validSession(id,session,day));
 for(const answers of [[[0,1]],[[9999,true]],[[0,true],[0,false]],[]])assert(!c.validSession(id,{...session,answers},day));
 const exam={...session,date:day-2,answers:[[0,true]]};
 const s=c.learningSummary(day,{},{},{a:session,b:exam,c:{...exam,mode:'retry'}});
 assert.equal(s.weak[0].name,c.mathBank[0][1]);
 assert.equal(s.testCount,2);assert.equal(s.days,2);
 assert.equal(s.chart.reduce((n,p)=>n+p[1],0),3);
 assert.equal(c.learningSummary(day,{},{},{a:session,b:exam,c:{...exam,date:day}}).weak.length,0);
 assert.equal(c.learningSummary(day,{},{},{a:session,b:exam,c:exam}).weak.length,1);
 console.log('Session checks, weekly activity, weak skills and two-day recovery passed');
}

{
 const {verseDiff,verseBank,grammarSets,calcLabels,calcCard,courseLabs,twentyPlan,parseRange,validSession}=require('./catalog.js');
 const d=21100,r=parseRange('7-1:0:0'),id='a'.repeat(32);
 assert.deepEqual(verseDiff('巴山夜雨涨秋池',' 巴山夜雨，涨秋池。'),[]);
 for(const [line,why] of [['巴山雨涨秋池','漏写'],['巴山夜雨长秋池','应为'],['巴山夜雨雨涨秋池','多写']]){
   const edits=verseDiff('巴山夜雨涨秋池',line);
   assert.equal(edits.length,1);assert(edits[0].includes(why));
 }
 for(const [i,v] of verseBank.entries()){
   const answers=v[3].split(/[，。？！]/).filter(Boolean).map((_,j)=>[i*16+j,true]);
   assert(validSession(id,{date:d,mode:'verse',answers,range:r.value},d));
 }
 for(const [,,...entries] of grammarSets){
   assert.equal(entries.length,3);
   for(const [question,...opts] of entries){assert(question.includes('___'));assert.equal(new Set(opts).size,3);}
 }
 for(let i=0;i<calcLabels.length;i++){
   const variants=new Set();
   for(let n=0;n<272;n++){
     const [q,value,explanation]=calcCard(i,n);
     variants.add(q);assert(Number.isInteger(value)&&explanation);
   }
   assert(variants.size>=5);
 }
 for(const [lab,,,,guess,,opts,key] of courseLabs){
   const row=labs[lab];let reached=false;
   for(let x=row[4];x<=row[5];x+=row[6])if(Math.abs(row[9](x)-row[10])<1e-5)reached=true;
   assert(reached&&opts[key]&&[0,1].includes(guess));
 }
 const recent={date:d-1,mode:'grammar',answers:[[16,false],[17,false],[18,true]],range:r.value};
 const tasks=twentyPlan(d,r,{id:recent},{weak:[]});
 assert.equal(tasks.reduce((n,s)=>n+s.minutes,0),20);
 assert.equal(tasks[0].mode,'grammar');assert.equal(tasks[0].topic,1);
 assert(twentyPlan(d,r,{id:{...recent,date:d}},{weak:[]}).find(t=>t.mode==='grammar').done);
 console.log('Verse alignment, grammar, calculation variants, reachable experiments and plans passed');
}

{
 const {mentorBank:bank,mentorStats,mentorPool,validSession,studyTerms,termRange,parseRange}=require('./catalog.js');
 const d=22000,key='a'.repeat(32);
 assert.equal(new Set(bank.map(x=>x.id)).size,bank.length);
 for(const x of bank){
   assert(x.q&&x.why&&x.opts[x.key]&&x.t>=0&&x.t<6);
   assert.equal(new Set(x.opts).size,x.opts.length);
 }
 studyTerms.forEach((term,t)=>{
   const r=termRange(term),range=parseRange([term,r.first,r.start].join(':'));
   const s=mentorStats(d,{});
   const pool=mentorPool(t,'','期末复习',s,d,range);
   for(const prefix of ['v','b','g','m'])assert(pool.some(x=>x.id.startsWith(prefix)));
   assert(pool.some(x=>x.audio));
   assert(pool.every(x=>x.t===t));
   assert(mentorPool(t,'','数学当前进度',s,d,range).every(x=>x.unit===r.start));
   assert(mentorPool(t,'','期中复习',s,d,range).length<pool.length);
 });
 const session=(date,answers,flags)=>({date,mode:'mentor',range:'7-1:0:0',answers,flags});
 const row=session(d-7,[['m0',false],['m1',true]],[2,6]);
 assert(validSession(key,row,d));
 for(const o of [{flags:[]},{flags:[0,12]},{answers:[['m0',true],['m0',false]]},{answers:[['bogus',true],['m0',false]]}])assert(!validSession(key,{...row,...o},d));
 const s=mentorStats(d,{row});
 assert.equal(s.causes[2],1);assert.deepEqual(s.weeks,[[0,0],[0,2]]);
 assert.equal(mentorPool(0,'','近 7 天错题',s,d).length,0);
 assert.equal(mentorPool(0,'','近 30 天错题',s,d).length,1);
 assert(mentorPool(0,'数学','薄弱专项',s,d).length);
 const answers=['m0','m1','m2'].map(k=>[k,true]);
 const a=session(d-1,answers,[0,0,0]),b=session(d,answers,[0,0,0]);
 assert.equal(mentorStats(d,{row,a,b}).skills.get(s.group(bank.find(x=>x.id==='m0'))).state,'较稳定');
 console.log(bank.length+' cards, six terms, recall windows, hints, validation and mastery passed');
}

{
 const {mentorBank,mentorStats,focusDeck,studySchedule,weeklyDetails,validSprint,validSession}=require('./catalog.js');
 const variants=mentorBank.filter(x=>x.variant);
 assert.equal(variants.length,1620);
 assert.equal(new Set(variants.map(x=>x.q)).size,1620);
 // 从实际题干重新取数，按题型独立验算。温度负号单独处理。
 const check=[
   (x,y)=>-(x+y),(x,y,z)=>(z-y)/x,x=>x/2,(x,y)=>x+y,(x,y)=>x*y,(_,x,y)=>y/x,
   x=>180-x,(x,y)=>180-(x+y),(x,y)=>x+y,(v,t)=>t*v,x=>x*2,(x,y)=>y+(8-x),
   (x,y)=>Math.hypot(x,y),(x,one,y)=>x*y+one,(x,_,y)=>y+x,(x,y,z)=>(x+y+z)/3,
   (t,d)=>d/t,(m,v)=>m/v,(x,_,y)=>x-y,(x,y)=>Math.ceil(y/x)-1,(x,y)=>x*y,(_,y)=>y,
   (x,y)=>x/y,(x,y)=>x*y,(x,y)=>x*y,(_,b)=>b,x=>Math.sqrt(x),(r,v)=>v/r,
   x=>2*x,(x,y)=>y+x,(x,y)=>x*y,x=>x/2,(x,y,m)=>x/y*m,(x,y)=>x*y,(x,y)=>x/(x+y)*100,(x,y)=>x/100*y
 ];
 for(const x of variants){
   const numbers=x.q.match(/\d+/g).map(Number),fn=check[Number(x.id.slice(1).split('.')[0])];
   assert(Math.abs(parseFloat(x.opts[x.key])-fn(...numbers))<1e-8,x.q);
   assert(x.opts.every(y=>Number.isFinite(parseFloat(y))));
 }
 const d=22000,c=variants[0],events=[];
 function attempt(offset,solo){
   events.unshift({c,d:d+offset,solo});
   return studySchedule(events,d+offset).review[0]?.due;
 }
 assert.equal(attempt(0,false),d+1);assert.equal(attempt(0,true),d+1);
 assert.equal(attempt(1,true),d+3);assert.equal(attempt(2,true),d+3);
 assert.equal(attempt(3,true),d+7);assert.equal(attempt(7,true),d+14);
 assert.equal(attempt(14,true),d+29);assert.equal(attempt(29,true),undefined);
 assert.equal(attempt(30,false),d+31);
 assert.equal(weeklyDetails(events,d+3).recovered.length,1);
 const task={date:d-1,mode:'mentor',range:'7-1:0:0',task:'sprint',answers:[[c.id,true]],flags:[6]};
 assert(validSession('f'.repeat(32),task,d));
 const s=mentorStats(d,{task});
 assert.equal(s.review.length,1);
 const deck=focusDeck(mentorBank.filter(x=>x.t===0),s,d,8);
 assert.equal(deck[0].id,c.id);assert.equal(new Set(deck).size,8);
 for(const days of [7,14])assert(validSprint({start:d,days,scope:'期末复习',subject:''},d));
 assert(!validSprint({start:d,days:17,scope:'期末复习',subject:''},d));
 console.log('1620 generated prompts recomputed, spacing, sessions, daily selection and weekly feedback passed');
}

{
 const {mentorBank,readingStudio,workedExample,journalData,mentorStats,validSession}=require('./catalog.js');
 const d=22000,studio=mentorBank.filter(c=>c.studio!==undefined);
 assert.equal(readingStudio.length,6);assert.equal(studio.length,30);
 for(let t=0;t<6;t++){
   const rows=studio.filter(c=>c.t===t);
   assert.equal(rows.length,5);assert.equal(rows.filter(x=>x.audio).length,1);
   assert.equal(readingStudio[t][7].length,10);
   for(const row of rows)assert(row.why&&row.q&&row.opts.length===3&&row.opts.every(Boolean));
 }
 const math=mentorBank.filter(c=>c.variant&&c.subject==='数学');
 assert.equal(math.length,990);
 for(const c of math){
   const step=workedExample(c);
   assert(step.rule&&step.work&&step.trap&&!/NaN|undefined/.test(JSON.stringify(step)));
   assert.equal(step.result,c.opts[c.key]);
   assert(math.some(x=>x.id!==c.id&&x.t===c.t&&x.skill===c.skill));
 }
 const c=studio[0],events=[84,83,42,41,7,6,0].map(age=>({d:d-age,c,solo:age<7}));
 const report=journalData(events,d,0,'语文');
 assert.equal(report.weeks.length,12);
 assert.equal(report.weeks[0].total,1);assert.equal(report.weeks[11].right,2);
 assert.deepEqual(report.topics[0].states,['待巩固','跨天答对']);
 assert.equal(journalData(events,d,1).topics.length,0);
 assert.equal(journalData(events,d,0,'数学').topics.length,0);
 const row={date:d-83,mode:'mentor',range:'7-1:0:0',answers:[[c.id,true]],flags:[6]};
 assert(validSession('a'.repeat(32),row,d));
 const s=mentorStats(d,{row});
 assert.equal(journalData(s.events,d,0).weeks[0].right,0);
 assert.equal(journalData(s.events,d,0).weeks[0].total,1);
 console.log('30 studio cards, 990 math walkthroughs, 12-week boundaries and subject filters passed');
}

{
 const {mentorBank,validSession,mentorStats,focusDeck,studyTerms,termRange,placementDeck,placementAdvice,errorProfile,sameSpelling,sceneReference,juniorUnits}=require('./catalog.js');
 const day=22000,byId=new Map(mentorBank.map(x=>[x.id,x]));
 const solutions=[['5x − 4','5x = 20','4 元','6 元'],['55°','80°','73°','75°'],['3 元','5','3 元','6 元'],['x < 5','5','5 次','7 分钟'],['5∶2','9∶4','180 平方厘米','100 平方厘米'],['减半','6','9 分钟','3 小时']];
 const spellings=['library office hall','rain cloudy weather','plan report poster','habit sleep healthy','memory review method','reuse reduce recycle'];
 for(const [t,term] of studyTerms.entries()){
   const range=termRange(term),deck=placementDeck(t);
   assert.equal(new Set(deck).size,8);
   assert(deck.every(x=>x.t===t&&x.opts.length>=3));
   const answers=deck.map(c=>[c.id,c.subject!=='数学']);
   const test={task:'placement',date:day,mode:'mentor',range:[term,range.first,range.start].join(':'),answers,flags:[6,3,0,0,0,0,0,0]};
   assert(validSession('a'.repeat(32),test,day));
   assert(!validSession('a'.repeat(32),{...test,answers:[...answers].reverse()},day));
   const report=placementAdvice(test);
   assert.equal(report[0].subject,'数学');
   assert.equal(report.find(x=>x.subject==='语文').solo,1);
   const history=[0,0,13,14,27,28].map(n=>({...test,date:day-n}));
   const [profile]=errorProfile(history,day,t,'数学');
   assert.equal(profile.name,'计算失误');
   assert.equal(profile.recent,3);assert.equal(profile.previous,2);
   assert.equal([...profile.skills.values()][0].dates.size,2);
   assert.equal(errorProfile(history,day,(t+1)%6).length,0);
   for(const [i,answer] of solutions[t].entries()){
     const card=byId.get('h'+t+'.'+i);
     assert.equal(card.opts[card.key],answer);
     assert(card.unit>=range.start&&card.unit<=range.end);
   }
   const scene=mentorBank.filter(x=>x.t===t&&x.scene!==undefined);
   assert.equal(scene.length,7);
   assert.equal(juniorUnits[scene[0].sourceUnit][2],range.label);
   assert.equal(scene.slice(3,6).map(x=>x.opts[0]).join(' '),spellings[t]);
   assert.equal(scene[6].entry,'order');
   assert.equal(!!sceneReference(t),t!==5);
   const s=mentorStats(day,{}),pool=mentorBank.filter(x=>x.t===t);
   const today=focusDeck(pool,s,day,8);
   const done={...test,task:'focus',answers:today.map(x=>[x.id,true]),flags:today.map(()=>0)};
   const tomorrow=focusDeck(pool,mentorStats(day+1,{done}),day+1,8);
   assert.equal(tomorrow.filter(c=>today.includes(c)).length,0);
 }
 assert(sameSpelling(' LiBRaRy ','library'));assert(!sameSpelling('libary','library'));
 console.log('6 placement decks, 24 prerequisite and application answers, 42 scene tasks, dates, priority and variety passed');
}

{
 const {mentorBank,levelTexts,mathCases,lessonY,wrongCards,mentorStats,termRange,studyTerms}=require('./catalog.js');
 assert.equal(levelTexts.length,6);
 assert.equal(mathCases.length,6);
 for(let t=0;t<6;t++){
  const levels=mentorBank.filter(c=>c.t===t&&c.level!==undefined);
  assert.deepEqual(levels.map(x=>x.level),[0,1,2]);
  assert(levels[0].material.length<levels[2].material.length);
  const r=termRange(studyTerms[t]),unit=mathCases[t][1];
  assert(unit>=r.start&&unit<=r.end);
  const x=mentorBank.find(x=>x.id==='case'+t);
  assert.equal(x.opts[x.key],['39 元','70°','6','BC = DA','(1, 1)','1 小时'][t]);
 }
 assert.equal(lessonY(2,2),5);assert.equal(lessonY(4,1),-2);assert.equal(lessonY(5,3),2);
 const day=22000,session=(id,d)=>({date:day-d,mode:'mentor',answers:[[id,false]],flags:[0]});
 const s=mentorStats(day,[session('case0',1),session('case0',2),session('read0.0',7),session('case1',2)]);
 assert.deepEqual(wrongCards(s,day,0,'',7).map(c=>c.id),['case0']);
 assert.equal(wrongCards(s,day,0,'英语',30).length,1);
 console.log('18 graded texts, 6 lessons, graph values, print ranges and deduplication passed');
}

{
  const {digestDeck,mockDeck,validPaper,skillLinks,mentorStats,validSession,studyTerms}=require('./catalog');
  const skills=mentorStats(21000,{}),links=skillLinks(skills);
  assert.equal(links.size,skills.skills.size);
  for(const [k,peers] of links){
    assert.ok(peers.size);
    for(const other of peers.keys())assert.ok(other!==k&&links.get(other).has(k));
  }
  for(const [t,term] of studyTerms.entries()){
    for(let day=21000;day<21035;day++){
      const d=digestDeck(t,day);
      assert.deepEqual(d.map(c=>c.subject),['英语','英语','语文']);
      assert.ok(d[1].audio&&d[1].material!==d[0].material);
      assert.ok(d.every(c=>c.t===t&&!c.entry));
      for(const task of ['digest','midterm','final']){
        const deck=task==='digest'?d:mockDeck(t,task,a=>a.slice(day%20).concat(a.slice(0,day%20)));
        if(task!=='digest'){
          assert.ok(validPaper(t,task,deck.map(c=>c.id)));
          assert.ok(deck.every(c=>!c.audio&&!c.entry));
        }
        const s={task,mode:'mentor',date:day,range:term+':'+require('./catalog').termRange(term).first+':'+require('./catalog').termRange(term).start,answers:deck.map(c=>[c.id,true]),flags:deck.map(()=>0)};
        assert.ok(validSession('a'.repeat(32),s,day),s.range);
        s.answers[1]=s.answers[0];assert.ok(!validSession('a'.repeat(32),s,day));
      }
    }
  }
  console.log('Skill links and 35 days of daily and exam sessions in all six books passed');
}

{
  const {coachPlan,dictations,mentorStats,validSession,mentorBank,studyTerms,termRange,skillLinks}=require('./catalog');
  assert.equal(dictations.length,1176);
  assert.equal(new Set(dictations.map(x=>x.id)).size,1176);
  const day=21500;
  for(const [t,term] of studyTerms.entries()){
    const {first,last,start}=termRange(term);
    const range=[term,first,start].join(':');
    for(let i=first;i<=last;i++){
      const deck=dictations.filter(c=>c.sourceUnit===i);
      assert.ok(deck.length&&deck.every(x=>x.t===t&&x.opts[0]===x.material&&x.audio));
    }
    const word=dictations.find(c=>c.t===t);
    const session={date:day-1,range,answers:[[word.id,false]],flags:[5],mode:'mentor'};
    assert.ok(validSession('a'.repeat(32),session,day));
    const history={a:session,b:{...session,date:day-3},c:{...session,date:day-1}};
    const s=mentorStats(day,history);
    const plan=coachPlan(s,t,day,'英语');
    assert.equal(plan.due[0].count,3);
    assert.equal(plan.due[0].dates.size,2);
    assert.equal(plan.due[0].cause,5);
    assert.equal(plan.deck[0],word);
    assert.equal(new Set(plan.deck).size,plan.deck.length);
    assert.ok(plan.deck.every(c=>c.t===t&&c.subject==='英语'));
    assert.equal(coachPlan(s,t,day,'数学').list.length,0);
    history.d={...session,date:day,answers:[[word.id,true]],flags:[0]};
    const next=coachPlan(mentorStats(day,history),t,day);
    assert.equal(next.list[0].due,day+2);
    assert.ok(!next.deck.includes(word));
    const [listen,read]=mentorBank.filter(x=>x.t===t&&x.extra);
    assert.ok(listen.audio&&read.material===listen.material&&!read.audio);
  }
  console.log('All 47 units, 1176 dictations, repeated errors, next interval and personalized plans passed');
}

{
  const {afterBlocks,mentorStats,mentorBank,studyTerms,termRange,validSession}=require('./catalog');
  const stats=mentorStats(21000,{});
  for(const [t,term] of studyTerms.entries()){
    const {first,start}=termRange(term),range=[term,first,start].join(':');
    for(const d of [21000,21001,21008]){
      const plan=afterBlocks(t,d,45,stats);
      assert.equal(plan.length,9);
      for(const minutes of [15,30])assert.deepEqual(afterBlocks(t,d,minutes,stats),plan.slice(0,minutes/5));
      const ids=plan.flatMap(x=>x.cards.map(c=>c.id));
      assert.equal(new Set(ids).size,ids.length);
      for(const {cards,task} of plan){
        assert.ok(cards.length&&cards.length<=3&&cards.every(c=>c.t===t));
        const record={task,range,date:d,mode:'mentor',answers:cards.map(c=>[c.id,true]),flags:cards.map(()=>0)};
        assert.ok(validSession('a'.repeat(32),record,d));
        assert.ok(!validSession('a'.repeat(32),{...record,task:'after9'},d));
      }
    }
    const cards=mentorBank.filter(c=>c.after&&c.t===t);
    assert.ok(cards.some(c=>c.entry==='han'));
    assert.ok(cards.some(c=>c.audio));
    const math=cards.filter(c=>c.application);
    assert.equal(math.length,12);
    math.forEach((c,i)=>assert.equal(+c.opts[c.key],(i+3)*[1,2,4,1,3,1][t]));
  }
  assert.equal(mentorBank.filter(x=>x.id.startsWith('labplus')).length,6);
  console.log('After-class plans, 6 terms, 72 applications and 6 lab extensions passed');
}

{
  const {planState,studyTerms,termRange,dailySubjects,mentorBank}=require('./catalog');
  const store=new Map(),previous=global.localStorage;
  global.localStorage={getItem:key=>store.get(key)??null};
  try{
    for(const [t,term] of studyTerms.entries()){
      const day=21000,{first,start}=termRange(term);
      const range=[term,first,start].join(':');
      const state=(date=day,sessions={})=>planState(t,date,sessions);
      store.clear();
      assert.equal(state().blocks.length,3);
      for(const m of [30,45,15,123]){
        store.set('dbb.afterMinutes',String(m));
        assert.equal(state().blocks.length,m===123?3:m/5);
      }
      const block=state().blocks[1],ids=block.cards.map(c=>c.id);
      const draft={day,ids,answers:[[ids[0],false]],flags:[6],time:10};
      store.set(block.key,JSON.stringify(draft));
      assert.deepEqual(state().next.draft,draft);
      assert.equal(state(day+1).next.task,'after0');
      assert.equal(planState((t+1)%6,day,{}).next.task,'after0');
      const sessions={a:{date:day,task:block.task,range,answers:ids.map(id=>[id,true])}};
      assert.equal(state(day,sessions).count,1);
      assert.equal(state(day,sessions).next.task,'after0');
      store.set(block.key,JSON.stringify({...draft,ids:['invalid']}));
      assert.equal(state().next.task,'after0');
      for(const subject of dailySubjects){
        const book=subject==='物理'?Math.max(t,2):subject==='化学'?Math.max(t,4):t;
        assert.ok(mentorBank.some(c=>c.t===book&&c.subject===subject));
      }
    }
  }finally{if(previous===undefined)delete global.localStorage;else global.localStorage=previous;}
  console.log('Daily plan duration, resume, rollover, term isolation and nine subject routes passed');
}

{
  const {journalCalendar,studySyncPlan,mentorBank,termRange}=require('./catalog');
  const d=Date.UTC(2024,1,29)/86400000;
  const c=mentorBank.find(x=>x.t===0&&x.subject==='数学');
  const cal=journalCalendar([{c,d,solo:true},{c,d,solo:false,wrong:true},{c,d:d+1,solo:true},{c:{...c,t:1},d,solo:true}],d,0,'数学');
  assert.equal(cal.month(d).offset,3);
  assert.equal(cal.month(d).end,d+1);
  assert.deepEqual(cal.month(d).active,[d]);
  assert.ok(cal.csv(d).endsWith('2024-02-29,七上,数学,2,1,0,1'));
  const {first,start}=termRange('7-1');
  const session={range:'7-1:'+first+':'+start,date:d,mode:'mentor',task:'after0',answers:[[c.id,true]],flags:[0]};
  const id='a'.repeat(32),other='b'.repeat(32);
  const base={format:'dbb-study-1',daily:{[d]:[0]},review:{},stars:{},labs:[],sessions:{[id]:session},books:{}};
  const remote={...base,daily:{[d]:[0,1]},sessions:{[other]:session}};
  const plan=studySyncPlan(base,remote,d);
  assert.deepEqual([plan.upload,plan.download,plan.conflicts.length],[1,1,0]);
  assert.deepEqual(plan.data.daily[d],[0,1]);
  assert.equal(Object.keys(plan.data.sessions).length,2);
  assert.equal(studySyncPlan(plan.data,remote,d).download,0);
  assert.equal(studySyncPlan(base,{...remote,sessions:{[id]:{...session,flags:[6]}},daily:{[d]:[1]}},d).conflicts.length,2);
  assert.deepEqual(base.daily[d],[0]);
  assert.throws(()=>studySyncPlan(base,{...remote,sessions:{bad:session}},d));
  console.log('Leap day history, CSV, two-device merge, duplicate and conflict checks passed');
}

{
  const {studySnapshot,mergeStudyFile,readStudyFile,planRestoreRows,studySyncPlan,losesDraft,planState,termRange}=require('./catalog');
  const store=new Map(),prior=global.localStorage,day=21000;
  global.localStorage={getItem:key=>store.get(key)??null};
  try{
    const empty=studySnapshot(day);
    store.set('dbb.plan.book','7-2');
    store.set('dbb.taskBook',JSON.stringify({value:'7-2'}));
    store.set('dbb.afterMinutes','45');
    const b=planState(1,day,{}).blocks[5],ids=b.cards.map(c=>c.id);
    const draft={day,ids,time:100,flags:[0],answers:[[ids[0],true]]};
    store.set(b.key,JSON.stringify({...draft,text:'不应进入备份'}));
    store.set('dbb.draft.1.zh','作文不应进入备份');
    const a=studySnapshot(day);
    assert(!JSON.stringify(a).includes('不应进入备份'));
    assert.equal(a.plan.term,'7-2');
    assert.equal(a.plan.minutes,45);
    store.clear();
    for(const [key,v] of planRestoreRows(mergeStudyFile(empty,a,day).plan,day))store.set(key,v);
    assert.equal(planState(1,day,{}).next.task,b.task);
    assert.deepEqual(planState(1,day,{}).next.draft,draft);
    assert.deepEqual(studySnapshot(day),a);
    assert(losesDraft(a,empty,day));
    assert(!losesDraft(a,empty,day+1));
    const longer={...draft,answers:[...draft.answers,[ids[1],false]],flags:[0,6],time:50};
    store.set(b.key,JSON.stringify(longer));
    const more=studySnapshot(day);
    assert.deepEqual(studySyncPlan(a,more,day).data.plan,more.plan);
    assert.deepEqual(studySyncPlan(more,a,day).data.plan,more.plan);
    assert(losesDraft(more,a,day));
    assert(!losesDraft(a,more,day));
    store.set(b.key,JSON.stringify({...draft,flags:[6]}));
    assert.equal(studySyncPlan(a,studySnapshot(day),day).conflicts.length,1);
    assert.deepEqual(mergeStudyFile(a,more,day+1).plan.drafts,{});
    const r=termRange('7-2');
    const session={date:day,range:['7-2',r.first,r.start].join(':'),answers:ids.map(id=>[id,true]),flags:ids.map(()=>0),mode:'mentor',task:b.task};
    const finished={...empty,sessions:{['b'.repeat(32)]:session}};
    assert(!losesDraft(a,finished,day));
    assert.deepEqual(studySyncPlan(finished,a,day).data.plan.drafts,{});
    for(const bad of [{...draft,text:'x'},{...draft,flags:[99]},{...draft,ids:['missing']},{...draft,answers:[[ids[0],true,'x']]}]){
      assert.throws(()=>readStudyFile({...empty,plan:{drafts:{'1.after5':bad}}},day));
    }
    assert.throws(()=>readStudyFile({...empty,plan:{drafts:{'dbb.taskBook':draft}}},day));
    console.log('Daily drafts: portable progress, privacy, divergent devices and expiry passed');
  }finally{if(prior===undefined)delete global.localStorage;else global.localStorage=prior;}
}
