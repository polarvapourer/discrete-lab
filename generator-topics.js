// Generator subjects added for the January exam. Each builder takes a level (0 to 2), a variant (0 or 1) and the seeded source.
import {fmt,numberedRegions,regionWords} from './diagrams.js';
import {lawForms,laws,lawMeaning,derivations,identities,regions,regionsOf,setPython,regionPython,rename} from './set-laws.js';
import {readFormula,tableRows,rowText,tf} from './truth-table.js';
import {inverse,compose,classesOf,fromPartition,oddVertices,eulerKind,sideOf,strongComponent,strongComponents,reachable,degreeOf} from './structure-facts.js';
import {relationCode,graphCode} from './python-maths.js';

const math=(body,caption)=>({type:'math',body,caption});
const mix=(list,rng)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const int=(rng,low,high)=>low+Math.floor(rng()*(high-low+1));
const pick=(rng,list)=>list[Math.floor(rng()*list.length)];
const number=(reading,python,title,prompt,figure,answer,steps)=>({reading,python,title,prompt,figure,type:'number',answer:String(answer),steps});
const select=(reading,python,title,prompt,figure,choices,answers,steps)=>({reading,python,title,prompt,figure,type:'selection',choices,answers,steps});
// Prints the correct choices, so the code can be compared with the answer.
const keep=(choices,truths)=>`choices = ${JSON.stringify(choices)}\ntrue = [${truths.join(', ')}]\nprint(sorted(c for c, ok in zip(choices, true) if ok))`;
const pair=p=>'('+p[0]+', '+p[1]+')';
const list=xs=>xs.map(pair).join(', ')||'none';

const lawSlides='Week 8 lecture handout, slides 39–41 and 59–62';
const letterOrders=['ABC','ACB','BAC','BCA','CAB','CBA'];
const newNames=rng=>{const o=pick(rng,letterOrders);return {A:o[0],B:o[1],C:o[2]};};
const lineText=l=>Array.isArray(l)?l[0]:l;
// Puts whole expressions in place of the letters of a law.
function fillLaw(text,parts){return text.replace(/[ABC]ᶜ?/g,m=>{const p=parts[m[0]],long=/[ ]/.test(p);return m.endsWith('ᶜ')?(long?'('+p+')ᶜ':p+'ᶜ'):long?'('+p+')':p;});}
function setLaws(level,variant,rng){
  if(level===0&&variant===0){
    const [law,left,right]=pick(rng,lawForms),[X,Y,Z]=mix(['A','B','C'],rng);
    const bigger=pick(rng,[X,X,'('+X+' ∩ '+Z+')','('+X+' ∪ '+Z+')']).replace(/^\((.*)\)$/,'$1');
    const usesC=left.includes('C'),parts=usesC?{A:X,B:Y,C:Z}:{A:law==='Involution'||bigger===X?X:bigger,B:Y,C:Z};
    const l=fillLaw(left,parts),r=fillLaw(right,parts),turned=rng()<.4&&law!=='Commutative';
    const shown=turned?r+' = '+l:l+' = '+r;
    return select(lawSlides,regionPython+'left = '+setPython(l)+'\nright = '+setPython(r)+'\nassert left == right\n# The code checks the identity. The name comes from its shape.\nprint(["'+law+'"])','Name the law','Which law gives this identity?',math(shown,'One law is used once.'),laws,[law],
      ['Say in words what changes between the two sides.',lawMeaning[law],'This is the '+law+' law.']);
  }
  if(level===0){
    const [good,bad]=pick(rng,identities),names=newNames(rng),wrong=rng()<.5,claim=rename(wrong?bad:good,names),[l,r]=claim.split(' = ');
    const a=regionsOf(l),b=regionsOf(r),differ=regions.filter(n=>a.includes(n)!==b.includes(n)).map(n=>regionWords[n]);
    const choices=[...regions.map(n=>regionWords[n]),'No region: it is true for all sets'],answers=differ.length?differ:[choices[8]];
    return select(lawSlides,regionPython+`names = ${JSON.stringify(regionWords)}\nleft = ${setPython(l)}\nright = ${setPython(r)}\nprint(sorted(names[n] for n in left ^ right) or ["${choices[8]}"])`,'Test an identity','Select every region where one side has an element and the other does not.',math(claim,'A, B and C are any sets inside U.'),choices,answers,
      ['Work out both sides for each region of a three-circle diagram.','Left side: '+(a.map(n=>regionWords[n]).join('; ')||'no region')+'. Right side: '+(b.map(n=>regionWords[n]).join('; ')||'no region')+'.',differ.length?'The sides differ on: '+differ.join('; ')+'. One element there gives a counterexample.':'Both sides contain the same regions, so the identity holds for all sets.']);
  }
  if(level===1){
    const names=newNames(rng),pool=[...identities.flatMap(([g,b])=>[g,b].flatMap(t=>t.split(' = '))),...derivations.flatMap(d=>d.lines.map(lineText))].map(t=>rename(t,names));
    const target=variant?pick(rng,derivations.map(d=>rename(lineText(d.lines[0]),names))):rename(pick(rng,identities)[0],names).split(' = ')[0];
    const same=t=>regionsOf(t).join()===regionsOf(target).join(),others=[...new Set(pool)].filter(t=>t!==target);
    const right=mix(others.filter(same),rng).slice(0,int(rng,1,2)),wrong=mix(others.filter(t=>!same(t)),rng).slice(0,5-right.length);
    const choices=mix([...right,...wrong],rng);
    return select(lawSlides,regionPython+'target = '+setPython(target)+'\n'+keep(choices,choices.map(c=>setPython(c)+' == target')),variant?'Find an equal expression':'Match both sides','Which expressions equal this one for all sets?',math(target,'A, B, C ⊆ U'),choices,right,
      ['Rewrite each ∖ with a complement, then use De Morgan’s laws.','The regions in '+target+' are: '+(regionsOf(target).map(n=>regionWords[n]).join('; ')||'none')+'.','Only '+right.join(' and ')+' cover'+(right.length===1?'s':'')+' exactly these regions.']);
  }
  const names=newNames(rng),d=pick(rng,derivations),lines=d.lines.map(l=>Array.isArray(l)?[rename(l[0],names),l[1]]:rename(l,names)),at=int(rng,1,lines.length-1);
  if(variant===0)return select(lawSlides,regionPython+'print(["'+lines[at][1]+'"] if '+setPython(lineText(lines[at-1]))+' == '+setPython(lines[at][0])+' else [])','Justify a step','Which law takes line '+at+' to line '+(at+1)+'?',math(lines.map((l,i)=>'Line '+(i+1)+': '+(i?'= ':'')+lineText(l)+(i&&i!==at?'   '+l[1]:'')).join('\n'),'One law for each line.'),laws,[lines[at][1]],
    ['Compare line '+at+' with line '+(at+1)+' only.',lawMeaning[lines[at][1]],'Line '+(at+1)+' uses the '+lines[at][1]+' law.']);
  const law=lines[at][1],false_=pick(rng,laws.filter(l=>l!==law));
  const choices=lines.slice(1).map((_,i)=>'Line '+(i+2));
  return select(lawSlides,'# Only the name of the law on line '+(at+1)+' is wrong. Every line has the same value.\n'+regionPython+'values = ['+lines.map(l=>setPython(lineText(l))).join(', ')+']\nassert all(v == values[0] for v in values)\nprint(["Line '+(at+1)+'"])','Find the wrong reason','Every line below has the right value, but one law is named wrongly. Which line is it?',math(lines.map((l,i)=>'Line '+(i+1)+': '+(i?'= ':'')+lineText(l)+(i?'   '+(i===at?false_:l[1]):'')).join('\n'),'Each reason explains the step from the line above.'),choices,['Line '+(at+1)],
    ['For each line, say what changed since the line above.',lawMeaning[law],'Line '+(at+1)+' uses the '+law+' law, not the '+false_+' law.']);
}

