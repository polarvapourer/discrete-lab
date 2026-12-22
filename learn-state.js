// The rules of Learn mode, without any page code: which question comes next and when a level changes.
import {courses} from './learn-paths.js';
import {generate} from './generator.js';
import {random,shuffled} from './term-questions.js';

export const levelWords=['not known yet','heard of it','can follow it','can do it with help','can do it alone','can explain it and handle edge cases'];
export const target=4;
const reviewEvery=4,maxFails=3;
const hard=['Explain why','Find the flaw'];
export const courseFor=topic=>courses.find(c=>c.topic===topic);

// Item 0 is the diagnostic question, then come the written questions, and the last one is a fresh generated question.
const asksOf=skill=>[skill.place,...skill.asks];
const drillItem=skill=>skill.drill?skill.asks.length+1:-1;
const isDrill=(skill,item)=>item===drillItem(skill);
const cache=new Map();
export function questionFor(course,{skill,item,seed}){
  const id=[course.topic,skill,item,seed].join();
  if(cache.has(id))return cache.get(id);
  const s=course.skills[skill],mix=list=>shuffled(list,random(seed));
  let made;
  if(s&&isDrill(s,item)){
    const [subject,level,...titles]=s.drill,deck=generate({subject,level,count:4,seed:String(seed)});
    const q=deck.find(x=>titles.includes(x.title));
    made={kind:'New case',q:q.prompt,figure:q.figure,type:q.type,choices:q.choices??[],right:q.type==='number'?[q.answer]:q.answers,why:q.steps.join(' ')};
  }else{
    const x=s?asksOf(s)[item]:course.finals[item],wrong=s?x.wrong:x.wrong.map(w=>[w]);
    made={kind:x.kind,q:x.q,figure:x.figure,type:'one',choices:mix([x.right,...wrong.map(w=>w[0])]),right:[x.right],why:x.why,challenge:x.challenge,mistakes:Object.fromEntries(wrong)};
  }
  if(cache.size>50)cache.clear();
  cache.set(id,made);
  return made;
}
export function shown(course,state){
  const q=state.q,main=questionFor(course,q),small=x=>({...x,type:'one',choices:shuffled([x.right,...x.wrong],random(q.seed+1)),right:[x.right]});
  if(q.step==='narrow')return small(course.skills[q.skill].probes[q.probe]);
  if(q.step==='sure')return small(main.challenge);
  return main;
}
const blank=(skill,item,seed,more)=>({skill,item,seed,step:'ask',review:false,after:false,probe:'',used:[],fails:0,picks:[],text:'',note:'',ok:false,change:[],...more});
// Neighbouring seeds shuffle almost alike, so mix the bits. Otherwise the right answer stays in one place for several questions.
function nextSeed(state){
  let x=Math.imul(state.seed^Math.imul(state.n,0x9E3779B1),0x85EBCA6B);
  x=Math.imul(x^x>>>15,0xC2B2AE35);
  return (x^x>>>13)>>>1;
}
export function begin(course,seed){
  const skills=course.skills.map(s=>({level:0,asked:0,last:asksOf(s).map((_,i)=>i===0?1:0),recent:-1,tally:[],alone:false,hard:false,after:false}));
  const state={seed,n:1,stage:'place',skills,q:null,rows:[]};
  state.q=blank(0,0,nextSeed(state));
  return state;
}
const clearTally=s=>{s.tally=[];s.alone=false;s.hard=false;};

// A level goes up after two different correct checks, one of them without help. Level 5 needs both without help and one explanation or flaw.
function countCheck(course,state,q,alone){
  const s=state.skills[q.skill],from=s.level;
  if(s.level===5||(s.level>=target&&!alone))return;
  const id=isDrill(course.skills[q.skill],q.item)?q.item+':'+q.seed:String(q.item);
  if(!s.tally.includes(id))s.tally.push(id);
  if(alone){s.alone=true;if(hard.includes(questionFor(course,q).kind))s.hard=true;}
  if(s.tally.length>1&&s.alone&&(s.level<target||s.hard)){s.level++;clearTally(s);q.change=[from,s.level];}
}
function lower(state,q){
  const s=state.skills[q.skill];
  clearTally(s);
  if(s.level>0){q.change=[s.level,s.level-1];s.level--;}
}
const isRight=(shownQuestion,q)=>shownQuestion.type==='number'
  ?Number(q.text.trim().replace('−','-'))===Number(shownQuestion.right[0])
  :q.picks.length===shownQuestion.right.length&&q.picks.every(p=>shownQuestion.right.includes(p));
