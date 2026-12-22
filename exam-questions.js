// January exam question bank and paper generator, tick-all format.
// Every string is plain text. The page escapes it once when it renders.
import {random,shuffled,references} from './term-questions.js';
import {choosePlan,makeVariedPaper} from './term-variety.js';
import {examQuestionCount,examLogicCount} from './exam-config.js';

// Raise this whenever a change to the bank alters the paper that a seed produces.
export const paperVersion = 4;
export const marksPerQuestion = 5;

const discreteTopics = new Set(['Sets','Relations','Functions','Graphs','Trees','Directed graphs','Infinite sets']);
export const isLogic = q => !discreteTopics.has(q.topic);

const yes = (text, why) => ({text, why, correct: true});
const no = (text, why) => ({text, why, correct: false});
const line = (formula, reason, depth = 0, start = false) => ({formula, reason, depth, start});
const sets = pages => 'Week 8 lecture handout, PDF pages ' + pages;
const later = pages => 'Week 12 slides, PDF pages ' + pages;
const structures = pages => 'Week 9 lecture slides, PDF pages ' + pages;

// Ids are stable: correct a question in place and keep its id.
export const examBank = [];
function add(id, topic, prompt, options, explanation, {data = '', proof = [], figure = null, reading = references[topic]} = {}) {
  examBank.push({id, topic, prompt, data, proof, figure, options, explanation, reading});
}

// Q1: Truth tables - implication
add('exam-q01', 'Truth tables', 'Which statements about the truth table of P → Q are true?', [
  yes('P = T, Q = F makes P → Q false.', 'A true left side with a false right side is the one way an implication fails.'),
  yes('P = F, Q = T makes P → Q true.', 'The left side is false, so the implication is true.'),
  yes('P → Q is false on exactly one of the four rows.', 'Only P = T, Q = F makes it false.'),
  no('P = F, Q = F makes P → Q false.', 'The left side is false, so the implication is true on this row.'),
  no('P → Q is false whenever Q is false.', 'When P = F and Q = F, Q is false but P → Q is true.'),
], 'P → Q is false only when P is true and Q is false. The other three rows make it true.');

// Q2: Truth tables - biconditional
add('exam-q02', 'Truth tables', 'Which statements about P ↔ Q are true?', [
  yes('It is true when P and Q are both false.', 'The two sides agree, so P ↔ Q is true.'),
  yes('It is true on exactly two of the four rows.', 'It is true on the rows TT and FF.'),
  no('It is true when P is false and Q is true.', 'The two sides disagree, so P ↔ Q is false.'),
  no('It is true only when P and Q are both true.', 'It is also true when both are false.'),
], 'P ↔ Q is true exactly when P and Q have the same truth value. That gives the rows TT and FF.');

// Q3: Negation of an "all" statement
add('exam-q03', 'Negation', 'Which statements mean the same as the negation of "All integers n satisfy n² ≥ 0"?', [
  yes('Some integer n satisfies n² < 0.', 'One integer that breaks the claim is exactly what the negation asserts.'),
  yes('It is not the case that every integer n satisfies n² ≥ 0.', 'This puts "not" in front of the whole claim, which is its negation.'),
  yes('At least one integer has a negative square.', 'This says "some integer n satisfies n² < 0" in words.'),
  no('Every integer n satisfies n² < 0.', 'This is stronger than the negation, which needs only one failing integer.'),
  no('No integer n satisfies n² ≥ 0.', 'This says that every integer fails, but the negation needs only one failing integer.'),
], 'To negate "all have the property", say "at least one does not". The negation here happens to be false, because squares are never negative.');

// Q4: De Morgan
add('exam-q04', 'Equivalence', 'Which formulas are equivalent to ¬(P ∧ Q)?', [
  yes('¬P ∨ ¬Q', 'This is De Morgan’s law: a conjunction fails when at least one part fails.'),
  yes('P → ¬Q', 'It is false only when P and Q are both true, which is the one row where ¬(P ∧ Q) is false.'),
  no('¬P ∧ ¬Q', 'When P = T and Q = F it is false, but ¬(P ∧ Q) is true.'),
  no('¬(P ∨ Q)', 'When P = F and Q = T it is false, but ¬(P ∧ Q) is true.'),
  no('P ∨ ¬Q', 'When P = T and Q = T it is true, but ¬(P ∧ Q) is false.'),
], '¬(P ∧ Q) is false only when P and Q are both true. An equivalent formula must match it on all four rows.');

// Q5: Valid argument with chained implications
add('exam-q05', 'Counterexamples', 'Which statements about this argument are true?', [
  yes('The conclusion R follows from the premises.', 'P and P → Q give Q. Then Q and Q → R give R.'),
  yes('Using → elim twice derives R.', 'The first use gives Q and the second gives R.'),
  yes('Every row that makes all three premises true also makes Q true.', 'P is true and P → Q is true, so Q must be true.'),
  no('The premises contradict each other.', 'P = T, Q = T, R = T makes all three premises true.'),
  no('P = T, Q = F, R = F is a counterexample.', 'On this row P → Q is false, so it does not make every premise true.'),
], 'A counterexample must make every premise true and the conclusion false. Here P forces Q, and Q forces R, so no such row exists.',
  {data: 'Premises: P → Q, Q → R, P. Conclusion: R.'});

// Q6: Box proofs - implication elimination
add('exam-q06', 'Box proofs', 'Which statements about continuing this proof are true?', [
  yes('→ elim on lines 1 and 2 gives Q ∨ R.', 'Line 2 supplies P, the left side of line 1, so the right side follows.'),
  yes('To use ∨ elim on Q ∨ R to reach a goal G, both cases must end in G.', 'You do not know which of Q and R holds, so each case has to reach the goal.'),
  no('→ elim on lines 1 and 2 gives Q on its own.', 'The right side of line 1 is the whole formula Q ∨ R, not Q.'),
  no('∨ intro is the rule that takes lines 1 and 2 to Q ∨ R.', '∨ intro needs Q or R as a line already. Neither has been derived.'),
  no('∧ elim on line 1 gives Q ∨ R.', 'Line 1 is an implication. ∧ elim needs a conjunction.'),
], 'Line 1 is an implication and line 2 is its left side, so → elim applies and gives the whole right side.',
  {proof: [line('P → (Q ∨ R)', 'premise'), line('P', 'premise')]});

// Q7: Proof by cases
add('exam-q07', 'Proof by cases', 'You have P ∨ Q, P → R and Q → R as premises and want to prove R. Which statements are true?', [
  yes('∨ elim finishes the proof once both cases end in R.', 'One box assumes P and the other assumes Q. Both must reach R.'),
  yes('Each case uses → elim to reach R.', 'The P box uses P → R and the Q box uses Q → R.'),
  yes('The proof does not need the classical rule.', '∨ elim and → elim are enough.'),
  no('You may assume that P is the true side and skip the other case.', 'P ∨ Q does not say which side holds, so both cases are needed.'),
  no('→ elim on P → R gives R straight away.', '→ elim also needs P, and P is not a premise.'),
], 'Split P ∨ Q into two boxes, derive R in each box, and then apply ∨ elim.');

// Q8: Counterexample to a claim about primes
add('exam-q08', 'Counterexamples', 'Claim: n² + n + 41 is prime for every n ∈ ℕ. Which values of n disprove the claim?', [
  no('n = 1', '1 + 1 + 41 = 43, which is prime.'),
  no('n = 2', '4 + 2 + 41 = 47, which is prime.'),
  no('n = 39', '1521 + 39 + 41 = 1601, which is prime.'),
  yes('n = 40', '1600 + 40 + 41 = 1681 = 41 × 41, which is not prime.'),
  yes('n = 41', '1681 + 41 + 41 = 1763 = 41 × 43, which is not prime.'),
], 'A counterexample is any n for which the value is not prime. When n = 40, n² + n = 40 × 41. When n = 41, every term is a multiple of 41.');