const vennSlides='Week 8 lecture handout, slides 35–37, 43–44 and 58';
const two=['A ∩ B','A ∪ B','A ∖ B','B ∖ A','A ∪ C','A ∩ C','B ∩ C','B ∪ C','C ∖ A','A △ B','B △ C','A △ C'];
function expression(rng,depth){
  if(!depth)return pick(rng,['A','B','C','A','B','C','Aᶜ','Bᶜ','Cᶜ']);
  const wrap=t=>t.includes(' ')?'('+t+')':t;
  return wrap(expression(rng,depth-1))+' '+pick(rng,['∩','∪','∖','∩','∪','△'])+' '+wrap(rng()<.5?expression(rng,0):expression(rng,depth-1));
}
const interesting=t=>{const n=regionsOf(t).length;return n>0&&n<8;};
function someExpression(rng,depth){let e;do{e=expression(rng,depth);}while(!interesting(e)||new Set(e.match(/[ABC]/g)).size<Math.min(3,depth+1));return e;}
const membersOf=n=>numberedRegions.indexOf(n)+1;
function venn(level,variant,rng){
  if(level<2&&variant===0){
    const e=level?'('+someExpression(rng,1)+') '+pick(rng,['∩','∪','∖'])+' ('+pick(rng,two)+')':someExpression(rng,rng()<.4?1:2);
    const answer=regionsOf(e).map(membersOf).sort();
    return select(vennSlides,'A, B, C, U = {1, 2, 3, 5}, {1, 2, 4, 6}, {1, 3, 4, 7}, set(range(1, 9))\nprint('+setPython(e)+')','Read a three-circle diagram','Select every number in '+e+', or choose ∅ if there is none.',{type:'venn3',numbered:true},['1','2','3','4','5','6','7','8','∅'],answer.length?answer.map(String):['∅'],
      ['Work out the brackets first. A complement means everything in U outside that set.','Test the numbers one at a time: is it inside each circle or outside?',e+' = '+fmt(answer)+'.']);
  }
  if(level<2){
    const target=someExpression(rng,level+1),want=regionsOf(target),same=t=>regionsOf(t).join()===want.join();
    const wrong=[];while(wrong.length<3){const e=someExpression(rng,level+1);if(!same(e)&&!wrong.includes(e))wrong.push(e);}
    let second=null;for(let i=0;i<60&&!second;i++){const e=someExpression(rng,level+1);if(e!==target&&same(e))second=e;}
    const right=second?[target,second]:[target],choices=mix([...right,...wrong],rng);
    return select(vennSlides,regionPython+'shaded = {'+want.join(', ')+'}\n'+keep(choices,choices.map(c=>setPython(c)+' == shaded')),'Describe a shaded region','Which expressions describe exactly the shaded region?',{type:'venn3',shaded:want,title:'Shaded region'},choices,right,
      ['Describe each shaded part with “in” and “not in”.','The shaded parts are: '+want.map(n=>regionWords[n]).join('; ')+'.','Shading each choice in turn shows that only '+right.join(' and ')+' match'+(right.length===1?'es':'')+'.']);
  }
  const size=Object.fromEntries(regions.map(n=>[n,int(rng,1,n===7?6:n?9:12)])),sum=t=>regionsOf(t).reduce((s,n)=>s+size[n],0),v={a:sum('A'),b:sum('B'),c:sum('C'),ab:sum('A ∩ B'),ac:sum('A ∩ C'),bc:sum('B ∩ C'),abc:size[7],all:sum('U')};
  const data=math(`|U| = ${v.all}\n|A| = ${v.a}, |B| = ${v.b}, |C| = ${v.c}\n|A ∩ B| = ${v.ab}, |A ∩ C| = ${v.ac}, |B ∩ C| = ${v.bc}\n|A ∩ B ∩ C| = ${v.abc}`,'Draw three circles and fill the centre first.');
  const code=`total, a, b, c, ab, ac, bc, abc = ${v.all}, ${v.a}, ${v.b}, ${v.c}, ${v.ab}, ${v.ac}, ${v.bc}, ${v.abc}\n`;
  const pairs='The regions in exactly two sets have sizes '+v.ab+' − '+v.abc+' = '+size[6]+', '+v.ac+' − '+v.abc+' = '+size[5]+' and '+v.bc+' − '+v.abc+' = '+size[3]+'.';
  const kind=pick(rng,variant?['none','one']:['A','two']);
  const ask={none:['Count outside three circles','How many elements are in none of the three sets?',size[0],'total - (a + b + c - ab - ac - bc + abc)','The union has '+v.a+' + '+v.b+' + '+v.c+' − '+v.ab+' − '+v.ac+' − '+v.bc+' + '+v.abc+' = '+(v.all-size[0])+' elements. So '+v.all+' − '+(v.all-size[0])+' = '+size[0]+' are outside.'],
    one:['Count exactly one of three','How many elements are in exactly one of the three sets?',size[4]+size[2]+size[1],'a + b + c - 2 * (ab + ac + bc) + 3 * abc','Only A has '+size[4]+', only B has '+size[2]+' and only C has '+size[1]+'. The total is '+(size[4]+size[2]+size[1])+'.'],
    A:['Fill one region from the centre','How many elements are in A but in neither B nor C?',size[4],'a - ab - ac + abc','Take the other three parts of A away: '+v.a+' − '+size[6]+' − '+size[5]+' − '+v.abc+' = '+size[4]+'.'],
    two:['Count exactly two of three','How many elements are in exactly two of the three sets?',size[6]+size[5]+size[3],'ab + ac + bc - 3 * abc','Add the three regions: '+size[6]+' + '+size[5]+' + '+size[3]+' = '+(size[6]+size[5]+size[3])+'.']}[kind];
  return number(vennSlides,code+'print('+ask[3]+')',ask[0],ask[1],data,ask[2],['Put '+v.abc+' in the centre region.',pairs,ask[4]]);
}

