// The site may ask and explain, but it must not hand out exam notes. See "What this site does not give you" in the README.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {topics} from '../lessons.js';
import {examBank} from '../exam-questions.js';
import {questions as paperQuestions} from '../paper-questions.js';
import {subjects,levels,generate} from '../generator.js';

const root=new URL('../',import.meta.url),read=f=>fs.readFileSync(new URL(f,root),'utf8');
const files=ext=>fs.readdirSync(root).filter(f=>f.endsWith(ext));
const words=html=>html.replace(/<head>[\s\S]*?<\/head>|<header>[\s\S]*?<\/header>|<[^>]+>/g,' ').replace(/\s+/g,' ');

// Opens index.html's script with a small stand-in for the page and returns what it draws.
let opened=0;
async function openApp({search='',storage={}}={}){
  const store=new Map(Object.entries(storage)),listeners={},nodes={};
  const node=id=>nodes[id]??={id,innerHTML:'',textContent:'',setAttribute(){},focus(){},scrollIntoView(){},querySelector:()=>null,
    addEventListener(type,run){if(id==='app')(listeners[type]??=[]).push(run);}};
  const fake={document:{getElementById:node,querySelector:()=>node('any'),addEventListener(){}},window:{addEventListener(){}},
    location:{search,pathname:'/',href:'http://localhost/'+search},history:{replaceState(){},pushState(){}},
    localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}};
  for(const [k,v] of Object.entries(fake))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  await import('../app.js?open='+ ++opened);
  const press=dataset=>{const button={dataset,hasAttribute:()=>false,closest:s=>s==='button'?button:null};listeners.click.forEach(run=>run({target:button}));};
  return {html:()=>nodes.app.innerHTML,press,store};
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const shows=(html,note)=>html.includes(esc(note[1]))||html.includes(esc(note[2]));

