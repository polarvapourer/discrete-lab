import {recordCheck} from './attempt-store.js';
import {pythonPanel} from './python-panel.js';
import {venn3Figure,regionWords,esc,fmt} from './diagrams.js';
import {derivations,laws,lawMeaning,regions,regionsOf,setPython,regionPython} from './set-laws.js';
import {readFormula,tableRows,firstWrong,rowText} from './truth-table.js';

// Four untimed tools: laws step by step, shading, Hilbert’s Hotel and the truth table builder.
export const shadeTasks=['A ∩ (B ∪ C)','(A ∪ B) ∖ C','A ∖ (B ∪ C)','(A ∩ B) ∪ C','(A ∩ B) ∖ C','A ∪ (B ∩ C)','(A ∪ B) ∩ (A ∪ C)','Aᶜ ∩ (B ∪ C)','(A ∩ B ∩ C)ᶜ','(A △ B) ∖ C','(B ∩ C) ∖ A','(A ∪ B ∪ C)ᶜ'];
const hotelMoves=[
  {name:'One new guest',guest:n=>n+1,rule:'n + 1',arrivals:n=>n===1?'New guest':'',room:'The new guest takes room 1.',code:'n + 1'},
  {name:'Five new guests',guest:n=>n+5,rule:'n + 5',arrivals:n=>n<=5?'New guest '+n:'',room:'The new guests take rooms 1 to 5.',code:'n + 5'},
  {name:'A coach with infinitely many passengers',guest:n=>2*n,rule:'2n',arrivals:n=>n%2?'Passenger '+(n+1)/2:'',room:'Passenger n takes room 2n − 1, so passengers fill the odd rooms.',code:'2 * n'},
];
export const formulaTasks=['(P → Q) ∧ ¬Q','¬(P ∨ Q) ↔ (¬P ∧ ¬Q)','(P → Q) ∨ (Q → P)','(P ∧ Q) → R','P → (Q → R)','(P ∨ Q) ∧ ¬R','¬(P ∧ ¬Q) → R','(P → R) ∧ (Q → R)'];
const state={
  law:{at:0,done:1,pick:'',said:''},
  shade:{at:0,mode:'shade',picked:[],text:'',said:'',good:false},
  hotel:{at:0,room:7},
  table:{text:formulaTasks[0],formula:readFormula(formulaTasks[0]),cells:[],wrong:null,said:'',good:false},
};
const option=(value,text,on)=>`<option value="${esc(value)}" ${on?'selected':''}>${esc(text)}</option>`;
const choose=(field,label,items,selected)=>`<label>${label} <select data-field="${field}">${items.map((v,i)=>option(i,v,i===selected)).join('')}</select></label>`;
const say=(text,good)=>`<div aria-live="polite">${text?`<p class="message ${good?'good':''}">${esc(text)}</p>`:''}</div>`;
const button=(tool,text,kind='secondary')=>`<button class="${kind}" data-tool="${tool}">${text}</button>`;
const panel=(title,prompt,body,python)=>`<section class="panel explore"><div class="panelhead"><span class="kicker">Exploration</span></div><div class="panelbody"><h2>${title}</h2><p class="prompt">${prompt}</p>${body}${python?pythonPanel(python):''}</div></section>`;

