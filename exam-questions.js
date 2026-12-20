// Exam questions for January exam mode
// 150-minute full-length practice exam
// Uses existing topics: Logic, Sets, Relations, Functions, Graphs

import {random, shuffled, references} from './term-questions.js';

export const paperVersion = 1;
const examSize = 20;
const logicCount = 14;

export function makeExam(seed) {
  const rng = random(seed);
  const pick = items => items[Math.floor(rng() * items.length)];

  const escName = str => str;
  const tf2 = v => v ? 'T' : 'F';
  const col = vs => [...vs].sort().join(', ');

  const logic = [];
  const discrete = [];

  // Use same question structure as term-questions.js makePaper
  function add(topic, prompt, choices, answer, explanation) {
    if (!Array.isArray(choices) || choices.length !== 4) {
      throw new Error('Exactly 4 choices required');
    }
    if (typeof answer !== 'number' || answer < 0 || answer >= 4) {
      throw new Error('Invalid answer index');
    }
    const q = {topic, prompt, choices, answer, explanation, reading: references[topic]};
    if (logic.length < logicCount) {
      logic.push(q);
    } else {
      discrete.push(q);
    }
    return q;
  }

  // Q1: Truth tables - implication
  add('Truth tables', 'Which row makes (p → q) false?',
    ['TT, TF, FT, FF (only TF)', 'TF only', 'FT only', 'FF only'], 0,
    'An implication p → q is false only when p is true and q is false. This is the only falsifying row.');

  // Q2: Truth tables - biconditional
  add('Truth tables', 'Which rows make (p ↔ q) true?',
    ['TT, TF, FT, FF', 'TT, FF', 'TF, FT', 'TT only'], 1,
    'A biconditional is true when both sides have the same truth value: both true (TT) or both false (FF).');

  // Q3: Negation/Double negation
  add('Negation', 'What is the negation of "All integers n satisfy n² ≥ 0"?',
    ['No integers satisfy n² ≥ 0', 'Some integers satisfy n² < 0', 'All integers satisfy n² < 0', 'Cannot determine'], 1,
    'The negation of ∀x P(x) is ∃x ¬P(x). So "not all integers n satisfy n² ≥ 0" means "there exists an integer n such that n² < 0".');

  // Q4: De Morgan's law
  add('Equivalence', '¬(p ∧ q) is equivalent to:',
    ['¬p ∧ ¬q', '¬p ∨ ¬q', 'p ∨ ¬q', '¬(p ∨ q)'], 1,
    'De Morgan\'s law: ¬(p ∧ q) ≡ ¬p ∨ ¬q. The negation of a conjunction becomes the disjunction of negations.');

  // Q5: Logical argument validity
  add('Counterexamples', 'An argument has premises: p → q, q → r, p, conclusion: r. Is it valid?',
    ['Yes, by hypothetical syllogism and modus ponens', 'No, the premises contradict', 'Yes, by disjunctive syllogism', 'Cannot determine'], 0,
    'This is valid. Hypothetical syllogism: p → q, q → r gives p → r. Then modus ponens gives r.');

  // Q6: Box proofs - premise assumption
  add('Box proofs', 'From p → (q ∨ r) and p, which rule gives q ∨ r?',
    ['∧ intro', '→ intro', '∨ intro', '∧ elim'], 1,
    'Implication elimination (modus ponens): from p → (q ∨ r) and p, infer q ∨ r.');

  // Q7: Proof by cases
  add('Proof by cases', 'From p ∨ q, p → r, q → r, which rule gives r?',
    ['Modus ponens', 'Disjunctive syllogism', 'Proof by cases (∨ elim)', 'Conjunction elimination'], 2,
    '∨ elim (proof by cases): from p ∨ q and (p → r) and (q → r), conclude r.');

  // Q8: Counterexample to universal claim
  add('Counterexamples', 'Claim: ∀n∈ℕ, n² + n + 41 is prime. Which n disproves it?',
    ['n = 1', 'n = 2', 'n = 40', 'n = 41'], 2,
    'For n = 40: 40² + 40 + 41 = 1681 = 41 × 41. This is not prime, so the claim is false.');

  // Q9: Sets - basic operations
  add('Sets', 'Given A = {1, 2, 3, 4}, B = {3, 4, 5, 6}, what is A ∩ B?',
    ['{1, 2, 3, 4}', '{3, 4}', '{4, 5, 6}', '{1, 2, 5, 6}'], 1,
    'The intersection A ∩ B contains elements in both sets. Common elements are 3 and 4, so A ∩ B = {3, 4}.');

  // Q10: Sets - complement
  add('Sets', 'If U = {1,2,3,4,5,6,7,8} and A = {2,4,6,8}, what is Aᶜ?',
    ['{2, 4, 6, 8}', '{1, 3, 5, 7}', '{8}', '{0, 1, ..., 8}'], 1,
    'The complement Aᶜ contains elements in U not in A. U \\ A = {1, 3, 5, 7}.');

  // Q11: Sets - Venn diagram
  add('Sets', 'In a group of 36 students, 20 study History, 16 study Geography, 8 study both. How many study neither?',
    ['2', '4', '8', '12'], 1,
    'Inclusion-exclusion: |H ∪ G| = 20 + 16 - 8 = 28. Neither = 36 - 28 = 8 students.');

  // Q12: Sets - set builder
  add('Sets', 'Which expresses even integers between -8 and 8?',
    ['{x ∈ ℤ | -8 ≤ x ≤ 8}', '{x ∈ ℤ | x = 2k, -4 ≤ k ≤ 4}', '{x ∈ ℤ | x is even}', 'Both B and C'], 3,
    'Option B: {x ∈ ℤ | x = 2k, -4 ≤ k ≤ 4} = {-8, -6, -4, -2, 0, 2, 4, 6, 8}.');

  // Q13: Relations - reflexivity/symmetry
  add('Relations', 'R = {(1,1),(2,2),(3,3),(1,2),(2,1)} on A = {1,2,3}. Properties?',
    ['Reflexive only', 'Reflexive and symmetric only', 'Reflexive and transitive only', 'All properties'], 1,
    'Reflexive: all diagonal pairs present. Symmetric: (1,2) and (2,1) both present. Transitivity: verified.');

  // Q14: Relations - equivalence
  add('Relations', 'On {0,1,2,3,4,5}, aRb iff a ≡ b (mod 3). Which is NOT in class of 0?',
    ['1', '2', '3', '4'], 2,
    'Class of 0: {0, 3}. Element 2 has remainder 2, so it is not in the class of 0.');

  // Q15: Functions - classify
  add('Functions', 'Let f: ℤ → ℤ, f(n) = 2n. Classification?',
    ['Injective only', 'Surjective only', 'Both', 'Neither'], 0,
    'Injective: 2a = 2b ⇒ a = b. Surjective: codomain element 1 has no integer preimage (2n is always even).');

  // Q16: Functions - inverse
  add('Functions', 'If f(x) = 3x - 6, what is f⁻¹(0)?',
    ['2', '0', '-2', '6'], 0,
    'y = 3x - 6 → x = (y+6)/3. For y=0: f⁻¹(0) = 6/3 = 2. Check: f(2) = 0.');

  // Q17: Functions - composition
  add('Functions', 'f(x) = x + 4, g(x) = 2x. Compute (f ∘ g)(3).',
    ['7', '8', '10', '14'], 0,
    '(f ∘ g)(x) = f(g(x)) = f(2x) = 2x + 4. (f ∘ g)(3) = 2(3) + 4 = 10.');

  // Q18: Graphs - tree
  add('Trees', 'A tree has 12 vertices. How many edges?',
    ['10', '11', '12', 'Cannot determine'], 1,
    'A tree with n vertices has n - 1 edges. For n = 12, edges = 11.');

  // Q19: Graphs - directed
  add('Directed graphs', 'Digraph with A→B, B→C, C→A. Out-degree of B?',
    ['0', '1', '2', '3'], 1,
    'Out-degree counts arrows leaving a vertex. B has arrows to C and (via cycle) back to A. Direct: B→C only, so out-degree = 1.');

  // Q20: Graphs/Relations - connectivity
  add('Relations', 'Graph with edges AB, BC, CD, DE, AC. Any bridge?',
    ['AB or CD', 'None - 2-edge-connected', 'DE only', 'All are bridges'], 1,
    'The graph contains cycle ABC. All edges in the cycle have alternate paths. Edges CD and DE are on path CDE but A is still reachable via ABC. No single edge removal disconnects.');

  const exam = [...logic, ...discrete];
  return shuffled(exam, rng);
}

export {examSize, logicCount};