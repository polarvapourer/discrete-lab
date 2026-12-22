// Facts about small relations and graphs. A pair or an edge is a two-character string such as 'AB'.
const letters=text=>[...new Set(text)].sort();
export const inverse=R=>R.map(p=>p[1]+p[0]).sort();
// S ∘ R in the course order: R acts first.
export const compose=(R,S)=>[...new Set(R.flatMap(([a,b])=>S.filter(p=>p[0]===b).map(p=>a+p[1])))].sort();
export const classesOf=(X,R)=>X.filter((x,i)=>!X.slice(0,i).some(y=>R.includes(x+y))).map(x=>X.filter(y=>y===x||R.includes(x+y)));
export const fromPartition=blocks=>blocks.flatMap(b=>b.flatMap(x=>b.map(y=>x+y))).sort();
export function reachable(start,edges,directed=false){
  const seen=new Set([start]);
  for(const v of seen)for(const [a,b] of edges){if(a===v)seen.add(b);if(!directed&&b===v)seen.add(a);}
  return letters([...seen]);
}
export const degreeOf=(v,edges)=>edges.filter(e=>e.includes(v)).length;
export const oddVertices=(V,edges)=>V.filter(v=>degreeOf(v,edges)%2);
export const strongComponent=(v,V,edges)=>V.filter(w=>reachable(v,edges,true).includes(w)&&reachable(w,edges,true).includes(v));
export const strongComponents=(V,edges)=>[...new Set(V.map(v=>strongComponent(v,V,edges).join('')))];
// The vertices an even number of steps from A in a connected graph, or null when an odd cycle prevents two sides.
export function sideOf(start,V,edges){
  const side=new Map([[start,0]]);
  for(const [v,s] of side)for(const e of edges)if(e.includes(v)){
    const w=e[0]===v?e[1]:e[0];
    if(!side.has(w))side.set(w,1-s);
    else if(side.get(w)===s)return null;
  }
  return V.filter(v=>side.get(v)===0);
}
export function eulerKind(V,edges){
  const used=V.filter(v=>degreeOf(v,edges)),odd=oddVertices(V,edges).length;
  if(!used.length||reachable(used[0],edges).length!==used.length)return 'Neither';
  return odd===0?'An Euler circuit':odd===2?'An open Euler trail':'Neither';
}
