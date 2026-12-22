// Works out every term test option from the text on screen, without reading the key.
// An unknown prompt or option throws, so new wording needs its own check here.
import test from 'node:test';
import assert from 'node:assert/strict';
import {families,patternQuestion} from '../term-patterns.js';
import {makeVariedPaper} from '../term-variety.js';
import {makePaper} from '../term-questions.js';
import {holds,worlds,tautology,satisfiable,equivalent,valid,refutes,readWorld,refutedWithoutClassical,reach,connected,
  degree,without,isBridge,isTree,range,properties,setValue,setClaim,sameSet,parse,inScope,citable,justified,proofHolds,fill,threeSets,regionOf,equalSets,blocksIn,isPartition} from './helpers/maths.mjs';

const unknown=t=>{throw Error('No independent check for: '+t);};
const match=(t,re)=>t.match(re)??unknown(t);
const constructive=s=>valid(s)&&!refutedWithoutClassical(s);
const setsIn=text=>Object.fromEntries([...text.matchAll(/\b([A-DSU]) = \{([^}]*)\}/g)].map(m=>[m[1],m[2].split(',').map(x=>x.trim())]));
const arrows=text=>[...text.matchAll(/(\w) → (\w)/g)].map(m=>[m[1],m[2]]);
const directedCycle=es=>es.some(([a,b])=>reach(b,es,true).has(a));
function propertyClaim(t,p){
  const m=match(t,/^R is (not )?(reflexive|symmetric|antisymmetric|transitive)\.$/);
  return p[m[2]]===!m[1];
}
function digraphClaim(t,vs,es){
  let m;
  if(m=t.match(/^The (in|out)degree of (\w) is (\w+)\.$/))return es.filter(e=>e[m[1]==='in'?1:0]===m[2]).length===(m[3]==='zero'?0:+m[3]);
  if(m=t.match(/^There is a directed path from (\w) to (\w)\.$/))return reach(m[1],es,true).has(m[2]);
  if(t==='The graph contains a directed cycle.')return directedCycle(es);
  // Lengths of all directed paths, listed one at a time. The graphs in this family have no directed cycle.
  const walk=(v,to)=>v===to?[0]:es.filter(e=>e[0]===v).flatMap(e=>walk(e[1],to).map(n=>n+1));
  if(m=t.match(/^The shortest path length from (\w) to (\w) is (\d+)\.$/))return Math.min(...walk(m[1],m[2]))===+m[3];
  if(m=t.match(/^The number of directed paths from (\w) to (\w) is (\d+)\.$/))return walk(m[1],m[2]).length===+m[3];
  unknown(t);
}

