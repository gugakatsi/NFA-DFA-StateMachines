const { 
    mergeTransitions, 
    Symbol, 
    Concat, 
    Union, 
    Star, 
    Plus 
} = require('./nfa-js-nodes');

const a = new Symbol('a');
const b = new Symbol('b');
const cab = new Concat(a, b);
console.log('C S(a) and S(b)', cab.toString());

let result = cab.execute('ab', cab.initialState);
console.log(result);  // { nextState: 1, remainingInput: '', accepted: true }

result = cab.execute('ac', cab.initialState);
console.log(result);  // { nextState: 0, remainingInput: 'ac', accepted: false }

const ncab = new Concat(cab, new Symbol('c'));
result = ncab.execute('abc', ncab.initialState);
console.log(result);

const unionDCAB = new Union(cab, new Concat(new Symbol("d"), new Symbol("j")));
result = unionDCAB.execute('abdj', unionDCAB.initialState);
console.log(result);

const cabStar = new Star(cab);
const withStar = new Concat(cabStar, new Concat(new Symbol("d"), new Symbol("j")));
result = withStar.execute("ab", withStar.initialState);
console.log(result);

const unionWithStar = new Union(withStar, ncab);
result = unionWithStar.execute("dj", unionWithStar.initialState);
console.log(result);

const cabPlus = new Plus(cab);
const djConc = new Concat(new Symbol('d'), new Symbol('j'));
const cabPlusAndDj = new Concat(cabPlus, djConc);
result = cabPlusAndDj.execute("ababdj", cabPlusAndDj.initialState);
console.log(result);