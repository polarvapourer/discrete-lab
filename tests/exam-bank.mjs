// Works out the truth of every January exam option without reading its key.
// A new or reworded option fails until its answer is worked out here.
import test from 'node:test';
import assert from 'node:assert/strict';
import {examBank} from '../exam-questions.js';
import {holds,worlds,tautology,satisfiable,equivalent,valid,refutes,readWorld,refutedWithoutClassical,
  components,connected,degree,without,isBridge,hasCycle,isTree,bipartite,reach,range,graphs,properties,
  subsetsOf,functionsFrom,hasEulerTrail,hasEulerCircuit,hasHamiltonianCycle,setValue,sameSet,threeSets,equalSets,lawsBetween,strong} from './helpers/maths.mjs';

const same=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
const Z=range(-60,60),N=range(1,60);
const has=(xs,x)=>xs.includes(x);
const all=(xs,p)=>[...xs].every(p),some=(xs,p)=>[...xs].some(p);
const injective=(D,f)=>new Set(D.map(f)).size===D.length;
const list=(...pairs)=>Object.fromEntries(pairs);
// Tests one property of the option text for a whole question.
const each=check=>q=>Object.fromEntries(q.options.map(o=>[o.text,check(o.text)]));
const equalTo=target=>each(t=>equivalent(t,target));
const pairsIn=t=>[...t.matchAll(/\((\d), (\d)\)/g)].map(m=>m[1]+m[2]);
const join=(R,S)=>[...new Set(R.flatMap(p=>S.filter(s=>s[0]===p[1]).map(s=>p[0]+s[1])))];
const small=n=>[...graphs(n)];
const vertices=n=>range(0,n-1);
const cycle=n=>vertices(n).map(i=>[i,(i+1)%n]);
const path=n=>range(1,n-1).map(i=>[i-1,i]);
const star=n=>range(1,n-1).map(i=>[0,i]);
const complete=n=>[...graphs(n,n*(n-1)/2)][0];

const A9=[1,2,3,4],B9=[3,4,5,6];
const U=range(1,8),A10=[2,4,6,8],not=(xs,u=U)=>u.filter(x=>!has(xs,x));
const evens=range(-8,8).filter(x=>x%2===0);
const wide=range(-20,20);
const R13=properties([1,2,3],(x,y)=>['11','22','33','12','21'].includes(''+x+y));
const R43=pairs=>properties([1,2,3],(x,y)=>pairs.includes(''+x+y));
const congruent=m=>(a,b)=>(a-b)%m===0;
const partial=r=>r.reflexive&&r.antisymmetric&&r.transitive;
const f16=x=>3*x-6,f17=x=>x+4,g17=x=>2*x;
const V20=['A','B','C','D','E'],E20=['AB','BC','CD','DE','AC'].map(e=>[...e]),edge20=e=>E20.find(x=>x.join('')===e);
const E19=[['A','B'],['B','C'],['C','A']];
const trees6=[...graphs(6,5)].filter(g=>isTree(vertices(6),g));
const leaves=(n,g)=>vertices(n).filter(v=>degree(v,g)===1).length;
const six=[...graphs(6,8)];
const cubic=[...graphs(4)].filter(g=>all(vertices(4),v=>degree(v,g)===3));
const twoOdd=[3,4,5].flatMap(n=>small(n).filter(g=>connected(vertices(n),g)&&vertices(n).filter(v=>degree(v,g)%2).length===2).map(g=>[n,g]));
const bridgeless=[3,4,5].flatMap(n=>small(n).filter(g=>connected(vertices(n),g)&&!g.some(e=>isBridge(vertices(n),g,e))).map(g=>[n,g]));
const dropVertex=(n,g,v)=>components(vertices(n).filter(x=>x!==v),g.filter(e=>!e.includes(v)));
const pairsAB=subsetsOf([1,2,3]).flatMap(B=>subsetsOf(B).map(A=>[A,B]));
const minus=(a,b)=>a.filter(x=>!has(b,x)),union=(a,b)=>[...new Set([...a,...b])],meet=(a,b)=>a.filter(x=>has(b,x));
const sized=subsetsOf(range(1,7)).filter(A=>A.length===5).map(A=>[A,[...A.slice(0,2),8,9,10,11,12]]);
const nand=(a,b)=>!(a&&b);
const rowsPQ=worlds('P∧Q');
const L6='P ∨ Q, P → R ⊢ R ∧ P';

