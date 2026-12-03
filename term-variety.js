import {families,patternQuestion} from './term-patterns.js';
import {makeMultiPaper} from './term-multi.js';
import {random,shuffled,references} from './term-questions.js';

// Stable indices identify tasks before questions or choices are shuffled. Append new
// templates at the end so saved plans continue to identify their original questions.
const topics=['Truth tables','Truth tables','Equivalence','Counterexamples','Counterexamples','Formal deduction','Box proofs','Proof by cases','Negation','Classical reasoning','Classical reasoning','Box proofs','Proof by cases','Equivalence','Sets','Sets','Relations','Functions','Graphs','Directed graphs'];
const extraTopics=['Truth tables','Truth tables','Equivalence','Counterexamples','Counterexamples','Formal deduction','Box proofs','Proof by cases','Negation','Classical reasoning','Classical reasoning','Box proofs','Proof by cases','Equivalence','Sets','Sets','Relations','Functions','Graphs','Directed graphs','Functions','Relations','Graphs','Directed graphs','Sets','Truth tables','Box proofs'];
const bankTopics=[...topics,...extraTopics];
const groups=bankTopics.map((topic,id)=>({topic,start:id,size:1}));
let total=bankTopics.length;
for(const [topic,size] of families){
  groups.push({topic,start:total,size});
  total+=size;
}
export const templateCount=total;
function groupOf(id){
  return groups.find(g=>id>=g.start && id<g.start+g.size);
}
export const originalPlan=topics.map((_,i)=>i);
export function validPlan(plan){
  return Array.isArray(plan) && plan.length===20 && new Set(plan).size===20 &&
    plan.every((id,i)=>Number.isInteger(id) && id>=0 && id<templateCount &&
      topics.slice(i<14?0:14,i<14?14:20).includes(groupOf(id).topic)) &&
    topics.every(t=>plan.filter(id=>groupOf(id).topic===t).length===topics.filter(x=>x===t).length);
}
export function choosePlan(seed,previous=[]){
  const rng=random(seed^0x21f763de);
  const recent=new Set(previous.map(groupOf));
  const used=new Set();
  const picked=topics.map(topic=>{
    const candidates=groups.filter(g=>g.topic===topic && !used.has(g));
    const fresh=candidates.filter(g=>!recent.has(g));
    const pool=fresh.length?fresh:candidates;
    const group=pool[Math.floor(rng()*pool.length)];
    used.add(group);
    return group.start+Math.floor(rng()*group.size);
  });
  return [...shuffled(picked.slice(0,14),rng),...shuffled(picked.slice(14),rng)];
}
export function makeVariedPaper(seed,plan){
  const bank=makeMultiPaper(seed,true);
  const rng=random(seed^0xa572ba13);
  const pick=xs=>xs[Math.floor(rng()*xs.length)];
  const int=(lo,hi)=>lo+Math.floor(rng()*(hi-lo+1));
  const [p,q,r]=shuffled(pick([['P','Q','R'],['A','B','C'],['X','Y','Z']]),rng);
  const k=int(2,6), n=int(k+1,k+10);
  const box=(formula,reason,depth=0,start=false)=>({formula,reason,depth,start});
  const add=(topic,prompt,data,claims,explanation,proof=[])=>{
    if(topic!==bankTopics[bank.length])throw Error('Question bank topic mismatch');
    const options=shuffled(claims.map(([text,correct,why])=>({text,correct,why})),rng);
    bank.push({topic,prompt,data,options,choices:options.map(o=>o.text),proof,explanation,reading:references[topic]??'Course lecture material on formal deduction.'});
  };
  const rows=[[true,true],[true,false],[false,true],[false,false]];
  const tf=b=>b?'T':'F';
  const row=([x,y])=>p+' = '+tf(x)+', '+q+' = '+tf(y);
  const [form,evaluate]=pick([
    [p+' ↔ '+q,(x,y)=>x===y],['¬('+p+' ↔ '+q+')',(x,y)=>x!==y],
    [p,x=>x],['¬'+q,(_,y)=>!y]]);
  add('Truth tables','On which rows is the formula false?',form,
    rows.map(pair=>[row(pair),!evaluate(...pair),'The final value on this row is '+tf(evaluate(...pair))+'.']),
    'Substitute each pair of truth values into the displayed formula.');
  const operator=pick(['∧','∨','→']);
  const op=(x,y)=>operator==='∧'?x&&y:operator==='∨'?x||y:!x||y;
  add('Truth tables','Which proposed entries in the final column are correct?',p+' '+operator+' ¬'+q,
    rows.map(([x,y],i)=>{const value=op(x,!y),guess=i%2===0?value:!value;return [row([x,y])+' gives '+tf(guess),guess===value,'After negation the inputs are '+tf(x)+' and '+tf(!y)+', giving '+tf(value)+'.'];}),
    'Negate the second letter before combining the values.');
  const deMorgan=pick(['∧','∨']),dual=deMorgan==='∧'?'∨':'∧';
  add('Equivalence','Which formulas have the same truth value as the given expression on every row?', '¬('+p+' '+deMorgan+' '+q+')',[
    ['¬'+p+' '+dual+' ¬'+q,true,'De Morgan’s law switches the connective and negates both operands.'],
    ['¬('+q+' '+deMorgan+' '+p+')',true,'Swapping the operands inside these brackets preserves their value.'],
    ['¬'+p+' '+deMorgan+' ¬'+q,false,'Set the letters to different truth values to separate the columns.'],
    [p+' '+deMorgan+' '+q,false,'This is the formula inside the negation.']], 'Compare the columns or apply De Morgan’s law.');
  add('Counterexamples','On which rows is the premise true and the conclusion false?',p+' ∨ '+q+' ⊢ '+p+' ∧ '+q,
    rows.map(pair=>{const [x,y]=pair;return [row(pair),x!==y,'The premise is '+tf(x||y)+' and the conclusion is '+tf(x&&y)+'.'];}),
    'Look for a true premise and a false conclusion on the same row.');
  add('Counterexamples','Which changes would make the argument valid? Consider each change separately.',p+' → '+q+', '+q+' ⊢ '+p,[
    ['Add '+q+' → '+p+' as a premise.',true,'Apply the added implication to the given consequent.'],
    ['Replace the conclusion with '+q+'.',true,'That conclusion is already a premise.'],
    ['Add '+p+' ∨ '+q+' as a premise.',false,row([false,true])+' still refutes it.'],
    ['Repeat the first premise.',false,'Repeating a premise leaves every counterexample available.']], 'Try the original counterexample again after each change.');
  add('Formal deduction','Which strings can be built from the starting string?', 'Start with '+p+'. Each move either appends '+q+' or doubles the entire current string.',[
    [p+q+p+q,true,'Append once, then double.'],[p+p+q,true,'Double first, then append.'],
    [q+p,false,'Every obtainable string starts with '+p+'.'],[p+p+p,false,'Without appending, its length is a power of two. An appended letter can never disappear.']], 'Track the first letter and what happens to existing letters after each move.');
  add('Box proofs','Which statements about the missing formula on line 3 and the rule on line 4 are true?', 'Goal: '+r,[
    [q+' belongs on line 3.',true,'Extract the right conjunct of line 1.'],
    ['Line 4 can use → elim 3,2.',true,'Line 3 supplies '+q+'. Line 2 supplies '+q+' → '+r+'.'],
    [p+' is sufficient on line 3 to apply line 2.',false,'The antecedent of line 2 is '+q+'.'],
    ['Line 4 must open an assumption box.',false,'Both inputs for implication elimination are already available.']], 'Match the antecedent to a complete earlier line.',
    [box(p+' ∧ '+q,'premise'),box(q+' → '+r,'premise'),box('[I]','∧ elim 1'),box(r,'[rule]')]);
  add('Proof by cases','How can the first case reach the stated goal?',p+' ∨ '+q+', ¬'+p+' ⊢ '+q,[
    ['Assume '+p+' in the first case.',true,'The first branch takes the left disjunct.'],
    ['Derive ⊥ there, then infer '+q+'.',true,'The branch assumption contradicts the second premise.'],
    ['Use ⊥ as the common conclusion of the two cases.',false,'The second branch supplies '+q+' and has no contradiction.'],
    ['Copy the first branch’s contradiction into the second branch.',false,'The first assumption is out of scope there.']], 'From a contradiction inside a case you can derive the common goal there.');
  add('Negation','Which steps can you use to prove the conclusion by negation introduction?',p+' → '+q+', ¬'+q+' ⊢ ¬'+p,[
    ['Assume '+p+' to open the box.',true,'Negation introduction requires a contradiction under this assumption.'],
    ['Infer '+q+' inside the box.',true,'Apply the implication premise to the assumption.'],
    ['Discharge the box to conclude '+p+'.',false,'Negation introduction yields the negation of its assumption.'],
    ['Copy ⊥ outside the box.',false,'The contradiction depends on the assumption.']], 'Derive both a formula and its negation, then close the box.');
  add('Classical reasoning','Which statements describe a classical proof of the displayed goal?', 'Premise: ¬¬('+p+' ∨ '+q+'). Goal: '+p+' ∨ '+q+'.',[
    ['Assume ¬('+p+' ∨ '+q+') in a new box.',true,'This is the negation of the entire goal.'],
    ['The premise contradicts that assumption.',true,'The premise negates exactly the assumed formula.'],
    ['Conclude '+p+' by choosing the first disjunct.',false,'A proof of a disjunction does not identify its first disjunct as true.'],
    ['Negation introduction on that box gives the goal directly.',false,'It gives the double negation of the goal.']], 'Check the whole formula discharged by the classical rule.');
  add('Classical reasoning','Which sequents can be proved without the classical contradiction rule?', 'Use constructive introduction and elimination rules.',[
    [p+' ∧ ¬'+p+' ⊢ '+q,true,'Extract both conjuncts, derive ⊥ and use contradiction elimination.'],
    [p+' ⊢ '+p+' ∨ ¬'+p,true,'Introduce the disjunction from its left side.'],
    ['⊢ '+p+' ∨ ¬'+p,false,'Excluded middle for an arbitrary atom requires a classical principle.'],
    [p+' ∨ '+q+' ⊢ '+q,false,row([true,false])+' refutes this even classically.']], 'Check whether the premises already support a constructive derivation.');
  add('Box proofs','Which steps can you take when closing this box or working after it?', 'Use → intro to close the box immediately after line 3. For each proposed copy, decide whether its source line is still available after the box closes.',[
    [p+' → '+q+' by → intro 2–3',true,'This discharges the assumption at line 2.'],
    [q+' ∧ '+r+' by copying line 1',true,'Line 1 is a premise outside the box. You can still copy it after closing the box.'],
    [p+' by copying line 2',false,'The temporary assumption is out of scope.'],
    [q+' by copying line 3',false,'Line 3 lies inside the closed box.']], 'Check the cited line as well as the proposed formula.',
    [box(q+' ∧ '+r,'premise'),box(p,'assumption',1,true),box(q,'∧ elim 1',1)]);
  add('Proof by cases','Which extra premises would let you prove the goal in the second case? Try each one on its own.',p+' ∨ '+q+', '+p+' → '+r+' ⊢ '+r,[
    [q+' → '+r,true,'Apply this implication to the second assumption.'],
    [r+' ∧ '+q,true,'The left conjunct supplies the goal directly.'],
    [r+' → '+q,false,'An implication cannot be applied backwards.'],
    [p+' → '+q,false,'With only '+q+' true, all premises hold and the goal fails.']], 'Test each addition separately under the branch assumption.');
  add('Equivalence','Which formulas express that exactly one letter is true?', 'Use '+p+' and '+q+'.',[
    ['¬('+p+' ↔ '+q+')',true,'The letters have different truth values.'],
    ['('+p+' ∨ '+q+') ∧ ¬('+p+' ∧ '+q+')',true,'At least one holds and they cannot both hold.'],
    [p+' ∨ '+q,false,'This also accepts the row TT.'],
    ['¬('+p+' ∧ '+q+')',false,'This also accepts the row FF.']], 'Exactly one means the final column accepts TF and FT only.');
  add('Sets','Which counts follow from these two sets?', 'A has '+n+' members, B has '+(n+k)+' members, and their intersection has '+k+' members.',[
    ['|A ∪ B| = '+(2*n),true,'Add both sizes and subtract the overlap once.'],
    ['|B ∖ A| = '+n,true,'Subtract the overlap from the size of B.'],
    ['|A ∖ B| = '+n,false,'The shared members must also be removed from A.'],
    ['A and B are disjoint.',false,'The given overlap is positive.']], 'Draw the overlap first, then fill the two exclusive regions.');
  const size=int(2,6);
  add('Sets','Which statements hold for the power set?', 'A = {1, …, '+size+'}. Write ℘(A) for the set of all subsets of A.',[
    ['|℘(A)| = '+2**size,true,'Each element can independently be included or omitted.'],
    ['∅ ∈ ℘(A)',true,'The empty set is a subset of every set.'],
    ['{'+(size+1)+'} ∈ ℘(A)',false,'Its only element is outside A.'],
    ['Every member of ℘(A) has '+size+' elements.',false,'The empty subset has zero elements.']], 'Test membership of the power set by checking whether the proposed member is a subset.');
  add('Relations','Which numbers belong to the indicated equivalence class?', 'On ℤ, two integers are related if their difference is divisible by '+k+'. Consider the class of '+n+'.',
    [n-k,n+2*k,n+1,n-k-1].map(v=>[String(v),(v-n)%k===0,'The difference from '+n+' is '+(v-n)+'.']),
    'Subtract the representative and test for a multiple of the modulus.');
  add('Functions','Which calculations apply the functions in the stated order?', 'Over ℤ, f(x) = x + '+k+' and g(x) = 2x. Evaluate at '+n+'.',[
    ['(g ∘ f)('+n+') = '+(2*(n+k)),true,'Double the result of adding '+k+'.'],
    ['(f ∘ g)('+n+') = '+(2*n+k),true,'Double first, then add '+k+'.'],
    ['(g ∘ f)('+n+') = '+(2*n+k),false,'This applies the functions in reverse order.'],
    ['The two compositions agree at this input.',false,'Their values differ by '+k+'.']], 'Rewrite (g ∘ f)(x) as g(f(x)).');
  add('Graphs','Which counts follow after cutting one edge of this tree?', 'A tree on '+(n+k)+' vertices splits into two components, one with '+k+' vertices.',[
    ['The other component has '+(n-1)+' edges.',true,'It is a tree on '+n+' vertices.'],
    ['The original tree has '+(n+k-1)+' edges.',true,'A tree has one fewer edge than vertices.'],
    ['The component on '+k+' vertices has degree sum '+(2*k)+'.',false,'Its '+(k-1)+' edges contribute twice each.'],
    ['The cut removes two vertices.',false,'Only the edge is removed.']], 'Apply the tree edge count separately to each component.');
  const [a,b,c,d]=shuffled(['H','J','K','M'],rng);
  add('Directed graphs','Which vertices are reachable from '+a+'?', 'Arrows: '+a+' → '+b+', '+b+' → '+a+', '+c+' → '+b+', '+d+' → '+c+'. Count paths of length zero.',
    [a,b,c,d].map((v,i)=>[v,i<2,['The starting vertex is reached in zero steps.','There is a direct arrow from the start.','No arrow leaves the first two vertices for this one.','No arrow enters this vertex.'][i]]),
    'Trace outgoing arrows from each newly reached vertex.');
  add('Functions','Which statements describe the inverse image?', 'f(x) = x² on ℤ. Consider all inputs mapping to '+n*n+'.',[
    [n+' is an input in the inverse image.',true,'Its square is the target.'],[(-n)+' is also in the inverse image.',true,'Squaring a negative gives the same positive square.'],
    ['The inverse image contains a single input.',false,'Both signs give a solution.'],['0 is in the inverse image.',false,'Its square is zero.']], 'Solve x² equal to the target over the stated domain.');
  add('Relations','Which pairs must be added to make this relation symmetric?', 'R = {('+a+', '+b+'), ('+b+', '+c+'), ('+a+', '+a+')} on {'+[a,b,c].join(', ')+'}.',[
    ['('+b+', '+a+')',true,'Reverse the first pair.'],['('+c+', '+b+')',true,'Reverse the second pair.'],
    ['('+a+', '+c+')',false,'Its reverse does not occur in R.'],['('+c+', '+c+')',false,'Symmetry does not require every loop.']], 'Check whether each existing pair has its reverse.');
  add('Graphs','Which changes to this path produce a tree?', 'Path: '+[a,b,c,d].join(' — ')+'. Apply each change separately.',[
    ['Delete the endpoint '+a+' and its incident edge.',true,'The remaining path is connected and acyclic.'],
    ['Attach one new vertex by a single edge to '+b+'.',true,'A new leaf keeps the graph connected without making a cycle.'],
    ['Add an edge between '+a+' and '+d+'.',false,'The extra edge closes a cycle.'],
    ['Delete only the middle edge.',false,'This disconnects the graph.']], 'Test both connectedness and absence of cycles.');
  add('Directed graphs','Which changes create a directed cycle?', 'Start with '+a+' → '+b+' → '+c+' → '+d+'. Add one arrow at a time.',[
    [c+' → '+a,true,'It closes the path through the first three vertices.'],[d+' → '+b,true,'It closes the path through the last three vertices.'],
    [a+' → '+c,false,'All arrows still point forward along the ordering.'],[b+' → '+d,false,'There is no return route.']], 'Check whether the target can already reach the source.');
  add('Sets','Which ordered pairs lie in A × B?', 'A = {'+n+', '+(n+1)+'}, B = {'+(n+2)+', '+(n+3)+'}.',
    [[n,n+2],[n+1,n+3],[n+2,n],[n,n+1]].map(([x,y])=>['('+x+', '+y+')',x<n+2 && y>=n+2,'Check '+x+' in A and '+y+' in B in that order.']),
    'The first coordinate must come from A and the second from B.');
  add('Truth tables','Which rows satisfy both constraints?',p+' ∨ '+q+' must be true and '+p+' ∧ '+q+' must be false.',
    rows.map(pair=>[row(pair),pair[0]!==pair[1],'The disjunction is '+tf(pair[0]||pair[1])+' and the conjunction is '+tf(pair[0]&&pair[1])+'.']),
    'Evaluate both constraints on the same row.');
  add('Box proofs','Which justifications work for the final line?', 'The proposed conclusion is the same as the premise on line 1.',[
    ['Copy line 1.',true,'The premise is still available.'],['Apply ∧ elim to line 3.',true,'Its right conjunct is the goal.'],
    ['Apply → intro to lines 2–3.',false,'There is no assumption box here.'],['Use ∧ intro on lines 1 and 2.',false,'That would produce a conjunction.']], 'Check both the rule and its resulting formula.',
    [box(p,'premise'),box(q,'premise'),box(q+' ∧ '+p,'∧ intro 2,1'),box(p,'[rule]')]);
  return plan.map(id=>{
    if(id<bank.length)return bank[id];
    const group=groupOf(id);
    return patternQuestion(groups.indexOf(group)-bank.length,id-group.start,seed^Math.imul(id,2654435761));
  });
}
