import {baseSets,fmt} from './diagrams.js';

export const historyPrefix='discrete-lab-history-v1:';
export function newAttemptId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
}

// One key per attempt keeps independent tabs from replacing each other's history.
export function saveRecord(id,entry) {
  try {
    localStorage.setItem(historyPrefix+id,JSON.stringify(entry));
  } catch {
    if(!document.getElementById('historyWarning')){
      const notice=document.createElement('p');
      notice.id='historyWarning';
      notice.className='message';
      notice.setAttribute('role','status');
      notice.textContent='Your browser could not save this attempt to history.';
      document.querySelector('main')?.prepend(notice);
    }
  }
}

export function figureText(f) {
  if(!f)return '';
  switch(f.type){
    case 'venn': {
      const {A,B}=f.sets??baseSets;
      return 'U = {1, …, 8}, A = '+fmt(A)+', B = '+fmt(B);
    }
    case 'mapping': return 'Codomain 1 to '+f.targets+' · '+f.values.map((v,i)=>'abc'[i]+' ↦ '+v).join(', ');
    case 'relation': return 'Relation on {1, 2, 3}: '+(f.pairs.map(p=>'('+p[0]+', '+p[1]+')').join(', ')||'∅');
    case 'graph': return 'Vertices A–E · '+(f.directed?'Arrows: ':'Edges: ')+f.edges.map(p=>p[0]+(f.directed?' → ':'—')+p[1]).join(', ');
    case 'composition': return [f.rules.f,f.rules.g].join('; ');
    default: return [f.body,f.caption].filter(Boolean).join('\n');
  }
}

export function recordCheck(source,title,result,details) {
  saveRecord('check-'+newAttemptId(),{kind:'question',source,title,result,date:Date.now(),rows:[{label:'Answer check',details}]});
}

export function readRecords(storage) {
  const entries=[];
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i);
    if(!key?.startsWith(historyPrefix))continue;
    try {
      const r=JSON.parse(storage.getItem(key));
      if(!r || !['paper','question'].includes(r.kind) || ![r.source,r.title,r.result].every(v=>typeof v==='string') ||
         !(r.date===null || Number.isSafeInteger(r.date)) || !Array.isArray(r.rows) ||
         !r.rows.every(row=>row && typeof row.label==='string' && Array.isArray(row.details) && row.details.every(v=>typeof v==='string')))continue;
      entries.push(r);
    } catch { /* Ignore a damaged entry and keep the other attempts readable. */ }
  }
  return entries.sort((a,b)=>(b.date??0)-(a.date??0));
}