const computed={
  'exam-q01':()=>{const t=w=>holds('P→Q',w);return list(
    ['P = T, Q = F makes P → Q false.',!t({P:true,Q:false})],['P = F, Q = T makes P → Q true.',t({P:false,Q:true})],
    ['P → Q is false on exactly one of the four rows.',rowsPQ.filter(w=>!t(w)).length===1],
    ['P = F, Q = F makes P → Q false.',!t({P:false,Q:false})],['P → Q is false whenever Q is false.',rowsPQ.every(w=>w.Q||!t(w))]);},
  'exam-q02':()=>{const t=w=>holds('P↔Q',w);return list(
    ['It is true when P and Q are both false.',t({P:false,Q:false})],['It is true on exactly two of the four rows.',rowsPQ.filter(t).length===2],
    ['It is true when P is false and Q is true.',t({P:false,Q:true})],['It is true only when P and Q are both true.',rowsPQ.every(w=>!t(w)||(w.P&&w.Q))]);},
  // Each statement is compared with the negation in every "world" that says which of three integers have the property.
  'exam-q03':()=>{const agree=s=>subsetsOf([1,2,3]).every(ok=>s(ok)===!(ok.length===3));return list(
    ['Some integer n satisfies n² < 0.',agree(ok=>ok.length<3)],['It is not the case that every integer n satisfies n² ≥ 0.',agree(ok=>!(ok.length===3))],
    ['At least one integer has a negative square.',agree(ok=>3-ok.length>=1)],['Every integer n satisfies n² < 0.',agree(ok=>ok.length===0)],
    ['No integer n satisfies n² ≥ 0.',agree(ok=>ok.length===0)]);},
  'exam-q04':equalTo('¬(P∧Q)'),
  'exam-q05':()=>{const premises=['P→Q','Q→R','P'],good=worlds(...premises).filter(w=>premises.every(p=>holds(p,w)));return list(
    ['The conclusion R follows from the premises.',valid('P→Q, Q→R, P ⊢ R')],['Using → elim twice derives R.',valid('P→Q, P ⊢ Q')&&valid('Q→R, Q ⊢ R')],
    ['Every row that makes all three premises true also makes Q true.',good.every(w=>w.Q)],['The premises contradict each other.',good.length===0],
    ['P = T, Q = F, R = F is a counterexample.',refutes('P→Q, Q→R, P ⊢ R',{P:true,Q:false,R:false})]);},
  'exam-q08':each(t=>{const n=+t.slice(4),v=n*n+n+41;return range(2,Math.floor(Math.sqrt(v))).some(d=>v%d===0);}),
  'exam-q09':()=>{const m=meet(A9,B9);return list(['A ∩ B = {3, 4}',same(m,[3,4])],['3 ∈ A ∩ B',has(m,3)],['|A ∩ B| = 2',m.length===2],['A ∩ B = {1, 2, 5, 6}',same(m,[1,2,5,6])],['5 ∈ A ∩ B',has(m,5)]);},
  'exam-q10':()=>{const c=not(A10);return list(['Aᶜ = {1, 3, 5, 7}',same(c,[1,3,5,7])],['A ∪ Aᶜ = U',same(union(A10,c),U)],['(Aᶜ)ᶜ = A',same(not(c),A10)],
    ['A ∩ Aᶜ = {8}',same(meet(A10,c),[8])],['Aᶜ stays the same if U becomes {1, 2, …, 10}.',same(c,not(A10,range(1,10)))]);},
  'exam-q11':()=>{const H=range(1,20),G=range(13,28),either=union(H,G).length;assert.equal(G.length,16);assert.equal(meet(H,G).length,8);return list(
    ['Exactly 8 students study neither subject.',36-either===8],['Exactly 28 students study at least one of the two subjects.',either===28],
    ['Exactly 12 students study History but not Geography.',minus(H,G).length===12],['Exactly 4 students study neither subject.',36-either===4],
    ['Exactly 36 students study at least one of the two subjects.',either===36]);},
  'exam-q12':()=>list(['{x ∈ ℤ : x = 2k for some k ∈ ℤ with −4 ≤ k ≤ 4}',same(wide.filter(x=>range(-4,4).some(k=>x===2*k)),evens)],
    ['{2k : k ∈ {−4, −3, −2, −1, 0, 1, 2, 3, 4}}',same(range(-4,4).map(k=>2*k),evens)],['{x ∈ ℤ : −8 ≤ x ≤ 8}',same(wide.filter(x=>x>=-8&&x<=8),evens)],
    ['{x ∈ ℤ : x is even}',same(wide.filter(x=>x%2===0),evens)],['{2k : k ∈ ℕ and k ≤ 4}',same(N.filter(k=>k<=4).map(k=>2*k),evens)]),
  'exam-q13':()=>list(['R is reflexive.',R13.reflexive],['R is symmetric.',R13.symmetric],['R is transitive.',R13.transitive],['R is antisymmetric.',R13.antisymmetric],['R is a partial order.',partial(R13)]),
  'exam-q14':each(t=>!congruent(3)(+t,0)),
  'exam-q15':()=>{const f=n=>2*n,out=Z.map(f);return list(['f is injective.',injective(Z,f)],['No integer n satisfies f(n) = 1.',!has(out,1)],
    ['The image of f is the set of even integers.',all(range(-50,50),y=>has(out,y)===(y%2===0))],['f is surjective.',all(range(-50,50),y=>has(out,y))],
    ['f is a bijection.',injective(Z,f)&&all(range(-50,50),y=>has(out,y))]);},
  'exam-q16':()=>list(['f⁻¹(0) = 2',f16(2)===0],['f⁻¹(y) = (y + 6) / 3',all(Z,y=>Math.abs(f16((y+6)/3)-y)<1e-9)],['f⁻¹(0) = −2',f16(-2)===0],
    ['f⁻¹(y) = (y − 6) / 3',all(Z,y=>Math.abs(f16((y-6)/3)-y)<1e-9)],['f⁻¹(0) = −6',f16(-6)===0]),
  'exam-q17':()=>list(['(f ∘ g)(3) = 10',f17(g17(3))===10],['(g ∘ f)(3) = 14',g17(f17(3))===14],['(f ∘ g)(x) = 2x + 4 for every x ∈ ℤ',all(Z,x=>f17(g17(x))===2*x+4)],
    ['(f ∘ g)(3) = 14',f17(g17(3))===14],['f ∘ g and g ∘ f are the same function.',all(Z,x=>f17(g17(x))===g17(f17(x)))]),
  // Counted on every labelled tree with six vertices, then on two shapes of tree with twelve.
  'exam-q18':()=>{const V=vertices(12),shapes=[path(12),star(12)];assert.ok(all(trees6,g=>g.length===5&&all(g,e=>isBridge(vertices(6),g,e))));return list(
    ['It has 11 edges.',all(shapes,g=>isTree(V,g)&&g.length===11)],['Its degrees add up to 22.',all(shapes,g=>V.reduce((n,v)=>n+degree(v,g),0)===22)],
    ['Every edge is a bridge.',all(shapes,g=>all(g,e=>isBridge(V,g,e)))],['It has 12 edges.',some(shapes,g=>g.length===12)],
    ['Removing one edge can leave it connected.',some(shapes,g=>some(g,e=>connected(V,without(g,e))))]);},
  'exam-q19':()=>{const out=v=>E19.filter(e=>e[0]===v).length,into=v=>E19.filter(e=>e[1]===v).length;return list(['B has out-degree 1.',out('B')===1],['B has in-degree 1.',into('B')===1],
    ['There is a directed path from A to C.',reach('A',E19,true).has('C')],['B has out-degree 2.',out('B')===2],
    ['The graph has no directed cycle.',!E19.some(([a,b])=>reach(b,E19,true).has(a))]);},
  'exam-q20':()=>{const b=e=>isBridge(V20,E20,edge20(e));return list(['CD is a bridge.',b('CD')],['DE is a bridge.',b('DE')],
    ['The graph stays connected if you remove AB.',connected(V20,without(E20,edge20('AB')))],['AB is a bridge.',b('AB')],['AC is a bridge.',b('AC')]);},
  'exam-q21':each(tautology),
  'exam-q22':equalTo('P→Q'),
  'exam-q23':equalTo('¬(A∧B∧C)'),
  'exam-q24':()=>{const ok=n=>n*n>=2*n;return list(['n = 1 disproves the claim.',!ok(1)],['The claim becomes true if n must be at least 2.',N.slice(1).every(ok)],
    ['One value of n that fails is enough to disprove the claim.',true],['n = 2 disproves the claim.',!ok(2)],['n = 3 disproves the claim.',!ok(3)]);},
  'exam-q27':()=>{const agree=s=>subsetsOf([1,2,3]).every(neg=>s(neg)===(neg.length===0));return list(
    ['Every integer n satisfies n² ≥ 0.',agree(neg=>3-neg.length===3)],['No integer has a negative square.',agree(neg=>!neg.length)],['Every integer n satisfies n² < 0.',agree(neg=>neg.length===3)],
    // n² = 0 already holds at n = 0 whatever the other integers do, so it cannot track the negation.
    ['Some integer n satisfies n² = 0.',agree(()=>true)],['Some integer n does not have a negative square.',agree(neg=>neg.length<3)]);},
  'exam-q28':each(t=>equivalent(...t.split(' and '))),
  'exam-q30':()=>{const every=p=>all(sized,([A,B])=>{assert.equal(A.length,5);assert.equal(B.length,7);assert.equal(meet(A,B).length,2);return p(A,B);});return list(
    ['|A ∪ B| = 10',every((A,B)=>union(A,B).length===10)],['|A \\ B| = 3',every((A,B)=>minus(A,B).length===3)],['|B \\ A| = 5',every((A,B)=>minus(B,A).length===5)],
    ['|A ∪ B| = 12',every((A,B)=>union(A,B).length===12)],['|A ∪ B| = 14',every((A,B)=>union(A,B).length===14)]);},
  'exam-q31':()=>{const X=range(0,4),R=congruent(4),cls=x=>X.filter(y=>R(x,y));return list(['4 is in the class of 0.',R(4,0)],['The class of 0 is {0, 4}.',same(cls(0),[0,4])],
    ['There are four equivalence classes.',new Set(X.map(x=>cls(x).join())).size===4],['2 is in the class of 0.',R(2,0)],['1 and 4 are in the same class.',R(1,4)]);},
  'exam-q32':()=>{const rules={'2n':n=>2*n,'3n − 1':n=>3*n-1,'n²':n=>n*n,'n + 1':n=>n+1,'|n|':Math.abs};
    return Object.fromEntries(Object.entries(rules).map(([t,f])=>['f(n) = '+t,injective(Z,f)&&!all(range(-10,10),y=>has(Z.map(f),y))]));},
  'exam-q33':()=>list(['It has 6 edges.',cubic.length>0&&all(cubic,g=>g.length===6)],['Its degrees add up to 12.',all(cubic,g=>g.length*2===12)],
    ['It has an even number of vertices of odd degree.',all(cubic,g=>vertices(4).filter(v=>degree(v,g)%2).length%2===0)],['It has 12 edges.',some(cubic,g=>g.length===12)],['It is a tree.',some(cubic,g=>isTree(vertices(4),g))]),
  'exam-q34':()=>{const b=(n,g)=>bipartite(vertices(n),g);return list(['An even cycle, such as a cycle with 6 vertices',b(6,cycle(6))&&b(4,cycle(4))&&b(8,cycle(8))],['A star graph',range(2,8).every(n=>b(n,star(n)))],
    ['A tree with 7 vertices',all([...graphs(5,4)].filter(g=>isTree(vertices(5),g)),g=>b(5,g))&&all(trees6,g=>all(vertices(6),v=>b(7,[...g,[v,6]])))],
    ['An odd cycle, such as a cycle with 5 vertices',b(3,cycle(3))||b(5,cycle(5))||b(7,cycle(7))],['The complete graph K₅',b(5,complete(5))]);},
  'exam-q35':()=>{const p=R=>partial(properties([1,2,3,4],R));return list(['x R y means x ≤ y',p((x,y)=>x<=y)],['x R y means x divides y',p((x,y)=>y%x===0)],['x R y means x = y',p((x,y)=>x===y)],
    ['x R y means x < y',p((x,y)=>x<y)],['x R y means x and y are both even or both odd',p((x,y)=>(x-y)%2===0)]);},
  'exam-q36':each(t=>new Set([...t.matchAll(/= ([ab])/g)].map(m=>m[1])).size===2),
  'exam-q37':()=>list(['It has an Euler trail.',all(twoOdd,([,g])=>hasEulerTrail(g))],
    ['Every Euler trail in it starts at one odd vertex and ends at the other.',all(twoOdd.filter(([n])=>n<5),([n,g])=>{const odd=vertices(n).filter(v=>degree(v,g)%2),ends=[];
      const walk=(start,v,left)=>left.length?left.forEach((e,i)=>{if(e.includes(v))walk(start,e[0]===v?e[1]:e[0],left.toSpliced(i,1));}):ends.push([start,v]);
      vertices(n).forEach(v=>walk(v,v,g));return ends.length>0&&ends.every(e=>same(e,odd));})],
    ['It has an Euler circuit.',all(twoOdd,([,g])=>hasEulerCircuit(g))],['It has a Hamiltonian cycle.',all(twoOdd,([n,g])=>hasHamiltonianCycle(vertices(n),g))],
    ['It has an odd number of edges.',all(twoOdd,([,g])=>g.length%2===1)]),
  'exam-q38':()=>{const X=[1,2,3],c=(x,y)=>x<=y||y<=x;return list(['1 and 3 are comparable.',c(1,3)],['Every pair of elements is comparable.',all(X,x=>all(X,y=>c(x,y)))],
    ['≤ is a total order on this set.',partial(properties(X,(x,y)=>x<=y))&&all(X,x=>all(X,y=>c(x,y)))],['2 and 1 are not comparable, because 2 ≤ 1 is false.',!c(2,1)],['2 and 3 are incomparable.',!c(2,3)]);},
  // Checked for every f: {1,2} → {a,b,c} and g: {a,b,c} → {x,y}, where A, B and C are all different.
  'exam-q39':()=>{const A=[1,2],B=['a','b','c'],C=['x','y'],runs=functionsFrom(A,B).flatMap(f=>functionsFrom(B,C).map(g=>[f,g])),gf=(f,g)=>new Map(A.map(a=>[a,g.get(f.get(a))]));return list(
    ['g ∘ f has domain A.',all(runs,([f,g])=>same(gf(f,g).keys(),A))],['g ∘ f has codomain C.',all(runs,([f,g])=>all(gf(f,g).values(),y=>has(C,y)))],
    ['(g ∘ f)(a) = g(f(a)) for every a ∈ A.',all(runs,([f,g])=>all(A,a=>g.get(f.get(a))!==undefined))],['f ∘ g is defined.',all(runs,([f,g])=>all(g.values(),y=>f.has(y)))],
    ['g ∘ f has domain B.',same(A,B)]);},
  'exam-q40':()=>{const V=vertices(10),l=trees6.map(g=>leaves(6,g));assert.equal(Math.min(...l),2);assert.equal(Math.max(...l),5);
    // Degree sums: ten degrees of at least 1 add to 18, so k leaves need k + 2(10 − k) ≤ 18.
    const fits=k=>k<10?k+2*(10-k)<=18:k===18;return list(
    ['It has at least 2 leaves.',!fits(1)&&!fits(0)],['It could have exactly 2 leaves.',isTree(V,path(10))&&leaves(10,path(10))===2],['It could have exactly 9 leaves.',isTree(V,star(10))&&leaves(10,star(10))===9],
    ['It could have exactly 1 leaf.',fits(1)],['It could have exactly 10 leaves.',fits(10)]);},
  'exam-q42':()=>list(['A ∩ B = A',all(pairsAB,([A,B])=>same(meet(A,B),A))],['A ∪ B = B',all(pairsAB,([A,B])=>same(union(A,B),B))],['A \\ B = ∅',all(pairsAB,([A,B])=>!minus(A,B).length)],
    ['A \\ B = B',all(pairsAB,([A,B])=>same(minus(A,B),B))],['B \\ A = ∅',all(pairsAB,([A,B])=>!minus(B,A).length)]),
  'exam-q43':()=>{const r=R43(['12','23','13']);return list(['R is transitive.',r.transitive],['R is antisymmetric.',r.antisymmetric],['R is reflexive.',r.reflexive],['R is symmetric.',r.symmetric],
    ['R stays transitive if you remove (1,3).',R43(['12','23']).transitive]);},
  'exam-q44':()=>{const V=vertices(6);return list(['It contains a cycle.',all(six,g=>hasCycle(V,g))],['Its degrees add up to 16.',all(six,g=>V.reduce((n,v)=>n+degree(v,g),0)===16)],
    ['If it is connected, you can remove some edge and keep it connected.',all(six.filter(g=>connected(V,g)),g=>some(g,e=>connected(V,without(g,e))))],
    ['It is a tree.',some(six,g=>isTree(V,g))],['It is connected.',all(six,g=>connected(V,g))]);},
  'exam-q45':()=>{const total=f=>all(range(-9,9),n=>Number.isInteger(f(n)));return list(['f(n) = 2n',total(n=>2*n)],['f(n) = n/2 if n is even, and f(n) = 0 if n is odd',total(n=>n%2?0:n/2)],
    ['f(n) = n/2',total(n=>n/2)],['f(n) = √n',total(Math.sqrt)],['f(n) = 1/n',total(n=>1/n)]);},
  'exam-q46':()=>{const every=p=>all(bridgeless,([n,g])=>p(n,g));return list(['Removing any one edge leaves it connected.',every((n,g)=>all(g,e=>connected(vertices(n),without(g,e))))],
    ['Every edge lies on a cycle.',every((n,g)=>all(g,e=>reach(e[0],without(g,e)).has(e[1])))],['It is a tree.',every((n,g)=>isTree(vertices(n),g))],
    ['Removing any one vertex leaves it connected.',every((n,g)=>all(vertices(n),v=>dropVertex(n,g,v)===1))],['Every vertex has even degree.',every((n,g)=>all(vertices(n),v=>degree(v,g)%2===0))]);},
  'exam-l01':each(satisfiable),
  'exam-l02':each(t=>worlds(t,'P','Q').filter(w=>w.P).every(w=>holds(t,w))),
  'exam-l03':equalTo('P→(Q→R)'),
  'exam-l04':equalTo('¬(P→Q)'),
  'exam-l05':each(valid),
  'exam-l06':each(t=>refutes(L6,readWorld(t))),
  'exam-l09':each(t=>{assert.ok(valid(t),t+' must at least be valid');return refutedWithoutClassical(t);}),
  'exam-l13':each(t=>worlds(t).filter(w=>holds(t,w)).length===3),
  'exam-d01':q=>{const [R,S]=q.data.split('\n').map(pairsIn),SR=join(R,S),RS=join(S,R),inv=R.map(([a,b])=>b+a);
    return list(['S ∘ R = {(1, 1), (2, 1), (3, 3)}',sameSet(SR,['11','21','33'])],['R ∘ S = {(1, 1), (2, 2)}',sameSet(RS,['11','22'])],['R⁻¹ = {(2, 1), (2, 2), (1, 3)}',sameSet(inv,['21','22','13'])],
      ['S ∘ R = R ∘ S',sameSet(SR,RS)],['R⁻¹ is a function from {1, 2, 3} to {1, 2, 3}.',all('123',x=>inv.filter(p=>p[0]===x).length===1)]);},
  // Every pair of relations on a set of two elements, and every relation on a set of three.
  'exam-d02':()=>{const two=subsetsOf(['11','12','21','22']),three=subsetsOf(['11','12','13','21','22','23','31','32','33']),inv=R=>R.map(([a,b])=>b+a),each2=p=>all(two,R=>all(two,S=>p(R,S)));
    return list(['(R⁻¹)⁻¹ = R',all(three,R=>sameSet(inv(inv(R)),R))],['(S ∘ R)⁻¹ = R⁻¹ ∘ S⁻¹',each2((R,S)=>sameSet(inv(join(R,S)),join(inv(S),inv(R))))],['If R is symmetric, then R⁻¹ = R.',all(three,R=>!all(R,([a,b])=>has(R,b+a))||sameSet(inv(R),R))],
      ['S ∘ R = R ∘ S',each2((R,S)=>sameSet(join(R,S),join(S,R)))],['R⁻¹ ∘ R contains every pair (x, x).',all(three,R=>all('123',x=>has(join(R,inv(R)),x+x)))]);},
  'exam-d03':q=>{const b=[...q.data.split('Blocks')[1].matchAll(/\{([^}]+)\}/g)].map(m=>m[1].split(', ').map(Number)),X=range(1,7),cls=x=>b.find(k=>has(k,x));assert.equal(b.flat().length,7);
    return list(['∼ contains 15 ordered pairs.',X.flatMap(x=>X.filter(y=>cls(x)===cls(y))).length===15],['[4] = [6]',same(cls(4),cls(6))],['[3] = {3}',same(cls(3),[3])],['2 ∼ 5',cls(2)===cls(5)],['∼ has 7 equivalence classes.',new Set(X.map(cls)).size===7]);},
  'exam-d04':()=>{const X=range(1,9),r=(a,b)=>(a*a-b*b)%5===0,cls=a=>X.filter(b=>r(a,b)),sizes=X.map(a=>cls(a).length);
    return list(['[2] = {2, 3, 7, 8}',same(cls(2),[2,3,7,8])],['∼ has exactly three classes.',new Set(X.map(a=>cls(a).join())).size===3],['[5] = {5}',same(cls(5),[5])],['1 ∼ 5',r(1,5)],['All the classes have the same size.',new Set(sizes).size===1]);},
  'exam-d05':()=>{const D=[2,3,4,6,12,18],le=(a,b)=>b%a===0,apart=(a,b)=>!le(a,b)&&!le(b,a);
    return list(['4 and 6 are incomparable.',apart(4,6)],['4 ≼ 12',le(4,12)],['12 and 18 are incomparable.',apart(12,18)],['This is a total order.',!some(D,a=>some(D,b=>apart(a,b)))],['Some element of D divides every element of D.',some(D,a=>all(D,b=>le(a,b)))]);},
  'exam-d06':each(t=>equalSets(t,'A ∖ (B ∪ C)')),
  'exam-d07':q=>{const step=i=>{const f=lawsBetween(q.proof[i-1].formula,q.proof[i].formula);assert.equal(f.length,1);return f[0];};
    return list(['[1] is De Morgan’s law.',step(1)==='De Morgan'],['[2] is the involution law.',step(2)==='Involution'],['[3] is the difference law.',step(3)==='Difference'],['[1] is a distributive law.',step(1)==='Distributive'],['The first line also equals B ∖ A for all sets.',equalSets(q.proof[0].formula,'B ∖ A')]);},
  'exam-d08':q=>each(t=>sameSet(setValue(t,threeSets,threeSets.U),q.figure.shaded))(q),
  'exam-d09':q=>{const [a,b,c,ab,ac,bc,abc]=q.data.match(/\d+/g).map(Number),elements=[];
    // Build 60 elements that have the quoted sizes, then count them.
    const put=(n,s)=>elements.push(...Array(n).fill(s));put(abc,'ABC');put(ab-abc,'AB');put(ac-abc,'AC');put(bc-abc,'BC');for(const [n,s] of [[a,'A'],[b,'B'],[c,'C']])put(n-elements.filter(e=>e.includes(s)).length,s);
    const count=s=>elements.filter(e=>[...s].every(x=>e.includes(x))).length;assert.deepEqual(['A','B','C','AB','AC','BC','ABC'].map(count),[a,b,c,ab,ac,bc,abc]);put(60-elements.length,'');
    const size=n=>elements.filter(e=>e.length===n).length,exact=s=>elements.filter(e=>e===s).length;
    return list(['Exactly 5 elements are in none of the three sets.',size(0)===5],['Exactly 12 elements are in A only.',exact('A')===12],['Exactly 18 elements are in exactly two of the sets.',size(2)===18],['Exactly 12 elements are in A and B but not C.',exact('AB')===12],['Exactly 33 elements are in at least two of the sets.',size(2)+size(3)===33]);},
  // Each infinite set comes with a rule that is tested on a long initial part of ℕ.
  'exam-d10':()=>{const covers=(f,target)=>sameSet(range(1,400).map(f),target)&&new Set(range(1,400).map(f)).size===400;
    return list(['{2, 4, 6, 8, …}',covers(n=>2*n,range(1,800).filter(n=>n%2===0))],['ℤ',covers(n=>n%2?(1-n)/2:n/2,range(-199,200))],['ℕ ∖ {1}',covers(n=>n+1,range(2,401))],['{n ∈ ℕ : n < 1000}',range(1,5000).filter(n=>n<1000).length>=1000],['{0}',[0].length>1]);},
  'exam-d11':()=>{const room=new Map(range(1,100).flatMap(n=>[[2*n,'guest '+n],[2*n-1,'passenger '+n]]));assert.equal(room.size,200);
    return list(['Room 14 holds the guest who was in room 7.',room.get(14)==='guest 7'],['Room 15 holds passenger 8.',room.get(15)==='passenger 8'],['Every room is occupied afterwards.',all(range(1,200),r=>room.has(r))],['Passenger 5 is in room 10.',room.get(10)==='passenger 5'],['A second infinite coach could not be given rooms.',!all(range(1,200),r=>room.has(r))]);},
  'exam-d12':q=>{const E=q.figure.edges.map(e=>[...e]),V=[...'ABCDE'],odd=V.filter(v=>degree(v,E)%2),less=E.filter(e=>e.join('')!=='AC');
    return list(['It has an open Euler trail from A to C.',hasEulerTrail(E)&&same(odd,['A','C'])],['Deleting AC leaves a graph with an Euler circuit.',less.length===E.length-1&&hasEulerCircuit(less)],['It has no bridge.',!some(E,e=>isBridge(V,E,e))],['It has an Euler circuit.',hasEulerCircuit(E)],['It is bipartite.',bipartite(V,E)]);},
  'exam-d13':q=>{const E=q.figure.edges.map(e=>[...e]),V=[...'ABCDE'],parts=es=>new Set(V.map(v=>strong(v,V,es).join())).size,flipped=E.map(e=>e.join('')==='CA'?['A','C']:e);assert(q.figure.directed&&JSON.stringify(E)!==JSON.stringify(flipped));
    return list(['It has three strongly connected components.',parts(E)===3],['Adding E → A makes the whole graph strongly connected.',parts([...E,['E','A']])===1],['Adding A → E leaves three strongly connected components.',parts([...E,['A','E']])===3],['D and E are in the same strongly connected component.',has(strong('D',V,E),'E')],['Reversing C → A keeps A, B and C in one component.',same(strong('A',V,flipped),['A','B','C'])]);},
  'exam-d14':each(t=>{const env=Object.fromEntries([...t.matchAll(/([ABC]) = (\{1\}|∅)/g)].map(m=>[m[1],m[2]==='∅'?[]:[1]]));assert.equal(Object.keys(env).length,3);return !sameSet(setValue('(A ∖ B) ∪ C',env),setValue('(A ∪ C) ∖ B',env));}),
  'exam-d15':each(t=>{const d=t.split(', ').map(Number);return some(small(d.length),g=>same(vertices(d.length).map(v=>degree(v,g)),d));}),
  'exam-d16':()=>list(['A cycle with 8 vertices',bipartite(vertices(8),cycle(8))],['Any tree with 9 vertices',all(small(5).filter(g=>isTree(vertices(5),g)),g=>bipartite(vertices(5),g))&&bipartite(vertices(9),star(9))&&bipartite(vertices(9),path(9))],
    ['A cycle with 7 vertices',bipartite(vertices(7),cycle(7))],['Four vertices with every pair joined',bipartite(vertices(4),complete(4))],['A triangle with one extra vertex joined to one corner',bipartite(vertices(4),[...cycle(3),[0,3]])]),
  'exam-l12':()=>{const agree=(f,g)=>rowsPQ.every(({P,Q})=>f(P,Q)===g(P,Q));return list(['P ⊙ P is equivalent to ¬P.',agree(P=>nand(P,P),P=>!P)],['P ⊙ Q is equivalent to ¬(P ∧ Q).',agree(nand,(P,Q)=>!(P&&Q))],
    ['(P ⊙ Q) ⊙ (P ⊙ Q) is equivalent to P ∧ Q.',agree((P,Q)=>nand(nand(P,Q),nand(P,Q)),(P,Q)=>P&&Q)],['P ⊙ Q is equivalent to ¬P ∧ ¬Q.',agree(nand,(P,Q)=>!P&&!Q)],
    ['P ⊙ Q is false whenever P is false.',rowsPQ.every(({P,Q})=>P||!nand(P,Q))]);},
};
// These ask how a proof rule works, so the answer is reasoned from the rule and not calculated.
// Each entry gives the reasoning first, then the true options.
const byHand={
  'exam-q06':['P and P → (Q ∨ R) give Q ∨ R by → elim. A disjunction does not say which side holds, so a goal needs a box for each side ending in it.','→ elim on lines 1 and 2 gives Q ∨ R.','To use ∨ elim on Q ∨ R to reach a goal G, both cases must end in G.'],
  'exam-q07':['Assume P and get R, assume Q and get R, then ∨ elim gives R. No box assumes a negation of the goal. P itself is not a premise.','∨ elim finishes the proof once both cases end in R.','Each case uses → elim to reach R.','The proof does not need the classical rule.'],
  'exam-q25':['The box assumes ¬P and ends in ⊥. ¬ intro negates the assumption, which gives ¬¬P. Classical contradiction removes the negation, which gives P. Nothing inside survives the box.','contra (classical) on lines 3–5 gives P.','¬ intro on lines 3–5 gives ¬¬P.'],
  'exam-q26':['∨ elim needs the disjunction and one box per side, both ending in the goal. Both sides may be true, and each assumption lives only in its own box.','The rule cites the line A ∨ B and both complete boxes.','The two boxes must end with the same formula.'],
  'exam-q29':['Lines 1 and 2 are outside every box. After the box closes it can be cited only as a whole.','Line 1','Line 2','The whole box, lines 3–4'],
  'exam-q41':['Classical contradiction assumes ¬P, reaches ⊥ and concludes P. ¬ intro on that box gives ¬¬P instead.','It begins by assuming ¬P.','It ends in ⊥.','The assumption is discharged when the box closes.'],
  'exam-l07':['∨ elim needs R at the end of both boxes and the second ends in Q. With Q true and P, R false both premises hold and R fails.','The second box ends in Q, not in R.','The premises do not entail R.'],
  'exam-l08':['Assume P, then Q inside it. P is still available, so → intro gives Q → P and again P → (Q → P). Both assumptions are discharged.','The outer box assumes P.','The inner box assumes Q, and P is still in scope there.','The proof uses → intro twice.'],
  'exam-l10':['With ¬P the premise P gives ⊥, and contra gives any formula, so Q. The other box assumes Q, which is the goal. ∨ elim needs both boxes.','The box that assumes ¬P reaches a contradiction with P.','From ⊥ in the first box you can conclude Q.','The box that assumes Q already has the goal.'],
  'exam-l11':['Assuming P gives ¬P and then ⊥, so ¬ intro gives ¬P. The premise is true when P is false, so it is not a contradiction.','Line 5 follows by ¬ intro on lines 2–4.','Line 2 is discharged when the box closes.','The proof does not need the classical rule.'],
};