// Q9: Sets - intersection
add('exam-q09', 'Sets', 'Let A = {1, 2, 3, 4} and B = {3, 4, 5, 6}. Which statements are true?', [
  yes('A ∩ B = {3, 4}', '3 and 4 are the only elements in both sets.'),
  yes('3 ∈ A ∩ B', '3 is in A and in B.'),
  yes('|A ∩ B| = 2', 'The intersection {3, 4} has two elements.'),
  no('A ∩ B = {1, 2, 5, 6}', 'These elements are each in exactly one of the sets.'),
  no('5 ∈ A ∩ B', '5 is in B but not in A.'),
], 'A ∩ B contains the elements that belong to both A and B.', {reading: sets('28–32')});

// Q10: Sets - complement
add('exam-q10', 'Sets', 'Let U = {1, 2, 3, 4, 5, 6, 7, 8} and A = {2, 4, 6, 8}. Which statements are true?', [
  yes('Aᶜ = {1, 3, 5, 7}', 'These are the elements of U that are not in A.'),
  yes('A ∪ Aᶜ = U', 'Each element of U is either in A or not in A.'),
  yes('(Aᶜ)ᶜ = A', 'Taking the complement twice returns the original set.'),
  no('A ∩ Aᶜ = {8}', 'No element is both in A and not in A, so the intersection is ∅.'),
  no('Aᶜ stays the same if U becomes {1, 2, …, 10}.', '9 and 10 would join Aᶜ, because they are in the new U but not in A.'),
], 'A complement is taken relative to the universe U, so Aᶜ = U \\ A.', {reading: sets('28–32')});

// Q11: Sets - counting with two sets
add('exam-q11', 'Sets', 'Of 36 students, 20 study History, 16 study Geography and 8 study both. Which statements are true?', [
  yes('Exactly 8 students study neither subject.', '36 − 28 = 8.'),
  yes('Exactly 28 students study at least one of the two subjects.', '20 + 16 − 8 = 28.'),
  yes('Exactly 12 students study History but not Geography.', '20 − 8 = 12.'),
  no('Exactly 4 students study neither subject.', '28 students study at least one subject, which leaves 8.'),
  no('Exactly 36 students study at least one of the two subjects.', '20 + 16 = 36 counts the 8 students who study both twice.'),
], 'Subtract the overlap once: |H ∪ G| = 20 + 16 − 8 = 28. The rest of the 36 study neither.', {reading: sets('43–44')});

// Q12: Sets - set-builder notation
add('exam-q12', 'Sets', 'Which expressions describe the set of even integers from −8 to 8 inclusive?', [
  yes('{x ∈ ℤ : x = 2k for some k ∈ ℤ with −4 ≤ k ≤ 4}', 'Doubling −4, …, 4 gives −8, −6, …, 8.'),
  yes('{2k : k ∈ {−4, −3, −2, −1, 0, 1, 2, 3, 4}}', 'This lists the doubles of the nine integers from −4 to 4.'),
  no('{x ∈ ℤ : −8 ≤ x ≤ 8}', 'This also contains odd integers such as 1.'),
  no('{x ∈ ℤ : x is even}', 'This also contains even integers outside the range, such as 10.'),
  no('{2k : k ∈ ℕ and k ≤ 4}', 'This is {2, 4, 6, 8}. It misses 0 and the negative values.'),
], 'The description must keep every even integer in the range and nothing else. Both the "even" condition and the bounds are needed.', {reading: sets('9–10')});

// Q13: Relations - properties
add('exam-q13', 'Relations', 'Let R = {(1,1), (2,2), (3,3), (1,2), (2,1)} on A = {1, 2, 3}. Which statements are true?', [
  yes('R is reflexive.', '(1,1), (2,2) and (3,3) are all in R.'),
  yes('R is symmetric.', '(1,2) and (2,1) are both present, and each other pair is its own reverse.'),
  yes('R is transitive.', 'Every two-step path has its shortcut. For example, 1 to 2 to 1 needs (1,1), which is in R.'),
  no('R is antisymmetric.', '(1,2) and (2,1) are both in R, but 1 ≠ 2.'),
  no('R is a partial order.', 'A partial order must be antisymmetric, and R is not.'),
], 'R is reflexive, symmetric and transitive, so it is an equivalence relation. Its classes are {1, 2} and {3}.', {reading: structures('15–31 and 47–50')});

// Q14: Relations - equivalence classes modulo 3
add('exam-q14', 'Relations', 'On {0, 1, 2, 3, 4, 5}, let a R b mean a ≡ b (mod 3). Which elements are not in the equivalence class of 0?', [
  no('0', 'Every element is in its own class.'),
  yes('1', '1 leaves remainder 1, not 0.'),
  yes('2', '2 leaves remainder 2, not 0.'),
  no('3', '3 leaves remainder 0, so it is in the class of 0.'),
  yes('4', '4 leaves remainder 1, not 0.'),
], 'The class of 0 is {0, 3}. Every other element of the set lies outside it.', {reading: structures('47–50')});

// Q15: Functions - injective and surjective
add('exam-q15', 'Functions', 'Let f: ℤ → ℤ be given by f(n) = 2n. Which statements are true?', [
  yes('f is injective.', 'If 2m = 2n then m = n.'),
  yes('No integer n satisfies f(n) = 1.', '2n is always even and 1 is odd.'),
  yes('The image of f is the set of even integers.', 'Every even integer is 2n for some integer n, and every output is even.'),
  no('f is surjective.', 'The codomain is ℤ, but no odd integer is an output.'),
  no('f is a bijection.', 'A bijection must be surjective, and f is not.'),
], 'Different inputs give different outputs, but the odd integers in the codomain are never reached.', {reading: structures('83–92')});

// Q16: Functions - inverse
add('exam-q16', 'Functions', 'Let f: ℝ → ℝ be given by f(x) = 3x − 6. Which statements are true?', [
  yes('f⁻¹(0) = 2', 'f(2) = 6 − 6 = 0, so the inverse sends 0 back to 2.'),
  yes('f⁻¹(y) = (y + 6) / 3', 'Solve y = 3x − 6 for x: add 6, then divide by 3.'),
  no('f⁻¹(0) = −2', 'f(−2) = −12, not 0.'),
  no('f⁻¹(y) = (y − 6) / 3', 'Undoing "subtract 6" means adding 6, not subtracting it again.'),
  no('f⁻¹(0) = −6', 'f(0) = −6. That is the output for input 0, not the input for output 0.'),
], 'The inverse undoes f in reverse order: add 6, then divide by 3.', {reading: structures('98–103')});

// Q17: Functions - composition
add('exam-q17', 'Functions', 'Let f(x) = x + 4 and g(x) = 2x be functions from ℤ to ℤ. Which statements are true?', [
  yes('(f ∘ g)(3) = 10', 'g(3) = 6, then f(6) = 10.'),
  yes('(g ∘ f)(3) = 14', 'f(3) = 7, then g(7) = 14.'),
  yes('(f ∘ g)(x) = 2x + 4 for every x ∈ ℤ', 'g gives 2x, then f adds 4.'),
  no('(f ∘ g)(3) = 14', 'This applies f first. In f ∘ g, g acts first.'),
  no('f ∘ g and g ∘ f are the same function.', 'They differ at 3, where the values are 10 and 14.'),
], 'In f ∘ g the function on the right acts first, so (f ∘ g)(x) = f(g(x)).', {reading: structures('93–97')});

// Q18: Trees - edges
add('exam-q18', 'Trees', 'A tree has 12 vertices. Which statements are true?', [
  yes('It has 11 edges.', 'A tree with n vertices has n − 1 edges.'),
  yes('Its degrees add up to 22.', 'The degree sum is twice the number of edges: 2 × 11.'),
  yes('Every edge is a bridge.', 'A tree has no cycles, so removing any edge disconnects it.'),
  no('It has 12 edges.', 'A connected graph with 12 vertices and 12 edges contains a cycle.'),
  no('Removing one edge can leave it connected.', 'Removing an edge from a tree always splits it into two components.'),
], 'A tree with n vertices has n − 1 edges, so this one has 11.', {reading: structures('126–141')});

