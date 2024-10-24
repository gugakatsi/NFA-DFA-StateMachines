const { Tree, TreeNode } = require('./debug/ds');

const NFA_NODES_CONFIG = {
    debug: true,
    collectStack: false,
    treeDebugging: true,
    callstack: [], // { type-pattern, input, output }
    trees: {},
};

const enableNodeDebug = () => {
    NFA_NODES_CONFIG['debug'] = true;
};

const disableNodeDebug = () => {
    NFA_NODES_CONFIG['debug'] = false;
}

class NodeUtils {
    constructor(treeNode, parentTreeNode, linkedList) {
        this.treeNode = treeNode;
        this.parentTreeNode = parentTreeNode;
        this.linkedList = linkedList;
    }

    makeLL(nfaNode) {}

    feedLL(output) {}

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

class Symbol extends NodeUtils {
    constructor(symbol, depth, pattern) {
        this.type = 'Symbol';
        this.pattern = pattern;
        this.depth = depth;

        this.symbol = symbol;
        this.initialState = [ 0 ];
        this.finalState = [ 1 ];
        this.transitions = {
            [ [0, symbol] ]:  [ 1 ],
        };
    }

    toString() {
        return `Symbol(${this.symbol})`;
    }

    toSkeletonObj() {
        return { type: 'Symbol' }
    }

    // onDebug(inputs, finalOutput) {
    //     if (!NFA_NODES_CONFIG['collectStack']) return;
    //     NFA_NODES_CONFIG['callstack'].push({
    //         type: `Symbol-`,
    //         inputs,
    //         finalOutput,
    //     });
    // }

    // debugLogEntry(inputs, states, nextInputs, nextStates) {
    //     if (!NFA_NODES_CONFIG['debug']) return;
    //     const message = `
    //         =============================
    //         type: ${this.type}
    //         pattern: ${this.pattern}
    //         inputs: ${inputs}
    //         states: ${states}
    //         nextInputs: ${nextInputs}
    //         nextStates: ${nextStates}
    //         -----------------------------
    //         \n
    //     `;
    //     console.log(message);
    // }

    // debugLogFinal(inputs, states, final) {
    //     if (!NFA_NODES_CONFIG['debug']) return;
    //     const message = `
    //         =============================
    //         type: ${this.type}
    //         pattern: ${this.pattern}
    //         inputs: ${inputs}
    //         states: ${states}
    //         finalOutput: ${final}
    //         -----------------------------
    //         \n
    //     `;
    //     console.log(message);
    // }

    onTreeDebug(out) {
        const { trees } = NFA_NODES_CONFIG;
        let levelTree = trees[this.depth];
        if (!levelTree) {
            trees[this.depth] = new Tree(new TreeNode(`${this.type}-${this.pattern}-${out.remainingInputs[0]}`));
            levelTree = trees[this.depth];
        }
        // 1. Iterate out.remainingInputs
        // 2. Append 
        out.remainingInputs.forEach((item, i) => {
            levelTree.root.children.push(new TreeNode(`${this.type}-${this.pattern}-${item}`));
        });
    }

