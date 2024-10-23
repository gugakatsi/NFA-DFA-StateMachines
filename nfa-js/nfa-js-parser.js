// Parsing

const { 
    Symbol,
    Concat,
    Union,
    Star,
    Question,
    Dot,
    Plus,
    Escape,
    Group
} = require("./nfa-js-nodes");

// EXAMPLE: ('a?'), [['SYMBOL', 'a'], ['QUESTION', '?']]
/*

> CARROT? -> edit nfa meta -> NO CARROT
> CONCAT? -> GROUP or UNION? -> OTHER OPS? -> NO GROUP -> QUESTOIN? YES -> NODE=SYMBOL('a') -> QUESTION(NODE FOUND)
> OUTPUT: QUESTION(SYMBOL('a'))

*/


// EXAMPLE1: ('a|(b+c)'), [['SYMBOL', 'a'], ['UNION', '|'], ['LPAREN', '('], ['SYMBOL', 'b'], ['PLUS', '+'], ['SYMBOL', 'c'], ['RPAREN', ')']]
/*

> CARROT? -> NO -> { start: false }
> CONCAT? -> GROUP OR UNION? -> YES UNION -> NODE_L = SYMBOL('A') -> RIGHT -> GROUP OR UNION? -> GROUP -> NODE_R = GROUP(CONCAT(PLUS(SYMBOL('b')), SYMBOL('c'))) -> UNION(NODE_L, NODE_R)
> OUTPUT: UNION(SYMBOL('a), GROUP(CONCAT(PLUS(SYMBOL('b')), SYMBOL('c'))))

*/

// EXAMPLE2: ('abc*'), [ ['SYM', 'a'], ['SYM', 'b'], ['SYM', 'c'], ['START', '*']]
/*

> CARROT? -> NO -> { start: false}
> CONCAT? -> UNION or GROUP? -> NO -> QUANTIFIER? -> NO -> NODE=SYMBOL('a') 
> CONCAT? -> NO -> NODE=SYMBOL('b')
> CONCAT? -> YES STAR -> NODE=SYMBOL('c') -> STAR(SYMBOL('c')) -> CONCAT(CONCAT(S('a'), S('b'), STAR(S('c')')))

*/

/*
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
*/

class Parser {
    constructor() {
        this.meta = {};
        this.tokens = [];
        this.pos = 0;
    }

    parse(tokens) {
        // state set
        this.tokens = tokens;
        this.pos = 0;

        // parse
        // return {
        //     nfa: this.parseUnion(),
        //     meta: this.meta,
        // }
        const nfa = this.parseUnion(0);
        return {
            nfa,
            meta: this.meta,
        };
    }

    parseUnion(depth) {
        let node = this.parseConcat(depth);
        while (this.matches('UNION')) {
            let right = this.parseConcat(depth + 1);
            let pattern = node.toString(true) + '|' + right.toString(true);
            node = new Union(node, right, depth, pattern);
        }
        return node;
    }

    parseGroupOrUnion(depth) {
        let node = this.parseConcat(depth + 1);
        while (this.matches('UNION')) {
            let right = this.parseConcat(depth + 1);
            let pattern = node.toString(true) + '|' + right.toString(true);
            node = new Union(node, right, depth + 1, pattern);
        }
        let groupPattern = node.toString(true);
        return new Group(node, depth, groupPattern);
    }

    parseConcat(depth) {
        let node = this.parseAtom(depth);
        while (this.pos < this.tokens.length && [
            'DOT', 
            'SYMBOL', 
            'LPAREN', 
            'ESCAPE',
            'CARROT',
            'END'
        ].indexOf(this.tokens[this.pos][0]) !== -1) {
            let right = this.parseAtom(depth + 1);
            let pattern = `${node?.toString(true)}-${right?.toString(true)}`;
            node = new Concat(node, right, depth, pattern);
        }
        return node;
    }

    parseAtom(depth) {
        let node = this.parseFactory(depth);
        if (this.matches('STAR') || this.matches('QUESTION') || this.matches('PLUS')) {
            let pattern = node.toString(true);
            if (this.tokens[this.pos - 1][0] === 'STAR') {
                node = new Star(node, depth, pattern);
            } else if (this.tokens[this.pos - 1][0] === 'QUESTION') {
                node = new Question(node, depth, pattern);
            } else if (this.tokens[this.pos - 1][0] === 'PLUS') {
                node = new Plus(node, depth, pattern);
            }
        }
        return node;
    }

    // FIXME -> replace or Implement EscapeNode
    parseEscape(depth) {
        if (this.pos < this.tokens.length) {
            this.pos++;
            const escapedChar = this.tokens[this.pos - 1][1];
            return new Symbol(escapedChar, depth, '\\' + escapedChar);
        } else {
            throw Error(`Unexpected end of input after escape character at position ${this.pos}`);
        }
    }

    parseDot(depth) {
        return new Dot(depth, '.');
    }

    parseSymbol(depth) {
        const symbolPattern = this.tokens[this.pos - 1][1];
        return new Symbol(symbolPattern, depth, symbolPattern);
    } // Symbol

    parseFactory(depth) {
        // 1. () parenths validity
        // 2. Check for carrot at start 
        // 3. Check for $ at end -> There $ in groups! -> validity of this 
        // 3. Init parsing 

        // 1. Start with parse concat
        // 2. 
        if (this.matches('ESCAPE')) {
            return this.parseEscape(depth);
        } else if (this.matches('LPAREN')) {
            const node = this.parseGroupOrUnion(depth);
            if (!this.matches('RPAREN')) {
                throw Error(`No Closing paren at ${this.pos}`);
            }
            return node;
        } else if (this.matches('SYMBOL')) {
            return this.parseSymbol(depth);
        } else if (this.matches('DOT')) {
            return this.parseDot(depth);
        } else if (
            this.matches('CARROT') &&
            (
                (this.tokens[this.pos - 2] && this.tokens[this.pos - 2] === 'LPAREN') ||
                (this.tokens[this.pos] && this.tokens[this.pos] === 'RPAREN') ||
                this.pos === 1
            )    
        ) {
            this.meta['start'] = true;
        } else if (
            this.matches('END') && 
            (
                (this.tokens[this.pos] && this.tokens[this.pos] === 'RPAREN') ||
                this.pos === this.tokens.length
            )
        ) {
            this.meta['end'] = true;
        } else {
            throw Error(`Unknown token ${this.tokens[this.pos - 1]}`);
        }
        
    }

    matches(token_type) {
        if (this.pos < this.tokens.length && this.tokens[this.pos][0] === token_type) {
            this.pos++;
            return true;
        }
        return false;
    }
}

module.exports = { Parser }