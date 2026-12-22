// One test per reported defect in the January exam tab. Each failed at commit ebe7897.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {examBank,makeExam} from '../exam-questions.js';
import * as config from '../exam-config.js';

const get=n=>examBank.find(q=>q.id==='exam-q'+String(n).padStart(2,'0'));
const keyed=(q,pattern)=>q.options.filter(o=>pattern.test(o.text)).map(o=>o.correct);
const allTrue=(n,...patterns)=>{for(const p of patterns){const found=keyed(get(n),p);assert.ok(found.length&&found.every(Boolean),`Q${n}: ${p} must be keyed true`);}};
const allFalse=(n,...patterns)=>{for(const p of patterns)assert.ok(keyed(get(n),p).every(x=>!x),`Q${n}: ${p} must not be keyed true`);};
const words=q=>JSON.stringify([q.prompt,q.data,q.explanation,q.options]);

test('Q33: four vertices of degree 3 give 6 edges',()=>{allTrue(33,/^(It has )?6( edges\.)?$/);allFalse(33,/^(It has )?12( edges\.)?$/);});
test('Q44: tests whether 6 vertices and 8 edges can form a tree',()=>{
  assert.doesNotMatch(words(get(44)),/Maybe connected/);
  assert.match(words(get(44)),/tree/);
  allFalse(44,/^It is (a tree|connected)|can be a tree/i);
});
test('Q29: shows a numbered proof, and the key follows from its boxes',()=>{
  const q=get(29);
  assert.ok(q.proof?.length,'the question shows no proof');
  const after=q.proof.length-1;
  for(const o of q.options){
    const n=Number(o.text.match(/^Line (\d+)/)?.[1]);
    if(n)assert.equal(o.correct,n<=after&&q.proof[n-1].depth===0,o.text);
  }
});
test('Q46: uses the definition of a bridge from the lecture notes',()=>{
  assert.doesNotMatch(words(get(46)),/biconnected|edge-connected/i);
  assert.doesNotMatch(words(get(20)),/biconnected|edge-connected/i);
  assert.match(words(get(46)),/bridge/);
});
test('Q8: every n that gives a composite value is keyed',()=>{
  const prime=k=>{for(let d=2;d*d<=k;d++)if(k%d===0)return false;return k>1;};
  for(const o of get(8).options){const n=Number(o.text.match(/n = (\d+)/)[1]);assert.equal(o.correct,!prime(n*n+n+41),o.text);}
});
test('Q14: every element outside the class of 0 is keyed',()=>{
  for(const o of get(14).options)assert.equal(o.correct,Number(o.text)%3!==0,o.text);
});
test('Q27: both forms of the negation are keyed',()=>allTrue(27,/^(∀n|Every integer).*≥ 0/,/^No integer/));
test('Q28: both equivalent pairs are keyed',()=>allTrue(28,/[Pp] ∧ [Qq]\)? and \(?[Qq] ∧ [Pp]/,/¬[Qq] → ¬[Pp]/));
test('Q31: the relation is a ≡ b (mod 4) and 4 is in the class of 0',()=>{
  assert.match(get(31).prompt,/a ≡ b \(mod 4\)/);
  allTrue(31,/^4( is in the class of 0\.)?$/,/0, 4/);
});
test('Q34: even cycles and stars are both keyed bipartite',()=>allTrue(34,/even cycle/i,/star/i));
test('Q35: both partial orders are keyed directly',()=>allTrue(35,/≤/,/divides/));
test('Q42: both identities are keyed directly',()=>allTrue(42,/A ∩ B = A/,/A ∪ B = B/));
test('Q36: both surjections are keyed',()=>allTrue(36,/f\(1\) ?= ?a, f\(2\) ?= ?b, f\(3\) ?= ?a/,/f\(1\) ?= ?a, f\(2\) ?= ?b, f\(3\) ?= ?b/));
test('no option points at other options or avoids the question',()=>{
  for(const q of examBank)for(const o of q.options)
    assert.doesNotMatch(o.text,/^(both|neither|all of the above|all properties|none|cannot determine|cannot tell)\b/i,q.id+': '+o.text);
});
test('Q25, Q26, Q41 and Q45 no longer give away or blur the answer',()=>{
  assert.ok(get(25).proof?.length,'Q25 refers to lines it does not show');
  assert.doesNotMatch(get(26).prompt,/What is this principle/);
  assert.doesNotMatch(get(41).prompt,/proves what/);
  assert.ok(get(45).options.filter(o=>/f\(n\)/.test(o.text)).length>=4,'Q45 compares concrete rules');
});
test('pools follow the topic',()=>{
  const logic=new Set(['Truth tables','Equivalence','Counterexamples','Box proofs','Negation','Proof by cases','Classical reasoning','Formal deduction']);
  assert.notEqual(get(20).topic,'Relations');
  for(let seed=0;seed<100;seed++)for(const [i,q] of makeExam(seed).entries())
    assert.equal(logic.has(q.topic),i<14,`seed ${seed}, question ${i+1}: ${q.topic}`);
});
test('most questions have two or three true options out of four or five',()=>{
  assert.ok(examBank.every(q=>[4,5].includes(q.options.length)));
  const several=examBank.filter(q=>[2,3].includes(q.options.filter(o=>o.correct).length)).length;
  assert.ok(several/examBank.length>.9,several+' of '+examBank.length);
});
test('option order depends on the seed',()=>{
  const orders=new Map();
  for(let seed=0;seed<200;seed++)for(const q of makeExam(seed))
    if(q.id?.startsWith('exam-q'))orders.set(q.id,(orders.get(q.id)??new Set()).add(q.options.map(o=>o.text).join('|')));
  assert.ok([...orders.values()].every(s=>s.size>1));
});
test('explanations are saved, and every option has its own reason',()=>{
  for(const q of examBank){
    assert.ok(q.explanation,q.id+' has no explanation');
    assert.equal(new Set(q.options.map(o=>o.why)).size,q.options.length,q.id+' repeats a reason');
    assert.ok(q.options.every(o=>o.why.length>10));
  }
});
test('the bank stores plain text',()=>{for(const q of examBank)assert.doesNotMatch(words(q),/&(lt|gt|amp|quot|#39);/,q.id);});
test('the confirmed exam date is set, the venue is not, and the split is a named setting',()=>{
  assert.equal(config.examDate,'22 January 2027');
  assert.equal(config.examVenue,null);
  assert.equal(config.examQuestionCount,20);
  assert.equal(config.examLogicCount,14);
  const page=fs.readFileSync(new URL('../exam.js',import.meta.url),'utf8');
  assert.doesNotMatch(page,/Rescheduled/i);
  assert.match(page,/assum/i);
  assert.doesNotMatch(page,/Each option is worth/);
});
test('2,000 papers have the configured split, no repeats and a true and a false option in every question',()=>{
  const seen=new Set();
  let term=0;
  for(let seed=0;seed<2000;seed++){
    const paper=makeExam(seed);
    assert.equal(paper.length,config.examQuestionCount);
    assert.equal(new Set(paper.map(q=>q.id)).size,paper.length);
    assert.equal(new Set(paper.map(q=>JSON.stringify([q.prompt,q.data,q.proof]))).size,paper.length);
    for(const q of paper){
      assert.ok(q.options.some(o=>o.correct)&&q.options.some(o=>!o.correct),q.id);
      assert.equal(new Set(q.options.map(o=>o.text)).size,q.options.length,q.id);
      seen.add(q.id);
      if(q.id.startsWith('term-'))term++;
    }
  }
  for(const q of examBank)assert.ok(seen.has(q.id),q.id+' is never drawn');
  assert.ok(term>0,'papers also draw from the term test bank');
  assert.deepEqual(makeExam(41),makeExam(41));
});
