import {saveRecord,figureText} from './attempt-store.js';
import {esc,figure} from './diagrams.js';
import {makePaper,paperVersion} from './term-questions.js';

import {makeMultiPaper,multiMarks} from './term-multi.js';

import {choosePlan,makeVariedPaper,originalPlan,validPlan} from './term-variety.js';

let cached;
function paperFor(seed,format,plan) {
  const layout=plan?.join(',');
  if(cached?.seed!==seed || cached.format!==format || cached.layout!==layout) {
    const items=format==='varied'?makeVariedPaper(seed,plan):format==='multi'?makeMultiPaper(seed):makePaper(seed);
    cached={seed,format,layout,items};
  }
  return cached.items;
}
function validAnswer(answer,q) {
  if(answer===null)return true;
  const valid=i=>Number.isInteger(i)&&i>=0&&i<q.choices.length;
  if(!q.options)return valid(answer);
  return Array.isArray(answer)&&answer.length>0&&answer.length<=q.choices.length&&answer.every(valid)&&new Set(answer).size===answer.length;
}
const key = 'discrete-lab-term-test-v'+paperVersion;
const view = document.getElementById('examView');
const size = 20, logicCount = 14;
let storageAvailable = true;
const safeParse = raw => JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
function read() {
  if (!storageAvailable) return null;
  try {
    const raw=localStorage.getItem(key);
    if(!raw || raw.length>65536)return null;
    const s=safeParse(raw);
    const format=s?.format??'single';
    if (s && ['single','multi','varied'].includes(format) && (format!=='varied' || validPlan(s.plan)) && Number.isSafeInteger(s.seed) && s.seed>=0 && s.seed<=0xffffffff &&
      Number.isInteger(s.minutes) && s.minutes>0 && s.minutes<=240 &&
      (s.phase==='paused'
        ? s.deadline===null && Number.isSafeInteger(s.remainingMs) && s.remainingMs>0 && s.remainingMs<=s.minutes*60000
        : Number.isSafeInteger(s.deadline) && s.deadline>0) &&
      Number.isInteger(s.at) && s.at>=0 && s.at<size &&
      Array.isArray(s.answers) && s.answers.length===size && s.answers.every((x,i)=>validAnswer(x,paperFor(s.seed,format,format==='varied'?s.plan:undefined)[i])) &&
      Array.isArray(s.flags) && s.flags.length===size && s.flags.every(x=>typeof x==='boolean') &&
      ['active','paused','submitted','expired'].includes(s.phase)) {
      const startedAt=Number.isSafeInteger(s.startedAt)&&s.startedAt>=0&&s.startedAt<=8640000000000000?s.startedAt:null;
      const recordedTime=s.phase==='submitted' && Number.isSafeInteger(s.elapsedMs) && s.elapsedMs>=0 && s.elapsedMs<=s.minutes*60000;
      return {startedAt,format,...(format==='varied'?{plan:s.plan}:{}),seed:s.seed,minutes:s.minutes,deadline:s.deadline,phase:s.phase,at:s.at,answers:s.answers.map(x=>Array.isArray(x)?[...x]:x),flags:[...s.flags],...(s.phase==='paused'?{remainingMs:s.remainingMs}:{}),...(recordedTime?{elapsedMs:s.elapsedMs}:{})};
    }
  } catch { /* A browser with storage disabled can still run a paper. */ }
  return null;
}
let state=read(), paper=state?paperFor(state.seed,state.format,state.plan):[], confirming=false, configuring=!state;
function save() {
  try {localStorage.setItem(key, JSON.stringify(state));}
  catch {storageAvailable=false;}
  if(state.phase==='active'||state.phase==='paused')recordOpenPaper();
}
function recordTerm(result,rows) {
  saveRecord('term-'+state.seed+'-'+(state.startedAt??'earlier'),{kind:'paper',source:'Term test',
    date:state.startedAt,title:'End-of-term practice paper',result,rows});
}
function recordOpenPaper() {
  recordTerm((state.phase==='paused'?'Paused':'Last saved in progress')+' · '+countAnswers()+'/'+size+' answered',
    [{label:'Current attempt',details:['Open the Term test tab to continue this paper or see its final result.']}]);
}
function focusTitle() {view.querySelector('[data-title]')?.focus();}
function expiry() {
  if (!state || state.phase!=='active' || Date.now()<state.deadline) return false;
  state.phase='expired';confirming=false;configuring=false;save();return true;
}
function timeLeft(ms) {
  const seconds=Math.max(0,Math.ceil(ms/1000));
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function clock() {
  if (state?.phase!=='active') return;
  const remaining=state.deadline-Date.now();
  if (remaining<=0) {sync();return;}
  const el=document.getElementById('examTime');
  if (el) el.textContent=timeLeft(remaining);
}
function paused() {
  return `<section class="exam-card"><h1 data-title tabindex="-1">Test paused</h1>
    <p><strong>${timeLeft(state.remainingMs)} remaining</strong> · Question ${state.at+1} of ${size} · ${countAnswers()} answered</p>
    <p>${storageAvailable?'You can close this tab. Return to the Term test tab in the same browser on this device to continue.':'This browser could not save your pause. Keep this tab open to continue this attempt.'} The timer restarts when you resume.</p>
    <button type="button" class="primary" data-act="resume">Resume test</button></section>`;
}
function intro() {
  return `<section class="exam-intro"><span class="kicker">ECS407U · Weeks 1–9</span>
    <h1 data-title tabindex="-1">End-of-term practice paper</h1>
    <p>Generate your own paper with 14 logic questions and six discrete structures questions. Select your answers online, then review the reasoning after you finish.</p></section>
    <div class="exam-layout"><section class="exam-card"><h2>Generate a practice paper</h2>
    <p>Work through truth tables, equivalence, counterexamples and box proofs, followed by sets, relations, functions, graphs, trees and directed graphs. Tick every statement you judge to be true. Each question is worth 5 marks. The 5 marks are split equally between the true statements. A separate 5-mark penalty is split equally between the false statements. Each false tick deducts its share. For example, if there are two true and two false statements, each true tick earns 2.5 marks and each false tick loses 2.5. Leaving a box blank earns zero. Your score for a question cannot fall below zero.</p>
    <form id="startExam"><label for="examMinutes"><strong>Time allowance in minutes</strong></label>
    <input id="examMinutes" name="minutes" type="number" min="1" max="240" step="1" required value="${state?.minutes??50}" aria-describedby="extraTime">
    <p id="extraTime">The standard test is 50 minutes. If you have approved extra time, enter your total allowance here.</p>
    <button class="primary" type="submit">Generate practice paper</button>
    ${state?'<button class="secondary" type="button" data-act="results">Back to my results</button>':''}</form>
    <p>The timer starts when you generate the paper. Select Pause test before you leave to save your remaining time. Otherwise the timer keeps running while the tab is closed. You can revisit past results in <a href="./history.html">Attempt history</a>.</p></section>
    <aside class="notes"><div class="notetitle">Test conditions</div><p>The rescheduled term test is Thursday 3 December 2026, in your allocated lab slot.</p><p>Closed book except for one A4 notes/formula sheet. Use pen and paper for working. Jape, truth-table software and AI tools are prohibited. Select answers online. Handwritten proofs are not submitted for marking.</p>
    <p>These are original practice questions covering teaching through Week 9 (19 November). Week 10 is for consolidation.</p></aside></div>`;
}
function problem(q) {
  const proof=q.proof.length?'<ol class="exam-proof" aria-label="Numbered box proof">'+q.proof.map((line,i)=>{
    const next=q.proof[i+1];
    let formula=esc(line.formula);
    // Keep the outer rule continuous while an inner assumption is open.
    for(let depth=line.depth;depth>0;depth--){
      const opens=line.start && line.depth===depth;
      const closes=!next || next.depth<depth || (next.start && next.depth===depth);
      const classes=['inside',opens?'starts':'',closes?'ends':''].filter(Boolean).join(' ');
      formula='<span class="'+classes+'">'+formula+'</span>';
    }
    return '<li><span>'+(i+1)+'</span><span class="proof-formula">'+formula+'</span><small>'+esc(line.reason)+'</small></li>';
  }).join('')+'</ol>':'';
  return (q.figure?figure(q.figure):'')+(q.data?'<p class="exam-given">'+esc(q.data)+'</p>':'')+proof;
}
const countAnswers = () => state.answers.filter(x=>x!==null).length;
function statusBar() {
  return '<div class="exam-meta"><strong>End-of-term practice paper</strong><span>Time left <span role="timer" class="exam-clock" id="examTime"></span></span><button type="button" class="secondary" data-act="pause">Pause test</button></div>';
}
function navButton(i) {
  const answered=state.answers[i]!==null, flagged=state.flags[i];
  return `<button type="button" class="${answered?'answered':''} ${flagged?'flagged':''}" data-jump="${i}" aria-label="Question ${i+1}, ${answered?'answered':'unanswered'}${flagged?', flagged':''}" ${i===state.at?'aria-current="step"':''}>${i+1}${flagged?'*':''}</button>`;
}
const choiceLetter = i => String.fromCharCode(65+i);
function active() {
  if(confirming) return statusBar()+`<section class="exam-card"><h2 data-title tabindex="-1">Submit your paper?</h2><p>You have answered ${countAnswers()} of 20 questions. ${size-countAnswers()} unanswered · ${state.flags.filter(Boolean).length} flagged. Submitting ends this attempt and opens the explanations.</p><div class="actions"><button class="primary" data-act="submit">Submit paper</button><button class="secondary" data-act="back">Keep working</button></div></section>`;
  const i=state.at,q=paper[i];
  return statusBar()+`<div class="exam-layout"><section class="exam-card">
    <span class="kicker">${i<logicCount?'Logic':'Discrete structures'} · Question ${i+1} of 20</span>
    <h2 data-title tabindex="-1">${esc(q.prompt)}</h2>${problem(q)}
    <fieldset><legend>${q.options?'Tick all true options. Incorrect ticks lose marks.':'Select one answer (A-D)'}</legend>${q.choices.map((choice,j)=>`<label class="exam-option"><input name="answer" type="${q.options?'checkbox':'radio'}" value="${j}" ${(q.options?state.answers[i]?.includes(j):state.answers[i]===j)?'checked':''}><span class="exam-option-letter">${choiceLetter(j)}</span><span>${esc(choice)}</span></label>`).join('')}</fieldset>
    <label><input type="checkbox" id="flagQuestion" ${state.flags[i]?'checked':''}> Flag for review</label>
    <div class="genpaging"><button class="secondary" data-act="prev" ${i===0?'disabled':''}>Previous</button>${i===size-1?'<button class="primary" data-act="finish">Finish paper</button>':'<button class="primary" data-act="next">Next question</button>'}</div></section>
    <aside class="exam-card"><h3>Your paper</h3><p id="answeredCount">${countAnswers()} of 20 answered</p><div id="examNav" class="exam-index">${paper.map((_,j)=>navButton(j)).join('')}</div>
    <p>Shaded numbers are answered. An asterisk marks a flagged question.</p><button class="secondary" data-act="finish">Finish and review</button>
    ${storageAvailable?'':'<p>This browser cannot save your attempt. Keep this tab open.</p>'}</aside></div>`;
}
function durationLabel(){
  const ms=state.phase==='expired'?state.minutes*60000:state.elapsedMs;
  if(ms===undefined)return 'Time taken was not recorded';
  const seconds=Math.floor(ms/1000);
  return 'Time taken: '+Math.floor(seconds/60)+' min '+(seconds%60)+' sec';
}
function results() {
  const duration=durationLabel();
  const multi=state.format!=='single',max=multi?5:1;
  const marks=paper.map((q,i)=>multi?multiMarks(q,state.answers[i]):Number(q.answer===state.answers[i]));
  const correct=marks.map(m=>m===max);
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const display=x=>Number(x.toFixed(2));
  const score=sum(marks),logic=sum(marks.slice(0,logicCount));
  recordTerm((state.phase==='expired'?'Time expired':'Submitted')+' · '+display(score)+'/'+(size*max)+' marks · '+duration,
    // The history page escapes these lines when it renders them.
    paper.map((q,i)=>{
      const answer=state.answers[i];
      const picks=answer===null?[]:multi?answer:[answer];
      const solution=multi?q.choices.filter((_,j)=>q.options[j].correct):[q.choices[q.answer]];
      const details=[q.data,figureText(q.figure),
        ...q.proof.map((l,j)=>'  '.repeat(l.depth)+(j+1)+'. '+l.formula+' · '+l.reason),
        'Your answer: '+(picks.length?picks.map(j=>q.choices[j]).join(' / '):'Unanswered'),
        'Correct answer: '+solution.join(' / ')+(q.explanation?' · '+q.explanation:''),
        ...(multi?q.options.map((o,j)=>choiceLetter(j)+'. '+o.text+' — '+(o.correct?'True. ':'False. ')+o.why):[])];
      return {label:'Q'+(i+1)+' · '+display(marks[i])+'/'+max+' · '+q.prompt,details:details.filter(Boolean)};
    }));
  const missed=paper.map((_,i)=>i).filter(i=>!correct[i]);
  function review(q,i) {
    const answer=state.answers[i];const result=correct[i]?'Correct':answer===null?'Unanswered':marks[i]>0?'Partially correct':'Incorrect';
    const choiceReview=multi?'<ul class="exam-option-review">'+q.options.map((option,j)=>{
      const ticked=answer?.includes(j)??false;
      const status=option.correct?(ticked?'True · You ticked this':'True · You left this blank'):(ticked?'False · You ticked this':'False · You left this blank');
      return '<li><strong>'+choiceLetter(j)+'. '+esc(option.text)+'</strong><br>'+status+' · '+esc(option.why)+'</li>';
    }).join('')+'</ul>':'';
    return `<details class="exam-card exam-review" ${!correct[i]?'open':''}><summary><strong>Q${i+1} · ${result}${multi?' · '+display(marks[i])+'/5':''}</strong> · ${esc(q.topic)}</summary>
      <h3>${esc(q.prompt)}</h3>${problem(q)}
      ${multi?choiceReview:`<p><strong>Your answer</strong> · ${answer===null?'Unanswered':choiceLetter(answer)+' · '+esc(q.choices[answer])}</p>
      ${correct[i]?'':'<p><strong>Correct answer</strong> · '+choiceLetter(q.answer)+' · '+esc(q.choices[q.answer])+'</p>'}`}
      <p><strong>Reasoning</strong> · ${esc(q.explanation)}</p><p class="reading">${esc(q.reading)}</p></details>`;
  }
  return `<section class="exam-intro"><span class="kicker">${state.phase==='expired'?'Time is up':'Paper submitted'}</span><h1 data-title tabindex="-1">${display(score)} / ${size*max}</h1>
    <p><strong>${duration}</strong></p>
    <p>Logic ${display(logic)}/${logicCount*max} · Discrete structures ${display(score-logic)}/${(size-logicCount)*max}. ${multi?'Each question is worth 5 marks. Totals use unrounded marks.':'Each practice question is worth one point.'} Unanswered questions score zero.</p></section>
    <div class="sectionhead"><h2>Review your paper</h2><button class="primary" data-act="new">Generate another paper</button></div>
    <p>${missed.length?'Questions where you lost marks appear first. Open any question to see your choices and the explanation.':'You answered every question correctly. Open a question to review its reasoning.'}</p>
    ${missed.map(i=>review(paper[i],i)).join('')}${paper.map((q,i)=>correct[i]?review(q,i):'').join('')}
    <p>Optional reading for logic: Huth and Ryan, <i>Logic in Computer Science</i>, chapter 1 on propositional logic.</p>`;
}
function render(focus=false) {
  expiry();
  if(configuring)view.innerHTML=intro();
  else if(state.phase==='paused')view.innerHTML=paused();
  else view.innerHTML=state.phase==='active'?active():results();
  clock();if(focus)focusTitle();
}
function sync() {
  const latest=read();
  if(latest && JSON.stringify(latest)!==JSON.stringify(state)){
    const changedPaper=latest.seed!==state?.seed || latest.format!==state?.format || latest.plan?.join(',')!==state?.plan?.join(',');
    state=latest;if(changedPaper)paper=paperFor(state.seed,state.format,state.plan);
    confirming=false;configuring=false;render();return false;
  }
  if(expiry()){render(true);return false;}
  return true;
}
view.addEventListener('submit',event=>{
  if(event.target.id!=='startExam')return;
  event.preventDefault();if(!sync()||!configuring)return;
  const form=new FormData(event.target);
  const minutes=Number(form.get('minutes'));
  if(!Number.isInteger(minutes)||minutes<1||minutes>240)return;
  let seed=crypto.getRandomValues(new Uint32Array(1))[0];
  if(seed===state?.seed)seed=(seed+1)>>>0;
  const previous=state?.plan??(state?.format==='multi'?originalPlan:[]);
  const plan=choosePlan(seed,previous);
  paper=paperFor(seed,'varied',plan);
  state={startedAt:Date.now(),format:'varied',plan,seed,minutes,deadline:Date.now()+minutes*60000,phase:'active',at:0,answers:Array(size).fill(null),flags:Array(size).fill(false)};
  confirming=false;configuring=false;save();render(true);
});
view.addEventListener('change',event=>{
  if(!state||state.phase!=='active'||!sync())return;
  if(event.target.name==='answer'){
    const choice=Number(event.target.value);
    const q=paper[state.at];
    if(!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return;
    if(q.options){
      const picks=new Set(state.answers[state.at]??[]);
      if(event.target.checked)picks.add(choice);else picks.delete(choice);
      state.answers[state.at]=picks.size?[...picks].sort((a,b)=>a-b):null;
    }else state.answers[state.at]=choice;
  }
  else if(event.target.id==='flagQuestion')state.flags[state.at]=Boolean(event.target.checked);
  else return;
  save();document.getElementById('answeredCount').textContent=countAnswers()+' of 20 answered';
  document.getElementById('examNav').children[state.at].outerHTML=navButton(state.at);
});
view.addEventListener('click',event=>{
  const button=event.target.closest('[data-act],[data-jump]');
  if(!button||!state||!sync())return;
  const act=button.dataset.act;
  if(state.phase==='paused'){
    if(act!=='resume')return;
    state.deadline=Date.now()+state.remainingMs;
    delete state.remainingMs;
    state.phase='active';save();render(true);return;
  }
  if(state.phase!=='active'){
    if(act==='new'||act==='results'){configuring=act==='new';render(true);}
    return;
  }
  if(act==='pause'){
    const remaining=state.deadline-Date.now();
    if(remaining<=0){render(true);return;}
    state.remainingMs=Math.min(remaining,state.minutes*60000);
    state.deadline=null;state.phase='paused';confirming=false;
  }
  else if(act==='finish')confirming=true;
  else if(act==='back')confirming=false;
  else if(act==='submit'&&confirming){
    const allowance=state.minutes*60000;
    const remaining=state.deadline-Date.now();
    if(remaining<=0){render(true);return;}
    state.elapsedMs=Math.max(0,allowance-remaining);
    state.phase='submitted';confirming=false;
  }
  else if(act==='next')state.at=Math.min(size-1,state.at+1);
  else if(act==='prev')state.at=Math.max(0,state.at-1);
  else if(button.hasAttribute('data-jump')){
    const idx=Number(button.dataset.jump);
    if(!Number.isInteger(idx)||idx<0||idx>=size)return;
    state.at=idx;
  }
  else return;
  save();render(true);
});
window.addEventListener('storage',event=>{if(event.key===key)sync();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync();clock();}});
render();
if(state?.phase==='active'||state?.phase==='paused')recordOpenPaper();
setInterval(clock,500);
