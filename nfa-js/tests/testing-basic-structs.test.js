const { Tokenizer } = require('../nfa-js-tokenizer');
const {
    Symbol,
    Concat,
    Union,
    Star,
    Question,
    Dot,
    Plus,
    Escape,
    Group
} = require('../nfa-js-nodes');
const {
    Parser
} = require('../nfa-js-parser');
// მიზნები
// - ყველაფერი წესრიგში წრფივად
// - რეფაქტორის დროს გამოსადექი, მაგ თუ ტოკენებს გადავაკეთებთ 
// - მაგ: თუ ერორებზე რამე სპეციფიურ ჩავაშენებთ

// How it should be tested
// - სტრუქტურები როგორ მაქვს?
// - მაგ ნოუდების ექსექის გავლენბა
// - უკეთესი დასადებაგებელ როგორ იქნებოდა? nfa -> dfa  -> transition checkin

// #1 
// - ტოკენების ბეისიქები და მაგის ერორები
// - ტოკენების მერე პარსინგის ბეისიქ და მაგის ერორები (მაგ მულტი ქაროტ)
// - 

// Global Objects
const tokenizer = new Tokenizer();
const parser = new Parser();

// Basic output testing
describe('Output testing each global objects', () => {
    it('Tokenizer: produces output on 1', () => {
        const output = tokenizer.tokenize('a');
        expect(typeof output).toBe('object');
    }),

    it('Tokenizer: produces output on > 1', () => {
        const output = tokenizer.tokenize('ab');
        expect(typeof output).toBe('object');
    }),

    it('Parser: produces output on 1', () => {
        const tokens = tokenizer.tokenize('a');
        const output = parser.parse(tokens);
        expect(typeof output).toBe('object');
    }),

    it('Parser: produces output on > 1', () => {
        const tokens = tokenizer.tokenize('ab');
        const output = parser.parse(tokens);
        expect(typeof output).toBe('object');
    })
});

// Basic tokenizer testing
describe('Tokenizer: produces correct results on basic patterns', () => {
    it('Basic symbol', () => {
        const tokens = tokenizer.tokenize('a');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'] ]);
    }),

    it('Basic symbol concatination', () => {
        const tokens = tokenizer.tokenize('ab');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['SYMBOL', 'b'] ]);
    }),

    it('Carrot', () => {
        const tokens = tokenizer.tokenize('^ab');
        expect(tokens).toStrictEqual([ ['CARROT', '^'], ['SYMBOL', 'a'], ['SYMBOL', 'b'] ]);
    }),

    it('End', () => {
        const tokens = tokenizer.tokenize('ab$');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['SYMBOL', 'b'], ['END', '$'] ]);
    }),

    it('Star', () => {
        const tokens = tokenizer.tokenize('ab*');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['SYMBOL', 'b'], ['STAR', '*'] ]);
    }),

    it('Question', () => {
        const tokens = tokenizer.tokenize('ab?');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['SYMBOL', 'b'], ['QUESTION', '?'] ]);
    }),

    it('Plus', () => {
        const tokens = tokenizer.tokenize('ab+');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['SYMBOL', 'b'], ['PLUS', '+'] ]);
    }),

    it('Escape', () => {
        const tokens = tokenizer.tokenize('ab\\*');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['SYMBOL', 'b'], ['ESCAPE', '\\'], ['STAR', '*'] ]);
    }),

    it('Dot', () => {
        const tokens = tokenizer.tokenize('a.b');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['DOT', '.'], ['SYMBOL', 'b'],]);
    }),

    it('Union', () => {
        const tokens = tokenizer.tokenize('ab|c');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['SYMBOL', 'b'], ['UNION', '|'], ['SYMBOL', 'c'] ]);
    }),

    it('Parenthisis', () => {
        const tokens = tokenizer.tokenize('ab(cd)');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['SYMBOL', 'b'], ['LPAREN', '('], ['SYMBOL', 'c'], ['SYMBOL', 'd'], ['RPAREN', ')'] ]);
    }),

    it('Unicode', () => {
        const tokens = tokenizer.tokenize('ab∑');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['SYMBOL', 'b'], ['SYMBOL', '∑'] ]);
    });

    it('Non-printable like !', () => {
        const tokens = tokenizer.tokenize('ab!');
        expect(tokens).toStrictEqual([ ['SYMBOL', 'a'], ['SYMBOL', 'b'], ['SYMBOL', '!'] ]);
    })
});

