const { Parser } = require('./nfa-js-parser');
const { Tokenizer } = require('./nfa-js-tokenizer'); // Assuming you have a tokenizer
const { Symbol, Concat, Union, Star, Question, Plus, Escape, Group, Dot } = require('./nfa-js-nodes'); // Your node classes

const tokenizer = new Tokenizer();
const parser = new Parser();

const regex1 = '(//)+domain\\.com';
const rx1token = tokenizer.tokenize(regex1);
// console.log('TOKENS', rx1token);
const ast = parser.parse(rx1token);
// console.log('NFA', JSON.stringify(ast));

const p1 = 'a.*b+';
const s1 = 'a123bb';
const t1 = tokenizer.tokenize(p1);
const a1 = parser.parse(t1);

console.log('a1', a1);
console.log('a1 res', a1.execute(s1, a1.initialState));

const p2 = 'a.*a';
const s2 = 'aadsadsa';
const t2 = tokenizer.tokenize(p2);
const a2 = parser.parse(t2);
console.log('a2 ast => ', a2);
console.log('a2 res =>', a2.execute(s2, a2.initialState));