// Q19: Directed graphs - degree and reachability
add('exam-q19', 'Directed graphs', 'A directed graph has vertices A, B, C and arrows A → B, B → C and C → A. Which statements are true?', [
  yes('B has out-degree 1.', 'The only arrow leaving B is B → C.'),
  yes('B has in-degree 1.', 'The only arrow entering B is A → B.'),
  yes('There is a directed path from A to C.', 'Follow A → B → C.'),
  no('B has out-degree 2.', 'A → B enters B, so it does not count towards the out-degree.'),
  no('The graph has no directed cycle.', 'A → B → C → A is a directed cycle.'),
], 'Out-degree counts arrows leaving a vertex and in-degree counts arrows entering it. Paths must follow the arrows.', {reading: structures('146–157')});

// Q20: Graphs - bridges
add('exam-q20', 'Graphs', 'A graph has vertices A, B, C, D, E and edges AB, BC, CD, DE and AC. Which statements are true?', [
  yes('CD is a bridge.', 'Without CD, the vertices D and E are cut off from A, B and C.'),
  yes('DE is a bridge.', 'Without DE, the vertex E is isolated.'),
  yes('The graph stays connected if you remove AB.', 'A and B are still joined through C.'),
  no('AB is a bridge.', 'AB lies on the cycle A, B, C, A, so removing it does not disconnect the graph.'),
  no('AC is a bridge.', 'Without AC, you can still travel from A to C through B.'),
], 'A bridge is an edge whose removal increases the number of connected components. An edge on a cycle is never a bridge.', {reading: structures('126–128')});

// Q21: Truth tables - tautologies
add('exam-q21', 'Truth tables', 'Which formulas are tautologies?', [
  yes('P ∨ ¬P', 'One of P and ¬P is true on every row.'),
  yes('P → (P ∨ Q)', 'Whenever P is true, P ∨ Q is true, so the implication never fails.'),
  no('P → Q', 'It is false when P = T and Q = F.'),
  no('P → (P ∧ Q)', 'When P = T and Q = F, the left side is true and P ∧ Q is false.'),
  no('P ∧ ¬P', 'It is false on every row, so it is a contradiction.'),
], 'A tautology is true on every row of its truth table. One false row is enough to rule a formula out.');

// Q22: Equivalence - implication
add('exam-q22', 'Equivalence', 'Which formulas are equivalent to P → Q?', [
  yes('¬P ∨ Q', 'It is false only when P = T and Q = F, just like P → Q.'),
  yes('¬(P ∧ ¬Q)', 'P ∧ ¬Q describes the one row where P → Q fails, so its negation matches.'),
  no('¬P ∧ Q', 'When P = F and Q = F it is false, but P → Q is true.'),
  no('P ∨ ¬Q', 'When P = T and Q = F it is true, but P → Q is false.'),
  no('¬(P ∧ Q)', 'When P = T and Q = T it is false, but P → Q is true.'),
], 'P → Q is false only when P = T and Q = F. An equivalent formula must be false on that row and true on the others.');

// Q23: Equivalence - De Morgan with three letters
add('exam-q23', 'Equivalence', 'Which formulas are equivalent to ¬(A ∧ B ∧ C)?', [
  yes('¬A ∨ ¬B ∨ ¬C', 'A conjunction of three parts fails when at least one part fails.'),
  yes('(A ∧ B) → ¬C', 'It is false only when A, B and C are all true, which matches the target.'),
  no('¬A ∧ ¬B ∧ ¬C', 'When only A is true it is false, but the target is true.'),
  no('A ∨ B ∨ C', 'When all three are true it is true, but the target is false.'),
  no('A ∧ B ∧ C', 'This is the formula being negated, so it differs on every row.'),
], 'The target is false on one row only: A, B and C all true.');

// Q24: Counterexample to an inequality
add('exam-q24', 'Counterexamples', 'Claim: n² ≥ 2n for every n ∈ ℕ, where ℕ = {1, 2, 3, …}. Which statements are true?', [
  yes('n = 1 disproves the claim.', '1² = 1 and 2 × 1 = 2, and 1 ≥ 2 is false.'),
  yes('The claim becomes true if n must be at least 2.', 'When n ≥ 2, multiplying both sides by n gives n² ≥ 2n.'),
  yes('One value of n that fails is enough to disprove the claim.', 'The claim is about every n, so a single failure makes it false.'),
  no('n = 2 disproves the claim.', '4 ≥ 4 is true, so n = 2 satisfies the claim.'),
  no('n = 3 disproves the claim.', '9 ≥ 6 is true, so n = 3 satisfies the claim.'),
], 'Test small values first. The claim fails only at n = 1.');

// Q25: Box proofs - what a contradiction box proves
add('exam-q25', 'Box proofs', 'Lines 3–5 form a finished box. Which statements about the next line are true?', [
  yes('contra (classical) on lines 3–5 gives P.', 'The box assumes ¬P and ends in ⊥, so the classical rule concludes P.'),
  yes('¬ intro on lines 3–5 gives ¬¬P.', '¬ intro puts ¬ in front of the assumption. The assumption is ¬P.'),
  no('¬ intro on lines 3–5 gives P.', '¬ intro gives ¬¬P. Reaching P from there needs a classical step.'),
  no('⊥ can be copied to line 6, outside the box.', '⊥ depends on the assumption ¬P, so it cannot leave the box on its own.'),
  no('Line 4 can still be cited after the box closes.', 'Q was derived using the assumption ¬P. Once the box closes, only the whole box can be cited.'),
], 'The box shows that ¬P leads to a contradiction. ¬ intro turns that into ¬¬P, and contra (classical) turns it into P.',
  {proof: [line('¬P → Q', 'premise'), line('¬Q', 'premise'), line('¬P', 'assumption', 1, true), line('Q', '→ elim 3,1', 1), line('⊥', '¬ elim 4,2', 1)]});

// Q26: Proof by cases - requirements of the rule
add('exam-q26', 'Proof by cases', 'Which statements about using ∨ elim on A ∨ B are true?', [
  yes('The rule cites the line A ∨ B and both complete boxes.', 'It needs the disjunction, the box that assumes A and the box that assumes B.'),
  yes('The two boxes must end with the same formula.', 'That shared formula is the conclusion of the rule.'),
  no('A and B must exclude each other.', 'The rule still works when A and B are both true.'),
  no('The assumption of the first box can be used in the second box.', 'The first assumption is discharged when its box closes.'),
  no('One finished box is enough if its assumption is likely to hold.', 'Both cases must be proved. Likelihood plays no part in a proof.'),
], '∨ elim needs a disjunction, one box for each side, and the same final formula in both boxes.');

// Q27: Negation of a "some" statement
add('exam-q27', 'Negation', 'Which statements mean the same as the negation of "There is an integer n with n² < 0"?', [
  yes('Every integer n satisfies n² ≥ 0.', 'If no integer has the property, then every integer fails it.'),
  yes('No integer has a negative square.', 'This says directly that no such n exists.'),
  no('Every integer n satisfies n² < 0.', 'The negation says that no integer has this property, not that all do.'),
  no('Some integer n satisfies n² = 0.', 'This is true, but one example says nothing about the other integers.'),
  no('Some integer n does not have a negative square.', 'One integer that fails the property does not rule out another that has it.'),
], 'To negate "at least one has the property", say "none has the property", which means every one fails it.');

// Q28: Equivalence - comparing columns
add('exam-q28', 'Equivalence', 'Which pairs of formulas have the same truth value on every row?', [
  yes('P ∧ Q and Q ∧ P', 'The order of the parts does not matter: both need P and Q to be true.'),
  yes('P → Q and ¬Q → ¬P', 'An implication and its contrapositive both fail only when P = T and Q = F.'),
  yes('¬(P ∨ Q) and ¬P ∧ ¬Q', 'This is De Morgan’s law: both are true only when P and Q are false.'),
  no('P → Q and Q → P', 'They differ when P = T and Q = F.'),
  no('P ∨ R and P ∧ R', 'They differ when P = T and R = F.'),
], 'Two formulas are equivalent when their final columns match on every row. One row that differs is enough to separate them.');

