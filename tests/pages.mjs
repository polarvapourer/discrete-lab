// Checks every page's policy, navigation and study guide link, and what the notes page covers.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {historyPrefix} from '../attempt-store.js';
import {choosePlan,makeVariedPaper} from '../term-variety.js';
import {makeExam,paperVersion} from '../exam-questions.js';

const root=new URL('../',import.meta.url);
const pages=fs.readdirSync(root).filter(f=>f.endsWith('.html'));
const read=f=>fs.readFileSync(new URL(f,root),'utf8');

test('every page keeps the strict policy and has nothing that the policy would block',()=>{
  assert.equal(pages.length,7);
  for(const f of pages){
    const html=read(f);
    assert.match(html,/content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'"/,f);
    assert.match(html,/<meta name="referrer" content="no-referrer">/,f);
    assert.doesNotMatch(html,/<style|\sstyle=|\son[a-z]+=|<script(?![^>]*\ssrc="\.\/)/i,f);
  }
});
test('every page links to every tab, the notes page and the study guide',()=>{
  for(const f of pages){
    const nav=read(f).match(/<nav[\s\S]*?<\/nav>/)[0];
    for(const target of ['paper','term-test','exam','sets','notes','history'])assert.ok(nav.includes(`href="./${target}.html"`),`${f} has no link to ${target}`);
    assert.equal((nav.match(/aria-current="page"/g)||[]).length,1,f+' marks one current tab');
    if(f!=='index.html'){
      assert.ok(nav.includes('<a href="./?guide=1">Study guide</a>'),f+' does not open the study guide');
      assert.match(nav,new RegExp(`href="\\./${f}" aria-current="page"`),f);
    }
  }
});
test('the notes page covers the January topics',()=>{
  const text=read('notes.html').replace(/<[^>]+>/g,' ');
  for(const topic of [/idempotent/i,/absorption/i,/distributive/i,/antisymmetric/i,/partial order/i,/partition/i,/R⁻¹/,/S ∘ R/,/Euler trail/,/bridge/i,/bipartite/i,/strongly connected component/i,/countable/i,/Hilbert/])
    assert.match(text,topic);
});

// Opens a finished paper that contains a character HTML must escape, and reads the history record it saves.
for(const [name,key,open,build] of [
  ['term-test','discrete-lab-term-test-v1',seed=>({format:'varied',plan:choosePlan(seed)}),seed=>makeVariedPaper(seed,choosePlan(seed))],
  ['exam','discrete-lab-exam-v1',()=>({version:paperVersion}),makeExam]])
  test(`the ${name} page saves plain text to Attempt history`,async()=>{
    let seed=0;
    while(!/[<>&'"]/.test(build(seed).map(q=>q.prompt+q.data+q.options.map(o=>o.text).join('')).join('')))seed++;
    const storage=new Map([[key,JSON.stringify({...open(seed),startedAt:1,seed,minutes:50,deadline:9e12,phase:'submitted',at:0,answers:Array(20).fill(null),flags:Array(20).fill(false)})]]);
    const globals={document:{getElementById:()=>({addEventListener(){},querySelector:()=>null}),addEventListener(){}},window:{addEventListener(){}},setInterval(){},
      localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}};
    const originals=Object.keys(globals).map(k=>[k,globalThis[k]]);
    try{
      Object.assign(globalThis,globals);
      await import(`../${name}.js?session=history`);
      const record=[...storage].find(([k])=>k.startsWith(historyPrefix))[1];
      assert.match(record,/[<>&']|\\"/);
      assert.doesNotMatch(record,/&(lt|gt|quot|amp|#39);/);
    }finally{for(const [k,v] of originals)if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
  });
test('the README gives the current question counts',async()=>{
  const readme=read('README.md'),[{topics},{questions:paperQuestions},{templateCount},{examBank},{subjects},config]=await Promise.all([
    import('../lessons.js'),import('../paper-questions.js'),import('../term-variety.js'),import('../exam-questions.js'),import('../generator.js'),import('../exam-config.js')]);
  assert.match(readme,new RegExp('has '+topics.flatMap(t=>t.questions).length+' original exercises'));
  assert.match(readme,new RegExp('from '+paperQuestions.length+' original questions'));
  assert.match(readme,new RegExp(templateCount.toLocaleString('en-GB')+' question templates'));
  assert.match(readme,new RegExp('from '+examBank.length+' written questions'));
  assert.match(readme,new RegExp('A paper has '+config.examQuestionCount+' questions'));
  assert.equal(subjects.length,10);assert.equal(topics.length,8);
});
