import {relationCode, graphCode, bridges} from './python-maths.js';

export const relationProperties = `print("reflexive:", all((x, x) in R for x in X))
print("symmetric:", all((y, x) in R for x, y in R))
print("antisymmetric:", all(x == y or (y, x) not in R for x, y in R))
print("transitive:", all((x, z) in R for x, y in R for u, z in R if y == u))`;

const degreeList = 'print({v: sum(v in edge for edge in edges) for v in "ABCDEF"})';
const powerset = `from itertools import combinations

def powerset(s):
    return {frozenset(t) for n in range(len(s) + 1) for t in combinations(s, n)}
`;
export const proofNote = 'This code tests examples. For a claim about every input, give a general argument on paper. One counterexample is enough to disprove a claim.';

export function paperPython(id, variation=false) {
  switch (id) {
    case 'sets-venn': return `total, french, spanish, both = ${variation?'36, 22, 17, 9':'34, 19, 16, 7'}
french_only = french - both
spanish_only = spanish - both
neither = total - (french_only + spanish_only + both)
print("French only, Spanish only, both, neither:", french_only, spanish_only, both, neither)
print("Exactly one:", french_only + spanish_only)`;
    case 'sets-proof': return `from itertools import product

# For an arbitrary element x, a, b and c describe its membership in A, B and C.
for a, b, c in product((False, True), repeat=3):
    left = ${variation?'(a and b) and not c':'a and not (b or c)'}
    right = ${variation?'(a and not c) and (b and not c)':'(a and not b) and (a and not c)'}
    print(a, b, c, "equal:", left == right)`;
    case 'sets-subsets': return `empty = frozenset()
four = frozenset({4})
S = ${variation?'{empty, 4, frozenset({9})}':'{empty, four, 9}'}
print("{4} is a member:", four in S)
print("{4} is a subset:", four <= S)
print("{empty, 9} is a subset:", {empty, 9} <= S)
print("Size of power set:", 2 ** len(S))`;
    case 'sets-counter': return powerset+`
A, B = {2}, {5}
left = powerset(A ${variation?'&':'|'} B)
right = powerset(A) ${variation?'&':'|'} powerset(B)
print("On left only:", left - right)
print("On right only:", right - left)`;
    case 'relations-properties': return relationCode(['11','22','33','44','12','23','32',...(variation?['13']:[])],'X = range(1, 5)\n'+relationProperties);
    case 'relations-classes': return `X = range(8)
m = ${variation?4:3}
classes = [{x for x in X if x % m == r} for r in range(m)]
print(classes)
R = {(x, y) for x in X for y in X if x % m == y % m}
print("Pairs:", len(R))
${relationProperties}`;
    case 'relations-hasse': return `D = ${variation?'{1, 2, 3, 4, 6, 8, 12, 24}':'{1, 2, 3, 4, 6, 12}'}
covers = [(a, b) for a in D for b in D if a != b and b % a == 0
          and not any(c != a and c != b and c % a == 0 and b % c == 0 for c in D)]
print("Draw upward edges:", sorted(covers))
print("Incomparable:", [(a, b) for a in D for b in D if a < b and b % a])
upper = {x for x in D if x % ${variation?6:3} == 0 and x % ${variation?8:4} == 0}
print("Least upper bound:", [x for x in upper if all(y % x == 0 for y in upper)])`;
    case 'relations-composition': return `R = {("a", 1), ("a", 3), ("b", 2), ("c", 1)}
S = ${variation?'{(1, "p"), (2, "p"), (2, "q"), (3, "p")}':'{(1, "p"), (1, "q"), (2, "q"), (3, "p")}'}
routes = [(a, b, c) for a, b in R for middle, c in S if b == middle]
print("Routes:", sorted(routes))
print("Composition:", {(a, c) for a, b, c in routes})`;
    case 'functions-classification': return `def f(n):
    return ${variation?'3 * n - 1':'2 * n + 1'}

inputs = range(-5, 6)
print([(n, f(n)) for n in inputs])
print("Distinct outputs in sample:", len({f(n) for n in inputs}) == len(inputs))
print("Output remainders:", {f(n) % ${variation?3:2} for n in inputs})
# Can 0 have an integer preimage? Solve f(n) = 0 on paper.`;
    case 'functions-inverse': return `from fractions import Fraction

def f(x):
    return ${variation?'2 - 4 * x':'3 * x - 5'}

def inverse(y):
    return ${variation?'(2 - y) / 4':'(y + 5) / 3'}

for x in [Fraction(-2), Fraction(0), Fraction(3, 2)]:
    print(x, f(inverse(x)) == x, inverse(f(x)) == x)`;
    case 'functions-composition': return `def f(x):
    return x ** 2

def g(x):
    return x ${variation?'+ 2':'- 3'}

x = ${variation?3:4}
print("g after f:", g(f(x)), "f after g:", f(g(x)))
for n in ${variation?'[-3, -1]':'[2, 4]'}:
    print(n, f(g(n)))`;
    case 'functions-proof': return variation ? `f = {"a": 1, "b": 2}
g = {1: "p", 2: "q", 3: "r"}
composite = {a: g[b] for a, b in f.items()}
print(composite)
print("Injective on this domain:", len(set(composite.values())) == len(composite))`
      : `f = {"a": 1, "b": 2, "c": 2}
g = {1: "p", 2: "q"}
C = {"p", "q"}
for target in sorted(C):
    print(target, "has preimages", [a for a in f if g[f[a]] == target])`;
    case 'graphs-bridges': return graphCode(['AB','AC','BC','CD','DE','DF','EF',...(variation?['BE']:[])],degreeList+'\n'+bridges+'\nprint("Bridges:", bridges)',true);
    case 'graphs-tree': return `vertices = 14
print("Original edges:", vertices - 1)
print("Degree sum:", 2 * (vertices - 1))
sizes = ${variation?'[3, 4, 7]':'[5, 9]'}
counts = [n - 1 for n in sizes]
print("Component edges:", counts, "total:", sum(counts))`;
    case 'graphs-directed': return graphCode(['AB','BC','CA','CD',variation?'DE':'ED'],`v = "${variation?'D':'C'}"
print("In-degree:", sum(b == v for a, b in edges))
print("Out-degree:", sum(a == v for a, b in edges))
print("Reachable from B:", reachable("B", edges, directed=True))`+(variation?'':'\n# Removing CA should leave no directed cycle.\nedges.remove("CA")\nprint("Cycle remains:", any(a in reachable(b, edges, directed=True) for a, b in edges))'), true);
    case 'graphs-degree': return (variation?'':'degrees = [4, 3, 3, 2, 2, 1]\nprint("Original degree sum:", sum(degrees), "even:", sum(degrees) % 2 == 0)\n')+
      graphCode(variation?['AB','BC','CD','DE','EF','FA','AD']:['AB','AC','AD','AE','BF','CF','BC','DE'],degreeList+'\nprint("Edges:", len(edges))');
    case 'relations-partition': return `blocks = ${variation?'[{1, 5, 8}, {2, 3, 4}, {6, 7}]':'[{1, 5, 8}, {2, 3}, {4}, {6, 7}]'}
X = range(1, 9)
R = {(x, y) for b in blocks for x in b for y in b}
print("Class of ${variation?2:5}:", {y for x, y in R if x == ${variation?2:5}})
print("Pairs:", len(R))
${relationProperties}`;
    case 'relations-order': return `D = [1, 2, 3, 5, 6, 10, 15, 30]
a = ${variation?10:6}
print("Incomparable with", a, [d for d in D if d % a and a % d])`;
    case 'graphs-euler': return graphCode(['AB','BC','CD',...(variation?[]:['AD']),'AC','CE','DE'],`print({v: sum(v in e for e in edges) for v in "ABCDE"})
walk = "${variation?'ABCDECA':'ABCADCED'}"
steps = ["".join(sorted(walk[i:i + 2])) for i in range(len(walk) - 1)]
print("Uses every edge once:", sorted(steps) == sorted(edges))`);
    case 'graphs-strong': return graphCode(['AB','BC',...(variation?[]:['CA']),'CD','DE','EF','FD'],`print({frozenset(w for w in "ABCDEF" if w in reachable(v, edges, True) and v in reachable(w, edges, True)) for v in "ABCDEF"})`,true);
    case 'laws-simplify': return `from itertools import product

# a and b say whether an element is in A and in B.
for a, b in product((False, True), repeat=2):
    left = ${variation?'a and (not a or b)':'(a or b) and (a or not b)'}
    right = ${variation?'a and b':'a'}
    print(a, b, "equal:", left == right)`;
    case 'laws-refute': return variation?`from itertools import product

for a, b, c in product((False, True), repeat=3):
    print(a, b, c, "equal:", (a or (b and not c)) == ((a or b) and not (c and not a)))`:`A, B, C = {1}, set(), {1}
print(A - (B - C), (A - B) - C, (A - B) | (A & C))`;
    case 'venn-three': return `total, a, b, c, ab, ac, bc, abc = ${variation?'80, 40, 35, 32, 15, 12, 10, 8':'80, 40, 35, 30, 15, 12, 10, 6'}
pairs = [ab - abc, ac - abc, bc - abc]
ones = [a - ab - ac + abc, b - ab - bc + abc, c - ac - bc + abc]
print("Pair regions:", pairs, "single regions:", ones)
print("Exactly one:", sum(ones), "none:", total - sum(ones) - sum(pairs) - abc)`;
    case 'venn-shade': return `# Each number is one region of the diagram.
A, B, C = {4, 5, 6, 7}, {2, 3, 6, 7}, {1, 3, 5, 7}
print(${variation?'B - (A & C)':'(A | C) - B, (A | C) - B == (A - B) | (C - B)'})`;
    case 'infinite-hotel': return variation?`print({n: n + 3 for n in range(1, 11)})`:`guests = {2 * n for n in range(1, 51)}
passengers = {2 * n - 1 for n in range(1, 51)}
print("Shared rooms:", guests & passengers)
print("Rooms 1 to 100 all used:", guests | passengers == set(range(1, 101)))`;
    case 'infinite-integers': return variation?`print([n ** 2 for n in range(1, 11)])`:`order = [0]
for k in range(1, 6):
    order += [k, -k]
print(order)
print(all(order.index(k) + 1 == 2 * k and order.index(-k) + 1 == 2 * k + 1 for k in range(1, 6)))`;
    case 'infinite-diagonal': return variation?`from fractions import Fraction

seen = []
for total in range(2, 7):
    for p in range(1, total):
        if Fraction(p, total - p) not in seen:
            seen.append(Fraction(p, total - p))
print([str(x) for x in seen])`:`rows = ["1415", "5000", "2357", "7185"]
d = "".join("4" if row[i] == "5" else "5" for i, row in enumerate(rows))
print("0." + d, [d[i] != row[i] for i, row in enumerate(rows)])`;
    case 'truth-entailment': return `from itertools import product

for P, Q, R in product((True, False), repeat=3):
    F = (not P or Q) and (not Q or R)
    G = not P or R
    print(P, Q, R, F, G${variation?', "shows G does not give F" if G and not F else ""':''})`;
    default: throw Error('Unknown paper question '+id);
  }
}
