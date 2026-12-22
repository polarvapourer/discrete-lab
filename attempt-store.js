import {baseSets,fmt,regionWords} from './diagrams.js';

export const historyPrefix='discrete-lab-history-v1:';
const maxRecordBytes=131072;
const maxRows=50;
const maxDetails=50;
const maxDateMs=8640000000000000;
const safeParse=raw=>JSON.parse(raw,(k,v)=>(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v);
export function newAttemptId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
}

// One key per attempt keeps independent tabs from replacing each other's history.
export function saveRecord(id,entry) {
  if(typeof id!=='string'||!id.length||id.length>128)return;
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
    case 'venn3': return f.numbered ? 'A = {1, 2, 3, 5} · B = {1, 2, 4, 6} · C = {1, 3, 4, 7} · U = {1, …, 8}' : [f.caption,Object.entries(f.labels??{}).map(([n,v])=>regionWords[n]+': '+v).join(', '),f.shaded?.length?'Shaded: '+f.shaded.map(n=>regionWords[n]).join('; '):''].filter(Boolean).join(' · ');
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
      const raw=storage.getItem(key);
      if(typeof raw!=='string'||raw.length>maxRecordBytes)continue;
      const r=safeParse(raw);
      if(!r || !['paper','question'].includes(r.kind) || ![r.source,r.title,r.result].every(v=>typeof v==='string'&&v.length<=2048) ||
         !(r.date===null || (Number.isSafeInteger(r.date)&&r.date>=0&&r.date<=maxDateMs)) ||
         !Array.isArray(r.rows) || r.rows.length>maxRows ||
         !r.rows.every(row=>row && typeof row.label==='string' && row.label.length<=2048 && Array.isArray(row.details) && row.details.length<=maxDetails && row.details.every(v=>typeof v==='string'&&v.length<=4096)))continue;
      entries.push({
        kind:r.kind,
        source:r.source,
        title:r.title,
        result:r.result,
        date:r.date,
        rows:r.rows.map(row=>({label:row.label,details:[...row.details]})),
      });
    } catch { /* Ignore a damaged entry and keep the other attempts readable. */ }
  }
  return entries.sort((a,b)=>(b.date??0)-(a.date??0));
}
