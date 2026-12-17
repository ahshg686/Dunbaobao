const assert = require('node:assert/strict');
const {schedule,record,examples,calculate,matches} = require('./practice.js');
for (const group of Object.values(examples)) {
  const words = group.split('|').map(pair => pair.split(' ')[0]);
  assert.equal(new Set(words).size,24);
  const state = {days:0,history:{}};
  schedule(state,words,1);
  assert.equal(state.queue.length,10);
  record(state,false);
  schedule(state,words,1);
  assert.equal(state.queue.length,9);
  while(state.queue.length) record(state,true);
  assert.equal(state.days,1);
  schedule(state,words,2);
  assert.equal(state.queue[0],words[0]);
  assert.deepEqual(state.queue.slice(3),words.slice(10,17));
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