const relationSlides='Week 9 lecture slides, printed slides 18–26 and 35–36 · course notes, sections 4.4–4.6';
function blocks(X,rng){
  const parts=[];for(const x of mix(X,rng)){if(!parts.length||(parts.length<4&&rng()<.45))parts.push([x]);else pick(rng,parts).push(x);}
  return parts.map(b=>b.sort()).sort((a,b)=>a[0]<b[0]?-1:1);
}
const grid=xs=>xs.flatMap(a=>xs.map(b=>a+b));
const somePairs=(rng,low,high)=>mix(grid(['1','2','3']),rng).slice(0,int(rng,low,high)).sort();
const python=R=>R.length?'{'+R.map(pair).join(', ')+'}':'set()';
const pairChoices=grid(['1','2','3']).map(pair);
function classes(level,variant,rng){
  const X6=['1','2','3','4','5','6'];
  if(level===0&&variant===0){
    let P;do{P=blocks(X6,rng);}while(P.length<2);
    const a=pick(rng,X6),mine=P.find(b=>b.includes(a));
    return select(relationSlides,'blocks = ['+P.map(b=>'{'+b.join(', ')+'}').join(', ')+']\nprint(next(b for b in blocks if '+a+' in b))','Read a class from a partition','x ∼ y means that x and y are in the same block. Select every member of ['+a+'].',math('X = {1, …, 6}\nBlocks: '+P.map(fmt).join(', '),'The blocks form a partition of X.'),X6,mine,
      ['Find the block that contains '+a+'.','Everything in that block is related to '+a+', including '+a+' itself.','['+a+'] = '+fmt(mine)+'.']);
  }
  if(level===0){
    const R=somePairs(rng,2,6),answer=inverse(R);
    return select(relationSlides,relationCode(R,'print(sorted(f"({y}, {x})" for x, y in R))'),'Reverse a relation','Select every pair of R⁻¹.',{type:'relation',pairs:R},pairChoices,answer.map(pair),
      ['List the pairs of R first: '+list(R)+'.','Swap the coordinates of each pair.','R⁻¹ = {'+list(answer)+'}.']);
  }
  if(level===1&&variant===0){
    const P=blocks(X6,rng),count=fromPartition(P).length;
    return number(relationSlides,'blocks = ['+P.map(b=>'{'+b.join(', ')+'}').join(', ')+']\nprint(sum(len(b) ** 2 for b in blocks))','Count pairs from a partition','x ∼ y means that x and y are in the same block. How many ordered pairs does ∼ contain, counting loops?',math('X = {1, …, 6}\nBlocks: '+P.map(fmt).join(', '),'The blocks form a partition of X.'),count,
      ['A block of size k gives k × k ordered pairs.','The block sizes are '+P.map(b=>b.length).join(', ')+'.',P.map(b=>b.length+'²').join(' + ')+' = '+count+'.']);
  }
  if(level===1){
    const R=somePairs(rng,2,4),S=somePairs(rng,2,4),answer=compose(R,S);
    return select(relationSlides,'R = '+python(R)+'\nS = '+python(S)+'\nprint(sorted(f"({x}, {z})" for x, z in {(x, z) for x, y in R for u, z in S if y == u}) or ["∅"])'.replace(' or ["∅"]',''),'Compose two relations','Select every pair of S ∘ R, or choose ∅ if there is none.',math('R = '+(R.length?'{'+list(R)+'}':'∅')+'\nS = {'+list(S)+'}','On {1, 2, 3}. R acts first in S ∘ R.'),[...pairChoices,'∅'],answer.length?answer.map(pair):['∅'],
      ['Start with a pair (x, y) of R, then look for pairs of S that start with y.','For example, R gives '+pair(R[0])+', so look for pairs of S that start with '+R[0][1]+'.','S ∘ R = '+(answer.length?'{'+list(answer)+'}':'∅')+'.']);
  }
  if(variant===0){
    const X=['1','2','3','4','5'],P=blocks(X,rng),R=fromPartition(P),extra=R.filter(p=>p[0]<p[1]);
    const found=classesOf(X,R),near=[];
    while(near.length<3){const b=mix(X,rng).slice(0,int(rng,1,4)).sort();if(![...found,...near].some(c=>c.join()===b.join()))near.push(b);}
    const choices=mix([...found,...near],rng).map(fmt);
    return select(relationSlides,'X = range(1, 6)\nlinks = '+python(extra)+'\nR = {(x, x) for x in X} | links | {(b, a) for a, b in links}\nprint(sorted({"{" + ", ".join(str(b) for b in X if (a, b) in R) + "}" for a in X}))','Find the partition','∼ is an equivalence relation. Select every block of its partition.',math('X = {1, 2, 3, 4, 5}\n∼ contains every loop, '+(extra.length?'these pairs and their reverses:\n'+list(extra):'and no other pairs.'),'The blocks are the equivalence classes.'),choices,found.map(fmt),
      ['Start with [1]. List everything related to 1.','Then take the first element you have not used, and repeat.','The blocks are '+found.map(fmt).join(', ')+'.']);
  }
  const D=[1,...mix([2,3,4,5,6,8,9,10,12,15,18],rng).slice(0,4)].sort((a,b)=>a-b);
  const every=D.flatMap((a,i)=>D.slice(i+1).map(b=>[a,b])),apart=every.filter(([a,b])=>b%a);
  const name=([a,b])=>a+' and '+b,none='None: this is a total order';
  return select(relationSlides,'D = ['+D.join(', ')+']\nprint(sorted(f"{a} and {b}" for a in D for b in D if a < b and b % a) or ["'+none+'"])','Find the incomparable pairs','D is ordered by “divides”. Select every pair of incomparable elements.',math('D = '+fmt(D)+'\na ≼ b means a divides b','1 divides every number, so no pair with 1 is listed.'),[...every.filter(p=>p[0]!==1).map(name),none],apart.length?apart.map(name):[none],
    ['For each pair, check whether the smaller number divides the larger one.','Comparable pairs apart from those with 1: '+(every.filter(([a,b])=>a!==1&&b%a===0).map(name).join(', ')||'none')+'.','Incomparable pairs: '+(apart.map(name).join(', ')||'none')+'.']);
}

