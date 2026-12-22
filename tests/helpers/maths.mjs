// Independent evaluators for checking answer keys. The app never imports this file.
const operations=[['↔',(a,b)=>a===b],['→',(a,b)=>!a||b],['∨',(a,b)=>a||b],['∧',(a,b)=>a&&b]];

// Loosest connective first. → groups to the right; mixed ∧ and ∨ must be bracketed.
export function holds(formula,world){
  const tokens=formula.match(/[A-Z]|[¬∧∨→↔()⊥]/g)??[];
  if(tokens.join('')!==formula.replace(/\s/g,''))throw Error('Cannot read '+formula);
  let i=0;
  function atom(){
    const t=tokens[i++];
    if(t==='¬')return !atom();
    if(t==='('){const v=level(0);if(tokens[i++]!==')')throw Error('Unclosed bracket in '+formula);return v;}
    if(t==='⊥')return false;
    if(!(t in world))throw Error('Unknown letter '+t+' in '+formula);
    return world[t];
  }
  function level(n){
    if(n===operations.length)return atom();
    const left=level(n+1);
    if(tokens[i]!==operations[n][0])return left;
    i++;
    const right=level(n);
    return operations[n][1](left,right);
  }
  const value=level(0);
  if(i!==tokens.length)throw Error('Trailing symbols in '+formula);
  return value;
}
export function worlds(...formulas){
  const letters=[...new Set(formulas.join('').match(/[A-Z]/g))].sort();
  return Array.from({length:2**letters.length},(_,n)=>Object.fromEntries(letters.map((l,i)=>[l,!((n>>(letters.length-1-i))&1)])));
}
export const tautology=f=>worlds(f).every(w=>holds(f,w));
export const satisfiable=f=>worlds(f).some(w=>holds(f,w));
export const equivalent=(f,g)=>worlds(f,g).every(w=>holds(f,w)===holds(g,w));
export function valid(sequent){
  const [left,goal]=sequent.split('⊢').map(s=>s.trim());
  const premises=left?left.split(',').map(s=>s.trim()):[];
  return worlds(...premises,goal).every(w=>!premises.every(p=>holds(p,w))||holds(goal,w));
}
export function refutes(sequent,world){
  const [left,goal]=sequent.split('⊢').map(s=>s.trim());
  return left.split(',').every(p=>holds(p.trim(),world))&&!holds(goal,world);
}
// "P = T, Q = F" → {P:true, Q:false}
export const readWorld=text=>Object.fromEntries([...text.matchAll(/([A-Z]) = ([TF])/g)].map(m=>[m[1],m[2]==='T']));

