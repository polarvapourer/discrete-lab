// Drives the January exam page through a fake document: reload, pause, review and old attempts.
import test from 'node:test';
import assert from 'node:assert/strict';
import {historyPrefix} from '../attempt-store.js';
import {paperVersion} from '../exam-questions.js';

const key='discrete-lab-exam-v1';
let session=0;
async function withPage(run){
  const handlers={},storage=new Map(),realNow=Date.now;
  const view={addEventListener:(k,v)=>{handlers[k]=v;},querySelector:()=>null};
  const elements={examView:view,examTime:{},answeredCount:{},examNav:{children:Array.from({length:20},()=>({}))}};
  let time=realNow();
  const globals={document:{getElementById:id=>elements[id],addEventListener(){}},window:{addEventListener(){}},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    FormData:class {get(){return '150';}},setInterval(){}};
  const originals=new Map(Object.keys(globals).map(k=>[k,globalThis[k]]));
  try{
    Object.assign(globalThis,globals);Date.now=()=>time;
    await run({view,storage,
      open:()=>import('../exam.js?session='+(++session)),
      wait:ms=>{time+=ms;},
      saved:()=>JSON.parse(storage.get(key)),
      history:()=>[...storage].filter(([k])=>k.startsWith(historyPrefix)).map(([,v])=>JSON.parse(v)),
      start:()=>handlers.submit({target:{id:'startExam'},preventDefault(){}}),
      click:act=>handlers.click({target:{closest:()=>({dataset:{act}})}}),
      tick:(n,checked=true)=>handlers.change({target:{name:'answer',value:String(n),checked}})});
  }finally{
    Date.now=realNow;
    for(const [k,v] of originals)if(v===undefined)delete globalThis[k];else globalThis[k]=v;
  }
}

test('an exam with 1 of 20 answered survives a reload',()=>withPage(async p=>{
  await p.open();p.start();p.tick(2);p.click('next');
  const before=p.saved();
  p.wait(60000);await p.open();
  assert.match(p.view.innerHTML,/Question 2 of 20/);
  assert.match(p.view.innerHTML,/1 of 20/);
  assert.deepEqual(p.saved().answers,before.answers);
}));
test('a paused exam survives closing the tab and keeps its time',()=>withPage(async p=>{
  await p.open();p.start();p.tick(0);p.wait(61000);p.click('pause');
  p.wait(3*86400000);await p.open();
  assert.match(p.view.innerHTML,/148:59 remaining/);
  assert.match(p.view.innerHTML,/1 answered/);
  p.click('resume');
  assert.equal(p.saved().phase,'active');
  assert.deepEqual(p.saved().answers[0],[0]);
}));
test('unticking the only tick leaves the question unanswered',()=>withPage(async p=>{
  await p.open();p.start();p.tick(1);p.tick(1,false);
  assert.equal(p.saved().answers[0],null);
}));
test('the paper says what a question is worth and never escapes text twice',()=>withPage(async p=>{
  await p.open();p.start();
  assert.match(p.view.innerHTML,/Tick all true options\. Incorrect ticks lose marks\./);
  assert.doesNotMatch(p.view.innerHTML,/Each option is worth|\(A-D\)/);
  p.click('finish');p.click('submit');
  assert.doesNotMatch(p.view.innerHTML,/&amp;(lt|gt|quot|amp|#39);/);
  assert.doesNotMatch(JSON.stringify(p.history()),/&(lt|gt|quot|amp|#39);/,'history is escaped by the history page');
}));
test('the review explains every question and every option, with rounded marks',()=>withPage(async p=>{
  await p.open();p.start();
  for(let i=0;i<20;i++){p.tick(0);p.click('next');}
  p.click('finish');p.click('submit');
  const html=p.view.innerHTML,options=(html.match(/<li><strong>[A-E]\. /g)||[]).length;
  assert.equal((html.match(/<strong>Reasoning/g)||[]).length,20);
  assert.ok(options>=80,options+' options reviewed');
  assert.equal((html.match(/(True|False) · You (ticked this|left this blank) · \S/g)||[]).length,options);
  assert.doesNotMatch(html.replace(/<svg.*?<\/svg>/gs,''),/\d\.\d{3}/);
  assert.doesNotMatch(p.history()[0].result,/\d\.\d{3}/);
  assert.equal(p.history()[0].rows.length,20);
}));
test('an attempt from an older set of questions is not resumed and its history stays',()=>withPage(async p=>{
  const old={startedAt:1,format:'multi',seed:7,minutes:150,deadline:Date.now()+9e6,phase:'active',at:3,answers:Array(20).fill([0]),flags:Array(20).fill(false)};
  const record=JSON.stringify({kind:'paper',source:'January exam',date:1,title:'January practice exam',result:'Last saved in progress',rows:[]});
  for(const version of [undefined,2,paperVersion-1]){
    p.storage.clear();
    p.storage.set(key,JSON.stringify({...old,version}));p.storage.set(historyPrefix+'exam-7-1',record);
    await p.open();
    assert.match(p.view.innerHTML,/older set of questions/);
    assert.match(p.view.innerHTML,/cannot be resumed/);
    assert.match(p.view.innerHTML,/startExam/);
    assert.equal(p.storage.get(historyPrefix+'exam-7-1'),record);
    p.start();
    assert.equal(p.storage.get(historyPrefix+'exam-7-1'),record);
    assert.equal(p.saved().version,paperVersion);
  }
}));
test('the start page gives the confirmed date and labels the split as an assumption',()=>withPage(async p=>{
  await p.open();
  assert.match(p.view.innerHTML,/22 January 2027/);
  assert.match(p.view.innerHTML,/assumption/);
  assert.doesNotMatch(p.view.innerHTML,/Rescheduled/i);
  assert.match(p.view.innerHTML,/Venue to be announced/);
}));
