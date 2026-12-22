// Fails if any question, topic, generator task, term test family or tab recorded at commit ebe7897 disappears.
// Corrections keep the id or position. Only ever add to tests/fixtures/inventory.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {examBank} from '../exam-questions.js';
import {questions as paperQuestions} from '../paper-questions.js';
import {topics} from '../lessons.js';
import {subjects,levels,generate} from '../generator.js';
import {families} from '../term-patterns.js';
import {makeVariedPaper,templateCount} from '../term-variety.js';

const recorded=JSON.parse(fs.readFileSync(new URL('./fixtures/inventory.json',import.meta.url),'utf8'));
const generatorTasks=()=>[...new Set(subjects.flatMap(subject=>levels.flatMap(level=>[1,2,3].flatMap(n=>
  generate({subject,level,count:10,seed:'inventory-'+n}).map(q=>[subject,level,q.title].join(' | '))))))].sort();
function missing(now,before){return before.filter(x=>!now.includes(x));}

test('all 46 January exam questions are still in the bank',()=>{
  assert.equal(recorded.exam.length,46);
  const ids=examBank.map(q=>q.id);
  assert.equal(new Set(ids).size,ids.length,'ids are unique');
  assert.deepEqual(missing(ids,recorded.exam),[]);
});
test('all 16 written paper questions are still in the bank',()=>{
  assert.equal(recorded.paper.length,16);
  assert.deepEqual(missing(paperQuestions.map(q=>q.id),recorded.paper),[]);
});
test('Workspace exercises keep their topic and position, which saved progress relies on',()=>{
  assert.equal(Object.values(recorded.workspace).flat().length,23);
  for(const [i,[name,titles]] of Object.entries(recorded.workspace).entries()){
    assert.equal(topics[i].name,name);
    assert.deepEqual(topics[i].questions.slice(0,titles.length).map(q=>q.title),titles);
  }
});
test('every generator subject, level and task is still produced',()=>{
  assert.deepEqual(missing(subjects,recorded.generatorSubjects),[]);
  assert.deepEqual(missing(levels,recorded.generatorLevels),[]);
  assert.deepEqual(missing(generatorTasks(),recorded.generatorTasks),[]);
});
test('term test templates and families keep their order and size, which saved plans rely on',()=>{
  const base=recorded.termTemplates;
  assert.deepEqual(makeVariedPaper(1,base.map((_,i)=>i)).map(q=>q.topic),base);
  assert.deepEqual(families.slice(0,recorded.termFamilies.length).map(([topic,size])=>[topic,size]),recorded.termFamilies);
  assert.ok(templateCount>=recorded.termTemplateCount);
});
test('every tab is still in the navigation',()=>{
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  for(const id of recorded.tabs)assert.match(html,new RegExp('id="'+id+'"'));
});