const infiniteSlides='Week 12 slides, pages 27–32 and 94 · Week 10 optional slides, pages 10–11 and 21';
function infinite(level,variant,rng){
  if(level===0&&variant===0){
    const k=int(rng,1,12),n=int(rng,2,90);
    return number(infiniteSlides,`k, n = ${k}, ${n}\nprint(n + k)`,'Make room for new guests','Hilbert’s Hotel is full and '+(k===1?'one new guest arrives':k+' new guests arrive')+'. Everyone moves up just enough rooms to free the first '+(k===1?'room':k+' rooms')+'. Where does the guest in room '+n+' go?',math('Rooms 1, 2, 3, …','Every room is taken at the start.'),n+k,['Freeing the first '+(k===1?'room':k+' rooms')+' means moving everyone up by '+k+'.','The rule is n ↦ n + '+k+'.','The guest in room '+n+' goes to room '+n+' + '+k+' = '+(n+k)+'.']);
  }
  if(level===0){
    const n=int(rng,2,60),guest=rng()<.5;
    return number(infiniteSlides,`n = ${n}\nprint(${guest?'2 * n':'2 * n - 1'})`,'Make room for a coach','A coach brings passengers 1, 2, 3, … to a full Hilbert’s Hotel. Guests move from room n to room 2n and passenger n takes room 2n − 1. Which room does '+(guest?'the guest in room '+n:'passenger '+n)+' get?',math('guest n → 2n\npassenger n → 2n − 1','n = 1, 2, 3, …'),guest?2*n:2*n-1,['Decide which of the two rules applies.',(guest?'Old guests take even rooms.':'Passengers take odd rooms.')+' Put n = '+n+' into the rule.',guest?'2 × '+n+' = '+2*n+'.':'2 × '+n+' − 1 = '+(2*n-1)+'.']);
  }
  if(level===1&&variant===0){
    const room=int(rng,3,150),even=room%2===0;
    const who=even?room/2:(room+1)/2;
    return number(infiniteSlides,`room = ${room}\nprint(room // 2 if room % 2 == 0 else (room + 1) // 2)`,'Work back from a room','Old guests moved from room n to 2n, and passenger n took room 2n − 1. What was the number n of the person now in room '+room+'?',math('guest n → 2n\npassenger n → 2n − 1','Decide first whether this person is an old guest or a passenger.'),who,[even?room+' is even, so an old guest is there.':room+' is odd, so a passenger is there.',even?'Solve 2n = '+room+'.':'Solve 2n − 1 = '+room+'.','n = '+who+'. Only one person fits, which is why the rule is injective.']);
  }
  if(level===1){
    const d=int(rng,2,9),first=int(rng,1,9),show=(a,b)=>'f(n) = '+(a===1?'':a)+'n'+(b>0?' + '+b:b<0?' − '+-b:'');
    const right=show(d,first-d),wrong=mix([show(d,first),show(1,first-1),show(d+1,first-d-1),show(d,first-2*d),show(2*d,first-2*d),'f(n) = '+first],rng).slice(0,3),choices=mix([right,...wrong],rng);
    const items=[0,1,2].map(i=>first+i*d);
    const body=c=>c.replace('f(n) = ','').replace(/^(\d+)n/,'$1 * n').replace('−','-');
    return select(infiniteSlides,'target = {'+first+' + '+d+' * i for i in range(40)}\nrules = {'+choices.map(c=>JSON.stringify(c)+': lambda n: '+body(c)).join(', ')+'}\nprint(sorted(name for name, f in rules.items() if {f(n) for n in range(1, 41)} == target))','Choose a bijection','Which rule is a bijection from ℕ to this set?',math('{'+items.join(', ')+', …}\nEach number is '+d+' more than the one before.','ℕ = {1, 2, 3, …}'),choices,[right],
      ['Put n = 1 into each rule. A bijection must reach '+first+'.','The numbers go up by '+d+', so the rule needs '+d+'n.',right+' gives '+items.join(', ')+', … with nothing missed or repeated.']);
  }
  if(variant===0){
    const p=int(rng,1,9),q=int(rng,1,9),t=p+q,before=(t-2)*(t-1)/2;
    return number(infiniteSlides,'order = [(p, t - p) for t in range(2, 20) for p in range(1, t)]\nprint(order.index(('+p+', '+q+')) + 1)','Stretch: find a fraction in the list','List all p/q in order of p + q, and by p within each group, without skipping repeats. At which position is '+p+'/'+q+'?',math('1/1, 1/2, 2/1, 1/3, 2/2, 3/1, 1/4, …','The first position is 1.'),before+p,['The group with p + q = s contains s − 1 fractions.','Here p + q = '+t+'. The groups before it contain '+before+' fractions in total.',p+'/'+q+' is number '+p+' in its group, so its position is '+before+' + '+p+' = '+(before+p)+'.']);
  }
  const rows=Array.from({length:5},()=>Array.from({length:5},()=>pick(rng,[5,5,0,1,2,3,4,6,7,8,9])).join('')),d=rows.map((r,i)=>r[i]==='5'?'4':'5').join('');
  return number(infiniteSlides,'rows = '+JSON.stringify(rows)+'\nprint(int("".join("4" if row[i] == "5" else "5" for i, row in enumerate(rows))))','Stretch: build the diagonal number','Digit n of d is 5, unless digit n of xₙ is 5, in which case it is 4. Enter the first five decimal digits of d as one number.',math(rows.map((r,i)=>'x'+'₁₂₃₄₅'[i]+' = 0.'+r+'…').join('\n'),'Count digits after the decimal point.'),Number(d),['Read digit 1 of x₁, digit 2 of x₂, and so on.','The diagonal digits are '+rows.map((r,i)=>r[i]).join(', ')+'.','Replace each 5 by 4 and every other digit by 5: '+d+'. So d differs from each xₙ in digit n.']);
}

