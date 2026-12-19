# Regex Engine From Scratch

An experimental regular expression engine implemented in
JavaScript, accompanied by Python explorations of finite
automata and formal language theory.

Developed in 2024 as part of my study of computational
theory, parsing, and pattern matching algorithms.

## Features

- Regular expression tokenization
- Recursive descent parsing
- Composite expression representation
- NFA-inspired pattern execution
- Concatenation and alternation
- Repetition and optional quantifiers
- Grouping and wildcard matching
- Experimental anchor support
- Python DFA and NFA implementations
- Zero external runtime dependencies

## Architecture

| Module | Responsibility |
|---|---|
| `nfa-js-tokenizer.js` | Lexical analysis |
| `nfa-js-parser.js` | Recursive descent parsing |
| `nfa-js-nodes.js` | Expression nodes and execution |
| `index.js` | Public pattern matching API |
| `main.py` | Finite automata experiments |

## Usage

```javascript
const { test } = require('./nfa-js');

test("a(b|c)*", "abcb"); // true
```

## Testing

```bash
node nfa-js/tokenizer-tests.js
node nfa-js/parser-test.js
node nfa-js/test.js
```

## Theoretical Foundations

- Finite state machines
- Deterministic finite automata
- Nondeterministic finite automata
- Kleene's theorem
- Regular languages
- Recursive descent parsing

## Project Status

This is an educational implementation, not a production-ready
regular expression engine.

The core parsing and matching pipeline is implemented.
Complete NFA simulation, DFA conversion, nested quantifier
correctness, escaping, capture groups, and conformance testing
remain areas for improvement.

The parser tests also contain outdated expectations that
require updating.
