// Works out the answers of the Workspace exercises, the Generator and the written paper
// questions from the displayed data. Prose steps that cannot be computed are listed in byHand.
import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from '../lessons.js';
import {generate,subjects,levels} from '../generator.js';
import {questions,variationAnswers} from '../paper-questions.js';
import {reach,degree,without,isBridge,range,properties,subsetsOf,functionsFrom,setValue,sameSet,holds,worlds,tautology,equivalent,refutes,readWorld,bipartite,connected,hasEulerCircuit,hasEulerTrail,
  threeSets,regionOf,equalSets,lawsBetween,blocksIn,isPartition,strong} from './helpers/maths.mjs';

const U=range(1,8);
const pairs=xs=>xs.map(p=>[...p]);
const rel=xs=>(x,y)=>xs.some(p=>String(p[0])===String(x)&&String(p[1])===String(y));
const ticked=q=>q.correct.map(i=>q.choices[i]);
const kind=(values,targets)=>{const i=new Set(values).size===values.length,s=range(1,targets).every(t=>values.includes(t));return i&&s?'Bijective':i?'Injective only':s?'Surjective only':'Neither';};
const venn={A:[1,2,3,4],B:[3,4,5,6]};
const bridges=(V,E)=>E.filter(e=>isBridge(V,E,e)).map(e=>e.join(''));
const V5=[...'ABCDE'];

