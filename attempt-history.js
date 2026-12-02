import {esc} from './diagrams.js';
import {historyPrefix,readRecords} from './attempt-store.js';

const list=document.getElementById('attempts');
const filter=document.getElementById('attemptKind');
const more=document.getElementById('moreAttempts');
const count=document.getElementById('attemptCount');
let limit=20;
function reviewRow(row,fold){
  const title=esc(row.label);
  const body=row.details.filter(Boolean).map(line=>'<p>'+esc(line)+'</p>').join('');
  return fold?'<details class="history-question"><summary>'+title+'</summary>'+body+'</details>':
    '<section><h3>'+title+'</h3>'+body+'</section>';
}
function render(){
  let records;
  try { records=readRecords(localStorage); }
  catch { list.textContent='Your browser could not open its saved history.';more.hidden=true;return; }
  const selected=records.filter(r=>filter.value==='all'||r.kind===filter.value);
  count.textContent=selected.length+' saved '+(selected.length===1?'attempt':'attempts');
  list.innerHTML=selected.slice(0,limit).map(r=>{
    const when=r.date?new Date(r.date).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'Earlier saved attempt';
    return '<details class="history-entry"><summary><small>'+esc(r.source)+' · '+esc(when)+'</small><strong>'+esc(r.title)+'</strong><span>'+esc(r.result)+'</span></summary>'+
      r.rows.map(row=>reviewRow(row,r.kind==='paper' && r.rows.length>1)).join('')+'</details>';
  }).join('') || '<p>No saved attempts here yet. Generate a paper or check an answer to start your record.</p>';
  more.hidden=selected.length<=limit;
}
filter.addEventListener('change',()=>{limit=20;render();});
more.addEventListener('click',()=>{limit+=20;render();});
window.addEventListener('pageshow',render);
window.addEventListener('storage',event=>{if(event.key===null||event.key.startsWith(historyPrefix))render();});
render();
