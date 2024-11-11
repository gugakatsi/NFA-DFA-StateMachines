// მიზნები
// - პრაქტიკული სტრეს ტესტი
// - ჩვენება რო მაიც შეუძლია და ჩავაშენო იქნებ პროექტში

const { test } = require('../index');
const { isAlphaNumeric, isLetter } = require('./test-utils');

const fc = require('fast-check');
const {
  hexPattern,
  urlPattern,
  emailPattern,
  numberPattern,
  isAlphaNumericPattern
} = require('./fuzz-testing-top-patterns');

// Config
fc.configureGlobal({ endOnFailure: false });

// Code under test
const contains = (text, pattern) => text.indexOf(pattern) >= 0;

const validNumGenerator = fc.stringMatching(
  /^([+-])?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/
);

const invalidNumGenerator = fc.oneof(
  // Invalid format: missing digits
  fc.constantFrom('e', 'E', '+', '-', '.', '2.', '3.e', '3.5e', '5e-', 'e3', 'E3', '+-5.5', '3..5'),
  
  // Invalid characters
  fc.stringOf(fc.char().filter(c => !'0123456789+-eE.'.includes(c)), { minLength: 1 }).map(invalid => `${invalid}`),
  
  // Invalid exponential format
  fc.constantFrom('1eE', '1e+', '1e-', '1E+', '1E-', '1e3E4', '1E3E4'),
  
  // Missing local part or domain
  fc.stringOf(fc.char().filter(c => c === 'a' || c === 'b' || c === 'c'), { minLength: 1 }).map(char => `${char}3.`),
  
  // Extra characters
  fc.stringOf(fc.char(), { minLength: 5 }).map(invalid => `2.2${invalid}`), // Additional characters
  
  // Mixed invalid cases
  fc.constantFrom('+-5.5', '++5', '3eEE2', '3.5e-')
);

// Valid numbers
describe('Valid numbers', () => {
  it('should always match the valid num', () => {
    fc.assert(
      fc.property(validNumGenerator, (num) => {
        // Check if the generated color matches the regex
        const matches = test(numberPattern, num);
        // The generated color should always match the regex
        expect(matches).toBe(true);
      }),
      {
        endOnFailure: false, // Set this to false to allow continued testing on failure
        numRuns: 150, // Specify how many runs you want to perform
      }
    );
  });

  it('should always fail to match the invalid num', () => {
    fc.assert(
      fc.property(invalidNumGenerator, (invalidNum) => {
        // Check if the generated color matches the regex
        const matches = test(numberPattern, invalidNum);
        // The generated color should always match the regex
        expect(matches).toBe(false);
      }),
      {
        endOnFailure: false, // Set this to false to allow continued testing on failure
        numRuns: 150, // Specify how many runs you want to perform
      }
    );
  });
});

// Hex pattern: 1. begins # 2. Followed by 3 or 6 chars 3. Chars A-F or Digits 0-9
const hexColorGenerator = fc.constantFrom(
  ...Array.from({ length: 256 }, (_, i) => `x${(i.toString(16).padStart(2, '0'))}${(i.toString(16).padStart(2, '0'))}${(i.toString(16).padStart(2, '0'))}`), // 6-digit hex
  ...Array.from({ length: 16 }, (_, i) => `x${(i.toString(16))}${(i.toString(16))}${(i.toString(16))}`) // 3-digit hex
);

const invalidHexColorGenerator = fc.oneof(
  // Strings that do not start with '#'
  fc.string().map((s) => s + '123456'), // Appending numbers to random strings
  fc.stringOf(fc.char().filter(c => !'0123456789abcdefABCDEF'.includes(c)), { minLength: 3, maxLength: 6 }), // Invalid characters
  fc.constantFrom('x12', 'x1234', 'x1234567', 'x12345678'), // Too short or too long
  fc.constantFrom('xGHI', 'xXYZ', 'x!@#', 'x1234A6'), // Invalid hex characters
  fc.stringOf(fc.char().filter(c => c !== 'x'), { minLength: 1, maxLength: 10 }) // Random strings without '#'
);