// The numbers printed in the three-circle figure. tests/set-tools.mjs checks that each one sits in the right region.
const circles={A:[1,2,3,5],B:[1,2,4,6],C:[1,3,4,7]};
const pairList=t=>[...t.matchAll(/\((\w+), (\w+)\)/g)].map(m=>[m[1],m[2]]);
const namedRelation=(t,name)=>pairList(t.match(RegExp('(?:^|\\n)'+name+' = (.+)'))[1]);
const joinPairs=(R,S)=>[...new Set(R.flatMap(([a,b])=>S.filter(([c])=>c===b).map(([,d])=>`(${a}, ${d})`)))];
const inBlock=(blocks,x)=>blocks.find(b=>b.includes(String(x)));
const equalTo=target=>q=>q.choices.filter(c=>equalSets(c,target));
const shadedBy=q=>q.choices.filter(c=>sameSet(setValue(c,threeSets,threeSets.U),q.figure.shaded));
const bodyLines=q=>q.figure.body.split('\n').map(l=>l.replace(/^Line \d+: /,'').replace(/^= /,'').split('   '));
const rowsTrue=q=>q.choices.filter(c=>holds(q.figure.body,readWorld(c)));
const parity=(V,E)=>V.filter(v=>degree(v,E)%2===1);
const only=(q,test)=>q.choices.filter((c,i)=>test(c,i));
const claims=(q,table)=>only(q,c=>{assert.equal(typeof table[c],'boolean','no check for: '+c);return table[c];});
// Rebuilds sets with the quoted sizes, checks them, and returns the number of elements in each region.
function countRegions(text){
  const n=k=>+text.match(RegExp('\\|'+k+'\\| = (\\d+)'))[1],[a,b,c,ab,ac,bc,abc]=['A','B','C','A ∩ B','A ∩ C','B ∩ C','A ∩ B ∩ C'].map(n);
  const size={7:abc,6:ab-abc,5:ac-abc,3:bc-abc};size[4]=a-size[7]-size[6]-size[5];size[2]=b-size[7]-size[6]-size[3];size[1]=c-size[7]-size[5]-size[3];
  const total=bit=>Object.entries(size).filter(([r])=>(r&bit)===bit).reduce((s,[,x])=>s+x,0);
  assert.deepEqual([4,2,1,6,5,3,7].map(total),[a,b,c,ab,ac,bc,abc]);assert(Object.values(size).every(x=>x>=0));
  return {...size,union:Object.values(size).reduce((x,y)=>x+y,0)};
}
const fractions=range(2,20).flatMap(t=>range(1,t-1).map(p=>p+'/'+(t-p)));
const diagonal=rows=>rows.map((r,i)=>r[i]==='5'?'4':'5').join('');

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
  'Reverse a relation':q=>q.figure.pairs.map(([a,b])=>`(${b}, ${a})`),
  'Compose two relations':q=>joinPairs(namedRelation(q.figure.body,'R'),namedRelation(q.figure.body,'S')).filter(p=>q.choices.includes(p)),
  'Find the flaw in a composition':q=>{const [R,S]=['R','S'].map(n=>namedRelation(q.figure.body,n)),SR=joinPairs(R,S),RS=joinPairs(S,R);
    return claims(q,{'The student let S act first.':!RS.length&&SR.length>0,'S ∘ R = {(1, 3)}':sameSet(SR,['(1, 3)']),'R ∘ S = {(1, 3)}':sameSet(RS,['(1, 3)']),'Two relations can be composed only when they share a pair.':!SR.length});},
  'From a relation to its partition':q=>{const X=['1','2','3','4','5'],R=[...X.map(x=>[x,x]),...pairList(q.figure.body)],p=properties(X,rel(R));assert(p.reflexive&&p.symmetric&&p.transitive);return X.map(x=>'{'+X.filter(y=>rel(R)(x,y)).join(', ')+'}');},
  'From a partition to its relation':q=>{const b=blocksIn(q.figure.body.split('\n')[1]);assert(isPartition(range(1,5),b));return [range(1,5).flatMap(x=>range(1,5).filter(y=>inBlock(b,x).includes(String(y)))).length];},
  'Test a proposed partition':q=>only(q,c=>isPartition(range(1,6),blocksIn(c))),
  'Compare subsets by inclusion':q=>only(q,c=>{const [a,b]=c.split(' and ').map(t=>t==='∅'?[]:t.match(/\d/g));return !a.every(x=>b.includes(x))&&!b.every(x=>a.includes(x));}),
  'Check the degree total':q=>only(q,c=>c.split(', ').reduce((s,x)=>s+ +x,0)%2),
  'Look for an Euler trail':q=>{const E=pairs(q.figure.edges),odd=parity(V5,E),trail=(a,b)=>hasEulerTrail(E)&&sameSet(odd,[a,b]);
    return claims(q,{'It has an Euler circuit.':hasEulerCircuit(E),'It has an Euler trail from C to E.':trail('C','E'),'It has an Euler trail from A to B.':trail('A','B'),'It has no Euler trail.':!hasEulerTrail(E)});},
  'Make an Euler circuit possible':q=>only(q,c=>hasEulerCircuit([...pairs(q.figure.edges),[...c]])),
  'Split the vertices into two sides':q=>sideOf('A',pairs(q.figure.edges)),
  'Break an odd cycle':q=>only(q,c=>bipartite(V5,pairs(q.figure.edges).filter(e=>!sameSet(e,[...c])))),
  'Find a strongly connected component':q=>strong('A',V5,pairs(q.figure.edges)),
  'Count the strongly connected components':q=>[new Set(V5.map(v=>strong(v,V5,pairs(q.figure.edges)).join())).size],
  'Name the law':q=>only(q,c=>lawsBetween(...q.figure.body.split(' = ')).includes(c)),
  'Recognise A in disguise':equalTo('A'),'Multiply out a bracket':equalTo('A ∪ (B ∩ C)'),'Take the complement of a difference':equalTo('(A ∖ B)ᶜ'),
  'Put the laws in order':q=>{const l=bodyLines(q).map(x=>x[0]);return [l.slice(1).map((x,i)=>{const found=lawsBetween(l[i],x);assert.equal(found.length,1);return found[0];}).join(', ')];},
  'Find the flaw in a proof':q=>{const l=bodyLines(q);return l.slice(1).flatMap((x,i)=>lawsBetween(l[i][0],x[0]).includes(x[1])?[]:['Line '+(i+2)]);},
  'Refute a false identity':q=>only(q,c=>{const env=Object.fromEntries([...c.matchAll(/([ABC]) = (\{1\}|∅)/g)].map(m=>[m[1],m[2]==='∅'?[]:['1']]));return !sameSet(...q.figure.body.split(' = ').map(e=>setValue(e,env,['1'])));}),
  'Write the dual':q=>{const dual=q.figure.body.replace(/[∪∩]/g,x=>x==='∪'?'∩':'∪');assert(equalSets(...dual.split(' = ')));return [dual];},
  'Shade an intersection with a union':()=>setValue('A ∩ (B ∪ C)',circles,U),'Shade a union minus a set':()=>setValue('(A ∪ B) ∖ C',circles,U),'Shade with a complement':()=>setValue('Aᶜ ∩ (B ∪ C)',circles,U),
  'Write an expression for two regions':shadedBy,'Describe the outside':shadedBy,
  'Fill in from the centre':q=>{const s=countRegions(q.figure.body);return only(q,c=>s[{'Chess and swimming only':6,'Chess only':4,'Swimming and singing only':3,'Singing only':1}[c.split(':')[0]]]===+c.split(': ')[1]);},
  'Count outside three circles':q=>[+q.figure.caption.match(/\d+/)[0]-countRegions(q.figure.body).union],
  'Make room for one guest':()=>[12+1],
  'Make room for an infinite coach':q=>{const guest=n=>2*n,rider=n=>2*n-1,N=range(1,60);return claims(q,{'The guest in room 9 moves to room 18.':guest(9)===18,'Passenger 9 gets room 17.':rider(9)===17,'Two people have to share room 18.':[...N.map(guest),...N.map(rider)].filter(r=>r===18).length>1,'Passenger 1 gets room 2.':rider(1)===2});},
  // Tested on a long initial part of ℕ. The general proofs are in the solutions.
  'Match ℕ with the even numbers':q=>{const out=range(1,200).map(n=>2*n),into=new Set(out).size===200,onto=sameSet(out,range(1,400).filter(n=>n%2===0));return claims(q,{'f is injective.':into,'f is surjective onto E.':onto,'ℕ and E have the same size.':into&&onto,'E has half as many elements, so no bijection exists.':!(into&&onto)});},
  'Find the flaw about zero':q=>{const works=sameSet(range(1,200).map(n=>n-1),range(0,199));return claims(q,{'f(n) = n − 1 is a bijection from ℕ to W.':works,'An infinite set can have the same size as a proper subset of itself.':works,'The map n ↦ n from ℕ to W misses 0, so every map does.':!works,'ℕ and W have different sizes.':!works});},
  'Choose a bijection':q=>only(q,c=>{const f={'f(n) = 3n + 3':n=>3*n+3,'f(n) = n + 2':n=>n+2,'f(n) = 3(n − 1)':n=>3*(n-1),'f(n) = 3n':n=>3*n}[c];return sameSet(range(1,100).map(f),range(1,300).filter(n=>n%3===0));}),
  'List the integers':()=>[[0,...range(1,20).flatMap(k=>[k,-k])].indexOf(-5)+1],
  'Stretch: list the fractions':q=>claims(q,{'Every fraction p/q appears at some finite position.':range(1,9).every(p=>range(1,9).every(r=>fractions.includes(p+'/'+r))),'Skipping repeats such as 2/2 gives a bijection from ℕ to the positive rationals.':true,
    'Listing all of 1/1, 1/2, 1/3, … first would also reach 2/1.':false,'There are more positive rationals than positive integers.':false}),
  'Stretch: build the diagonal number':q=>['0.'+diagonal([...q.figure.body.matchAll(/0\.(\d+)/g)].map(m=>m[1]))+'…'],
  // Stated in the Week 10 slides, page 21, and proved in the solution.
  'Stretch: what the diagonal shows':()=>['d is different from every number in the list.','No list contains every real number between 0 and 1.'],
  'Fill the final column':rowsTrue,'Count the rows':()=>[worlds('P Q R S').length],'Compare two columns':q=>only(q,c=>equivalent(c,q.figure.body)),
  'Find the counterexample row':q=>only(q,c=>refutes(q.figure.body,readWorld(c))),'Spot the tautologies':q=>only(q,tautology),
  'Read the arrowheads':q=>[`(${q.figure.edges.filter(e=>e[1]==='C').length}, ${q.figure.edges.filter(e=>e[0]==='C').length})`],
};
function sideOf(start,E){const side=[start];for(const v of side)for(const e of E.filter(e=>e.includes(v)))for(const f of E.filter(f=>f.includes(e[0]===v?e[1]:e[0]))){const w=f[0]===(e[0]===v?e[1]:e[0])?f[1]:f[0];if(!side.includes(w))side.push(w);}return side;}
test('all 66 Workspace exercises key the answer worked out from their data',()=>{
  const all=topics.flatMap(t=>t.questions);
  assert.equal(all.length,66);
  assert.equal(Object.keys(lessons).length,66);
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
  return january(q);
}
function january(q){
  const f=q.figure,p=q.prompt,body=f.body??'',n=[...p.matchAll(/\d+/g)].map(m=>+m[0]);let m;
  const known={
    'Name the law':()=>{const found=lawsBetween(...body.split(' = '));assert.equal(found.length,1,body);return found;},
    'Test an identity':()=>{const [l,r]=body.split(' = ').map(e=>setValue(e,threeSets,threeSets.U));const bad=q.choices.filter(c=>c in regionOf&&l.includes(String(regionOf[c]))!==r.includes(String(regionOf[c])));return bad.length?bad:['No region: it is true for all sets'];},
    'Find an equal expression':()=>equalTo(body)(q),'Match both sides':()=>equalTo(body)(q),
    'Justify a step':()=>{const l=bodyLines(q),found=lawsBetween(l[n[0]-1][0],l[n[1]-1][0]);assert.equal(n[1],n[0]+1);assert.equal(found.length,1);assert.equal(l[n[1]-1].length,1);return found;},
    'Find the wrong reason':()=>{const l=bodyLines(q);for(const x of l)assert(equalSets(x[0],l[0][0]));return l.slice(1).flatMap((x,i)=>lawsBetween(l[i][0],x[0]).includes(x[1])?[]:['Line '+(i+2)]);},
    'Read a three-circle diagram':()=>{assert(f.numbered);const v=setValue(p.match(/^Select every number in (.+), or choose/)[1],circles,U);return v.length?v:['∅'];},
    'Describe a shaded region':()=>shadedBy(q),
    'Read a class from a partition':()=>{const b=blocksIn(body.split('Blocks')[1]);assert(isPartition(range(1,6),b));return inBlock(b,p.match(/\[(\d)\]/)[1]);},
    'Reverse a relation':()=>f.pairs.map(([a,b])=>`(${b}, ${a})`),
    'Count pairs from a partition':()=>{const b=blocksIn(body.split('Blocks')[1]);assert(isPartition(range(1,6),b));return range(1,6).flatMap(x=>range(1,6).filter(y=>inBlock(b,x)===inBlock(b,y))).length;},
    'Compose two relations':()=>{const v=joinPairs(namedRelation(body,'R'),namedRelation(body,'S'));return v.length?v:['∅'];},
    'Find the partition':()=>{const X=['1','2','3','4','5'],half=pairList(body),R=[...X.map(x=>[x,x]),...half,...half.map(([a,b])=>[b,a])],P=properties(X,rel(R));assert(P.reflexive&&P.symmetric&&P.transitive,body);return X.map(x=>'{'+X.filter(y=>rel(R)(x,y)).join(', ')+'}');},
    'Find the incomparable pairs':()=>{const D=blocksIn(body)[0].map(Number),out=D.flatMap((a,i)=>D.slice(i+1).filter(b=>b%a&&a%b).map(b=>a+' and '+b));return out.length?out:['None: this is a total order'];},
    'Make room for new guests':()=>{const k=p.includes('one new guest')?1:n[0];return n.at(-1)+k;},
    'Make room for a coach':()=>{const x=n.at(-1);return p.includes('the guest in room '+x)?2*x:2*x-1;},
    'Work back from a room':()=>{const who=range(1,200).flatMap(i=>[[2*i,i],[2*i-1,i]]).filter(x=>x[0]===n.at(-1));assert.equal(who.length,1);return who[0][1];},
    'Choose a bijection':()=>{const [a,b]=body.match(/\d+/g).map(Number),target=range(0,99).map(i=>a+i*(b-a));return q.choices.filter(c=>{const [,k,s,d]=c.match(/^f\(n\) = (\d*)n?(?: ([+−]) (\d+))?$/),linear=c.includes('n',5);const g=i=>(linear?(k||1)*i:+k)+(d?(s==='+'?+d:-d):0);return sameSet(range(1,100).map(g),target);});},
    'Stretch: find a fraction in the list':()=>fractions.indexOf(p.match(/position is (\d+\/\d+)/)[1])+1,
    'Stretch: build the diagonal number':()=>+diagonal([...body.matchAll(/0\.(\d+)/g)].map(x=>x[1])),
    'Find the true rows':()=>rowsTrue(q),'Count the true rows':()=>{assert.equal(worlds(body).length,8);return worlds(body).filter(w=>holds(body,w)).length;},
    'Match the final column':()=>q.choices.filter(c=>equivalent(c,body)),'Spot the tautologies':()=>q.choices.filter(tautology),
    'Look for counterexample rows':()=>{const v=q.choices.slice(0,8).filter(c=>refutes(body,readWorld(c)));return v.length?v:['No row: the argument is valid'];},
    'Find a missing degree':()=>{const d=body.match(/\d+/g).map(Number);assert.equal(d.length,n[0]-1);return 2*n[1]-d.reduce((a,b)=>a+b);},
    'Count edges from degrees':()=>body.match(/\d+/g).reduce((a,b)=>a+ +b,0)/2,
    'Find the odd vertices':()=>{const v=parity(V,pairs(f.edges));return v.length?v:['∅'];},
    'Decide on an Euler trail':()=>{const E=pairs(f.edges);assert(connected(V,E));return [hasEulerCircuit(E)?'An Euler circuit':hasEulerTrail(E)?'An open Euler trail':'Neither'];},
    'Split a bipartite graph':()=>{const E=pairs(f.edges);assert(connected(V,E)&&bipartite(V,E));return sideOf(p.match(/same side as (\w),/)[1],E);},
    'Find a strongly connected component':()=>{assert(f.directed);return strong(p.match(/component of (\w)\./)[1],V,pairs(f.edges));},
    'Count strongly connected components':()=>{assert(f.directed);return new Set(V.map(v=>strong(v,V,pairs(f.edges)).join())).size;},
  };
  if(m=p.match(/^How many elements are in (none|exactly one|exactly two) of the three sets\?$|^How many elements are in A but in neither B nor C\?$/)){
    const s=countRegions(body),all=+body.match(/\|U\| = (\d+)/)[1];return {none:all-s.union,'exactly one':s[4]+s[2]+s[1],'exactly two':s[6]+s[5]+s[3]}[m[1]]??s[4];}
  if(!known[q.title])throw Error('No independent check for: '+p);
  return known[q.title]();
}
test('generated questions key the answer worked out from the displayed figure',()=>{
  const tasks=new Set();let n=0;
  for(const subject of subjects)for(const level of levels)for(let s=0;s<12;s++)for(const q of generate({subject,level,count:50,seed:'audit-'+s})){
    const expected=generated(q);n++;
    tasks.add(subject+level+q.title);
    if(q.type==='number')assert.equal(q.answer,String(expected),q.prompt+JSON.stringify(q.figure));
    else assert(sameSet(q.answers,expected),q.prompt+JSON.stringify(q.figure));
  }
  assert.equal(n,subjects.length*3*12*50);assert.equal(subjects.length,10);
  assert(tasks.size>=54,'only '+tasks.size+' kinds of question were reached');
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
  'relations-partition':()=>{const b=[[1,5,8],[2,3],[4],[6,7]],b2=[[1,5,8],[2,3,4],[6,7]],X=range(1,8),count=c=>X.flatMap(x=>X.filter(y=>c.some(k=>k.includes(x)&&k.includes(y)))).length;assert(isPartition(X,b)&&isPartition(X,b2));
    return {marks:[[1,show(b[0])],[2,show(b[2])],[3,'= '+count(b)+'.']],again:[show(b2[1]),count(b2)+' ordered pairs']};},
  'relations-order':()=>{const D=[1,2,3,5,6,10,15,30],apart=a=>D.filter(d=>!divides(a,d)&&!divides(d,a)),say=x=>x.join(', ').replace(/, (\d+)$/,' and $1');for(const a of D)for(const b of D)if(divides(a,b)&&divides(b,a))assert.equal(a,b);
    return {marks:[[3,'incomparable with 6 are '+say(apart(6))],[4,'5 and 6']],again:[say(apart(10))+' are incomparable']};},
  'graphs-euler':()=>{const W=V5,E=pairs(['AB','BC','CD','AD','AC','CE','DE']),F=E.filter(e=>e.join('')!=='AD'),walks=(w,es)=>sameSet(range(0,w.length-2).map(i=>[w[i],w[i+1]].sort().join('')),es.map(e=>e.join('')))&&w.length===es.length+1;
    assert(walks([...'ABCADCED'],E)&&walks([...'ABCDECA'],F));assert(hasEulerTrail(E)&&!hasEulerCircuit(E)&&hasEulerCircuit(F)&&!bipartite(W,E));
    return {marks:[[1,W.map(v=>degree(v,E)).join(', ')],[2,parity(W,E).join(' and ')],[3,'A–B–C–A–D–C–E–D'],[4,'not bipartite']],again:[W.map(v=>degree(v,F)).join(', '),'Euler circuit','A–B–C–D–E–C–A']};},
  'graphs-strong':()=>{const E=pairs(['AB','BC','CA','CD','DE','EF','FD']),parts=es=>[...new Set(six.map(v=>show(strong(v,six,es))))],after=parts(E.filter(e=>e.join('')!=='CA'));assert.equal(parts(E).length,2);
    for(const a of 'DEF')for(const b of 'ABC')assert.equal(parts([...E,[a,b]]).length,1);return {marks:[[1,parts(E)[0]],[2,parts(E)[1]],[4,'D → A']],again:['There are '+after.length+' components',...after]};},
  'laws-simplify':()=>{const l=['(A ∪ B) ∩ (A ∪ Bᶜ)','A ∪ (B ∩ Bᶜ)','A ∪ ∅','A'],m=['A ∩ (Aᶜ ∪ B)','(A ∩ Aᶜ) ∪ (A ∩ B)','∅ ∪ (A ∩ B)','(A ∩ B) ∪ ∅','A ∩ B'],law=(x,i)=>{const f=lawsBetween(x[i],x[i+1]);assert.equal(f.length,1);return f[0].toLowerCase()+' law';};
    return {marks:l.slice(1).flatMap((x,i)=>[[i+1,l[i]+' = '+x],[i+1,law(l,i)]]),again:m.slice(1).map((x,i)=>'= '+x+' by the '+law(m,i))};},
  'laws-refute':()=>{const env={A:[1],B:[],C:[1]},v=e=>show(setValue(e,env,[1])).replace('{}','∅');assert(equalSets('A ∖ (B ∖ C)','(A ∖ B) ∪ (A ∩ C)')&&equalSets('A ∩ (Bᶜ ∪ C)','A ∖ (B ∖ C)')&&equalSets('A ∩ (B ∩ Cᶜ)ᶜ','A ∖ (B ∖ C)')&&equalSets('A ∪ (B ∖ C)','(A ∪ B) ∖ (C ∖ A)'));
    return {marks:[[2,'A ∖ (B ∖ C) = '+v('A ∖ (B ∖ C)')+' and (A ∖ B) ∖ C = '+v('(A ∖ B) ∖ C')]],again:['It is true.']};},
  'venn-three':()=>{const s=countRegions('|A| = 40, |B| = 35, |C| = 30, |A ∩ B| = 15, |A ∩ C| = 12, |B ∩ C| = 10, |A ∩ B ∩ C| = 6'),t=countRegions('|A| = 40, |B| = 35, |C| = 32, |A ∩ B| = 15, |A ∩ C| = 12, |B ∩ C| = 10, |A ∩ B ∩ C| = 8');
    return {marks:[[2,'= '+s[6]+' in A and B only'],[2,'= '+s[5]+' in A and C only'],[2,'= '+s[3]+' in B and C only'],[3,`${s[4]} in A only, ${s[2]} in B only and ${s[1]} in C only`],[4,'= '+(s[4]+s[2]+s[1])+' for'],[5,'= '+s.union+' people'],[5,'= '+(80-s.union)+' chose none']],
      again:[`pair regions are ${t[6]}, ${t[5]} and ${t[3]}`,`single regions are ${t[4]}, ${t[2]} and ${t[1]}`,t.union+' people',(80-t.union)+' chose none']};},
  'venn-shade':()=>{const names=e=>Object.keys(regionOf).filter(k=>setValue(e,threeSets,threeSets.U).includes(String(regionOf[k])));assert(equalSets('(A ∪ C) ∖ B','(A ∖ B) ∪ (C ∖ B)')&&equalSets('(A ∪ C) ∖ B','(A ∪ C) ∩ Bᶜ'));
    assert.deepEqual(names('(A ∪ C) ∖ B').sort(),['A and C, not B','A only','C only']);assert.deepEqual(names('B ∖ (A ∩ C)').sort(),['A and B, not C','B and C, not A','B only']);return {marks:[[2,'3 regions'],[2,'A only, C only, and A and C but not B']],again:['3 regions','B only, A and B but not C, and B and C but not A']};},
  'infinite-hotel':()=>{const N=range(1,99),rooms=[...N.map(x=>2*x),...N.map(x=>2*x-1)];assert(sameSet(rooms,range(1,198))&&rooms.length===198);assert(range(1,60).every(r=>r%2?2*((r+1)/2)-1===r:2*(r/2)===r));assert.deepEqual([1,2,3].filter(r=>!N.map(x=>x+3).includes(r)),[1,2,3]);
    return {marks:[[1,'2n and put passenger n in room 2n − 1'],[4,'r/2'],[4,'(r + 1)/2']],again:['n + 3','1, 2 and 3']};},
  'infinite-integers':()=>{const l=[0,...range(1,30).flatMap(k=>[k,-k])];for(const k of range(1,30)){assert.equal(l.indexOf(k)+1,2*k);assert.equal(l.indexOf(-k)+1,2*k+1);}assert.equal(new Set(range(1,99).map(x=>x*x)).size,99);
    return {marks:[[1,l.slice(0,7).join(', ').replaceAll('-','−')],[2,'2k and −k has position 2k + 1']],again:['n²']};},
  'infinite-diagonal':()=>{for(const row of ['5','0','9','4'])assert.notEqual(diagonal([row]),row);return {marks:[[1,'4 if digit n of xₙ is 5, and 5 otherwise'],[4,'not countable']],again:['p + q','irrational']};},
  'truth-entailment':()=>{const F='(P → Q) ∧ (Q → R)',G='P → R',w=worlds('P Q R'),col=f=>w.map(x=>holds(f,x)?'T':'F').join(', '),bad=w.filter(x=>holds(G,x)&&!holds(F,x));assert(w.every(x=>!holds(F,x)||holds(G,x)));const say=x=>Object.entries(x).map(([k,v])=>k+' = '+(v?'T':'F')).join(', ');assert.equal(bad.length,2);
    return {marks:[[1,col(F)],[2,col(G)],[3,'true on '+w.filter(x=>holds(F,x)).length+' rows'],[4,say(bad[0])]],again:bad.map(say)};},
};
const byHand=['sets-proof'];
test('all 28 written questions quote the results worked out from their data',()=>{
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
