const { Parser } = require('./nfa-js-parser');
const { Tokenizer } = require('./nfa-js-tokenizer'); // Assuming you have a tokenizer
const { Symbol, Concat, Union, Star, Question, Plus, Escape, Group, Dot } = require('./nfa-js-nodes'); // Your node classes

const tokenizer = new Tokenizer();
const parser = new Parser();

let passed = 0;
let failed = 0;

function assertEqual(result, expected, description) {
    if (JSON.stringify(result) === JSON.stringify(expected)) {
        console.log(`${description}: Passed`);
        passed++;
    } else {
        console.log(`${description}: Failed (Expected: ${JSON.stringify(expected)}, Got: ${JSON.stringify(result)})`);
        failed++;
    }
}

// Refactored Test cases with tokenized input
assertEqual(parser.parse(tokenizer.tokenize('a')), new Symbol('a'), 'Test 1: Single symbol "a"');
assertEqual(parser.parse(tokenizer.tokenize('ab')), new Concat(new Symbol('a'), new Symbol('b')), 'Test 2: Concatenation "ab"');
assertEqual(parser.parse(tokenizer.tokenize('a|b')), new Union(new Symbol('a'), new Symbol('b')), 'Test 3: Union "a|b"');
assertEqual(parser.parse(tokenizer.tokenize('a*')), new Star(new Symbol('a')), 'Test 4: Star "a*"');
assertEqual(parser.parse(tokenizer.tokenize('a?')), new Question(new Symbol('a')), 'Test 5: Question "a?"');
assertEqual(parser.parse(tokenizer.tokenize('a+')), new Plus(new Symbol('a')), 'Test 6: Plus "a+"');
assertEqual(parser.parse(tokenizer.tokenize('a|b*')), new Union(new Symbol('a'), new Star(new Symbol('b'))), 'Test 7: Union with Star "a|b*"');
assertEqual(parser.parse(tokenizer.tokenize('ab*')), new Concat(new Symbol('a'), new Star(new Symbol('b'))), 'Test 8: Concatenation with Star "ab*"');
assertEqual(parser.parse(tokenizer.tokenize('a|b?')), new Union(new Symbol('a'), new Question(new Symbol('b'))), 'Test 9: Union with Question "a|b?"');
assertEqual(parser.parse(tokenizer.tokenize('(a|b)*')), new Star(new Group(new Union(new Symbol('a'), new Symbol('b')))), 'Test 10: Group with Star "(a|b)*"');
assertEqual(parser.parse(tokenizer.tokenize('a.b')), new Concat(new Symbol('a'), new Concat(new Dot(), new Symbol('b'))), 'Test 11: Concatenation with Dot "a.b"');
assertEqual(parser.parse(tokenizer.tokenize('a(b|c)')), new Concat(new Symbol('a'), new Group(new Union(new Symbol('b'), new Symbol('c')))), 'Test 12: Concatenation with Group "a(b|c)"');
assertEqual(parser.parse(tokenizer.tokenize('a(bc)')), new Concat(new Symbol('a'), new Group(new Concat(new Symbol('b'), new Symbol('c')))), 'Test 13: Concatenation with Group "a(bc)"');
assertEqual(parser.parse(tokenizer.tokenize('^abc$')), new Concat(new Symbol('^'), new Concat(new Symbol('a'), new Concat(new Symbol('b'), new Concat(new Symbol('c'), new Symbol('$'))))), 'Test 14: Anchors "^abc$"');
assertEqual(parser.parse(tokenizer.tokenize('a|b|c')), new Union(new Symbol('a'), new Union(new Symbol('b'), new Symbol('c'))), 'Test 15: Multiple Unions "a|b|c"');
assertEqual(parser.parse(tokenizer.tokenize('a?(bc)')), new Concat(new Question(new Symbol('a')), new Group(new Concat(new Symbol('b'), new Symbol('c')))), 'Test 16: Question with Group "a?(bc)"');
assertEqual(parser.parse(tokenizer.tokenize('(a+b)')), new Group(new Concat(new Plus(new Symbol('a')), new Symbol('b'))), 'Test 17: Group with Plus "(a+b)"');
assertEqual(parser.parse(tokenizer.tokenize('a\\*b')), new Concat(new Symbol('a'), new Concat(new Escape(new Symbol('*')), new Symbol('b'))), 'Test 18: Escaped Star "a\\*b"');
assertEqual(parser.parse(tokenizer.tokenize('a\\?b')), new Concat(new Symbol('a'), new Concat(new Escape(new Symbol('?')), new Symbol('b'))), 'Test 19: Escaped Question "a\\?b"');
assertEqual(parser.parse(tokenizer.tokenize('a(b(c|d))')), new Concat(new Symbol('a'), new Group(new Concat(new Symbol('b'), new Group(new Union(new Symbol('c'), new Symbol('d')))))), 'Test 20: Nested Groups and Union "a(b(c|d))"');

// Summary of results
console.log(`\nSummary: ${passed} Passed, ${failed} Failed`);
