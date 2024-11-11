// მიზნები
// - იგივე რაც გენერაციის ტესტი
// - ოღონდ ახალი ფიჩერების
// - ყოველ ახალ სექტორზე ახალი ფაილი, მეტი არამგონია იყვეს

/*
    \d - matches any digit ==> equal (0|1...|9)
    \s - white spaces ===> equal ' ' as symbol
    \t - tab char ===> ? how js handles ? unicode
    \w - any word char  alphanumeric + underscore_ --> (a|b|...9|_)
    [abc] - any char from group ===> equal to (a|b|c)
    [^abc] - not any char from group ===> equal to (...|d|ef|...|not-a-b-c-char)
    {min, max} - quantifier ==> would equal to a{2} = (aa) etc...
    [a-z] - range chars according to unicode ==> (a|b|....|z)
*/

/*
                Test types:
    \d - 1. Symbols testing from fuzz-gen-testing 
    \s - 1. Symbols testing from fuzz-gen
    \t - 1. Symbols testing from fuzz-gen
    \w - 1. Symbols testing from fuzz-gen 
    [abc] - 1. Part of symbols testing 2. Union testing
    [^abc] - 1. Custom union like testing
    {min, max} - 1. Few test from every gen testing 2. Custom quantifier testing like in gen quantifier
    [a-z] - 1. Union-gen testing 2. Custom union-gen like testing
*/

/*

                Fuzz-gen testing templating:
    1. Template existing gen tests -> move generators in params
    2. Manually write custom-gen tests

*/
const fc = require('fast-check');

const { 
    symbolFuzzTestingTemplate,
    unionFuzzTestingTemplate,
    quanitiferFuzzTestingTemplate,
    carrotEndFuzzTestingTemplate
} = require('./fuzz-regex-gen-template');
const { 
    getDifferentChar, 
    getDifferentCharByPos, 
    getCharFromNegativeGroup,
} = require('./test-utils');

// Shared generators 
const standartQuantifiers = [ '*', '+', '?' ];
const extendedQuantifiers = [ '*', '+', '?', '{2}', '{2, 4}' ];
const minQuantifierPosition = 2;

const standartQuantifierGenerator = fc.constantFrom('*', '+', '?');
const extendedQuantifierGenerator = fc.constantFrom('*', '+', '?', '{2}', '{2, 4}');
const regexContentGenerator = fc
  .string({
    minLength: 1,
    maxLength: 250,
    unit: fc.constantFrom(
      '*', '+', '?', 
      'a', 'b', 'c', '\\d', '!', '@',
    )
  })
  .filter((str) => {
        // Check that quantifiers do not appear in the first position
        if (extendedQuantifiers.includes(str[0])) {
        return false; // Invalid: quantifier at the start
        }
        // Check that quantifiers do not appear consecutively or too early
        for (let i = 1; i < str.length; i++) {
        if (extendedQuantifiers.includes(str[i]) && extendedQuantifiers.includes(str[i - 1])) {
            return false; // Invalid: two quantifiers in a row
        }
        if (extendedQuantifiers.includes(str[i]) && i < minQuantifierPosition) {
            return false; // Invalid: quantifier appears too early
        }
        }
        return true;
  });

// \d testing via Symbol-like testing from regex-gen.test.js
const digitGenerator = fc.constantFrom('\\d');
const longDigitGenerator = fc.string({
    min: 1,
    max: 100,
    unit: fc.constantFrom('\\d')
});
const digitRegexContentGenerator = regexContentGenerator;

const digitNotMatcher = {
    single: (pattern, word) => { return 'a'; },
    multi: (pattern, word) => { return 'a'; },
    carrot: (pattern, word) => { return ' ' + word},
    end: (pattern, word) => { return word + ' '}
};

symbolFuzzTestingTemplate(
    {
        symbolPatternGenerator: digitGenerator,
        symbolPatternNotMatchers: digitNotMatcher,
        symbolUnicodePatternGenerator: digitGenerator,
        quantifierGenerator: extendedQuantifierGenerator,
        longStrWithoutSpacesPatternGenerator: longDigitGenerator,
        regexContentGenerator: digitRegexContentGenerator,
    },
    { desc: 'Fuzz Tests \d operator'},
);

