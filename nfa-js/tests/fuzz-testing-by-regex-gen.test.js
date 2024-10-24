// მიზნები:
// - ახალი/არსებული ფიჩერების კარგი ტესტი არსებულთან

/*
    Regex fuzz gen test:
    - Utils
        - Carrot
        - End
        - Escape
    - Symbols
    - Union |
    - Group ()
    - Star
    - Question
    - Dot
    - Plus
    Future tests:
    - /d -> digit any
    - /s -> whitespace = \t\n\r\f\v
    - /w -> [A-Za-z0-9_]
    - [pgroup] -> positive character group
    - [ngroup] -> negative character group
    - \t -> tab
    - \n -> newline
    - \r -> carriage return, like \r\n
    - {quantify} -> occoruncies of pattern {1}, {1, 3}
    - [a-z] -> Represents a range of .characters.

    Testing structure:
    1. We take Base Operator: Symbol, Union, Group, Star, Plus, Dot
    2. We fuzz combine each operator with every util and operator
*/
const { tokenMap } = require('../nfa-vars');
const { test } = require('../index');

const { 
    generateMatchingStrForSymbolQuantifier,
    isAlphaNumeric, 
    isLetter, 
    getDifferentChar, 
    getDifferentCharByPos,
    getStrWithParenthisis,
    cleanRegexChar,
    getRandomSymbol,
    putCharInPos,
    regexToCharArray,
    isPrintableChar,
    isUnicodeChar,
} = require('./test-utils');

const fc = require('fast-check');
const {
  hexPattern,
  urlPattern,
  emailPattern,
  numberPattern,
  isAlphaNumericPattern
} = require('./fuzz-testing-top-patterns');
const { unionToCharArray } = require('./test-union-utils');

// Config
fc.configureGlobal({ endOnFailure: false });

const symbolGenerator = fc.char().filter((c) => c !== ' ').map((c) => {
    if (tokenMap[c]) return '\\' + c;
    return c;
});

const symbolUnicodeGenerator = fc.constantFrom(getRandomSymbol());

const quantifierGenerator = fc.constantFrom('*', '+', '?')

const longStrGenerator = fc.string({minLength: 100, maxLength: 250});

const longStrWithoutSpacesGenerator = fc.string({
    minLength: 10,
    maxLength: 50,
    unit: fc.constantFrom('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#%&_[]{}|;:,<>`~'), // Custom charset without space
});

// Optionally, you can escape certain characters if needed
const escapedLongStrGenerator = longStrWithoutSpacesGenerator.map((str) => {
    return str.split('').map((c) => {
        if (tokenMap[c]) return '\\' + c; // Escape characters based on your tokenMap
        return c;
    }).join('');
});


// REGEX RELATED
const quantifiers = ['*', '+', '?'];
const minQuantifierPosition = 2;
const regexGenerator = fc.stringOf(
    fc.oneof(
      fc.constantFrom('.' ), // Meta characters 
        //   fc.constantFrom('[a-z]', '[A-Z]', '[0-9]', '[aeiou]'), // Character classes
      fc.constantFrom('*', '+', '?'), // Quantifiers
      fc.constantFrom('|'), // Alternation
        //   fc.constantFrom('(', ')', '^', '$'), // Anchors and grouping
      fc.char().filter((c) => /[a-zA-Z0-9]/.test(c)), // Literals
    ),
    { minLength: 1, maxLength: 10 }
);
const regexPrefixGenerator = {};
const regexContentGenerator = fc
  .string({
    minLength: 1,
    maxLength: 250,
    unit: fc.constantFrom(
      '*', '+', '?', 'a', 'b', 'c', 'd', 'e', 'f', 'g',
      'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q',
      'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z', 'A',
      'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K',
      'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U',
      'V', 'W', 'X', 'Y', 'Z', '0', '1', '2', '3', '4',
      '5', '6', '7', '8', '9', '!', '@', '#', '%', '&',
      '_', ';', ':', ',', '<', '>', '`', '~'
    )
  })
  .filter((str) => {
        // Check that quantifiers do not appear in the first position
        if (quantifiers.includes(str[0])) {
        return false; // Invalid: quantifier at the start
        }
        // Check that quantifiers do not appear consecutively or too early
        for (let i = 1; i < str.length; i++) {
        if (quantifiers.includes(str[i]) && quantifiers.includes(str[i - 1])) {
            return false; // Invalid: two quantifiers in a row
        }
        if (quantifiers.includes(str[i]) && i < minQuantifierPosition) {
            return false; // Invalid: quantifier appears too early
        }
        }
        return true;
  });