const truthSlides='Weeks 1–3 lecture slides on truth tables, equivalence and counterexamples · Week 12 slides, pages 11–13';
function formula(rng,letters,depth){
  if(!depth)return rng()<.3?'¬'+pick(rng,letters):pick(rng,letters);
  const wrap=t=>/ /.test(t)?'('+t+')':t,left=wrap(formula(rng,letters,depth-1)),right=wrap(formula(rng,letters,rng()<.5?0:depth-1)),body=left+' '+pick(rng,['∧','∨','→','→','↔'])+' '+right;
  return depth<2&&rng()<.2?'¬('+body+')':body;
}
function someFormula(rng,letters,depth,ok=()=>true){let f;do{f=readFormula(formula(rng,letters,depth));}while(f.letters.length!==letters.length||f.text.length>40||!ok(f));return f;}
const valuesOf=f=>tableRows(f.letters).map(r=>f.value(r));
const tableCode=(letters,condition)=>'from itertools import product\n\nrows = []\nfor '+letters.join(', ')+' in product((True, False), repeat='+letters.length+'):\n    if '+condition+':\n        rows.append(", ".join(f"{name} = {\'T\' if value else \'F\'}" for name, value in zip("'+letters.join('')+'", ('+letters.join(', ')+'))))\n';
function truth(level,variant,rng){
  const L=level?['P','Q','R']:['P','Q'];
  if(level===0&&variant===0||level===1&&variant===0){
    const f=someFormula(rng,L,level+1,f=>valuesOf(f).some(Boolean)),rows=tableRows(f.letters),want=rows.filter(r=>f.value(r)).map(rowText);
    return select(truthSlides,tableCode(f.letters,f.python)+'print(sorted(rows))','Find the true rows','Select every row on which this formula is true.',math(f.text,'Give each subformula its own column.'),rows.map(rowText),want,
      ['Work out the columns in this order: '+f.columns.map(c=>c.text).join(', then ')+'.','The final column, from top to bottom, is '+rows.map(r=>tf(f.value(r))).join(', ')+'.','It is true on '+want.length+' of '+rows.length+' rows.']);
  }
  if(level===0){
    const f=someFormula(rng,['P','Q','R'],2),count=valuesOf(f).filter(Boolean).length;
    return number(truthSlides,tableCode(f.letters,f.python)+'print(len(rows))','Count the true rows','On how many of the eight rows is this formula true?',math(f.text,'Three letters give 2³ = 8 rows.'),count,
      ['Work out the columns in this order: '+f.columns.map(c=>c.text).join(', then ')+'.','The final column is '+valuesOf(f).map(tf).join(', ')+', using the order TTT, TTF, TFT, TFF, FTT, FTF, FFT, FFF.','It contains T '+count+' times.']);
  }
  if(level===1){
    const target=someFormula(rng,['P','Q'],1),same=f=>valuesOf(f).join()===valuesOf(target).join();
    const right=[],wrong=[];
    for(let i=0;i<400&&(right.length<2||wrong.length<3);i++){const f=someFormula(rng,['P','Q'],1);const pool=same(f)?right:wrong,size=same(f)?2:3;if(f.text!==target.text&&pool.length<size&&!pool.some(g=>g.text===f.text))pool.push(f);}
    if(!right.length)return truth(level,variant,rng);
    const choices=mix([...right,...wrong],rng);
    return select(truthSlides,'from itertools import product\n\nrows = list(product((True, False), repeat=2))\n'+keep(choices.map(f=>f.text),choices.map(f=>'all('+f.python+' == '+target.python+' for P, Q in rows)')),'Match the final column','Which formulas are equivalent to this one?',math(target.text,'Compare the final columns on all four rows.'),choices.map(f=>f.text),right.map(f=>f.text),
      ['Work out the column of '+target.text+' first.','Its values on TT, TF, FT, FF are '+valuesOf(target).map(tf).join(', ')+'.','Only '+right.map(f=>f.text).join(' and ')+' ha'+(right.length===1?'s':'ve')+' the same column.']);
  }
  const letters=['P','Q','R'],rows=tableRows(letters);
  if(variant===0){
    let a,b,goal,bad;
    do{a=someFormula(rng,mix(letters,rng).slice(0,2).sort(),1);b=someFormula(rng,mix(letters,rng).slice(0,2).sort(),1);goal=someFormula(rng,[pick(rng,letters)],0);bad=rows.filter(r=>a.value(r)&&b.value(r)&&!goal.value(r));}while(a.text===b.text||new Set([...a.letters,...b.letters,...goal.letters]).size<3||bad.length>5);
    const valid='No row: the argument is valid',answers=bad.length?bad.map(rowText):[valid];
    return select(truthSlides,tableCode(letters,a.python+' and '+b.python+' and not '+goal.python)+'print(sorted(rows) or ["'+valid+'"])','Look for counterexample rows','Select every row that shows this argument is not valid.',math(a.text+', '+b.text+' ⊢ '+goal.text,'All premises true, conclusion false.'),[...rows.map(rowText),valid],answers,
      ['Keep only the rows where '+goal.text+' is false.','Among those rows, both '+a.text+' and '+b.text+' must be true.',bad.length?'The counterexample rows are: '+bad.map(rowText).join('; ')+'.':'No row is left, so the argument is valid.']);
  }
  const pool=[];while(pool.length<5){const f=someFormula(rng,['P','Q'],rng()<.6?2:1);if(!pool.some(g=>g.text===f.text)&&(pool.length!==0||valuesOf(f).every(Boolean)))pool.push(f);}
  const choices=mix(pool,rng),want=choices.filter(f=>valuesOf(f).every(Boolean));
  return select(truthSlides,'from itertools import product\n\nrows = list(product((True, False), repeat=2))\n'+keep(choices.map(f=>f.text),choices.map(f=>'all('+f.python+' for P, Q in rows)')),'Spot the tautologies','Which of the listed formulas are true on every row?',math(choices.map(f=>f.text).join('\n'),'Try to make each one false.'),choices.map(f=>f.text),want.map(f=>f.text),
    ['A single false row rules a formula out.',choices.filter(f=>!want.includes(f)).map(f=>f.text+' fails when '+rowText(tableRows(f.letters).find(r=>!f.value(r)))).join('; ').concat(want.length===5?'None of them fails.':'.'),'The tautologies are: '+want.map(f=>f.text).join('; ')+'.']);
}

