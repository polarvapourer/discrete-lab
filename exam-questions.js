// Exam questions for January exam mode
// 150-minute full-length practice exam, tick-all format
// Uses existing topics: Logic, Sets, Relations, Functions, Graphs
// Pool: 30 logic + 16 discrete = 46 questions; papers draw 14 + 6 = 20 with no repeats

import {random, shuffled, references} from './term-questions.js';
import {esc} from './diagrams.js';

export const paperVersion = 2;
const examSize = 20;
const logicCount = 14;
export const marksPerQuestion = 5;

// Ids are stable: correct a question in place and keep its id.
function buildPools() {
  const logicPool = [];
  const discretePool = [];

  function yes(text, why) { return {text, why, correct: true}; }
  function no(text, why) { return {text, why, correct: false}; }

  // Convert single-answer question to tick-all: correct choice becomes only correct option
  function add(id, topic, prompt, choices, answer, explanation) {
    if (!Array.isArray(choices) || choices.length < 1) {
      throw new Error('Choices array required');
    }
    const options = choices.map((c, i) =>
      i === answer ? yes(esc(c), explanation) : no(esc(c), 'This option is not selected in the correct answer.')
    );
    const q = {id, topic, prompt: esc(prompt), options, choices: choices.map(esc), reading: references[topic]};
    if (logicPool.length < 30) {
      logicPool.push(q);
    } else {
      discretePool.push(q);
    }
    return q;
  }

  // === LOGIC QUESTIONS (30 in pool, draw 14) ===

  // Q1: Truth tables - implication
  add('exam-q01', 'Truth tables', 'Which row(s) make (p → q) false?',
    ['TT and FF', 'TF only', 'FT only', 'FF only'], 1,
    'An implication p → q is false only when p is true and q is false (TF row).');

  // Q2: Truth tables - biconditional
  add('exam-q02', 'Truth tables', 'Which rows make (p ↔ q) true?',
    ['TT, FF', 'TF, FT', 'TT, TF, FT, FF', 'TT only'], 0,
    'A biconditional is true when both sides have the same truth value: both true (TT) or both false (FF). Both TT and FF give true, so the answer is "TT, FF".');

  // Q3: Negation/Double negation
  add('exam-q03', 'Negation', 'What is the negation of "All integers n satisfy n² ≥ 0"?',
    ['No integers satisfy n² ≥ 0', 'Some integers satisfy n² < 0', 'All integers satisfy n² < 0', 'Cannot determine'], 1,
    'The negation of ∀x P(x) is ∃x ¬P(x). So "not all integers n satisfy n² ≥ 0" means "there exists an integer n such that n² < 0".');

  // Q4: De Morgan's law
  add('exam-q04', 'Equivalence', '¬(p ∧ q) is equivalent to:',
    ['¬p ∧ ¬q', '¬p ∨ ¬q', 'p ∨ ¬q', '¬(p ∨ q)'], 1,
    'De Morgan\'s law: ¬(p ∧ q) ≡ ¬p ∨ ¬q. The negation of a conjunction becomes the disjunction of negations.');

  // Q5: Logical argument validity
  add('exam-q05', 'Counterexamples', 'An argument has premises: p → q, q → r, p, conclusion: r. Is it valid?',
    ['No, the premises contradict', 'Yes, by hypothetical syllogism and modus ponens', 'Yes, by disjunctive syllogism', 'Cannot determine'], 1,
    'This is valid. Hypothetical syllogism: p → q, q → r gives p → r. Then modus ponens gives r.');

  // Q6: Box proofs - premise assumption
  add('exam-q06', 'Box proofs', 'From p → (q ∨ r) and p, which rule gives q ∨ r?',
    ['∧ intro', '→ elimination (modus ponens)', '∨ intro', '∧ elim'], 1,
    'Implication elimination (modus ponens): from p → (q ∨ r) and p, infer q ∨ r.');

  // Q7: Proof by cases
  add('exam-q07', 'Proof by cases', 'From p ∨ q, p → r, q → r, which rule gives r?',
    ['Modus ponens', 'Disjunctive syllogism', 'Proof by cases (∨ elim)', 'Conjunction elimination'], 2,
    '∨ elim (proof by cases): from p ∨ q and (p → r) and (q → r), conclude r.');

  // Q8: Counterexample to universal claim
  add('exam-q08', 'Counterexamples', 'Claim: ∀n∈ℕ, n² + n + 41 is prime. Which n disproves it?',
    ['n = 1', 'n = 2', 'n = 40', 'n = 41'], 2,
    'For n = 40: 40² + 40 + 41 = 1681 = 41 × 41. This is not prime, so the claim is false.');

  // Q9: Sets - basic operations
  add('exam-q09', 'Sets', 'Given A = {1, 2, 3, 4}, B = {3, 4, 5, 6}, what is A ∩ B?',
    ['{1, 2, 3, 4}', '{3, 4}', '{4, 5, 6}', '{1, 2, 5, 6}'], 1,
    'The intersection A ∩ B contains elements in both sets. Common elements are 3 and 4, so A ∩ B = {3, 4}.');

  // Q10: Sets - complement
  add('exam-q10', 'Sets', 'If U = {1,2,3,4,5,6,7,8} and A = {2,4,6,8}, what is Aᶜ?',
    ['{2, 4, 6, 8}', '{1, 3, 5, 7}', '{8}', '{0, 1, ..., 8}'], 1,
    'The complement Aᶜ contains elements in U not in A. U \\ A = {1, 3, 5, 7}.');

  // Q11: Sets - Venn diagram
  add('exam-q11', 'Sets', 'In a group of 36 students, 20 study History, 16 study Geography, 8 study both. How many study neither?',
    ['2', '4', '8', '12'], 2,
    'Inclusion-exclusion: |H ∪ G| = 20 + 16 - 8 = 28. Neither = 36 - 28 = 8 students.');

  // Q12: Sets - set builder
  add('exam-q12', 'Sets', 'Which expresses even integers between -8 and 8?',
    ['{x ∈ ℤ | -8 ≤ x ≤ 8}', '{x ∈ ℤ | x = 2k, -4 ≤ k ≤ 4}', '{x ∈ ℤ | x is even}', 'Both B and C'], 1,
    'Option B: {x ∈ ℤ | x = 2k, -4 ≤ k ≤ 4} = {-8, -6, -4, -2, 0, 2, 4, 6, 8}.');

  // Q13: Relations - reflexivity/symmetry
  add('exam-q13', 'Relations', 'R = {(1,1),(2,2),(3,3),(1,2),(2,1)} on A = {1,2,3}. Properties?',
    ['Reflexive only', 'Reflexive and symmetric only', 'Reflexive and transitive only', 'All properties'], 3,
    'Reflexive: all diagonal pairs present. Symmetric: (1,2) and (2,1) both present. Transitive: (1,2),(2,1) and (1,1) exists, so verified.');

  // Q14: Relations - equivalence
  add('exam-q14', 'Relations', 'On {0,1,2,3,4,5}, aRb iff a ≡ b (mod 3). Which is NOT in class of 0?',
    ['1', '2', '3', '4'], 1,
    'Class of 0: {0, 3}. Element 1 has remainder 1, so it is not in the class of 0.');

  // Q15: Functions - classify
  add('exam-q15', 'Functions', 'Let f: ℤ → ℤ, f(n) = 2n. Classification?',
    ['Surjective only', 'Injective only', 'Both', 'Neither'], 1,
    'Injective: 2a = 2b ⇒ a = b. Surjective: codomain element 1 has no integer preimage (2n is always even).');

  // Q16: Functions - inverse
  add('exam-q16', 'Functions', 'If f(x) = 3x - 6, what is f⁻¹(0)?',
    ['2', '0', '-2', '6'], 0,
    'y = 3x - 6 → x = (y+6)/3. For y=0: f⁻¹(0) = 6/3 = 2. Check: f(2) = 0.');

  // Q17: Functions - composition
  add('exam-q17', 'Functions', 'f(x) = x + 4, g(x) = 2x. Compute (f ∘ g)(3).',
    ['7', '8', '10', '14'], 2,
    '(f ∘ g)(x) = f(g(x)) = f(2x) = 2x + 4. (f ∘ g)(3) = 2(3) + 4 = 10.');

  // Q18: Graphs - tree
  add('exam-q18', 'Trees', 'A tree has 12 vertices. How many edges?',
    ['10', '11', '12', 'Cannot determine'], 1,
    'A tree with n vertices has n - 1 edges. For n = 12, edges = 11.');

  // Q19: Graphs - directed
  add('exam-q19', 'Directed graphs', 'Digraph with A→B, B→C, C→A. Out-degree of B?',
    ['0', '1', '2', '3'], 1,
    'Out-degree counts arrows leaving a vertex. B→C is the only arrow leaving B, so out-degree = 1.');

  // Q20: Graphs/Relations - connectivity
  add('exam-q20', 'Relations', 'Graph with edges AB, BC, CD, DE, AC. Any bridge?',
    ['AB or CD', 'None - 2-edge-connected', 'CD and DE', 'All are bridges'], 2,
    'The graph contains cycle A-B-C-A. Edge AB is in cycle ABC, so not a bridge. Edges CD and DE are on the path C-D-E; removing CD disconnects E from the cycle, making CD a bridge. Removing DE disconnects E entirely, making DE a bridge. The bridges are CD and DE.');

  // Q21-Q30: Additional pool questions (Logic)

  // Q21: Truth tables - tautology
  add('exam-q21', 'Truth tables', 'Which formula is a tautology?',
    ['p → q', 'p → (p ∧ q)', 'p ∨ ¬p', 'p ∧ ¬p'], 2,
    'p ∨ ¬p is always true regardless of p\'s value. This is the law of excluded middle.');

  // Q22: Logical equivalence - implication
  add('exam-q22', 'Equivalence', 'p → q is equivalent to:',
    ['¬p ∧ q', '¬p ∨ q', 'p ∨ ¬q', '¬(p ∧ q)'], 1,
    'Implication p → q means "if p then q", which is equivalent to "not p or q".');

  // Q23: De Morgan's law - extended
  add('exam-q23', 'Equivalence', 'Which is equivalent to ¬(A ∧ B ∧ C)?',
    ['¬A ∧ ¬B ∧ ¬C', '¬A ∨ ¬B ∨ ¬C', 'A ∨ B ∨ C', 'ABC'], 1,
    'De Morgan\'s law extends to multiple variables: ¬(A ∧ B ∧ C) ≡ ¬A ∨ ¬B ∨ ¬C.');

  // Q24: Counterexample - divisibility
  add('exam-q24', 'Counterexamples', 'Claim: For all n, n² ≥ 2n. Which disproves it?',
    ['n = 1', 'n = 2', 'n = 3', 'None - always true'], 0,
    'For n = 1: 1² = 1 and 2(1) = 2. Since 1 < 2, the claim is false.');

  // Q25: Box proofs - double contradiction
  add('exam-q25', 'Box proofs', 'Which formula can be derived from the contradiction at lines 3-5 assuming ¬P?',
    ['P', '¬P', '⊥', 'Cannot determine'], 0,
    'Classical contradiction: from ⊥ (contradiction) under assumption ¬P, we can derive ¬¬P, which classically gives P.');

  // Q26: Proof structure
  add('exam-q26', 'Proof by cases', 'A proof by cases divides possibilities into disjoint cases covering all options. What is this principle?',
    ['Law of excluded middle', 'Deduction theorem', 'Proof by cases (∨ elim)', 'Double negation'], 2,
    '∨ elim (proof by cases) states that if we have p ∨ q, and a proof of r from p, and a proof of r from q, then r follows.');

  // Q27: Negation of quantifiers
  add('exam-q27', 'Negation', 'What is the negation of "There exists an integer n such that n² < 0"?',
    ['∀n, n² < 0', '∀n, n² ≥ 0', '∃n, n² = 0', 'No integers have negative squares'], 1,
    'The negation of ∃x P(x) is ∀x ¬P(x). So "not (there exists n with n² < 0)" means "for all n, n² ≥ 0".');

  // Q28: Logical equivalence - contrapositive
  add('exam-q28', 'Equivalence', 'Which pair has the same truth values on all rows?',
    ['(p → q) and (q → p)', '(p ∧ q) and (q ∧ p)', '(p ∨ r) and (p ∧ r)', '(p → q) and (¬q → ¬p)'], 3,
    'Contrapositive: p → q is equivalent to ¬q → ¬p. This is called contraposition.');

  // Q29: Box proofs - subproof scope
  add('exam-q29', 'Box proofs', 'After line 4 closes the assumption box, which lines can be used?',
    ['Lines 2 and 3', 'Lines 2, 3, 4', 'Only line 1', 'Lines 1, 3, 4'], 0,
    'A closed assumption box cannot be referenced internally. After line 4 closes the box, only lines 1 and 2 (outside the box) may be used.');

  // Q30: Sets - inclusion-exclusion
  add('exam-q30', 'Sets', 'If |A| = 5, |B| = 7, and |A ∩ B| = 2, what is |A ∪ B|?',
    ['10', '12', '14', 'Cannot determine'], 0,
    'Inclusion-exclusion: |A ∪ B| = |A| + |B| - |A ∩ B| = 5 + 7 - 2 = 10.');

  // Q31-Q40: Discrete pool (16 questions, draw 6)

  // Q31: Relations - equivalence classes
  add('exam-q31', 'Relations', 'For aRb where a ≡ 2 (mod 4) on {0,1,2,3,4}, which are in the same class as 0?',
    ['1', '2', '4', '0, 4'], 3,
    'Class of 0: {x | x ≡ 0 (mod 4)} = {0, 4}. Both 0 and 4 give remainder 0 when divided by 4.');

  // Q32: Functions - injection
  add('exam-q32', 'Functions', 'Which function is injective but not surjective from ℤ to ℤ?',
    ['f(n) = n²', 'f(n) = 2n', 'f(n) = n + 1', 'f(n) = |n|'], 1,
    'f(n) = 2n is injective (2a = 2b ⇒ a = b) but not surjective (odd integers have no preimage).');

  // Q33: Graphs - handshaking lemma
  add('exam-q33', 'Graphs', 'A graph has vertices with degrees 3, 3, 3, 3. How many edges?',
    ['6', '12', '4', 'Cannot determine'], 1,
    'Handshaking lemma: sum of degrees = 2|E|. So 3+3+3+3 = 12 = 2|E|, giving |E| = 6 edges.');

  // Q34: Graph theory - bipartite
  add('exam-q34', 'Graphs', 'Which graph is bipartite?',
    ['Odd cycle', 'Even cycle', 'Complete graph K₅', 'Star graph'], 1,
    'An even cycle can be 2-colored, making it bipartite. Odd cycles are not bipartite.');

  // Q35: Relations - partial order
  add('exam-q35', 'Relations', 'Which relation is a partial order on {1,2,3,4}?',
    ['x R y if x ≤ y', 'x R y if x divides y', 'Both', 'Neither'], 2,
    'Both ≤ and divisibility are partial orders: reflexive, antisymmetric, and transitive.');

  // Q36: Functions - surjection
  add('exam-q36', 'Functions', 'Which is a surjective function f: {1,2,3} → {a,b}?',
    ['f(1)=a, f(2)=a, f(3)=a', 'f(1)=a, f(2)=b, f(3)=a', 'f(1)=a, f(2)=b, f(3)=b', 'None are surjective'], 2,
    'For surjectivity, every codomain element must appear as output. f(2)=b gives b, and f(1)=a gives a.');

  // Q37: Graphs - Euler trail
  add('exam-q37', 'Graphs', 'A connected graph has exactly two vertices of odd degree. What can be said?',
    ['It has an Euler circuit', 'It has an Euler trail', 'It has no trail', 'It has a Hamiltonian cycle'], 1,
    'A connected graph has an Euler trail iff it has 0 or 2 vertices of odd degree. With 2 odd-degree vertices, it has an Euler trail.');

  // Q38: Relations - comparability
  add('exam-q38', 'Relations', 'In the partial order ≤ on {1,2,3}, which pairs are comparable?',
    ['(1,2) and (2,1)', '(1,3) and (3,1)', 'All pairs', 'None are comparable'], 2,
    'In a partial order, all elements are comparable to themselves, and 1 ≤ 2, 1 ≤ 3, 2 ≤ 3, etc. All pairs are comparable.');

  // Q39: Functions - composition
  add('exam-q39', 'Functions', 'Let f: A → B and g: B → C. What is g ∘ f?',
    ['Domain A, codomain C', 'Domain B, codomain C', 'Domain A, codomain B', 'Cannot compose'], 0,
    'g ∘ f maps A to C: for each a in A, f(a) in B, then g(f(a)) in C. Domain is A, codomain is C.');

  // Q40: Graphs - trees and leaves
  add('exam-q40', 'Trees', 'A tree has 10 vertices. How many leaves (degree 1) at minimum?',
    ['1', '2', '9', 'Cannot determine'], 1,
    'A tree with n ≥ 2 vertices has at least 2 leaves. This is a fundamental property of trees.');

  // Q41: Box proofs - classical contradiction
  add('exam-q41', 'Box proofs', 'Classical contradiction proves what?',
    ['Direct proofs', 'Proofs by cases', 'Proofs by contradiction', 'All of the above'], 2,
    'Classical contradiction: to prove P, assume ¬P, derive a contradiction, then conclude P. It proves proofs by contradiction.');

  // Q42: Set operations
  add('exam-q42', 'Sets', 'If A ⊆ B, which is always true?',
    ['A ∩ B = A', 'A ∪ B = B', 'A - B = B', 'Both A and B'], 3,
    'If A ⊆ B, then A ∩ B = A (intersection) and A ∪ B = B (union). Both are true.');

  // Q43: Relations - transitivity test
  add('exam-q43', 'Relations', 'R = {(1,2), (2,3), (1,3)} on {1,2,3}. Is it transitive?',
    ['Yes', 'No', 'Cannot tell', 'Only if more pairs'], 0,
    'Transitivity requires: if (a,b) and (b,c) are in R, then (a,c) must be in R. (1,2) and (2,3) are in R, and (1,3) is also in R. So transitive.');

  // Q44: Graphs - connectivity
  add('exam-q44', 'Graphs', 'A connected graph with 6 vertices and 8 edges is:',
    ['Always a tree', 'Never connected', 'Maybe connected', 'Always connected'], 2,
    'A tree has n-1 edges. With 6 vertices, a tree has 5 edges. With 8 edges (more), the graph may have cycles but can still be connected.');

  // Q45: Functions - well-defined test
  add('exam-q45', 'Functions', 'Is f(x) = x/2 well-defined as f: ℤ → ℤ?',
    ['Yes', 'No', 'Only for even', 'Only for integers divisible by 2'], 1,
    'If x is odd, x/2 is not an integer. So f does not map ℤ to ℤ. It is not well-defined as ℤ → ℤ.');

  // Q46: Graphs - biconnected
  add('exam-q46', 'Graphs', 'A connected graph has no bridges. What is this called?',
    ['Tree', 'Biconnected', 'Circuit graph', 'Euler graph'], 1,
    'A graph with no bridges is called biconnected. Removing any single edge leaves the graph connected.');

  return {logicPool, discretePool};
}

const {logicPool, discretePool} = buildPools();
export const examBank = [...logicPool, ...discretePool];

export function makeExam(seed) {
  const rng = random(seed);
  const shuffle = items => shuffled(items, rng);
  const logic = shuffle(logicPool);
  const discrete = shuffle(discretePool);
  const exam = [...logic.slice(0, 14), ...discrete.slice(0, 6)];
  return exam;
}

export {examSize, logicCount};