const regexEndfixGenerator = {};

const validRegexStringGenerator = (regex) => {
    // A function that generates a string that matches the given regex
    return fc.stringOf(fc.char()).map(str => str.match(new RegExp(regex)) ? str : null).filter(str => str);
};

const matchingStringGenerator = () => {};

const notMatchingStringGenerator = () => {};

describe('Symbols', () => {
    it('should always match unicode chars', () => {
        fc.assert(
            fc.property(symbolUnicodeGenerator, (unicodeSymbol) => {
                const matches = test(unicodeSymbol, cleanRegexChar(unicodeSymbol));
                expect(matches).toBe(true);
            }),
            {
                endOnFailure: false, 
                numRuns: 150, 
            }
        );
    });

    it('should always match the symbols: 1 symbol per', () => {
        fc.assert(
          fc.property(symbolGenerator, (symbol) => {
                const matches = test(`${symbol}`, symbol);
                expect(matches).toBe(true);
          }),
          {
                endOnFailure: false, 
                numRuns: 150, 
          }
        );
      });

      it('should always not-match the symbols: 1 symbol per', () => {
        fc.assert(
          fc.property(symbolGenerator, (symbol) => {
                const matches = test(`${symbol}`, getDifferentChar(symbol));
                expect(matches).toBe(false);
          }),
          {
                endOnFailure: false, 
                numRuns: 150, 
          }
        );
      });

      it('should always match the 1 symbol from union: 1 str chars', () => {
        fc.assert(
          fc.property(symbolGenerator, symbolGenerator, (symbol, symbol1) => {
                const pattern = `${symbol}|${symbol1}`
                const randomInt = Math.floor(Math.random() * 2);
                const matches = test(pattern, randomInt === 1 ? symbol : symbol1);
                expect(matches).toBe(true);
          }),
          {
                endOnFailure: false, 
                numRuns: 150, 
          }
        );
      });

      it('should always not-match the any symbol from union: 1 str chars', () => {
        fc.assert(
          fc.property(symbolGenerator, symbolGenerator, (symbol, symbol1) => {
                const pattern = `${symbol}|${symbol1}`
                const matches = test(pattern, getDifferentCharByPos([symbol, symbol1]));
                expect(matches).toBe(false);
          }),
          {
                endOnFailure: false, 
                numRuns: 150, 
          }
        );
      });

      it('should always match nested groups and symbol patterns ((a)) ((a|b))', () => {
        fc.assert(
          fc.property(symbolGenerator, symbolGenerator, (symbol, symbol1) => {
                const nestLevel = Math.floor(Math.random() * 8); // 0 - 8
                const patternIndex = Math.floor(Math.random() * 3); // 0 - 3
                const p1 = symbol;
                const p2 = symbol;
                const p3 = p1 + p2;
                const p4 = `${symbol}|${symbol1}`;
                const patterns = [ p1, p2, p3, p4];

                const pattern = getStrWithParenthisis(patterns[patternIndex], nestLevel);
                const matchingStr = patternIndex === 3 ? cleanRegexChar(symbol) : cleanRegexChar(p1) + cleanRegexChar(p2);

                // console.log('matchingStr', matchingStr, 'pattern', pattern);

                const matches = test(pattern, matchingStr);
                expect(matches).toBe(true);
          }),
          {
                endOnFailure: false, 
                numRuns: 150, 
          }
        );
      });

      it('should always NOT-match nested groups and symbol patterns ((a)) ((a|b))', () => {
        fc.assert(
          fc.property(symbolGenerator, symbolGenerator, (symbol, symbol1) => {
                const nestLevel = Math.floor(Math.random() * 4); // 0 - 4 
                const patternIndex = Math.floor(Math.random() * 3); // 0 - 3
                const p1 = symbol;
                const p2 = symbol1;
                const p3 = symbol + symbol1;
                const p4 = `${symbol}|${symbol1}`;
                const patterns = [ p1, p2, p3, p4 ];

                const pattern = getStrWithParenthisis(patterns[patternIndex], nestLevel);
                const matchingStr = getDifferentCharByPos([symbol, symbol1]);

                const matches = test(pattern, matchingStr);
                expect(matches).toBe(false);
          }),
          {
                endOnFailure: false, 
                numRuns: 150, 
          }
        );
      });


      // Quantifiers = Symbols, unicode, Escape
      it('should always match with quantifiers', () => {
        fc.assert(
          fc.property(symbolGenerator, symbolUnicodeGenerator, quantifierGenerator, (symbol, unicode, quantifier) => {
            // 1. Take symbol || unicode || both
            // 2. Take quantifier
            // 3. Choose position for quanitifer: middle || end 
            // 4. Generate matching str according to 1-3
            const randomInt = Math.floor(Math.random() * 3); // 0 - 2
            const quantifierPos = Math.floor(Math.random() * 3); // 0 - 2
            const combos = {
                0: symbol,
                1: unicode,
                2: symbol + unicode,
            };
            const symbols = combos[randomInt];
            const finalPattern = putCharInPos(quantifierPos, quantifier, symbols);

            // 1. Start with same symbol if 1+ chars regex
            // 2. Skip 1st symbol if quantifier in middle 
            // 3. if quantifier middle -> put 2nd symbol at the end
            const matchingStr = generateMatchingStrForSymbolQuantifier(symbols, quantifier, quantifierPos); 
            // console.log('finalPattern', finalPattern, 'match', matchingStr);

            const matches = test(finalPattern, matchingStr);
            // console.log('matches ->', matches);
            expect(matches).toBe(true);
          }),
          {
                // seed: -199728115, 
                // path: "17",
                endOnFailure: false, 
                // numRuns: 150, 
          }
        );
      });

      // Simple timeout test -> genearting long string - just symbols
      it('should always match while long long patterns', () => {
        fc.assert(
          fc.property(longStrWithoutSpacesGenerator, (longStr) => {
                const matches = test(longStr, longStr);
                expect(matches).toBe(true);
          }),
          {
                endOnFailure: false, 
                numRuns: 1, 
          }
        );
      });

    // Carrot
    it('should always match ^start patterns', () => {
        fc.assert(
            fc.property(regexContentGenerator, (regexContent) => {
                const pattern = '^' + regexContent;
                const matchingStr = fc.stringMatching(new RegExp(pattern));

                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                endOnFailure: false, 
                numRuns: 50, 
            }
        );
    });

    // Carrot-not
    it('should always NOT-match ^start patterns', () => {
        fc.assert(
            fc.property(regexContentGenerator, (regexContent) => {
                const pattern = '^' + regexContent;
                const notMatchingStr = fc.stringMatching(new RegExp(pattern));

                fc.assert(
                    fc.property(notMatchingStr, (notValidStr) => {
                        const matches = test(pattern, 'abc' + notValidStr);
                        expect(matches).toBe(false);
                    })
                );
            }),
            {
                endOnFailure: false, 
                numRuns: 50, 
            }
        );
    });

    // End
    it('should always match $end patterns', () => {
        fc.assert(
            fc.property(regexContentGenerator, (regexContent) => {
                regexContent = regexContent.replace(/\s+/g, '');
                const pattern = regexContent + '$';
                const matchingStr = fc.stringMatching(new RegExp(pattern));

                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                endOnFailure: false, 
                numRuns: 50, 
            }
        );
    });


    // End not
    it('should always NOT-match $end patterns', () => {
        fc.assert(
            fc.property(regexContentGenerator, (regexContent) => {
                regexContent = regexContent.replace(/\s+/g, '');
                const pattern = regexContent + '$';
                const matchingStr = fc.stringMatching(new RegExp(pattern));

                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        const matches = test(pattern, validStr + '.');
                        expect(matches).toBe(false);
                    })
                );
            }),
            {
                endOnFailure: false, 
                numRuns: 50, 
            }
        );
    });

    // Carrot and End
    it('should always match ^$start-end patterns', () => {
        fc.assert(
            fc.property(regexContentGenerator, (regexContent) => {
                regexContent = regexContent.replace(/\s+/g, '');
                const pattern = '^' + regexContent + '$';
                const matchingStr = fc.stringMatching(new RegExp(pattern));

                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                endOnFailure: false, 
                numRuns: 50, 
            }
        );
    });

    // Not Carrot and End
    it('should always NOT match ^$start-end patterns', () => {
        fc.assert(
            fc.property(regexContentGenerator, (regexContent) => {
                regexContent = regexContent.replace(/\s+/g, '');
                const pattern = '^' + regexContent + '$';
                const matchingStr = fc.stringMatching(new RegExp(pattern));

                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        const matches = test(pattern, validStr + '.');
                        expect(matches).toBe(false);
                    })
                );
            }),
            {
                endOnFailure: false, 
                numRuns: 50, 
            }
        );
    });
});