// Q29: Box proofs - scope after a box closes
add('exam-q29', 'Box proofs', 'The box on lines 3–4 has just closed. Which items can be cited to justify line 5, outside the box?', [
  yes('Line 1', 'A premise outside every box stays in scope for the whole proof.'),
  yes('Line 2', 'It is also a premise outside every box, so it stays in scope even though the box never used it.'),
  yes('The whole box, lines 3–4', 'A rule such as → intro cites a finished box as one unit.'),
  no('Line 3 on its own', 'Line 3 is the assumption of the closed box, so it is out of scope.'),
  no('Line 4 on its own', 'Line 4 depends on the assumption in line 3, so it is out of scope after the box closes.'),
], 'When a box closes, its individual lines go out of scope. Earlier lines outside the box and the box as a whole can still be cited.',
  {proof: [line('P → Q', 'premise'), line('R', 'premise'), line('P', 'assumption', 1, true), line('Q', '→ elim 3,1', 1), line('?', 'to be justified')]});

// Q30: Sets - inclusion and exclusion
add('exam-q30', 'Sets', 'Suppose |A| = 5, |B| = 7 and |A ∩ B| = 2. Which statements are true?', [
  yes('|A ∪ B| = 10', '5 + 7 − 2 = 10.'),
  yes('|A \\ B| = 3', 'A has 5 elements and 2 of them are also in B.'),
  yes('|B \\ A| = 5', 'B has 7 elements and 2 of them are also in A.'),
  no('|A ∪ B| = 12', '5 + 7 counts the two shared elements twice.'),
  no('|A ∪ B| = 14', 'The shared elements must be subtracted from 12, not added.'),
], '|A ∪ B| = |A| + |B| − |A ∩ B|. The three separate regions have 3, 2 and 5 elements.', {reading: sets('43–44')});

// Q31: Relations - equivalence classes modulo 4
add('exam-q31', 'Relations', 'On {0, 1, 2, 3, 4}, let a R b mean a ≡ b (mod 4). Which statements are true?', [
  yes('4 is in the class of 0.', '4 − 0 = 4 is a multiple of 4.'),
  yes('The class of 0 is {0, 4}.', '0 and 4 are the only elements that leave remainder 0.'),
  yes('There are four equivalence classes.', 'They are {0, 4}, {1}, {2} and {3}.'),
  no('2 is in the class of 0.', '2 − 0 = 2 is not a multiple of 4.'),
  no('1 and 4 are in the same class.', '4 − 1 = 3 is not a multiple of 4.'),
], 'Two numbers are in the same class when they leave the same remainder after division by 4.', {reading: structures('47–50')});

// Q32: Functions - injective but not surjective
add('exam-q32', 'Functions', 'Which functions from ℤ to ℤ are injective but not surjective?', [
  yes('f(n) = 2n', 'Different inputs give different outputs, but no odd integer is reached.'),
  yes('f(n) = 3n − 1', 'Different inputs give different outputs, but 0 is never reached because 3n = 1 has no integer solution.'),
  no('f(n) = n²', 'It is not injective: 1 and −1 both give 1.'),
  no('f(n) = n + 1', 'It is injective, but it is also surjective: m is reached from m − 1.'),
  no('f(n) = |n|', 'It is not injective: 2 and −2 both give 2.'),
], 'Check the two conditions separately. The function must never repeat an output, and it must miss at least one integer.', {reading: structures('83–92')});

// Q33: Graphs - handshaking
add('exam-q33', 'Graphs', 'A simple graph has four vertices, each of degree 3. Which statements are true?', [
  yes('It has 6 edges.', 'The degrees add up to 12, and each edge is counted twice: 12 ÷ 2 = 6.'),
  yes('Its degrees add up to 12.', '3 + 3 + 3 + 3 = 12.'),
  yes('It has an even number of vertices of odd degree.', 'All four vertices have odd degree, and 4 is even.'),
  no('It has 12 edges.', '12 is the degree sum. Each edge adds 1 to the degree at both of its ends, so halve it.'),
  no('It is a tree.', 'A tree with 4 vertices has 3 edges, and this graph has 6.'),
], 'The handshaking lemma says that the degree sum is twice the number of edges, so there are 12 ÷ 2 = 6 edges.', {reading: structures('108–112')});

// Q34: Graphs - bipartite
add('exam-q34', 'Graphs', 'Which graphs are bipartite?', [
  yes('An even cycle, such as a cycle with 6 vertices', 'Colour the vertices alternately. The colours match up when you return to the start.'),
  yes('A star graph', 'Put the centre on one side and every other vertex on the other side.'),
  yes('A tree with 7 vertices', 'A tree has no cycles, so it has no odd cycle. Colour it level by level.'),
  no('An odd cycle, such as a cycle with 5 vertices', 'Alternating colours fails when you return to the start of an odd cycle.'),
  no('The complete graph K₅', 'It contains a triangle, which is an odd cycle.'),
], 'A graph is bipartite when its vertices split into two groups with every edge going between the groups. This is possible exactly when there is no odd cycle.', {reading: 'Week 12 lecture slides, PDF pages 47–48'});

// Q35: Relations - partial orders
add('exam-q35', 'Relations', 'Which rules define a partial order on {1, 2, 3, 4}?', [
  yes('x R y means x ≤ y', '≤ is reflexive, antisymmetric and transitive.'),
  yes('x R y means x divides y', 'Divisibility on positive integers is reflexive, antisymmetric and transitive.'),
  yes('x R y means x = y', 'Equality is reflexive, antisymmetric and transitive.'),
  no('x R y means x < y', 'It is not reflexive: 1 < 1 is false.'),
  no('x R y means x and y are both even or both odd', 'It is not antisymmetric: 1 and 3 are related both ways, but 1 ≠ 3.'),
], 'A partial order must be reflexive, antisymmetric and transitive. One failed property rules a relation out.', {reading: structures('64–71')});

// Q36: Functions - surjective
add('exam-q36', 'Functions', 'Which of these functions f: {1, 2, 3} → {a, b} are surjective?', [
  yes('f(1) = a, f(2) = b, f(3) = a', 'Both a and b are outputs.'),
  yes('f(1) = a, f(2) = b, f(3) = b', '1 maps to a, and 2 and 3 map to b, so nothing in the codomain is missed.'),
  no('f(1) = a, f(2) = a, f(3) = a', 'b is never an output.'),
  no('f(1) = b, f(2) = b, f(3) = b', 'a is never an output.'),
], 'A surjective function reaches every element of its codomain at least once. Repeated outputs are allowed.', {reading: structures('83–92')});

// Q37: Graphs - Euler trails
add('exam-q37', 'Graphs', 'A connected graph has exactly two vertices of odd degree. Which statements must be true?', [
  yes('It has an Euler trail.', 'A connected graph with exactly two odd vertices has a trail that uses every edge once.'),
  yes('Every Euler trail in it starts at one odd vertex and ends at the other.', 'At every other vertex, each arrival is paired with a departure, so its degree is even.'),
  no('It has an Euler circuit.', 'An Euler circuit needs every vertex to have even degree.'),
  no('It has a Hamiltonian cycle.', 'A path with three vertices has two odd vertices and no cycle at all.'),
  no('It has an odd number of edges.', 'A path with three vertices has two odd vertices and 2 edges.'),
], 'An Euler trail uses every edge exactly once. For a connected graph, two odd vertices give a trail between them, and no odd vertices give a circuit.', {reading: 'Week 12 lecture slides, PDF pages 43–44'});

