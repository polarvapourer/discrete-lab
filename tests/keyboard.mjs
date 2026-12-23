// Keyboard use: arrow keys stay inside a code block, and focus survives a redraw.
import test from 'node:test';
import assert from 'node:assert/strict';

const fake=globals=>{for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});};

test('arrow keys on a paper code block scroll it and do not change question',async()=>{
  const keys={},view={innerHTML:'',addEventListener(){},querySelector:()=>null};
  fake({document:{getElementById:id=>id==='paperView'?view:id==='paperPrint'?{}:null,body:{classList:{add(){},remove(){}}},addEventListener:(k,run)=>{keys[k]=run;}},
    window:{addEventListener(){}},location:{search:'?set=sets-venn,sets-proof',pathname:'/paper.html',origin:'http://localhost'},
    localStorage:{getItem:()=>null,setItem(){}},history:{replaceState(){}},setInterval:()=>0});
  await import('../paper.js?keys');
  const press=tag=>keys.keydown({key:'ArrowRight',target:{closest:s=>s.split(', ').includes(tag)?{}:null},preventDefault(){}});
  press('pre');
  assert.match(view.innerHTML,/Question 1 of 2/);
  press('button');
  assert.match(view.innerHTML,/Question 2 of 2/);
});

test('Play keeps keyboard focus in the model solution while it redraws',async()=>{
  const listeners={},focused=[];let tick;
  fake({document:{getElementById:()=>null,addEventListener(){},activeElement:{dataset:{gen:'play'}}},location:{search:'?gen=1&topic=Sets&level=Stretch&n=2&seed=focus&q=1',href:'http://localhost/'},
    localStorage:{getItem:()=>null,setItem(){}},history:{replaceState(){}},setInterval:run=>{tick=run;return 1;},clearInterval(){}});
  const {generatorView,wireGenerator}=await import('../practice-set.js?keys');
  let html=generatorView(()=>{html=generatorView(()=>{},true);},true);
  wireGenerator({addEventListener:(k,run)=>{listeners[k]=run;},querySelector:s=>({focus:()=>focused.push(s),click(){},remove(){}})});
  const press=data=>listeners.click({target:{closest:()=>({dataset:data,hasAttribute:k=>k.replace(/^data-/,'') in data})}});
  await press({gpick:html.match(/data-gpick="([^"]+)"/)[1]});await press({gen:'check'});await press({gen:'model'});await press({gen:'play'});
  focused.length=0;tick();
  assert.match(focused.at(-1),/data-gen="play"/);
});

test('buttons that redraw the Workspace leave focus on something in the new view',async()=>{
  const listeners=[],nodes={};let focused='';
  const node=id=>nodes[id]??={id,innerHTML:'',setAttribute(){},focus(){},scrollIntoView(){},
    addEventListener(type,run){if(id==='app'&&type==='click')listeners.push(run);},
    // Finds an element only when the drawn HTML has it.
    querySelector(s){const mark=s.startsWith('.')?'class="'+s.slice(1)+'"':s.slice(1,-1);return this.innerHTML.includes(mark)?{focus:()=>{focused=s;},click(){}}:null;}};
  fake({document:{getElementById:node,querySelector:()=>node('any'),addEventListener(){}},window:{addEventListener(){}},
    location:{search:'',pathname:'/',href:'http://localhost/'},history:{replaceState(){},pushState(){}},localStorage:{getItem:()=>null,setItem(){}}});
  await import('../app.js?keys');
  const press=data=>{focused='';const b={dataset:data,hasAttribute:()=>false,closest:s=>s==='button'?b:null};listeners.forEach(run=>run({target:b}));return focused;};
  assert.equal(press({guide:''}),'.guide-heading');
  assert.equal(press({work:''}),'[data-mode="practice"]');
  press({topic:'4'});press({mode:'explore'});
  const {derivations}=await import('../set-laws.js'),{changeTool}=await import('../explore-topics.js');
  for(let i=1;i<derivations[0].lines.length;i++){changeTool('law',derivations[0].lines[i][1]);press({tool:'lawCheck'});}
  assert.equal(focused,'[data-tool="lawNext"]');
  assert.equal(press({tool:'lawNext'}),'[data-field="law"]');
});
