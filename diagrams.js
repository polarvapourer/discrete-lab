const icons = {
 sets:'<circle cx="8.5" cy="12" r="6"/><circle cx="15.5" cy="12" r="6"/>',
 relations:'<rect x="3" y="4" width="5" height="5" rx="1.3"/><rect x="16" y="15" width="5" height="5" rx="1.3"/><path d="M8 6.5h6a4 4 0 0 1 4 4v4M14.5 11.5l3.5 3.5 3.5-3.5"/>',
 functions:'<path d="M5 19c4 3 5-2 6-9s2-9 6-6M6.5 10H16"/>',
 graphs:'<path d="m5 17 6-12 8 12H5"/><g fill="currentColor"><circle cx="5" cy="17" r="2.3"/><circle cx="11" cy="5" r="2.3"/><circle cx="19" cy="17" r="2.3"/></g>',
 book:'<path d="M3 5.5c4-1.5 7-.4 9 1.4 2-1.8 5-2.9 9-1.4v14c-4-1.5-7-.4-9 1.4-2-1.8-5-2.9-9-1.4zM12 7v14"/>',
 pencil:'<path d="m4 16-1 5 5-1L20 8l-4-4zM13.5 6.5l4 4"/>',
 hint:'<path d="M8 16c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7zM9 19h6m-5 3h4"/>',
 laws:'<path d="M12 4v16M5 7h14M8 20h8"/><path d="m5 7-3 7h6zM19 7l-3 7h6z"/>',
 venn:'<circle cx="8.5" cy="9" r="5.5"/><circle cx="15.5" cy="9" r="5.5"/><circle cx="12" cy="15" r="5.5"/>',
 infinity:'<path d="M12 12c-2-3-4-4-6-4a4 4 0 0 0 0 8c2 0 4-1 6-4s4-4 6-4a4 4 0 0 1 0 8c-2 0-4-1-6-4z"/>',
 table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M3 15h18M12 4v16"/>',
 guide:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8m-8 4h8m-8 4h5"/>'};
export function icon(name){const body=Object.hasOwn(icons,name)?icons[name]:'';return '<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">'+body+'</svg>'}
export const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const textAt=(x,y,value,attr='')=>`<text x="${x}" y="${y}" text-anchor="middle" ${attr}>${esc(value)}</text>`;
function board(name,content,caption){return `<div class="board"><div class="boardtop"><span>${esc(name)}</span><span aria-hidden="true">＋</span></div>${content}<div class="legend">${esc(caption)}</div></div>`;}
function svg(view,body,description){return `<svg class="fig" viewBox="${view}" role="img" aria-label="${esc(description)}" fill="#26200d">${body}</svg>`;}
export const baseSets = {A:[1,2,3,4], B:[3,4,5,6]};
export const universe=[1,2,3,4,5,6,7,8];
export const fmt = xs=>xs.length?'{'+xs.join(', ')+'}':'∅';
export function vennFigure(sets=baseSets,selected=[],interactive=false){
 const groups=[[],[],[],[]];
 for(const n of universe){const a=sets.A.includes(n),b=sets.B.includes(n);groups[a?(b?1:0):b?2:3].push(n);}
 // Centre each column within its disjoint Venn region. Compress longer lists into a small grid.
 function numbers(group,cx,cy){
  const cols=group.length>4?2:1,rows=Math.ceil(group.length/cols),dy=Math.min(25,75/Math.max(1,rows-1));
  return group.map((n,i)=>{const x=cx+((i%cols)-(cols-1)/2)*17,y=cy+(Math.floor(i/cols)-(rows-1)/2)*dy;
   return (interactive?`<g data-venn="${n}"><circle cx="${x}" cy="${y-5}" r="12" fill="transparent"/>`:'')+(selected.includes(n)?`<circle cx="${x}" cy="${y-5}" r="10" fill="#26200d"/>`:'')+textAt(x,y,n,`font-size="16" font-family="monospace" fill="${selected.includes(n)?'#fff':'#26200d'}"`)+(interactive?'</g>':'');}).join('');
 }
 const caption='A = '+fmt(sets.A)+'     ·     B = '+fmt(sets.B);
 const content='<circle cx="199" cy="99" r="83" fill="#f7d54a" fill-opacity=".88" stroke="#b88a00" stroke-width="1.6"/><circle cx="295" cy="99" r="83" fill="#c9b98a" fill-opacity=".7" stroke="#7c6a3a" stroke-width="1.6"/>'+textAt(155,45,'A','font-family="Georgia" font-size="21" font-style="italic"')+textAt(338,45,'B','font-family="Georgia" font-size="21" font-style="italic"')+textAt(53,30,'U','font-family="Georgia" font-size="19" font-style="italic"')+numbers(groups[0],182,108)+numbers(groups[1],247,108)+numbers(groups[2],313,108)+numbers(groups[3],414,104);
 return board('Venn diagram',svg('35 0 420 194',content,caption+'; U contains the integers 1 to 8.'),caption+'     ·     U = {1, …, 8}');
}
const marker='<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#5c4500"/></marker></defs>';
export function relationFigure(pairs,editable=false){
 const rows=[1,2,3],header='<tr><th scope="col">R</th>'+rows.map(n=>'<th scope="col">'+n+'</th>').join('')+'</tr>';
 const body=rows.map(a=>'<tr><th scope="row">'+a+'</th>'+rows.map(b=>{const pair=''+a+b,yes=pairs.includes(pair);return '<td>'+(editable?`<button class="matrixbtn" data-pair="${pair}" aria-label="Pair (${a}, ${b})" aria-pressed="${yes}">${yes?'✓':'·'}</button>`:`<span aria-label="${yes?'present':'absent'}">${yes?'✓':'–'}</span>`)+'</td>';}).join('')+'</tr>').join('');
 return board('Relation matrix','<table class="mat" aria-label="Relation on 1, 2 and 3"><thead>'+header+'</thead><tbody>'+body+'</tbody></table>',editable?'Select a cell to add or remove its ordered pair.':'Row = first element   ·   Column = second element');
}
export function mappingFigure(values,targets){
 const letters=['a','b','c'], yy=(i,n)=>n===1?94:48+110*i/(n-1);
 let body=marker+textAt(130,20,'Domain','font-size="14"')+textAt(330,20,'Codomain','font-size="14"');
 values.forEach((v,i)=>{body+=`<path d="M146 ${yy(i,3)} L311 ${yy(v-1,targets)}" stroke="#5c4500" stroke-width="2" marker-end="url(#arrow)"/>`;});
 function node(x,y,v,color){return `<circle cx="${x}" cy="${y}" r="15" fill="${color}" stroke="#9a7a1a"/>`+textAt(x,y+5,v,'font-size="16"');}
 values.forEach((_,i)=>body+=node(130,yy(i,3),letters[i],'#fbe48a'));
 for(let i=0;i<targets;i++)body+=node(330,yy(i,targets),i+1,'#fffdf3');
 const caption=values.map((v,i)=>letters[i]+' ↦ '+v).join('     ·     ');
 return board('Mapping diagram',svg('55 0 350 185',body,caption+'. Codomain: 1 to '+targets),caption);
}
export function graphFigure(edges,directed){
 const xy={A:[80,105],B:[164,29],C:[328,46],D:[383,138],E:[204,158]};
 let body=marker;
 for(const [from,to] of edges){const [x,y]=xy[from],[a,b]=xy[to],len=Math.hypot(a-x,b-y),dx=(a-x)/len,dy=(b-y)/len;
 body+=`<line x1="${x+dx*18}" y1="${y+dy*18}" x2="${a-dx*19}" y2="${b-dy*19}" stroke="#5c4500" stroke-width="2.3" ${directed?'marker-end="url(#arrow)"':''}/>`;}
 for(const [k,[x,y]] of Object.entries(xy)){body+=`<circle cx="${x}" cy="${y}" r="17" fill="#fbe48a" stroke="#9a7a1a" stroke-width="1.7"/>`+textAt(x,y+6,k,'font-size="17"');}
 const caption=edges.map(e=>e[0]+(directed?' → ':'—')+e[1]).join('   ·   ')||'No edges';
 return board(directed?'Directed graph':'Undirected graph',svg('48 0 375 182',body,caption),caption);
}
// Three circles. A region is numbered by its bits: 4 is in A, 2 in B and 1 in C.
const circles={4:['A',158,92],2:['B',252,92],1:['C',205,168]};
const regionCentres=[[348,218],[205,212],[290,70],[247,143],[120,70],[163,143],[205,66],[205,117]];
// The numbered version puts one number in each region, in the order 1 for the centre to 8 for the outside.
export const numberedRegions=[7,6,5,3,4,2,1,0];
export function numberedVenn(selected=[]){
 return venn3Figure({numbered:true,shaded:numberedRegions.filter((_,i)=>selected.includes(i+1)),labels:Object.fromEntries(numberedRegions.map((n,i)=>[n,i+1])),
  caption:'A = {1, 2, 3, 5}   ·   B = {1, 2, 4, 6}   ·   C = {1, 3, 4, 7}   ·   U = {1, …, 8}'});
}
export function venn3Figure({shaded=[],labels={},title='Three-circle Venn diagram',caption='',pressable=false,numbered=false}){
 const outside='M30 5H380V255H30Z',ring=(x,y)=>`M${x-72} ${y}a72 72 0 1 0 144 0a72 72 0 1 0 -144 0Z`;
 const clips='<defs>'+Object.entries(circles).map(([bit,[,x,y]])=>`<clipPath id="v3in${bit}"><path d="${ring(x,y)}"/></clipPath><clipPath id="v3out${bit}"><path clip-rule="evenodd" d="${outside+ring(x,y)}"/></clipPath>`).join('')+'</defs>';
 const area=n=>[4,2,1].reduce((inner,bit)=>`<g clip-path="url(#v3${n&bit?'in':'out'}${bit})">${inner}</g>`,`<path d="${outside}" fill="${shaded.includes(n)?'#f5c518':'#fffdf3'}" ${pressable?`data-region="${n}"`:numbered?`data-venn="${labels[n]}"`:''}/>`);
 const lines=`<rect x="30" y="5" width="350" height="250" fill="none" stroke="#7c6a3a" stroke-width="1.6"/>`+Object.values(circles).map(([,x,y])=>`<circle cx="${x}" cy="${y}" r="72" fill="none" stroke="#7c6a3a" stroke-width="1.6"/>`).join('');
 const names=[['A',88,32],['B',322,32],['C',282,236],['U',46,24]].map(([v,x,y])=>textAt(x,y,v,'font-family="Georgia" font-size="19" font-style="italic"')).join('');
 const words=Object.entries(labels).map(([n,v])=>textAt(regionCentres[n][0],regionCentres[n][1]+5,v,'font-size="15" font-family="monospace" pointer-events="none"')).join('');
 const spoken=caption||(shaded.length?'Shaded: '+shaded.map(n=>regionWords[n]).join('; '):'Nothing is shaded');
 return board(title,svg('20 0 370 260',clips+[0,1,2,3,4,5,6,7].map(area).join('')+lines+names+words,spoken+(Object.keys(labels).length?'. '+Object.entries(labels).map(([n,v])=>regionWords[n]+': '+v).join('; '):'')),caption||(pressable?'Select a region to shade it.':'A, B and C are drawn inside U.'));
}
export const regionWords=['outside all three','C only','B only','B and C, not A','A only','A and C, not B','A and B, not C','A, B and C'];
// The first rule acts on the input. The second acts on that result.
export function composition(input, first, fRule, gRule) {
 return {type:'composition', input, first, rules:{f:fRule, g:gRule}};
}
function compositionFigure({input, first, rules}) {
 const second = first === 'f' ? 'g' : 'f';
 const nested = second+'('+first+'('+input+'))';
 const notation = '('+second+' ∘ '+first+')('+input+')';
 return board('Function composition',
  `<div class="composition"><div class="composition-expression">${esc(notation)} = ${esc(nested)}</div>
   <ol class="composition-steps"><li><span>First, apply ${esc(first)} to ${esc(input)}</span><b>${esc(rules[first])}</b></li>
   <li><span>Then apply ${esc(second)} to that result</span><b>${esc(rules[second])}</b></li></ol></div>`,
  'Both functions map integers to integers.');
}
export function figure(f,selected=[]){switch(f.type){
 case 'composition':return compositionFigure(f);
 case 'venn':return vennFigure(f.sets || baseSets,selected,true);
 case 'relation':return relationFigure(f.pairs);
 case 'mapping':return mappingFigure(f.values,f.targets);
 case 'graph':return graphFigure(f.edges,f.directed);
 case 'venn3':return f.numbered?numberedVenn(selected):venn3Figure(f);
 default:return board('Given information','<div class="mathcard'+(f.body.includes('\nLine 2')?' numbered-lines':'')+'">'+esc(f.body)+'</div>',f.caption);
}}