const clearPick=q=>{q.picks=[];q.text='';q.note='';};

export function pick(course,state,choice){
  const q=state.q,x=shown(course,state);
  if(!['ask','narrow','sure'].includes(q.step)||!x.choices.includes(choice))return;
  q.picks=x.type==='one'?[choice]:q.picks.includes(choice)?q.picks.filter(p=>p!==choice):[...q.picks,choice];
  q.note='';
}
function explain(state,q){
  q.step='done';q.ok=false;clearPick(q);
  const s=state.skills[q.skill];
  clearTally(s);s.after=true;
}
function finish(course,state,q){
  q.step='done';q.ok=true;clearPick(q);
  countCheck(course,state,q,q.fails===0&&!q.after);
}
// Also used by “I don’t know yet” in the diagnostic and the final assessment.
export function check(course,state,unsure=false){
  const q=state.q,x=shown(course,state);
  if(!['ask','narrow','sure'].includes(q.step))return;
  if(!unsure&&(x.type==='number'?!/^[−-]?\d+$/.test(q.text.trim()):!q.picks.length)){q.note=x.type==='number'?'Enter a whole number first.':'Choose an answer first.';return;}
  const good=!unsure&&isRight(x,q);
  if(state.stage==='place'){
    state.skills[q.skill].level=good?2:unsure?0:1;
    state.n++;
    if(q.skill+1<course.skills.length)state.q=blank(q.skill+1,0,nextSeed(state));
    else{state.stage='learn';state.q=null;}
    return;
  }
  if(state.stage==='final'){
    state.rows.push({skill:q.skill,item:q.item,seed:q.seed,said:unsure?[]:x.type==='number'?[q.text.trim()]:q.picks,ok:good});
    state.n++;
    const s=state.skills[q.skill];
    if(s){if(good)countCheck(course,state,q,true);else lower(state,q);}
    nextFinal(course,state);
    return;
  }
  if(unsure)return;
  if(good){
    if(q.step==='ask'&&!q.fails&&x.challenge){q.step='sure';clearPick(q);}
    else if(q.step==='narrow'){q.step='back';clearPick(q);}
    else finish(course,state,q);
    return;
  }
  if(q.step==='sure'){explain(state,q);return;}
  if(!q.fails&&q.review)lower(state,q);
  q.fails++;
  const probes=course.skills[q.skill].probes,key=x.mistakes?.[q.picks[0]]??Object.keys(probes).find(k=>!q.used.includes(k));
  if(q.step==='narrow'||q.fails>=maxFails||!key||q.used.includes(key))explain(state,q);
  else{q.step='narrow';q.probe=key;q.used.push(key);clearPick(q);}
}
export function tell(state){
  const q=state.q;
  if(state.stage!=='learn'||!q||!['ask','narrow','back','sure'].includes(q.step))return;
  if(!q.fails&&q.review&&q.step!=='sure')lower(state,q);
  explain(state,q);
}
export const back=state=>{if(state.q?.step==='back')state.q.step='ask';};

const leastRecent=list=>list.reduce((a,b)=>b[1]<a[1]?b:a)[0];
function chooseItem(course,state,k,fresh=false){
  const s=state.skills[k],skill=course.skills[k],drill=drillItem(skill),seen=s.last.every(Boolean);
  if(drill>0&&s.recent!==drill&&(fresh||s.asked%3===2||seen))return drill;
  return leastRecent(s.last.map((n,i)=>[i,n]).filter(([i])=>i!==s.recent));
}
function ask(course,state,k,review){
  const s=state.skills[k],item=chooseItem(course,state,k),q=blank(k,item,nextSeed(state),{review,after:s.after});
  s.after=false;s.asked++;s.recent=item;
  state.n++;
  if(item<s.last.length)s.last[item]=state.n;
  state.q=q;
}
export const ready=state=>state.skills.every(s=>s.level>=target);
export function next(course,state,more=false){
  if(state.stage==='result'){state.stage='learn';state.q=null;return;}
  if(state.stage!=='learn'||(state.q&&state.q.step!=='done'))return;
  const last=state.q;
  if(last&&state.skills[last.skill].after){ask(course,state,last.skill,false);return;}
  const newest=k=>Math.max(...state.skills[k].last),focus=state.skills.findIndex(s=>s.level<target);
  const others=state.skills.map((s,k)=>[k,newest(k)]).filter(([k])=>k!==(focus<0?last?.skill:focus)&&state.skills[k].asked);
  if(focus<0){
    if(more&&others.length)ask(course,state,leastRecent(others),true);
    else state.q=null;
  }else if(others.length&&state.n%reviewEvery===0)ask(course,state,leastRecent(others),true);
  else ask(course,state,focus,false);
}
function nextFinal(course,state){
  const at=state.rows.length,count=course.skills.length;
  if(at===count+course.finals.length){state.stage='result';state.q=null;return;}
  if(at<count){
    const item=chooseItem(course,state,at,true),s=state.skills[at];
    s.recent=item;if(item<s.last.length)s.last[item]=state.n+1;
    state.q=blank(at,item,nextSeed(state));
  }else state.q=blank(-1,at-count,nextSeed(state));
}
export function beginFinal(course,state){
  if(state.stage!=='learn'||state.q||!ready(state))return;
  state.stage='final';state.rows=[];
  nextFinal(course,state);
}

