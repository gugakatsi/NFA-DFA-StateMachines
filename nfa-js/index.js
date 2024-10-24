const { Parser } = require('./nfa-js-parser');
const { Tokenizer } = require('./nfa-js-tokenizer');
const parser = new Parser();
const tokenizer = new Tokenizer();

/*
    Tests for a match in a string. It returns true or false.
    {
        return : true or false
    }
*/
const test = (pattern, string) => {
    // TODO just execute nfa return true if any states in Fstate
    const tokens = tokenizer.tokenize(pattern);
    const { nfa, meta } = parser.parse(tokens);
    // console.log('meta', meta);
    let res = nfa.execute([ string ], [ nfa.initialState ]);

    // console.log('res 1st -> ', pattern, '==', res);

    // Carrot and $
    // Carrot and railroad
    let resArr = [ res ];
    let railroad = meta.start ? string.length : 0; // disable if meta.start
    while (railroad < string.length) { // FIXME -> after implement groups feature (in match api)
        railroad++;
        // console.log('rail++');
        res = nfa.execute([ string.slice(railroad) ], [ nfa.initialState ]);
        resArr.push(res);
        // console.log('RES ', railroad, '=>', res);
    }

    // QuickFix
    // . Collect arr of res
    // . Filter res by acceptences
    // . Then if we have End check in same manner
    let acceptedResArr = resArr.filter((r, i) => {
        return r.accepted;
    });
    if (!meta.end && acceptedResArr.length > 0) return true;

    // Check end operator
    if (acceptedResArr.length < 1) return false; 
    return acceptedResArr.filter((r, i) => {
        return r.remainingInputs.filter((input, i) => {
            return (input === '' || input.length === 0 ? true : false) 
        }).length > 0;
    }).length > 0;
};

/*
    Executes a search for a match in a string. 
    It returns an array of information or null on a mismatch.
    {
        return example:
            [0]	"Quick Brown Fox Jumps"
            [1]	"Brown"
            [2]	"Jumps"
            index	4
            indices	[[4, 25], [10, 15], [20, 25]]
            groups: { color: [10, 15] }
            input	"The Quick Brown Fox Jumps Over The Lazy Dog"
            groups	{ color: "brown" }
    }
*/
const exec = () => {};

/*
    Returns an array containing all of the matches, 
    including capturing groups, or null if no match is found.
    {
        return: Array ["The", "the"]
    }
*/
const match = () => {};

module.exports = {
    test,
    exec,
    match
}

