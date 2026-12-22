// Works out the Learn mode answers again, without using the app's own code. Run with: node --test tests/learn-keys.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {courses} from '../learn-paths.js';
import {holds,worlds,equivalent,tautology,valid,refutes,setValue,sameSet,equalSets,threeSets,regionOf,lawsBetween,range,subsetsOf,properties,reach,connected,components,degree,without,isBridge,isTree,bipartite,hasEulerTrail,hasEulerCircuit,strong,blocksIn} from './helpers/maths.mjs';

const relation=text=>[...text.matchAll(/\((\w), (\w)\)/g)].map(m=>[m[1],m[2]]);
const numbers=text=>(text.match(/\d+/g)??[]).map(Number);
const lines=x=>Object.fromEntries(x.figure.body.split('\n').map(l=>l.split(' = ').length>1?[l.slice(0,l.indexOf(' = ')),l.slice(l.indexOf(' = ')+3)]:[l,l]));
const compose=(R,S)=>R.flatMap(([a,b])=>S.filter(([c])=>c===b).map(([,d])=>[a,d]));
const same=(P,Q)=>sameSet(P.map(String),Q.map(String));
const ground=['1','2','3'],allPairs=ground.flatMap(a=>ground.map(b=>[a,b]));
const relations=subsetsOf(allPairs),facts=R=>properties(ground,(x,y)=>R.some(p=>p[0]===x&&p[1]===y));
const isEquivalence=R=>{const p=facts(R);return p.reflexive&&p.symmetric&&p.transitive;};
const equivalences=relations.filter(isEquivalence);
const divides=(a,b)=>b%a===0;
const circles={A:[1,2,3,5],B:[1,2,4,6],C:[1,3,4,7]},U=range(1,8);
const inCircles=e=>setValue(e,circles,U).map(Number),howMany=n=>'ABC'.split('').filter(k=>circles[k].includes(n)).length;
const listed=o=>sameSet(numbers(o),o==='Only 1'?[1]:numbers(o))?numbers(o):[];
const count=n=>o=>Number(numbers(o)[0])===n;
const E=text=>text.split(' ').map(e=>[...e]),V=[...'ABCDE'],edges=x=>x.figure.edges.map(e=>[...e]);
const world=o=>Object.fromEntries([...o.matchAll(/([PQR]) = ([TF])/g)].map(m=>[m[1],m[2]==='T']));
const column=f=>worlds('P Q').map(w=>holds(f,w)?'T':'F').join(', ');
const equal=e=>o=>equalSets(e,o);
// Sizes from a small set model: region sizes are found by search, not by the formula in the explanation.
function regionsFrom(x){
  const v=Object.fromEntries(x.figure.body.split(/[\n,]\s*/).map(t=>t.match(/\|(.+)\| = (\d+)/)).filter(Boolean).map(m=>[m[1],+m[2]]));
  const c=v['A ∩ B ∩ C'],ab=v['A ∩ B'],ac=v['A ∩ C'],bc=v['B ∩ C'];
  const size=[0,0,0,0,0,0,0,c];
  for(const [region,total] of [[6,ab],[5,ac],[3,bc]])while(size[region]+size[7]<total)size[region]++;
  for(const [region,total] of [[4,v.A],[2,v.B],[1,v.C]])while(range(0,7).filter(r=>r&region).reduce((n,r)=>n+size[r],0)<total)size[region]++;
  size[0]=(v.U??0)-size.reduce((a,b)=>a+b,0);
  return size;
}
const sum=(size,regions)=>regions.reduce((n,r)=>n+size[r],0);
const rule=o=>{const m=o.match(/(\d*)n(?: ([+−]) (\d+))?$/)??o.match(/(\d*)n(?: ([+−]) (\d+))?/);return n=>(+m[1]||1)*n+(m[2]?(m[2]==='+'?1:-1)*m[3]:0);};
const image=f=>new Set(range(1,2000).map(f));
const free=o=>range(1,400).filter(r=>!image(rule(o)).has(r)).length;
const integers=n=>[0,...range(1,n).flatMap(k=>[k,-k])];

