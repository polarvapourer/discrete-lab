import {saveRecord,figureText} from './attempt-store.js';
import {esc,figure} from './diagrams.js';
import {makeExam,examSize,logicCount,marksPerQuestion} from './exam-questions.js';
import {examDate,examVenue,examDurationMinutes} from './exam-config.js';
import {multiMarks} from './term-multi.js';

const key = 'discrete-lab-exam-v1';
const view = document.getElementById('examView');
let storageAvailable = true;
const safeParse = raw => JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);

let cached;
function paperFor(seed) {
  if(cached?.seed !== seed) {
    cached = {seed, items: makeExam(seed)};
  }
  return cached.items;
}
function validAnswer(answer, q) {
  if(answer === null) return true;
  if (!Array.isArray(answer)) return false;
  return answer.every(idx => Number.isInteger(idx) && idx >= 0 && idx < q.choices.length);
}

// Migrate legacy single-answer format to multi-select format
function migrateAnswers(rawAnswers, paper) {
  if (!Array.isArray(rawAnswers) || rawAnswers.length !== examSize) return null;
  const migrated = rawAnswers.map((x, i) => {
    // Old format: single integer answer
    if (Number.isInteger(x) && x >= 0 && x < paper[i].choices.length) {
      return [x];
    }
    // New format: already an array
    if (Array.isArray(x)) return x;
    return null;
  });
  return migrated?.every(arr => arr !== null) ? migrated : null;
}

function read() {
  if (!storageAvailable) return null;
  try {
    const raw = localStorage.getItem(key);
    if(!raw || raw.length > 65536) return null;
    const s = safeParse(raw);
    if (s && Number.isSafeInteger(s.seed) && s.seed >= 0 && s.seed <= 0xffffffff &&
      Number.isInteger(s.minutes) && s.minutes > 0 && s.minutes <= 240 &&
      (s.phase === 'paused'
        ? s.deadline === null && Number.isSafeInteger(s.remainingMs) && s.remainingMs > 0 && s.remainingMs <= s.minutes * 60000
        : Number.isSafeInteger(s.deadline) && s.deadline > 0) &&
      Number.isInteger(s.at) && s.at >= 0 && s.at < examSize &&
      Array.isArray(s.answers) && s.answers.length === examSize &&
      Array.isArray(s.flags) && s.flags.length === examSize && s.flags.every(x => typeof x === 'boolean') &&
      ['active', 'paused', 'submitted', 'expired'].includes(s.phase)) {
      const paper = paperFor(s.seed);
      const migrated = migrateAnswers(s.answers, paper);
      if (!migrated) return null;
      const startedAt = Number.isSafeInteger(s.startedAt) && s.startedAt >= 0 && s.startedAt <= 8640000000000000 ? s.startedAt : null;
      const recordedTime = s.phase === 'submitted' && Number.isSafeInteger(s.elapsedMs) && s.elapsedMs >= 0 && s.elapsedMs <= s.minutes * 60000;
      const format = s.format === 'single' ? 'multi' : s.format;
      return {startedAt, format, seed: s.seed, minutes: s.minutes, deadline: s.deadline, phase: s.phase, at: s.at, answers: migrated, flags: [...s.flags], ...(s.phase === 'paused' ? {remainingMs: s.remainingMs} : {}), ...(recordedTime ? {elapsedMs: s.elapsedMs} : {})};
    }
  } catch { /* A browser with storage disabled can still run a paper. */ }
  return null;
}

let state = read(), paper = state ? paperFor(state.seed) : [], confirming = false, configuring = !state;

function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { storageAvailable = false; }
  if(state.phase === 'active' || state.phase === 'paused') recordOpenExam();
}

function countAnswers() {
  return state.answers.filter(selections => selections?.length).length;
}

function recordExam(result, rows) {
  saveRecord('exam-' + state.seed + '-' + (state.startedAt ?? 'earlier'), {kind: 'paper', source: 'January exam',
    date: state.startedAt, title: 'January practice exam', result, rows});
}

function recordOpenExam() {
  recordExam((state.phase === 'paused' ? 'Paused' : 'Last saved in progress') + ' · ' + countAnswers() + '/' + examSize + ' answered',
    [{label: 'Current attempt', details: ['Open the January exam tab to continue this paper or see its final result.']}]);
}

