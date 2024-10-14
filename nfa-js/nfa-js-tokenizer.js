const { tokenMap } = require('./nfa-vars');

const isAlphaNumeric = (char) => {
    const code = char.charCodeAt(0);
    return (
        (code >= 48 && code <= 57) ||  // '0' to '9'
        (code >= 65 && code <= 90) ||  // 'A' to 'Z'
        (code >= 97 && code <= 122)    // 'a' to 'z'
    );
}

class Tokenizer {
    constructor() {}

    tokenize(regex) {
        let tokens = [];
        let i = 0;
        while (i < regex.length) {
            if (tokenMap[regex[i]]) {
                tokens.push([tokenMap[regex[i]], regex[i]]);
            } else if (isAlphaNumeric(regex[i]) || regex[i] === '@' || regex[i] === ':' || regex[i] === '/' || regex[i] === '-' || regex[i] === '+') {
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