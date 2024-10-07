const { Tokenizer } = require('./nfa-js-tokenizer');  // Adjust to your actual file path

const tokenizer = new Tokenizer();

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

// Test cases
assertEqual(tokenizer.tokenize('a'), [['SYMBOL', 'a']], 'Test 1: Single alphanumeric symbol "a"');
assertEqual(tokenizer.tokenize('+'), [['PLUS', '+']], 'Test 2: Single plus "+"');
assertEqual(tokenizer.tokenize('a+'), [['SYMBOL', 'a'], ['PLUS', '+']], 'Test 3: Symbol with plus "a+"');
assertEqual(tokenizer.tokenize('a*'), [['SYMBOL', 'a'], ['STAR', '*']], 'Test 4: Symbol with star "a*"');
assertEqual(tokenizer.tokenize('a?'), [['SYMBOL', 'a'], ['QUESTION', '?']], 'Test 5: Symbol with question "a?"');
assertEqual(tokenizer.tokenize('a.b'), [['SYMBOL', 'a'], ['DOT', '.'], ['SYMBOL', 'b']], 'Test 6: Concatenation with dot "a.b"');
assertEqual(tokenizer.tokenize('a|b'), [['SYMBOL', 'a'], ['UNION', '|'], ['SYMBOL', 'b']], 'Test 7: Union "a|b"');
assertEqual(tokenizer.tokenize('(a|b)'), [['LPAREN', '('], ['SYMBOL', 'a'], ['UNION', '|'], ['SYMBOL', 'b'], ['RPAREN', ')']], 'Test 8: Group and union "(a|b)"');
assertEqual(tokenizer.tokenize('ab'), [['SYMBOL', 'a'], ['SYMBOL', 'b']], 'Test 9: Concatenation of two symbols "ab"');
assertEqual(tokenizer.tokenize('a|b*'), [['SYMBOL', 'a'], ['UNION', '|'], ['SYMBOL', 'b'], ['STAR', '*']], 'Test 10: Union with star "a|b*"');
assertEqual(tokenizer.tokenize('a+b?'), [['SYMBOL', 'a'], ['PLUS', '+'], ['SYMBOL', 'b'], ['QUESTION', '?']], 'Test 11: Plus and question "a+b?"');
assertEqual(tokenizer.tokenize('(a+b)'), [['LPAREN', '('], ['SYMBOL', 'a'], ['PLUS', '+'], ['SYMBOL', 'b'], ['RPAREN', ')']], 'Test 12: Group with plus "(a+b)"');
assertEqual(tokenizer.tokenize('a\\*b'), [['SYMBOL', 'a'], ['ESCAPE', '\\'], ['STAR', '*'], ['SYMBOL', 'b']], 'Test 13: Escaped star "a\\*b"');
assertEqual(tokenizer.tokenize('\\.'), [['ESCAPE', '\\'], ['DOT', '.']], 'Test 14: Escaped dot "\\."');
assertEqual(tokenizer.tokenize('^a$'), [['CARROT', '^'], ['SYMBOL', 'a'], ['END', '$']], 'Test 15: Anchors "^a$"');
assertEqual(tokenizer.tokenize('a|(b+c)'), [['SYMBOL', 'a'], ['UNION', '|'], ['LPAREN', '('], ['SYMBOL', 'b'], ['PLUS', '+'], ['SYMBOL', 'c'], ['RPAREN', ')']], 'Test 16: Complex expression "a|(b+c)"');
assertEqual(tokenizer.tokenize('(abc)'), [['LPAREN', '('], ['SYMBOL', 'a'], ['SYMBOL', 'b'], ['SYMBOL', 'c'], ['RPAREN', ')']], 'Test 17: Group with symbols "(abc)"');
assertEqual(tokenizer.tokenize('a*b'), [['SYMBOL', 'a'], ['STAR', '*'], ['SYMBOL', 'b']], 'Test 18: Concatenation with star "a*b"');
assertEqual(tokenizer.tokenize('a+|b'), [['SYMBOL', 'a'], ['PLUS', '+'], ['UNION', '|'], ['SYMBOL', 'b']], 'Test 19: Plus and union "a+|b"');
assertEqual(tokenizer.tokenize('(a|b?)*'), [['LPAREN', '('], ['SYMBOL', 'a'], ['UNION', '|'], ['SYMBOL', 'b'], ['QUESTION', '?'], ['RPAREN', ')'], ['STAR', '*']], 'Test 20: Nested group with star "(a|b?)*"');

console.log(`PASSED ${passed}, FAILED ${failed}`);