// Basic Parser testing
describe('Tokenizer: produces correct results on basic tokens', () => {
    it('Basic symbol', () => {
        const tokens = tokenizer.tokenize('a');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Symbol',
        });
    }),

    it('Basic symbol concatination', () => {
        const tokens = tokenizer.tokenize('ab');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            left: {
                type: 'Symbol',
            },
            right: {
                type: 'Symbol'
            }
        });
    }),

    it('Carrot', () => {
        const tokens = tokenizer.tokenize('^ab');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            right: { type: 'Symbol' },
            left: {
                type: 'Concat',
                left: undefined,
                right: { type: 'Symbol' }
            }
        });
    }),

    it('End', () => {
        const tokens = tokenizer.tokenize('ab$');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            right: undefined,
            left: {
                type: 'Concat',
                right: { type: 'Symbol' },
                left: { type: 'Symbol' }
            }
        });
    }),

    it('Star', () => {
        const tokens = tokenizer.tokenize('ab*');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            left: {
                type: 'Symbol'
            },
            right: {
                type: 'Star',
                node: {
                    type: 'Symbol',
                }
            }
        });
    }),

    it('Question', () => {
        const tokens = tokenizer.tokenize('ab?');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            left: {
                type: 'Symbol'
            },
            right: {
                type: 'Question',
                node: {
                    type: 'Symbol',
                }
            }
        });
    }),

    it('Plus', () => {
        const tokens = tokenizer.tokenize('ab+');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            left: {
                type: 'Symbol'
            },
            right: {
                type: 'Plus',
                node: {
                    type: 'Symbol',
                }
            }
        });
    }),

    it('Escape', () => {
        const tokens = tokenizer.tokenize('ab\\*');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            right: {
                type: 'Symbol'
            },
            left: {
                type: 'Concat',
                left: {
                    type: 'Symbol',
                },
                right: {
                    type: 'Symbol',
                },
            }
        });
    }),

    it('Dot', () => {
        const tokens = tokenizer.tokenize('a.b');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            right: {
                type: 'Symbol'
            },
            left: {
                type: 'Concat',
                left: {
                    type: 'Symbol',
                },
                right: {
                    type: 'Dot',
                },
            }
        });
    }),

    it('Union', () => {
        const tokens = tokenizer.tokenize('ab|c');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Union',
            right: {
                type: 'Symbol'
            },
            left: {
                type: 'Concat',
                left: {
                    type: 'Symbol',
                },
                right: {
                    type: 'Symbol',
                },
            }
        });   
    }),

    it('Parenthisis', () => {
        const tokens = tokenizer.tokenize('ab(cd)');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            right: {
                type: 'Group',
                node: {
                    type: 'Concat',
                    left: { type: 'Symbol' },
                    right: { type: 'Symbol' }
                }
            },
            left: {
                type: 'Concat',
                left: {
                    type: 'Symbol',
                },
                right: {
                    type: 'Symbol',
                },
            }
        });   
    }),

    it('Unicode', () => {
        const tokens = tokenizer.tokenize('ab∑');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            right: {
                type: 'Symbol',
            },
            left: {
                type: 'Concat',
                left: {
                    type: 'Symbol',
                },
                right: {
                    type: 'Symbol',
                },
            }
        }); 
    });

    it('Non-printable like !', () => {
        const tokens = tokenizer.tokenize('ab!');
        const ast = parser.parse(tokens);
        expect(ast.nfa.toSkeletonObj()).toStrictEqual({
            type: 'Concat',
            right: {
                type: 'Symbol',
            },
            left: {
                type: 'Concat',
                left: {
                    type: 'Symbol',
                },
                right: {
                    type: 'Symbol',
                },
            }
        });
    })
});

