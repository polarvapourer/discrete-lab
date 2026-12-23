import {recordCheck,figureText} from './attempt-store.js';
import {pythonPanel} from './python-panel.js';
import {workspacePython} from './workspace-python.js';
import {guidanceCheckbox, guidanceEnabled, saveGuidance} from './guided.js';
import {wireGenerator,generatorView,openGeneratorSetup,hasSharedSet,stopPlayback} from './practice-set.js?v=exam-2';
import {topics,topicOrder} from './lessons.js';
import {esc,icon,figure} from './diagrams.js';
import {explore,changeExplore} from './explore.js?v=exam-2';
import {changeTool,pressTool,pressCell,toolFields} from './explore-topics.js';
import {learnView,wireLearn} from './learn.js';
const $=id=>document.getElementById(id);
const app=$('app'), modal=$('modal'), key='discrete-lab-progress-v1';
let topic=0, position=topics.map(()=>0),mode='practice',page=hasSharedSet?'generator':new URLSearchParams(location.search).get('guide')==='1'?'guide':'workspace';
let guided = guidanceEnabled();
const attempts=new Map(),allIds=topics.flatMap((t,i)=>t.questions.map((_,j)=>i+'-'+j));
const safeParse=raw=>JSON.parse(raw,(k,v)=>(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v);
function readIds(k){try{const raw=localStorage.getItem(k);if(raw&&raw.length<=32768){const saved=safeParse(raw);if(Array.isArray(saved))return new Set(saved.filter(id=>typeof id==='string'&&allIds.includes(id)));}}catch{}return new Set();}
const solved=readIds(key);
// Checking an answer, right or wrong, opens the notes and the solution for that idea.
const attemptedKey='discrete-lab-attempted-v1',attempted=new Set([...readIds(attemptedKey),...solved]);
const id=()=>topic+'-'+position[topic];
const t=()=>topics[topic];
const q=()=>t().questions[position[topic]];
function attempt(){if(!attempts.has(id()))attempts.set(id(),{picks:[],hint:false,feedback:'',good:false,reveal:false});return attempts.get(id());}
function save(){try{localStorage.setItem(key,JSON.stringify([...solved]));localStorage.setItem(attemptedKey,JSON.stringify([...attempted]));}catch{}}
const unlocked=n=>t().questions.some((x,i)=>x.note===n&&attempted.has(topic+'-'+i));
function noteBody(n){const v=t().notes[n];return unlocked(n)?`<div class="formula">${esc(v[1])}</div><p>${esc(v[2])}</p>`:`<p>Locked. Check an answer to a question on this idea to open it.</p><button class="secondary" data-question="${t().questions.findIndex(x=>x.note===n)}">Go to a question</button>`;}
const pad=n=>String(n).padStart(2,'0');
function header(){ $('generate').setAttribute('aria-current',page==='generator'?'page':'false'); $('total').textContent=solved.size+' / '+allIds.length+' solved';$('practice').setAttribute('aria-current',page==='workspace'?'page':'false');$('guide').setAttribute('aria-current',page==='guide'?'page':'false');}
function tabs(){return '<div class="tabs" role="group" aria-label="Choose topic">'+topicOrder.map(i=>[topics[i],i]).map(([v,i])=>`<button class="tab ${topic===i?'active':''}" data-topic="${i}" aria-pressed="${topic===i}"><span class="iconbox">${icon(v.icon)}</span>${esc(v.name)}${v.week?`<small>Wk ${v.week}</small>`:''}</button>`).join('')+'</div>';}
function notes(){const n=q().note;return `<div class="notes fieldnote"><div class="notetitle">${icon('book')} Field notes</div><h3>${esc(t().notes[n][0])}</h3>${noteBody(n)}<button class="guidebtn" data-guide>${icon('guide')} Open topic guide</button></div>`;}
function library(){return `<div class="library"><div class="libhead"><h3>Exercise list</h3><small>${t().questions.length} exercises</small></div>${t().questions.map((v,i)=>`<button class="qrow ${position[topic]===i&&mode==='practice'?'active':''}" data-question="${i}"><span class="qnum">${pad(i+1)}</span>${esc(v.title)}<span class="qstate" aria-label="${solved.has(topic+'-'+i)?'solved':'unsolved'}">${solved.has(topic+'-'+i)?'✓':'○'}</span></button>`).join('')}</div>`;}
function exercise(){const x=q(),a=attempt(),many=x.correct.length>1;
 return `<section class="panel"><div class="panelhead"><span class="kicker">${icon('pencil')} Guided exercise</span><div class="practice-controls">${guidanceCheckbox(guided)}<span class="counter">${pad(position[topic]+1)} / ${pad(t().questions.length)}</span></div></div><div class="panelbody">
 <h2 id="questionTitle" tabindex="-1">${esc(x.title)}</h2><p class="prompt">${esc(x.prompt)}</p>
 <div id="diagram">${figure(x.figure,a.picks.map(i=>i+1))}</div>
 ${guided && !a.good ? '<p class="message"><b>Where to start.</b> '+esc(x.hint)+'</p>' : ''}
 <div class="answerlabel" id="answerLabel">${many?'Select all that apply':'Choose one answer'} (A–${String.fromCharCode(64+x.choices.length)})</div><div class="choices" role="group" aria-labelledby="answerLabel">${x.choices.map((v,i)=>`<button class="choice" data-pick="${i}" aria-pressed="${a.picks.includes(i)}"><strong>${String.fromCharCode(65+i)}.</strong> ${esc(v)}</button>`).join('')}</div>
 <div class="actions"><button class="primary" data-check>Check answer</button>${guided ? '' : '<button class="secondary" data-hint aria-expanded="'+a.hint+'">Hint</button>'}<button class="ghost" data-solution aria-expanded="${a.reveal}" ${attempted.has(id())?'':'disabled'}>${a.reveal?'Hide solution':attempted.has(id())?'Show solution':'Solution opens after an attempt'}</button></div>
 <div id="feedback" aria-live="polite">${a.feedback?`<p class="message ${a.good?'good':''}">${esc(a.feedback)}</p>`:''}</div>
 ${a.hint&&!guided?'<p class="message"><b>Hint.</b> '+esc(x.hint)+'</p>':''}
 ${a.reveal?'<p class="message"><b>Worked solution.</b> '+esc(x.solution)+'</p>':''}
 ${pythonPanel(workspacePython(x))}
 ${a.good||a.reveal?'<div class="actions"><button class="secondary" data-next>'+(position[topic]+1<t().questions.length?'Next exercise':topic!==topicOrder.at(-1)?'Next topic':'View progress')+'</button></div>':''}
 </div></section>`;}
function guide(){return `<section class="guide"><div class="guidecard"><span class="smallcap">${t().week?'Week '+t().week+' · ':''}Study guide</span><h2 class="guide-heading" tabindex="-1">${esc(t().heading)}</h2>${t().notes.map((n,i)=>`<details ${q().note===i?'open':''}><summary>${esc(n[0])}</summary>${noteBody(i)}</details>`).join('')}${t().reading?'<h3>Where to read</h3><p>'+esc(t().reading)+'</p>':''}<div class="actions"><button class="primary" data-work>Practise ${esc(t().name.toLowerCase())}</button></div></div><p>For the logic part of ECS407U, use the lecturer’s <a href="https://sr123.github.io/box-proofs/" rel="noopener noreferrer">Box proofs workspace</a>.</p></section>`;}
function render(focus,fallback){
 header();if(page==='generator'){app.innerHTML=generatorView(render,guided);if(focus)app.querySelector(focus)?.focus({preventScroll:true});return;}stopPlayback();app.innerHTML=tabs()+(page==='guide'?guide():`<div class="sectionhead"><h2>${esc(t().heading)}</h2><div class="minitabs" role="group" aria-label="Workspace mode">${['practice','explore','learn'].map(k=>`<button class="${k===mode?'selected':''}" data-mode="${k}" aria-pressed="${k===mode}">${{practice:'Practice',explore:'Explore',learn:'Learn'}[k]}</button>`).join('')}</div></div>${mode==='learn'?learnView(topic):`<div class="workspace">${mode==='practice'?exercise():explore(topic)}<aside>${notes()}${library()}</aside></div>`}`);
 if(focus)(app.querySelector(focus)??app.querySelector(fallback))?.focus({preventScroll:true});
}
function progress(){ $('modalTitle').textContent='Your progress';$('modalBody').innerHTML='<p class="modalcopy">Exercises you have answered correctly on this browser. <a href="./history.html">View attempt history</a></p>'+topicOrder.map(i=>{const t=topics[i],n=t.questions.filter((_,j)=>solved.has(i+'-'+j)).length;return `<div class="prow"><strong>${esc(t.name)}</strong><span>${n} of ${t.questions.length}</span></div><progress class="progressfill" max="${t.questions.length}" value="${n}" aria-label="${esc(t.name)} progress"></progress>`;}).join('');modal.showModal();}
function clearSharedURL(){if(location.search)history.replaceState(null,'',location.pathname);}
function openWorkspace(){clearSharedURL();page='workspace';mode='practice';render();}
function goQuestion(i){clearSharedURL();position[topic]=i;page='workspace';mode='practice';render('#questionTitle');$('questionTitle')?.scrollIntoView({block:'nearest'});}
function check(){const a=attempt(),x=q(),extra=a.picks.find(i=>!x.correct.includes(i));
 a.good=false;
 if(!a.picks.length)a.feedback='Choose an answer first, then check it.';
 else if(extra!==undefined){
  if(x.figure.type==='venn'){const n=extra+1;const region=n<=2?'only in A':n<=4?'in both A and B':n<=6?'only in B':'outside both sets';a.feedback=n+' is '+region+'. Check whether that matches the operation.';}
  else a.feedback='Recheck “'+x.choices[extra]+'”. '+x.hint;
 }else if(a.picks.length<x.correct.length)a.feedback='Every selection so far is correct. There is at least one more to include.';
 else {a.good=true;a.feedback='Correct. '+x.solution;solved.add(id());}
 if(a.picks.length){attempted.add(id());save();}
 if(a.picks.length)recordCheck('Workspace · '+t().name,x.title,a.good?'Correct':'Incorrect',[
   x.prompt,figureText(x.figure),'Options: '+x.choices.join(' / '),'Your answer: '+a.picks.map(i=>x.choices[i]).join(', '),a.feedback
 ]);
 render('[data-check]');
}
app.addEventListener('click',e=>{
 const diagramPick=e.target.closest('[data-venn]');
 if(diagramPick&&page!=='generator'){app.querySelector('[data-pick="'+(Number(diagramPick.dataset.venn)-1)+'"]')?.click();return;}
 const region=e.target.closest('[data-region]');
 if(region){changeTool('region',region.dataset.region);render('[data-field="region"][value="'+Number(region.dataset.region)+'"]');return;}
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('topic'in d){const i=Number(d.topic);if(Number.isInteger(i)&&i>=0&&i<topics.length){topic=i;render('[data-topic="'+topic+'"]');}}
 else if('question'in d){const i=Number(d.question);if(Number.isInteger(i)&&i>=0&&i<t().questions.length)goQuestion(i);}
 else if('mode'in d&&['practice','explore','learn'].includes(d.mode)){mode=d.mode;render('[data-mode="'+mode+'"]');}
 else if('pick'in d){const a=attempt(),i=Number(d.pick);if(Number.isInteger(i)&&i>=0&&i<q().choices.length){a.picks=a.picks.includes(i)?a.picks.filter(x=>x!==i):q().correct.length===1?[i]:[...a.picks,i];a.feedback='';a.good=false;render('[data-pick="'+i+'"]');}}
 else if('check'in d)check();
 else if('hint'in d){attempt().hint=!attempt().hint;render('[data-hint]');}
 else if('solution'in d){if(!attempted.has(id()))return;attempt().reveal=!attempt().reveal;render('[data-solution]');}
 else if('next'in d){if(position[topic]+1<t().questions.length)goQuestion(position[topic]+1);else if(topic!==topicOrder.at(-1)){topic=topicOrder[topicOrder.indexOf(topic)+1];goQuestion(0);}else progress();}
 else if('guide'in d){page='guide';render('.guide-heading');document.querySelector('.guide').scrollIntoView({block:'start'});}
 else if('work'in d){openWorkspace();app.querySelector('[data-mode="practice"]')?.focus({preventScroll:true});}
 else if('cell'in d){pressCell(d.cell);render('[data-cell="'+d.cell+'"]');}
 else if('tool'in d){pressTool(d.tool);render('[data-tool="'+d.tool+'"]',d.tool==='lawCheck'?'[data-tool="lawNext"]':'[data-field="law"]');}
 else if('pair'in d){changeExplore('pair',d.pair);const escPair=typeof CSS!=='undefined'&&CSS.escape?CSS.escape(d.pair):d.pair;render('[data-pair="'+escPair+'"]');}
});
app.addEventListener('change',e=>{const c=e.target;
 if(c.hasAttribute('data-guided')){
  guided=c.checked;
  saveGuidance(guided);
  render('[data-guided]');
  return;
 }
 if(!c.dataset.field||c.type==='text')return;(toolFields.has(c.dataset.field)?changeTool:changeExplore)(c.dataset.field,c.value,c.checked);const escField=typeof CSS!=='undefined'&&CSS.escape?CSS.escape(c.dataset.field):c.dataset.field;const escVal=typeof CSS!=='undefined'&&CSS.escape?CSS.escape(c.value):c.value;const s='[data-field="'+escField+'"]'+(c.type==='checkbox'&&c.hasAttribute('value')?'[value="'+escVal+'"]':'');render(s);});
// Typing is stored without a redraw, so the cursor and the next click are not lost.
app.addEventListener('input',e=>{if(e.target.type==='text'&&toolFields.has(e.target.dataset.field))changeTool(e.target.dataset.field,e.target.value);});
app.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const press={shadeText:'shadeCheck',formula:'formulaUse'}[e.target.dataset?.field];if(press){e.preventDefault();app.querySelector('[data-tool="'+press+'"]').click();}});
$('progress').onclick=progress;$('close').onclick=()=>modal.close();modal.addEventListener('click',e=>{if(e.target===modal&&!(e.clientX>=modal.getBoundingClientRect().left&&e.clientX<=modal.getBoundingClientRect().right&&e.clientY>=modal.getBoundingClientRect().top&&e.clientY<=modal.getBoundingClientRect().bottom))modal.close();});
wireGenerator(app);
wireLearn(app,render);
$('generate').addEventListener('click',event=>{
 if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 openGeneratorSetup();
 page='generator';
 render();
 const target=event.currentTarget.href;
 if(location.href!==target)history.pushState(null,'',target);
 $('generatorTitle').focus();
 event.preventDefault();
});
window.addEventListener('popstate',()=>location.reload());
$('guide').onclick=()=>{clearSharedURL();page='guide';render();};$('practice').onclick=openWorkspace;
render();
