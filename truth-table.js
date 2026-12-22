// Reads a formula and lists its columns in the order you would fill them in.
const aliases={'~':'¬','!':'¬','&':'∧','|':'∨','->':'→','=>':'→','<->':'↔','<=>':'↔'};
const rules={
  '∧':{order:3,apply:(a,b)=>a&&b,python:(a,b)=>'('+a+' and '+b+')'},
  '∨':{order:3,apply:(a,b)=>a||b,python:(a,b)=>'('+a+' or '+b+')'},
  '→':{order:2,apply:(a,b)=>!a||b,python:(a,b)=>'((not '+a+') or '+b+')'},
  '↔':{order:1,apply:(a,b)=>a===b,python:(a,b)=>'('+a+' == '+b+')'},
};
export const tf=value=>value?'T':'F';

export function readFormula(source){
  if(typeof source!=='string'||!source.trim()||source.length>80)throw Error('Enter a formula of 1 to 80 characters, for example (P → Q) ∧ ¬Q.');
  const pattern=/\s+|<->|<=>|->|=>|[A-Z¬~!∧&∨|→↔()]/gy,tokens=[];
  let at=0;
  while(at<source.length){
    const m=pattern.exec(source);
    if(!m)throw Error('Unrecognised symbol at character '+(at+1)+'. Use capital letters, brackets and ¬ ∧ ∨ → ↔.');
    if(m[0].trim())tokens.push(aliases[m[0]]??m[0]);
    at=pattern.lastIndex;
  }
  const columns=[];
  let i=0;
  function keep(node){if(!columns.some(c=>c.text===node.text))columns.push(node);return node;}
  const wrap=node=>node.parts.length===2?'('+node.text+')':node.text;
  function atom(){
    const t=tokens[i++];
    if(t==='¬'){const x=atom();return keep({text:'¬'+wrap(x),op:'¬',parts:[x],value:w=>!x.value(w),python:'(not '+x.python+')'});}
    if(t==='('){const x=level(1);if(tokens[i++]!==')')throw Error('Add a closing bracket to match the opening one.');return x;}
    if(/^[A-Z]$/.test(t??''))return {text:t,parts:[],value:w=>w[t],python:t};
    throw Error('Expected a letter, ¬ or an opening bracket.');
  }
  function level(order){
    let left=order===3?atom():level(order+1);
    let first;
    while(rules[tokens[i]]?.order===order){
      const op=tokens[i++];
      if(first&&op!==first)throw Error('Add brackets to show whether ∧ or ∨ comes first.');
      first=op;
      // An arrow groups to the right. The other connectives group to the left.
      const a=left,b=op==='→'?level(order):order===3?atom():level(order+1),r=rules[op];
      left=keep({text:wrap(a)+' '+op+' '+wrap(b),op,parts:[a,b],value:w=>r.apply(a.value(w),b.value(w)),python:r.python(a.python,b.python)});
    }
    return left;
  }
  const result=level(1);
  if(i!==tokens.length)throw Error('Check for a missing connective or an extra closing bracket.');
  const letters=[...new Set(tokens.filter(t=>/^[A-Z]$/.test(t)))].sort();
  if(letters.length>4)throw Error('Use at most four different letters.');
  return {...result,letters,columns};
}
export function tableRows(letters){
  return Array.from({length:2**letters.length},(_,n)=>Object.fromEntries(letters.map((l,i)=>[l,!((n>>(letters.length-1-i))&1)])));
}
export const rowText=row=>Object.entries(row).map(([l,v])=>l+' = '+tf(v)).join(', ');
// The first cell, column by column, whose entry is missing or wrong. cells[column][row] is 'T', 'F' or ''.
export function firstWrong(formula,cells){
  const rows=tableRows(formula.letters);
  for(const [c,column] of formula.columns.entries())for(const [r,row] of rows.entries()){
    const entry=cells[c]?.[r]??'';
    if(entry!==tf(column.value(row)))return {column:c,row:r,blank:!entry,
      inputs:column.parts.map(p=>p.text+' is '+tf(p.value(row))).join(' and ')};
  }
  return null;
}