// \s Symbol like testing
const spaceCharGenerator = fc.constantFrom('\\s');
const longSpaceCharGenerator = fc.string({
    min: 1,
    max: 100,
    unit: fc.constantFrom('\\s')
});
const spaceNotMatchers = {
    single: (pattern, word) => { return 'a'; },
    multi: (pattern, word) => { return 'a'; },
    carrot: (pattern, word) => { return ' ' + word},
    end: (pattern, word) => { return word + ' '}
};
const spaceRegexContentGenerator = fc
    .string({
        minLength: 1,
        maxLength: 250,
        unit: fc.constantFrom(
            '*', '+', '?', 
            'a', 'b', 'c', '\\s', '!', '@',
        )
    })
    .filter((str) => {
        // Check that quantifiers do not appear in the first position
        if (extendedQuantifiers.includes(str[0])) {
        return false; // Invalid: quantifier at the start
        }
        // Check that quantifiers do not appear consecutively or too early
        for (let i = 1; i < str.length; i++) {
        if (extendedQuantifiers.includes(str[i]) && extendedQuantifiers.includes(str[i - 1])) {
            return false; // Invalid: two quantifiers in a row
        }
        if (extendedQuantifiers.includes(str[i]) && i < minQuantifierPosition) {
            return false; // Invalid: quantifier appears too early
        }
        }
        return true;
    });
// ' ', '\t', '\f', '\n', '\r', '\v'

symbolFuzzTestingTemplate(
    {
        symbolPatternGenerator: spaceCharGenerator,
        symbolPatternNotMatchers: spaceNotMatchers,
        symbolUnicodePatternGenerator: spaceCharGenerator,
        quantifierGenerator: extendedQuantifierGenerator,
        longStrWithoutSpacesPatternGenerator: longSpaceCharGenerator,
        regexContentGenerator: spaceRegexContentGenerator,
    },
    { desc: 'Fuzz Tests \s operator'},
);

// \w Symbol like testing 
const wordCharGenerator = fc.constantFrom(
    'a', 'b', 'c', 'd', 'e', 'f', 'g',
    'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q',
    'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z', 'A',
    'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K',
    'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U',
    'V', 'W', 'X', 'Y', 'Z', '0', '1', '2', '3', '4',
    '5', '6', '7', '8', '9', '_'
);
const longWordCharGenerator = fc.string({
    min: 1,
    max: 100,
    unit: fc.constantFrom(
        'a', 'b', 'c', 'd', 'e', 'f', 'g',
        'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q',
        'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z', 'A',
        'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K',
        'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U',
        'V', 'W', 'X', 'Y', 'Z', '0', '1', '2', '3', '4',
        '5', '6', '7', '8', '9'
    )
});
const wordNotMatchers = {
    single: (pattern, input) => { return '!'; },
    multi: (pattern, input) => { return '@'; },
    carrot: (pattern, input) => { return ' ' + input},
    end: (pattern, input) => { return input + ' '}
};
const wordRegexContentGenerator = fc
    .string({
        minLength: 1,
        maxLength: 250,
        unit: fc.constantFrom(
            '+', '*', '?',
            'a', 'b', 'c', 'd', 'e', 'f', 'g',
            'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q',
            'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z', 'A',
            'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K',
            'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U',
            'V', 'W', 'X', 'Y', 'Z', '0', '1', '2', '3', '4',
            '5', '6', '7', '8', '9'
        )
    })
    .filter((str) => {
        // Check that quantifiers do not appear in the first position
        if (extendedQuantifiers.includes(str[0])) {
        return false; // Invalid: quantifier at the start
        }
        // Check that quantifiers do not appear consecutively or too early
        for (let i = 1; i < str.length; i++) {
        if (extendedQuantifiers.includes(str[i]) && extendedQuantifiers.includes(str[i - 1])) {
            return false; // Invalid: two quantifiers in a row
        }
        if (extendedQuantifiers.includes(str[i]) && i < minQuantifierPosition) {
            return false; // Invalid: quantifier appears too early
        }
        }
        return true;
    });