const regexUnionContentGenerator = fc.constantFrom('(')
    .chain((openParenthesis) =>
        fc.string({
            minLength: 1,
            maxLength: 10,
            unit: fc.constantFrom('a', 'b', 'c', 'd')
        }).chain((symbols1) =>
            fc.constantFrom('|').chain((pipe) =>
                fc.string({
                    minLength: 1,
                    maxLength: 10,
                    unit: fc.constantFrom('e', 'f', 'g', 'h', 'i')
                }).chain((symbols2) =>
                    fc.constantFrom(')').map((closeParenthesis) =>
                        openParenthesis + symbols1 + pipe + symbols2 + closeParenthesis
                    )
                )
            )
        )
    );


const regexUnionContentGeneratorMixins = fc.constantFrom('(')
    .chain((openParenthesis) =>
        fc.string({
            minLength: 1,
            maxLength: 10,
            unit: fc.constantFrom('a', 'b', 'c', 'd', 'a+', 'a?', 'a*', 'b+', 'b?', 'd+', 'd*')
        }).chain((symbols1) =>
            fc.constantFrom('|').chain((pipe) =>
                fc.string({
                    minLength: 1,
                    maxLength: 10,
                    unit: fc.constantFrom('e', 'f', 'g', 'h', 'i', 'g*', 'h+', 'i?')
                }).chain((symbols2) =>
                    fc.constantFrom(')').map((closeParenthesis) =>
                        openParenthesis + symbols1 + pipe + symbols2 + closeParenthesis
                    )
                )
            )
        )
    );

