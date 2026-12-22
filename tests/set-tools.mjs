// Checks the Workspace tools and the identity test of the Set calculator against separate calculations.
import test from 'node:test';
import assert from 'node:assert/strict';
import {laws,lawForms,derivations,identities,compareExpressions,rename} from '../set-laws.js';
import {readFormula,tableRows,firstWrong} from '../truth-table.js';
import {numberedRegions} from '../diagrams.js';
import {inverse,compose,classesOf,fromPartition,sideOf,eulerKind,strongComponents} from '../structure-facts.js';
import {generate,subjects,levels,mixes} from '../generator.js';
import {holds,worlds,equalSets,lawsBetween,setValue,sameSet,range,graphs,subsetsOf,properties,bipartite,hasEulerTrail,hasEulerCircuit,strong,connected} from './helpers/maths.mjs';

test('exactly one law justifies each step of every derivation',()=>{
  assert.equal(derivations.length,12);
  for(const d of derivations)for(let i=1;i<d.lines.length;i++){
    const before=i===1?d.lines[0]:d.lines[i-1][0],[after,law]=d.lines[i];
    assert.deepEqual(lawsBetween(before,after),[law],before+' = '+after);
    assert(equalSets(before,after));assert(laws.includes(law));
  }
  for(const [law,left,right] of lawForms)assert.deepEqual(lawsBetween(left,right),[law],left);
});
test('each listed identity is true and its tempting version is false, also after renaming',()=>{
  for(const [good,bad] of identities)for(const names of [{},{A:'B',B:'C',C:'A'},{A:'C',C:'A'}]){
    assert(equalSets(...rename(good,names).split(' = ')),good);assert(!equalSets(...rename(bad,names).split(' = ')),bad);
  }
  assert.equal(rename('By De Morgan, A ∪ B',{A:'C',B:'A',C:'B'}),'By De Morgan, C ∪ A');
});
test('the identity test gives a counterexample that really separates the two sides',()=>{
  const forms=['A','B ∪ C','(A ∪ B) ∩ C','A ∖ (B ∪ C)','(A ∖ B) ∩ (A ∖ C)','A △ B','(A ∖ B) ∪ (B ∖ A)','(A ∩ B)ᶜ','Aᶜ ∪ Bᶜ','∅','U','A ∩ Aᶜ','(Aᶜ)ᶜ'];
  for(const a of forms)for(const b of forms){
    const result=compareExpressions(a,b);
    assert.equal(result.equal,equalSets(a,b),a+' = '+b);
    if(result.equal)continue;
    const env=Object.fromEntries(Object.entries(result.sets).map(([k,s])=>[k,setValue(s,{})])),v=e=>setValue(e,env,env.U);
    assert(!sameSet(v(a),v(b)),a+' = '+b);assert(sameSet(v(a),setValue(result.left,{}))&&sameSet(v(b),setValue(result.right,{})));
  }
  assert.throws(()=>compareExpressions('A ∪ {1}','A'));assert.throws(()=>compareExpressions('A ∪','A'));
});
test('each number in the three-circle figure sits in the region the text says',()=>{
  const sets={A:[1,2,3,5],B:[1,2,4,6],C:[1,3,4,7]};
  numberedRegions.forEach((n,i)=>assert.deepEqual([!!(n&4),!!(n&2),!!(n&1)],['A','B','C'].map(k=>sets[k].includes(i+1))));
});
test('the truth-table builder agrees with a separate evaluator and finds the first wrong cell',()=>{
  for(const text of ['P','¬P ∨ Q','(P → Q) ∧ (Q → R)','P ↔ ¬P','¬(P ∧ ¬Q) → R','((P → Q) → P) → P','(P ∨ Q) ∧ (R ∨ S)']){
    const f=readFormula(text),rows=tableRows(f.letters);
    assert.deepEqual(rows,worlds(text));
    for(const c of f.columns)for(const r of rows)assert.equal(c.value(r),holds(c.text,r),c.text);
  }
  const f=readFormula('P -> ~Q'),right=f.columns.map(c=>worlds('P Q').map(w=>holds(c.text,w)?'T':'F'));
  assert.equal(firstWrong(f,right),null);
  right.forEach((column,c)=>column.forEach((cell,r)=>{
    const cells=right.map(x=>[...x]);cells[c][r]=cell==='T'?'F':'T';
    const {column:x,row:y}=firstWrong(f,cells);assert.deepEqual([x,y],[c,r]);
  }));
  assert.equal(firstWrong(f,[]).blank,true);
  for(const bad of ['P ∧ Q ∨ R','P →','(P','P Q','A1','P ∧ Q ∧ R ∧ S ∧ T','P'.repeat(81)])assert.throws(()=>readFormula(bad),undefined,bad);
});
test('relation and graph facts agree with separate calculations',()=>{
  const X=['1','2','3'],cells=X.flatMap(a=>X.map(b=>a+b));
  for(const R of subsetsOf(cells)){
    const p=properties(X,(x,y)=>R.includes(x+y));
    assert.deepEqual(inverse(R).sort(),R.map(([a,b])=>b+a).sort());
    if(p.reflexive&&p.symmetric&&p.transitive)assert(sameSet(fromPartition(classesOf(X,R)),R));
  }
  for(const R of subsetsOf(cells.slice(0,6)))for(const S of subsetsOf(cells.slice(3)))
    assert(sameSet(compose(R,S),R.flatMap(p=>S.filter(s=>s[0]===p[1]).map(s=>p[0]+s[1]))));
  const V=[...'ABCDE'];
  for(const g of graphs(5)){
    const E=g.map(([a,b])=>V[a]+V[b]),P=E.map(e=>[...e]);
    if(connected(V,P)){
      assert.equal(eulerKind(V,E),hasEulerCircuit(P)?'An Euler circuit':hasEulerTrail(P)?'An open Euler trail':'Neither');
      assert.equal(sideOf('A',V,E)!==null,bipartite(V,P));
    }
    assert.equal(strongComponents(V,E).length,new Set(V.map(v=>strong(v,V,P).join())).size);
  }
});
test('every generator subject and level supplies a full set, and older mixed sets still use the first four subjects',()=>{
  for(const subject of [...subjects,...Object.keys(mixes)])for(const level of levels){
    const items=generate({subject,level,count:100,seed:'full'});
    assert.equal(new Set(items.map(q=>JSON.stringify([q.prompt,q.figure]))).size,100,subject+' '+level);
  }
  assert.deepEqual(mixes['Mixed revision'],[0,1,2,3]);
  assert.equal(new Set(generate({subject:'Mixed revision, all topics',level:'Moderate',count:20,seed:'a'}).map(q=>q.subject)).size,10);
});
