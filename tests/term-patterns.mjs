import test from 'node:test';
import assert from 'node:assert/strict';
import {families,patternQuestion} from '../term-patterns.js';
import {templateCount} from '../term-variety.js';
import {multiMarks} from '../term-multi.js';

test('every structural template has a distinct task, four options, a usable key and feedback',()=>{
  const seen=new Set();
  for(const [family,[topic,size]] of families.entries()){
    for(let i=0;i<size;i++){
      const q=patternQuestion(family,i,993);
      const signature=JSON.stringify([q.prompt,q.data,q.proof]);
      assert.ok(!seen.has(signature),'duplicate task '+family+'/'+i);
      seen.add(signature);
      assert.equal(q.topic,topic);
      assert.equal(new Set(q.choices).size,4);
      assert.ok(q.options.every(o=>o.why && typeof o.correct==='boolean'));
      const key=q.options.flatMap((o,j)=>o.correct?[j]:[]);
      assert.ok(key.length===2 || key.length===3);
      assert.equal(multiMarks(q,key),5);
      assert.equal(multiMarks(q,null),0);
      assert.ok(q.explanation && q.reading);
    }
  }
  assert.equal(seen.size+47,templateCount);
  assert.ok(templateCount>=10000);
});

test('graph path counts and distances agree with independent path enumeration',()=>{
  for(const [family,[topic,size]] of families.entries()){
    if(topic!=='Directed graphs')continue;
    for(let i=0;i<size;i++){
      const q=patternQuestion(family,i,729);
      const edges=Array.from(q.data.matchAll(/([A-F]) → ([A-F])/g),m=>[m[1],m[2]]);
      function paths(from,to){
        if(from===to)return [0];
        return edges.filter(([a])=>a===from).flatMap(([,b])=>paths(b,to).map(n=>n+1));
      }
      for(const option of q.options){
        const [,v,n]=option.text.match(/([A-F]) is (\d+)\./);
        let expected;
        if(option.text.includes('indegree'))expected=edges.filter(([,b])=>b===v).length;
        else if(option.text.includes('outdegree'))expected=edges.filter(([a])=>a===v).length;
        else if(option.text.includes('shortest'))expected=Math.min(...paths('A',v));
        else expected=paths('A',v).length;
        assert.equal(option.correct,expected===Number(n));
      }
    }
  }
});

test('truth-table, equivalence and counterexample keys agree with the displayed formulas',()=>{
  const operations={'∧':(a,b)=>a&&b,'∨':(a,b)=>a||b,'→':(a,b)=>!a||b,'↔':(a,b)=>a===b};
  function evaluate(formula,row){
    const tokens=formula.match(/[PQR¬∧∨→↔()]/g);
    let i=0;
    function atom(){
      const token=tokens[i++];
      if(token==='¬')return !atom();
      if(token==='('){const value=expr();assert.equal(tokens[i++],')');return value;}
      assert.ok('PQR'.includes(token));
      return row['PQR'.indexOf(token)]==='T';
    }
    function expr(){
      const left=atom(),op=operations[tokens[i]];
      if(!op)return left;
      i++;return op(left,atom());
    }
    const result=expr();assert.equal(i,tokens.length);return result;
  }
  for(const [f,[topic,size]] of families.entries()){
    if(!['Truth tables','Equivalence','Counterexamples'].includes(topic))continue;
    for(let i=0;i<size;i++){
      const q=patternQuestion(f,i,37);
      const [first,second]=q.data.split('\n').slice(1).map(line=>line.split(': ')[1]);
      for(const o of q.options){
        const row=[...o.text.matchAll(/[PQR] = ([TF])/g)].map(m=>m[1]).join('');
        assert.equal(row.length,3);
        const a=evaluate(first,row);
        if(topic==='Truth tables')assert.equal(o.correct,a===o.text.endsWith('T.'));
        else{
          const b=evaluate(second,row);
          if(topic==='Equivalence')assert.equal(o.correct,(a===b)===o.text.endsWith('the formulas have the same value.'));
          else assert.equal(o.correct,(a&&!b)===o.text.endsWith('this row is a counterexample.'));
        }
      }
    }
  }
});

test('generated proofs cite the operand before its implication or negation',()=>{
  for(const [f,[topic,size]] of families.entries()){
    if(!['Box proofs','Proof by cases','Negation','Classical reasoning'].includes(topic))continue;
    for(let i=0;i<size;i++){
      const q=patternQuestion(f,i,94);
      const known=[];
      for(const line of q.proof){
        let formula=line.formula;
        const refs=line.reason.match(/^(→ elim|¬ elim|∧ intro|∨ intro|∧ elim) (\d+)(?:,(\d+))?$/);
        if(refs){
          const [,rule,x,y]=refs,a=known[x-1],b=known[y-1];
          assert.ok(a);
          if(rule==='→ elim'){
            assert.ok(b.startsWith(a+' → '),line.reason+' applied to '+a+' and '+b);
            const conclusion=b.slice((a+' → ').length);
            if(formula==='[X]')formula=conclusion;
            assert.equal(formula,conclusion);
          }else if(rule==='¬ elim'){
            assert.equal(b,'¬'+a);
          }else if(rule==='∧ intro'){
            if(formula==='[X]')formula='('+a+' ∧ '+b+')';
            assert.equal(formula,'('+a+' ∧ '+b+')');
          }else if(formula==='[X]'){
            const filled=q.options.find(o=>o.text.startsWith('[X] is '));
            const text=filled.text.slice(7,-1);
            formula=filled.correct?text:text.slice(1);
          }
        }
        known.push(formula);
      }
    }
  }
});