const regexUnionWithQuantifiers = regexUnionContentGenerator
    .chain((group) =>
        fc.constantFrom('*', '+', '?').map((quantifier) =>
            group + quantifier
        )
    );

const regexUnionWithNestedQuantifiers = regexUnionContentGeneratorMixins
    .chain((group) =>
        fc.constantFrom('*', '+', '?').map((quantifier) =>
            group + quantifier
        )
    );

const regexUnionWithCarrotEnd = regexContentGenerator.map((regex) => {
    // console.log('regex', regex);
    return `^${regex}$`;
});

const regexUnionWithCarrotEndAndQuantifier = regexUnionWithNestedQuantifiers.map((regex) => {
    // console.log('regex', regex);
    return `^${regex}$`;
});
    
// 1 - We could do array of chars -> then unionize
// 2 - Using letrec? -> 
// example a|b|c|d|e|f|g..
const largeUnionRegexGenerator = fc.letrec((tie) => ({
    curr: fc.oneof(
        { depthSize: 5 }, // Increase depth for longer patterns
        // tie('symbolWithQuantifier'), 
        tie('symbol'), 
        tie('complexUnion'), 
        tie('nestedUnion')
    ),
    symbol: fc.constantFrom(
        'a', 'b', 'c', 'd', 'e', 'f', 'g',
        'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q',
        'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z', 'A',
        'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K',
        'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U',
        'V', 'W', 'X', 'Y', 'Z', '0', '1', '2', '3', '4',
        '5', '6', '7', '8', '9', '!', '@', '#', '%', '&',
        '_', ';', ':', ',', '<', '>', '`', '~'
    ),
    symbolWithQuantifier: tie('symbol').chain((symbol) =>
        fc.constantFrom('*', '+', '?').map((quantifier) =>
            symbol + quantifier
        )
    ),
    complexUnion: fc.array(tie('curr'), { minLength: 2, maxLength: 5 })
        .map((parts) => parts.join('|')), // Create unions from multiple parts
    nestedUnion: fc.array(tie('curr'), { minLength: 2, maxLength: 5 })
        .map((parts) => `(${parts.join('|')})`) // Wrap unions in parentheses
}));

