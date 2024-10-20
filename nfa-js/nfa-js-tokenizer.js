const { tokenMap } = require('./nfa-vars');

const isAlphaNumeric = (char) => {
    const code = char.charCodeAt(0);
    return (
        (code >= 48 && code <= 57) ||  // '0' to '9'
        (code >= 65 && code <= 90) ||  // 'A' to 'Z'
        (code >= 97 && code <= 122)    // 'a' to 'z'
    );
}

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

class Tokenizer {
    constructor() {}

    tokenize(regex) {
        let tokens = [];
        let i = 0;
        while (i < regex.length) {
            if (tokenMap[regex[i]]) {
                tokens.push([tokenMap[regex[i]], regex[i]]);
            } else if (isPrintableChar(regex[i]) || isUnicodeChar(regex[i])) {
                tokens.push(['SYMBOL', regex[i]]);
            } else {
                throw Error(`JS-REGEX: Unexpected symbol in regex, during tokeniziation ${regex[i]}`);
            }
            i++;
        }
        return tokens;
    }
}

module.exports = {
    Tokenizer
}