describe('Hex Pattern', () => {
  // string text always contains itself
  it('should always match the hex pattern', () => {
    fc.assert(
      fc.property(hexColorGenerator, (color) => {
        // Check if the generated color matches the regex
        const matches = test(hexPattern, color);
        // The generated color should always match the regex
        expect(matches).toBe(true);
      }),
      {
        endOnFailure: false, // Set this to false to allow continued testing on failure
        numRuns: 150, // Specify how many runs you want to perform
      }
    );
  });

  it('should always fail to match the hex pattern', () => {
    fc.assert(
      fc.property(invalidHexColorGenerator, (invalidColor) => {
        // Check if the generated color matches the regex
        const matches = test(hexPattern, invalidColor);
        // The generated color should always match the regex
        expect(matches).toBe(false);
      }),
      {
        endOnFailure: false, // Set this to false to allow continued testing on failure
        numRuns: 150, // Specify how many runs you want to perform
      }
    );
  });  
});

const validEmailGenerator = fc.stringOf(
  fc.char().filter(c => isLetter(c) && c === c.toLowerCase()), // Exclude special characters for the local part
  { minLength: 3 } // Ensure at least one character
).chain(localPart =>
  fc.constantFrom('gmail.com', 'yahoo.com', 'outlook.com', 'example.com')
  .map(domain => `${localPart}@${domain}`)
);

const invalidEmailGenerator = fc.oneof(
  fc.constantFrom('@gmail.com', 'user@', 'user@com'), // Missing local part or TLD
  fc.stringOf(fc.char().filter(c => c !== '@')).map(localPart => localPart), // Missing @
  fc.constantFrom('user@@example.com', 'user@.com', 'user@com', 'user@-domain.com'), // Extra @ or invalid domain
  fc.stringOf(fc.char().filter(c => c !== '@' && c !== '.'), { minLength: 1 }).map(localPart => `${localPart}@domain`), // Missing TLD
  fc.stringOf(fc.char().filter(c => !'abcdefghijklmnopqrstuvwxyz0123456789@._-'.includes(c)), { minLength: 5 }).map(invalid => `invalid@${invalid}`), // Invalid characters
  fc.constantFrom('user@domain..com', 'user@com..', 'user@.domain.com', 'user@domain-.com') // Double dots or invalid TLD
);

describe('Email pattern', () => {
  it('should always match valid emails', () => {
    fc.assert(
      fc.property(validEmailGenerator, (email) => {
        const matches = test(emailPattern, email);
        expect(matches).toBe(true);
      }),
      {
        numRuns: 150,
      }
    );
  });

  it('should always fail to match invalid emails', () => {
    fc.assert(
      fc.property(invalidEmailGenerator, (invalidEmail) => {
        const matches = test(emailPattern, invalidEmail);
        expect(matches).toBe(false);
      }),
      {
        numRuns: 150,
        endOnFailure: false,
      }
    );
  });
});

const validUrlGenerator = fc.stringMatching(
  /^(http|https)\:\/\/(www\.)?((a|b|c|d|e|f|g|h|i|j|k|l|m|n|o|p|q|r|s|t|u|v|w|x|y|z|0|1|2|3|4|5|6|7|8|9)+)\.(com|org|net)$/
);

const invalidUrlGenerator = fc.oneof(
  fc.constantFrom( // Missing scheme
    'example.com',
    'www.example.com',
    '//example.com',
    'example'
  ),
  fc.stringOf(fc.char().filter(c => c !== '/')).map(s => `http://${s}`), // Missing slash after the scheme
  fc.constantFrom( // Invalid characters in the domain
    'http://exa$mple.com',
    'http://example..com',
    'http://example/com',
    'http://exa mple.com'
  ),
  fc.stringOf(fc.char().filter(c => c !== '.')).map(domain => `http://${domain}`), // Missing dot in domain
  fc.constantFrom( // Invalid top-level domain
    'http://example.c0m',
    'http://example.toolongtlddddddddd',
    'http://example..com'
  ),
  fc.constantFrom( // Invalid path structure
    'http://example.com//path',
    'http://example.com/ path',
    'http://example.com/path?query with spaces'
  ),
  fc.constantFrom( // Missing domain
    'http://.com',
    'http://'
  )
);

describe('Url Pattern', () => {
  it('should always match urls', () => {
    fc.assert(
      fc.property(validUrlGenerator, (url) => {
        const matches = test(urlPattern, url);
        expect(matches).toBe(true);
      }),
      {
        numRuns: 150,
      }
    );
  });

  it('should always fail to match urls', () => {
    fc.assert(
      fc.property(invalidUrlGenerator, (invalidUrl) => {
        // Alternatively: no return statement and direct usage of expect or assert
        const matches = test(urlPattern, invalidUrl);
        expect(matches).toBe(false);
      }),
      {
        numRuns: 150,
      }
    );
  });
});