// Q38: Relations - comparable elements
add('exam-q38', 'Relations', 'Consider the partial order ≤ on {1, 2, 3}. Which statements are true?', [
  yes('1 and 3 are comparable.', '1 ≤ 3 holds.'),
  yes('Every pair of elements is comparable.', 'For any two of these numbers, one is less than or equal to the other.'),
  yes('≤ is a total order on this set.', 'A total order is a partial order in which every pair is comparable.'),
  no('2 and 1 are not comparable, because 2 ≤ 1 is false.', 'Only one direction has to hold, and 1 ≤ 2 is true.'),
  no('2 and 3 are incomparable.', '2 ≤ 3 holds, so they are comparable.'),
], 'x and y are comparable when x ≤ y or y ≤ x. One direction is enough.', {reading: structures('64–71')});

// Q39: Functions - domain and codomain of a composition
add('exam-q39', 'Functions', 'Let f: A → B and g: B → C. Which statements must be true?', [
  yes('g ∘ f has domain A.', 'Inputs go into f first, and f takes inputs from A.'),
  yes('g ∘ f has codomain C.', 'g acts last, and its codomain is C.'),
  yes('(g ∘ f)(a) = g(f(a)) for every a ∈ A.', 'This is the definition of composition.'),
  no('f ∘ g is defined.', 'g gives an element of C, but f needs an input from A. C need not equal A.'),
  no('g ∘ f has domain B.', 'B is where f lands. The inputs of g ∘ f come from A.'),
], 'g ∘ f means f first, then g. It runs from A through B to C.', {reading: structures('93–97')});

// Q40: Trees - leaves
add('exam-q40', 'Trees', 'A tree has 10 vertices. A leaf is a vertex of degree 1. Which statements are true?', [
  yes('It has at least 2 leaves.', 'Every tree with at least two vertices has at least two leaves.'),
  yes('It could have exactly 2 leaves.', 'A path with 10 vertices has a leaf at each end and no others.'),
  yes('It could have exactly 9 leaves.', 'A star with one centre and 9 outer vertices has 9 leaves.'),
  no('It could have exactly 1 leaf.', 'The other 9 degrees would be at least 2, giving a degree sum of at least 19. A tree with 9 edges has degree sum 18.'),
  no('It could have exactly 10 leaves.', 'All degrees would be 1, giving a degree sum of 10 instead of 18.'),
], 'The number of leaves ranges from 2, for a path, to 9, for a star.', {reading: structures('132–141')});

// Q41: Classical reasoning - the classical rule
add('exam-q41', 'Classical reasoning', 'You use contra (classical) to prove P. Which statements about the box are true?', [
  yes('It begins by assuming ¬P.', 'The rule assumes the opposite of the goal.'),
  yes('It ends in ⊥.', 'The assumption must lead to a contradiction.'),
  yes('The assumption is discharged when the box closes.', 'P then holds without assuming ¬P.'),
  no('It begins by assuming P.', 'Assuming the goal would make the argument circular.'),
  no('¬ intro on the same box would also give P directly.', '¬ intro gives ¬¬P. Going from ¬¬P to P is a classical step.'),
], 'contra (classical) assumes ¬P, derives ⊥ and concludes P. ¬ intro has the opposite pattern: it assumes P, derives ⊥ and concludes ¬P.');

// Q42: Sets - subset identities
add('exam-q42', 'Sets', 'Suppose A ⊆ B. Which statements are always true?', [
  yes('A ∩ B = A', 'Every element of A is already in B, so intersecting with B removes nothing.'),
  yes('A ∪ B = B', 'A adds nothing new to B.'),
  yes('A \\ B = ∅', 'No element of A lies outside B.'),
  no('A \\ B = B', 'A \\ B is empty, so this fails when A = {1} and B = {1, 2}.'),
  no('B \\ A = ∅', 'B can have extra elements: A = {1} and B = {1, 2} gives {2}.'),
], 'A ⊆ B means that every element of A is in B. Each true option says this in another way.', {reading: sets('18–21 and 39–41')});

// Q43: Relations - transitivity
add('exam-q43', 'Relations', 'Let R = {(1,2), (2,3), (1,3)} on {1, 2, 3}. Which statements are true?', [
  yes('R is transitive.', 'The only two-step path is 1 to 2 to 3, and (1,3) is in R.'),
  yes('R is antisymmetric.', 'No pair of different elements is related in both directions.'),
  no('R is reflexive.', '(1,1) is not in R.'),
  no('R is symmetric.', '(1,2) is in R but (2,1) is not.'),
  no('R stays transitive if you remove (1,3).', '(1,2) and (2,3) would remain without the pair (1,3) that they require.'),
], 'For transitivity, look for each two-step path and check that its shortcut is present.', {reading: structures('15–31')});

// Q44: Graphs - can this graph be a tree?
add('exam-q44', 'Graphs', 'A simple graph has 6 vertices and 8 edges. Which statements must be true?', [
  yes('It contains a cycle.', 'A graph with 6 vertices and no cycles has at most 5 edges.'),
  yes('Its degrees add up to 16.', 'The degree sum is twice the number of edges: 2 × 8.'),
  yes('If it is connected, you can remove some edge and keep it connected.', 'It contains a cycle, and removing an edge of a cycle does not disconnect a graph.'),
  no('It is a tree.', 'A tree with 6 vertices has exactly 5 edges.'),
  no('It is connected.', 'Five vertices can hold all 8 edges, because K₅ has 10. The sixth vertex is then isolated.'),
], 'A tree with 6 vertices has exactly 5 edges, so 8 edges force a cycle. The edge count alone does not force the graph to be connected.', {reading: structures('132–138')});

// Q45: Functions - well-defined rules
add('exam-q45', 'Functions', 'Which rules define a function f: ℤ → ℤ?', [
  yes('f(n) = 2n', 'Each integer has exactly one double, and it is an integer.'),
  yes('f(n) = n/2 if n is even, and f(n) = 0 if n is odd', 'Every integer is covered once, and each output is an integer.'),
  no('f(n) = n/2', 'f(1) would be 1/2, which is not in the codomain ℤ.'),
  no('f(n) = √n', 'f(2) would be √2, which is not in the codomain ℤ, and √(−1) is not even a real number.'),
  no('f(n) = 1/n', 'There is no output for n = 0, and f(2) would be 1/2, which is not an integer.'),
], 'A function must give every element of the domain exactly one output, and that output must be in the codomain.', {reading: structures('73–82')});

// Q46: Graphs - connected with no bridges
add('exam-q46', 'Graphs', 'A connected graph has at least two vertices and no bridges. Which statements must be true?', [
  yes('Removing any one edge leaves it connected.', 'An edge whose removal disconnects the graph would be a bridge.'),
  yes('Every edge lies on a cycle.', 'An edge that lies on no cycle is a bridge.'),
  no('It is a tree.', 'Every edge of a tree is a bridge.'),
  no('Removing any one vertex leaves it connected.', 'Two triangles that share one vertex have no bridges, but removing the shared vertex separates them.'),
  no('Every vertex has even degree.', 'K₄ has no bridges, and every vertex has degree 3.'),
], 'A bridge is an edge whose removal increases the number of connected components. With no bridges, no single edge is essential.', {reading: structures('126–128')});

// === Logic questions added for the January paper ===

add('exam-l01', 'Truth tables', 'Which formulas are satisfiable, meaning true on at least one row?', [
  yes('P ∧ ¬Q', 'It is true when P = T and Q = F.'),
  yes('¬P ∧ (P ∨ Q)', 'It is true when P = F and Q = T.'),
  no('P ∧ ¬P', 'P and ¬P are never true together.'),
  no('(P → Q) ∧ (P ∧ ¬Q)', 'P ∧ ¬Q is true only on the row where P → Q is false.'),
  no('P ↔ ¬P', 'P and ¬P always have opposite values.'),
], 'One true row is enough to show that a formula is satisfiable. To show that it is not, rule out every row.');

add('exam-l02', 'Truth tables', 'You know that P is true, but not whether Q is true. Which formulas must be true?', [
  yes('P ∨ Q', 'One true part makes a disjunction true.'),
  yes('Q → P', 'The right side is true, so the implication cannot fail.'),
  yes('¬P → Q', 'The left side is false, so the implication is true.'),
  no('P → Q', 'It is false if Q is false.'),
  no('P ∧ Q', 'Both parts must be true, and Q might be false.'),
], 'Check both rows with P = T. A formula must be true on each of them.');

