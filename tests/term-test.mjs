// Run with node --test tests/term-test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeMultiPaper,multiMarks} from '../term-multi.js';
import {choosePlan,makeVariedPaper,validPlan,originalPlan} from '../term-variety.js';
import {historyPrefix} from '../attempt-store.js';
import {makePaper} from '../term-questions.js';

test('every seed produces a repeatable 14 + 6 paper with one keyed option per item',()=>{
  const unique=new Set();
  const requiredLogic=['Truth tables','Equivalence','Counterexamples','Box proofs','Negation','Proof by cases','Classical reasoning'];
  const requiredDiscrete=['Sets','Relations','Functions','Graphs','Trees','Directed graphs'];
  for(let seed=0;seed<1500;seed++){
    const paper=makePaper(seed);
    assert.equal(paper.length,20);
    assert.deepEqual(new Set(paper.slice(0,14).map(q=>q.topic)),new Set(requiredLogic));
    assert.deepEqual(new Set(paper.slice(14).map(q=>q.topic)),new Set(requiredDiscrete));
    unique.add(JSON.stringify(paper));
    for(const q of paper){
      assert.equal(new Set(q.choices).size,4);
      assert.ok(q.answer>=0 && q.answer<4 && q.choices[q.answer]);
      assert.ok(q.explanation && q.reading && !q.choices.includes('undefined'));
      if(q.topic==='Functions' && q.data.startsWith('Domain')) {
        const values=[...q.data.matchAll(/(\d+) ↦ (\d+)/g)].map(m=>+m[2]);
        const size=Number(q.data.match(/codomain \{1, …, (\d+)\}/)[1]), outputs=new Set(values);
        assert.equal(q.choices[q.answer],outputs.size===values.length?(outputs.size===size?'Injective and surjective':'Injective only'):(outputs.size===size?'Surjective only':'Neither injective nor surjective'));
      }
    }
  }
  assert.equal(unique.size,1500);
  assert.deepEqual(makePaper(725),makePaper(725));
});