// Graphs: vertices is a list, edges a list of pairs.
export function reach(start,edges,directed=false){
  const seen=new Set([start]);
  for(const v of seen)for(const [a,b] of edges){if(a===v)seen.add(b);if(!directed&&b===v)seen.add(a);}
  return seen;
}
export const components=(vertices,edges)=>new Set(vertices.map(v=>[...reach(v,edges)].sort().join())).size;
export const connected=(vertices,edges)=>components(vertices,edges)===1;
export const degree=(v,edges)=>edges.flat().filter(x=>x===v).length;
export const without=(edges,edge)=>edges.filter(e=>e!==edge);
export const isBridge=(vertices,edges,edge)=>components(vertices,without(edges,edge))>components(vertices,edges);
export const hasCycle=(vertices,edges)=>edges.length>vertices.length-components(vertices,edges);
export const isTree=(vertices,edges)=>connected(vertices,edges)&&!hasCycle(vertices,edges);
export function bipartite(vertices,edges){
  return Array.from({length:2**vertices.length},(_,n)=>n).some(n=>edges.every(([a,b])=>((n>>vertices.indexOf(a))&1)!==((n>>vertices.indexOf(b))&1)));
}
export const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
export const pairsOf=xs=>xs.flatMap((a,i)=>xs.slice(i+1).map(b=>[a,b]));
// Every simple graph with the given number of vertices, optionally with a fixed number of edges.
export function* graphs(n,size){
  const all=pairsOf(range(0,n-1));
  for(let m=0;m<2**all.length;m++){
    const edges=all.filter((_,i)=>(m>>i)&1);
    if(size===undefined||edges.length===size)yield edges;
  }
}
// Relations: X is a list, R a predicate.
export function properties(X,R){
  return {
    reflexive:X.every(x=>R(x,x)),
    symmetric:X.every(x=>X.every(y=>!R(x,y)||R(y,x))),
    antisymmetric:X.every(x=>X.every(y=>!R(x,y)||!R(y,x)||x===y)),
    transitive:X.every(x=>X.every(y=>X.every(z=>!R(x,y)||!R(y,z)||R(x,z)))),
  };
}
export const subsetsOf=xs=>xs.reduce((all,x)=>[...all,...all.map(s=>[...s,x])],[[]]);
export function functionsFrom(domain,codomain){
  return domain.reduce((all,x)=>all.flatMap(f=>codomain.map(y=>new Map([...f,[x,y]]))),[new Map()]);
}
export const permutations=xs=>xs.length?xs.flatMap((x,i)=>permutations(xs.toSpliced(i,1)).map(p=>[x,...p])):[[]];
export const hasEulerTrail=edges=>{
  const walk=(v,left)=>!left.length||left.some((e,i)=>e.includes(v)&&walk(e[0]===v?e[1]:e[0],left.toSpliced(i,1)));
  return [...new Set(edges.flat())].some(v=>walk(v,edges));
};
export const hasEulerCircuit=edges=>{
  const walk=(v,left,home)=>left.length?left.some((e,i)=>e.includes(v)&&walk(e[0]===v?e[1]:e[0],left.toSpliced(i,1),home)):v===home;
  return walk(edges[0][0],edges,edges[0][0]);
};
export const hasHamiltonianCycle=(vertices,edges)=>{
  const joined=(a,b)=>edges.some(e=>e.includes(a)&&e.includes(b)&&a!==b);
  return vertices.length>2&&permutations(vertices.slice(1)).some(p=>[vertices[0],...p].every((v,i,t)=>joined(v,t[(i+1)%t.length])));
};

// Proof without the classical rule: search every Kripke model with one root and up to two later worlds.
// A refutation proves that the classical rule is needed.
export function refutedWithoutClassical(sequent){
  const frames=[[[0]],[[0,1],[1]],[[0,1,2],[1,2],[2]],[[0,1,2],[1],[2]]];
  const [left,goal]=sequent.split('⊢').map(s=>s.trim());
  const premises=left?left.split(',').map(s=>s.trim()):[];
  const letters=[...new Set(sequent.match(/[A-Z]/g))];
  return frames.some(above=>{
    const upward=subsetsOf(above.map((_,i)=>i)).filter(s=>s.every(i=>above[i].every(j=>s.includes(j))));
    return functionsFrom(letters,upward).some(v=>{
      const force=(f,w)=>evaluate(f,l=>v.get(l).includes(w),(test)=>above[w].every(test),w,force);
      return premises.every(p=>force(p,0))&&!force(goal,0);
    });
  });
}
// Splits a formula at its loosest connective and applies the Kripke clause for it.
function evaluate(formula,letter,later,w,force){
  let f=formula.replace(/\s/g,'');
  const outer=()=>{let d=0;for(let i=0;i<f.length;i++){if(f[i]==='(')d++;if(f[i]===')')d--;if(!d&&i<f.length-1)return false;}return f[0]==='(';};
  while(outer())f=f.slice(1,-1);
  for(const op of ['→','∨','∧']){
    let d=0;
    for(let i=0;i<f.length;i++){
      if(f[i]==='(')d++;else if(f[i]===')')d--;
      else if(!d&&f[i]===op){
        const a=f.slice(0,i),b=f.slice(i+1);
        return op==='→'?later(u=>!force(a,u)||force(b,u)):op==='∨'?force(a,w)||force(b,w):force(a,w)&&force(b,w);
      }
    }
  }
  if(f[0]==='¬')return later(u=>!force(f.slice(1),u));
  return letter(f);
}
