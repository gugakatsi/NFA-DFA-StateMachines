const getRandomPrintableCharCode = () => {
    // ASCII printable characters are from 32 to 126
    return Math.floor(Math.random() * (126 - 32 + 1)) + 32;
}

const getRandomSymbol = () => {
    // Define ranges for different symbol categories
    const ranges = [
        { start: 0x2000, end: 0x206F }, // General punctuation
        { start: 0x2200, end: 0x22FF }, // Mathematical symbols
        { start: 0x20A0, end: 0x20CF }, // Currency symbols
        { start: 0x2600, end: 0x26FF }, // Miscellaneous symbols
        { start: 0x2700, end: 0x27BF }  // Dingbats
    ];

    // Select a random range
    const { start, end } = ranges[Math.floor(Math.random() * ranges.length)];

    // Generate a random code point in the selected range
    const codePoint = Math.floor(Math.random() * (end - start + 1)) + start;

    // Convert the code point to a character
    return String.fromCodePoint(codePoint);
};

const isAlphaNumeric = (char) => {
    const code = char.charCodeAt(0);
    return (
        (code >= 48 && code <= 57) ||  // '0' to '9'
        (code >= 65 && code <= 90) ||  // 'A' to 'Z'
        (code >= 97 && code <= 122)    // 'a' to 'z'
    );
}

const isLetter = (str) => {
    return str.length === 1 && str.match(/[a-z]/i);
}

const getDifferentChar = (char) => {
    char = char.length > 1 && char.startsWith('\\') ? char.slice(1) : char;
    const allChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+{}|:<>?[];',./`~ ";
    
    // Filter out the given character
    const filteredChars = allChars.split('').filter(c => c !== char);
    
    // Select a random character from the filtered set
    const randomIndex = Math.floor(Math.random() * filteredChars.length);
    return filteredChars[randomIndex];
}

const getDifferentCharByPos = (chars) => {
    chars = chars.map((c) => {
        let c1 = c.length > 1 && c.startsWith('\\') ? c.slice(1) : c;
        return c1.charCodeAt(0)
    });
    
    let randomCharCode = getRandomPrintableCharCode();
    while (chars.includes(randomCharCode)) {
      randomCharCode = getRandomPrintableCharCode();
    }
  
    return String.fromCharCode(randomCharCode);
};

const getStrWithParenthisis = (str, nestLevel) => {
    return '('.repeat(nestLevel) + str + ')'.repeat(nestLevel);
};

const cleanRegexChar = (char) => {
    return char.length > 1 && char.startsWith('\\') ? char.slice(1) : char;
};

const putCharInPos = (pos, char, str) => {
    // Function to find the effective index considering escape characters
    const effectiveIndex = (originalStr) => {
        let count = 0; // Count of effective characters
        let index = 0; // Effective index to insert at
        
        while (index < originalStr.length) {
            if (originalStr[index] === '\\') {
                // Skip the escape character
                index += 2; // Move past the escape and the character after it
            } else {
                count++;
                index++;
            }
            // If we reached the desired position, return the current effective index
            if (count === Math.floor(originalStr.length / 2) && pos === 2) {
                return index; // Insert before this index
            }
        }
        return index; // If pos is not 2, return the end of the string
    };

    // Start position: prepend the char
    // if (pos === 1) return char + str; // e.g., '*' + 'ab' = '*ab'

    // End position: append the char
    if (pos === 2) return str + char; // e.g., 'ab' + '*' = 'ab*'

    // Middle position
    if (pos === 0 || pos === 1) {
        const index = effectiveIndex(str); // Get the correct effective index
        return str.slice(0, index) + char + str.slice(index); // Insert char in the middle
    }

    // Return the original string if pos is not recognized
    return str; 
};
// example1: pos = 2, char = * str = 'ab' return a*b 
// example2: pos = 3  char = * str = 'ab' return ab*
// example3: pos = 2 char = * str '\\*b' return \\**b

const generateMatchingStrForSymbolQuantifier = (symbols, quantifier, quantifierPos) => {
    let matchingStr = '';

    if (quantifierPos === 1 || quantifierPos === 0) { // quantifier in the middle
        matchingStr += symbols.charAt(0); // Start with the first character of symbols
        
        // Additional logic for quantifier-specific cases
        if (quantifier === '*') {
            // For *, it can be empty or one or more occurrences
            if (Math.random() < 0.5) {
                matchingStr = ''; // Possibly return an empty string for *
            } else {
                matchingStr += symbols.charAt(0); // Add at least one occurrence
            }
        } else if (quantifier === '+') {
            // For +, ensure at least one occurrence
            matchingStr += symbols.charAt(0);
        } else if (quantifier === '?') {
            // For ?, it can be present or absent
            if (Math.random() < 0.5) {
                matchingStr = ''; // Possibly return an empty string for ?
            } else {
                matchingStr += symbols.charAt(0);
            }
        }
    } else if (quantifierPos === 2) { // quantifier at the end
        matchingStr = symbols.repeat(2); // Repeat the symbol(s) to match
        matchingStr += quantifier; // Add quantifier at the end (optional)
    }

    return matchingStr;
};

// Picks every char from regex, except regex operator chars
const regexToCharArray = (regex) => {
    // Define a set of regex operator characters to exclude
    const regexOperators = new Set(['|', '*', '+', '?', '^', '$', '(', ')', '[', ']', '{', '}', '\\', '.']);
    // Filter out operator characters and return an array of remaining characters
    return Array.from(regex).filter(char => !regexOperators.has(char));
};

const isPrintableChar = (char) => {
    const charCode = char.charCodeAt(0);
    // Check if the character is within the printable ASCII range (32 to 126)
    return charCode >= 32 && charCode <= 126;
};

const isUnicodeChar = (char) => {
    // Check if char is a string and has length of 1
    if (typeof char !== 'string' || char.length !== 1) {
        return false; // Not a single character
    }
    
    // Get the character's Unicode code point
    const codePoint = char.codePointAt(0);

    // Check if the code point is within the valid Unicode range
    return codePoint >= 0 && codePoint <= 0x10FFFF; // Valid range for Unicode
};

const getCharFromNegativeGroup = (ngroupPattern) => {
    // Ensure ngroupPattern is in the format of [^abc]
    if (!/^[\^\[]/.test(ngroupPattern)) {
      throw new Error('Invalid negative group pattern');
    }
  
    // Extract characters inside the negative group
    const chars = ngroupPattern.slice(2, -1); // Remove the opening [^ and the closing ]
    
    // Split the characters into an array
    const charArray = chars.split('');
  
    // Return the characters array
    return charArray;
};

module.exports = {
    getCharFromNegativeGroup,
    isPrintableChar,
    isUnicodeChar,
    regexToCharArray,
    generateMatchingStrForSymbolQuantifier,
    putCharInPos,
    getRandomSymbol,
    cleanRegexChar,
    getStrWithParenthisis,
    getDifferentCharByPos,
    isAlphaNumeric,
    isLetter,
    getDifferentChar
}