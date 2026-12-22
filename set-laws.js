import {workExpression} from './set-expression.js';
export {regionWords as regionNames} from './diagrams.js';

// One object for each region of a three-circle Venn diagram: 4 means in A, 2 in B, 1 in C.
// Two expressions are equal for all sets exactly when they pick the same regions.
export const regions=[7,6,5,3,4,2,1,0];
const inside=bit=>new Set([0,1,2,3,4,5,6,7].filter(n=>n&bit));
export const regionSets={A:inside(4),B:inside(2),C:inside(1),U:new Set([0,1,2,3,4,5,6,7])};
export const regionsOf=expression=>[...workExpression(expression,regionSets).value].sort((a,b)=>a-b);
export const setPython=expression=>workExpression(expression,regionSets).python;
export const regionPython='# Each number stands for one region of a three-circle Venn diagram.\nA, B, C, U = {4, 5, 6, 7}, {2, 3, 6, 7}, {1, 3, 5, 7}, set(range(8))\n';
export const sameRegions=(x,y)=>regionsOf(x).join()===regionsOf(y).join();

// Tests an identity for every choice of sets. A single member is enough for a counterexample.
export function compareExpressions(left,right){
  for(const side of [left,right])if(typeof side==='string'&&side.includes('{'))throw Error('Use only A, B, C, U and ∅ here. A law for all sets cannot name particular members.');
  const l=regionsOf(left),r=regionsOf(right);
  const region=regions.find(n=>l.includes(n)!==r.includes(n));
  if(region===undefined)return {equal:true};
  const only=on=>on?'{1}':'∅';
  return {equal:false,region,sets:{A:only(region&4),B:only(region&2),C:only(region&1),U:'{1}'},left:only(l.includes(region)),right:only(r.includes(region))};
}

