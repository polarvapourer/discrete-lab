// Learn mode in the Workspace. The rules are in learn-state.js and the questions in learn-paths.js.
import {recordCheck} from './attempt-store.js';
import {esc,icon,figure} from './diagrams.js';
import {courses} from './learn-paths.js';
import {topics} from './lessons.js';
import {courseFor,questionFor,shown,begin,pick,check,tell,back,next,ready,beginFinal,restore,levelWords,target} from './learn-state.js';

const key='discrete-lab-learn-v1',maxSize=65536;
const safeParse=raw=>JSON.parse(raw,(k,v)=>(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v);
const states=new Map();
try{
  const raw=localStorage.getItem(key),saved=raw&&raw.length<=maxSize?safeParse(raw):null;
  if(saved?.version===1&&saved.courses&&typeof saved.courses==='object')for(const c of courses){
    const state=restore(c,saved.courses[c.topic]);
    if(state)states.set(c.topic,state);
  }
}catch{}
function save(){
  try{
    const text=JSON.stringify({version:1,courses:Object.fromEntries(states)});
    if(text.length<=maxSize)localStorage.setItem(key,text);
  }catch{}
}
let topic=0;
const button=(action,text,kind='secondary')=>`<button class="${kind}" data-learn="${action}">${text}</button>`;
const name=c=>topics[c.topic].name;
function skillMap(course,state){
  const now=state?.stage==='learn'?state.q?.skill:-1,hidden=!state||state.stage==='place';
  return `<div class="notes"><div class="notetitle">${icon('book')} Skill map</div>${hidden?'<p>Your levels appear here after the first questions.</p>':''}<ul class="skillmap">${course.skills.map((s,k)=>{
    const level=state?.skills[k].level;
    return `<li ${now===k?'aria-current="step"':''}><strong>${esc(s.name)}</strong>${hidden?'':`<progress class="progressfill" max="5" value="${level}" aria-label="${esc(s.name)}, level ${level} of 5"></progress><small>${level} / 5 · ${levelWords[level]}</small>`}</li>`;
  }).join('')}</ul><p>A level rises after two different correct answers, at least one of them without help. Review questions can lower it.</p></div>`;
}
const frame=(course,state,label,count,body)=>`<div class="workspace"><section class="panel"><div class="panelhead"><span class="kicker">${icon('pencil')} ${esc(label)}</span><span class="counter">${esc(count)}</span></div><div class="panelbody">${body}</div></section><aside>${skillMap(course,state)}</aside></div>`;
const title=text=>`<h2 id="learnTitle" tabindex="-1">${esc(text)}</h2>`;
const changed=q=>q.change.length?`<p class="message ${q.change[1]>q.change[0]?'good':''}"><b>Level ${q.change[0]} → ${q.change[1]}:</b> ${levelWords[q.change[1]]}.</p>`:'';

function answerBox(x,q){
  if(x.type==='number')return `<label class="answerlabel" for="learnNumber">Your answer (a whole number)</label><input id="learnNumber" class="numanswer" inputmode="numeric" maxlength="12" autocomplete="off" value="${esc(q.text)}">`;
  return `<div class="answerlabel" id="learnLabel">${x.type==='one'?'Choose one answer':'Select all that apply'}</div><div class="choices learnchoices" role="group" aria-labelledby="learnLabel">${x.choices.map((v,i)=>`<button class="choice" data-lpick="${i}" aria-pressed="${q.picks.includes(v)}">${esc(v)}</button>`).join('')}</div>`;
}
const drawn=x=>x.figure?`<div id="diagram">${figure(x.figure,[])}</div>`:'';
function questionBody(course,state){
  const q=state.q,x=shown(course,state),main=questionFor(course,q),test=state.stage!=='learn';
  const heading=q.step==='narrow'?'Not quite. Try a smaller question':q.step==='sure'?'Are you sure?':main.kind;
  const context=q.step==='sure'?`<p class="prompt">${esc(main.q)}</p>${drawn(main)}<p class="message"><b>Your answer.</b> ${esc(main.right.join(', '))}</p>`:'';
  return title(heading)+context+`<p class="prompt">${esc(x.q)}</p>`+(q.step==='ask'?drawn(x):'')+answerBox(x,q)+
    `<div class="actions">${button('check',test?'Save answer':'Check answer','primary')}${test?button('unsure','I don’t know yet','ghost'):button('tell','Just tell me','ghost')}</div><div aria-live="polite">${q.note?`<p class="message">${esc(q.note)}</p>`:''}</div>`;
}
function doneBody(course,state){
  const q=state.q,x=questionFor(course,q),probe=course.skills[q.skill].probes[q.probe];
  return title(q.ok?'Correct':'Here is the explanation')+`<p class="prompt">${esc(x.q)}</p>${drawn(x)}<p class="message ${q.ok?'good':''}"><b>Answer: ${esc(x.right.join(', '))}</b></p><p>${esc(x.why)}</p>`+
    (!q.ok&&probe?`<p>${esc(probe.q)} <b>${esc(probe.right)}</b><br>${esc(probe.then)}</p>`:'')+(x.challenge?`<p>${esc(x.challenge.q)} <b>${esc(x.challenge.right)}</b><br>${esc(x.challenge.why)}</p>`:'')+changed(q)+
    (q.ok?'':`<p>The next question tests the same idea from another angle.</p>${topics[course.topic].reading?`<p><b>Where to read.</b> ${esc(topics[course.topic].reading)}</p>`:''}`)+
    `<div class="actions">${button('next','Next question','primary')}</div>`;
}
function resultBody(course,state){
  const right=state.rows.filter(r=>r.ok).length,all=right===state.rows.length;
  const weakest=Math.min(...state.skills.map(s=>s.level)),weak=course.skills.filter((_,k)=>state.skills[k].level===weakest).map(s=>s.name);
  return title(all?'Assessment passed':'Not there yet')+`<p class="prompt">${right} of ${state.rows.length} correct. ${weak.length===course.skills.length?'Every skill is at level '+weakest+'.':'Lowest level now ('+weakest+' / 5): '+esc(weak.join(', '))+'.'}</p>`+
    state.rows.map((r,i)=>{const x=questionFor(course,r);return `<details ${r.ok?'':'open'}><summary>${r.ok?'✓':'✗'} ${i+1}. ${esc(course.skills[r.skill]?.name??'Put it together')}</summary><p class="prompt">${esc(x.q)}</p>${drawn(x)}<p>Your answer: <b>${esc(r.said.join(', ')||'none')}</b></p><p>Answer: <b>${esc(x.right.join(', '))}</b><br>${esc(x.why)}</p></details>`;}).join('')+
    `<div class="actions">${button('next','Back to the skill map','primary')}</div>`;
}
export function learnView(at){
  topic=at;
  const course=courseFor(topic),state=states.get(topic);
  if(!course)return `<div class="workspace"><section class="panel"><div class="panelbody"><h2>No Learn path for this topic yet</h2><p class="prompt">Learn mode covers these topics. Use Practice and Explore for ${esc(topics[topic].name.toLowerCase())}.</p><div class="actions">${courses.map(c=>`<button class="secondary" data-topic="${c.topic}">${esc(name(c))}</button>`).join('')}</div></div></section></div>`;
  const many=course.skills.length;
  if(!state)return frame(course,state,'Learn by questions',many+' skills',title('Start with '+many+' short questions')+`<p class="prompt">They go from easier to harder and find your starting level for each skill. You get no answers or hints until they are done.</p><p>After that you answer one question at a time. A wrong answer leads to a smaller question about that mistake, not to the solution. “Just tell me” explains the current question.</p><div class="actions">${button('start','Start','primary')}</div>`);
  if(state.stage==='place')return frame(course,state,'Finding your level',state.q.skill+1+' / '+many,questionBody(course,state));
  if(state.stage==='final')return frame(course,state,'Final assessment',state.rows.length+1+' / '+(many+course.finals.length),questionBody(course,state));
  if(state.stage==='result')return frame(course,state,'Final assessment','Result',resultBody(course,state));
  if(!state.q){
    const done=ready(state);
    return frame(course,state,'Learn by questions','Skill map',title(done?'Every skill is at level '+target+' or higher':'Your starting levels')+`<p class="prompt">${done?'Take the mixed assessment: one question for each skill and '+course.finals.length+' that combine them. You see the results at the end.':'You start with the first skill below level '+target+'. Earlier skills come back for review.'}</p><div class="actions">${done?button('final','Start the assessment','primary')+button('more','Practise more'):button('next','Continue','primary')}</div>`);
  }
  const q=state.q,skill=course.skills[q.skill].name,label=(q.review?'Review · ':'')+skill;
  if(q.step==='back'){
    const probe=course.skills[q.skill].probes[q.probe];
    return frame(course,state,label,'',title('Yes: '+probe.right)+`<p class="prompt">${esc(probe.then)}</p><div class="actions">${button('back','Back to the question','primary')}${button('tell','Just tell me','ghost')}</div>`);
  }
  return frame(course,state,label,'Level '+state.skills[q.skill].level+' / 5',q.step==='done'?doneBody(course,state):questionBody(course,state));
}
function press(action){
  const course=courseFor(topic);
  let state=states.get(topic);
  if(!course)return;
  if(action==='start'&&!state)states.set(topic,state=begin(course,crypto.getRandomValues(new Uint32Array(1))[0]>>>2));
  else if(!state)return;
  else if(action==='check'||action==='unsure'){
    check(course,state,action==='unsure');
    if(state.stage==='result')recordCheck('Learn · '+name(course),'Final assessment',state.rows.filter(r=>r.ok).length+' of '+state.rows.length+' correct',state.rows.map(r=>questionFor(course,r).q+' Your answer: '+(r.said.join(', ')||'none')+(r.ok?' (correct)':' (incorrect)')));
  }
  else if(action==='tell')tell(state);
  else if(action==='back')back(state);
  else if(action==='next'||action==='more')next(course,state,action==='more');
  else if(action==='final')beginFinal(course,state);
  save();
}
export function wireLearn(root,render){
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-learn],[data-lpick]');
    if(!b)return;
    if('lpick' in b.dataset){
      const course=courseFor(topic),state=states.get(topic),i=Number(b.dataset.lpick);
      if(!state?.q)return;
      const choice=shown(course,state).choices[i];
      if(choice===undefined)return;
      pick(course,state,choice);save();render('[data-lpick="'+i+'"]');
      return;
    }
    press(b.dataset.learn);
    render('#learnTitle');
    document.getElementById('learnTitle')?.scrollIntoView({block:'nearest'});
  });
  root.addEventListener('input',e=>{const q=states.get(topic)?.q;if(e.target.id==='learnNumber'&&q){q.text=e.target.value.slice(0,12);save();}});
  root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='learnNumber'){e.preventDefault();root.querySelector('[data-learn="check"]')?.click();}});
}