const pattern={
  'Which rows give the stated truth value for this formula?':q=>{const f=match(q.data,/Formula: (.+)/)[1];return t=>holds(f,readWorld(t))===(match(t,/the formula is ([TF])\.$/)[1]==='T');},
  'For each row, do the two formulas have the same truth value? Tick the correct statements.':q=>{
    const [,f,g]=match(q.data,/First formula: (.+)\nSecond formula: (.+)/);
    return t=>(holds(f,readWorld(t))===holds(g,readWorld(t)))===(match(t,/the formulas have (the same value|different values)\.$/)[1]==='the same value');},
  'Does each row give a counterexample to the argument? Tick the correct descriptions.':q=>{
    const [,f,g]=match(q.data,/Premise: (.+)\nConclusion: (.+)/);
    return t=>refutes(f+' ⊢ '+g,readWorld(t))===!match(t,/this row is (not )?a counterexample\.$/)[1];},
  'Work out S. Which statements about its elements are true?':q=>{const env=setsIn(q.data);env.S=setValue(match(q.data,/\nS = (.+)/)[1],env,env.U);return t=>setClaim(t,env,env.U);},
  'Work out S. Which statements give the correct number of elements?':q=>{const env=setsIn(q.data);env.S=setValue(match(q.data,/\nS = (.+)/)[1],env,env.U);return t=>setClaim(t,env,env.U);},
  'Which values of (h ∘ g ∘ f)(x) are correct?':q=>{
    const rules={'x + 2':x=>x+2,'2x':x=>x+x,'−x':x=>0-x,'|x|':x=>x<0?0-x:x,'x²':x=>x*x};
    const [f,g,h]=['f','g','h'].map(n=>rules[match(q.data,RegExp(n+'\\(x\\) = ([^,.]+)'))[1]]);
    return t=>{const m=match(t,/^\(h ∘ g ∘ f\)\((-?\d+)\) = (-?\d+)\.$/);return h(g(f(+m[1])))===+m[2];};},
  'Which statements about the properties of R are true?':q=>{
    const rules={'u ≤ v':(u,v)=>u<=v,'u > v':(u,v)=>u>v,'u = v':(u,v)=>u===v,'u ≠ v':(u,v)=>u!==v,'u + v is even':(u,v)=>(u+v)%2===0,'u + v is odd':(u,v)=>(u+v)%2===1,
      'u divides v':(u,v)=>v%u===0,'u does not divide v':(u,v)=>v%u!==0,'|u − v| = 1':(u,v)=>u-v===1||v-u===1,'|u − v| ≠ 1':(u,v)=>u-v!==1&&v-u!==1,'u + v > 5':(u,v)=>u+v>5,'u + v ≤ 5':(u,v)=>u+v<=5};
    const [,how,a,b]=match(q.data,/exactly when (both|at least one) of these conditions holds?\.\n1\. (.+)\n2\. (.+)$/);
    const f=rules[a]??unknown(a),g=rules[b]??unknown(b);
    const p=properties([1,2,3,4],(u,v)=>how==='both'?f(u,v)&&g(u,v):f(u,v)||g(u,v));
    return t=>propertyClaim(t,p);},
  'Which statements about the missing steps and the lines you may use are true?':q=>{
    const [,x,last]=match(q.data,/\[X\] is the missing formula on line (\d+)\. \[rule\] is the missing justification on line (\d+)\./).map(Number);
    assert.equal(q.proof[x-1].formula,'[X]');assert.equal(q.proof[last-1].reason,'[rule]');
    // A closing rule works for some value of [X] when every other line can also be justified.
    const goal=parse(q.proof[last-1].formula),pool=[...new Set(q.proof.filter(l=>l.formula!=='[X]').flatMap(l=>parts(parse(l.formula))))];
    if(goal[0]==='(')pool.push(...parts(goal));
    return t=>{
      let m;
      if(m=t.match(/^\[X\] is (.+)\.$/))return q.proof.every((l,i)=>i+1===last||justified(fill(q.proof,{[x]:{formula:m[1]}}),i+1));
      if(m=t.match(/^The final justification is (.+)\.$/))return pool.some(f=>proofHolds(fill(q.proof,{[x]:{formula:f},[last]:{reason:m[1]}})));
      return scopeClaim(t,q.proof);};},
  'Which statements about the strings you can make are true?':q=>{
    const steps=[...q.data.matchAll(/^\d\. (.+)$/gm)].map(m=>m[1]);
    const made=(s,i)=>{if(i===steps.length)return [s];const a=steps[i].match(/^add (.) at the (start|end)$/);
      return [...made(s,i+1),...made(a?(a[2]==='start'?a[1]+s:s+a[1]):s.repeat(2),i+1)];};
    const strings=made('A',0);assert.equal(steps.length,3);
    return t=>{const m=match(t,/^(\S+) is (un)?reachable\.$/);return strings.includes(m[1])===!m[2];};},
  'Which counts describe this undirected tree?':q=>{
    const arms=match(q.data,/The arms contain ([\d, ]+) edges/)[1].split(',').map(Number),edges=[];let next=1;
    for(const n of arms){let prev=0;for(let i=0;i<n;i++){edges.push([prev,next]);prev=next++;}}
    const V=range(0,next-1);assert(isTree(V,edges));
    const distance=(a,b,seen=[a])=>a===b?0:Math.min(...edges.filter(e=>e.includes(a)).map(e=>e[0]===a?e[1]:e[0]).filter(v=>!seen.includes(v)).map(v=>1+distance(v,b,[...seen,v])));
    const value={'The number of vertices':V.length,'The number of leaves':V.filter(v=>degree(v,edges)===1).length,
      'The degree sum':V.reduce((n,v)=>n+degree(v,edges),0),'The longest simple path length':Math.max(...V.flatMap(a=>V.map(b=>distance(a,b))))};
    return t=>{const m=match(t,/^(.+) is (\d+)\.$/);return (value[m[1]]??unknown(t))===+m[2];};},
  'A, B and C are any subsets of U. Which statements about these claims are true?':q=>{
    const claims=[...q.data.matchAll(/^Claim \d: (.+) = (.+)$/gm)];assert.equal(claims.length,4);
    return t=>{const m=match(t,/^Claim (\d) is (true for all|false for some) sets\.$/);return equalSets(claims[m[1]-1][1],claims[m[1]-1][2])===(m[2]==='true for all');};},
  'Where does S lie on a three-circle Venn diagram? Which statements are true?':q=>{const S=setValue(match(q.data,/^S = (.+)$/)[1],threeSets,threeSets.U);
    return t=>{const m=match(t,/^The region “(.+)” is (part of|outside) S\.$/);assert(m[1] in regionOf);return S.includes(String(regionOf[m[1]]))===(m[2]==='part of');};},
  'x ∼ y means that x and y are in the same block. Which statements are true?':q=>{const X=[...'12345'],blocks=blocksIn(q.data.split('Blocks')[1]),cls=a=>blocks.find(b=>b.includes(a));assert(isPartition(X,blocks));let m;
    return t=>(m=t.match(/^The number of ordered pairs in ∼ is (\d+)\.$/))?X.flatMap(a=>X.filter(b=>cls(a)===cls(b))).length===+m[1]:(m=t.match(/^The number of equivalence classes is (\d+)\.$/))?new Set(X.map(cls)).size===+m[1]:
      (m=t.match(/^\[(\d)\] = \{(.+)\}$/))?sameSet(cls(m[1]),m[2].split(', ')):(m=t.match(/^(\d) ∼ (\d)$/))?cls(m[1])===cls(m[2]):(m=t.match(/^\[(\d)\] and \[(\d)\] (?:are different classes|have no common element)\.$/))?cls(m[1])!==cls(m[2]):unknown(t);},
  'R and S are relations on {1, 2, 3}. R acts first in S ∘ R. Which statements are true?':q=>{const [R,S]=q.data.split('\n').map(pairsIn);assert(R.length===3&&S.length===3);
    return t=>{const [[a,c]]=pairsIn(t);return ['1','2','3'].some(b=>R.some(p=>p[0]===a&&p[1]===b)&&S.some(p=>p[0]===b&&p[1]===c))===match(t,/ ([∈∉]) S ∘ R$/)[1].includes('∈');};},
};
for(const prompt of ['Which degree counts are correct for this directed graph?','Which shortest path lengths are correct? Count edges.','Which counts of directed paths are correct?'])
  pattern[prompt]=q=>t=>digraphClaim(t,[...'ABCDEF'],arrows(q.data));
