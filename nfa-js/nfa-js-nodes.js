class NodeUtils {
    constructor() {}

    mergeTransitions(left, right) {
        if (!left || !right) return {};
        if (!left.transitions || !right.transitions) return {};
        const leftMerged = {};
        Object.keys(left.transitions).forEach((key, index) => {
            leftMerged[[0, key]] = [0, left.transitions[key]];
        });
        const rightMerged = {};
        Object.keys(right.transitions).forEach((key, index) => {
            rightMerged[[1, key]] = [1, right.transitions[key]];
        });
        return {
            ...leftMerged,
            ...rightMerged,
        }
    };
}

class Symbol {
    constructor(symbol) {
        this.symbol = symbol;
        this.initialState = 0;
        this.finalState = 1;
        this.transitions = {
            [[0, symbol]]: 1,
        };
    }

    toString() {
        return `Symbol(${this.symbol})`;
    }

    execute(input, state) {
        if (state === this.initialState && input.length > 0 && input[0] === this.symbol) {
            return {
                nextState: this.finalState,
                remainingInput: input.slice(1),
                accepted: true
            };
        }
        return {
            nextState: state,
            remainingInput: input,
            accepted: false
        };
    }
}

class Concat extends NodeUtils {
    constructor(left, right) {
        super(left, right);
        this.left = left;
        this.right = right;

        this.initialState = 0;
        this.finalState = 1;
        
        let mergeTransitions = this.mergeTransitions(left, right);
        this.transitions = {
            ...mergeTransitions,
            [ [ [0, 1], '' ] ]: [ [1, 0] ],
        }
    }
    
    toString() {
        return `Concat(\n  Left: ${this.left.toString()},\n  Right: ${this.right.toString()},\n  Transitions: ${JSON.stringify(this.transitions)}\n)`;
    }

    execute(input, state) {
        // Execute left automaton first
        const leftResult = this.left.execute(input, state);

        if (!leftResult.accepted) {
            return {
                nextState: state,
                remainingInput: input,
                accepted: false
            };
        }

        // Now execute the right automaton with the remaining input
        const rightResult = this.right.execute(leftResult.remainingInput, this.right.initialState);

        if (rightResult.accepted) {
            return {
                nextState: this.finalState,
                remainingInput: rightResult.remainingInput,
                accepted: true
            };
        }

        return {
            nextState: state,
            remainingInput: input,
            accepted: false
        };
    }
}

class Union  extends NodeUtils {
    constructor(left, right) {
        super(left, right);
        this.left = left;
        this.right = right;

        this.initialState = 0;
        this.finalState = 1;
        let mergeTransitions = this.mergeTransitions(left, right);
        this.transitions = {
            ...mergeTransitions,
            [[0, '']]: [ [0, 0], [1, 0] ],
            [[0, 1]]: [ 1 ],
            [[1, 1]]: [ 1 ]
        }
    }

    toString() {
        return `Union(\n  Left: ${this.left.toString()},\n  Right: ${this.right.toString()},\n  Transitions: ${JSON.stringify(this.transitions)}\n)`;
    }

    execute(input, state) {
        // Try executing the left NFA
        let leftResult = this.left.execute(input, this.left.initialState);
        if (leftResult.accepted) {
            return {
                nextState: this.finalState,
                remainingInput: leftResult.remainingInput,
                accepted: true
            };
        }

        // If left NFA fails, try the right NFA
        let rightResult = this.right.execute(input, this.right.initialState);
        if (rightResult.accepted) {
            return {
                nextState: this.finalState,
                remainingInput: rightResult.remainingInput,
                accepted: true
            };
        }

        // If neither NFA accepts, return failure
        return {
            nextState: state,
            remainingInput: input,
            accepted: false
        };
    }
}

class Star extends NodeUtils {
    constructor(node) {
        super();
        this.node = node;

        this.initialState = 0;
        this.finalState = 1;
        this.transitions = {
            ...this.node.transitions,
            [[0, '']]: [ this.node.finalState, [1] ],
            [[this.node.finalState, '']]: [ 1, this.node.initialState ],
        };
    }

    toString() {
        return `Star(\n  node: ${this.node.toString()},\n  Transitions: ${JSON.stringify(this.transitions)}\n)`;
    }

