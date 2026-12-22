// The teaching rules and the saved progress of Learn mode. Run with: node --test tests/learn.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {courses} from '../learn-paths.js';
import {courseFor,questionFor,shown,begin,pick,check,tell,back,next,ready,beginFinal,restore,target} from '../learn-state.js';
import {generate,subjects} from '../generator.js';
import {topics} from '../lessons.js';

const copy=x=>JSON.parse(JSON.stringify(x));
function answer(c,s,right,which=0){
  const q=s.q,x=shown(c,s);
  if(x.type==='number')q.text=String(Number(x.right[0])+(right?0:1));
  else if(right)for(const v of x.right){if(!q.picks.includes(v))pick(c,s,v);}
  else pick(c,s,x.choices.filter(v=>!x.right.includes(v))[which]??x.choices[0]);
  if(!right&&x.type==='selection'&&!x.choices.some(v=>!x.right.includes(v))&&x.right.length===1)throw Error('no wrong answer');
  check(c,s);
}
const place=(c,s,right=true)=>{while(s.stage==='place')answer(c,s,right);};
// Answers until the current question is finished.
const solve=(c,s)=>{while(s.q.step!=='done'){if(s.q.step==='back')back(s);else answer(c,s,true);}};
const toResult=(c,s,right=()=>true)=>{while(s.stage==='final')answer(c,s,right(s));};
const learnTo=(c,s)=>{for(let i=0;i<400&&!ready(s);i++){if(s.q)solve(c,s);next(c,s);}while(s.q){solve(c,s);next(c,s);}};
const relations=courseFor(1);