const alphaNumericGenerator = fc.stringMatching(
  /^[a-zA-Z0-9]+$/
);
const invalidAlphaNumericGenerator = fc.oneof(
  // Generate strings with special characters
  fc.stringOf(fc.char().filter(c => !/[a-zA-Z0-9]/.test(c)), { minLength: 1 }),

  // Generate strings with spaces or other invalid patterns mixed with alphanumeric
  fc.stringOf(fc.char()).filter(str => /[^a-zA-Z0-9]/.test(str)),

  // Generate empty string
  fc.constant('')
);

describe('isAlphaNumeric pattern', () => {
  it('should always match alphanums', () => {
    fc.assert(
      fc.property(alphaNumericGenerator, (alphanumeric) => {
        const matches = test(isAlphaNumericPattern, alphanumeric);
        expect(matches).toBe(true);
      }),
      {
        numRuns: 150,
      }
    );
  });

  it('should always fail to match not-valid alphanums', () => {
    fc.assert(
      fc.property(invalidAlphaNumericGenerator, (invalidAlphaNum) => {
        // Alternatively: no return statement and direct usage of expect or assert
        const matches = test(isAlphaNumericPattern, invalidAlphaNum);
        expect(matches).toBe(false);
      }),
      {
        numRuns: 150,
      }
    );
  });
});

const strongPasswordGenerator = fc.stringMatching(
  /^(.*[A-Z].*)(.*[a-z].*)(.*[0-9].*)(.*[\!@\#\$\%\^\&\*].*){8,}$/
);

const weakPasswordGenerator = {};

describe('passwordStrength pattern', () => {

});

const usernameGenerator = fc.stringMatching(
  /^[a-z0-9_-]{3,16}$/
);
const invalidUsernameGenerator = {};

describe('username pattern', () => {});

const dateGenerator = fc.stringMatching(
  /^(?:(?:31(\/|-|\.)(?:0?[13578]|1[02]))\1|(?:(?:29|30)(\/|-|\.)(?:0?[1,3-9]|1[0-2])\2))(?:(?:1[6-9]|[2-9]\d)?\d{2})$|^(?:29(\/|-|\.)0?2\3(?:(?:(?:1[6-9]|[2-9]\d)?(?:0[48]|[2468][048]|[13579][26])|(?:(?:16|[2468][048]|[3579][26])00))))$|^(?:0?[1-9]|1\d|2[0-8])(\/|-|\.)(?:(?:0?[1-9])|(?:1[0-2]))\4(?:(?:1[6-9]|[2-9]\d)?\d{2})$/
);
const invalidDateGenerator = {};

describe('date pattern', () => {});

const htmlTagGenerator = fc.stringMatching(
  /<\/?[\w\s]*>|<.+[\W]>/
);
const invalidHtmlTagGenerator = {};

describe('htmlTags pattern', () => {});

const jsHandlerGenerator = fc.stringMatching(
  /\bon\w+=\S+(?=.*>)/
);
const invalidJsHandlerGenerator = {};

describe('jsHandler pattern', () => {});

const dupStrGenerator = fc.stringMatching(
  /(\b\w+\b)(?=.*\b\1\b)/
);
const notDupStrGenerator = {};

describe('dupInStr pattern', () => {});

const mitosisArgsGenerator = fc.stringMatching(
  /^\s*(\(\s*(\{.*\})\s*\)|\(\s*(.*)\))\s*=>/
);
const invalidMitosisArgsGenerator = {};

describe('mitosisArgs pattern', () => {});

const mitosisBodyGenerator = fc.stringMatching(
  /=>\s*(\(\s*(\{.*\})\s*\)|\{([\s\S]*)\}|([\s\S]*))\s*$/
);
const invalidMitosisBodyGenerator = {};

describe('mitosisBodyRes pattern', () => {});

const mitosisReturnGenerator = fc.stringMatching(
  /return(\s+|[\(;\{\n\[])/
);
const invalidMitosisReturnGenerator = {};

describe('mitosisReturn pattern', () => {});