function lawTool(){
  const s=state.law,d=derivations[s.at],finished=s.done===d.lines.length;
  const text=l=>Array.isArray(l)?l[0]:l;
  const rows=d.lines.slice(0,s.done).map((l,i)=>`<li>${i?'= ':''}<span class="set-line">${esc(text(l))}</span>${i?` <small>${esc(l[1])}</small>`:''}</li>`).join('');
  const next=finished?'':`<li>= <span class="set-line">${esc(d.lines[s.done][0])}</span> <label class="law-pick">Law <select data-field="law"><option value="">Choose a law</option>${laws.map(l=>option(l,l,l===s.pick)).join('')}</select></label></li>`;
  return panel('Name the law at each step','Each line follows from the one above by one law. Name it to unlock the next line.',
    choose('lawTask','Exercise',derivations.map(x=>x.title),s.at)+`<ol class="law-steps">${rows}${next}</ol>`+say(s.said,s.said.startsWith('Correct'))+
    `<div class="actions">${finished?button('lawNext','Next exercise','primary')+button('lawRestart','Start again'):button('lawCheck','Check this step','primary')}</div>`,
    regionPython+d.lines.slice(0,s.done).map(l=>'print('+setPython(text(l))+')').join('\n'));
}
function shadeTool(){
  const s=state.shade,target=regionsOf(shadeTasks[s.at]),writing=s.mode==='write';
  const boxes='<fieldset class="explorefieldset region-list"><legend>Regions</legend>'+regions.map(n=>`<label><input type="checkbox" data-field="region" value="${n}" ${s.picked.includes(n)?'checked':''}> ${regionWords[n]}</label>`).join('')+'</fieldset>';
  return panel(writing?'Write an expression':'Shade a region',writing?'Write any expression that gives exactly the shaded region. Equivalent answers are accepted.':'Shade every region that belongs to this set. Select the diagram or use the list.',
    `<div class="minitabs" role="group" aria-label="Task">${[['shade','Shade'],['write','Write']].map(([k,v])=>`<button class="${k===s.mode?'selected':''}" data-tool="mode-${k}" aria-pressed="${k===s.mode}">${v}</button>`).join('')}</div>`+
    choose('shadeTask','Exercise',shadeTasks.map((e,i)=>writing?'Region '+(i+1):e),s.at)+
    (writing?venn3Figure({shaded:target,title:'Shaded region'})+`<label class="answerlabel" for="shadeText">Your expression</label><input id="shadeText" class="set-input" data-field="shadeText" value="${esc(s.text)}" maxlength="200" autocomplete="off" spellcheck="false" aria-describedby="shadeKeys"><p id="shadeKeys" class="prompt">Type <code>n</code> for ∩, <code>u</code> for ∪, <code>-</code> for ∖, <code>^</code> for △ and <code>'</code> for a complement.</p>`
      :`<p class="answerlabel">${esc(shadeTasks[s.at])}</p>`+venn3Figure({shaded:s.picked,title:'Your shading',pressable:true})+boxes)+
    say(s.said,s.good)+`<div class="actions">${button('shadeCheck','Check answer','primary')}${button('shadeNext','Next exercise')}</div>`,
    s.good?regionPython+'print('+setPython(shadeTasks[s.at])+')':'');
}
function hotelTool(){
  const s=state.hotel,m=hotelMoves[s.at],rooms=Array.from({length:10},(_,i)=>i+1);
  const old=n=>{const from=rooms.find(k=>m.guest(k)===n);return from?'Guest '+from:'';};
  return panel('Run Hilbert’s Hotel','Every room 1, 2, 3, … is taken. Choose who arrives and see where everyone goes.',
    choose('hotel','Arrivals',hotelMoves.map(x=>x.name),s.at)+`<label>Follow the guest in room <input type="number" data-field="hotelRoom" value="${s.room}" min="1" max="999999" step="1"></label>`+
    `<div class="table-scroll" tabindex="0" role="region" aria-label="Rooms after the move"><table class="truth"><thead><tr><th scope="col">Room</th><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody>${rooms.map(n=>`<tr><th scope="row">${n}</th><td>Guest ${n}</td><td>${m.arrivals(n)||old(n)}</td></tr>`).join('')}</tbody></table></div>`+
    `<output aria-live="polite" class="message good">The guest in room n moves to room ${m.rule}. The guest in room ${s.room} goes to room ${m.guest(s.room)}. ${m.room} Different guests get different rooms, because the rule is injective.</output>`,
    'for n in range(1, 11):\n    print("guest", n, "moves to room", '+m.code+')');
}
function tableTool(){
  const s=state.table,f=s.formula,rows=tableRows(f.letters);
  const head=f.letters.map(l=>`<th scope="col">${l}</th>`).join('')+f.columns.map(c=>`<th scope="col">${esc(c.text)}</th>`).join('');
  const body=rows.map((row,r)=>'<tr>'+f.letters.map(l=>`<td>${row[l]?'T':'F'}</td>`).join('')+f.columns.map((c,i)=>{const v=s.cells[i]?.[r]??'',bad=s.wrong?.column===i&&s.wrong.row===r;return `<td><button class="matrixbtn truthcell ${bad?'wrong':''}" data-cell="${i}-${r}" aria-label="${esc(c.text)}, ${rowText(row)}: ${v||'blank'}${bad?', first wrong cell':''}">${v||'·'}</button></td>`;}).join('')+'</tr>').join('');
  return panel('Build a truth table','Fill in the columns from left to right. Select a cell to change it from blank to T to F. There is no time limit.',
    `<label class="answerlabel" for="formulaText">Formula</label><input id="formulaText" class="set-input" data-field="formula" value="${esc(s.text)}" maxlength="80" autocomplete="off" spellcheck="false" aria-describedby="formulaKeys"><p id="formulaKeys" class="prompt">Type <code>~</code> for ¬, <code>&amp;</code> for ∧, <code>|</code> for ∨, <code>-&gt;</code> for → and <code>&lt;-&gt;</code> for ↔. Use up to four capital letters.</p>`+
    `<div class="actions">${button('formulaUse','Use this formula')}${button('formulaNext','Give me a formula')}</div>`+
    `<div class="table-scroll" tabindex="0" role="region" aria-label="Truth table for ${esc(f.text)}"><table class="truth"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`+
    say(s.said,s.good)+`<div class="actions">${button('tableCheck','Check my table','primary')}${button('tableClear','Clear')}</div>`,
    s.good?`from itertools import product\n\nfor ${f.letters.join(', ')}${f.letters.length===1?',':''} in product((True, False), repeat=${f.letters.length}):\n    print(${f.letters.join(', ')}, ${f.python})`:'');
}
// Topics 4 to 7 in the Workspace.
export const exploreTopic=topic=>[lawTool,shadeTool,hotelTool,tableTool][topic-4]();

