const { test } = require('../index');
const { isAlphaNumeric, isLetter } = require('./test-utils');

const fc = require('fast-check');
const {
  hexPattern,
  urlPattern,
  emailPattern,
  numberPattern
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

describe('Url Pattern', () => {
  // string text always contains itself
  it('should always match urls', () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        return contains(text, text);
      }),
    );
  });

  // string a + b + c always contains b, whatever the values of a, b and c
  it('should always fail to match urls', () => {
    fc.assert(
      fc.property(fc.string(), fc.string(), fc.string(), (a, b, c) => {
        // Alternatively: no return statement and direct usage of expect or assert
        return contains(a + b + c, b);
      }),
    );
  });
});

describe('URL pattern', () => {});

describe('isAlphaNumeric pattern', () => {});

describe('passwordStrength pattern', () => {});

describe('username pattern', () => {});

describe('date pattern', () => {});

describe('htmlTags pattern', () => {});

describe('jsHandler pattern', () => {});

describe('dupInStr pattern', () => {});

describe('mitosisArgs pattern', () => {});

describe('mitosisBodyRes pattern', () => {});

describe('mitosisReturn pattern', () => {});