test('the paths cover the Step 4 topics and every part is complete',()=>{
  assert.deepEqual(courses.map(c=>topics[c.topic].name),['Relations','Set laws','Venn diagrams','Infinite sets','Truth tables','Graphs']);
  const kinds=new Set();
  for(const c of courses){
    assert(c.skills.length>=3&&c.skills.length<=5,'the diagnostic has 3 to 5 questions');
    assert(c.finals.length>=1);
    for(const s of c.skills){
      const all=[s.place,...s.asks];
      assert(all.some(x=>x.challenge),s.name+' has a counter-claim');
      for(const x of all){
        kinds.add(x.kind);
        assert.equal(new Set([x.right,...x.wrong.map(w=>w[0])]).size,x.wrong.length+1,x.q);
        assert(x.wrong.length>=2&&x.why.length>20,x.q);
        for(const [,key] of x.wrong)assert(Object.hasOwn(s.probes,key),x.q);
      }
      for(const key of Object.keys(s.probes))assert(all.some(x=>x.wrong.some(w=>w[1]===key)),s.name+' never uses '+key);
      if(!s.drill)continue;
      const [subject,level,...titles]=s.drill;
      assert(subjects.includes(subject));
      const deck=generate({subject,level,count:12,seed:'1'});
      for(const title of titles)assert(deck.some(q=>q.title===title),title);
      for(let seed=1;seed<=40;seed++){const q=questionFor(c,{skill:c.skills.indexOf(s),item:s.asks.length+1,seed:seed*48271*7919});assert(q.right.length&&q.why,s.name);}
    }
  }
  assert.deepEqual([...kinds].sort(),['Apply it','Explain why','Find the flaw','Predict']);
});
test('the diagnostic comes first, teaches nothing and sets a starting level of at most 2',()=>{
  for(const c of courses){
    const s=begin(c,5);
    c.skills.forEach((_,k)=>{
      assert.equal(s.stage,'place');assert.equal(s.q.skill,k);assert.equal(s.q.item,0);
      tell(s);assert.equal(s.q.step,'ask','no explanation during the diagnostic');
      if(k===0)answer(c,s,true);else if(k===1)answer(c,s,false);else check(c,s,true);
    });
    assert.deepEqual(s.skills.map(x=>x.level),c.skills.map((_,k)=>k===0?2:k===1?1:0));
    assert.equal(s.stage,'learn');assert.equal(s.q,null);
  }
});
test('a wrong answer leads to the smaller question for that mistake, and an explanation comes after 2 or 3 misses',()=>{
  for(const c of courses)c.skills.forEach((skill,k)=>[skill.place,...skill.asks].forEach((x,item)=>x.wrong.forEach(([text,key])=>{
    const s=begin(c,11);place(c,s);next(c,s);
    Object.assign(s.q,{skill:k,item});
    pick(c,s,text);check(c,s);
    assert.deepEqual([s.q.step,s.q.probe],['narrow',key]);
    assert.equal(shown(c,s).q,skill.probes[key].q);
    const again=copy(s);
    answer(c,again,false);assert.deepEqual([again.q.step,again.q.ok,again.q.fails],['done',false,2]);
    answer(c,s,true);assert.equal(s.q.step,'back');back(s);
    assert.equal(s.q.step,'ask');
    const before=s.skills[k].level;
    answer(c,s,true);assert.deepEqual([s.q.step,s.q.ok],['done',true]);
    assert.equal(s.skills[k].alone,false,'a correct answer after help does not count as unaided');assert.equal(s.skills[k].level,before);
  })));
});
test('after an explanation the same skill is tested with a different question',()=>{
  for(const c of courses)for(let seed=1;seed<8;seed++){
    const s=begin(c,seed);place(c,s);next(c,s);
    const {skill,item}=s.q;
    tell(s);assert.equal(s.q.step,'done');assert.equal(s.skills[skill].tally.length,0);
    next(c,s);
    assert.equal(s.q.skill,skill);assert.notEqual(s.q.item,item);assert.equal(s.q.after,true);
    solve(c,s);assert.equal(s.skills[skill].alone,false);
  }
});
// Follows random learners and works out from the events alone when a level may change.
function follow(c,seed,skillOfLearner,steps){
  let x=seed*7+1;
  const rnd=()=>(x=x*48271%2147483647)/2147483647,s=begin(c,seed);
  while(s.stage==='place')answer(c,s,rnd()<skillOfLearner);
  const log=c.skills.map(()=>[]);
  let reviews=0,drops=0,rises=0;
  for(let i=0;i<steps&&!ready(s);i++){
    if(!s.q||s.q.step==='done'){next(c,s);if(!s.q)break;continue;}
    if(s.q.step==='back'){back(s);continue;}
    const q=s.q,k=q.skill,before=s.skills[k].level,others=s.skills.map(v=>v.level);
    if(q.step==='ask'&&!q.fails&&q.review)reviews++;
    const good=rnd()<skillOfLearner,step=q.step;
    answer(c,s,good);
    const after=s.skills[k].level;
    s.skills.forEach((v,j)=>{if(j!==k)assert.equal(v.level,others[j]);});
    const finished=q.step==='done',item=q.item+(q.item>c.skills[k].asks.length?':'+q.seed:'');
    if(after<before){drops++;assert(q.review&&!good&&q.fails===1&&step==='ask');log[k]=[];}
    if(finished&&!q.ok)log[k]=[];
    if(finished&&q.ok&&(before<target||(!q.fails&&!q.after)))log[k].push({item,alone:!q.fails&&!q.after});
    if(after>before){
      rises++;assert.equal(after,before+1);
      assert(new Set(log[k].map(e=>e.item)).size>=2&&log[k].some(e=>e.alone),'two different correct answers, one without help');
      log[k]=[];
    }
  }
  return {s,reviews,drops,rises};
}
test('levels rise only after two different correct answers, and only a missed review lowers them',()=>{
  const total={reviews:0,drops:0,rises:0};
  for(const c of courses)for(let seed=1;seed<=5;seed++)for(const p of [1,.7]){
    const r=follow(c,seed,p,400);
    for(const k of Object.keys(total))total[k]+=r[k];
    if(p===1){assert(ready(r.s));assert(r.reviews>0,'earlier skills come back');assert.equal(r.drops,0);}
  }
  assert(total.drops>5&&total.rises>100,JSON.stringify(total));
});
test('level 5 needs two unaided answers, one of them an explanation or a flaw',()=>{
  const s=begin(relations,3);place(relations,s);next(relations,s);
  const flaw=[relations.skills[0].place,...relations.skills[0].asks].findIndex(x=>x.kind==='Find the flaw');
  const run=(item,after=false)=>{s.stage='learn';s.q={...s.q,skill:0,item,step:'ask',fails:0,after,picks:[],change:[],used:[],review:false};solve(relations,s);};
  s.skills[0].level=4;s.skills[0].tally=[];s.skills[0].alone=false;
  run(0);run(1);assert.equal(s.skills[0].level,4);
  run(flaw,true);assert.equal(s.skills[0].level,4);
  run(flaw);assert.equal(s.skills[0].level,5);
});
test('the assessment covers every skill and the combined questions, and misses count',()=>{
  for(const c of courses){
    const s=begin(c,21);place(c,s);
    beginFinal(c,s);assert.equal(s.stage,'learn','it stays closed until every skill is ready');
    learnTo(c,s);assert(ready(s));
    beginFinal(c,s);assert.equal(s.stage,'final');
    const miss=copy(s);
    toResult(c,s);
    assert.equal(s.stage,'result');
    assert.deepEqual(s.rows.map(r=>r.skill),[...c.skills.keys(),...c.finals.map(()=>-1)]);
    assert(s.rows.every(r=>r.ok));
    const levels=miss.skills.map(x=>x.level);
    toResult(c,miss,v=>v.q.skill!==1);
    assert.equal(miss.skills[1].level,levels[1]-1);assert.equal(miss.rows.filter(r=>!r.ok).length,1);
    next(c,miss);assert.equal(miss.q,null);
  }
});
test('saved progress survives at every step and damaged progress is refused',()=>{
  for(const c of courses){
    let s=begin(c,31),x=9;
    const rnd=()=>(x=x*48271%2147483647)/2147483647;
    for(let i=0;i<120;i++){
      const saved=restore(c,copy(s));
      assert.deepEqual(saved,s);
      s=saved;
      if(!s.q||s.q.step==='done'){if(!s.q&&ready(s))break;next(c,s);}else if(s.q.step==='back')back(s);else answer(c,s,rnd()<.6);
    }
  }
  const c=relations,good=begin(c,1);place(c,good);next(c,good);
  const bad=[null,3,[],{},{...good,stage:'x'},{...good,seed:-1},{...good,seed:1.5},{...good,n:'1'},{...good,skills:[]},{...good,rows:'x'},{...good,q:undefined},
    {...good,stage:'result'},{...good,stage:'place',q:null}];
  for(const [k,v] of [['level',6],['level','<b>'],['last',[1]],['tally',['<img>']],['alone',1],['recent',99]])bad.push({...good,skills:good.skills.map((s,i)=>i?s:{...s,[k]:v})});
  for(const [k,v] of [['skill',99],['skill',-1],['item',50],['step','x'],['probe','toString'],['used',['constructor']],['picks','x'],['text','1'.repeat(13)],['change',[1]],['fails',9],['seed',null]])bad.push({...good,q:{...good.q,[k]:v}});
  bad.push({...good,q:{...good.q,step:'narrow'}},{...good,rows:[{skill:0,item:0,seed:1,said:[{}],ok:true}]});
  for(const v of bad)assert.equal(restore(c,copy(v)??v),null,JSON.stringify(v)?.slice(0,80));
  const odd=restore(c,{...copy(good),extra:1,q:{...copy(good.q),picks:['<img src=x>']}});
  assert(!('extra' in odd));assert.deepEqual(odd.q.picks,[]);
});
test('the right answer moves about, also from one question to the next',()=>{
  const at=[0,0,0,0];
  let same=0,pairs=0;
  for(const c of courses)for(let seed=1;seed<=25;seed++){
    const s=begin(c,seed*48271*7919%1073741824);
    let last=-1;
    for(let i=0;i<30&&!(s.stage==='learn'&&ready(s)&&!s.q);i++){
      if(!s.q||s.q.step==='done')next(c,s);
      if(!s.q)break;
      const q=questionFor(c,s.q);
      if(q.type==='one'&&q.choices.length===4){const p=q.choices.indexOf(q.right[0]);at[p]++;if(last>=0){pairs++;same+=p===last;}last=p;}
      if(s.stage==='place')answer(c,s,true);else solve(c,s);
    }
  }
  const all=at.reduce((x,y)=>x+y);
  for(const n of at)assert(n/all>.2&&n/all<.3,at.join());
  assert(same/pairs<.33,same+' of '+pairs);
});
test('the page shows one question without help beside it, saves each step and ignores a damaged store',async()=>{
  const store=new Map(),handlers={};
  store.set('discrete-lab-learn-v1','{"version":1,"courses":{"1":{"stage":"<script>"}}}');
  const before={document:globalThis.document,storage:Object.getOwnPropertyDescriptor(globalThis,'localStorage')};
  globalThis.document={getElementById:()=>null,addEventListener(){}};
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});
  try{
    const {learnView,wireLearn}=await import('../learn.js');
    wireLearn({addEventListener:(k,f)=>{handlers[k]=f;}},()=>{});
    const press=dataset=>handlers.click({target:{closest:()=>({dataset})}});
    assert.match(learnView(1),/data-learn="start"/);
    for(const t of [0,2])assert.match(learnView(t),/No Learn path/);
    learnView(1);press({learn:'start'});
    const saved=()=>restore(relations,JSON.parse(store.get('discrete-lab-learn-v1')).courses[1]);
    const clean=()=>{
      const s=saved(),x=shown(relations,s),main=questionFor(relations,s.q),html=learnView(1);
      const text=html.replace(/<button[^>]*data-lpick[\s\S]*?<\/button>/g,'').replaceAll('&#39;','’');
      assert(!text.includes(main.why)&&!/Hint|Field notes|Where to read/.test(text));
      for(const p of Object.values(relations.skills[s.q.skill].probes))assert(!text.includes(p.then));
      return {s,x,html};
    };
    for(let i=0;i<5;i++){const {x,html}=clean();assert(!html.includes('Just tell me'));press({lpick:String(x.choices.indexOf(x.right[0]))});press({learn:'check'});}
    assert.match(learnView(1),/Your starting levels/);
    press({learn:'next'});
    const {html}=clean();assert.match(html,/Just tell me/);
    press({learn:'check'});assert.match(learnView(1),/Choose an answer first/);
    press({lpick:'99'});press({learn:'nonsense'});
    press({learn:'tell'});assert.match(learnView(1),/Here is the explanation[\s\S]*Where to read/);
    assert(store.get('discrete-lab-learn-v1').length<65536);
    assert.equal(saved().q.step,'done');
  }finally{
    globalThis.document=before.document;
    if(before.storage)Object.defineProperty(globalThis,'localStorage',before.storage);else delete globalThis.localStorage;
  }
});
