// TO SUPPORT EMAIL VALID: we would need '\s', {from-to}, {num quantifier} like {2} -> 2 times
const tokenMap = {
    '^': 'CARROT',
    '$': 'END',
    '\\': 'ESCAPE',
    '+': 'PLUS',
    '|': 'UNION',
    '*': 'STAR',
    '?': 'QUESTION',
    '.': 'DOT',
    '(': 'LPAREN',
    ')': 'RPAREN' 
}

const precdenceMap = {
    'ESCAPE': 1,
    'GROUP': 2,
    'CARROT': 2,
    'END': 2,
    'STAR': 3,
    'QUESTION': 3,
    'PLUS': 3,
    'CONCAT': 4,
    'UNION': 5,
}

module.exports = {
    tokenMap,
    precdenceMap
}

// Test 13: Escaped star "a\*b": Failed (Expected: [["SYMBOL","a"],["ESCAPE","/"],["STAR","*"],["SYMBOL","b"]], Got: [["SYMBOL","a"],["ESCAPE","\\"],["STAR","*"],["SYMBOL","b"]])