// Every subformula of a parsed formula, in displayed form.
function parts(f){
  const out=[f];
  if(f[0]==='¬')out.push(...parts(f.slice(1)));
  if(f[0]==='('){let d=0;for(let i=1;i<f.length-1;i++){if(f[i]==='(')d++;else if(f[i]===')')d--;else if(!d&&'∧∨→↔'.includes(f[i])){out.push(...parts(f.slice(1,i)),...parts(f.slice(i+1,-1)));break;}}}
  return out;
}
function scopeClaim(t,proof){
  let m;
  if(m=t.match(/^Line (\d+) is (already out of|in) scope at line (\d+)\.$/))return inScope(proof,+m[1],+m[3])===(m[2]==='in');
  if(m=t.match(/^Line (\d+) can(not)? be copied directly outside its box\.$/))return inScope(proof,+m[1],proof.length+1)===!m[2];
  if(m=t.match(/^Line (\d+) can be copied at line (\d+)\.$/))return inScope(proof,+m[1],+m[2]);
  if(m=t.match(/^Line (\d+) can cite the whole box (\d+)–(\d+)\.$/))return citable(proof,+m[2],+m[3],+m[1]);
  unknown(t);
}
// All ways to complete the placeholders so that every line is justified.
function completions(proof,rules={}){
  const holes=proof.flatMap((l,i)=>l.formula.startsWith('[')?[i+1]:[]);
  const known=[...new Set(proof.filter(l=>!l.formula.startsWith('[')).flatMap(l=>parts(parse(l.formula))))];
  const pool=[...new Set(known.flatMap(f=>[f,'¬'+f,'¬¬'+f]).concat(known.flatMap(f=>known.map(g=>'('+f+'→¬¬'+g+')'))))];
  let options=[{}];
  // Fill from the top. A line can be checked as soon as the lines above it are complete.
  for(const h of holes)options=options.flatMap(o=>pool.filter(f=>{const p=fill(proof,{...rules,...o,[h]:{...rules[h],formula:f}});return justified(p,h);}).map(f=>({...o,[h]:{...rules[h],formula:f}})));
  return options.filter(o=>proofHolds(fill(proof,{...rules,...o}))).map(o=>holes.map(h=>o[h].formula));
}
const allAre=(solutions,i,f)=>solutions.length>0&&solutions.every(s=>s[i]===parse(f));
const cites=(proof,n,i)=>proof[n-1].reason.match(/[\d–]+/g).some(r=>{const [a,b=a]=r.split('–').map(Number);return a<=i&&i<=b;});

