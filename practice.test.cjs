const assert = require('node:assert/strict');
const {schedule,record,examples,calculate,matches} = require('./practice.js');
for (const group of Object.values(examples)) {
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
for(let d=20000;d<20365;d++){
  const deck=dailyDeck(d,science);
  assert.deepEqual(deck,dailyDeck(d,science));
  assert.equal(new Set(deck.map(q=>q[0])).size,9);
  deck.forEach(([q,opts,key,why],i)=>{
    assert(why && opts[key] && opts[0]!==opts[1]);
    if(i%3===0)assert(examples.初中.split('|').includes(q+' '+opts[key]));
    if(i%3===1){
      const [c,a,b]=q.match(/\d+/g).map(Number);
      assert.equal(Number(opts[key]),c-a*b);
    }
    if(i%3===2){
      const row=science.find(row=>row[0]===q);
      assert.equal(row[1][row[2]],opts[key]);
    }
  });
}
console.log('365 daily decks verified');
const {dailyReview,reviewResult}=require('./catalog.js');
const answers=dailyDeck(21000,science).map((row,i)=>i<3?1-row[2]:row[2]);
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