// Basic error testing
describe('Error testing basicsfor Parsing & Tokenizing', () => {
    it('Parser: Carrot in wrong position', () => {
        const tokens = tokenizer.tokenize('a^b');
        expect(() => parser.parse(tokens)).toThrow('Unknown token CARROT,^');
    });

    it('Parser: End in wrong position', () => {
        const tokens = tokenizer.tokenize('$ab');
        expect(() => parser.parse(tokens)).toThrow('Unknown token END,$');
    }),

    it('Tokenizer: non-printable character', () => {
        expect(() => tokenizer.tokenize('\x00')).toThrow('JS-REGEX: Unexpected symbol in regex, during tokeniziation \x00')
    }),

    it('Tokenizer: surrogate character', () => {
        expect(() => tokenizer.tokenize('\uD800')).toThrow('JS-REGEX: Unexpected symbol in regex, during tokeniziation \uD800')
    }),

    it('Tokenizer: non-char code points', () => {
        expect(() => tokenizer.tokenize('\uFDD0')).toThrow('JS-REGEX: Unexpected symbol in regex, during tokeniziation \uFDD0')
    })
});

// Basic nextStates testing each NfaNode
describe('NextStates testing for each node', () => {
    it('Symbol: produces correct nextStates for given single state', () => {
        const symbol = new Symbol('a');
        const inputs = [ 'a' ];
        const states = [ '1' ];
        const res = symbol.execute(inputs, states);
        expect(res).toStrictEqual({
            type: 'Symbol',
            nextStates: [ [ 1 ] ],
            remainingInputs: [ "" ],
            accepted: true,
        });
    }),

    it('Symbol: produces correct nextStates for given multi state', () => {
        const symbol = new Symbol('a');
        const inputs = [ '', 'b', 'ac', ];
        const states = [ '1', '1', '1' ];
        const res = symbol.execute(inputs, states);
        expect(res).toStrictEqual({
            type: 'Symbol',
            nextStates: [ [1] ],
            remainingInputs: [ 'c' ],
            accepted: true,
        });
    }),

    it('Concat: produces correct nextStates for given multi input', () => {
        const concat = new Concat(new Symbol('y'), new Symbol('u'));
        const inputs = [ 'bayyuz', 'ayyuz', 'yyuz', 'yuz' ];
        const states = [ '1', '1', '1', '1' ];
        const res = concat.execute(inputs, states);
        expect(res).toStrictEqual({
            type: 'Concat',
            nextStates: [ [1] ],
            remainingInputs: [ 'z' ],
            accepted: true,
        });
    }),

    it('Concat: produces correct nextStates for given multi input failure', () => {
        const concat = new Concat(new Symbol('y'), new Symbol('u'));
        const inputs = [ 'bayyuz', 'ayyuz', 'yyz', 'yz' ];
        const states = [ '1', '1', '1', '1' ];
        const res = concat.execute(inputs, states);
        expect(res).toStrictEqual({
            type: 'Concat',
            nextStates: [],
            remainingInputs: [],
            accepted: false,
        });
    }),

    it('Union: produces correct nextStates for given multi input', () => {
        const union = new Union(new Symbol('a'), new Symbol('b'));
        const inputs = [ '', 'souab', 'ouab', 'uab', 'uab', 'ab', 'b' ];
        const states = [ '1', '1', '1', '1', '1', '1', '1' ];
        const res = union.execute(inputs, states);
        expect(res).toStrictEqual({
            type: 'Union',
            nextStates: [ [1], [1] ],
            remainingInputs: [ 'b', '' ],
            accepted: true,
        });
    }),

    it('Union: produces correct nextStates for given multi input failure', () => {
        const union = new Union(new Symbol('a'), new Symbol('b'));
        const inputs = [ '', 'souxy', 'ouxy', 'uxy', 'uxy', 'xy', 'y' ];
        const states = [ '1', '1', '1', '1', '1', '1', '1' ];
        const res = union.execute(inputs, states);
        expect(res).toStrictEqual({
            type: 'Union',
            nextStates: [],
            remainingInputs: [],
            accepted: false,
        });
    }),

    it('Star: produces correct nextStates for given multi input', () => {
        const star = new Star(new Union(new Symbol('x'), new Symbol('o')));
        const inputs = [ 'souxy', 'ouxy', 'uxy', 'uxy', 'xy', 'y', '' ];
        const states = [ '1', '1', '1', '1', '1', '1', '1' ];
        const res = star.execute(inputs, states);
        console.log('STAR', res);
        expect(res).toStrictEqual({
            type: 'Star',
            nextStates: [ [1], [1], [1] ],
            remainingInputs: [ 'uxy', 'y', '' ],
            accepted: true,
        });
    }),

    it('Star: produces correct nextStates for given multi input 0 occur', () => {
        const star = new Star(new Union(new Symbol('z'), new Symbol('j')));
        const inputs = [ 'souxy', 'ouxy', 'uxy', 'uxy', 'xy', 'y', '' ];
        const states = [ '1', '1', '1', '1', '1', '1', '1' ];
        const res = star.execute(inputs, states);
        expect(res).toStrictEqual({
            type: 'Star',
            nextStates: [ [1] ],
            remainingInputs: [ 'souxy' ],
            accepted: true,
        });
    }),

    it('Question: produces correct nextStates for given multi input', () => {
        const question = new Question(new Union(new Symbol('z'), new Symbol('j')));
        const inputs = [ 'souxy', 'ouxy', 'uxy', 'uxy', 'xy', 'y', '' ];
        const states = [ '1', '1', '1', '1', '1', '1', '1' ];
        const res = question.execute(inputs, states);
        expect(res).toStrictEqual({
            type: 'Question',
            nextStates: [ [1], [1], [1], [1], [1], [1], [1] ],
            remainingInputs: [ 'souxy', 'ouxy', 'uxy', 'uxy', 'xy', 'y', '' ],
            accepted: true,
        });
    }),

    // it('Question: produces correct nextStates for given multi input 0 occur', () => {
    //     const star = new Star(new Union(new Symbol('z'), new Symbol('j')));
    //     const inputs = [ 'souxy', 'ouxy', 'uxy', 'uxy', 'xy', 'y', '' ];
    //     const states = [ '1', '1', '1', '1', '1', '1', '1' ];
    //     const res = star.execute(inputs, states);
    //     expect(res).toStrictEqual({
    //         type: 'Star',
    //         nextStates: [ [1] ],
    //         remainingInputs: [ 'souxy' ],
    //         accepted: true,
    //     });
    // }),
    
    it('Plus: produces correct nextStates for given simple input', () => {
        const plus = new Plus(new Union(new Symbol('z'), new Symbol('j')));
        const inputs = [ 'souxy', 'ouxy', 'uxy', 'uxy', 'xy', 'y', '' ];
        const states = [ '1', '1', '1', '1', '1', '1', '1' ];
        const res = plus.execute(inputs, states);
        expect(res).toStrictEqual({
            type: 'Plus',
            nextStates: [ [1] ],
            remainingInputs: [ 'souxy' ],
            accepted: true,
        });
    }),

    it('Dot: produces correct nextStates for given simple input', () => {
        const dot = new Dot();
        const inputs = [ 'souxy', 'ouxy', 'uxy', 'uxy', 'xy', 'y', '' ];
        const states = [ '1', '1', '1', '1', '1', '1', '1' ];
        const res = dot.execute(inputs, states);
        expect(res).toStrictEqual({
            type: 'Dot',
            nextStates: [ [1], [1], [1], [1], [1], [1], [1] ],
            remainingInputs: [ 'souxy', 'ouxy', 'uxy', 'uxy', 'xy', 'y', '' ],
            accepted: true,
        });
    })
});