const letters=q=>[...new Set(q.data.match(/[A-Z]/g))];
const base={
  'Which formulas are true on every row?':()=>tautology,
  'Which formulas evaluate to true on this row?':q=>t=>holds(t,readWorld(q.data)),
  'Which expressions have the same truth table as the target?':q=>{const f=match(q.data,/^Target: (.+?)\. Row/)[1];return t=>equivalent(t,f);},
  'Which sequents are classically valid?':()=>valid,
  'Which statements about counterexamples to this argument are true?':q=>{
    const bad=worlds(q.data.replace('⊢',',').replaceAll(',','')).filter(w=>refutes(q.data,w));
    const agrees=t=>w=>Object.entries(readWorld(t)).every(([k,v])=>w[k]===v);
    const rows=worlds(q.data.replaceAll(',',''));
    return t=>/refutes it\.$/.test(t)?rows.filter(agrees(t)).every(w=>refutes(q.data,w)):
      t.startsWith('Every counterexample has')?bad.length>0&&bad.every(agrees(t)):
      t.startsWith('Setting')?bad.some(agrees(t)):
      t==='A true conclusion on one row is compatible with an invalid argument.'?bad.length>0&&rows.some(w=>holds(q.data.split('⊢')[1],w)):unknown(t);},
  'Which expressions can you build using only these two rules?':q=>{
    const start=match(q.data,/^Start with (\w) and (\w)\./).slice(1);
    // Every result is a letter, a pair or ◇Y, so each one can only come from its own rule.
    const made=s=>{if(s.length===1)return start.includes(s);if(s[0]==='◇')return made(s.slice(1));
      let d=0;for(let i=1;i<s.length;i++){if(s[i]==='[')d++;if(s[i]===']')d--;if(s[i]==='|'&&!d)return made(s.slice(1,i))&&made(s.slice(i+1,-1));}unknown(s);};
    return t=>made(t.replace(/[\s]/g,''));},
  'Which statements complete or describe this deduction?':q=>{const s=completions(q.proof);return t=>{let m;
    if(m=t.match(/^\[(I+)\] is (.+)\.$/))return allAre(s,m[1].length-1,m[2]);
    if(t==='The premise on line 1 is still used in the final derivation.')return q.proof[0].reason==='premise'&&cites(q.proof,3,1);
    if(t==='Line 3 is available as a standalone result after line 5.')return inScope(q.proof,3,6);
    if(t==='Line 5 should cite only line 4.')return justified(fill(q.proof,{3:{formula:s[0][0]},4:{formula:s[0][1]},5:{reason:'→ intro 4'}}),5);
    unknown(t);};},
  'Which statements justify the conclusion after both cases?':q=>{const rule='∨ elim 1,3–4,5–6',s=completions(q.proof,{7:{reason:rule}});return t=>{let m;
    if(m=t.match(/^\[I\] and \[II\] are both (.+)\.$/))return allAre(s,0,m[1])&&allAre(s,1,m[1]);
    if(m=t.match(/^Line 7 uses lines 1, 3–4 and 5–6\.$/))return s.length>0;
    if(m=t.match(/^Line 4 must establish (\w) by itself\.$/))return s.every(x=>x[0]===m[1]);
    if(t==='Line 3 may be reused in the other case.')return inScope(q.proof,3,6);
    if(t==='The two branch conclusions may be different.')return s.some(x=>x[0]!==x[1]);
    unknown(t);};},
  'Which claims about the two nested boxes are true?':q=>{const s=completions(q.proof);return t=>{let m;
    if(m=t.match(/^\[(I+)\] is (.+)\.$/))return allAre(s,m[1].length-1,m[2]);
    if(m=t.match(/^Line 7 gives (.+)\.$/))return allAre(s,2,m[1]);
    if(t==='Line 6 discharges both assumptions.')return cites(q.proof,6,2)&&cites(q.proof,6,3);
    if(t==='The inner box hides the outer assumption.')return !inScope(q.proof,2,4);
    unknown(t);};},
  'Which claims about the final step are correct?':q=>{const rule={5:{reason:'contra (classical) 3–4'}},s=completions(q.proof,rule);return t=>{let m;
    if(m=t.match(/^The box must assume (.+)\.$/))return allAre(s,0,m[1]);
    if(t==='Line 5 uses contra (classical) on lines 3–4.')return s.length>0;
    if(m=t.match(/^Ordinary ¬ introduction on the box would give (.+)\.$/))return justified(fill(q.proof,{3:{formula:s[0][0]},5:{formula:m[1],reason:'¬ intro 3–4'}}),5);
    if(t==='Line 4 is a contradiction independent of line 3.')return !cites(q.proof,4,3);
    if(m=t.match(/^Line 5 can copy (\w) from line 2\.$/))return justified(fill(q.proof,{3:{formula:s[0][0]},5:{reason:'line 2'}}),5);
    unknown(t);};},
  'Which formulas have a constructive proof with no premises?':()=>t=>tautology(t)&&!refutedWithoutClassical('⊢ '+t),
  'Which statements correctly describe where each proof line can be used?':q=>{assert(proofHolds(q.proof));return t=>scopeClaim(t,q.proof);},
  'Which conclusions follow constructively from these premises?':q=>t=>constructive(q.data+' ⊢ '+t),
  'Which pairs always have matching final columns?':()=>t=>equivalent(...t.split('   and   ')),
  'Which set calculations are correct?':q=>{const env=setsIn(q.data);return t=>setClaim(t,env,env.U);},
  'Which statements about S and T are true?':q=>{const n=+match(q.data,/\|x\| = (\d+)/)[1],S=range(-50,50).filter(x=>Math.abs(x)===n),env={S,T:S.map(x=>x+1)};
    return t=>t==='S has two elements.'?S.length===2:setClaim(t,env);},
  'Which properties hold for R?':q=>{const X=match(q.data,/^X = \{([\d, ]+)\}/)[1].split(',').map(Number),le=/exactly when u ≤ v/.test(q.data);
    const R=(u,v)=>le?u<=v:u<v,p=properties(X,R);
    return t=>{const m=t.match(/^\((\d), (\d)\) belongs to R\.$/);return m?R(+m[1],+m[2]):propertyClaim(t,p);};},
  'Which claims describe this mapping?':q=>{const map=[...q.data.matchAll(/(\d) ↦ (\w)/g)].map(m=>[m[1],m[2]]),out=new Set(map.map(m=>m[1]));let m;
    return t=>t==='This assignment defines a function.'?sameSet(map.map(x=>x[0]),[1,2,3,4])&&map.length===4&&[...out].every(v=>'uvw'.includes(v)):
      (m=t.match(/^The image contains (\w)\.$/))?out.has(m[1]):t==='The function is injective.'?out.size===4:t==='The function is surjective.'?out.size===3:
      t==='The image has exactly two elements.'?out.size===2:unknown(t);},
  'Which claims hold for this undirected graph?':q=>{const [V,E]=[...q.data.matchAll(/\{([^}]+)\}/g)].map(m=>m[1].split(', '));const es=E.map(e=>[...e]),cut=n=>{const e=es.find(x=>sameSet(x,[...n]));assert(e);return without(es,e);};let m;
    return t=>(m=t.match(/^Removing (\w\w) isolates (\w)\.$/))?degree(m[2],cut(m[1]))===0:t==='The graph is connected.'||t==='This graph is connected.'?connected(V,es):t==='This graph is a tree.'?isTree(V,es):
      (m=t.match(/^The degree of (\w) is (\d)\.$/))?degree(m[1],es)===+m[2]:(m=t.match(/^Removing (\w\w) leaves the graph connected\.$/))?connected(V,cut(m[1])):unknown(t);},
  'Which statements follow from these arrows?':q=>t=>digraphClaim(t,null,arrows(q.data.split('\n')[1])),
  'On which rows is the formula false?':q=>t=>!holds(q.data,readWorld(t)),
  'Which proposed entries in the final column are correct?':q=>t=>holds(q.data,readWorld(t))===(match(t,/gives ([TF])$/)[1]==='T'),
  'Which formulas have the same truth value as the given expression on every row?':q=>t=>equivalent(t,q.data),
  'On which rows is the premise true and the conclusion false?':q=>t=>refutes(q.data,readWorld(t)),
  'Which changes would make the argument valid? Consider each change separately.':q=>{const [l,goal]=q.data.split(' ⊢ ');let m;assert(!valid(q.data));
    return t=>(m=t.match(/^Add (.+) as a premise\.$/))?valid(l+', '+m[1]+' ⊢ '+goal):(m=t.match(/^Replace the conclusion with (.+)\.$/))?valid(l+' ⊢ '+m[1]):t==='Repeat the first premise.'?valid(l+', '+l.split(', ')[0]+' ⊢ '+goal):unknown(t);},
  'Which strings can be built from the starting string?':q=>{const [,p,x]=match(q.data,/^Start with (\w)\. Each move either appends (\w) or doubles/),seen=new Set([p]);
    for(const s of seen)for(const n of [s+x,s+s])if(n.length<9)seen.add(n);return t=>seen.has(t);},
  'Which statements about the missing formula on line 3 and the rule on line 4 are true?':q=>{let m;const uses=f=>justified(fill(q.proof,{3:{formula:f},4:{reason:'→ elim 3,2'}}),4);const s=completions(q.proof,{4:{reason:'→ elim 3,2'}});
    return t=>(m=t.match(/^(\w) belongs on line 3\.$/))?allAre(s,0,m[1]):t==='Line 4 can use → elim 3,2.'?s.length>0:(m=t.match(/^(\w) is sufficient on line 3 to apply line 2\.$/))?uses(m[1]):t==='Line 4 must open an assumption box.'?s.length===0:unknown(t);},
  // The finished proof is checked, then each option is compared with it by hand.
  'How can the first case reach the stated goal?':q=>{const [p,x]=letters(q),L=(formula,reason,depth=0,start=false)=>({formula,reason,depth,start});
    assert(proofHolds([L(p+' ∨ '+x,'premise'),L('¬'+p,'premise'),L(p,'assumption',1,true),L('⊥','¬ elim 3,2',1),L(x,'contra 4',1),L(x,'assumption',1,true),L(x,'∨ elim 1,3–5,6–6')]));
    assert(!valid(p+' ∨ '+x+', ¬'+p+', '+x+' ⊢ ⊥'));
    return t=>t==='Assume '+p+' in the first case.'||t==='Derive ⊥ there, then infer '+x+'.'||(['Use ⊥ as the common conclusion of the two cases.','Copy the first branch’s contradiction into the second branch.'].includes(t)?false:unknown(t));},
  'Which steps can you use to prove the conclusion by negation introduction?':q=>{const [p,x]=letters(q),L=(formula,reason,depth=0,start=false)=>({formula,reason,depth,start});
    const proof=[L(p+' → '+x,'premise'),L('¬'+x,'premise'),L(p,'assumption',1,true),L(x,'→ elim 3,1',1),L('⊥','¬ elim 4,2',1),L('¬'+p,'¬ intro 3–5')];assert(proofHolds(proof));
    return t=>t==='Assume '+p+' to open the box.'||t==='Infer '+x+' inside the box.'||(t==='Discharge the box to conclude '+p+'.'?justified(fill(proof,{6:{formula:p}}),6):t==='Copy ⊥ outside the box.'?inScope(proof,5,6):unknown(t));},
  'Which statements describe a classical proof of the displayed goal?':q=>{const g=match(q.data,/Goal: (.+)\.$/)[1],[p]=g,L=(formula,reason,depth=0,start=false)=>({formula,reason,depth,start});
    const proof=[L('¬¬('+g+')','premise'),L('¬('+g+')','assumption',1,true),L('⊥','¬ elim 2,1',1),L(g,'contra (classical) 2–3')];assert(proofHolds(proof));
    return t=>t==='Assume ¬('+g+') in a new box.'?proof[1].formula==='¬('+g+')':t==='The premise contradicts that assumption.'?justified(proof,3):
      t==='Conclude '+p+' by choosing the first disjunct.'?valid(g+' ⊢ '+p):t==='Negation introduction on that box gives the goal directly.'?justified(fill(proof,{4:{reason:'¬ intro 2–3'}}),4):unknown(t);},
  'Which sequents can be proved without the classical contradiction rule?':()=>constructive,
  'Which steps can you take when closing this box or working after it?':q=>{assert(proofHolds(q.proof));let m;
    return t=>(m=t.match(/^(.+) by copying line (\d)$/))?justified([...q.proof,{formula:m[1],reason:'line '+m[2],depth:0}],4):(m=t.match(/^(.+) by (→ intro .+)$/))?justified([...q.proof,{formula:m[1],reason:m[2],depth:0}],4):unknown(t);},
  'Which extra premises would let you prove the goal in the second case? Try each one on its own.':q=>{const [l,goal]=q.data.split(' ⊢ '),second=l[4];return t=>constructive(l+', '+t+', '+second+' ⊢ '+goal);},
  'Which formulas express that exactly one letter is true?':()=>t=>worlds(t).length===4&&worlds(t).every(w=>holds(t,w)===(Object.values(w).filter(Boolean).length===1)),
  'Which counts follow from these two sets?':q=>{const [a,b,k]=q.data.match(/\d+/g).map(Number),env={A:range(1,a),B:range(a-k+1,a-k+b)};
    return t=>t==='A and B are disjoint.'?setClaim('|A ∩ B| = 0',env):setClaim(t,env);},
  'Which statements hold for the power set?':q=>{const A=range(1,+match(q.data,/…, (\d+)\}/)[1]);const all=A.reduce((s,x)=>[...s,...s.map(y=>[...y,x])],[[]]);let m;
    return t=>(m=t.match(/^\|℘\(A\)\| = (\d+)$/))?all.length===+m[1]:t==='∅ ∈ ℘(A)'?all.some(s=>!s.length):(m=t.match(/^\{(\d+)\} ∈ ℘\(A\)$/))?all.some(s=>s.length===1&&s[0]===+m[1]):
      (m=t.match(/^Every member of ℘\(A\) has (\d+) elements\.$/))?all.every(s=>s.length===+m[1]):unknown(t);},
  'Which numbers belong to the indicated equivalence class?':q=>{const [,k,n]=match(q.data,/divisible by (\d+)\. Consider the class of (\d+)\./).map(Number);const cls=range(-40,40).map(i=>n+i*k);return t=>cls.includes(+t);},
  'Which calculations apply the functions in the stated order?':q=>{const [,k,n]=match(q.data,/x \+ (\d+) and .+ Evaluate at (\d+)\./).map(Number),f=x=>x+k,g=x=>2*x,v={'(g ∘ f)':g(f(n)),'(f ∘ g)':f(g(n))};
    return t=>{if(t==='The two compositions agree at this input.')return g(f(n))===f(g(n));const m=match(t,/^(\(\w ∘ \w\))\((\d+)\) = (\d+)$/);assert.equal(+m[2],n);return v[m[1]]===+m[3];};},
  'Which counts follow after cutting one edge of this tree?':q=>{const [n,,k]=q.data.match(/\d+|two/g).map(Number),V=range(1,n),E=V.slice(1).map(v=>[v-1,v]),cut=E.filter(e=>e[0]!==k),part=reach(1,cut),rest=V.filter(v=>!part.has(v));let m;
    assert.equal(part.size,k);assert(isTree(V,E));const inside=vs=>cut.filter(e=>vs.includes(e[0]));
    return t=>(m=t.match(/^The other component has (\d+) edges\.$/))?inside(rest).length===+m[1]:(m=t.match(/^The original tree has (\d+) edges\.$/))?E.length===+m[1]:
      (m=t.match(/^The component on \d+ vertices has degree sum (\d+)\.$/))?2*inside([...part]).length===+m[1]:t==='The cut removes two vertices.'?part.size+rest.length===n-2:unknown(t);},
  'Which statements describe the inverse image?':q=>{const n=+match(q.data,/mapping to (\d+)\./)[1],xs=range(-60,60).filter(x=>x*x===n);let m;
    return t=>(m=t.match(/^(-?\d+) is (?:also )?(?:an input )?in the inverse image\.$/))?xs.includes(+m[1]):t==='The inverse image contains a single input.'?xs.length===1:unknown(t);},
  'Which pairs must be added to make this relation symmetric?':q=>{const R=pairsIn(q.data);return t=>{const [[a,b]]=pairsIn(t);return R.some(p=>p[0]===b&&p[1]===a)&&!R.some(p=>p[0]===a&&p[1]===b);};},
  'Which changes to this path produce a tree?':q=>{const V=match(q.data,/^Path: (.+?)\. /)[1].split(' — '),E=V.slice(1).map((v,i)=>[V[i],v]);let m;
    return t=>(m=t.match(/^Delete the endpoint (\w) and its incident edge\.$/))?degree(m[1],E)===1&&isTree(V.filter(v=>v!==m[1]),E.filter(e=>!e.includes(m[1]))):
      (m=t.match(/^Attach one new vertex by a single edge to (\w)\.$/))?isTree([...V,'new'],[...E,[m[1],'new']]):(m=t.match(/^Add an edge between (\w) and (\w)\.$/))?isTree(V,[...E,[m[1],m[2]]]):
      t==='Delete only the middle edge.'?isTree(V,without(E,E[1])):unknown(t);},
  'Which changes create a directed cycle?':q=>{const V=match(q.data,/^Start with (.+?)\. /)[1].split(' → '),E=V.slice(1).map((v,i)=>[V[i],v]);assert(!directedCycle(E));return t=>directedCycle([...E,...arrows(t)]);},
  'Which ordered pairs lie in A × B?':q=>{const {A,B}=setsIn(q.data);return t=>{const [[a,b]]=pairsIn(t);return A.includes(a)&&B.includes(b);};},
  'Which rows satisfy both constraints?':q=>{const [,f,g]=match(q.data,/^(.+) must be true and (.+) must be false\.$/);return t=>holds(f,readWorld(t))&&!holds(g,readWorld(t));},
  'Which justifications work for the final line?':q=>{const reason={'Copy line 1.':'line 1','Apply ∧ elim to line 3.':'∧ elim 3','Apply → intro to lines 2–3.':'→ intro 2–3','Use ∧ intro on lines 1 and 2.':'∧ intro 1,2'};
    return t=>justified(fill(q.proof,{4:{reason:reason[t]??unknown(t)}}),4);},
};
function pairsIn(t){return [...t.matchAll(/\((\w+), (\w+)\)/g)].map(m=>[m[1],m[2]]);}
for(const start of ['A','B','C','D','E','H','J','K','M'])base['Which vertices are reachable from '+start+'?']=q=>{const seen=reach(start,arrows(q.data),true);return t=>seen.has(t);};

