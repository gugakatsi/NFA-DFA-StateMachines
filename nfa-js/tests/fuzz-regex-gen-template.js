const fc = require('fast-check');

// Engine
const { test } = require('../index');

// Test helpers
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
const { unionToCharArray } = require('./test-union-utils');


/*
                        Refactor:
    - SymbolGenerator / RegexGenerator ერთია და ხელის შემშლელია
    - SymbolGenerator - პატერნ გენერატორიც არის და პირიქით უნდა იყოს ან სახელის ცვლლბ
    - SymbolGenerator, PatternGenerator, LongPatternGenerator, MatchGenerator, NotMatchGenerator, longPatternMatcher ესეთი ვერსიები ჯობია
    - MixinGenerator ქუანტიფაირი რანდომ პოზიციაში დებს ? თუ არც ეგ არის საჭირო
    - 
*/ 
const symbolFuzzTestingTemplate = (generators, meta) => {
    const {
        symbolPatternGenerator,
        symbolPatternNotMatchers: {
            single,
            multi,
            carrot,
            end,
        },
        symbolUnicodePatternGenerator,
        quantifierGenerator,
        longStrWithoutSpacesPatternGenerator,
        regexContentGenerator,
    } = generators;
    const { 
        desc 
    } = meta;

    const quantifiers = quantifierGenerator;
    
    return describe(desc, () => {
        it('should always match unicode chars', () => {
            fc.assert(
                fc.property(symbolUnicodePatternGenerator, (unicodePattern) => {
                    const matchingWord = fc.string.matchingWord(unicodePattern);
                    fc.assert(
                        fc.property(matchingWord, (validWord) => {
                            const matches = test(unicodePattern, validWord);
                            expect(matches).toBe(true);
                        })
                    )
                }),
                {
                    endOnFailure: false, 
                    numRuns: 150, 
                }
            );
        });
    
        it('should always match the symbols: 1 symbol per', () => {
            fc.assert(
              fc.property(symbolPatternGenerator, (symbolPattern) => {
                    const matchingWord = fc.string.matchingWord(symbolPattern);
                    fc.assert(
                        fc.property(matchingWord, (validWord) => {
                            const matches = test(symbolPattern, validWord);
                            expect(matches).toBe(true);
                        })
                    )
              }),
              {
                endOnFailure: false, 
                numRuns: 150, 
              }
            );
          });
    
          it('should always not-match the symbols: 1 symbol per', () => {
            fc.assert(
              fc.property(symbolPatternGenerator, (symbolPattern) => {
                    const invalidWord = single(symbolPattern);
                    const matches = test(symbolPattern, invalidWord);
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
              fc.property(symbolPatternGenerator, symbolPatternGenerator, (symbolPattern, symbolPattern1) => {
                const pattern = `${symbolPattern}|${symbolPattern1}`
                const matchingWord = fc.string.matchingWord(pattern);
                fc.assert(
                    fc.property(matchingWord, (validWord) => {
                        const matches = test(symbolPattern, validWord);
                        expect(matches).toBe(true);
                    })
                )
              }),
              {
                endOnFailure: false, 
                numRuns: 150, 
              }
            );
          });
    
          it('should always not-match the any symbol from union: 1 str chars', () => {
            fc.assert(
              fc.property(symbolPatternGenerator, symbolPatternGenerator, (symbolPattern, symbolPattern1) => {
                const pattern = `${symbolPattern}|${symbolPattern1}`;
                const matches = test(pattern, multi([symbolPattern, symbolPattern1]));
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
                const patterns = [ p1, p2, p3, p4 ];
    
                const pattern = getStrWithParenthisis(patterns[patternIndex], nestLevel);
                const matchingWord = fc.stringMatching(pattern);
                fc.assert(
                    fc.property(matchingWord, (validWord) => {
                        const matches = test(pattern, validWord);
                        expect(matches).toBe(true);
                    })
                )
              }),
              {
                endOnFailure: false, 
                numRuns: 150, 
              }
            );
          });
    
          it('should always NOT-match nested groups and symbol patterns ((a)) ((a|b))', () => {
            fc.assert(
              fc.property(symbolPatternGenerator, symbolPatternGenerator, (symbol, symbol1) => {
                const nestLevel = Math.floor(Math.random() * 4); // 0 - 4 
                const patternIndex = Math.floor(Math.random() * 3); // 0 - 3
                const p1 = symbol;
                const p2 = symbol1;
                const p3 = symbol + symbol1;
                const p4 = `${symbol}|${symbol1}`;
                const patterns = [ p1, p2, p3, p4 ];
    
                const pattern = getStrWithParenthisis(patterns[patternIndex], nestLevel);
                const matchingStr = multi([symbol, symbol1]);
    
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
                const matchingWord = fc.stringMatching(finalPattern);
                fc.assert(
                    fc.property(matchingWord, (validWord) => {
                        const matches = test(finalPattern, validWord);
                        expect(matches).toBe(true);
                    })
                )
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
              fc.property(longStrWithoutSpacesPatternGenerator, (pattern) => {
                    const matchingWord = fc.stringMatching(pattern);
                    fc.assert(
                        fc.property(matchingWord, (validWord) => {
                            const matches = test(pattern, validWord);
                            expect(matches).toBe(true);
                        })
                    )
              }),
              {
                endOnFailure: false, 
                numRuns: 10, 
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
                            const matches = test(pattern, carrot(notValidStr));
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
                            const matches = test(pattern, end(validStr));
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
                            const matches = test(pattern, end(validStr));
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
};

const unionFuzzTestingTemplate = () => {

};

const quanitiferFuzzTestingTemplate = () => {

};

const carrotEndFuzzTestingTemplate = () => {

};

const unionLikeGroupFuzzTestingTemplate = () => {

};

module.exports = {
    symbolFuzzTestingTemplate,
    unionFuzzTestingTemplate,
    quanitiferFuzzTestingTemplate,
    carrotEndFuzzTestingTemplate
}