symbolFuzzTestingTemplate(
    {
        symbolPatternGenerator: wordCharGenerator,
        symbolPatternNotMatchers: wordNotMatchers,
        symbolUnicodePatternGenerator: wordCharGenerator,
        quantifierGenerator: extendedQuantifierGenerator,
        longStrWithoutSpacesPatternGenerator: longWordCharGenerator,
        regexContentGenerator: wordRegexContentGenerator,
    },
    { desc: 'Fuzz Tests \w operator'},
);

// \t Symbol like testing
const tabGenerator = fc.constantFrom(
    '\\t'
);
const longTabGenerator = fc.string({
    min: 1,
    max: 100,
    unit: fc.constantFrom('\\t')
});
const tabdNotMatchers = {
    single: (pattern, input) => { return '!'; },
    multi: (pattern, input) => { return '@'; },
    carrot: (pattern, input) => { return ' ' + input},
    end: (pattern, input) => { return input + ' '}
};
const tabRegexContentGenerator = fc
    .string({
        minLength: 1,
        maxLength: 250,
        unit: fc.constantFrom(
            '*', '+', '?', 
            'a', 'b', 'c', '\\t', '!', '@',
        )
    })
    .filter((str) => {
        // Check that quantifiers do not appear in the first position
        if (extendedQuantifiers.includes(str[0])) {
            return false; // Invalid: quantifier at the start
        }
        // Check that quantifiers do not appear consecutively or too early
        for (let i = 1; i < str.length; i++) {
        if (extendedQuantifiers.includes(str[i]) && extendedQuantifiers.includes(str[i - 1])) {
            return false; // Invalid: two quantifiers in a row
        }
        if (extendedQuantifiers.includes(str[i]) && i < minQuantifierPosition) {
            return false; // Invalid: quantifier appears too early
        }
        }
        return true;
    });

symbolFuzzTestingTemplate(
    {
        symbolPatternGenerator: tabGenerator,
        symbolPatternNotMatchers: tabdNotMatchers,
        symbolUnicodePatternGenerator: tabGenerator,
        quantifierGenerator: extendedQuantifierGenerator,
        longStrWithoutSpacesPatternGenerator: longTabGenerator,
        regexContentGenerator: tabRegexContentGenerator,
    },
    { 
        desc: 'Fuzz Tests \t operator'
    },
);

// [abc] Symbol like and custom union-like testing
const positiveGroupGenerator = fc
  .array(fc.constantFrom('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'), { minLength: 1, maxLength: 5 })
  .map((chars) => `[${chars.join('')}]`);
const longPGroupGenerator = fc
    .array(fc.constantFrom('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'), { minLength: 1, maxLength: 20 })
    .map((chars) => `[${chars.join('')}]`);
const pgroupNotMatchers = {
    single: (pattern, input) => { return getDifferentCharByPos(input); },
    multi: (pattern, input) => { return getDifferentChar(input); },
    carrot: (pattern, input) => { return ' ' + input},
    end: (pattern, input) => { return input + ' '}
};

const positiveGroupCGenerator = fc
  .oneof(
    // Generate a positive group like [abc]
    fc.array(fc.constantFrom(
        'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k',
        'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v',
        'w', 'x', 'y', 'z', 'A', 'B', 'C', 'D', 'E', 'F', 'G',
        'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R',
        'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '0', '1', '2',
        '3', '4', '5', '6', '7', '8', '9'
    ), { minLength: 1, maxLength: 5 })
    .map((chars) => `[${chars.join('')}]`),
    
    // Generate a standard string character
    fc.constantFrom(
        '+', '*', '?',
        'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k',
        'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v',
        'w', 'x', 'y', 'z', 'A', 'B', 'C', 'D', 'E', 'F', 'G',
        'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R',
        'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '0', '1', '2',
        '3', '4', '5', '6', '7', '8', '9'
    )
  );