// Saved progress is untrusted. Copy only known fields with values in range, or start again.
const whole=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const flag=v=>typeof v==='boolean';
const need=ok=>{if(!ok)throw Error('Not a saved Learn state');};
const maxInt=2147483647;
function readWhere(course,x){
  need(x&&typeof x==='object'&&whole(x.skill,-1,course.skills.length-1)&&whole(x.seed,0,maxInt));
  const s=course.skills[x.skill];
  need(whole(x.item,0,s?Math.max(s.asks.length,drillItem(s)):course.finals.length-1));
  return {skill:x.skill,item:x.item,seed:x.seed};
}
export function restore(course,raw){
  try{
    need(raw&&typeof raw==='object'&&whole(raw.seed,0,maxInt)&&whole(raw.n,1,1e6)&&['place','learn','final','result'].includes(raw.stage));
    need(Array.isArray(raw.skills)&&raw.skills.length===course.skills.length&&Array.isArray(raw.rows)&&raw.rows.length<=course.skills.length+course.finals.length);
    const skills=raw.skills.map((s,k)=>{
      const items=asksOf(course.skills[k]).length;
      need(s&&whole(s.level,0,5)&&whole(s.asked,0,1e6)&&whole(s.recent,-1,items)&&[s.alone,s.hard,s.after].every(flag));
      need(Array.isArray(s.last)&&s.last.length===items&&s.last.every(n=>whole(n,0,1e6+1)));
      need(Array.isArray(s.tally)&&s.tally.length<=20&&s.tally.every(t=>typeof t==='string'&&/^\d{1,2}(:\d{1,10})?$/.test(t)));
      return {level:s.level,asked:s.asked,last:[...s.last],recent:s.recent,tally:[...s.tally],alone:s.alone,hard:s.hard,after:s.after};
    });
    const rows=raw.rows.map(r=>{
      const where=readWhere(course,r);
      need(flag(r.ok)&&Array.isArray(r.said)&&r.said.length<=20&&r.said.every(t=>typeof t==='string'&&t.length<=300));
      return {...where,said:[...r.said],ok:r.ok};
    });
    const state={seed:raw.seed,n:raw.n,stage:raw.stage,skills,q:null,rows},x=raw.q;
    need(raw.stage==='learn'||(raw.stage==='result')===(x===null));
    need(raw.stage!=='result'||rows.length===course.skills.length+course.finals.length);
    if(x===null)return state;
    const where=readWhere(course,x),probes=course.skills[where.skill]?.probes??{},known=k=>typeof k==='string'&&Object.hasOwn(probes,k);
    need((where.skill>=0||raw.stage==='final')&&['ask','narrow','back','sure','done'].includes(x.step)&&(raw.stage==='learn'||x.step==='ask'));
    need([x.review,x.after,x.ok].every(flag)&&whole(x.fails,0,maxFails)&&typeof x.text==='string'&&x.text.length<=12);
    need(Array.isArray(x.used)&&x.used.length<=5&&x.used.every(known)&&(x.probe===''||known(x.probe))&&(!['narrow','back'].includes(x.step)||x.probe));
    need(Array.isArray(x.change)&&[0,2].includes(x.change.length)&&x.change.every(n=>whole(n,0,5)));
    state.q=blank(where.skill,where.item,where.seed,{step:x.step,review:x.review,after:x.after,probe:x.probe,used:[...x.used],fails:x.fails,text:x.text,ok:x.ok,change:[...x.change]});
    need(x.step!=='sure'||questionFor(course,state.q).challenge);
    const {choices}=shown(course,state);
    need(Array.isArray(x.picks)&&x.picks.length<=choices.length);
    state.q.picks=x.picks.filter(p=>choices.includes(p));
    return state;
  }catch{return null;}
}
