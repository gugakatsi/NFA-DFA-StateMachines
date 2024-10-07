const { Parser } = require('./nfa-js-parser');
const { Tokenizer } = require('./nfa-js-tokenizer'); // Assuming you have a tokenizer
const { Symbol, Concat, Union, Star, Question, Plus, Escape, Group, Dot } = require('./nfa-js-nodes'); // Your node classes

const tokenizer = new Tokenizer();
const parser = new Parser();

const regex1 = '(//)+domain\\.com';
const rx1token = tokenizer.tokenize(regex1);
console.log('TOKENS', rx1token);
const ast = parser.parse(rx1token);
console.log('NFA', JSON.stringify(ast));