add('exam-l03', 'Equivalence', 'Which formulas are equivalent to P → (Q → R)?', [
  yes('(P ∧ Q) → R', 'Both are false only when P = T, Q = T and R = F.'),
  yes('Q → (P → R)', 'The order of the two assumptions does not matter.'),
  yes('¬P ∨ ¬Q ∨ R', 'It is false only when P = T, Q = T and R = F.'),
  no('(P → Q) → R', 'When P, Q and R are all false it is false, but the target is true.'),
  no('P → (Q ∧ R)', 'When P = T, Q = F and R = T it is false, but the target is true.'),
], 'The target is false on one row only: P and Q true with R false.');

add('exam-l04', 'Equivalence', 'Which formulas are equivalent to ¬(P → Q)?', [
  yes('P ∧ ¬Q', 'This describes the one row where P → Q fails.'),
  yes('¬(¬P ∨ Q)', '¬P ∨ Q is equivalent to P → Q, so the negations are equivalent too.'),
  no('¬P → ¬Q', 'When P and Q are both true it is true, but the target is false.'),
  no('Q → P', 'When P and Q are both false it is true, but the target is false.'),
  no('¬P ∧ Q', 'When P = T and Q = F it is false, but the target is true.'),
], 'P → Q fails only when P is true and Q is false, so its negation is true on exactly that row.');

add('exam-l05', 'Counterexamples', 'Which arguments are valid? The premises are on the left of ⊢ and the conclusion is on the right.', [
  yes('P → Q, ¬Q ⊢ ¬P', 'If P were true then Q would be true, which contradicts ¬Q.'),
  yes('P ∨ Q, ¬P ⊢ Q', 'At least one of P and Q holds, and P does not.'),
  no('P → Q, ¬P ⊢ ¬Q', 'P = F, Q = T makes both premises true and the conclusion false.'),
  no('P ∨ Q, P ⊢ ¬Q', 'P = T, Q = T makes both premises true, but ¬Q is false.'),
  no('P → Q, Q ⊢ P', 'P = F, Q = T makes both premises true, but P is false.'),
], 'An argument is valid when no row makes every premise true and the conclusion false.');

add('exam-l06', 'Counterexamples', 'Which rows are counterexamples to this argument?', [
  yes('P = F, Q = T, R = T', 'Both premises are true, but R ∧ P is false because P is false.'),
  yes('P = F, Q = T, R = F', 'P ∨ Q is true because of Q, and P → R is true because P is false. R ∧ P is false.'),
  no('P = T, Q = T, R = F', 'P → R is false, so not every premise is true.'),
  no('P = F, Q = F, R = T', 'P ∨ Q is false, so not every premise is true.'),
  no('P = T, Q = F, R = T', 'R ∧ P is true, so the conclusion does not fail.'),
], 'A counterexample must make both premises true and the conclusion false. P has to be false, because P with P → R forces R ∧ P.',
  {data: 'Premises: P ∨ Q, P → R. Conclusion: R ∧ P.'});

add('exam-l07', 'Proof by cases', 'A student claims that this proof is complete. Which criticisms are correct?', [
  yes('The second box ends in Q, not in R.', '∨ elim needs R as the last line of both boxes.'),
  yes('The premises do not entail R.', 'P = F, Q = T, R = F makes both premises true and R false.'),
  no('Line 4 is wrong because P is out of scope there.', 'Line 4 is inside the box that assumes P, so line 3 is in scope.'),
  no('The two boxes must be merged into one box.', '∨ elim uses a separate box for each side of the disjunction.'),
  no('Line 7 should use ∧ elim instead of ∨ elim.', 'Line 1 is a disjunction, so ∧ elim does not apply to it.'),
], 'The first case reaches R. The second never does, and no premise links Q to R.',
  {proof: [line('P ∨ Q', 'premise'), line('P → R', 'premise'), line('P', 'assumption', 1, true), line('R', '→ elim 3,2', 1), line('Q', 'assumption', 1, true), line('Q', 'copy 5', 1), line('R', '∨ elim 1,3–4,5–6')]});

add('exam-l08', 'Box proofs', 'You are proving P → (Q → P) with no premises. Which statements are true?', [
  yes('The outer box assumes P.', 'The goal is an implication, so assume its left side.'),
  yes('The inner box assumes Q, and P is still in scope there.', 'The inner box sits inside the outer one, so the outer assumption can be used.'),
  yes('The proof uses → intro twice.', 'The inner box gives Q → P and the outer box gives the goal.'),
  no('You need a proof of Q before you can finish.', 'Q is only assumed. → intro discharges it.'),
  no('The finished proof still depends on the assumption P.', 'The outer → intro discharges P, so nothing is left assumed.'),
], 'Read the plan from the goal: each implication opens a box that assumes its left side.');

add('exam-l09', 'Classical reasoning', 'Which arguments cannot be proved without the classical rule?', [
  yes('¬¬P ⊢ P', 'Removing a double negation needs the classical rule.'),
  yes('⊢ P ∨ ¬P', 'The basic rules prove P ∨ ¬P only by proving P or proving ¬P, and neither has a proof.'),
  no('P ⊢ ¬¬P', 'Assume ¬P, contradict P, and use ¬ intro.'),
  no('¬(P ∨ Q) ⊢ ¬P ∧ ¬Q', 'Assume P, get P ∨ Q by ∨ intro, contradict the premise, and use ¬ intro. Do the same for Q.'),
  no('P → Q ⊢ ¬Q → ¬P', 'Assume ¬Q, then assume P to get Q and a contradiction. ¬ intro and → intro finish the proof.'),
], 'If the goal is a negation, try ¬ intro first. The classical rule is needed when you must reach a positive formula from its double negation.');

add('exam-l10', 'Proof by cases', 'The premises are P and ¬P ∨ Q. You use ∨ elim on ¬P ∨ Q to prove Q. Which statements are true?', [
  yes('The box that assumes ¬P reaches a contradiction with P.', 'P is a premise, so P and ¬P are both in scope.'),
  yes('From ⊥ in the first box you can conclude Q.', 'Any formula follows from ⊥, so this case also ends in Q.'),
  yes('The box that assumes Q already has the goal.', 'Its assumption is Q, which is the formula both boxes need.'),
  no('You can leave out the ¬P box because ¬P is false.', '∨ elim always needs a box for each side, even when one side is impossible.'),
  no('The first box proves ¬¬P, so ∨ elim gives ¬¬P.', 'Both boxes must end in the same formula, and here that is Q.'),
], 'Both cases must end in Q. The impossible case gets there through ⊥.');

add('exam-l11', 'Negation', 'Which statements about this proof are true?', [
  yes('Line 5 follows by ¬ intro on lines 2–4.', 'The box assumes P and ends in ⊥, so ¬ intro gives ¬P.'),
  yes('Line 2 is discharged when the box closes.', 'The conclusion ¬P does not depend on assuming P.'),
  yes('The proof does not need the classical rule.', 'It uses only → elim, ¬ elim and ¬ intro.'),
  no('The proof shows that P → ¬P is a contradiction.', 'P → ¬P is true when P is false, so it is not a contradiction.'),
  no('Line 3 can be cited on its own after the box closes.', 'Line 3 depends on the assumption P, so it goes out of scope with the box.'),
], 'Assume P, use the premise to get ¬P, and the two lines clash. Closing the box gives ¬P.',
  {proof: [line('P → ¬P', 'premise'), line('P', 'assumption', 1, true), line('¬P', '→ elim 2,1', 1), line('⊥', '¬ elim 2,3', 1), line('¬P', '?')]});