function check(bank,q,id){
  const truth=(bank[q.prompt]??unknown(q.prompt))(q);
  for(const o of q.options)assert.equal(o.correct,truth(o.text),`${id}: ${q.prompt}\n${q.data}\n${o.text}`);
  assert(q.options.some(o=>o.correct)&&q.options.some(o=>!o.correct),id);
}
test('all 11,647 generated term templates agree with answers worked out from the displayed text',()=>{
  let seen=0;
  families.forEach(([,size],f)=>{for(let i=0;i<size;i++,seen++)check(pattern,patternQuestion(f,i,i*7919+f),f+'/'+i);});
  assert.equal(seen,11647);
});
test('all 47 written term templates agree with answers worked out from the displayed text',()=>{
  const plan=range(0,46),prompts=new Set();
  for(let seed=0;seed<300;seed++)makeVariedPaper(seed*104729+1,plan).forEach((q,id)=>{prompts.add(id);check(base,q,id);});
  assert.equal(prompts.size,47);
});

const order=(q,f)=>{const [,a,b]=match(q.data,/Rows in order \((\w), (\w)\)/);return [[1,1],[1,0],[0,1],[0,0]].map(([x,y])=>holds(f,{[a]:!!x,[b]:!!y})?'T':'F').join(', ');};
const single=[
  [/^Which is the final column of (.+)\?$/,(q,f)=>t=>t===order(q,f)],
  [/^Which pair gives the intermediate value and then the final value\?$/,q=>{const w=readWorld(q.data),[,f,g]=match(q.data,/First evaluate (.+), then (.+)\.$/);return t=>t===[f,g].map(x=>holds(x,w)?'T':'F').join(', ');}],
  [/^Which description fits (.+)\?$/,(q,f)=>t=>({'True on every row':tautology(f),'False on every row':!satisfiable(f),'True on some rows and false on others':satisfiable(f)&&!tautology(f),'Its truth value depends on how the rows are ordered.':false})[t]??unknown(t)],
  [/^Which formula is classically equivalent to (.+)\?$/,(q,f)=>t=>equivalent(t,f)],
  [/^Which statement about these two columns is correct\?$/,q=>{const [f,g]=q.data.split('   and   ');return t=>t==='They agree on every row.'?equivalent(f,g):t.startsWith('They differ when')?holds(f,readWorld(t))!==holds(g,readWorld(t)):t==='The order of the columns changes whether the formulas are equivalent.'?false:unknown(t);}],
  [/^Which row is a counterexample to this argument\?$/,q=>t=>refutes(q.data,readWorld(t))],
  [/^Does the proposed row disprove the argument\?$/,q=>{const [,s,row]=match(q.data,/^(.+)\. Proposed row: (.+)\.$/),bad=worlds(s.replace(/[,⊢]/g,'')).filter(w=>refutes(s,w)),hit=refutes(s,readWorld(row));
    return t=>({'Yes. All premises are true and the conclusion is false.':hit,'No. This row fails the counterexample test, although another row disproves the argument.':!hit&&bad.length>0,'No. The argument is valid on every row.':!bad.length,
      'Every valuation disproves this argument.':bad.length===4,'A truth table cannot test the validity of an argument.':false})[t]??unknown(t);}],
  [/^Which assessment of the argument is correct\?$/,q=>t=>t==='Valid. There is no row with all premises true and the conclusion false.'?valid(q.data):t.startsWith('Invalid.')?!valid(q.data):t==='Valid only if each premise is itself a tautology.'?false:unknown(t)],
  [/^Which single step establishes the goal\?$/,q=>{const goal=match(q.data,/^Goal: (.+)$/)[1];return t=>justified([...q.proof,{formula:goal,reason:t,depth:0}],q.proof.length+1);}],
  [/^Which formula can you obtain from line 1 with one application of ∧ elim\?$/,q=>t=>justified([...q.proof,{formula:t,reason:'∧ elim 1',depth:0}],2)],
  [/^Which justification completes (?:the last line|the proof by cases)\?$/,q=>t=>proofHolds(fill(q.proof,{[q.proof.length]:{reason:t}}))],
  [/^At line 5 inside the second case, which earlier lines are still in scope\?$/,q=>t=>sameSet(t.match(/\d/g),range(1,4).filter(i=>inScope(q.proof,i,5)))],
  [/^Which is the first unjustified line\?$/,q=>{const bad=q.proof.findIndex((_,i)=>!justified(q.proof,i+1))+1;return t=>t===(bad?'Line '+bad:'Every line is justified.');}],
  [/^Which formula and justification belong after the box\?$/,q=>t=>{const [,f,r]=match(t,/^(.+) by (.+)$/);return justified([...q.proof,{formula:f,reason:r,depth:0}],q.proof.length+1);}],
  [/^What must the missing last line of the second case establish\?$/,q=>{const goal=match(q.data,/: (.+)$/)[1];return t=>['→ elim 6,3'].some(r=>proofHolds([...fill(q.proof,{7:{formula:t,reason:r}}),{formula:goal,reason:'∨ elim 1,4–5,6–7',depth:0}]));}],
  [/^You have reached ⊥ in the first case\. Which move lets both cases reach the goal constructively\?$/,q=>{const [l,k]=match(q.data,/^(\w) ∨ (\w), ¬\1 ⊢ \2$/).slice(1),L=(formula,reason,depth=0,start=false)=>({formula,reason,depth,start});
    assert(proofHolds([L(l+' ∨ '+k,'premise'),L('¬'+l,'premise'),L(l,'assumption',1,true),L('⊥','¬ elim 3,2',1),L(k,'contra 4',1),L(k,'assumption',1,true),L(k,'∨ elim 1,3–5,6–6')]));
    return t=>t==='Use contra on ⊥ to obtain '+k+' inside the first case.';}],
  [/^Which plan applies the classical rule to prove excluded middle\?$/,q=>{const g=match(q.data,/: (.+)$/)[1],p=g[0],L=(formula,reason,depth=0,start=false)=>({formula,reason,depth,start});
    assert(proofHolds([L('¬('+g+')','assumption',1,true),L(p,'assumption',2,true),L(g,'∨ intro 2',2),L('⊥','¬ elim 3,1',2),L('¬'+p,'¬ intro 2–4',1),L(g,'∨ intro 5',1),L('⊥','¬ elim 6,1',1),L(g,'contra (classical) 1–7')]));
    return t=>t==='Assume ¬('+g+'), derive ⊥, then discharge that box.';}],
  [/^Which rule discharges the box to obtain the displayed goal\?$/,q=>{const goal=match(q.data,/^Goal: (.+)$/)[1];return t=>proofHolds([...q.proof,{formula:goal,reason:t,depth:0}]);}],
  [/^What is ([^(]*(?:\(A ∪ B\) ∩ C)?|A . B)\?$/,(q,e)=>{if(/^the degree of/.test(e)){const v=e.at(-1),es=match(q.data,/: (.+)\.$/)[1].split(', ').map(x=>[...x]);return t=>degree(v,es)===+t;}
    if(/^the degree sum/.test(e)){const [n,k]=q.data.match(/\d+/g).map(Number);return t=>2*(n-k-1)===+t;}
    const env=setsIn(q.data);return t=>sameSet(setValue(e,env),setValue(t,{}));}],
  [/^Which is the equivalence class of (\d)\?$/,(q,a)=>{const [,max,m]=match(q.data,/…, (\d+)\}.+modulo (\d)\.$/).map(Number);const cls=range(0,max).filter(x=>(x-a)%m===0);return t=>sameSet(cls,setValue(t,{}));}],
  [/^Which complete list of properties holds for R on \{1, 2, 3\}\?$/,q=>{const R=pairsIn(q.data),p=properties(['1','2','3'],(x,y)=>R.some(r=>r[0]===x&&r[1]===y)),names=Object.keys(p);
    return t=>names.every(n=>p[n]===(t==='All four properties hold.'||RegExp('\\b'+n+'\\b','i').test(t)));}],
  [/^How is this function classified\?$/,q=>{const out=[...q.data.matchAll(/↦ (\d)/g)].map(m=>m[1]),cod=+match(q.data,/codomain \{1, …, (\d)\}/)[1],i=new Set(out).size===out.length,s=new Set(out).size===cod;
    return t=>({'Injective and surjective':i&&s,'Injective only':i&&!s,'Surjective only':s&&!i,'Neither injective nor surjective':!i&&!s})[t]??unknown(t);}],
  [/^What is \((\w) ∘ (\w)\)\((\d)\)\?$/,(q,outer,inner,n)=>{const [,a,b]=match(q.figure.rules.f,/^f\(x\) = (\d)x \+ (\d)$/).map(Number);assert.equal(q.figure.rules.g,'g(x) = x²');const fn={f:x=>a*x+b,g:x=>x*x};return t=>fn[outer](fn[inner](+n))===+t;}],
  [/^Which pair lists all the bridges\?$/,q=>{const E=match(q.data,/: (.+)\.$/)[1].split(', ').map(x=>[...x]),V=[...new Set(E.flat())];const b=E.filter(e=>isBridge(V,E,e)).map(e=>e.join(''));return t=>sameSet(b,t.split(' and '));}],
  [/^How many edges are in the remaining component\?$/,q=>{const [n,k]=q.data.match(/\d+/g).map(Number);return t=>n-k-1===+t;}],
  [/^Which vertices are reachable from (\w), counting a path of length zero\?$/,(q,v)=>{const s=[...reach(v,arrows(q.data),true)];return t=>sameSet(s,setValue(t.replace(/\w/g,c=>c),{}));}],
];
test('every single-answer term question has exactly one true choice, and it is the keyed one',()=>{
  const used=new Set();
  for(let seed=0;seed<1500;seed++)for(const q of makePaper(seed*7919+3)){
    const i=single.findIndex(([re])=>re.test(q.prompt));if(i<0)unknown(q.prompt);
    used.add(i);
    const truth=single[i][1](q,...q.prompt.match(single[i][0]).slice(1));
    q.choices.forEach((c,j)=>assert.equal(truth(c),j===q.answer,`${q.prompt}\n${q.data}\n${c}`));
  }
  assert.equal(used.size,single.length);
});