    execute(input, state) {
        // Option to skip the node entirely (zero occurrences)
        if (input.length === 0 || state === this.finalState) {
            return {
                nextState: this.finalState,
                remainingInput: input,
                accepted: true
            };
        }
    
        // Execute the node NFA for the first occurrence
        let nodeResult = this.node.execute(input, this.node.initialState);
        
        // If node fails, allow the option to match zero occurrences (stop)
        if (!nodeResult.accepted) {
            return {
                nextState: this.finalState,
                remainingInput: input,
                accepted: true
            };
        }
    
        // If node accepts, recursively execute for more repetitions
        let remainingInput = nodeResult.remainingInput;
        return this.execute(remainingInput, this.node.initialState);
    }
}

class Question {
    constructor(node) {
        this.node = node;

        this.initialState = 0;
        this.finalState = 1;
        this.transitions = {
            ...this.node.transitions,
            [[0, '']]: [this.node.finalState, [1]],
            [[this.node.finalState, '']]: [ 1 ],
        };
    }

    toString() {
        return `Question(\n  node: ${this.node.toString()},\n  Transitions: ${JSON.stringify(this.transitions)}\n)`;
    }

    execute(input, state) {
        // Start by checking for zero occurrences (immediate acceptance)
        if (input.length === 0 || state === this.finalState) {
            return {
                nextState: this.finalState,
                remainingInput: input,
                accepted: true
            };
        }
    
        // Try executing the underlying node to match one occurrence
        const nodeResult = this.node.execute(input, this.node.initialState);
        
        // Check if the node successfully matched
        if (nodeResult.accepted) {
            // If it accepted, return the result from the node execution
            return {
                nextState: this.finalState,
                remainingInput: nodeResult.remainingInput,
                accepted: true
            };
        }
    
        // If the node does not match, still accept with zero occurrences
        return {
            nextState: this.finalState,
            remainingInput: input,
            accepted: true
        };
    }
}

class Dot {
    constructor() {
        this.initialState = 0;
        this.finalState = 0;
        this.transitions = {};
    }

    toString() {
        return `DOT\n`;
    }

    execute(input, state) {
        // Check if there is input available to match
        if (input.length === 0) {
            return {
                nextState: this.finalState,
                remainingInput: input,
                accepted: false // Cannot accept if there's no input to match
            };
        }

        // Match any character
        const char = input[0]; // Take the first character from input
        return {
            nextState: this.finalState, // Move to the final state
            remainingInput: input.slice(1), // Remove the matched character from input
            accepted: true // Accept the match
        };
    }
}

class Plus {
    constructor(node) {
        this.type = 'plus';
        this.node = node;

        this.initialState = 0;
        this.finalState = 1;
        this.transitions = {
            ...this.node.transitions,
            [[this.node.finalState, '']]: [ this.node.initialState ],
        };
    }

    toString() {
        return `Plus(\n  node: ${this.node.toString()},\n  Transitions: ${JSON.stringify(this.transitions)}\n)`;
    }

    execute(input, state) {
        // Check if there is input available to match
        if (input.length === 0) {
            return {
                nextState: this.finalState,
                remainingInput: input,
                accepted: false // Cannot accept if there's no input to match
            };
        }
    
        // Try to match the node for the first occurrence
        let nodeResult = this.node.execute(input, this.node.initialState);
    
        // If the first match is successful, continue matching
        if (nodeResult.accepted) {
            let remainingInput = nodeResult.remainingInput;
    
            // Continue to match as long as there are more occurrences
            while (remainingInput.length > 0) {
                nodeResult = this.node.execute(remainingInput, this.node.initialState);
                if (!nodeResult.accepted) break; // Exit if no more matches
    
                remainingInput = nodeResult.remainingInput; // Update remaining input
            }
    
            return {
                nextState: this.finalState, // Final state after matching
                remainingInput: remainingInput, // Remaining input after all matches
                accepted: true // At least one match was accepted
            };
        }
    
        // If no match occurs, return failure
        return {
            nextState: this.finalState,
            remainingInput: input,
            accepted: false // No matches found
        };
    }
    
}

class Group {
    constructor(node) {
        this.node = node;
    }

    toString() {
        return `Group(\n  node: ${this.node.toString()},\n`;
    }

    execute(input, state) {
        // Start executing the node inside the group
        let nodeResult = this.node.execute(input, this.node.initialState);
    
        // Return the result of the node execution
        return {
            nextState: nodeResult.nextState,
            remainingInput: nodeResult.remainingInput,
            accepted: nodeResult.accepted
        };
    }
}

class Escape {
    constructor(node) {
        this.node = node;
    }

    execute() {}
}

module.exports = {
    Symbol,
    Concat,
    Union,
    Star,
    Question,
    Dot,
    Plus,
    Escape,
    Group
}