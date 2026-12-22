// Each index selects operations, proof rules, a relation or a graph structure.
// The seed only controls presentation. Keep family order and index meanings stable.
import {random,shuffled,references} from './term-questions.js';
import {identities,rename,regionsOf,regionNames} from './set-laws.js';
import {compose,fromPartition} from './structure-facts.js';

const bits=(n,i)=>(n>>i)&1;
const tf=x=>x?'T':'F';
const set=xs=>'{'+xs.join(', ')+'}';
const operators=['∧','∨','→','↔'];
function combine(i,x,y){return [x&&y,x||y,!x||y,x===y][i];}
const rows=Array.from({length:8},(_,i)=>[!bits(i,2),!bits(i,1),!bits(i,0)]);
const inputs=['P','Q','R'];
const rowName=i=>rows[i].map((value,j)=>inputs[j]+' = '+tf(value)).join(', ');
const refs=[
  ['P ↔ R',(p,q,r)=>p===r],['P → Q',(p,q)=>!p||q],
  ['Q ∧ R',(p,q,r)=>q&&r],['¬Q',(p,q)=>!q]
];
function formula(code){
  const left=code%4,right=(code>>2)%4, signs=code>>4;
  const neg=(s,i)=>bits(signs,i)?'¬'+s:s;
  const lit=inputs.map(neg);
  const inner=neg('('+lit[0]+' '+operators[left]+' '+lit[1]+')',3);
  const text=neg('('+inner+' '+operators[right]+' '+lit[2]+')',4);
  const working=[];
  const values=rows.map(row=>{
    const [p,q,r]=row.map((x,i)=>Boolean(x)!==Boolean(bits(signs,i)));
    const sub=combine(left,p,q)!==Boolean(bits(signs,3));
    const value=combine(right,sub,r)!==Boolean(bits(signs,4));
    working.push(inner+' gives '+tf(sub)+' and '+lit[2]+' gives '+tf(r)+'. The full formula gives '+tf(value)+'.');
    return value;
  });
  return {text,values,working};
}
// A fact supplies mutually exclusive statements and the working for the actual value.
function numberFact(label,value,unit=''){
  return [label+' is '+value+unit+'.',label+' is '+(value+1)+unit+'.','The computed value is '+value+unit+'.'];
}
function claims(facts,rng){
  const good=shuffled([0,1,2,3],rng).slice(0,rng()<.5?2:3);
  return shuffled(facts.map(([yes,no,why],i)=>({text:good.includes(i)?yes:no,correct:good.includes(i),why})),rng);
}
function logicTask(topic,index,rng){
  const {text,values,working}=formula(index%512);
  const [other,evalOther]=refs[Math.floor(index/512)];
  const compare=rows.map(row=>evalOther(...row));
  const positions=shuffled([0,1,2,3,4,5,6,7],rng).slice(0,4);
  const facts=positions.map(i=>{
    const value=tf(values[i]), second=tf(compare[i]), prefix=rowName(i)+' — ';
    if(topic==='Equivalence'){
      const same=value===second;
      return [prefix+(same?'the formulas have the same value.':'the formulas have different values.'),prefix+(same?'the formulas have different values.':'the formulas have the same value.'),'The two final values on this row are '+value+' and '+second+'.'];
    }
    if(topic==='Counterexamples'){
      const refutes=values[i]&&!compare[i];
      return [prefix+(refutes?'this row is a counterexample.':'this row is not a counterexample.'),prefix+(refutes?'this row is not a counterexample.':'this row is a counterexample.'),'On this row the premise is '+value+' and the conclusion is '+second+'.'];
    }
    return [prefix+'the formula is '+value+'.',prefix+'the formula is '+tf(!values[i])+'.',working[i]];
  });
  const data='T means true. F means false.\n';
  if(topic==='Equivalence')return {prompt:'For each row, do the two formulas have the same truth value? Tick the correct statements.',data:data+'First formula: '+text+'\nSecond formula: '+other,facts,explanation:'Two formulas are equivalent exactly when their columns agree on every row.'};
  if(topic==='Counterexamples')return {prompt:'Does each row give a counterexample to the argument? Tick the correct descriptions.',data:data+'Premise: '+text+'\nConclusion: '+other,facts,explanation:'A counterexample requires a true premise and a false conclusion together.'};
  return {prompt:'Which rows give the stated truth value for this formula?',data:data+'Formula: '+text,facts,explanation:'Work out the value inside the innermost brackets first. A ¬ in front of brackets reverses the value of everything inside.'};
}
const setOps=['∩','∪','∖','△'];
function setTask(index,rng,cardinality){
  const universe=[1,2,3,4,5,6,7,8];
  const sets=[[1,2,4,7],[2,3,4,6],[1,3,5,7],[2,5,6,8]];
  const names=['A','B','C','D'];
  const signs=index>>6;
  const labels=names.map((name,i)=>name+(bits(signs,i)?'ᶜ':''));
  const vals=sets.map((xs,i)=>universe.filter(v=>xs.includes(v)!==Boolean(bits(signs,i))));
  let expr=labels[0], result=vals[0];
  const steps=[];
  for(let i=1;i<4;i++){
    const op=(index>>(2*(i-1)))%4;
    result=universe.filter(v=>{
      const x=result.includes(v),y=vals[i].includes(v);
      return [x&&y,x||y,x&&!y,x!==y][op];
    });
    expr='('+expr+' '+setOps[op]+' '+labels[i]+')';
    steps.push(expr+' = '+set(result));
  }
  const data='U = '+set(universe)+'\n'+sets.map((s,i)=>names[i]+' = '+set(s)).join('    ')+'\nS = '+expr+'\nA complement (ᶜ) is taken in U. △ keeps the elements that belong to exactly one of its two sets.';
  const facts=cardinality?[result,universe.filter(v=>!result.includes(v)),result.filter(v=>sets[0].includes(v)),result.filter(v=>!sets[3].includes(v))].map((s,i)=>[...numberFact(['|S|','|Sᶜ|','|S ∩ A|','|S ∖ D|'][i],s.length).slice(0,2),'The elements counted are '+set(s)+'.']):
    shuffled(universe,rng).slice(0,4).map(v=>{const inside=result.includes(v);return [v+(inside?' ∈ S.':' ∉ S.'),v+(inside?' ∉ S.':' ∈ S.'),'The final set is '+set(result)+'.'];});
  return {prompt:cardinality?'Work out S. Which statements give the correct number of elements?':'Work out S. Which statements about its elements are true?',data,facts,explanation:steps.join('. ')+'.'};
}
const functions=[
  ['x + 2',x=>x+2],['2x',x=>2*x],['−x',x=>-x],['|x|',Math.abs],['x²',x=>x*x]
];
function functionTask(index){
  const ops=[index%5,Math.floor(index/5)%5,Math.floor(index/25)];
  const labels=['f','g','h'];
  const data=ops.map((op,i)=>labels[i]+'(x) = '+functions[op][0]).join(', ')+'. All functions map ℤ to ℤ.';
  const facts=[-2,-1,1,2].map(x=>{
    const trace=[x];for(const op of ops)trace.push(functions[op][1](trace.at(-1)));
    const value=trace.at(-1),lhs='(h ∘ g ∘ f)('+x+') = ';
    return [lhs+value+'.',lhs+(value+1)+'.','Start at '+x+'. Applying f gives '+trace[1]+', then g gives '+trace[2]+', then h gives '+value+'.'];
  });
  return {prompt:'Which values of (h ∘ g ∘ f)(x) are correct?',data,facts,explanation:'Apply f first, feed its output into g, then apply h.'};
}
const predicates=[
  ['u ≤ v',(u,v)=>u<=v],['u = v',(u,v)=>u===v],['u + v is even',(u,v)=>(u+v)%2===0],
  ['u divides v',(u,v)=>v%u===0],['|u − v| = 1',(u,v)=>Math.abs(u-v)===1],['u + v > 5',(u,v)=>u+v>5]
];
const relationRules=[];
for(const mode of [0,1,2]){
  for(let left=0;left<predicates.length;left++){
    for(let right=0;right<predicates.length;right++){
      if(left!==right && (mode===2 || left<right))relationRules.push([mode,left,right]);
    }
  }
}
function relationTask(index){
  const [mode,left,right]=relationRules[index];
  const [s,f]=predicates[left],[t,g]=predicates[right];
  const opposites=['u > v','u ≠ v','u + v is odd','u does not divide v','|u − v| ≠ 1','u + v ≤ 5'];
  const R=(u,v)=>[f(u,v)&&g(u,v),f(u,v)||g(u,v),f(u,v)&&!g(u,v)][mode];
  const X=[1,2,3,4],pairs=X.flatMap(u=>X.map(v=>[u,v]));
  const failures=[X.find(u=>!R(u,u)),pairs.find(([u,v])=>R(u,v)&&!R(v,u)),pairs.find(([u,v])=>u!==v&&R(u,v)&&R(v,u)),pairs.flatMap(([u,v])=>X.map(w=>[u,v,w])).find(([u,v,w])=>R(u,v)&&R(v,w)&&!R(u,w))];
  const names=['reflexive','symmetric','antisymmetric','transitive'];
  const holds=['Every element is related to itself.','Every pair in R also appears in reverse.',
    'No two different elements are related in both directions.','Whenever u R v and v R w, the pair (u, w) also belongs to R.'];
  function explain(i){
    const failure=failures[i];
    if(failure===undefined)return holds[i];
    if(i===0)return '('+failure+', '+failure+') is missing, so this element is not related to itself.';
    const [u,v,w]=failure;
    if(i===1)return u+' R '+v+' holds, but '+v+' R '+u+' does not.';
    if(i===2)return u+' and '+v+' are different and are related in both directions.';
    return u+' R '+v+' and '+v+' R '+w+' both hold, but '+u+' R '+w+' does not.';
  }
  const facts=names.map((name,i)=>{
    const failed=failures[i]!==undefined;
    return ['R is '+(failed?'not ':'')+name+'.','R is '+(failed?'':'not ')+name+'.',explain(i)];
  });
  return {prompt:'Which statements about the properties of R are true?',data:'For u and v in {1, 2, 3, 4}, the pair (u, v) belongs to R exactly when '+(mode===1?'at least one of these conditions holds':'both of these conditions hold')+'.\n1. '+s+'\n2. '+(mode===2?opposites[right]:t),facts,explanation:'The ordered pairs in R are '+set(pairs.filter(([u,v])=>R(u,v)).map(p=>'('+p.join(', ')+')'))+'.'};
}
// The mandatory chain makes the topological order unique. Two different shortcut
// masks therefore give non-isomorphic directed graphs, even with labels removed.
function graphTask(index,rng,task){
  const vertices=['A','B','C','D','E','F'],edges=[];
  let shortcut=0;
  for(let i=0;i<5;i++)for(let j=i+1;j<6;j++){
    if(j===i+1 || bits(index,shortcut++))edges.push([i,j]);
  }
  const arrows=edges.map(([i,j])=>vertices[i]+' → '+vertices[j]);
  const data='Vertices A–F. Arrows: '+arrows.join(', ')+'.';
  let facts,explanation,prompt;
  if(task==='degree'){
    facts=shuffled([1,2,3,4],rng).map((v,i)=>{
      const incoming=i%2===0, incident=edges.filter(e=>e[incoming?1:0]===v);
      const label='The '+(incoming?'indegree':'outdegree')+' of '+vertices[v];
      return [...numberFact(label,incident.length).slice(0,2),'Count '+incident.map(([a,b])=>vertices[a]+' → '+vertices[b]).join(', ')+'.'];});
    prompt='Which degree counts are correct for this directed graph?';explanation='For indegree count arrows entering the vertex. For outdegree count arrows leaving it.';
  }else{
    const shortest=task==='distance';
    const targets=[2,3,4,5],values=[shortest?0:1];
    for(let v=1;v<6;v++){
      const prev=edges.filter(e=>e[1]===v).map(e=>values[e[0]]);
      values.push(shortest?1+Math.min(...prev):prev.reduce((a,b)=>a+b,0));
    }
    facts=targets.map(v=>{
      const label=shortest?'The shortest path length from A to '+vertices[v]:'The number of directed paths from A to '+vertices[v];
      const pred=edges.filter(e=>e[1]===v).map(e=>e[0]);
      const why='To reach '+vertices[v]+', the last arrow must come from '+pred.map(p=>vertices[p]).join(' or ')+'. '+(shortest?'The shortest distance to any of those vertices is '+(values[v]-1)+'. Add one edge to get '+values[v]+'.':'Paths reaching those vertices give '+pred.map(p=>values[p]).join(' + ')+' = '+values[v]+' paths to '+vertices[v]+'.');
      return [...numberFact(label,values[v]).slice(0,2),why];});
    prompt=shortest?'Which shortest path lengths are correct? Count edges.':'Which counts of directed paths are correct?';explanation='Work from A towards F, recording each vertex’s value once its predecessors have been processed.';
  }
  return {prompt,data,facts,explanation};
}
function proofTask(topic,index){
  const classical=topic==='Classical reasoning', cases=topic==='Proof by cases';
  const start=classical?'¬P':'P',premises=cases?['P ∨ Z']:[], steps=[];
  let formula=start;
  // Compose three distinct rule applications. References are filled in after
  // collecting premises so all displayed citations refer to actual line numbers.
  for(const atom of ['Q','R','S']){
    const op=index%5;index=Math.floor(index/5);
    if(op===0){
      premises.push(formula+' → '+atom);
      steps.push({out:atom,rule:'→ elim',premise:premises.length});
    }else if(op===1){
      premises.push(atom);
      steps.push({out:'('+formula+' ∧ '+atom+')',rule:'∧ intro',premise:premises.length});
    }else if(op===2){
      steps.push({out:'('+formula+' ∨ '+atom+')',rule:'∨ intro'});
    }else{
      const conj='('+atom+' ∧ '+(op===3?'T':'U')+')';
      premises.push(formula+' → '+conj);
      steps.push({out:conj,rule:'→ elim',premise:premises.length},
        {out:op===3?atom:'U',rule:'∧ elim'});
    }
    formula=steps.at(-1).out;
  }
  if(cases)premises.push('Z → '+formula);
  const contradiction=classical||topic==='Negation';
  if(contradiction)premises.push('¬'+formula);
  const proof=[];
  function line(formula,reason,depth=0,start=false){
    proof.push({formula,reason,depth,start});return proof.length;
  }
  for(const prem of premises)line(prem,'premise');
  const assumption=line(start,'assumption',1,true);
  const missing=steps.length-1;
  for(const [i,step] of steps.entries()){
    const prev=proof.length;
    const refs=step.premise?[prev,step.premise]:[prev];
    line(i===missing?'[X]':step.out,step.rule+' '+refs.join(','),1);
  }
  const hole=proof.length;
  let final,rule;
  if(cases){
    const second=line('Z','assumption',1,true);
    line(formula,'→ elim '+second+','+premises.length,1);
    final=formula;rule='∨ elim 1,'+assumption+'–'+hole+','+second+'–'+proof.length;
  }else if(contradiction){
    const end=line('⊥','¬ elim '+hole+','+premises.length,1);
    final=classical?'P':'¬P';
    rule=(classical?'contra (classical)':'¬ intro')+' '+assumption+'–'+end;
  }else{
    final='P → '+formula;rule='→ intro '+assumption+'–'+hole;
  }
  line(final,'[rule]');
  const last=steps.at(-1), prev=proof[hole-2].formula;
  let missingReason;
  if(last.rule==='→ elim'){
    missingReason='Line '+(hole-1)+' gives '+prev+'. Line '+last.premise+' gives '+premises[last.premise-1]+'. Applying that implication gives '+formula+'.';
  }else if(last.rule==='∧ intro'){
    missingReason='Join '+prev+' from line '+(hole-1)+' and '+premises[last.premise-1]+' from line '+last.premise+' to get '+formula+'.';
  }else if(last.rule==='∨ intro'){
    missingReason='Line '+(hole-1)+' gives '+prev+', the left side of '+formula+'. Disjunction introduction gives the whole disjunction.';
  }else{
    missingReason='Line '+(hole-1)+' gives '+prev+'. Conjunction elimination lets you take '+formula+' from it.';
  }
  const facts=[
    ['[X] is '+formula+'.','[X] is ¬'+formula+'.',missingReason],
    ['The final justification is '+rule+'.','The final justification is ∧ elim '+hole+'.','The rule discharging the indicated box or boxes is '+rule+'.'],
    ['Line '+assumption+' is in scope at line '+hole+'.','Line '+assumption+' is already out of scope at line '+hole+'.','Both lines lie in the same open box.'],
    ['Line '+hole+' cannot be copied directly outside its box.','Line '+hole+' can be copied directly outside its box.','Its derivation uses the temporary assumption at line '+assumption+'.']
  ];
  return {prompt:'Which statements about the missing steps and the lines you may use are true?',data:'[X] is the missing formula on line '+hole+'. [rule] is the missing justification on line '+proof.length+'.',facts,proof,explanation:'The successive formulas inside the first box are '+[start,...steps.map(s=>s.out)].join(', ')+'. The last line uses '+rule+'.'};
}
function formalTask(index){
  const symbols=['○','◆','□'];
  const initial='A';
  let available=[initial];
  const rules=[];
  for(let i=0;i<3;i++){
    const op=index%3;index=Math.floor(index/3);
    const s=symbols[i];
    rules.push(['add '+s+' at the start','add '+s+' at the end','write the whole string twice in a row'][op]);
    available=[...new Set([...available,...available.map(x=>[s+x,x+s,x+x][op])])];
  }
  // Near misses use the same alphabet and differ in order or multiplicity.
  const final=available.at(-1);
  const misses=[...new Set([final.split('').reverse().join(''),final+'A','A'+final,final+final,final+'AA',final+'AAA'])].filter(x=>!available.includes(x));
  const candidates=[available[1],final,...misses.slice(0,2)];
  return {prompt:'Which statements about the strings you can make are true?',data:'Start with A. Read the steps in order. At each step, either follow the instruction once or skip it.\n'+rules.map((rule,i)=>(i+1)+'. '+rule).join('\n'),
    facts:candidates.map(v=>{const ok=available.includes(v);return [v+(ok?' is reachable.':' is unreachable.'),v+(ok?' is unreachable.':' is reachable.'),'The reachable strings after all three choices are '+available.join(', ')+'.'];}),
    explanation:'At each stage keep every current string and also add the result of applying the next instruction to it.'};
}
// A tree with a single branch vertex is determined up to isomorphism by
// the unordered lengths of its arms. List each small shape just once.
const trees=[];
for(let a=1;a<=3;a++)for(let b=a;b<=3;b++)for(let c=b;c<=4;c++){
  trees.push([a,b,c]);
  for(let d=c;d<=4;d++)trees.push([a,b,c,d]);
}
function treeTask(index){
  const arms=trees[index];
  const edges=arms.reduce((a,b)=>a+b,0);
  const longest=arms.at(-1)+arms.at(-2);
  const facts=[
    [...numberFact('The number of vertices',edges+1).slice(0,2),'Count the centre once and one further vertex for each edge along an arm.'],
    [...numberFact('The number of leaves',arms.length).slice(0,2),'Exactly the far end of each arm has degree one.'],
    [...numberFact('The longest simple path length',longest).slice(0,2),'Join the tips of the two longest arms through the centre.'],
    [...numberFact('The degree sum',2*edges).slice(0,2),'Every one of the '+edges+' edges contributes two.']
  ];
  return {prompt:'Which counts describe this undirected tree?',data:'Draw a central vertex with '+arms.length+' arms. The arms contain '+arms.join(', ')+' edges respectively. They meet only at the centre.',facts,explanation:'Sketch one arm at a time. The graph is connected and acyclic.'};
}
// Weeks 8 and 9: set laws, three-circle regions, partitions and composition.
const orders=['ABC','ACB','BAC','BCA','CAB','CBA'].map(o=>({A:o[0],B:o[1],C:o[2]}));
function identityTask(index,rng){
  const names=orders[Math.floor(index/identities.length)],first=index%identities.length;
  const chosen=[identities[first],...shuffled(identities.filter((_,i)=>i!==first),rng).slice(0,3)];
  const claims=shuffled(chosen.map(([good,bad,why])=>{const holds=rng()<.5;return {text:rename(holds?good:bad,names),holds,why:rename(why,names)};}),rng);
  return {prompt:'A, B and C are any subsets of U. Which statements about these claims are true?',data:claims.map((c,i)=>'Claim '+(i+1)+': '+c.text).join('\n'),
    facts:claims.map((c,i)=>{const yes='Claim '+(i+1)+' is true for all sets.',no='Claim '+(i+1)+' is false for some sets.';return c.holds?[yes,no,c.why]:[no,yes,c.why];}),
    explanation:'Rewrite each difference as an intersection with a complement, or test both sides on each region of a three-circle Venn diagram.'};
}
const vennForms=[];
for(const e of ['A ∩ (B ∪ C)','(A ∪ B) ∖ C','A ∖ (B ∪ C)','(A ∩ B) ∪ C','(A ∩ B) ∖ C','A ∪ (B ∩ C)','Aᶜ ∩ (B ∪ C)','(A △ B) ∖ C','(A ∩ B)ᶜ ∩ C','(A ∖ B) ∪ C','A ∪ (B ∖ C)','(A ∪ B)ᶜ ∪ C'])for(const o of orders){
  const text=rename(e,o),key=regionsOf(text).join();
  if(!vennForms.some(f=>f.key===key))vennForms.push({text,key});
}
function regionTask(index,rng){
  const {text}=vennForms[index],inside=regionsOf(text);
  return {prompt:'Where does S lie on a three-circle Venn diagram? Which statements are true?',data:'S = '+text,
    facts:shuffled([0,1,2,3,4,5,6,7],rng).slice(0,4).map(n=>{const name='The region “'+regionNames[n]+'”',yes=name+' is part of S.',no=name+' is outside S.';return inside.includes(n)?[yes,no,'Substituting “in” or “not in” for each set makes the expression hold here.']:[no,yes,'Substituting “in” or “not in” for each set makes the expression fail here.'];}),
    explanation:'S consists of these regions: '+inside.map(n=>regionNames[n]).join('; ')+'.'};
}
// Every way to split {1, 2, 3, 4, 5} into blocks, apart from the two extremes.
let splits=[[]];
for(const x of ['1','2','3','4','5'])splits=splits.flatMap(p=>[...p.map((b,i)=>p.map((c,j)=>i===j?[...c,x]:c)),[...p,[x]]]);
splits=splits.filter(p=>p.length>1&&p.length<5);
function partitionTask(index,rng){
  const blocks=splits[index],pairs=fromPartition(blocks),[a,b]=shuffled(['1','2','3','4','5'],rng),mine=blocks.find(c=>c.includes(a)),same=mine.includes(b);
  const other=mine.length>1?mine.filter(x=>x!==a):[...mine,b].sort();
  return {prompt:'x ∼ y means that x and y are in the same block. Which statements are true?',data:'X = {1, 2, 3, 4, 5}\nBlocks: '+blocks.map(set).join(', '),
    facts:[
      [...numberFact('The number of ordered pairs in ∼',pairs.length).slice(0,2),'Add the squares of the block sizes: '+blocks.map(c=>c.length+'²').join(' + ')+' = '+pairs.length+'.'],
      [...numberFact('The number of equivalence classes',blocks.length).slice(0,2),'There is one class for each block.'],
      ['['+a+'] = '+set(mine),'['+a+'] = '+set(other),'The class of '+a+' is the whole block that contains it.'],
      same?[a+' ∼ '+b,'['+a+'] and ['+b+'] are different classes.','They are in the same block.']:['['+a+'] and ['+b+'] have no common element.',a+' ∼ '+b,'They are in different blocks.']],
    explanation:'The blocks of a partition are the classes of its equivalence relation.'};
}
const cells=['11','12','13','21','22','23','31','32','33'];
const triples=cells.flatMap((a,i)=>cells.slice(i+1).flatMap((b,j)=>cells.slice(i+j+2).map(c=>[a,b,c])));
const pairText=p=>'('+p[0]+', '+p[1]+')';
function compositionTask(index,rng){
  const R=triples[index%84],S=triples[(Math.floor(index/84)*7+index%84)%84],result=compose(R,S);
  return {prompt:'R and S are relations on {1, 2, 3}. R acts first in S ∘ R. Which statements are true?',data:'R = '+set(R.map(pairText))+'\nS = '+set(S.map(pairText)),
    facts:shuffled(cells,rng).slice(0,4).map(p=>{const yes=pairText(p)+' ∈ S ∘ R',no=pairText(p)+' ∉ S ∘ R',via=['1','2','3'].find(y=>R.includes(p[0]+y)&&S.includes(y+p[1]));return via?[yes,no,'R contains '+pairText(p[0]+via)+' and S contains '+pairText(via+p[1])+'.']:[no,yes,'No middle element y has '+'('+p[0]+', y) in R and (y, '+p[1]+') in S.'];}),
    explanation:'S ∘ R = '+(result.length?set(result.map(pairText)):'∅')+'. Follow R first, then S.'};
}
// Family lengths count structures. Seeded changes in option order or sampled rows
// do not contribute to these totals. Ranges are append-only for saved attempts.
export const families=[
  ['Truth tables',512,(i,r)=>logicTask('Truth tables',i,r)],
  ['Equivalence',2048,(i,r)=>logicTask('Equivalence',i,r)],
  ['Counterexamples',2048,(i,r)=>logicTask('Counterexamples',i,r)],
  ['Sets',1024,(i,r)=>setTask(i,r,false)],['Sets',1024,(i,r)=>setTask(i,r,true)],
  ['Functions',125,functionTask],['Relations',relationRules.length,relationTask],
  ...['degree','distance','paths'].map(task=>['Directed graphs',1024,(i,r)=>graphTask(i,r,task)]),
  ...['Box proofs','Proof by cases','Negation','Classical reasoning'].map(topic=>[topic,125,i=>proofTask(topic,i)]),
  ['Formal deduction',27,formalTask],['Graphs',trees.length,treeTask],
  ['Sets',identities.length*orders.length,identityTask],['Sets',vennForms.length,regionTask],
  ['Relations',splits.length,partitionTask],['Relations',1008,compositionTask]
];
export function patternQuestion(family,index,seed){
  const [topic,,build]=families[family];
  const rng=random(seed);
  const {facts,proof=[],...question}=build(index,rng);
  const options=claims(facts,rng);
  return {...question,topic,proof,options,choices:options.map(o=>o.text),reading:references[topic]??'Course lecture material on formal deduction.'};
}
