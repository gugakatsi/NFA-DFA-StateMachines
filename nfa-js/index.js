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
    const nfa = parser.parse(tokens);
    const res = nfa.execute(string, nfa.initialState);
    return res.accepted;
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
            groups: { color: [10, 15 ]}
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