const task=(list,value)=>{const i=Number(value);return Number.isInteger(i)&&i>=0&&i<list.length?i:0;};
const startLaw=at=>{state.law={at,done:1,pick:'',said:''};};
const startShade=(at,mode=state.shade.mode)=>{state.shade={at,mode,picked:[],text:'',said:'',good:false};};
function useFormula(text){
  const formula=readFormula(text);
  state.table={text,formula,cells:[],wrong:null,said:'',good:false};
}
export const toolFields=new Set(['law','lawTask','shadeTask','shadeText','region','hotel','hotelRoom','formula']);
export function changeTool(field,value){
  if(field==='lawTask')startLaw(task(derivations,value));
  else if(field==='law'){state.law.pick=laws.includes(value)?value:'';state.law.said='';}
  else if(field==='shadeTask')startShade(task(shadeTasks,value));
  else if(field==='shadeText'){state.shade.text=String(value).slice(0,200);}
  else if(field==='region'){
    const n=Number(value),s=state.shade;
    if(regions.includes(n)){s.picked=s.picked.includes(n)?s.picked.filter(x=>x!==n):[...s.picked,n];s.said='';s.good=false;}
  }
  else if(field==='hotel')state.hotel.at=task(hotelMoves,value);
  else if(field==='hotelRoom'){const n=Number(value);if(Number.isInteger(n)&&n>=1&&n<=999999)state.hotel.room=n;}
  else if(field==='formula')state.table.text=String(value).slice(0,80);
}
export function pressCell(id){
  const [c,r]=String(id).split('-').map(Number),s=state.table;
  if(!s.formula.columns[c]||!Number.isInteger(r)||r<0||r>=2**s.formula.letters.length)return;
  (s.cells[c]??=[])[r]={'':'T',T:'F',F:''}[s.cells[c][r]??''];
  s.wrong=null;s.said='';s.good=false;
}
function checkLaw(){
  const s=state.law,d=derivations[s.at],law=d.lines[s.done]?.[1];
  if(!law)return;
  if(!s.pick){s.said='Choose a law first.';return;}
  if(s.pick!==law){s.said='Not '+s.pick+'. '+lawMeaning[s.pick]+' Compare the two lines and say what changed.';return;}
  s.done++;s.pick='';s.said='Correct. '+lawMeaning[law];
  if(s.done===d.lines.length){s.said+=' You have finished this one.';recordCheck('Set laws',d.title,'Correct',d.lines.map((l,i)=>i?'= '+l[0]+' ('+l[1]+')':l));}
}
function checkShade(){
  const s=state.shade,target=regionsOf(shadeTasks[s.at]);
  let mine=s.picked,name='';
  s.good=false;
  if(s.mode==='write'){
    try{
      if(/[{]/.test(s.text))throw Error('Use A, B, C, U and ∅ here, not particular members.');
      mine=regionsOf(s.text);
    }catch(e){s.said=e.message;return;}
  }
  const extra=mine.find(n=>!target.includes(n)),lost=target.find(n=>!mine.includes(n));
  name=extra!==undefined?'Your answer includes “'+regionWords[extra]+'”. Check whether it belongs.':lost!==undefined?'So far so good, but at least one region is missing.':'';
  if(s.mode==='write'&&name)name=extra!==undefined?'Your expression also picks “'+regionWords[extra]+'”, which is not shaded.':'Your expression misses “'+regionWords[lost]+'”.';
  s.good=!name;
  s.said=name||(s.mode==='write'?'Correct. Your expression gives exactly the shaded region.':'Correct. '+shadeTasks[s.at]+' covers: '+target.map(n=>regionWords[n]).join('; ')+'.');
  recordCheck('Venn diagrams',s.mode==='write'?'Write an expression':'Shade '+shadeTasks[s.at],s.good?'Correct':'Incorrect',['Your answer: '+(s.mode==='write'?s.text:mine.map(n=>regionWords[n]).join('; ')||'nothing shaded'),s.said]);
}
function checkTable(){
  const s=state.table;
  s.wrong=firstWrong(s.formula,s.cells);
  s.good=!s.wrong;
  if(s.good){
    const last=tableRows(s.formula.letters).map(r=>s.formula.value(r));
    s.said='Correct. Every column is right. '+(last.every(Boolean)?'The formula is a tautology.':last.some(Boolean)?'The formula is true on '+last.filter(Boolean).length+' of '+last.length+' rows.':'The formula is false on every row.');
  }else{
    const {column,row,blank,inputs}=s.wrong,c=s.formula.columns[column];
    s.said='First '+(blank?'empty':'wrong')+' cell: column '+c.text+', row '+rowText(tableRows(s.formula.letters)[row])+'. On this row '+inputs+'. Apply the rule for '+c.op+'.';
  }
  recordCheck('Truth table builder',s.formula.text,s.good?'Correct':'Incorrect',[s.said]);
}
export function pressTool(name){
  if(name==='lawCheck')checkLaw();
  else if(name==='lawRestart')startLaw(state.law.at);
  else if(name==='lawNext')startLaw((state.law.at+1)%derivations.length);
  else if(name==='mode-shade'||name==='mode-write')startShade(state.shade.at,name.slice(5));
  else if(name==='shadeCheck')checkShade();
  else if(name==='shadeNext')startShade((state.shade.at+1)%shadeTasks.length);
  else if(name==='tableCheck')checkTable();
  else if(name==='tableClear')useFormula(state.table.formula.text);
  else if(name==='formulaNext')useFormula(formulaTasks[(formulaTasks.indexOf(state.table.formula.text)+1)%formulaTasks.length]);
  else if(name==='formulaUse'){
    try{
      const f=readFormula(state.table.text);
      if(!f.columns.length)throw Error('Use at least one connective, for example ¬P.');
      useFormula(state.table.text);
    }catch(e){state.table.said=e.message;state.table.good=false;state.table.wrong=null;}
  }
}
