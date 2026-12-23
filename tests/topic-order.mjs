import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from '../lessons.js';

test('every topic has a week',()=>{
  for(const t of topics)assert.ok(Number.isInteger(t.week)&&t.week>0,t.name);
});