export const laws=['Idempotent','Commutative','Associative','Identity','Complement','Involution','Distributive','De Morgan','Absorption','Difference'];
export const lawForms=[
  ['Idempotent','A ∪ A','A'],['Idempotent','A ∩ A','A'],
  ['Commutative','A ∪ B','B ∪ A'],['Commutative','A ∩ B','B ∩ A'],
  ['Associative','(A ∪ B) ∪ C','A ∪ (B ∪ C)'],['Associative','(A ∩ B) ∩ C','A ∩ (B ∩ C)'],
  ['Identity','A ∪ ∅','A'],['Identity','A ∩ U','A'],['Identity','A ∪ U','U'],['Identity','A ∩ ∅','∅'],
  ['Complement','A ∪ Aᶜ','U'],['Complement','A ∩ Aᶜ','∅'],['Involution','(Aᶜ)ᶜ','A'],
  ['Distributive','A ∩ (B ∪ C)','(A ∩ B) ∪ (A ∩ C)'],['Distributive','A ∪ (B ∩ C)','(A ∪ B) ∩ (A ∪ C)'],
  ['De Morgan','(A ∪ B)ᶜ','Aᶜ ∩ Bᶜ'],['De Morgan','(A ∩ B)ᶜ','Aᶜ ∪ Bᶜ'],
  ['Absorption','A ∪ (A ∩ B)','A'],['Absorption','A ∩ (A ∪ B)','A'],
  ['Difference','A ∖ B','A ∩ Bᶜ'],
];
export const lawMeaning={
  Idempotent:'It replaces a set combined with itself by that set.',Commutative:'It swaps the two sides of one ∪ or one ∩.',
  Associative:'It moves brackets between two ∪ signs, or between two ∩ signs.',Identity:'It combines a set with ∅ or with U.',
  Complement:'It combines a set with its own complement.',Involution:'It removes two complements in a row.',Distributive:'It multiplies a bracket out over ∪ or ∩, or takes a common set outside.',
  'De Morgan':'It moves a complement through a bracket and swaps ∪ with ∩.',Absorption:'It removes a bracket that adds no new requirement, as in A ∪ (A ∩ B).',
  Difference:'It rewrites X ∖ Y as X ∩ Yᶜ, or the reverse.',
};
// Each line follows from the one above it by a single use of the named law.
export const derivations=[
  {title:'Simplify (A ∩ B) ∪ (A ∩ Bᶜ)',lines:['(A ∩ B) ∪ (A ∩ Bᶜ)',['A ∩ (B ∪ Bᶜ)','Distributive'],['A ∩ U','Complement'],['A','Identity']]},
  {title:'Simplify (Aᶜ ∪ B)ᶜ',lines:['(Aᶜ ∪ B)ᶜ',['(Aᶜ)ᶜ ∩ Bᶜ','De Morgan'],['A ∩ Bᶜ','Involution'],['A ∖ B','Difference']]},
  {title:'Prove (A ∩ B) ∪ (A ∖ B) = A',lines:['(A ∩ B) ∪ (A ∖ B)',['(A ∩ B) ∪ (A ∩ Bᶜ)','Difference'],['A ∩ (B ∪ Bᶜ)','Distributive'],['A ∩ U','Complement'],['A','Identity']]},
  {title:'Prove A ∖ (B ∩ C) = (A ∖ B) ∪ (A ∖ C)',lines:['A ∖ (B ∩ C)',['A ∩ (B ∩ C)ᶜ','Difference'],['A ∩ (Bᶜ ∪ Cᶜ)','De Morgan'],['(A ∩ Bᶜ) ∪ (A ∩ Cᶜ)','Distributive'],['(A ∖ B) ∪ (A ∩ Cᶜ)','Difference'],['(A ∖ B) ∪ (A ∖ C)','Difference']]},
  {title:'Simplify A ∪ (Aᶜ ∩ B)',lines:['A ∪ (Aᶜ ∩ B)',['(A ∪ Aᶜ) ∩ (A ∪ B)','Distributive'],['U ∩ (A ∪ B)','Complement'],['(A ∪ B) ∩ U','Commutative'],['A ∪ B','Identity']]},
  {title:'Simplify (A ∪ B) ∩ (A ∪ Bᶜ)',lines:['(A ∪ B) ∩ (A ∪ Bᶜ)',['A ∪ (B ∩ Bᶜ)','Distributive'],['A ∪ ∅','Complement'],['A','Identity']]},
  {title:'Simplify (A ∩ (A ∪ B)) ∪ (A ∩ Aᶜ)',lines:['(A ∩ (A ∪ B)) ∪ (A ∩ Aᶜ)',['A ∪ (A ∩ Aᶜ)','Absorption'],['A ∪ ∅','Complement'],['A','Identity']]},
  {title:'Simplify A ∩ (A ∩ B)ᶜ',lines:['A ∩ (A ∩ B)ᶜ',['A ∩ (Aᶜ ∪ Bᶜ)','De Morgan'],['(A ∩ Aᶜ) ∪ (A ∩ Bᶜ)','Distributive'],['∅ ∪ (A ∩ Bᶜ)','Complement'],['(A ∩ Bᶜ) ∪ ∅','Commutative'],['A ∩ Bᶜ','Identity'],['A ∖ B','Difference']]},
  {title:'Prove (A ∪ B) ∖ B = A ∖ B',lines:['(A ∪ B) ∖ B',['(A ∪ B) ∩ Bᶜ','Difference'],['Bᶜ ∩ (A ∪ B)','Commutative'],['(Bᶜ ∩ A) ∪ (Bᶜ ∩ B)','Distributive'],['(Bᶜ ∩ A) ∪ (B ∩ Bᶜ)','Commutative'],['(Bᶜ ∩ A) ∪ ∅','Complement'],['Bᶜ ∩ A','Identity'],['A ∩ Bᶜ','Commutative'],['A ∖ B','Difference']]},
  {title:'Simplify A ∩ (B ∪ A)',lines:['A ∩ (B ∪ A)',['A ∩ (A ∪ B)','Commutative'],['A','Absorption']]},
  {title:'Simplify (A ∪ A) ∩ (B ∪ ∅)',lines:['(A ∪ A) ∩ (B ∪ ∅)',['A ∩ (B ∪ ∅)','Idempotent'],['A ∩ B','Identity']]},
  {title:'Simplify (A ∩ B) ∩ Bᶜ',lines:['(A ∩ B) ∩ Bᶜ',['A ∩ (B ∩ Bᶜ)','Associative'],['A ∩ ∅','Complement'],['∅','Identity']]},
];
// A true identity, a tempting false version of it, and the reason for the true one.
export const identities=[
  ['A ∖ (B ∪ C) = (A ∖ B) ∩ (A ∖ C)','A ∖ (B ∪ C) = (A ∖ B) ∪ (A ∖ C)','Being outside B ∪ C means being outside both B and C.'],
  ['A ∖ (B ∩ C) = (A ∖ B) ∪ (A ∖ C)','A ∖ (B ∩ C) = (A ∖ B) ∩ (A ∖ C)','Being outside B ∩ C means missing at least one of B and C.'],
  ['A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)','A ∩ (B ∪ C) = (A ∩ B) ∪ C','This is a distributive law, so A must be combined with both B and C.'],
  ['A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)','A ∪ (B ∩ C) = (A ∪ B) ∩ C','This is a distributive law, so A must be combined with both B and C.'],
  ['(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ','(A ∪ B)ᶜ = Aᶜ ∪ Bᶜ','By De Morgan’s law the complement turns ∪ into ∩.'],
  ['(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ','(A ∩ B)ᶜ = Aᶜ ∩ Bᶜ','By De Morgan’s law the complement turns ∩ into ∪.'],
  ['A ∪ (A ∩ B) = A','A ∪ (A ∩ B) = A ∩ B','By absorption, A ∩ B adds nothing that is not already in A.'],
  ['A ∩ (A ∪ B) = A','A ∩ (A ∪ B) = B','By absorption, every member of A is already in A ∪ B.'],
  ['(A ∪ B) ∖ B = A ∖ B','(A ∪ B) ∖ B = A','Removing B also removes any members that A shares with B.'],
  ['A ∖ B = A ∩ Bᶜ','A ∖ B = Aᶜ ∩ B','A ∖ B keeps the members of A that are outside B.'],
  ['A ∪ (B ∖ A) = A ∪ B','A ∪ (B ∖ A) = B','B ∖ A supplies the members of B that A does not already have.'],
  ['(A ∖ B) ∖ C = A ∖ (B ∪ C)','(A ∖ B) ∖ C = A ∖ (B ∖ C)','Removing B and then C leaves the members of A in neither.'],
];
// Renames the set letters, for example {A:'B',B:'A'}, and leaves words such as “By” alone.
export const rename=(text,names)=>text.replace(/[ABC](?![a-z])/g,x=>names[x]??x);