const positiveGroupContentGenerator = fc
  .string({
    minLength: 1,
    maxLength: 250,
    unit: positiveGroupGenerator
  })
  .filter((str) => {
    // Check that quantifiers do not appear in the first position
    if (extendedQuantifiers.includes(str[0])) {
      return false; // Invalid: quantifier at the start
    }
    // Check that quantifiers do not appear consecutively or too early
    for (let i = 1; i < str.length; i++) {
      if (extendedQuantifiers.includes(str[i]) && extendedQuantifiers.includes(str[i - 1])) {
        return false; // Invalid: two quantifiers in a row
      }
      if (extendedQuantifiers.includes(str[i]) && i < minQuantifierPosition) {
        return false; // Invalid: quantifier appears too early
      }
    }
    return true;
  });

symbolFuzzTestingTemplate(
    {
        symbolPatternGenerator: positiveGroupGenerator,
        symbolPatternNotMatchers: pgroupNotMatchers,
        symbolUnicodePatternGenerator: positiveGroupGenerator,
        quantifierGenerator: extendedQuantifierGenerator,
        longStrWithoutSpacesPatternGenerator: longPGroupGenerator,
        regexContentGenerator: positiveGroupContentGenerator,
    },
    {
        desc: 'Symbol-like Fuzz Tests [pgroup] operator'
    }
)

// [^abc] Symbol like and custom union-like testing
const nGroupGenerator = fc
    .array(fc.constantFrom(
        'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k',
        'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v',
        'w', 'x', 'y', 'z', 'A', 'B', 'C', 'D', 'E', 'F', 'G',
        'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R',
        'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '0', '1', '2',
        '3', '4', '5', '6', '7', '8', '9'
    ), { minLength: 1, maxLength: 5 })
    .map((chars) => `[^${chars.join('')}]`);

const longNGroupGenerator = fc
    .array(fc.constantFrom(
        'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k',
        'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v',
        'w', 'x', 'y', 'z', 'A', 'B', 'C', 'D', 'E', 'F', 'G',
        'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R',
        'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '0', '1', '2',
        '3', '4', '5', '6', '7', '8', '9'
    ), { minLength: 10, maxLength: 20 })
    .map((chars) => `[^${chars.join('')}]`);

const ngroupNotMatchers = {
    single: (pattern, input) => { return getCharFromNegativeGroup(pattern); },
    multi: (pattern, input) => { return getCharFromNegativeGroup(pattern); },
    carrot: (pattern, input) => { return ' ' + input},
    end: (pattern, input) => { return input + ' '}
};
const negativeGroupContentGenerator = fc
  .oneof(
    // Generate a negative group like [^abc]
    nGroupGenerator,

    // Generate other regex-friendly characters and quantifiers
    fc.string({
      minLength: 1,
      maxLength: 250,
      unit: fc.constantFrom(
        '+', '*', '?',
        'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k',
        'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v',
        'w', 'x', 'y', 'z', 'A', 'B', 'C', 'D', 'E', 'F', 'G',
        'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R',
        'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '0', '1', '2',
        '3', '4', '5', '6', '7', '8', '9'
      )
    })
  )
  .filter((str) => {
    // Filter rules for the generated string

    // Prevent consecutive negative groups or quantifiers
    if (/(\[\^.*\]\[\^.*\])|([+*?]{2,})/.test(str)) {
      return false; // Invalid: two negative groups or quantifiers in a row
    }

    return true;
  });

symbolFuzzTestingTemplate(
    {
        symbolPatternGenerator: nGroupGenerator,
        symbolPatternNotMatchers: ngroupNotMatchers,
        symbolUnicodePatternGenerator: nGroupGenerator,
        quantifierGenerator: extendedQuantifierGenerator,
        longStrWithoutSpacesPatternGenerator: longNGroupGenerator,
        regexContentGenerator: negativeGroupContentGenerator,
    },
    {
        desc: 'Symbol-like Fuzz Tests [^ngroup] operator'
    }
)