test('attempt resumes, feedback waits for submission, expiry locks answers and a second paper starts fresh',async()=>{
  const handlers={},storage=new Map(),navItems=Array.from({length:20},()=>({}));
  const elements={examView:{addEventListener:(k,v)=>{handlers[k]=v;},querySelector:()=>null},
    examTime:{},answeredCount:{},examNav:{children:navItems}};
  const view=elements.examView;
  const fakeDate=Date.now;
  let time=fakeDate(),tick;
  const globals={document:{getElementById:id=>elements[id],addEventListener(){}},window:{addEventListener(){}},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    FormData:class { get(name){assert.equal(name,'minutes');return '50';} },setInterval:fn=>{tick=fn;}};
  const originals=new Map(Object.keys(globals).map(k=>[k,globalThis[k]]));
  const current=()=>JSON.parse([...storage.values()][0]);
  const archived=()=>[...storage.entries()].filter(([k])=>k.startsWith(historyPrefix)).map(([,v])=>JSON.parse(v));
  function start(){handlers.submit({target:{id:'startExam'},preventDefault(){}});}
  function click(act){handlers.click({target:{closest:()=>({dataset:{act}})}});}
  function answer(n,checked=true){handlers.change({target:{name:'answer',value:String(n),checked}});}
  function hidden(){assert.doesNotMatch(view.innerHTML,/Correct answer|Reasoning<|exam-review|\/20 answered correctly/);}
  try{
    Object.assign(globalThis,globals);
    Date.now=()=>time;
    await import('../term-test.js?session=1');
    assert.match(view.innerHTML,/Generate practice paper/);
    assert.doesNotMatch(view.innerHTML,/examFormat|Practice B|<select/);
    start();
    const seed=current().seed, firstPlan=current().plan;
    assert.ok(validPlan(firstPlan));
    assert.equal(current().deadline,time+50*60000);
    assert.match(view.innerHTML,/Tick all true options/);
    assert.match(view.innerHTML,/exam-option-letter">A<\/span>/);
    answer(0);answer(0,false);assert.equal(current().answers[0],null);
    answer(0);answer(2);click('next');answer(1);
    await import('../term-test.js?session=2');
    assert.equal(current().at,1);assert.deepEqual(current().answers.slice(0,2),[[0,2],[1]]);hidden();
    click('finish');hidden();assert.match(view.innerHTML,/18 unanswered/);click('back');
    handlers.change({target:{id:'flagQuestion',checked:true}});
    assert.equal(current().flags[1],true);
    time+=7123;
    click('pause');
    const paused=current();
    assert.equal(paused.remainingMs,50*60000-7123);
    assert.equal(paused.deadline,null);
    assert.equal(archived().length,1);
    assert.match(archived()[0].result,/Paused · 2\/20 answered/);
    assert.doesNotMatch(JSON.stringify(archived()),/Correct answer:|Your answer:|self-awarded/);
    assert.match(view.innerHTML,/Resume test/);
    assert.doesNotMatch(view.innerHTML,/name="answer"|Reasoning/);
    time+=48*3600000;
    tick();start();answer(3);
    await import('../term-test.js?session=paused');
    assert.deepEqual(current(),paused);
    assert.match(view.innerHTML,/Test paused/);
    click('resume');
    assert.equal(current().deadline,time+paused.remainingMs);
    assert.equal(current().phase,'active');
    assert.equal(current().at,1);
    assert.deepEqual(current().answers,paused.answers);
    assert.deepEqual(current().flags,paused.flags);
    assert.equal(elements.examTime.textContent,'49:53');
    hidden();
    time+=65000;
    click('finish');click('submit');
    assert.equal(current().elapsedMs,72123);
    assert.match(view.innerHTML,/Time taken: 1 min 12 sec/);
    assert.match(view.innerHTML,/Review your paper/);assert.equal(current().phase,'submitted');
    assert.equal((view.innerHTML.match(/<strong>Reasoning/g)||[]).length,20);
    assert.match(view.innerHTML,/True · You left this blank/);
    assert.match(view.innerHTML,/\/ 100/);
    const [submitted]=archived();
    assert.equal(submitted.rows.length,20);
    assert.match(submitted.result,/Submitted.*Time taken: 1 min 12 sec/);
    time+=86400000;
    assert.ok(submitted.rows.every(r=>r.details.some(s=>s.startsWith('Correct answer: '))));
    await import('../term-test.js?session=review');
    assert.match(view.innerHTML,/Time taken: 1 min 12 sec/);
    assert.deepEqual(archived(),[submitted]);
    click('new');start();assert.notEqual(current().seed,seed);assert.ok(current().answers.every(x=>x===null));hidden();
    assert.ok(current().plan.every(id=>!firstPlan.includes(id)));
    time+=50*60000+100;
    answer(3);tick();assert.equal(current().phase,'expired');assert.equal(current().answers[0],null);assert.match(view.innerHTML,/Time is up/);
    assert.deepEqual(archived()[0],submitted);
    assert.equal(archived().length,2);
    assert.match(archived()[1].result,/Time expired.*Time taken: 50 min 0 sec/);
    assert.match(view.innerHTML,/Time taken: 50 min 0 sec/);
    const older={...current(),phase:'submitted'};
    storage.set([...storage.keys()][0],JSON.stringify(older));
    await import('../term-test.js?session=legacyDuration');
    assert.match(view.innerHTML,/Time taken was not recorded/);
  }finally{
    Date.now=fakeDate;
    for(const [k,v] of originals){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
  }
});


test('multi-select papers preserve the split and grade every tick combination',()=>{
  const structures=new Set(['Relations','Functions','Sets','Graphs','Directed graphs']);
  for(let seed=0;seed<1500;seed++){
    const items=makeMultiPaper(seed);
    assert.equal(items.length,20);
    for(const [i,q] of items.entries()){
      assert.equal(structures.has(q.topic),i>=14);
      assert.ok([4,5].includes(q.choices.length));
      assert.equal(new Set(q.choices).size,q.choices.length);
      const key=q.options.flatMap((o,j)=>o.correct?[j]:[]);
      assert.ok(key.length>=2 && key.length<q.choices.length);
      assert.ok(q.options.every(o=>o.why));
      assert.equal(multiMarks(q,key),5);
      assert.equal(multiMarks(q,null),0);
      for(let bits=0;bits<2**q.choices.length;bits++){
        const selected=q.choices.flatMap((_,j)=>bits&(1<<j)?[j]:[]);
        const right=selected.filter(j=>key.includes(j)).length,wrong=selected.length-right;
        const expected=5*Math.max(0,right/key.length-wrong/(q.choices.length-key.length));
        assert.ok(Math.abs(multiMarks(q,selected)-expected)<1e-10);
      }
    }
  }
  assert.deepEqual(makeMultiPaper(873),makeMultiPaper(873));
});

test('successive papers replace every template and preserve grading, coverage and replay',()=>{
  let previous=originalPlan;
  const seen=new Set();
  for(let seed=0;seed<150;seed++){
    const plan=choosePlan(seed,previous);
    assert.ok(validPlan(plan));
    assert.ok(plan.every(id=>!previous.includes(id)));
    const paper=makeVariedPaper(seed,plan);
    assert.deepEqual(paper,makeVariedPaper(seed,JSON.parse(JSON.stringify(plan))));
    for(const [i,q] of paper.entries()){
      assert.equal(['Sets','Relations','Functions','Graphs','Directed graphs'].includes(q.topic),i>=14);
      assert.equal(new Set(q.choices).size,q.options.length);
      const correct=q.options.flatMap((o,j)=>o.correct?[j]:[]);
      assert.ok(correct.length>=2 && correct.length<q.options.length);
      assert.equal(multiMarks(q,correct),5);
      seen.add(plan[i]);
    }
    previous=plan;
  }
  assert.ok(seen.size>200);
  assert.equal(validPlan(Array(20).fill(0)),false);
});
