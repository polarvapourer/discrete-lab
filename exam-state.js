// Reads a saved January exam attempt. Nothing in storage is trusted until it passes every check here.
import {paperVersion} from './exam-questions.js';
import {examQuestionCount} from './exam-config.js';

const safeParse = raw => JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);

// Accepts null (unanswered), an old single answer, or a list of ticks. One bad answer rejects the whole attempt.
export function migrateAnswers(raw, paper) {
  if (!Array.isArray(raw) || raw.length !== paper.length) return null;
  const answers = [];
  for (const [i, answer] of raw.entries()) {
    const valid = pick => Number.isInteger(pick) && pick >= 0 && pick < paper[i].options.length;
    const picks = answer === null ? [] : Array.isArray(answer) ? answer : [answer];
    if (!picks.every(valid) || new Set(picks).size !== picks.length) return null;
    answers.push(picks.length ? [...picks].sort((a, b) => a - b) : null);
  }
  return answers;
}

// Returns {state}, {stale: true} for an attempt made with another version of the bank, or {}.
export function readExam(raw, paperFor) {
  try {
    if (!raw || raw.length > 65536) return {};
    const s = safeParse(raw);
    if (!s || !Number.isSafeInteger(s.seed) || s.seed < 0 || s.seed > 0xffffffff) return {};
    // The same seed now gives different questions, so old answers would be marked against the wrong paper.
    if (s.version !== paperVersion) return {stale: true};
    if (Number.isInteger(s.minutes) && s.minutes > 0 && s.minutes <= 240 &&
      (s.phase === 'paused'
        ? s.deadline === null && Number.isSafeInteger(s.remainingMs) && s.remainingMs > 0 && s.remainingMs <= s.minutes * 60000
        : Number.isSafeInteger(s.deadline) && s.deadline > 0) &&
      Number.isInteger(s.at) && s.at >= 0 && s.at < examQuestionCount &&
      Array.isArray(s.flags) && s.flags.length === examQuestionCount && s.flags.every(x => typeof x === 'boolean') &&
      ['active', 'paused', 'submitted', 'expired'].includes(s.phase)) {
      const answers = migrateAnswers(s.answers, paperFor(s.seed));
      if (!answers) return {};
      const startedAt = Number.isSafeInteger(s.startedAt) && s.startedAt >= 0 && s.startedAt <= 8640000000000000 ? s.startedAt : null;
      const recordedTime = s.phase === 'submitted' && Number.isSafeInteger(s.elapsedMs) && s.elapsedMs >= 0 && s.elapsedMs <= s.minutes * 60000;
      return {state: {version: paperVersion, startedAt, seed: s.seed, minutes: s.minutes, deadline: s.deadline, phase: s.phase, at: s.at, answers, flags: [...s.flags], ...(s.phase === 'paused' ? {remainingMs: s.remainingMs} : {}), ...(recordedTime ? {elapsedMs: s.elapsedMs} : {})}};
    }
  } catch { /* A damaged attempt is treated as no attempt. */ }
  return {};
}