    // TODO: COLLECT DEBUG INPUTS IN EXEC?
    // TODO: FIND EACH PARENT -> append in that level tree  
    execute(inputs, states) {
        const nextStates = [];
        const nextInputs = [];

        // this.debugLogEntry(inputs, states, nextInputs);

        states.forEach((prevNextState, i) => {
            if (
                // inputs[i] && 
                // inputs[i].length > 0 && inputs[i][0] && 
                inputs[i][0] === this.symbol
            ) {
                nextStates.push(this.finalState);
                nextInputs.push(inputs[i].slice(1));
            }
        });

        // this.debugLogFinal(inputs, states, {
        //     nextStates: nextStates,
        //     remainingInputs: nextInputs,
        //     accepted: nextStates.length > 0
        // });
        // this.onDebug(inputs, {});
        const out = {
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0
        };

        this.onTreeDebug(out);

        return out;
    }
}

class Concat extends NodeUtils {
    constructor(left, right, depth, pattern) {
        super(left, right);
        this.type = 'Concat';
        this.pattern = pattern;
        this.depth = depth;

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
    
    toString(short = false) {
        return `Concat(\n  Left: ${this.left?.toString(short)},\n  Right: ${this.right?.toString(short)},\n  ${short ? '' : 'Transitions:'} ${short ? '' : JSON.stringify(this.transitions)}`;
    }

    toSkeletonObj() {
        return { 
            type: 'Concat', 
            right: this.right?.toSkeletonObj(), 
            left: this.left?.toSkeletonObj() 
        };
    }
    
    onTreeDebug(out) {
        const { trees } = NFA_NODES_CONFIG;
        let levelTree = trees[this.depth];
        if (!levelTree) {
            trees[this.depth] = new Tree(new TreeNode(`${this.type}-${this.pattern}-${out.remainingInputs[0]}`));
            levelTree = trees[this.depth];
        }
        // 1. Iterate out.remainingInputs
        // 2. Append 
        out.remainingInputs.forEach((item, i) => {
            levelTree.root.children.push(new TreeNode(`${this.type}-${this.pattern}-${item}`));
        });
    }

    execute(inputs, states) {
        // Execute left automaton first on all state(s)
        let leftNextStates = this.left ? [] : states;
        let leftNextInputs = this.left ? [] : inputs;
        
        // FIXME
        let res;

        if (this.left) {
            states.forEach((prevNextState, i) => {
                // if (inputs[i] && inputs[i].length > 0) {
                    // FIXME ? pass whole inputs arr on each or 1
                    // FIXME ? initialStates doesn't really resolve anything
                    res = this.left.execute([ inputs[i] ], [ prevNextState ]);
                    if (res.accepted) {
                        leftNextStates = [ ...leftNextStates, ...res.nextStates ];
                        leftNextInputs = [ ...leftNextInputs, ...res.remainingInputs ];
                    }
                // }
            });
        }

        // FIXME
        // if (leftNextStates.length < 1 && this.left) {
        //     return {
        //         nextStates: [],
        //         remainingInputs: inputs,
        //         accepted: false,
        //     }
        // }

        // Now execute the right automaton with the remaining input and newly produced states
        let nextStates = this.right ? [] : leftNextStates;
        let nextInputs = this.right ? [] : leftNextInputs;
        
        if (this.right) {
            leftNextStates.forEach((prevNextState, i) => {
                // if (leftNextInputs[i] && leftNextInputs[i].length > 0) {
                    res = this.right.execute([ leftNextInputs[i] ], [ prevNextState ]);
                    if (res.accepted) {
                        nextStates = [ ...nextStates, ...res.nextStates ];
                        nextInputs = [ ...nextInputs, ...res.remainingInputs ];
                    }
                // }
            });
        }

        const out = {
            // pattern: this.pattern,
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0
        };
        
        this.onTreeDebug(out);

        return out;
    }
}

class Union  extends NodeUtils {
    constructor(left, right, depth, pattern) {
        super(left, right);
        this.type = 'Union';
        this.pattern = pattern;
        this.depth = depth;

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

    toString(short = false) {
        return `Union(\n  Left: ${this.left?.toString(short)},\n  Right: ${this.right?.toString(short)},\n  Transitions: ${!short ?? JSON.stringify(this.transitions)}\n)`;
    }

    toSkeletonObj() {
        return { 
            type: 'Union',
            right: this.right?.toSkeletonObj(), 
            left: this.left?.toSkeletonObj() 
        }
    }

    onTreeDebug(out) {
        const { trees } = NFA_NODES_CONFIG;
        let levelTree = trees[this.depth];
        if (!levelTree) {
            trees[this.depth] = new Tree(new TreeNode(`${this.type}-${this.pattern}-${out.remainingInputs[0]}`));
            levelTree = trees[this.depth];
        }
        // 1. Iterate out.remainingInputs
        // 2. Append 
        out.remainingInputs.forEach((item, i) => {
            levelTree.root.children.push(new TreeNode(`${this.type}-${this.pattern}-${item}`));
        });
    }

    execute(inputs, states) {
        let nextStates = [];
        let nextInputs = [];
    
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

        const out = {
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0,
        };

        this.onTreeDebug(out);
        
        // If neither NFA accepts, return failure
        return out;
    }
}

class Star extends NodeUtils {
    constructor(node, depth, pattern) {
        super();
        this.type = 'Star';
        this.pattern = pattern;
        this.depth = depth;
        
        this.node = node;
        
        this.initialState = 0;
        this.finalState = 1;
        this.transitions = {
            ...this.node.transitions,
            [[0, '']]: [ this.node.finalState, [1] ],
            [[this.node.finalState, '']]: [ 1, this.node.initialState ],
        };
    }

