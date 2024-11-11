const { Parser } = require('./nfa-js-parser');
const { Tokenizer } = require('./nfa-js-tokenizer'); // Assuming you have a tokenizer
const { NFA_NODES_CONFIG, Symbol, Concat, Union, Star, Question, Plus, Escape, Group, Dot } = require('./nfa-js-nodes'); // Your node classes

const { test } = require('./index');

const tokenizer = new Tokenizer();
const parser = new Parser();

const regex1 = '(//)+domain\\.com';
const rx1token = tokenizer.tokenize(regex1);
// console.log('TOKENS', rx1token);
const ast = parser.parse(rx1token);
// console.log('NFA', JSON.stringify(ast));

const p1 = '^#((0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)|(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f))$'; // .*(o|x)+
const s1 = '#000';
const t1 = tokenizer.tokenize(p1);
const a1 = parser.parse(t1);
const nfa1 = a1.nfa;
nfa1.setDebugTree(true);
const res = nfa1.execute([ s1 ], [ nfa1.initialState ]);
console.log('AST ->', JSON.stringify(nfa1.linkedList));

// console.log('a1', a1);
// console.log('a1 res', a1.execute(s1, a1.initialState));

const p2 = '\\.*d';
const s2 = '..dsadsa';
// const t2 = tokenizer.tokenize(p2);
// const a2 = parser.parse(t2);
// // console.log('a2 ast => ', a2);
// console.log('a2 res =>', a2.nfa.execute([ s2 ], [ a2.initialState ]));
// console.log('Tree', JSON.stringify(NFA_NODES_CONFIG['trees']));

const p3 = 'colo(u)?r';
const s3 = 'ab';
const t3 = tokenizer.tokenize(p3);
const a3 = parser.parse(t3);
// console.log('ast3', JSON.stringify(a3));
// const r = a3.nfa.execute(['color'], [a3.nfa.initialState]);

// FIXME: BUG1
// console.log('test (a?)*b', test('(a?)*b', 'ababaaab'));

// FIXME: BUG2
// console.log('test (a*)*b', test('(a*)*b', 'ababaaab'));

// console.log('test (a)*b', test('(a)*b', 'ababaaab'));

const p4 = '^(p|n)?(0|1|2|3|4|5|6|7|8|9)+(d?(0|1|2|3|4|5|6|7|8|9)*)?((e|E)(p|n)?(0|1|2|3|4|5|6|7|8|9)+)?$';
const s4 = '3e+7';
const t4 = tokenizer.tokenize(p4);
const a4 = parser.parse(t4);

// console.log('t4', t4);
// console.log('ast4', JSON.stringify(a4)); (e|E(p|n)?(0|1|2|3|4|5|6|7|8|9)+)?
// console.log('Test number vlaidation', test('^(p|n)?((0|1|2|3|4|5|6|7|8|9)+)?(d?(0|1|2|3|4|5|6|7|8|9)*)?((e|E)(p|n)?(0|1|2|3|4|5|6|7|8|9)+)?$', 'nd9'));
// console.log('tree', JSON.stringify(NFA_NODES_CONFIG['trees']));
// console.log('Log test', test('^(0|1|2|3|4|5|6|7|8|9)+((e|E)(p|n)?(0|1|2|3|4|5|6|7|8|9)+)?$', '12'));

// const realRegex = /^(p|n)?(0|1|2|3|4|5|6|7|8|9)+(d?(0|1|2|3|4|5|6|7|8|9)*)?((e|E)(p|n)?(0|1|2|3|4|5|6|7|8|9)+)?$/
// console.log('RealRegex', realRegex.test('p312d14'));

// const realRegex2 = /(a*)*b/;
// console.log('Bug #1 real regex: ', realRegex2.test('bb'));

// console.log('Bug #1', test('(ba?)*b', 'bb'));

const numberValidTestCases = [
    "2", "0089", "-0.1", "+3.14", "4.", "-.9", "2e10", "-90E3", "3e+7", "+6e-1", "53.5e93", "-123.456e789"
];
const numberInvalidTestCases = [
    "abc", "1a", "1e", "e3", "99e2.5", "--6", "-+3", "95a54e53"
];

const numberPattern = '^(\\+|\\-)?((0|1|2|3|4|5|6|7|8|9)+)?(\\.?(0|1|2|3|4|5|6|7|8|9)*)?((e|E)(\\+|\\-)?(0|1|2|3|4|5|6|7|8|9)+)?$';
const number2Pattern = '^(\\+|\\-)?((0|1|2|3|4|5|6|7|8|9)+(\\.(0|1|2|3|4|5|6|7|8|9)*)?|\\.(0|1|2|3|4|5|6|7|8|9)+)((e|E)(\\+|\\-)?(0|1|2|3|4|5|6|7|8|9)+)?$';
const runNumberTestCases = (cases) => {
    let failed = 0;
    const failedArr = [];
    const notFailedArr = [];
    cases.forEach((str, i) => {
        let match = test(number2Pattern, str);
        failed += match ? 0 : 1;
        if (!match) failedArr.push(str);
        if (match) notFailedArr.push(str);
    })
    console.log('Valid cases Failed', failed, 'from', cases.length, 'failed', failedArr, 'not-failed', notFailedArr);
};

// runNumberTestCases(numberValidTestCases);

// console.log('From FZ test', test('.*(o|x)+', 'souxy'));

// const tokens = tokenizer.tokenize('^.*(x|o)+$');
// const ast9 = parser.parse(tokens);
// ast9.nfa.execute([ 'souxy' ], [ ast9.nfa.initialState ]);
// console.log('Tree', JSON.stringify(NFA_NODES_CONFIG['trees']));
