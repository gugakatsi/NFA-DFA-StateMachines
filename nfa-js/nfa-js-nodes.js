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
        this.initialState = [ 0 ];
        this.finalState = [ 1 ];
        this.transitions = {
            [[0, symbol]]:  [ 1 ],
        };
    }

    toString() {
        return `Symbol(${this.symbol})`;
    }

    execute(inputs, states) {
        // console.log('Symb', inputs);
        const nextStates = [];
        const nextInputs = [];
        states.forEach((prevNextState, i) => {
            if (
                inputs[i] && 
                inputs[i].length > 0 && inputs[i][0] && 
                inputs[i][0] === this.symbol
            ) {
                nextStates.push(this.finalState);
                nextInputs.push(inputs[i].slice(1));
            }
        });

        return {
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0
        };
    }
}

class Concat extends NodeUtils {
    constructor(left, right) {
        super(left, right);
        this.left = left;
        this.right = right;

        this.initialState = [ 0 ];
        this.finalState = [ 1 ];
        
        let mergeTransitions = this.mergeTransitions(left, right);
        this.transitions = {
            ...mergeTransitions,
            [ [ [0, 1], '' ] ]: [ [1, 0] ],
        }
    }
    
    toString() {
        return `Concat(\n  Left: ${this.left.toString()},\n  Right: ${this.right.toString()},\n  Transitions: ${JSON.stringify(this.transitions)}\n)`;
    }

    execute(inputs, states) {
        // Execute left automaton first on all state(s)
        let leftNextStates = [];
        let leftNextInputs = [];
        states.forEach((prevNextState, i) => {
            if (inputs[i] && inputs[i].length > 0) {
                // FIXME ? pass whole inputs arr on each or 1
                // FIXME ? initialStates doesn't really resolve anything
                const res = this.left.execute([ inputs[i] ], [ prevNextState ]);
                if (res.accepted) {
                    leftNextStates = [ ...leftNextStates, ...res.nextStates ];
                    leftNextInputs = [ ...leftNextInputs, ...res.remainingInputs ];
                }
            }
        });

        if (leftNextStates.length < 1) {
            return {
                nextStates: [],
                remainingInputs: inputs,
                accepted: false,
            }
        }

        // Now execute the right automaton with the remaining input and newly produced states
        let nextStates = [];
        let nextInputs = [];
        leftNextStates.forEach((prevNextState, i) => {
            if (leftNextInputs[i] && leftNextInputs[i].length > 0) {
                const res = this.right.execute([ leftNextInputs[i] ], [ prevNextState ]);
                if (res.accepted) {
                    nextStates = [ ...nextStates, ...res.nextStates ];
                    nextInputs = [ ...nextInputs, ...res.remainingInputs ];
                }
            }
        });

        return {
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0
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

    execute(inputs, states) {
        let nextStates = [];
        let nextInputs = [];

        console.log('Union', states, 'I', inputs);
    
        // Try executing both NFAs (left and right) in parallel on the same states
        states.forEach((prevState, i) => {
            const input = inputs[i];
            if (input && input.length > 0) {
                // Execute left NFA
                const leftRes = this.left.execute([input], [prevState]);
                if (leftRes.accepted) {
                    nextStates = [...nextStates, ...leftRes.nextStates];
                    nextInputs = [...nextInputs, ...leftRes.remainingInputs];
                }
    
                // Execute right NFA
                const rightRes = this.right.execute([input], [prevState]);
                if (rightRes.accepted) {
                    nextStates = [...nextStates, ...rightRes.nextStates];
                    nextInputs = [...nextInputs, ...rightRes.remainingInputs];
                }
            }
        });
        
        // If neither NFA accepts, return failure
        return {
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0,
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

    // FIXME merging issue in nextStates? if its (a*)*
    execute(inputs, states) {
        const nextStates = [];
        const nextInputs = [];
    
        // Option to skip the node entirely (zero occurrences)
        nextStates.push(this.finalState);
        nextInputs.push(inputs[0]);
    
        // Iterate to handle one or more occurrences of the node
        let nodeStates = [this.node.initialState];
        let nodeInputs = inputs;
        let nodeResult;
    
        while (nodeStates.length > 0) {
            nodeResult = this.node.execute(nodeInputs, nodeStates);
    
            if (!nodeResult.accepted) {
                break; // Stop if the node cannot be matched
            }
    
            // Add next states and inputs from the node
            nextStates.push(this.finalState);
            nextInputs.push(nodeResult.remainingInputs[0]);
    
            // Update node states and inputs for the next iteration
            nodeStates = nodeResult.nextStates;
            nodeInputs = nodeResult.remainingInputs;
        }

        console.log('STAR', nextInputs, 'NS', nextStates);
    
        return {
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0,
        };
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

    execute(inputs, states) {
        let nextStates = [];
        let nextInputs = [];

        // Accept zero occurrences of the node (immediate acceptance)
        nextStates.push(this.finalState);
        nextInputs.push(inputs[0]);

        // Try executing the node for one occurrence
        const nodeResult = this.node.execute(inputs, states);

        // If node matches, return node's result
        if (nodeResult.accepted) {
            return {
                nextStates: nodeResult.nextStates,
                remainingInputs: nodeResult.remainingInputs,
                accepted: true
            };
        }

        // If node doesn't match, still accept (zero occurrences)
        return {
            nextStates: nextStates,    // Return the zero occurrences state
            remainingInputs: nextInputs, // Remaining inputs stay the same
            accepted: true // Zero occurrences still accepted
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

    execute(inputs, states) {
        // Check if there is input available to match
        const nextStates = [];
        const nextInputs = [];
        inputs.forEach((input, i) => {
            if (input.length > 0) {
                nextStates.push([ this.finalState ]);
                nextInputs.push(input.slice(1));
            }
        });
        
        return {
            nextStates: nextStates, // Move to the final state
            remainingInputs: nextInputs, // Remove the matched character from input
            accepted: nextStates.length > 0 // Accept the match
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

    execute(inputs, states) {
        let nextStates = [];
        let nextInputs = [];

        // First, ensure at least one occurrence of the node is matched
        let nodeResult = this.node.execute(inputs, states);
        
        if (!nodeResult.accepted) {
            // If no match occurs initially, + requires at least one match, so fail
            return {
                nextStates: [],
                remainingInputs: inputs,
                accepted: false
            };
        }

        // If one match occurs, continue trying to match more occurrences
        nextStates = nodeResult.nextStates;
        nextInputs = nodeResult.remainingInputs;

        while (true) {
            let moreResult = this.node.execute(nextInputs, nextStates);
            if (!moreResult.accepted) {
                break;  // No more matches; exit loop
            }
            
            // Accumulate results if additional matches are found
            nextStates = moreResult.nextStates;
            nextInputs = moreResult.remainingInputs;
        }
        
        // Return the results of matching at least one occurrence
        return {
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: true // At least one match was found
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