    toString(short = false) {
        return `Star(\n  node: ${this.node?.toString(short)},\n  Transitions: ${!short ?? JSON.stringify(this.transitions)}\n)`;
    }

    toSkeletonObj() {
        return {
            type: 'Star',
            node: this.node?.toSkeletonObj(),
        }
    }

    onTreeDebug(out) {
        const { trees } = NFA_NODES_CONFIG;
        let levelTree = trees[this.depth];
        if (!levelTree) {
            trees[this.depth] = new Tree(new TreeNode(`${this.type}-${this.pattern}-${out.remainingInputs[0]}`));
            levelTree = trees[this.depth];
        }
        // 1. Iterate out.remainingInputs
        // 2. Append 
        out.remainingInputs.forEach((item, i) => {
            levelTree.root.children.push(new TreeNode(`${this.type}-${this.pattern}-${item}`));
        });
    }

    // FIXME merging issue in nextStates? if its (a*)*
    execute(inputs, states) {
        const nextStates = [];
        const nextInputs = [];

        // / Option to skip the node entirely (zero occurrences)
        nextStates.push(this.finalState);
        nextInputs.push(inputs[0]);

        // Iterate to handle one or more occurrences of the node
        let nodeStates = [this.node.initialState];
        let nodeInputs = inputs;
        let nodeResult;
    
        while (nodeStates.length > 0) {
            nodeResult = this.node.execute(nodeInputs, nodeStates);
            
            if (!nodeResult.accepted || nodeResult.isZeroOccurence) {
                break; // Stop if the node cannot be matched
            } else {
                // Add next states and inputs from the node
                nextStates.push(this.finalState);
                nextInputs.push(nodeResult.remainingInputs[0]);
        
                // Update node states and inputs for the next iteration
                nodeStates = nodeResult.nextStates;
                nodeInputs = nodeResult.remainingInputs;
            }
        }

        const out = {
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0,
        };

        this.onTreeDebug(out);

        return out;
    }
}

class Question extends NodeUtils {
    constructor(node, depth, pattern) {
        this.type = 'Question';
        this.pattern = pattern;
        this.depth = depth;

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
        return `Question(\n  node: ${this.node?.toString()},\n  Transitions: ${JSON.stringify(this.transitions)}\n)`;
    }

    toSkeletonObj() {
        return {
            type: 'Question',
            node: this.node?.toSkeletonObj(),
        }
    }

    onTreeDebug(out) {
        const { trees } = NFA_NODES_CONFIG;
        let levelTree = trees[this.depth];
        if (!levelTree) {
            trees[this.depth] = new Tree(new TreeNode(`${this.type}-${this.pattern}-${out.remainingInputs[0]}`));
            levelTree = trees[this.depth];
        }
        // 1. Iterate out.remainingInputs
        // 2. Append 
        out.remainingInputs.forEach((item, i) => {
            levelTree.root.children.push(new TreeNode(`${this.type}-${this.pattern}-${item}`));
        });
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
                type: 'question',
                nextStates: nodeResult.nextStates,
                remainingInputs: nodeResult.remainingInputs,
                accepted: true,
            };
        }

        const out = {
            type: 'question',
            nextStates: nextStates,    // Return the zero occurrences state
            remainingInputs: nextInputs, // Remaining inputs stay the same
            accepted: true, // Zero occurrences still accepted
        };

        this.onTreeDebug(out);

        // If node doesn't match, still accept (zero occurrences)
        return out;
    }
}

class Dot extends NodeUtils {
    constructor(depth) {
        this.type = 'Dot';
        this.pattern = 'dot';
        this.depth = depth;

        this.initialState = 0;
        this.finalState = 0;
        this.transitions = {};
    }

    toString() {
        return `DOT\n`;
    }

    toSkeletonObj() {
        return {
            type: 'Dot',
        }
    }