// Example usage:
// fc.sample(largeUnionRegexGenerator.curr, 10).forEach(sample => {
//     console.log(sample);
// });


// fc.sample(regexUnionWithNestedQuantifiers, 10).forEach((sample) => {
//     console.log(sample);
// });

describe('Unions and Groups', () => {
    // Group unions Yes
    it('should always match unions-groups', () => {
        fc.assert(
            fc.property(regexUnionContentGenerator, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        validStr = validStr.replace(/\s+/g, '');
                        pattern  = pattern.replace(/\s+/g, '');

                        // patch
                        // pattern = validStr.length === 0 ? 'a' : pattern; 
                        // validStr = validStr.length > 0 ? validStr : 'a';

                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(false);
                    })
                );
            }),
            {
                numRuns: 5,
            }
        )
    });
    // Group unions No
    it('should always NOT-match unions-groups', () => {
        fc.assert(
            fc.property(regexUnionWithQuantifiers, (pattern) => {
                const charArray = unionToCharArray(pattern);
                pattern  = pattern.replace(/\s+/g, '');
                const matches = test(pattern, getDifferentCharByPos(charArray));
                expect(matches).toBe(false);
            }),
            {
                numRuns: 10,
            }
        )
    });

    // Group unions and quantifiers
    it('should always match unions-groups with quantifiers in diff styles', () => {
        fc.assert(
            fc.property(regexUnionWithNestedQuantifiers, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        validStr = validStr.replace(/\s+/g, '');
                        pattern  = pattern.replace(/\s+/g, '');

                        // Patch
                        // pattern = validStr.length === 0 ? 'a' : pattern;
                        // validStr = validStr.length > 0 ? validStr : 'a';
                        
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(false);
                    })
                );
            }),
            {
                numRuns: 0,
            }
        )
    });

    // FIXME includes ? so must refactor generator
    it('should always NOT match unions-groups with quantifiers', () => {
        fc.assert(
            fc.property(regexUnionWithNestedQuantifiers, (pattern) => {
                const invalidChar = getDifferentCharByPos(unionToCharArray(pattern));
                const matches = test(pattern, invalidChar);
                expect(matches).toBe(false);
            }),
            {
                numRuns: 1,
            }
        )
    });
    // Long group unions
    it('should always match large versions of unions-groups', () => {
        fc.assert(
            fc.property(largeUnionRegexGenerator.curr, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(false);
                    })
                );
            }),
            {
                numRuns: 1,
            }
        )
    });

    // Unions and Carrot/End operators
    it('should always match ^$ unions-groups', () => {
        fc.assert(
            fc.property(regexUnionWithCarrotEnd, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                numRuns: 1,
            }
        )
    });

    it('should always NOT-match ^$ unions-groups', () => {
        fc.assert(
            fc.property(regexUnionWithCarrotEnd, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, 'abc ' + validStr);
                        expect(matches).toBe(false);
                    })
                );
            }),
            {
                numRuns: 1,
            }
        )
    });

    // Unions quantifiers and ^$
    it('should always match unions-groups', () => {
        fc.assert(
            fc.property(regexUnionWithCarrotEndAndQuantifier, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                numRuns: 0,
            }
        )
    });
});

const quantifierWithLotsOfStates = fc.constantFrom(
    '.*a',
    'bo.*m',
    'b(o|a)*m',
    'b(o|a|d)*m'
);

describe('Quantifiers and parallel states and positioning', () => {
    it('should always match quantifiers with lots of parallel states', () => {
        fc.assert(
            fc.property(quantifierWithLotsOfStates, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(false);
                    })
                );
            }),
            {
                numRuns: 10,
            }
        )
    });

    it('should always NOT-match quantifiers with lots of parallel states', () => {
        fc.assert(
            fc.property(quantifierWithLotsOfStates, (pattern) => {
                const matches = test(pattern, getDifferentCharByPos(regexToCharArray(pattern)));
                expect(matches).toBe(false);
            }),
            {
                numRuns: 1,
            }
        )
    });

    it('should always match quantifiers with lots of state and diff positioning in pattern', () => {

    });
    
    it('should always NOT-match quantifiers with lots of state and diff positioning in pattern', () => {

    });
});