add('exam-l12', 'Truth tables', 'A new connective ⊙ makes P ⊙ Q true exactly when at least one of P and Q is false. Which statements are true?', [
  yes('P ⊙ P is equivalent to ¬P.', 'P ⊙ P is true exactly when P is false.'),
  yes('P ⊙ Q is equivalent to ¬(P ∧ Q).', 'Both are false only when P and Q are both true.'),
  yes('(P ⊙ Q) ⊙ (P ⊙ Q) is equivalent to P ∧ Q.', 'Using ⊙ on two copies of a formula negates it, and ¬¬(P ∧ Q) has the same table as P ∧ Q.'),
  no('P ⊙ Q is equivalent to ¬P ∧ ¬Q.', 'When P = T and Q = F, P ⊙ Q is true but ¬P ∧ ¬Q is false.'),
  no('P ⊙ Q is false whenever P is false.', 'When P is false, at least one part is false, so P ⊙ Q is true.'),
], 'Build the table for the new connective from its definition: F on the row TT and T on the other three rows.');

add('exam-l13', 'Truth tables', 'Which formulas are true on exactly three of the four rows?', [
  yes('P ∨ Q', 'It is false only on the row FF.'),
  yes('P → Q', 'It is false only when P = T and Q = F.'),
  yes('¬(P ∧ Q)', 'It is false only on the row TT.'),
  no('P ↔ Q', 'It is true on two rows, TT and FF.'),
  no('P ∧ ¬Q', 'It is true on one row, P = T and Q = F.'),
], 'Write out the final column of each formula and count the T entries.');

// Topics added from Weeks 8, 9 and 12.
add('exam-d01', 'Relations', 'R and S are relations on {1, 2, 3}. Which statements are true? S ∘ R means that R acts first.', [
  yes('S ∘ R = {(1, 1), (2, 1), (3, 3)}', '1 → 2 → 1, 2 → 2 → 1 and 3 → 1 → 3, following R and then S.'),
  yes('R ∘ S = {(1, 1), (2, 2)}', '1 → 3 → 1 and 2 → 1 → 2, following S and then R.'),
  yes('R⁻¹ = {(2, 1), (2, 2), (1, 3)}', 'Each pair of R has been reversed.'),
  no('S ∘ R = R ∘ S', '(3, 3) is in S ∘ R but not in R ∘ S.'),
  no('R⁻¹ is a function from {1, 2, 3} to {1, 2, 3}.', 'In R⁻¹, 2 has two outputs and 3 has none.'),
], 'Follow the relation on the right of ∘ first, then the one on the left.',
  {data: 'R = {(1, 2), (2, 2), (3, 1)}\nS = {(1, 3), (2, 1)}', reading: structures('93–97') + ' · course notes, section 4.6'});

add('exam-d02', 'Relations', 'Which statements are true for all relations R and S on a set X?', [
  yes('(R⁻¹)⁻¹ = R', 'Reversing every pair twice gives the original pairs.'),
  yes('(S ∘ R)⁻¹ = R⁻¹ ∘ S⁻¹', 'To undo “R, then S”, undo S first and then R.'),
  yes('If R is symmetric, then R⁻¹ = R.', 'The reverse of every pair of R is already in R.'),
  no('S ∘ R = R ∘ S', 'With R = {(1, 2)} and S = {(2, 3)}, one side is {(1, 3)} and the other is ∅.'),
  no('R⁻¹ ∘ R contains every pair (x, x).', 'If x is not related to anything, no route leaves x. For example, take R = ∅.'),
], 'Test each claim on very small relations, including the empty one.',
  {reading: 'Course notes, sections 4.2–4.3 and 4.6'});

add('exam-d03', 'Relations', 'X is split into blocks, and x ∼ y means that x and y are in the same block. Which statements are true?', [
  yes('∼ contains 15 ordered pairs.', '3² + 2² + 1² + 1² = 15.'),
  yes('[4] = [6]', '4 and 6 are in the same block, so they have the same class.'),
  yes('[3] = {3}', '3 is alone in its block.'),
  no('2 ∼ 5', '2 and 5 are in different blocks.'),
  no('∼ has 7 equivalence classes.', 'There is one class for each block, so there are 4.'),
], 'The blocks of the partition are exactly the equivalence classes.',
  {data: 'X = {1, 2, 3, 4, 5, 6, 7}\nBlocks: {1, 4, 6}, {2, 7}, {3}, {5}', reading: structures('47–54 and 57–61') + ' · course notes, section 4.4'});

add('exam-d04', 'Relations', 'On X = {1, 2, …, 9}, let a ∼ b mean that a² − b² is divisible by 5. Which statements are true?', [
  yes('[2] = {2, 3, 7, 8}', 'These are the elements whose squares leave remainder 4.'),
  yes('∼ has exactly three classes.', 'The squares leave the remainders 1, 4 and 0.'),
  yes('[5] = {5}', '5 is the only element whose square is divisible by 5.'),
  no('1 ∼ 5', '1 − 25 = −24, which is not divisible by 5.'),
  no('All the classes have the same size.', 'The classes have 4, 4 and 1 elements.'),
], 'Work out a² mod 5 for each element and put equal remainders together.',
  {reading: structures('47–54') + ' · ' + later('21–23')});

add('exam-d05', 'Relations', 'The set D = {2, 3, 4, 6, 12, 18} is ordered by “divides”. Which statements are true?', [
  yes('4 and 6 are incomparable.', '4 does not divide 6, and 6 does not divide 4.'),
  yes('4 ≼ 12', '12 = 3 × 4.'),
  yes('12 and 18 are incomparable.', 'Neither number divides the other.'),
  no('This is a total order.', 'A total order has no incomparable pairs, but 4 and 6 are incomparable.'),
  no('Some element of D divides every element of D.', '2 does not divide 3, and 3 does not divide 2. No other element divides both of them.'),
], 'For each pair, test whether either number divides the other.',
  {reading: structures('64–69') + ' · course notes, section 4.5'});

add('exam-d06', 'Sets', 'Which expressions equal A ∖ (B ∪ C) for all sets A, B and C?', [
  yes('(A ∖ B) ∩ (A ∖ C)', 'Being outside B ∪ C means being outside both B and C.'),
  yes('(A ∖ B) ∖ C', 'Removing B and then C removes everything in B ∪ C.'),
  yes('A ∩ (Bᶜ ∩ Cᶜ)', 'Use the difference law, then De Morgan’s law.'),
  no('(A ∖ B) ∪ (A ∖ C)', 'With A = B = {1} and C = ∅ this is {1}, but A ∖ (B ∪ C) = ∅.'),
  no('A ∖ (B ∩ C)', 'It removes only the elements in both B and C.'),
], 'Rewrite the difference as A ∩ (B ∪ C)ᶜ, then move the complement inside.', {reading: sets('39–41 and 59–62')});

add('exam-d07', 'Sets', 'Each line equals the one above it by one law. Which statements about the missing reasons are true?', [
  yes('[1] is De Morgan’s law.', 'The complement moves inside and ∪ becomes ∩.'),
  yes('[2] is the involution law.', 'Taking the complement twice gives A back.'),
  yes('[3] is the difference law.', 'A ∖ B is defined as A ∩ Bᶜ.'),
  no('[1] is a distributive law.', 'No bracket has been multiplied out.'),
  no('The first line also equals B ∖ A for all sets.', 'With A = {1} and B = ∅, the first line is {1} but B ∖ A = ∅.'),
], 'Compare neighbouring lines and say what changed.',
  {proof: [line('(Aᶜ ∪ B)ᶜ', 'start'), line('(Aᶜ)ᶜ ∩ Bᶜ', '[1]'), line('A ∩ Bᶜ', '[2]'), line('A ∖ B', '[3]')], reading: sets('41') + ' · course notes, sections 3.2–3.3'});

add('exam-d08', 'Sets', 'Which expressions describe exactly the shaded region?', [
  yes('A ∖ C', 'The shading is everything in A that is outside C.'),
  yes('A ∩ Cᶜ', 'This is the difference law for A ∖ C.'),
  no('(A ∪ B) ∖ C', 'This also shades the part of B that is outside A and C.'),
  no('A ∖ (B ∩ C)', 'This also shades the part of A and C that is outside B.'),
  no('(A ∩ B) ∖ C', 'This leaves out the part that is in A only.'),
], 'Describe the shading in words. It is inside A, outside C, and B makes no difference.',
  {figure: {type: 'venn3', shaded: [6, 4], title: 'Shaded region'}, reading: sets('35–37 and 58') + ' · course notes, section 2.4'});

