import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,topicOrder} from '../lessons.js';

test('every topic has a week',()=>{
  for(const t of topics)assert.ok(Number.isInteger(t.week)&&t.week>0,t.name);
});
test('topics are shown in week order without moving their saved positions',()=>{
  assert.deepEqual(topicOrder.map(i=>topics[i].name),['Truth tables','Sets','Set laws','Venn diagrams','Relations','Functions','Graphs','Infinite sets']);
  assert.deepEqual(topics.map(t=>t.name),['Sets','Relations','Functions','Graphs','Set laws','Venn diagrams','Infinite sets','Truth tables']);
});
