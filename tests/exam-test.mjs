// Saved January exam attempts: format, validation and versions.
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeExam,paperVersion} from '../exam-questions.js';
import {examQuestionCount} from '../exam-config.js';
import {migrateAnswers,readExam} from '../exam-state.js';

const paper=makeExam(123),blank=()=>Array(examQuestionCount).fill(null);
const with0=x=>{const a=blank();a[0]=x;return a;};

test('migrateAnswers accepts unanswered questions, single answers and tick lists',()=>{
  assert.deepEqual(migrateAnswers(blank(),paper),blank());
  assert.deepEqual(migrateAnswers(with0(0),paper),with0([0]));
  assert.deepEqual(migrateAnswers(with0([2,0]),paper),with0([0,2]));
  assert.deepEqual(migrateAnswers(with0([]),paper),blank());
});
test('migrateAnswers rejects anything else',()=>{
  for(const bad of ['invalid',-1,9,1.5,[9],[0,0],['0'],[null],{},true,undefined])
    assert.equal(migrateAnswers(with0(bad),paper),null,JSON.stringify(bad));
  for(const bad of [[0,1],null,'x',{length:20}])assert.equal(migrateAnswers(bad,paper),null);
});
test('readExam restores a current attempt and reports an older one',()=>{
  const s={version:paperVersion,startedAt:5,seed:123,minutes:150,deadline:9e12,phase:'active',at:4,answers:with0([1]),flags:Array(examQuestionCount).fill(false)};
  const read=x=>readExam(typeof x==='string'?x:JSON.stringify(x),makeExam);
  assert.deepEqual(read(s).state,s);
  assert.deepEqual(read({...s,version:2}),{stale:true});
  assert.deepEqual(read({...s,version:undefined}),{stale:true});
  for(const bad of ['','{','null','[]',' '.repeat(65537),{...s,at:20},{...s,minutes:0},{...s,phase:'won'},{...s,seed:-1},{...s,flags:[]},{...s,answers:['x']},{...s,phase:'paused'}])
    assert.deepEqual(read(bad),{});
});
test('the same seed always gives the same paper',()=>{
  assert.deepEqual(makeExam(999),makeExam(999));
  assert.equal(makeExam(999).length,examQuestionCount);
});