test('every option in the January bank matches an answer worked out independently',()=>{
  for(const q of examBank){
    const facts=computed[q.id]?.(q);
    assert.ok(facts||byHand[q.id],q.id+' has no independent check');
    for(const o of q.options){
      if(facts)assert.equal(typeof facts[o.text],'boolean',`${q.id} has no check for: ${o.text}`);
      assert.equal(o.correct,facts?facts[o.text]:byHand[q.id].slice(1).includes(o.text),`${q.id}: ${o.text}`);
    }
    if(!facts)assert.equal(q.options.filter(o=>o.correct).length,byHand[q.id].length-1,q.id);
  }
});
test('rows quoted as evidence really separate the two formulas',()=>{
  const targets={'exam-q04':'¬(P∧Q)','exam-q22':'P→Q','exam-l03':'P→(Q→R)','exam-l04':'¬(P→Q)'};
  let checked=0;
  for(const [id,target] of Object.entries(targets))for(const o of examBank.find(q=>q.id===id).options.filter(o=>!o.correct)){
    const w=readWorld(o.why);
    if(Object.keys(w).length<2)continue;
    assert.notEqual(holds(o.text,w),holds(target,w),`${id}: ${o.why}`);
    assert.equal(holds(o.text,w),/it is true, but/.test(o.why),`${id}: ${o.why}`);
    checked++;
  }
  assert.ok(checked>=8);
});
test('worked claims about the proofs hold in truth tables',()=>{
  assert.ok(valid('P→(Q∨R), P ⊢ Q∨R')&&!valid('P→(Q∨R), P ⊢ Q'));
  assert.ok(valid('P∨Q, P→R, Q→R ⊢ R')&&!valid('P→R ⊢ R'));
  assert.ok(!refutedWithoutClassical('P∨Q, P→R, Q→R ⊢ R'));
  assert.ok(valid('¬P→Q, ¬Q ⊢ P')&&refutedWithoutClassical('¬P→Q, ¬Q ⊢ P')&&!refutedWithoutClassical('¬P→Q, ¬Q ⊢ ¬¬P'));
  assert.ok(refutes('P∨Q, P→R ⊢ R',{P:false,Q:true,R:false}));
  assert.ok(tautology('P→(Q→P)'));
  assert.ok(valid('P, ¬P∨Q ⊢ Q'));
  assert.ok(!refutedWithoutClassical('P→¬P ⊢ ¬P')&&satisfiable('P→¬P'));
});