add('exam-d09', 'Sets', 'U has 60 elements. Which statements follow from these sizes?', [
  yes('Exactly 5 elements are in none of the three sets.', 'The union has 30 + 28 + 25 − 12 − 11 − 10 + 5 = 55 elements.'),
  yes('Exactly 12 elements are in A only.', '30 − 7 − 6 − 5 = 12.'),
  yes('Exactly 18 elements are in exactly two of the sets.', '7 + 6 + 5 = 18.'),
  no('Exactly 12 elements are in A and B but not C.', '|A ∩ B| = 12 includes the 5 elements in the centre, so the answer is 7.'),
  no('Exactly 33 elements are in at least two of the sets.', 'Adding 12 + 11 + 10 counts the centre three times. The answer is 18 + 5 = 23.'),
], 'Put 5 in the centre, subtract it from each pair total, then work outwards.',
  {data: '|A| = 30, |B| = 28, |C| = 25\n|A ∩ B| = 12, |A ∩ C| = 11, |B ∩ C| = 10\n|A ∩ B ∩ C| = 5', reading: sets('43–44') + ' · ' + later('18–19') + ' · course notes, section 3.5'});

add('exam-d10', 'Infinite sets', 'Which sets have the same size as ℕ = {1, 2, 3, …}?', [
  yes('{2, 4, 6, 8, …}', 'n ↦ 2n is a bijection from ℕ to this set.'),
  yes('ℤ', 'List it as 0, 1, −1, 2, −2, … so that every integer has a position.'),
  yes('ℕ ∖ {1}', 'n ↦ n + 1 is a bijection from ℕ to {2, 3, 4, …}.'),
  no('{n ∈ ℕ : n < 1000}', 'This set is finite, with 999 elements.'),
  no('{0}', 'It has one element.'),
], 'Two sets have the same size when there is a bijection between them. A proper subset of ℕ can have the same size as ℕ.',
  {reading: later('27–32') + ' · course notes, section 7.5'});

add('exam-d11', 'Infinite sets', 'Hilbert’s Hotel is full. Guests move from room n to room 2n, and coach passenger n takes room 2n − 1 for n = 1, 2, 3, … Which statements are true?', [
  yes('Room 14 holds the guest who was in room 7.', '2 × 7 = 14.'),
  yes('Room 15 holds passenger 8.', '2 × 8 − 1 = 15.'),
  yes('Every room is occupied afterwards.', 'Even rooms hold old guests and odd rooms hold passengers.'),
  no('Passenger 5 is in room 10.', 'Passenger 5 is in room 2 × 5 − 1 = 9.'),
  no('A second infinite coach could not be given rooms.', 'The hotel is full again, so the same moves work once more.'),
], 'Solve 2n = room for an even room and 2n − 1 = room for an odd one.',
  {reading: later('27–32') + ' · Week 10 optional slides, pages 10–11'});

add('exam-d12', 'Graphs', 'Which statements about this graph are true?', [
  yes('It has an open Euler trail from A to C.', 'The degrees of A to E are 3, 2, 3, 2, 2, so A and C are the only odd vertices.'),
  yes('Deleting AC leaves a graph with an Euler circuit.', 'What is left is a cycle through all five vertices.'),
  yes('It has no bridge.', 'Every edge lies on a cycle.'),
  no('It has an Euler circuit.', 'A and C have odd degree.'),
  no('It is bipartite.', 'A, B and C form a triangle, which is an odd cycle.'),
], 'Write down the degrees first, then look for cycles.',
  {figure: {type: 'graph', edges: ['AB','BC','CD','DE','AE','AC'], directed: false}, reading: later('40–48')});

add('exam-d13', 'Directed graphs', 'Which statements about this directed graph are true?', [
  yes('It has three strongly connected components.', 'They are {A, B, C}, {D} and {E}.'),
  yes('Adding E → A makes the whole graph strongly connected.', 'Then A → B → C → D → E → A passes through every vertex.'),
  yes('Adding A → E leaves three strongly connected components.', 'E still has no way back to the other vertices.'),
  no('D and E are in the same strongly connected component.', 'D reaches E, but E does not reach D.'),
  no('Reversing C → A keeps A, B and C in one component.', 'Then no arrow enters A, so B and C cannot reach it.'),
], 'Two vertices share a component when each one can reach the other.',
  {figure: {type: 'graph', edges: ['AB','BC','CA','CD','DE'], directed: true}, reading: later('51–53') + ' · course notes, section 6.4'});

add('exam-d14', 'Sets', 'A student claims that (A ∖ B) ∪ C = (A ∪ C) ∖ B for all sets. Which choices give a counterexample?', [
  yes('A = ∅, B = {1}, C = {1}', 'The left side is ∅ ∪ {1} = {1}, but the right side is {1} ∖ {1} = ∅.'),
  yes('A = {1}, B = {1}, C = {1}', 'A ∖ B = ∅, so the left side is C = {1}. The right side is {1} ∖ {1} = ∅.'),
  no('A = {1}, B = {1}, C = ∅', 'Removing B empties both sides, and C adds nothing.'),
  no('A = {1}, B = ∅, C = {1}', 'B is empty, so nothing is removed and both sides are {1}.'),
  no('A = ∅, B = ∅, C = {1}', 'Both sides are just C, because A and B are empty.'),
], 'The right side removes elements of C that lie in B. The left side keeps them.', {reading: sets('61–63')});

add('exam-d15', 'Graphs', 'A simple graph has no loops and no parallel edges. Which lists are the degrees of some simple graph?', [
  yes('3, 3, 2, 2', 'Take four vertices joined in every way and delete one edge.'),
  yes('2, 2, 2, 2', 'A cycle on four vertices has these degrees.'),
  yes('1, 1, 1, 1', 'Take two separate edges.'),
  no('4, 4, 1, 1, 1', 'The total is 11, which is odd. The handshaking lemma rules it out.'),
  no('3, 3, 3, 1', 'The total is even. But each vertex of degree 3 must be joined to all the others, so the last vertex would have degree 3 as well.'),
], 'An even total is necessary but not enough. For each remaining list, try to draw the graph.',
  {reading: structures('108–112') + ' · ' + later('40–42')});

add('exam-d16', 'Graphs', 'Which descriptions always give a bipartite graph?', [
  yes('A cycle with 8 vertices', 'Colour the vertices alternately. The colours match up because 8 is even.'),
  yes('Any tree with 9 vertices', 'A tree has no cycles, so it has no odd cycle.'),
  no('A cycle with 7 vertices', 'It is an odd cycle, so alternate colouring fails at the end.'),
  no('Four vertices with every pair joined', 'It contains a triangle.'),
  no('A triangle with one extra vertex joined to one corner', 'The triangle is still an odd cycle.'),
], 'A graph is bipartite exactly when it has no odd cycle.', {reading: later('47–50')});

const logicBank = examBank.filter(isLogic);
const discreteBank = examBank.filter(q => !isLogic(q));

// About two in five questions come from the term test generator. The rest come from this bank.
export function makeExam(seed) {
  const rng = random(seed);
  const plan = choosePlan(seed);
  const term = makeVariedPaper(seed, plan).map((q, i) => ({...q, id: 'term-' + plan[i]}));
  const section = (own, generated, count) => {
    const borrowed = Math.round(count * .4);
    return shuffled([...shuffled(own, rng).slice(0, count - borrowed), ...shuffled(generated, rng).slice(0, borrowed)], rng);
  };
  return [
    ...section(logicBank, term.filter(isLogic), examLogicCount),
    ...section(discreteBank, term.filter(q => !isLogic(q)), examQuestionCount - examLogicCount),
  ].map(({choices, ...q}) => ({...q, options: shuffled(q.options, rng)}));
}
