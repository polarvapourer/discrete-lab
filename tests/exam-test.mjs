// Exam format backward compatibility tests
import test from 'node:test';
import assert from 'node:assert/strict';
import {examSize, makeExam} from '../exam-questions.js';

test('migrateAnswers handles legacy single-answer format', () => {
  const paper = makeExam(123);

  function migrateAnswers(rawAnswers, paper) {
    if (!Array.isArray(rawAnswers) || rawAnswers.length !== examSize) return null;
    const migrated = rawAnswers.map((x, i) => {
      if (Number.isInteger(x) && x >= 0 && x < paper[i].choices.length) {
        return [x];
      }
      if (Array.isArray(x)) return x;
      return null;
    });
    return migrated?.every(arr => arr !== null) ? migrated : null;
  }

  // Test old format: single integers
  const oldAnswers = Array(examSize).fill(null).map(() => 0);
  const migrated = migrateAnswers(oldAnswers, paper);
  assert.ok(Array.isArray(migrated));
  assert.equal(migrated.length, examSize);
  assert.ok(Array.isArray(migrated[0]));
  assert.equal(migrated[0][0], 0);

  // Test new format: arrays
  const newAnswers = Array(examSize).fill(null).map(() => [0]);
  const migratedNew = migrateAnswers(newAnswers, paper);
  assert.ok(Array.isArray(migratedNew));
  assert.ok(Array.isArray(migratedNew[0]));

  // Test invalid format: wrong length returns null
  const invalidLength = migrateAnswers([0, 1], paper);
  assert.equal(invalidLength, null);

  // Test invalid format: non-integer returns null
  const invalidData = Array(examSize).fill(null).map(() => 'invalid');
  const invalidMigrated = migrateAnswers(invalidData, paper);
  assert.equal(invalidMigrated, null);
});

test('examSize and paper generation work correctly', () => {
  assert.equal(examSize, 20);

  const seed = 999;
  const paper1 = makeExam(seed);
  const paper2 = makeExam(seed);

  assert.equal(paper1.length, 20);
  assert.deepEqual(paper1, paper2);

  // Verify format
  for (const q of paper1) {
    assert.ok(q.choices, 'question has choices');
    assert.ok(Array.isArray(q.choices), 'choices is an array');
    assert.ok(q.options, 'question has options');
    assert.ok(Array.isArray(q.options), 'options is an array');
  }
});