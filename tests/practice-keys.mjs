// Works out the answers of the Workspace exercises, the Generator and the written paper
// questions from the displayed data. Prose steps that cannot be computed are listed in byHand.
import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from '../lessons.js';
import {generate,subjects,levels} from '../generator.js';
import {questions,variationAnswers} from '../paper-questions.js';
import {reach,degree,without,isBridge,range,properties,subsetsOf,functionsFrom,setValue,sameSet} from './helpers/maths.mjs';

const U=range(1,8);
const pairs=xs=>xs.map(p=>[...p]);
const rel=xs=>(x,y)=>xs.some(p=>String(p[0])===String(x)&&String(p[1])===String(y));
const ticked=q=>q.correct.map(i=>q.choices[i]);
const kind=(values,targets)=>{const i=new Set(values).size===values.length,s=range(1,targets).every(t=>values.includes(t));return i&&s?'Bijective':i?'Injective only':s?'Surjective only':'Neither';};
const venn={A:[1,2,3,4],B:[3,4,5,6]};
const bridges=(V,E)=>E.filter(e=>isBridge(V,E,e)).map(e=>e.join(''));
const V5=[...'ABCDE'];

const lessons={
  'Find the intersection':()=>setValue('A ∩ B',venn,U),'Take the difference':()=>setValue('B ∖ A',venn,U),'Read a complement':()=>setValue('(A ∪ B)ᶜ',venn,U),
  'Read nested braces':q=>{assert.equal(q.figure.body,'S = {∅, {2}, 5}');const S=['∅','{2}','5'];return ['∅ ∈ S','{2} ⊆ S','{2} ∈ S','{5} ⊆ S'].filter(t=>{const [a,op]=[t.split(' ')[0],t.split(' ')[1]];return op==='∈'?S.includes(a):S.includes(a.slice(1,-1));});},
  'Count the subsets':()=>[subsetsOf([...'pqrst']).filter(s=>s.includes('p')).length],
  // Test each proposed step against every combination of memberships.
  'Choose the next proof step':()=>{const forms={'(x ∈ A and x ∈ B) or (x ∈ A and x ∈ C)':(a,b,c)=>(a&&b)||(a&&c),'(x ∈ A or x ∈ B) and x ∈ C':(a,b,c)=>(a||b)&&c,'x ∈ A and x ∈ B and x ∈ C':(a,b,c)=>a&&b&&c};
    return Object.keys(forms).filter(k=>range(0,7).every(n=>{const [a,b,c]=[n&1,n&2,n&4].map(Boolean);return forms[k](a,b,c)===(a&&(b||c));}));},
  'Count the students outside':()=>{const code=range(1,17),draw=range(12,25);assert.equal(draw.length,14);assert.equal(code.filter(x=>draw.includes(x)).length,6);return [range(1,30).filter(x=>!code.includes(x)&&!draw.includes(x)).length];},
  'Count possible relations':()=>[subsetsOf(['p','q'].flatMap(a=>[0,1].map(b=>[a,b]))).length],
  'Classify a relation':q=>Object.entries(properties([1,2,3],rel(q.figure.pairs))).filter(e=>e[1]).map(e=>e[0][0].toUpperCase()+e[0].slice(1)),
  'Find the missing shortcut':q=>{const R=rel(q.figure.pairs);return [1,2,3].flatMap(a=>[1,2,3].flatMap(b=>[1,2,3].filter(c=>R(a,b)&&R(b,c)&&!R(a,c)).map(c=>`(${a}, ${c})`)));},
  'Test antisymmetry':q=>q.figure.pairs.filter(([a,b])=>a!==b&&q.figure.pairs.includes(b+a)).map(([a,b])=>`(${a}, ${b})`),
  'Find an equivalence class':()=>range(1,6).filter(x=>x%2===2%2),
  'Find incomparable elements':q=>q.choices.filter(t=>{const [a,b]=t.split(' and ').map(Number);return a%b&&b%a;}),
  'Classify the mapping':q=>[kind(q.figure.values,q.figure.targets)],'Find the image':q=>new Set(q.figure.values),
  // On the positive integers: distinct outputs, and 1 is never reached.
  'Change the domain':()=>{const out=range(1,500).map(n=>n+2);assert.equal(new Set(out).size,500);return [out.includes(1)?'Bijective':'Injective only'];},
  'Compose two functions':()=>{const f=x=>x+2,g=x=>x*x;return [g(f(3))];},
  'Read the inverse':q=>['a','b','c'].filter((_,i)=>q.figure.values[i]===2),
  'Count the degree':q=>[degree('C',pairs(q.figure.edges))],'Identify the bridges':q=>bridges(V5,pairs(q.figure.edges)),
  'Split a tree':()=>{const E=range(1,10).map(i=>[i-1,i]),cut=without(E,E[3]),part=reach(0,cut);assert.equal(part.size,4);return [cut.filter(e=>!part.has(e[0])).length];},
  'Follow directed paths':q=>reach('B',pairs(q.figure.edges),true),
  'Read the arrowheads':q=>[`(${q.figure.edges.filter(e=>e[1]==='C').length}, ${q.figure.edges.filter(e=>e[0]==='C').length})`],
};
test('all 23 Workspace exercises key the answer worked out from their data',()=>{
  const all=topics.flatMap(t=>t.questions);
  assert.equal(all.length,23);
  for(const q of all)assert(sameSet(ticked(q),lessons[q.title](q)),q.title+': '+ticked(q));
});