test('the sheet planner asks questions and gives no content',()=>{
  const html=read('notes.html'),text=words(html);
  assert.match(text,/Plan your own sheet/);
  assert.doesNotMatch(text,/[∩∪∖ᶜ∅∈∉⊆⊂⊢⊥¬∧∨→↔⇒⇔≡∀∃ℕℤℚℝ∘×Σ≼∼⁻⁺²ⁿ=|{}+]/,'symbol or formula');
  assert.doesNotMatch(text,/\b(means|if and only if|exactly when|is called|is defined|for example|e\.g\.|tip:)/i,'definition or example');
  const prompts=[...html.matchAll(/<label[^>]*><input type="checkbox">\s*<span>([^<]+)<\/span><\/label>/g)].map(m=>m[1]);
  assert.ok(prompts.length>=30);
  for(const p of prompts)assert.match(p,/^Can you .*\?$/,p);
  assert.equal((html.match(/<input/g)||[]).length,prompts.length,'only tick boxes');
  assert.doesNotMatch(html,/<textarea|contenteditable|<button|<script|download/i);
  assert.match(text,/your own notes/);assert.match(text,/exam instructions/);
  for(const topic of ['Logic','Sets','Set laws','Venn diagrams','Relations','Functions','Graphs','Infinite sets'])assert.match(html,new RegExp('<h2>'+topic+'</h2>'));
});
test('no page offers a notes sheet to print, copy or download',()=>{
  assert.doesNotMatch(read('notes.css'),/@media print|@page/);
  for(const f of [...files('.html'),...files('.js')])
    assert.doesNotMatch(read(f),/cheat ?sheet|formula sheet to|(print|copy|download|save)[^.<'"`]{0,30}\b(notes|summary|study guide|field note)/i,f);
  assert.match(read('style.css'),/@media print\{\.fieldnote,\.guide details\{display:none/);
});
test('the notice is on the three practice pages',()=>{
  for(const f of ['exam.html','term-test.html','paper.html'])
    assert.ok(read(f).includes('Independent student practice. Not an official ECS407U paper. Do not use this site during an assessment.'),f);
});
test('every field note has a question that can open it',()=>{
  for(const t of topics)t.notes.forEach((n,i)=>assert.ok(t.questions.some(q=>q.note===i),t.name+' · '+n[0]));
});
test('a study guide entry stays out of the page until a question on it has been attempted',async()=>{
  const app=await openApp({search:'?guide=1'});
  topics.forEach((t,i)=>{
    app.press({topic:String(i)});
    for(const n of t.notes){assert.ok(app.html().includes(esc(n[0])),n[0]);assert.ok(!shows(app.html(),n),t.name+' · '+n[0]);}
  });
  // A wrong answer is an attempt. It opens the note on that idea and no other.
  const wrong=topics[1].questions[1].choices.findIndex((_,i)=>!topics[1].questions[1].correct.includes(i));
  app.press({topic:'1'});app.press({question:'1'});
  assert.ok(!shows(app.html(),topics[1].notes[topics[1].questions[1].note]));
  app.press({check:''});
  assert.ok(!shows(app.html(),topics[1].notes[topics[1].questions[1].note]),'an empty check is not an attempt');
  app.press({pick:String(wrong)});app.press({check:''});
  assert.ok(shows(app.html(),topics[1].notes[topics[1].questions[1].note]));
  app.press({guide:''});
  topics[1].notes.forEach((n,i)=>assert.equal(shows(app.html(),n),i===topics[1].questions[1].note,n[0]));
  const again=await openApp({search:'?guide=1',storage:Object.fromEntries(app.store)});
  again.press({topic:'1'});
  topics[1].notes.forEach((n,i)=>assert.equal(shows(again.html(),n),i===topics[1].questions[1].note,'after a reload: '+n[0]));
});
test('damaged or oversized saved attempts open nothing',async()=>{
  for(const bad of ['{"__proto__":1}','["9-9",7,null,"0-0-0"]','not json',JSON.stringify(['0-0','x'.repeat(40000)])]){
    const app=await openApp({search:'?guide=1',storage:{'discrete-lab-attempted-v1':bad}});
    for(const n of topics[0].notes)assert.ok(!shows(app.html(),n),bad.slice(0,20));
  }
});
test('a worked solution needs an attempt first',async()=>{
  const app=await openApp(),x=topics[0].questions[0];
  app.press({solution:''});
  assert.ok(!app.html().includes(esc(x.solution)));
  app.press({pick:'0'});app.press({check:''});app.press({solution:''});
  assert.ok(app.html().includes('Worked solution'));
});
test('a generated question keeps its model solution closed until an attempt',async()=>{
  const app=await openApp({search:'?gen=1&topic=Sets&level=Accessible&n=3&seed=locked&q=1'});
  const {generatorView,wireGenerator}=await import('../practice-set.js?alone'),listeners={};
  let html=generatorView(()=>{html=generatorView(()=>{},true);},true);
  const root={querySelector:()=>null,addEventListener(type,run){listeners[type]=run;}};
  wireGenerator(root);
  const press=async data=>{const b={dataset:data,hasAttribute:k=>k.replace(/^data-/,'') in data};await listeners.click({target:{closest:()=>b}});html=generatorView(()=>{},true);};
  assert.match(html,/id="genQuestion"/);
  for(const k of ['model','hint'])assert.match(html,new RegExp('data-gen="'+k+'"[^>]*disabled'));
  await press({gen:'model'});
  assert.doesNotMatch(html,/Model solution · /);
  await press({gpick:html.match(/data-gpick="([^"]+)"/)[1]});await press({gen:'check'});await press({gen:'model'});
  assert.match(html,/Model solution · 1/);
});
test('hints before an attempt do not state the fact being tested',()=>{
  const facts=/is false on one row only|fails only when|k gives k|size k contributes|doubles the number|must lie in exactly one block|add up to 2|adds 2 to the total|contributes two|contributes twice|is valid when|single false row|is the block that contains|A = A ∩|everything in U outside/;
  for(const t of topics)for(const q of t.questions)assert.doesNotMatch(q.hint,facts,q.title);
  for(const q of paperQuestions)for(const h of q.hints)assert.doesNotMatch(h,facts,q.id);
  for(const subject of subjects)for(const level of levels)for(const q of generate({subject,level,count:10,seed:'hints'}))assert.doesNotMatch(q.steps[0],facts,q.title);
});
test('nothing added since the first version cites a slide or page',()=>{
  const cites=/slides?\b|handout|course notes|\bpp?\. ?\d|pages? \d/i;
  for(const q of examBank)assert.ok(!q.reading,q.id);
  for(const q of paperQuestions)assert.ok(!q.reading,q.id);
  for(const t of topics.slice(4))assert.doesNotMatch(JSON.stringify([t.reading??'',t.notes,t.questions]),cites,t.name);
  for(const t of topics)assert.doesNotMatch(JSON.stringify([t.notes,t.questions]),cites,t.name);
  for(const f of ['generator-topics.js','learn-paths.js','explore-topics.js','set-laws.js','exam-questions.js','paper-questions.js'])assert.doesNotMatch(read(f),/slides?\b|handout|course notes/i,f);
});
test('the README says what the site leaves out',()=>{
  assert.match(read('README.md'),/gives no exam notes and contains no course files/);
});
test('printed solutions cover only attempted questions',async()=>{
  const listeners={},sheet={},keep=Object.entries({window:globalThis.window,document:globalThis.document});
  let printed='';
  const set=(k,v)=>Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  set('location',{search:'?gen=1&topic=Sets&level=Accessible&n=3&seed=printing&q=2',href:'http://localhost/',pathname:'/paper.html'});
  set('localStorage',{getItem:()=>null,setItem(){}});
  set('history',{replaceState(){}});
  set('window',{addEventListener(){},print(){printed=sheet.innerHTML;}});
  set('document',{getElementById:()=>null,addEventListener(){},createElement:()=>sheet,body:{append(){}}});
  const {generatorView,wireGenerator}=await import('../practice-set.js?print');
  let html=generatorView(()=>{html=generatorView(()=>{},true);},true);
  wireGenerator({addEventListener:(k,run)=>{listeners[k]=run;},querySelector:()=>null});
  const press=data=>listeners.click({target:{closest:()=>({dataset:data,hasAttribute:k=>k.replace(/^data-/,'') in data})}});
  assert.match(html,/data-gen="answers" disabled/);
  await press({gen:'answers'});
  assert.equal(printed,'');
  await press({gpick:html.match(/data-gpick="([^"]+)"/)[1]});await press({gen:'check'});await press({gen:'answers'});
  assert.deepEqual([...printed.matchAll(/<h2>(\d+)\./g)].map(m=>m[1]),['2']);
  // Untimed paper
  const view={innerHTML:'',addEventListener:(k,run)=>{listeners['paper-'+k]=run;},querySelector:()=>({focus(){}})},paperSheet={innerHTML:'',replaceChildren(){}};
  printed='';
  set('location',{search:'?set=sets-venn,sets-proof',pathname:'/paper.html',origin:'http://localhost'});
  set('window',{addEventListener(){},print(){printed=paperSheet.innerHTML;}});
  set('document',{getElementById:id=>id==='paperView'?view:id==='paperPrint'?paperSheet:id==='currentQuestion'?{focus(){}}:null,body:{classList:{add(){},remove(){}}},addEventListener(){}});
  set('setInterval',()=>0);
  await import('../paper.js?print');
  const act=action=>listeners['paper-click']({target:{closest:()=>({dataset:{action},hasAttribute:()=>false})}});
  assert.match(view.innerHTML,/data-action="printscheme" disabled/);
  await act('printscheme');
  assert.equal(printed,'');
  await act('done');await act('printscheme');
  assert.match(printed,/1 question ·/);
  assert.match(printed,/<h2>1\. /);
  assert.doesNotMatch(printed,/<h2>2\. /);
  for(const [k,v] of keep)set(k,v);
});
