import {random,shuffled,references} from './term-questions.js';

const truth = (x,y) => !x || y;
const rows = [[true,true],[true,false],[false,true],[false,false]];
const tf = x => x?'T':'F';
const set = xs => '{'+xs.join(', ')+'}';
const yes=(text,why)=>({text,why,correct:true});
const no=(text,why)=>({text,why,correct:false});
const line=(formula,reason,depth=0,start=false)=>({formula,reason,depth,start});

export function multiMarks(q,picks) {
  if (!picks?.length) return 0;
  const right=picks.filter(i=>q.options[i].correct).length;
  const total=q.options.filter(o=>o.correct).length;
  const wrong=q.options.length-total;
  return 5*Math.max(0,(right*wrong-(picks.length-right)*total)/(total*wrong));
}

export function makeMultiPaper(seed, ordered=false) {
  const rng=random(seed);
  const mix=xs=>shuffled(xs,rng);
  const pick=xs=>xs[Math.floor(rng()*xs.length)];
  const logic=[],structures=[];
  let section=logic;
  function add(topic,prompt,data,options,explanation,proof=[]) {
    // Keep both true and false alternatives even when a larger pool is sampled.
    const good=mix(options.filter(o=>o.correct)), bad=mix(options.filter(o=>!o.correct));
    const length=Math.min(options.length,pick([4,5]));
    const nGood=Math.max(length-bad.length,Math.min(good.length,length-1,pick([2,3])));
    const nBad=length-nGood;
    const chosen=mix([...good.slice(0,nGood),...bad.slice(0,nBad)]);
    section.push({topic,prompt,data,proof,options:chosen,choices:chosen.map(o=>o.text),explanation,reading:references[topic]??'Course lecture material on formal deduction and rules of inference.'});
  }
  const [a,b,c]=mix(pick([['P','Q','R'],['A','B','C'],['J','K','L']]));
  const assignment=([x,y])=>`${a} = ${tf(x)}, ${b} = ${tf(y)}`;
  const imp=`${a} → ${b}`, conv=`${b} → ${a}`;
  // Each mask uses the same TT, TF, FT, FF ordering as the displayed row labels.
  const forms=[
    [`${a} ∧ ${b}`,(x,y)=>x&&y],[`${a} ∨ ${b}`,(x,y)=>x||y],
    [imp,truth],[conv,(x,y)=>truth(y,x)],
    [`¬${a} ∨ ${b}`,(x,y)=>!x||y],[`¬(${a} ∧ ¬${b})`,(x,y)=>!(x&&!y)],
    [`¬${b} → ¬${a}`,(x,y)=>truth(!y,!x)],
    [`${a} ∧ ¬${b}`,(x,y)=>x&&!y],[`¬(${imp})`,(x,y)=>!truth(x,y)],
    [`¬(¬${a} ∨ ${b})`,(x,y)=>!(!x||y)],[`¬(${a} ↔ ${b})`,(x,y)=>x!==y],
    [`(${imp}) ∨ (${conv})`,(x,y)=>truth(x,y)||truth(y,x)],
    [`(${a} ∧ ¬${b}) → ¬${b}`,(x,y)=>truth(x&&!y,!y)],
    [`¬(${a} ∨ ${b}) → ¬${a}`,(x,y)=>truth(!(x||y),!x)]
  ];
  const mask=fn=>rows.map(row=>tf(fn(...row))).join('');
  const witness=(row,fn)=>`${assignment(row)} gives ${tf(fn(...row))}.`;
  add('Truth tables','Which formulas are true on every row?',`Use both truth values for ${a} and ${b}.`,
    forms.map(([s,fn])=>{const fail=rows.find(row=>!fn(...row));return fail?no(s,witness(fail,fn)):yes(s,'Its final column is T, T, T, T.');}),
    'To rule out a tautology, find one row where the whole formula is false.');
  const row=pick(rows);
  add('Truth tables','Which formulas evaluate to true on this row?',assignment(row),
    forms.filter(([,fn])=>mask(fn)!=='TTTT').map(([s,fn])=>({text:s,correct:fn(...row),why:`Substituting ${tf(row[0])} for ${a} and ${tf(row[1])} for ${b} gives ${tf(fn(...row))}.`})),
    'Work from the innermost brackets outwards. An implication fails exactly when its input is true and its conclusion false.');
  const target=pick([forms[2],forms[7]]);
  add('Equivalence','Which expressions have the same truth table as the target?',`Target: ${target[0]}. Row order: ${a}, ${b} = TT, TF, FT, FF.`,
    forms.filter(item=>item!==target).map(([s,fn])=>{const diff=rows.find(r=>fn(...r)!==target[1](...r));return diff?no(s,`${assignment(diff)} gives ${tf(fn(...diff))} here and ${tf(target[1](...diff))} for the target.`):yes(s,`Both final columns are ${mask(fn)}.`);}),
    'Equivalent formulas agree on every row in the same row order.');
  const inferences=[
    [`${imp}, ¬${b} ⊢ ¬${a}`,(x,y)=>truth(x,y)&&!y,x=>!x],
    [`${a} ↔ ${b}, ${b} ⊢ ${a}`,(x,y)=>x===y&&y,x=>x],
    [`${a} ∧ ${b} ⊢ ${conv}`,(x,y)=>x&&y,(x,y)=>truth(y,x)],
    [`${a} ∨ ${b}, ${imp} ⊢ ${a}`,(x,y)=>(x||y)&&truth(x,y),x=>x],
    [`${conv}, ¬${b} ⊢ ¬${a}`,(x,y)=>truth(y,x)&&!y,x=>!x],
    [`${imp} ⊢ ${conv}`,truth,(x,y)=>truth(y,x)]
  ];
  add('Counterexamples','Which sequents are classically valid?','The expressions before ⊢ are premises. The expression after it is the conclusion.',
    inferences.map(([s,p,g])=>{const fails=rows.find(r=>p(...r)&&!g(...r));return fails?no(s,`${assignment(fails)} makes the premises true and the conclusion false.`):yes(s,`The conclusion holds on every premise-true row: ${rows.filter(r=>p(...r)).map(assignment).join(' or ')}.`);}),
    'A single counterexample refutes validity. Ignore rows on which any premise is false.');
  add('Counterexamples','Which statements about counterexamples to this argument are true?',`${imp}, ${c} ⊢ ${b}`,
    [yes(`${a} = F, ${b} = F, ${c} = T refutes it.`, 'Both premises hold while the conclusion is false.'),
     yes('A true conclusion on one row is compatible with an invalid argument.','Validity requires all rows with true premises to have a true conclusion.'),
     yes(`Every counterexample has ${c} = T.`,`${c} is a premise.`),
     no(`Every row with ${b} = F refutes it.`,`If ${c} = F, a premise fails.`),
     no(`Setting ${a} = T and ${b} = F gives a counterexample.`,`That makes ${imp} false.`)],
     'Write one column per premise and one for the conclusion.');
  add('Formal deduction','Which expressions can you build using only these two rules?',`Start with ${a} and ${b}. Rule 1: from X and Y write [X | Y]. Rule 2: from [X | Y] write ◇Y. You may reuse any available line. These are the only rules.`,
    [yes(`◇${a}`,`Build [${b} | ${a}], then use rule 2.`),yes(`[◇${b} | ${a}]`,`Build [${a} | ${b}], obtain ◇${b}, then pair it with ${a}.`),
     yes(`◇◇${a}`,`After deriving ◇${a}, use it as the right entry of another pair, then apply rule 2.`),
     no(`${c}`,`Neither rule introduces a fresh atomic letter.`),no(`[${a} | ${c}]`,`Building this pair would require ${c}.`)],
     'Trace each proposed conclusion backwards to the last rule that could produce its outermost symbol.');
  const compound=`${b} ∧ ${c}`;
  add('Box proofs','Which statements complete or describe this deduction?',`The placeholders [I] and [II] stand for whole formulas.`,
    [yes(`[I] is ${compound}.`,`Line 3 applies the implication on line 1 to the assumption.`),
     yes(`[II] is ${c}.`,`Line 4 takes the right conjunct.`),yes('The premise on line 1 is still used in the final derivation.','Only the assumption at line 2 is discharged.'),
     no(`Line 3 is available as a standalone result after line 5.`,'Line 3 is inside a closed box.'),no(`Line 5 should cite only line 4.`,'Implication introduction cites the whole assumption box.')],
    'Read the formula after the arrow before extracting either conjunct.',
    [line(`${a} → (${compound})`,'premise'),line(a,'assumption',1,true),line('[I]','→ elim 2,1',1),line('[II]','∧ elim 3',1),line(`${a} → ${c}`,'→ intro 2–4')]);
  const goal=`${a} ∨ ${c}`;
  add('Proof by cases','Which statements justify the conclusion after both cases?',`Fill [I] and [II] so the same goal follows on line 7.`,
    [yes(`[I] and [II] are both ${goal}.`,'Both branches must end with the formula claimed outside them.'),yes('Line 7 uses lines 1, 3–4 and 5–6.','Cite the disjunction and both complete cases.'),
     no(`Line 4 must establish ${c} by itself.`,`The assumption ${a} already supports the left disjunct of the goal.`),no('Line 3 may be reused in the other case.','Its scope ends at line 4.'),no('The two branch conclusions may be different.','Disjunction elimination requires a common conclusion.')],
    'Each case may take a different route. Check the last formula in each box.',
    [line(`${a} ∨ ${b}`,'premise'),line(`${b} → (${goal})`,'premise'),line(a,'assumption',1,true),line('[I]','∨ intro 3',1),line(b,'assumption',1,true),line('[II]','→ elim 5,2',1),line(goal,'[rule]')]);
  add('Negation','Which claims about the two nested boxes are true?','The goal is to finish line 7. Each assumption opens a box.',
    [yes(`[I] is ${b}.`,'Line 4 uses the premise on line 1 and the outer assumption.'),yes(`[II] is ¬¬${b}.`,`Line 6 negates the inner assumption ¬${b}.`),
     yes(`Line 7 gives ${a} → ¬¬${b}.`,'The outer box still contains the conclusion of the inner deduction.'),
     no('Line 6 discharges both assumptions.','It cites only lines 3–5.'),no('The inner box hides the outer assumption.','An open enclosing box remains in scope.')],
    'Check which assumption each rule discharges. Negation introduction negates that assumption.',
    [line(imp,'premise'),line(a,'assumption',1,true),line(`¬${b}`,'assumption',2,true),line('[I]','→ elim 2,1',2),line('⊥','¬ elim 4,3',2),line('[II]','¬ intro 3–5',1),line('[III]','→ intro 2–6')]);
  add('Classical reasoning','Which claims about the final step are correct?',`The intended conclusion is ${a}.`,
    [yes(`The box must assume ¬${a}.`,'Classical contradiction assumes the negation of its goal.'),yes('Line 5 uses contra (classical) on lines 3–4.','Those lines give a contradiction under the negated goal.'),
     yes(`Ordinary ¬ introduction on the box would give ¬¬${a}.`,'It prefixes another negation to the temporary assumption.'),
     no('Line 4 is a contradiction independent of line 3.','The premise on line 1 needs the temporary assumption to produce the contradiction.'),
     no(`Line 5 can copy ${a} from line 2.`,`Line 2 is ${b}, a different proposition.`)],
    'Identify the assumption, the contradiction reached inside its box, and the rule that discharges it.',
    [line(`¬${a} → ⊥`,'premise'),line(b,'premise'),line('[assumption]','assumption',1,true),line('⊥','→ elim 3,1',1),line(a,'[rule]')]);
  add('Classical reasoning','Which formulas have a constructive proof with no premises?',`Use the usual introduction and elimination rules, including reasoning from ⊥. Omit contra (classical).`,
    [yes(`${a} → (${b} → ${a})`,'Keep the outer assumption available inside the inner box, then discharge both.'),yes(`(${a} ∧ ${b}) → (${b} ∨ ${c})`,'Extract the second conjunct and introduce the left disjunct.'),yes(`${a} → ¬¬${a}`,`Assume ${a} and then ¬${a}. The contradiction discharges the inner assumption.`),
     no(`¬¬${a} → ${a}`,'Removing double negation for an arbitrary proposition needs a classical principle.'),no(`(${a} ∨ ${b}) → ${a}`,`Even classically, ${a} = F and ${b} = T refutes this implication.`)],
     'For an implication, open a box for the antecedent and try to derive the consequent inside it.');
  add('Box proofs','Which statements correctly describe where each proof line can be used?',`The intended final rule is → introduction. Follow the indentation.`,
    [yes('Line 2 is in scope at line 4.','The outer box is still open.'),yes('Line 1 is in scope at line 6.','A premise can be used throughout the proof.'),
     no('Line 3 can be copied at line 5.','Line 5 is outside the inner box.'),no('Line 4 can be copied at line 6.','The inner assumption has already been discharged.'),
     yes('Line 5 can cite the whole box 3–4.','A closed subproof can justify an implication even though its internal lines cannot be copied.')],
     'Distinguish citing a complete box from citing a single line inside it.',
     [line(c,'premise'),line(a,'assumption',1,true),line(b,'assumption',2,true),line(`${a} ∧ ${b}`,'∧ intro 2,3',2),line(`${b} → (${a} ∧ ${b})`,'→ intro 3–4',1),line(`${a} → (${b} → (${a} ∧ ${b}))`,'→ intro 2–5')]);
  add('Proof by cases','Which conclusions follow constructively from these premises?',`${a} ∨ ${b}, ${a} → ${c}, ${b} → ${c}`,
    [yes(c,'Apply the appropriate implication in each case and discharge both cases.'),yes(`${c} ∧ (${a} ∨ ${b})`,'Combine the case conclusion with the original disjunction.'),
     yes(`${b} ∨ ${c}`,'Introduce this disjunction after deriving its right side.'),no(a,`Take ${a} = F, ${b} = T, ${c} = T. All premises hold.`),no(`${a} ∧ ${b}`,`Only one of the two alternatives needs to hold.`)],
     'A case argument can establish what follows from either disjunct.');
  add('Equivalence','Which pairs always have matching final columns?',`The letters ${a} and ${b} vary independently.`,
    [yes(`${imp}   and   ¬(${a} ∧ ¬${b})`,'Both fail exactly on the true–false row.'),yes(`¬(${a} ∨ ${b})   and   ¬${b} ∧ ¬${a}`,'Both require both letters to be false.'),
     no(`${conv}   and   ${imp}`,`${a} = T, ${b} = F separates the columns.`),no(`${a} ↔ ${b}   and   ${a} ∨ ${b}`,'With both letters false, the biconditional is true and the disjunction false.')],
    'One row with different values rules out equivalence.');
  section=structures;
  const [h,j,k,l,m,t]=mix([1,2,3,4,5,6]);
  const fmt=xs=>set([...xs].sort((x,y)=>x-y));
  add('Sets','Which set calculations are correct?',`U = {1, 2, 3, 4, 5, 6}\nA = ${fmt([h,j,k])}\nB = ${fmt([j,k,l])}. Take complements in U.`,
    [yes(`A ∖ B = ${fmt([h])}.`,'Delete the shared members from A.'),yes(`(A ∪ B)ᶜ = ${fmt([m,t])}.`,'These are precisely the elements outside both sets.'),yes(`A ∩ B = ${fmt([j,k])}.`,'Both entries appear in each set.'),
     no(`B ∖ A = ${fmt([h])}.`,`The only member exclusive to B is ${l}.`),no(`|A ∪ B| = 6.`,`The union contains ${fmt([h,j,k,l])}.`)],
    'Split the universe into A only, both, B only and neither.');
  const n=pick([2,3,4,5,6,7]);
  add('Sets','Which statements about S and T are true?',`S = {x ∈ ℤ : |x| = ${n}}. Let T = {x + 1 : x ∈ S}, the set formed by adding 1 to each element of S.`,
    [yes(`S has two elements.`,`Its elements are −${n} and ${n}.`),yes(`T = ${fmt([1-n,n+1])}.`,'Add one to each member.'),yes(`{${n}} ⊆ S.`,`Its only member, ${n}, belongs to S.`),
     no(`0 ∈ S.`,`The absolute value of zero is 0.`),no(`S ∩ T = S.`,`S = ${fmt([-n,n])} and T = ${fmt([1-n,n+1])}. They have no elements in common, so S ∩ T = ∅.`)],
    'List both integers with the given absolute value, then add 1 to each one to get T.');
  const x=pick([1,2,3,4]),y=x+1,z=x+2;
  const loops=rng()<.5;
  add('Relations','Which properties hold for R?',`X = ${set([x,y,z])}. For u,v in X, u R v exactly when u ${loops?'≤':'<'} v.`,
    [yes('R is transitive.','Two comparisons in the same direction give a comparison from the first number to the last.'),yes('R is antisymmetric.','Two distinct numbers cannot each be smaller than or equal to the other.'),
     {text:'R is reflexive.',correct:loops,why:`For example ${x} ${loops?'≤':'<'} ${x} is ${loops?'true, as it is for every element':'false'}.`},
     no('R is symmetric.',`${x} R ${y} holds, while ${y} R ${x} fails.`),
     {text:`(${z}, ${z}) belongs to R.`,correct:loops,why:`Compare ${z} with itself using the given rule.`}],
    'Check loops first. Then test reversals of pairs and chains of two pairs.');
  const names=mix(['u','v','w']), inputs=mix([1,2,3,4]), repeated=rng()<.5;
  const values=repeated?[names[0],names[1],names[0],names[1]]:[names[0],names[1],names[2],names[0]];
  add('Functions','Which claims describe this mapping?',`Domain {1, 2, 3, 4}; codomain {u, v, w}.\n${inputs.map((v,i)=>`${v} ↦ ${values[i]}`).join(', ')}`,
    [yes('This assignment defines a function.','Every domain element has exactly one assigned value.'),yes(`The image contains ${names[1]}.`,`Input ${inputs[1]} maps there.`),no('The function is injective.',`Inputs ${inputs[0]} and ${inputs[repeated?2:3]} share ${names[0]}.`),
     {text:'The function is surjective.',correct:!repeated,why:repeated?`No arrow reaches ${names[2]}.`:'Each of u, v and w occurs as an output.'},
     {text:`The image has exactly two elements.`,correct:repeated,why:`The distinct outputs are ${set([...new Set(values)])}.`}],
    'For injectivity look for a repeated output. For surjectivity compare the distinct outputs with the stated codomain.');
  const [v,w,s,d,e]=mix(['H','J','K','L','M']), extra=rng()<.5;
  const edges=[v+w,w+s,s+d,s+e,...(extra?[v+s]:[])];
  add('Graphs','Which claims hold for this undirected graph?',`Vertices ${set([v,w,s,d,e])}. Edges ${set(mix(edges))}. Each pair of letters denotes one edge.`,
    [yes(`Removing ${s+d} isolates ${d}.`,'It is the only edge at that vertex.'),yes(`The graph is connected.`,`From ${s} one can reach every other vertex.`),
     {text:'This graph is a tree.',correct:!extra,why:extra?`The edges ${v+w}, ${w+s} and ${v+s} form a cycle.`:'It is connected and has four edges on five vertices.'},
     {text:`The degree of ${s} is 3.`,correct:!extra,why:`Its incident edges are ${edges.filter(edge=>edge.includes(s)).join(', ')}.`},no(`Removing ${s+e} leaves the graph connected.`,`Vertex ${e} would be isolated.`)],
     'Sketch the edges, count the neighbours of the named vertex and test removal one edge at a time.');
  const back=rng()<.5;
  const arrows=[v+' → '+w,w+' → '+s,s+' → '+d,e+' → '+s,back?s+' → '+v:v+' → '+s];
  add('Directed graphs','Which statements follow from these arrows?',`Vertices ${set([v,w,s,d,e])}.\n${mix(arrows).join(', ')}.`,
    [yes(`There is a directed path from ${e} to ${d}.`,`Follow ${e} → ${s} → ${d}.`),yes(`The outdegree of ${d} is zero.`,'No listed arrow starts there.'),
     {text:'The graph contains a directed cycle.',correct:back,why:back?`Follow ${v} → ${w} → ${s} → ${v}.`:`All arrows move forwards in the order ${e}, ${v}, ${w}, ${s}, ${d}.`},
     {text:`The indegree of ${s} is 3.`,correct:!back,why:`The arrows entering ${s} start at ${w}, ${e}${back?'':` and ${v}`}.`},
     no(`There is a directed path from ${d} to ${e}.`,`No arrow leaves ${d}.`)],
     'Count only arrowheads entering a vertex for its indegree. Follow arrow directions when checking a path.');
  return ordered ? [...logic,...structures] : [...mix(logic),...mix(structures)];
}