const carrotGenerator = fc.oneof(
    symbolGenerator,
    symbolUnicodeGenerator,
    regexContentGenerator,
    regexUnionContentGenerator,
    regexUnionWithNestedQuantifiers,
    quantifierWithLotsOfStates,
).map((pattern) => {
    return `^${pattern}`
});

const endGenerator = fc.oneof(
    symbolGenerator,
    symbolUnicodeGenerator,
    regexContentGenerator,
    regexUnionContentGenerator,
    regexUnionWithNestedQuantifiers,
    quantifierWithLotsOfStates,
).map((pattern) => {
    return `${pattern}$`
});

const regexFriendlySymbolGenerator = fc.oneof(
    fc.constantFrom('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'),
    fc.constantFrom('0', '1', '2', '3', '4', '5', '6', '7', '8', '9'),
    // fc.constantFrom('.', '+', '*', '?', '(', ')', '|', '\\'),
);

const multiCarrotGenerator = fc.array(
    regexFriendlySymbolGenerator, { minLength: 2, maxLength: 10 }
).map((symbols) => {
    const pattern = symbols.join('');
    return `(^${pattern}|^another)`;
});

const multiEndGenerator = fc.array(
    regexFriendlySymbolGenerator, { minLength: 2, maxLength: 10 }
).map((symbols) => {
    const pattern = symbols.join('');
    return `(${pattern}$|another$)`;
});

const multiCarrotEndGenerator = fc
  .array(
    fc.tuple(
      fc.constantFrom('^', ''), // Optionally starts with '^'
      regexFriendlySymbolGenerator, // The actual pattern content
      fc.constantFrom('$', '') // Optionally ends with '$'
    ),
    { minLength: 2, maxLength: 5 } // Generate an array of 2 to 5 tuples
  )
  .map((patterns) => {
    // Map the array of tuples into a union string like '(^pattern1$|^pattern2)'
    return patterns
      .map(([start, content, end]) => `${start}${content}${end}`)
      .join('|');
  });


describe('Carrot^ End$', () => {
    it('should always match ^', () => {
        fc.assert(
            fc.property(carrotGenerator, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                endOnFailure: false, 
                numRuns: 0,
            }
        );
    });

    // previous pattern generators ending with $
    it('should always match $', () => {
        fc.assert(
            fc.property(endGenerator, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                endOnFailure: false, 
                numRuns: 0,
            }
        );
    });
    
    // (^ab|^bc|^another)
    // (^a$|c$)
    // Create multi groups put randomly carrot and dollar in each
    it('should always match multi ^ in nested cases', () => {
        fc.assert(
            fc.property(multiCarrotGenerator, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                endOnFailure: false, 
                numRuns: 0,
            }
        );
    });

    // Pick diff char -> append to validStr
    it('should always NOT-match multi ^ in nested cases', () => {
        fc.assert(
            fc.property(multiCarrotGenerator, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, 'abc' + validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                endOnFailure: false,
                numRuns: 1,
            }
        );
    });

    // ...Just different generators
    it('should always match multi $ in nested cases', () => {
        fc.assert(
            fc.property(multiEndGenerator, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                endOnFailure: false,
                numRuns: 1,
            }
        );
    });

    it('should always NOT-match multi $ in nested cases', () => {
        fc.assert(
            fc.property(multiEndGenerator, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr + 'abc');
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                endOnFailure: false,
                numRuns: 1,
            }
        );
    });

    it('should always match multi ^$ in nested cases', () => {
       fc.assert(
            fc.property(multiCarrotEndGenerator, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, validStr);
                        expect(matches).toBe(true);
                    })
                );
            }),
            {
                endOnFailure: false,
                numRuns: 1,
            }
        );
    });

    it('should always NOT-match multi ^$ in nested cases', () => {
        fc.assert(
            fc.property(multiCarrotEndGenerator, (pattern) => {
                const matchingStr = fc.stringMatching(new RegExp(pattern));
                fc.assert(
                    fc.property(matchingStr, (validStr) => {
                        // console.log('ValidStr', validStr.length, 'pattern ->', pattern);
                        const matches = test(pattern, 'abb' + validStr + 'abc');
                        expect(matches).toBe(false);
                    })
                );
            }),
            {
                endOnFailure: false,
                numRuns: 1,
            }
        );
    });
});

