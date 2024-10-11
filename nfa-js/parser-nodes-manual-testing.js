const { 
    mergeTransitions, 
    Symbol, 
    Concat, 
    Union, 
    Star, 
    Plus ,
    Dot,
    Question,
} = require('./nfa-js-nodes');

const a = new Symbol('a');
const b = new Symbol('b');
const qa = new Question(new Symbol('a'));
const cab = new Concat(a, b);
console.log('C S(a) and S(b)', cab.toString());

let result = false;
// result = cab.execute(['ab'], [ cab.initialState ]);
// console.log(result);  // { nextState: 1, remainingInput: '', accepted: true }

// const maybeAandB = new Concat(qa, new Symbol('b'));
// result = maybeAandB.execute(['b'], [ maybeAandB.initialState ]);
// console.log('maybeA', result);

// result = cab.execute(['ac'], [ cab.initialState ]);
// console.log(result);  // { nextState: 0, remainingInput: 'ac', accepted: false }

// const ncab = new Concat(cab, new Symbol('c'));
// result = ncab.execute(['abc'], [ ncab.initialState ]);
// console.log(result);

// const unionDCAB = new Union(cab, new Concat(new Symbol("d"), new Symbol("j")));
// result = unionDCAB.execute(['d'], [ unionDCAB.initialState ]);
// console.log('abdj', result);

// const cabStar = new Star(cab);
// const withStar = new Concat(cabStar, new Concat(new Symbol("d"), new Symbol("j")));
// result = withStar.execute("ab", withStar.initialState);
// console.log(result);

// const unionWithStar = new Union(withStar, ncab);
// result = unionWithStar.execute("dj", unionWithStar.initialState);
// console.log(result);

const cabPlus = new Plus(cab);
const djConc = new Question(new Concat(new Symbol('d'), new Symbol('j')));
const cabPlusAndDj = new Concat(cabPlus, djConc);
result = cabPlusAndDj.execute(["ababababdj"], [ cabPlusAndDj.initialState ]);
console.log('manyABandDJ', result);

// const dotStar = new Star(new Dot());
// const edgeCase1 = new Concat(new Concat(new Symbol('a'), dotStar), new Symbol('a'));
// result = edgeCase1.execute(['aadsadsa'], [ edgeCase1.initialState ]);
// console.log(result);

// a|b
const aOrB = new Union(new Symbol('a'), new Symbol('b'));
result = aOrB.execute(['d'], [ aOrB.initialState ]);
console.log('AorB', result);