const V=V5;
function generated(q){
  const f=q.figure,p=q.prompt;let m;
  if(q.subject==='Sets'){
    if(p==='How many students chose exactly one activity?'){
      const [total,a,b]=f.body.match(/\d+/g).map(Number),none=+f.body.match(/(\d+) chose neither/)[1];
      // Try every overlap and keep the one that fits the class size.
      const fits=range(0,Math.min(a,b)).filter(x=>(a-x)+(b-x)+x+none===total);assert.equal(fits.length,1);return a-fits[0]+b-fits[0];
    }
    const e=p.match(/^Select every member of (.+), or choose ∅ if it is empty\.$/)[1];
    const env=f.sets??Object.fromEntries([...f.body.matchAll(/([ABC]) = \{([^}]*)\}/g)].map(x=>[x[1],x[2].split(', ')]));
    const v=setValue(e,env,U);return v.length?v:['∅'];
  }
  if(q.subject==='Relations'){
    const R=f.pairs,P=properties([1,2,3],rel(R));
    if(m=p.match(/^Which y satisfy (\d) R y\?/)){const v=['1','2','3'].filter(y=>R.includes(m[1]+y));return v.length?v:['∅'];}
    if(m=p.match(/^Which x satisfy x R (\d)\?/)){const v=['1','2','3'].filter(x=>R.includes(x+m[1]));return v.length?v:['∅'];}
    const missing=['1','2','3'].flatMap(a=>['1','2','3'].map(b=>a+b)).filter(x=>!R.includes(x));
    // The smallest set of extra pairs that gives the property, found by trying every set.
    const least=name=>Math.min(...subsetsOf(missing).filter(s=>properties([1,2,3],rel([...R,...s]))[name]).map(s=>s.length));
    if(m=p.match(/minimum to make R (reflexive|symmetric)\?$/)){assert.equal(least(m[1])===0,P[m[1]]);return least(m[1]);}
    if(p.startsWith('How many new pairs are needed for the smallest transitive'))return least('transitive');
    if(p.startsWith('How many distinct pairs are endpoints'))return missing.filter(([a,c])=>[...'123'].some(b=>R.includes(a+b)&&R.includes(b+c))).length;
  }
  if(q.subject==='Functions'){
    const rule=(f.body??f.rules.f).match(/f\(x\) = (\d+)x \+ (\d+)/).slice(1).map(Number),F=x=>rule[0]*x+rule[1],G=x=>x*x;
    if(f.rules)assert.equal(f.rules.g,'g(x) = x²');
    if(m=p.match(/^Calculate f\((-?\d+)( \+ 1)?\)\.$/))return F(+m[1]+(m[2]?1:0));
    if(m=p.match(/^Calculate \(f ∘ g\)\((-?\d+)\)\.$/))return F(G(+m[1]));
    if(m=p.match(/^Calculate \(g ∘ f\)\((-?\d+)\)\.$/))return G(F(+m[1]));
    if(m=p.match(/^Find the unique integer input n for which f\(n\) = (-?\d+)\.$/)){const v=range(-200,200).filter(n=>F(n)===+m[1]);assert.equal(v.length,1);return v[0];}
    if(m=p.match(/^How many integers n satisfy \(f ∘ g\)\(n\) = (\d+)\?$/))return range(-200,200).filter(n=>F(G(n))===+m[1]).length;
  }
  if(q.subject==='Graphs'){
    const E=pairs(f.edges);
    if(m=p.match(/^Find the (in-)?degree of (\w)\.$/)){assert.equal(!!m[1],f.directed);return m[1]?E.filter(e=>e[1]===m[2]).length:degree(m[2],E);}
    if(m=p.match(/^Which vertices are reachable from (\w)\?/)){assert(f.directed);return reach(m[1],E,true);}
    if(m=p.match(/^Which vertices can reach (\w)\?/)){assert(f.directed);return V.filter(v=>reach(v,E,true).has(m[1]));}
    if(m=p.match(/^Remove edge (\w\w)\. Which vertices are then in the same component as (\w)\?$/))return reach(m[2],E.filter(e=>e.join('')!==m[1]));
    if(p==='How many edges are bridges?')return bridges(V,E).length;
  }
  throw Error('No independent check for: '+p);
}
test('generated questions key the answer worked out from the displayed figure',()=>{
  const tasks=new Set();let n=0;
  for(const subject of subjects)for(const level of levels)for(let s=0;s<12;s++)for(const q of generate({subject,level,count:50,seed:'audit-'+s})){
    const expected=generated(q);n++;
    tasks.add(subject+level+q.title);
    if(q.type==='number')assert.equal(q.answer,String(expected),q.prompt+JSON.stringify(q.figure));
    else assert(sameSet(q.answers,expected),q.prompt+JSON.stringify(q.figure));
  }
  assert.equal(n,7200);
  assert(tasks.size>=20,'only '+tasks.size+' kinds of question were reached');
});