    onTreeDebug(out) {
        const { trees } = NFA_NODES_CONFIG;
        let levelTree = trees[this.depth];
        if (!levelTree) {
            trees[this.depth] = new Tree(new TreeNode(`${this.type}-${this.pattern}-${out.remainingInputs[0]}`));
            levelTree = trees[this.depth];
        }
        // 1. Iterate out.remainingInputs
        // 2. Append 
        out.remainingInputs.forEach((item, i) => {
            levelTree.root.children.push(new TreeNode(`${this.type}-${this.pattern}-${item}`));
        });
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

        const out = {
            type: this.type,
            nextStates: nextStates, // Move to the final state
            remainingInputs: nextInputs, // Remove the matched character from input
            accepted: nextStates.length > 0 // Accept the match
        };

        this.onTreeDebug(out);
        
        return out;
    }
}

class Plus extends NodeUtils {
    constructor(node, depth, pattern) {
        this.type = 'plus';
        this.pattern = pattern;
        this.depth = depth;

        this.node = node;

        this.initialState = 0;
        this.finalState = 1;
        this.transitions = {
            ...this.node.transitions,
            [[this.node.finalState, '']]: [ this.node.initialState ],
        };
    }

    toString(short) {
        return `Plus(\n  node: ${this.node?.toString(short)},\n  Transitions: ${!short ?? JSON.stringify(this.transitions)}\n)`;
    }

    toSkeletonObj() {
        return {
            type: 'Plus',
            node: this.node?.toSkeletonObj(),
        }
    }

    onTreeDebug(out) {
        const { trees } = NFA_NODES_CONFIG;
        let levelTree = trees[this.depth];
        if (!levelTree) {
            trees[this.depth] = new Tree(new TreeNode(`${this.type}-${this.pattern}-${out.remainingInputs[0]}`));
            levelTree = trees[this.depth];
        }
        // 1. Iterate out.remainingInputs
        // 2. Append 
        out.remainingInputs.forEach((item, i) => {
            levelTree.root.children.push(new TreeNode(`${this.type}-${this.pattern}-${item}`));
        });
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

        // Accumulate results from the first successful match
        nextStates.push(...nodeResult.nextStates);
        nextInputs.push(...nodeResult.remainingInputs);

        // Try to match additional occurrences
        let moreStates = nodeResult.nextStates;
        let moreInputs = nodeResult.remainingInputs;

        while (true) {
            let moreResult = this.node.execute(moreInputs, moreStates);
            if (!moreResult.accepted) {
                break;  // No more matches; exit loop
            }
            
            // Accumulate all valid states and inputs from additional matches
            nextStates.push(...moreResult.nextStates);
            nextInputs.push(...moreResult.remainingInputs);

            moreStates = moreResult.nextStates;
            moreInputs = moreResult.remainingInputs;
        }

        const out = {
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: true // At least one match was found
        };

        this.onTreeDebug(out);
        
        // Return all accumulated states and inputs
        return out;
    }
    
}

class Group  extends NodeUtils {
    constructor(node, depth, pattern) {
        this.type = 'Group';
        this.pattern = pattern;
        this.depth = depth;

        this.node = node;
    }

    toString(short = false) {
        return `Group(\n  node: ${this.node?.toString(short)},\n`;
    }

    toSkeletonObj() {
        return {
            type: 'Group',
            node: this.node?.toSkeletonObj(),
        }
    }

    onTreeDebug(out) {
        const { trees } = NFA_NODES_CONFIG;
        let levelTree = trees[this.depth];
        if (!levelTree) {
            trees[this.depth] = new Tree(new TreeNode(`${this.type}-${this.pattern}-${out.remainingInputs[0]}`));
            levelTree = trees[this.depth];
        }
        // 1. Iterate out.remainingInputs
        // 2. Append 
        out.remainingInputs.forEach((item, i) => {
            levelTree.root.children.push(new TreeNode(`${this.type}-${this.pattern}-${item}`));
        });
    }

    execute(inputs, states, args) {
        let nextStates = [];
        let nextInputs = [];
        
        // Execute the node encapsulated in the group
        const nodeResult = this.node.execute(inputs, states, args);

        if (nodeResult.accepted) {
            // If node execution is successful, accumulate the result
            nextStates = nodeResult.nextStates;
            nextInputs = nodeResult.remainingInputs;
        }

        const out = {
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nodeResult.accepted
        };

        this.onTreeDebug(out);

        return out;
    }
}

class Escape {
    constructor(node, depth) {
        this.node = node;
    }

    execute() {}
}

module.exports = {
    NFA_NODES_CONFIG,
    enableNodeDebug,
    disableNodeDebug,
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