const graphSlides='Week 12 slides, pages 40–54 · Week 9 lecture slides, printed slides 40–47 and 55–60 · course notes, sections 6–7.3';
const V=['A','B','C','D','E'],allEdges=V.flatMap((a,i)=>V.slice(i+1).map(b=>a+b));
const someEdges=(rng,low,high)=>mix(allEdges,rng).slice(0,int(rng,low,high)).sort();
const joined=edges=>reachable('A',edges).length===5;
const degrees=edges=>V.map(v=>v+' has degree '+degreeOf(v,edges)).join(', ');
const degreeCode='degree = {v: sum(v in e for e in edges) for v in "ABCDE"}\n';
function graphs12(level,variant,rng){
  if(level===0&&variant===0){
    const n=int(rng,4,8),edges=int(rng,n-1,2*n-2);
    // Share out 2 × edges between the vertices, at least one each.
    const list=Array(n).fill(1);for(let i=n;i<2*edges;i++)list[int(rng,0,n-1)]++;
    list.sort((a,b)=>b-a);const odd=rng()<.5,shown=odd?list.slice(0,-1):list,last=list.at(-1);
    return odd?number(graphSlides,`known, edges = [${shown.join(', ')}], ${edges}\nprint(2 * edges - sum(known))`,'Find a missing degree','A graph has '+n+' vertices and '+edges+' edges. '+(n-1)+' of the degrees are listed. What is the last one?',math(shown.join(', ')+', ?','Loops and parallel edges are allowed.'),last,['The degrees add up to 2|E| = '+2*edges+'.','The listed degrees add up to '+(2*edges-last)+'.','The last degree is '+2*edges+' − '+(2*edges-last)+' = '+last+'.'])
      :number(graphSlides,`degrees = [${shown.join(', ')}]\nprint(sum(degrees) // 2)`,'Count edges from degrees','These are the degrees of all the vertices of a graph. How many edges does it have?',math(shown.join(', '),'Loops and parallel edges are allowed.'),edges,['Each edge adds 2 to the total of the degrees.','The degrees add up to '+2*edges+'.',2*edges+' ÷ 2 = '+edges+'.']);
  }
  if(level===0){
    const edges=someEdges(rng,4,8),odd=oddVertices(V,edges);
    return select(graphSlides,graphCode(edges,'print({v for v in "ABCDE" if sum(v in e for e in edges) % 2})'),'Find the odd vertices','Select every vertex of odd degree, or choose ∅ if there is none.',{type:'graph',edges,directed:false},[...V,'∅'],odd.length?odd:['∅'],['Count the edges at each vertex.',degrees(edges)+'.','Odd vertices: '+fmt(odd)+'. Their number is even, as the handshaking lemma says.']);
  }
  if(level===1&&variant===0){
    let edges;do{edges=someEdges(rng,4,8);}while(!joined(edges));
    const kind=eulerKind(V,edges),odd=oddVertices(V,edges),choices=['An Euler circuit','An open Euler trail','Neither'];
    return select(graphSlides,graphCode(edges,'odd = sum(sum(v in e for e in edges) % 2 for v in "ABCDE")\nprint({0: ["An Euler circuit"], 2: ["An open Euler trail"]}.get(odd, ["Neither"]))'),'Decide on an Euler trail','This graph is connected. What does it have?',{type:'graph',edges,directed:false},choices,[kind],[
      'Count the vertices of odd degree.',degrees(edges)+'.',odd.length===0?'Every degree is even, so there is an Euler circuit.':odd.length===2?'Exactly two are odd, so there is an open trail from '+odd.join(' to ')+'.':'There are '+odd.length+' odd vertices, so there is no Euler trail.']);
  }
  if(level===1){
    let edges;do{edges=someEdges(rng,4,6);}while(!joined(edges)||!sideOf('A',V,edges));
    const start=pick(rng,V),side=sideOf(start,V,edges);
    return select(graphSlides,graphCode(edges,`side = {"${start}": 0}\nfor step in range(5):\n    for a, b in edges:\n        if a in side: side[b] = 1 - side[a]\n        elif b in side: side[a] = 1 - side[b]\nprint({v for v in side if side[v] == 0})`),'Split a bipartite graph','This connected graph is bipartite. Select every vertex on the same side as '+start+', including '+start+'.',{type:'graph',edges,directed:false},V,side,['The neighbours of '+start+' are on the other side.','Go back and forth along the edges until every vertex has a side.','One side is '+fmt(side)+' and the other is '+fmt(V.filter(v=>!side.includes(v)))+'.']);
  }
  let edges;do{edges=mix(allEdges,rng).slice(0,int(rng,5,8)).map(e=>rng()<.5?e[1]+e[0]:e).sort();}while(strongComponents(V,edges).length===5&&rng()<.85);
  const parts=strongComponents(V,edges),figure={type:'graph',edges,directed:true};
  if(variant===0){
    const a=pick(rng,V),mine=strongComponent(a,V,edges);
    return select(graphSlides,graphCode(edges,`print({v for v in "ABCDE" if v in reachable("${a}", edges, True) and "${a}" in reachable(v, edges, True)})`,true),'Find a strongly connected component','Select every vertex in the strongly connected component of '+a+'.',figure,V,mine,['List the vertices you can reach from '+a+': '+fmt(reachable(a,edges,true))+'.','Keep only those that can also reach '+a+'.','The component is '+fmt(mine)+'.']);
  }
  return number(graphSlides,graphCode(edges,'parts = {frozenset(w for w in "ABCDE" if w in reachable(v, edges, True) and v in reachable(w, edges, True)) for v in "ABCDE"}\nprint(len(parts))',true),'Count strongly connected components','How many strongly connected components are there?',figure,parts.length,['Look for directed cycles first. All vertices on one cycle belong together.','A vertex on no directed cycle is a component by itself.','The components are '+parts.map(c=>fmt([...c])).join(', ')+', so there are '+parts.length+'.']);
}
export const extraSubjects={'Set laws':setLaws,'Venn diagrams':venn,'Classes and orders':classes,'Infinite sets':infinite,'Truth tables':truth,'Euler, bipartite and components':graphs12};