// Each entry says which options are right for one question. A question that appears twice is told apart by its figure.
const calc={
  // Relations
  'What is R⁻¹?':(o,x)=>same(/\(/.test(o)?relation(o):allPairs.filter(p=>!relation(x.figure.body).some(r=>String(r)===String(p))),relation(x.figure.body).map(([a,b])=>[b,a])),
  'Which pair is in R⁻¹?':(o,x)=>relation(x.figure.body).some(([a,b])=>b===relation(o)[0][0]&&a===relation(o)[0][1]),
  'What is S ∘ R?':(o,x)=>{const f=lines(x);return same(relation(o),compose(relation(f.R),relation(f.S)));},
  'x ∼ y means that x − y is divisible by 3. Which elements of {1, 2, …, 8} are in [2]?':o=>!o.includes('(')&&sameSet(numbers(o),range(1,8).filter(b=>(b-2)%3===0)),
  'On {1, 2, …, 9}, x ∼ y means that x − y is divisible by 4. Which class equals [9]?':o=>o.startsWith('[')?(9-numbers(o)[0])%4===0:!range(1,8).some(n=>(9-n)%4===0),
  '{1, 2, 3} is split into the blocks {1, 2} and {3}. How many ordered pairs are in the matching equivalence relation?':count(allPairs.filter(([a,b])=>['12','3'].some(k=>k.includes(a)&&k.includes(b))).length),
  '∼ on {1, 2, 3, 4} contains every loop, (1, 3) and (3, 1), and nothing else. What is its partition?':o=>{const rel=(a,b)=>a===b||[a,b].sort().join()==='1,3',X=['1','2','3','4'],b=blocksIn(o);return X.every(x=>sameSet(b.find(k=>k.includes(x))??[],X.filter(y=>rel(x,y))));},
  'A set of six elements is split into three blocks of equal size. How many ordered pairs does the relation have?':count(range(0,5).flatMap(a=>range(0,5).filter(b=>a%3===b%3)).length),
  'Which two numbers are incomparable under “divides”?':o=>{const [a,b]=numbers(o);return !divides(a,b)&&!divides(b,a);},
  'The subsets of {1, 2, 3} are ordered by ⊆. Which set is comparable with every subset?':o=>{const s=numbers(o),inside=(a,b)=>a.every(x=>b.includes(x));return subsetsOf([1,2,3]).every(t=>inside(s,t)||inside(t,s));},
  'R is an equivalence relation on X. What is R ∘ R?':o=>equivalences.every(R=>same(compose(R,R),{'R itself':R,'∅':[],'Every pair of elements of X':allPairs,'Only the loops':allPairs.filter(([a,b])=>a===b)}[o])),
  'R is both an equivalence relation and a partial order on X. What do its classes look like?':o=>{const both=equivalences.filter(R=>facts(R).antisymmetric),sizes=both.map(R=>ground.map(a=>R.filter(p=>p[0]===a).length));return {'Every class has exactly one element.':both.length>0&&sizes.flat().every(n=>n===1),'There is only one class.':sizes.flat().every(n=>n===3),'Every class has two elements.':sizes.flat().every(n=>n===2),'No such R exists.':!both.length}[o];},
  'R contains (a, b). Which pair must R⁻¹ contain because of it?':o=>o==='(b, a)',
  'Swap the two coordinates of (3, 3). What do you get?':o=>o==='(3, 3) again',
  'One block is {a, b}. Which ordered pairs does it give?':o=>same(relation(o),[['a','a'],['a','b'],['b','a'],['b','b']]),
  'A classmate says: “R⁻¹ = R can happen only when every pair is a loop.” Do you agree?':o=>o.startsWith('No')===relations.some(R=>same(R,R.map(([a,b])=>[b,a]))&&R.some(([a,b])=>a!==b)),
  'Suppose you delete (1, 3) from R. Does (1, 1) leave S ∘ R?':o=>o.startsWith('No')===compose([['1','2']],[['2','1'],['3','1']]).some(p=>String(p)==='1,1'),
  'Relate x and y when they share one of those three sets. Is the result an equivalence relation?':o=>{const p=properties([1,2,3,4],(x,y)=>[[1,2],[2,3],[4]].some(s=>s.includes(x)&&s.includes(y)));return o.startsWith('Yes')===(p.reflexive&&p.symmetric&&p.transitive);},
  // Set laws
  'What is A ∩ U?':equal('A ∩ U'),'Simplify A ∪ (B ∩ Bᶜ).':equal('A ∪ (B ∩ Bᶜ)'),'Which expression equals (A ∪ B)ᶜ?':equal('(A ∪ B)ᶜ'),
  'Which expression equals (A ∩ Bᶜ)ᶜ?':equal('(A ∩ Bᶜ)ᶜ'),'Which expression equals A ∖ (A ∖ B)?':equal('A ∖ (A ∖ B)'),'Which expression equals A ∩ (B ∪ C)?':equal('A ∩ (B ∪ C)'),
  'Simplify A ∪ (A ∩ B).':equal('A ∪ (A ∩ B)'),'Which expression equals (A ∪ B) ∩ (A ∪ C)?':equal('(A ∪ B) ∩ (A ∪ C)'),'Which expression equals ((A ∪ B) ∩ Aᶜ) ∪ A for all sets?':equal('((A ∪ B) ∩ Aᶜ) ∪ A'),
  'What does the last line simplify to?':equal('(A ∩ Aᶜ) ∪ (A ∩ B)'),'Which expression means “in A but not in B”?':equal('A ∖ B'),'What is (Bᶜ)ᶜ?':equal('(Bᶜ)ᶜ'),
  'Which set changes nothing when you take a union with it?':o=>equalSets('A ∪ '+o,'A'),
  'Every element of A ∩ B is also in which set?':o=>equalSets('(A ∩ B) ∩ '+o,'A ∩ B'),
  'Which law takes (A ∪ B) ∪ C to A ∪ (B ∪ C)?':o=>lawsBetween('(A ∪ B) ∪ C','A ∪ (B ∪ C)').includes(o),
  'Which law takes line 2 to line 3?':o=>lawsBetween('A ∩ A','A').includes(o),
  'What is the next line, and which law gives it?':o=>{const [e,law]=o.split(', by a');return equalSets('A ∩ U',e)&&lawsBetween('A ∩ U',e).some(l=>law.includes(l.toLowerCase()));},
  'Which choice shows that A ∪ B = A can fail?':o=>{const [a,b]=o.match(/∅|\{1\}/g);return !sameSet(setValue(a+' ∪ '+b,{}),setValue(a,{}));},
  'Is A ∖ B = B ∖ A for all sets?':o=>{const m=o.match(/^No. A = (\S+), B = (\S+) gives (\S+) and (\S+)\.$/);return !!m&&!sameSet(setValue(m[1]+' ∖ '+m[2],{}),setValue(m[2]+' ∖ '+m[1],{}))&&sameSet(setValue(m[1]+' ∖ '+m[2],{}),setValue(m[3],{}));},
  'You want to refute (A ∪ B) ∖ C = A ∪ (B ∖ C) with one element. Where should it be?':o=>{const s=Object.fromEntries(['A','B','C'].map(k=>[k,!o.includes('none')&&new RegExp('\\b'+k+'\\b').test(o)?[1]:[]]));return !sameSet(setValue('(A ∪ B) ∖ C',s),setValue('A ∪ (B ∖ C)',s));},
  'What is true of A ∪ (B ∖ A) = A ∪ B?':o=>equalSets('A ∪ (B ∖ A)','A ∪ B')&&o.startsWith('It holds for all sets.'),
  'Is there any set A at all with A ∪ U = A?':o=>o.startsWith('Yes')===subsetsOf([1,2,3]).some(a=>sameSet([...a,1,2,3],a)),
  'Could the two sides still be equal for some sets?':o=>{const l='(A ∪ B) ∩ C',r='A ∪ (B ∩ C)',all=subsetsOf([1,2]);for(const A of all)for(const B of all)for(const C of all)if(A.every(a=>C.includes(a)))assert(sameSet(setValue(l,{A,B,C}),setValue(r,{A,B,C})));return o.startsWith('Yes')&&!equalSets(l,r);},
  // Venn diagrams
  'Three overlapping circles are drawn inside U. How many regions are there?':count(subsetsOf(['A','B','C']).length),
  'An element is in or out of A, in or out of B, and in or out of C. How many combinations are there?':count(subsetsOf(['A','B','C']).length),
  'Which number is in A and C but not in B?':o=>sameSet(numbers(o),inCircles('(A ∩ C) ∖ B')),
  'Which numbers are in exactly two of the circles?':o=>sameSet(numbers(o),U.filter(n=>howMany(n)===2)),
  'Which numbers are in (A ∩ B) ∪ C?':o=>sameSet(numbers(o),inCircles('(A ∩ B) ∪ C')),
  'Which numbers are in Aᶜ ∩ Bᶜ?':o=>sameSet(numbers(o),inCircles('Aᶜ ∩ Bᶜ')),
  'Which numbers are in (A △ B) ∩ C?':o=>sameSet(numbers(o),inCircles('(A △ B) ∩ C')),
  'A region is inside B and C but outside A. Which expression describes it?':o=>sameSet(setValue(o,threeSets,threeSets.U),[3]),
  'A region is in B, outside A and outside C. Which expression gives it?':o=>sameSet(setValue(o,threeSets,threeSets.U),[2]),
  'Which expression gives exactly the shaded region?':(o,x)=>sameSet(setValue(o,threeSets,threeSets.U),x.figure.shaded),
  'Which description fits the shading?':(o,x)=>{const n=r=>[4,2,1].filter(b=>r&b).length,ok={'In exactly two of the sets':r=>n(r)===2,'In at least two of the sets':r=>n(r)>1,'In all three sets':r=>n(r)===3,'In exactly one of the sets':r=>n(r)===1}[o];return sameSet(range(0,7).filter(ok),x.figure.shaded);},
  '“This shading is A ∪ C.” What is wrong?':(o,x)=>{const v=setValue('A ∪ C',threeSets,threeSets.U).map(Number),extra=v.filter(r=>!x.figure.shaded.includes(r));assert.deepEqual(extra,[regionOf['B and C, not A']]);return {'A ∪ C also covers “B and C, not A”, which is not shaded.':extra.includes(3),'A ∪ C leaves out the centre.':!v.includes(7),'A ∪ C also covers “B only”.':v.includes(2),'Nothing is wrong.':sameSet(v,x.figure.shaded)}[o];},
  'Which set did the student really shade?':equal('(A ∖ B) ∖ C'),
  'Then does (A ∩ B) ∪ (A ∩ C) ∪ (B ∩ C) describe it?':o=>o.startsWith('No')===!sameSet(setValue('(A ∩ B) ∪ (A ∩ C) ∪ (B ∩ C)',threeSets,threeSets.U),[6,5,3]),
  '|A ∩ C| = 7 and |A ∩ B ∩ C| = 3. How many elements are in A and C but not in B?':count(range(1,7).filter(n=>n>3).length),
  '|A ∩ B| = 9 and |A ∩ B ∩ C| = 4. How many elements are in A and B but not in C?':count(range(1,9).filter(n=>n>4).length),
  'How many elements are in A only?':(o,x)=>count(regionsFrom({figure:{body:x.figure.body+'\n|B ∩ C| = 2'}})[4])(o),
  'How many elements are in exactly two of the sets?':(o,x)=>count(sum(regionsFrom(x),[6,5,3]))(o),
  'How many elements are in none of the three sets?':(o,x)=>count(regionsFrom(x)[0])(o),
  'How many elements are in (A ∪ B) ∖ C?':(o,x)=>count(sum(regionsFrom(x),setValue('(A ∪ B) ∖ C',threeSets,threeSets.U).map(Number)))(o),
  '|A| = |B| = |C| = 10. Each pair of sets shares 4 elements, and 2 elements are in all three. What is |A ∪ B ∪ C|?':count(sum(regionsFrom({figure:{body:'|A| = 10, |B| = 10, |C| = 10\n|A ∩ B| = 4, |A ∩ C| = 4, |B ∩ C| = 4\n|A ∩ B ∩ C| = 2'}}),range(1,7))),
  '|U| = 40 and |A ∪ B ∪ C| = 33. How many elements are outside the circles?':count(range(1,40).filter(n=>n>33).length),
  '|A| = 12, |B| = 9 and |A ∩ B| = 4. “So |A ∪ B| = 21.” What is wrong?':o=>new Set([...range(1,12),...range(9,17)]).size===(numbers(o).at(-1)??21),
  'An element is in all three sets. You add |A|, |B| and |C| and subtract the three pair sizes. How many times has it been counted?':count(['A','B','C'].length-['AB','AC','BC'].length),
  'Which expression gives exactly {2, 3, 4}?':o=>sameSet(setValue(o,circles,U),[2,3,4]),
  // Infinite sets
  'Which rule is a bijection from ℕ = {1, 2, 3, …} to {5, 6, 7, …}?':o=>{const seen=range(1,300).map(rule(o));return new Set(seen).size===300&&seen.every(v=>v>4)&&range(5,300).every(v=>seen.includes(v));},
  'Four guests arrive together. Which rule frees exactly four rooms?':o=>free(o)===4,
  'Guests moved from room n to 2n, and passenger n took room 2n − 1. Who is in room 21?':o=>{const n=numbers(o)[0];return o.startsWith('Passenger')?2*n-1===21:2*n===21;},
  'Everyone moves from room n to room 2n. Which rooms are empty?':o=>{const empty=range(1,300).filter(r=>!image(n=>2*n).has(r));return sameSet(empty,range(1,300).filter({'All the odd rooms':r=>r%2,'All the even rooms':r=>r%2===0,'Only room 1':r=>r===1}[o]));},
  'What are the first three values of 2n − 1 for n = 1, 2, 3?':o=>numbers(o).join()===[1,2,3].map(n=>2*n-1).join(),
  'Guests moved from room n to 2n. A student gives passenger n room 2n + 1 and says that every room is now full. What is wrong?':o=>{const used=range(1,500).flatMap(n=>[2*n,2*n+1]),empty=range(1,500).filter(r=>!used.includes(r));return {'Room 1 is empty.':empty.includes(1),'Two people share room 3.':used.filter(r=>r===3).length>1,'Passengers take rooms that guests have.':new Set(used).size<used.length,'Nothing is wrong.':!empty.length}[o];},
  'Two infinite coaches arrive together, and guests move from room n to room 3n. Which rooms should the coaches use?':o=>{const m=[...o.matchAll(/\dn(?: − \d)?/g)].map(x=>rule(x[0]));if(o.includes('both'))m.push(m[0]);if(m.length<2)return false;const used=range(1,300).flatMap(n=>[3*n,m[0](n),m[1](n)]);return new Set(used).size===used.length&&used.every(r=>r>0);},
  'ℤ is listed as 0, 1, −1, 2, −2, 3, −3, … and 0 has position 1. What is the position of 8?':count(integers(20).indexOf(8)+1),
  'In the list 0, 1, −1, 2, −2, … how often does each integer appear?':o=>{const l=integers(20);return {'Exactly once':new Set(l).size===l.length&&range(-20,20).every(n=>l.includes(n)),Twice:l.filter(n=>n===5).length===2,'Only the positive ones appear':l.every(n=>n>0)}[o];},
  'How many fractions p/q with positive p and q have p + q = 5?':o=>numbers(o)[0]===range(1,4).filter(p=>5-p>0).length,
  'Fractions are listed by p + q, and by p within each group. What comes straight after 3/1?':o=>{const l=range(2,8).flatMap(t=>range(1,t-1).map(p=>p+'/'+(t-p)));return l[l.indexOf('3/1')+1]===o;},
  // Truth tables
  'P = F and Q = F. What is P → Q?':o=>o===(holds('P → Q',{P:false,Q:false})?'T':'F'),
  'P = F and Q = T. What are P → Q, Q → P and (P → Q) ∧ (Q → P), in this order?':o=>o===['P → Q','Q → P','(P → Q) ∧ (Q → P)'].map(f=>holds(f,{P:false,Q:true})?'T':'F').join(', '),
  'On which row is P → Q false?':o=>!holds('P → Q',world(o)),
  'P → Q is false only when P = T and Q = F. When is ¬Q → ¬P false?':o=>!holds('¬Q → ¬P',world(o)),
  'P and Q are both true. What is P ∨ Q?':o=>o===(holds('P ∨ Q',{P:true,Q:true})?'T':'F'),
  'How many rows does a table with the letters P, Q and R need?':count(worlds('P Q R').length),
  'The rows are TT, TF, FT, FF for P and Q. What is the column of ¬P ∧ Q?':o=>o===column('¬P ∧ Q'),
  'A student fills in ¬(P ∧ Q) as ¬P ∧ ¬Q. The rows are in the order TT, TF, FT, FF. Which is the first wrong row?':o=>JSON.stringify(world(o))===JSON.stringify(worlds('P Q').find(w=>holds('¬(P ∧ Q)',w)!==holds('¬P ∧ ¬Q',w))),
  'Which formula does have the same column as ¬(P ∧ Q)?':o=>equivalent(o,'¬(P ∧ Q)'),
  'Which formula is equivalent to P → Q?':o=>equivalent(o,'P → Q'),
  'Which formula is equivalent to ¬Q → ¬P?':o=>equivalent(o,'¬Q → ¬P'),
  'Which formula is true on every row?':o=>tautology(o),
  'Which row is a counterexample to P ∨ Q ⊢ P?':o=>refutes('P ∨ Q ⊢ P',world(o)),
  'Is the row P = F, Q = T a counterexample to P → Q, Q ⊢ P?':o=>o.startsWith('Yes')&&refutes('P → Q, Q ⊢ P',{P:false,Q:true}),
  'Which extra premise makes P ∨ Q ⊢ P valid?':o=>valid('P ∨ Q, '+o+' ⊢ P'),
  'What is true of (P → Q) ∧ (P → ¬Q)?':o=>{const f='(P → Q) ∧ (P → ¬Q)';return {'It is equivalent to ¬P.':equivalent(f,'¬P'),'It is false on every row.':worlds(f).every(w=>!holds(f,w)),'It is equivalent to Q.':equivalent(f,'Q'),'It is a tautology.':tautology(f)}[o];},
  // Graphs
  'A graph has the degrees 3, 3, 2, 2, 2. How many edges does it have?':o=>{const e=E('AB AC AD BE BC DE');assert.deepEqual(V.map(v=>degree(v,e)).sort(),[2,2,2,3,3]);return count(e.length)(o);},
  'A graph has 7 edges and five vertices. Four of the degrees are 4, 3, 3 and 2. What is the last one?':o=>{const e=E('AB AC AD AE BC BD CE');const d=V.map(v=>degree(v,e));assert.deepEqual([...d].sort(),[2,2,3,3,4]);return count(2)(o);},
  'A connected graph has the degrees 4, 2, 2, 2, 2. What does it have?':o=>{const e=E('AB BC AC AD DE AE');assert.deepEqual(V.map(v=>degree(v,e)),[4,2,2,2,2]);return {'An Euler circuit':hasEulerCircuit(e),'An open Euler trail but no circuit':hasEulerTrail(e)&&!hasEulerCircuit(e),'No Euler trail':!hasEulerTrail(e),'Exactly two odd vertices':V.filter(v=>degree(v,e)%2).length===2}[o];},
  'Where does an Euler trail of this graph have to start and end?':(o,x)=>{const odd=V.filter(v=>degree(v,edges(x))%2);assert(hasEulerTrail(edges(x)));return o.startsWith('At ')&&o==='At '+odd.join(' and ');},
  'Which graph is not bipartite?':o=>!bipartite(V,{'A triangle':E('AB BC AC'),'A square':E('AB BC CD AD'),'A path with four edges':E('AB BC CD DE'),'A single edge':E('AB')}[o]),
  'Which other vertices are on the same side as A?':(o,x)=>{const side={A:0};for(let i=0;i<5;i++)for(const [a,b] of edges(x)){if(a in side)side[b]??=1-side[a];if(b in side)side[a]??=1-side[b];}return sameSet(o.match(/\b[B-E]\b/g)??[],V.slice(1).filter(v=>side[v]===0));},
  'Which change to the path A – B – C – D gives a graph that is not bipartite?':o=>{const e=o.match(/edge (\w\w)/)?.[1];return !bipartite(V,[...E('AB BC CD'),...(e?E(e):o.includes('new vertex')?E('DE'):[])]);},
  'A graph contains a cycle of length 4. Is it bipartite?':o=>o.startsWith('Not')===!bipartite(V,E('AB BC CD AD AC')),
  'Which of these edges is a bridge?':(o,x)=>{const e=edges(x);return isBridge(V,e,e.find(p=>p.join('')===o));},
  'You delete one edge of a tree with 12 vertices. What is left?':o=>{const v=range(1,12).map(String),e=range(2,12).map(n=>[String(n>>1),String(n)]);return e.every(x=>{const left=without(e,x);return numbers(o)[0]===left.length&&numbers(o)[1]===components(v,left);});},
  'A tree has 6 vertices. How many edges does it have?':o=>{const v=[...V,'F'],e=E('AB AC BD BE CF');assert(isTree(v,e));return count(e.length)(o);},
  '“This graph has 8 vertices and 7 edges, so it is a tree.” What is wrong?':o=>{const v=[...'ABCDEFGH'],e=E('AB BC AC DE EF FG GH');assert.equal(e.length,7);assert(!connected(v,e)&&!isTree(v,e));return o.startsWith('It may be disconnected');},
  'Which vertices form the strongly connected component of A?':(o,x)=>sameSet(o.match(/\b[A-E]\b/g),strong('A',V,edges(x))),
  'How many strongly connected components does this graph have?':(o,x)=>count(new Set(V.map(v=>strong(v,V,edges(x)).join())).size)(o),
  'Which extra arrow makes this graph strongly connected?':(o,x)=>strong('A',V,[...edges(x),o.split(' → ')]).length===5,
  'What would E → B give instead?':o=>{const e=E('AB BC CD DE EB');return numbers(o).length===0&&o.startsWith('Two')===(new Set(V.map(v=>strong(v,V,e).join())).size===2);},
  'A tree has exactly two vertices of odd degree. What else does it have?':o=>{const e=E('AB BC CD DE');assert(isTree(V,e));return {'An open Euler trail':hasEulerTrail(e)&&!hasEulerCircuit(e),'An Euler circuit':hasEulerCircuit(e),'An odd cycle':!bipartite(V,e),'An edge that is not a bridge':e.some(x=>!isBridge(V,e,x))}[o];},
};
const everyQuestion=courses.flatMap(c=>[...c.skills.flatMap(s=>[s.place,...s.asks].flatMap(x=>[x,...(x.challenge?[x.challenge]:[])]).concat(Object.values(s.probes))),...c.finals]);
const options=x=>[x.right,...x.wrong.map(w=>Array.isArray(w)?w[0]:w)];

test('the calculated Learn answers agree with the key, and every other option is wrong',()=>{
  const used=new Set();
  let done=0;
  for(const x of everyQuestion){
    const f=calc[x.q];
    if(!f)continue;
    used.add(x.q);done++;
    for(const o of options(x))assert.equal(!!f(o,x),o===x.right,x.q+' → '+o);
  }
  assert.deepEqual(Object.keys(calc).filter(q=>!used.has(q)),[],'a calculation has no question');
  // The rest ask for a reason or a definition. They were checked by hand against the slides and notes.
  assert.deepEqual([everyQuestion.length,done],[219,112]);
});