function focusTitle() {view.querySelector('[data-title]')?.focus();}

function expiry() {
  if (!state || state.phase !== 'active' || Date.now() < state.deadline) return false;
  state.phase = 'expired'; confirming = false; configuring = false; save(); return true;
}

function timeLeft(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function clock() {
  if (state?.phase !== 'active') return;
  const remaining = state.deadline - Date.now();
  if (remaining <= 0) {sync(); return;}
  const el = document.getElementById('examTime');
  if (el) el.textContent = timeLeft(remaining);
}

function problem(q) {
  const proof = q.proof?.length ? '<ol class="exam-proof" aria-label="Numbered box proof">' + q.proof.map((line, i) => {
    const next = q.proof[i + 1];
    let formula = esc(line.formula);
    for(let depth = line.depth; depth > 0; depth--) {
      const opens = line.start && line.depth === depth;
      const closes = !next || next.depth < depth || (next.start && line.depth === depth);
      const classes = ['inside', opens ? 'starts' : '', closes ? 'ends' : ''].filter(Boolean).join(' ');
      formula = '<span class="' + classes + '">' + formula + '</span>';
    }
    return '<li><span>' + (i + 1) + '</span><span class="proof-formula">' + formula + '</span><small>' + esc(line.reason) + '</small></li>';
  }).join('') + '</ol>' : '';
  return (q.figure ? figure(q.figure) : '') + (q.data ? '<p class="exam-given">' + esc(q.data) + '</p>' : '') + proof;
}

function paused() {
  return `<section class="exam-card"><h1 data-title tabindex="-1">Test paused</h1>
    <p><strong>${timeLeft(state.remainingMs)} remaining</strong> · Question ${state.at + 1} of ${examSize} · ${countAnswers()} answered</p>
    <p>${storageAvailable ? 'You can close this tab. Return to the January exam tab in the same browser on this device to continue.':'This browser could not save your pause. Keep this tab open to continue this attempt.'} The timer restarts when you resume.</p>
    <button type="button" class="primary" data-act="resume">Resume exam</button></section>`;
}

function intro() {
  const examInfo = examDate ? `Rescheduled exam date: ${examDate}` : 'Rescheduled exam date to be announced';
  const venueInfo = examVenue ? `Venue: ${examVenue}` : 'Venue to be announced';
  return `<section class="exam-intro"><span class="kicker">ECS407U · Logic and Discrete Structures</span>
    <h1 data-title tabindex="-1">January practice exam</h1>
    <p>Generate your own paper with 14 logic questions and six discrete structures questions. Select your answers online, then review the reasoning after you finish.</p></section>
    <div class="exam-layout"><section class="exam-card"><h2>Generate a practice paper</h2>
    <p>Work through truth tables, equivalence, counterexamples and box proofs, followed by sets, relations, functions, graphs, trees and directed graphs. Select all that apply for each question. Each question is worth ${marksPerQuestion} marks. Incorrect selections subtract marks. Leave unanswered questions score zero.</p>
    <form id="startExam"><label for="examMinutes"><strong>Time allowance in minutes</strong></label>
    <input id="examMinutes" name="minutes" type="number" min="1" max="240" step="1" required value="${state?.minutes ?? examDurationMinutes}" aria-describedby="extraTime">
    <p id="extraTime">The standard exam is 150 minutes (2 hours 30 minutes). The timer starts when you generate the paper.</p>
    <button class="primary" type="submit">Generate practice paper</button>
    ${state ? '<button class="secondary" type="button" data-act="results">Back to my results</button>' : ''}</form>
    <p>The timer starts when you generate the paper. Select Pause exam before you leave to save your remaining time. Otherwise the timer keeps running while the tab is closed. You can revisit past results in <a href="./history.html">Attempt history</a>.</p></section>
    <aside class="notes"><div class="notetitle">Exam information</div><p>${examInfo}</p><p>${venueInfo}</p>
    <p class="notetitle">Test conditions</p>
    <p>Closed book except for one A4 notes/formula sheet. Use pen and paper for working.</p></aside></div>`;
}

function active() {
  if(confirming) return statusBar() + `<section class="exam-card"><h2 data-title tabindex="-1">Submit your paper?</h2>
    <p>You have selected ${countAnswers()} of ${examSize} questions. ${examSize - countAnswers()} unanswered · ${state.flags.filter(Boolean).length} flagged. Submitting ends this attempt and opens the explanations.</p>
    <div class="actions"><button class="primary" data-act="submit">Submit paper</button><button class="secondary" data-act="back">Keep working</button></div></section>`;
  const i = state.at, q = paper[i];
  const picks = state.answers[i] ?? [];
  return statusBar() + `<div class="exam-layout"><section class="exam-card">
    <span class="kicker">${i < logicCount ? 'Logic' : 'Discrete structures'} · Question ${i + 1} of ${examSize}</span>
    <h2 data-title tabindex="-1">${esc(q.prompt)}</h2>${problem(q)}
    <fieldset><legend>Select all that apply (A-D). Each option is worth ${marksPerQuestion} marks. Incorrect selections subtract marks.</legend>${q.choices.map((choice, j) => {
      const checked = picks.includes(j);
      return `<label class="exam-option"><input name="answer" type="checkbox" value="${j}" ${checked ? 'checked' : ''}>
        <span class="exam-option-letter">${String.fromCharCode(65 + j)}</span><span>${esc(choice)}</span></label>`;
    }).join('')}</fieldset>
    <label><input type="checkbox" id="flagQuestion" ${state.flags[i] ? 'checked' : ''}> Flag for review</label>
    <div class="genpaging"><button class="secondary" data-act="prev" ${i === 0 ? 'disabled' : ''}>Previous</button>
    ${i === examSize - 1 ? '<button class="primary" data-act="finish">Finish paper</button>' : '<button class="primary" data-act="next">Next question</button>'}</div></section>
    <aside class="exam-card"><h3>Your paper</h3><p id="answeredCount">${countAnswers()} of ${examSize} questions answered</p><div id="examNav" class="exam-index">${paper.map((_, j) => navButton(j)).join('')}</div>
    <p>Shaded numbers show selected answers. An asterisk marks a flagged question.</p><button class="secondary" data-act="finish">Finish and review</button>
    ${storageAvailable ? '' : '<p>This browser cannot save your attempt. Keep this tab open.</p>'}</aside></div>`;
}

function navButton(i) {
  const selections = state.answers[i], answered = selections?.length > 0, flagged = state.flags[i];
  return `<button type="button" class="${answered ? 'answered' : ''} ${flagged ? 'flagged' : ''}" data-jump="${i}" aria-label="Question ${i + 1}, ${answered ? 'answered' : 'unanswered'}${flagged ? ', flagged' : ''}" ${i === state.at ? 'aria-current="step"' : ''}>${i + 1}${selections?.length > 0 ? ' ✓' : ''}${flagged ? '*' : ''}</button>`;
}

function durationLabel(){
  const ms = state.phase === 'expired' ? state.minutes * 60000 : state.elapsedMs;
  if(ms === undefined) return 'Time taken was not recorded';
  const seconds = Math.floor(ms / 1000);
  return 'Time taken: ' + Math.floor(seconds / 60) + ' min ' + (seconds % 60) + ' sec';
}

function results() {
  const duration = durationLabel();
  const marks = paper.map((q, i) => multiMarks(q, state.answers[i]));
  const score = marks.reduce((a, b) => a + b, 0);
  const logic = marks.slice(0, logicCount).reduce((a, b) => a + b, 0);
  const correct = paper.map((q, i) => {
    const picks = state.answers[i] ?? [];
    const correctIndices = q.options.map((o, j) => o.correct).map((c, j) => c ? j : -1).filter(x => x >= 0).sort((a, b) => a - b);
    const selectedIndices = picks.sort((a, b) => a - b);
    return JSON.stringify(correctIndices) === JSON.stringify(selectedIndices);
  });

  recordExam((state.phase === 'expired' ? 'Time expired' : 'Submitted') + ' · ' + score + '/' + (examSize * marksPerQuestion) + ' marks · ' + duration,
    paper.map((q, i) => {
      const picks = state.answers[i] ?? [];
      const m = marks[i];
      const correctIndices = q.options.map((o, j) => o.correct).map((c, j) => c ? j : -1).filter(x => x >= 0);
      const details = [
        esc(q.data||''), esc(figureText(q.figure)),
        'Selected: ' + (picks.length ? picks.map(j => String.fromCharCode(65 + j) + ': ' + esc(q.choices[j])).join(', ') : 'None'),
        'Correct: ' + (correctIndices.length ? correctIndices.map(j => String.fromCharCode(65 + j)).join(', ') : 'None'),
        'Score: ' + m + ' of ' + marksPerQuestion + ' marks',
        esc(q.explanation||''),
        ...(q.proof ? q.proof.map((l, j) => '  '.repeat(l.depth) + (j + 1) + '. ' + esc(l.formula) + ' · ' + esc(l.reason)) : [])
      ].filter(Boolean);
      return {label: 'Q' + (i + 1) + ' · ' + m + '/' + marksPerQuestion + ' marks · ' + esc(q.prompt), details};
    }));

  const wrongIndices = paper.map((_, i) => i).filter(i => !correct[i]);
  const flagged = paper.map((_, i) => state.flags[i]).filter(Boolean).length;

  const correctIndices = paper.map((_, i) => i).filter(i => correct[i]);
  const flaggedIndices = paper.map((_, i) => i).filter(i => state.flags[i]);

  return `<section class="exam-intro"><span class="kicker">${state.phase === 'expired' ? 'Time is up' : 'Paper submitted'}</span><h1 data-title tabindex="-1">${score}/${examSize * marksPerQuestion}</h1>
    <p><strong>${duration}</strong></p>
    <p>Logic ${logic}/${logicCount * marksPerQuestion} · Discrete structures ${score - logic}/${marksPerQuestion * (examSize - logicCount)}. Unanswered questions score zero.</p></section>
    <div class="sectionhead"><h2>Review your paper</h2><button class="primary" data-act="new">Generate another paper</button></div>
    <p>${examSize - correctIndices.length ? 'Questions where you lost marks appear first. Open any question to see the explanation.' : 'You answered every question correctly. Open a question to review its reasoning.'}</p>
    ${wrongIndices.map(i => review(paper[i], i, marks[i])).join('')}${correctIndices.map(i => review(paper[i], i, marks[i])).join('')}
    ${flagged ? '<div class="sectionhead"><h2>Flagged questions review</h2><p>Questions you marked for review:</p>' + flaggedIndices.map(i => review(paper[i], i, marks[i])).join('') + '</div>' : ''}
    <p>Optional reading for logic: Huth and Ryan, <i>Logic in Computer Science</i>, chapter 1 on propositional logic.</p>`;
}

function review(q, i, mark) {
  const picks = state.answers[i] ?? [];
  const isCorrect = pick => {
    const correctIndices = q.options.map((o, j) => o.correct).map((c, j) => c ? j : -1).filter(x => x >= 0);
    const selectedIndices = pick.sort((a, b) => a - b);
    return JSON.stringify(correctIndices) === JSON.stringify(selectedIndices);
  };
  const result = isCorrect(picks) ? 'Correct' : picks.length === 0 ? 'Unanswered' : 'Incorrect';
  const correctIndices = q.options.map((o, j) => o.correct).map((c, j) => c ? j : -1).filter(x => x >= 0);
  return `<details class="exam-card exam-review" ${!isCorrect(picks) ? 'open' : ''}><summary><strong>Q${i + 1} · ${result}</strong> · ${esc(q.topic || 'Question')}</summary>
    <h3>${esc(q.prompt)}</h3>${problem(q)}
    ${picks.length === 0 ? '<p><strong>Your answer</strong> · Unanswered</p>' : `<p><strong>Your answer</strong> · ${picks.map(j => String.fromCharCode(65 + j) + ': ' + esc(q.choices[j])).join(', ')}</p>`}
    ${!isCorrect(picks) ? `<p><strong>Correct answer</strong> · ${correctIndices.map(j => String.fromCharCode(65 + j)).join(', ')}</p>` : ''}
    ${q.explanation ? '<p><strong>Reasoning</strong> · ' + esc(q.explanation) + '</p>' : ''}
    <p class="reading">${esc(q.reading)}</p></details>`;
}

function statusBar() {
  return '<div class="exam-meta"><strong>January practice exam</strong><span>Time left <span role="timer" class="exam-clock" id="examTime"></span></span><button type="button" class="secondary" data-act="pause">Pause exam</button></div>';
}

function render(focus = false) {
  expiry();
  if(configuring) view.innerHTML = intro();
  else if(state.phase === 'paused') view.innerHTML = paused();
  else view.innerHTML = state.phase === 'active' ? active() : results();
  clock(); if(focus) focusTitle();
}

function sync() {
  const oldSeed = state?.seed;
  const latest = read();
  if(latest && JSON.stringify(latest) !== JSON.stringify(state)){
    const changedPaper = latest.seed !== oldSeed;
    state = latest;
    if(changedPaper) paper = paperFor(state.seed);
    confirming = false; configuring = false; render(); return false;
  }
  if(expiry()) { render(true); return false; }
  return true;
}

view.addEventListener('submit', event => {
  if(event.target.id !== 'startExam') return;
  event.preventDefault();
  if(!sync() || !configuring) return;
  const form = new FormData(event.target);
  const minutes = Number(form.get('minutes'));
  if(!Number.isInteger(minutes) || minutes < 1 || minutes > 240) return;
  let seed = crypto.getRandomValues(new Uint32Array(1))[0];
  if(seed === state?.seed) seed = (seed + 1) >>> 0;
  paper = paperFor(seed);
  state = {startedAt: Date.now(), format: 'multi', seed, minutes, deadline: Date.now() + minutes * 60000, phase: 'active', at: 0, answers: Array(examSize).fill(null), flags: Array(examSize).fill(false)};
  confirming = false; configuring = false; save(); render(true);
});

view.addEventListener('change', event => {
  if(!state || state.phase !== 'active' || !sync()) return;
  if(event.target.name === 'answer') {
    const choice = Number(event.target.value);
    const q = paper[state.at];
    if(!Number.isInteger(choice) || choice < 0 || choice >= q.choices.length) return;
    if(!state.answers[state.at]) state.answers[state.at] = [];
    const idx = state.answers[state.at].indexOf(choice);
    if(event.target.checked) {
      if(idx === -1) state.answers[state.at].push(choice);
    } else {
      if(idx > -1) state.answers[state.at].splice(idx, 1);
    }
  }
  else if(event.target.id === 'flagQuestion') state.flags[state.at] = Boolean(event.target.checked);
  else return;
  save(); document.getElementById('answeredCount').textContent = countAnswers() + ' of ' + examSize + ' answered';
  document.getElementById('examNav').children[state.at].outerHTML = navButton(state.at);
});

view.addEventListener('click', event => {
  const button = event.target.closest('[data-act],[data-jump]');
  if(!button || !state || !sync()) return;
  const act = button.dataset.act;
  if(state.phase === 'paused') {
    if(act !== 'resume') return;
    state.deadline = Date.now() + state.remainingMs;
    delete state.remainingMs;
    state.phase = 'active'; save(); render(true); return;
  }
  if(state.phase !== 'active') {
    if(act === 'new' || act === 'results') {
      configuring = act === 'new';
      render(true);
    }
    return;
  }
  if(act === 'pause') {
    const remaining = state.deadline - Date.now();
    if(remaining <= 0) { render(true); return; }
    state.remainingMs = Math.min(remaining, state.minutes * 60000);
    state.deadline = null; state.phase = 'paused'; confirming = false;
  }
  else if(act === 'finish') confirming = true;
  else if(act === 'back') confirming = false;
  else if(act === 'submit' && confirming) {
    const allowance = state.minutes * 60000;
    const remaining = state.deadline - Date.now();
    if(remaining <= 0) { render(true); return; }
    state.elapsedMs = Math.max(0, allowance - remaining);
    state.phase = 'submitted'; confirming = false;
  }
  else if(act === 'next') state.at = Math.min(examSize - 1, state.at + 1);
  else if(act === 'prev') state.at = Math.max(0, state.at - 1);
  else if(button.hasAttribute('data-jump')) {
    const idx = Number(button.dataset.jump);
    if(!Number.isInteger(idx) || idx < 0 || idx >= examSize) return;
    state.at = idx;
  }
  else return;
  save(); render(true);
});

window.addEventListener('storage', event => { if(event.key === key) sync(); });
document.addEventListener('visibilitychange', () => { if(!document.hidden) { sync(); clock(); } });
render();
if(state?.phase === 'active' || state?.phase === 'paused') recordOpenExam();
setInterval(clock, 500);