// Written questions: every number, set and property quoted in the mark scheme is recomputed,
// then looked for in the marking step or in the answer to the "try again" version.
const X4=[1,2,3,4],R4=['11','22','33','44','12','23','32'];
const divides=(a,b)=>b%a===0;
const covers=(D,le)=>D.flatMap(a=>D.filter(b=>a!==b&&le(a,b)&&!D.some(c=>c!==a&&c!==b&&le(a,c)&&le(c,b))).map(b=>a+'<'+b));
const lub=(D,a,b)=>{const up=D.filter(d=>divides(a,d)&&divides(b,d));return up.filter(u=>up.every(v=>divides(u,v)));};
const compose=(R,S)=>[...new Set(R.flatMap(([a,b])=>S.filter(s=>s[0]===b).map(s=>`(${a},${s[1]})`)))].sort();
const word=p=>Object.entries(p).filter(e=>e[1]).map(e=>e[0]);
const six=[...'ABCDEF'],E6=pairs(['AB','AC','BC','CD','DE','DF','EF']);
const classes=(X,m)=>range(0,m-1).map(r=>X.filter(x=>x%m===r));
const show=xs=>'{'+xs.join(', ')+'}';
const written={
  'sets-venn':()=>{const [t,a,b,both]=[34,19,16,7];return {marks:[[1,both],[2,a-both+' in French'],[2,b-both+' in Spanish'],[3,t-(a+b-both)+' outside'],[4,a+b-2*both+' for exactly one']],
    again:['Both 9',`French only ${22-9}`,`Spanish only ${17-9}`,`neither ${36-(22+17-9)}`]};},
  'sets-subsets':()=>({marks:[[4,'|P(S)| = 2³ = '+subsetsOf([1,2,3]).length]],again:['{4} ∈ S is false','{4} ⊆ S is true','{∅, 9} ⊆ S is false','eight']}),
  'sets-counter':()=>{const P=xs=>subsetsOf(xs).map(show).map(s=>s==='{}'?'∅':s);const both=P([2,5]),either=[...new Set([...P([2]),...P([5])])];
    for(const A of subsetsOf([1,2,3]))for(const B of subsetsOf([1,2,3]))assert(sameSet(P(A.filter(x=>B.includes(x))),P(A).filter(s=>P(B).includes(s))));
    return {marks:[[2,show(both)],[3,show(either)],[4,both.find(s=>!either.includes(s))]],again:['The equality holds']};},
  'relations-properties':()=>{assert.deepEqual(word(properties(X4,rel(R4))),['reflexive']);assert.deepEqual(word(properties(X4,rel([...R4,'13']))),['reflexive','transitive']);
    return {marks:[[1,'Reflexive.'],[2,'Not symmetric.'],[3,'Not antisymmetric.'],[4,'Not transitive.']],again:['Transitivity now holds']};},
  'relations-classes':()=>{const c=classes(range(0,7),3),d=classes(range(0,7),4),count=k=>k.reduce((n,x)=>n+x.length**2,0);return {marks:[...c.map(x=>[3,show(x)]),[4,'= '+count(c)+' ordered pairs']],again:[...d.map(show),count(d)+' altogether']};},
  'relations-hasse':()=>{const D=[1,2,3,4,6,12],D2=[...D,8,24];assert.deepEqual(covers(D,divides).sort(),['1<2','1<3','2<4','2<6','3<6','4<12','6<12'].sort());
    assert.deepEqual(covers(D2,divides).filter(c=>!covers(D,divides).includes(c)).sort(),['12<24','4<8','8<24']);assert(covers(D,divides).every(c=>covers(D2,divides).includes(c)));assert(!divides(2,3)&&!divides(3,2));
    return {marks:[[4,lub(D,3,4)+' is the only common upper bound']],again:['Add 4 → 8, 8 → 24 and 12 → 24','The only common upper bound of 6 and 8 is '+lub(D2,6,8)]};},
  'relations-composition':()=>{const R=pairs(['a1','a3','b2','c1']),S=pairs(['1p','1q','2q','3p']);return {marks:[[4,show(compose(R,S))]],again:[show(compose(R,pairs(['1p','2q','3p','2p'])))]};},
  'functions-classification':()=>{const Z=range(-300,300),f=n=>2*n+1,g=n=>3*n-1;for(const h of [f,g]){assert.equal(new Set(Z.map(h)).size,Z.length);assert(!Z.map(h).includes(0));}
    assert(range(-99,99).filter(y=>y%2).every(y=>f((y-1)/2)===y&&Number.isInteger((y-1)/2)));assert(sameSet(range(-99,99).filter(y=>Z.map(g).includes(y)),range(-99,99).filter(y=>((y%3)+3)%3===2)));
    return {marks:[[1,'injectivity'],[2,'not surjective'],[3,'odd integers'],[4,'(y − 1)/2']],again:['congruent to 2 modulo 3']};},
  'functions-inverse':()=>{for(const x of range(-50,50)){assert(Math.abs((3*x-5+5)/3-x)<1e-9);assert(Math.abs(3*((x+5)/3)-5-x)<1e-9);assert.equal((2-(2-4*x))/4,x);assert.equal(2-4*((2-x)/4),x);}
    return {marks:[[2,'(y + 5)/3']],again:['(2 − y)/4']};},
  'functions-composition':()=>{const f=x=>x*x,g=x=>x-3,h=x=>x+2;assert.equal(f(g(2)),1);assert.equal(f(g(4)),1);assert.equal(f(h(-3)),1);assert.equal(f(h(-1)),1);
    return {marks:[[1,'= '+g(f(4))+'.'],[2,'= '+f(g(4))+'.'],[3,'2 and 4']],again:['= '+h(f(3))+' and','= '+f(h(3))+'.','−3 and −1 both give 1']};},
  // Checked for every pair of functions between sets of up to three elements.
  'functions-proof':()=>{const onto=(f,B)=>B.every(b=>[...f.values()].includes(b)),into=f=>new Set(f.values()).size===f.size;
    for(const [a,b,c] of [[3,2,2],[3,3,2],[2,2,2],[2,3,3],[2,2,3],[3,3,3]]){const [A,B,C]=[a,b,c].map(n=>range(1,n));for(const f of functionsFrom(A,B))for(const g of functionsFrom(B,C)){const gf=new Map(A.map(x=>[x,g.get(f.get(x))]));
      if(onto(f,B)&&onto(g,C))assert(onto(gf,C));if(into(f)&&into(g))assert(into(gf));}}
    return {marks:[[4,'preimage']],again:['a = b']};},
  'graphs-bridges':()=>{assert.deepEqual(bridges(six,E6),['CD']);assert.deepEqual(bridges(six,[...E6,['B','E']]),[]);const cut=E6.filter(e=>e.join('')!=='CD');
    return {marks:[[2,six.map(v=>degree(v,E6)).join(', ')],[3,show([...reach('A',cut)].sort())],[3,show([...reach('D',cut)].sort())]],again:['no bridges']};},
  'graphs-tree':()=>{const edges=n=>n-1;return {marks:[[1,edges(14)+' edges'],[2,'= '+2*edges(14)],[4,'= '+edges(5)+' and'],[4,'= '+edges(9)+' edges']],again:[[3,4,7].map(edges).join(', ').replace(/, (\d)$/,' and $1')+' edges','add to '+[3,4,7].map(edges).reduce((a,b)=>a+b)]};},
  'graphs-directed':()=>{const E=pairs(['AB','BC','CA','CD','ED']),F=pairs(['AB','BC','CA','CD','DE']);const cyclic=es=>es.some(([a,b])=>reach(b,es,true).has(a));assert(cyclic(E));assert(!cyclic(E.filter(e=>e.join('')!=='CA')));
    assert.equal(reach('B',F,true).size,5);assert.equal(F.filter(e=>e[1]==='D').length,1);assert.equal(F.filter(e=>e[0]==='D').length,1);
    return {marks:[[2,'in-degree '+E.filter(e=>e[1]==='C').length],[2,'out-degree '+E.filter(e=>e[0]==='C').length],[3,show([...reach('B',E,true)].sort())]],again:['B reaches every vertex','in-degree 1 and out-degree 1']};},
  'graphs-degree':()=>{const E=pairs(['AB','AC','AD','AE','BF','CF','BC','DE']),H=pairs(['AB','BC','CD','DE','EF','FA','AD']),sum=[4,3,3,2,2,1].reduce((a,b)=>a+b);assert(sum%2);assert.deepEqual(six.map(v=>degree(v,E)),[4,3,3,2,2,2]);assert.deepEqual(six.map(v=>degree(v,H)),[3,2,2,3,2,2]);
    return {marks:[[1,'sum is '+sum],[2,'sum is '+(sum+1)],[2,(sum+1)/2+' edges']],again:['A and D have degree 3']};},
};
const byHand=['sets-proof'];
test('all 16 written questions quote the results worked out from their data',()=>{
  assert.deepEqual([...Object.keys(written),...byHand].sort(),questions.map(q=>q.id).sort());
  for(const q of questions){
    if(byHand.includes(q.id))continue;
    const {marks,again}=written[q.id]();
    for(const [step,text] of marks)assert(q.marks[step-1].includes(text),`${q.id} step ${step} should contain "${text}": ${q.marks[step-1]}`);
    for(const text of again)assert(variationAnswers[q.id].includes(text),`${q.id} follow-up should contain "${text}"`);
  }
  // The proof question is prose, but both identities it proves can be tested on every choice of sets.
  const sets=subsetsOf([1,2,3]),v=(e,A,B,C)=>setValue(e,{A,B,C});
  for(const A of sets)for(const B of sets)for(const C of sets){
    assert(sameSet(v('A ∖ (B ∪ C)',A,B,C),v('(A ∖ B) ∩ (A ∖ C)',A,B,C)));
    assert(sameSet(v('(A ∩ B) ∖ C',A,B,C),v('(A ∖ C) ∩ (B ∖ C)',A,B,C)));
  }
});
