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
        this.debugTreeEnabled = false;
        this.treeNode = treeNode;
        this.parentTreeNode = parentTreeNode;
        this.linkedList = linkedList;
    }

    setDebugTree(set) {
        if (set) {
            this.debugTreeEnabled = true;
            // this.buildTreeNode();
            this.makeLL();
            return;
        }
        this.debugTreeEnabled = set;
    }

    buildTreeNode() {}

    makeLL() {}

    feedLL(output) {
        if (this.parentTreeNode && this.treeNode) {
            const {
                // mappedIndexes,
                remainingInputs,
            } = output;

            let mappedIndexes = output.mappedIndexes || {};

            console.log('Mapping nfa ->', JSON.stringify({
                currPatt: this.pattern,
                parrentPatt: this.parentTreeNode.pattern,
                parrentOut: this.parentTreeNode.out,
                mapped: mappedIndexes,
                out: output.remainingInputs,
            }));

            let mappedOut = [];

            if (output.mappedOut) {
                mappedOut = output.mappedOut;
            } else {
                let rem_i = 0;
                this.parentTreeNode.out.forEach((parentOut, i) => {
                    if (mappedIndexes[i]) {
                        mappedOut.push([parentOut, remainingInputs[rem_i]]);   
                        rem_i++;
                        return;
                    } 
                    mappedOut.push([parentOut, undefined]);
                });
            }

            this.treeNode.out = remainingInputs;
            this.treeNode.mappedOut = mappedOut;
        } else if (!this.parentTreeNode && this.linkedList) {
            const {
                mappedIndexes,
                remainingInputs,
            } = output;


            console.log('LL ROOT', mappedIndexes);

            const mappedOut = [];

            // FIXME hacky way to map 
            mappedOut.push([this.treeNode.out[0], remainingInputs[0]]);

            // this.linkedList.root.out = remainingInputs;
            this.linkedList.root.mappedOut = mappedOut;
        }
    }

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
        super();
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

    toSkeletonObj(includeTreeNodeRelationship) {
        const skeleton = { type: 'Symbol' }
        if (includeTreeNodeRelationship) skeleton['parent'] = this.parentTreeNode?.pattern;
        return skeleton;
    }
    
    buildTreeNode() {
        if (!this.treeNode) {
            this.treeNode = new TreeNode({
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: undefined,
                out: [],
                mappedOut: []
            })
        }
    }

    makeLL() {
        this.buildTreeNode();
        this.linkedList = new Tree(
            new TreeNode({
                isRoot: true,
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: undefined,
                out: [],
                mappedOut: []
            })
        )
    }
    
    execute(inputs, states) {
        const nextStates = [];
        const nextInputs = [];
        const mappedIndexes = {};

        // this.debugLogEntry(inputs, states, nextInputs);

        states.forEach((prevNextState, i) => {
            if (
                // inputs[i] && 
                // inputs[i].length > 0 && inputs[i][0] && 
                inputs[i][0] === this.symbol
            ) {
                mappedIndexes[i] = true;
                nextStates.push(this.finalState);
                nextInputs.push(inputs[i].slice(1));
            }
        });

        const out = {
            mappedIndexes,
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0
        };

        this.feedLL(out);
        return out;
    }
}

class Concat extends NodeUtils {
    constructor(left, right, depth, pattern) {
        super();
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

    toSkeletonObj(includeTreeNodeRelationship = false) {
        const skeleton = { 
            type: 'Concat', 
            right: this.right?.toSkeletonObj(includeTreeNodeRelationship), 
            left: this.left?.toSkeletonObj(includeTreeNodeRelationship) 
        };
        if (includeTreeNodeRelationship) skeleton['parent'] = this.parentTreeNode?.pattern;
        return skeleton; 
    }

    buildTreeNode() {
        // Self
        if (!this.treeNode) {
            this.treeNode = new TreeNode({
                pattern: this.pattern,
                depth: this.depth,
                left: this.left?.treeNode,
                right: this.right?.treeNode,
                out: [],
                mappedOut: []
            })
        }
        // Children
        if (this.left) {
            this.left.parentTreeNode = this.parentTreeNode || this.treeNode;
            this.left.buildTreeNode();
        }
        if (this.right) {
            this.right.parentTreeNode = this.left?.treeNode || this.parentTreeNode;
            this.right.buildTreeNode();
        }
        // Assign parent tree nodes
        this.treeNode['left'] = this.left?.treeNode;
        this.treeNode['right'] = this.right?.treeNode;
    }

    makeLL() {
        this.buildTreeNode();
        this.linkedList = new Tree(
            new TreeNode({
                isRoot: true,
                pattern: this.pattern,
                depth: this.depth,
                left: this.left?.treeNode,
                right: this.right?.treeNode,
                out: [],
                mappedOut: []
            })
        )
    }

    execute(inputs, states) {
        if (!this.parentTreeNode && this.debugTreeEnabled) {
            console.log('set out on ', this.pattern, 'out', inputs);
            this.treeNode.out = inputs;
            this.linkedList.root.out = inputs;
        }
        // Execute left automaton first on all state(s)
        let leftNextStates = this.left ? [] : states;
        let leftNextInputs = this.left ? [] : inputs;
        const leftMappedIndexes = {};
        
        // FIXME
        let res;

        if (this.left) {
            states.forEach((prevNextState, i) => {
                // if (inputs[i] && inputs[i].length > 0) {
                    // FIXME ? pass whole inputs arr on each or 1
                    // FIXME ? initialStates doesn't really resolve anything
                    res = this.left.execute([ inputs[i] ], [ prevNextState ]);
                    if (res.accepted) {
                        leftMappedIndexes[i] = true;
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
        const rightMappedIndexes = this.right ? {} : leftMappedIndexes;
        
        if (this.right) {
            leftNextStates.forEach((prevNextState, i) => {
                // if (leftNextInputs[i] && leftNextInputs[i].length > 0) {
                    res = this.right.execute([ leftNextInputs[i] ], [ prevNextState ]);
                    if (res.accepted) {
                        rightMappedIndexes[i] = true;
                        nextStates = [ ...nextStates, ...res.nextStates ];
                        nextInputs = [ ...nextInputs, ...res.remainingInputs ];
                    }
                // }
            });
        }

        const out = {
            // pattern: this.pattern,
            mappedIndexes: rightMappedIndexes,
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0
        };
        
        this.feedLL(out);
        return out;
    }
}

class Union extends NodeUtils {
    constructor(left, right, depth, pattern) {
        super();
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

    toSkeletonObj(includeTreeNodeRelationship = false) {
        const skeleton = { 
            type: 'Union',
            right: this.right?.toSkeletonObj(includeTreeNodeRelationship), 
            left: this.left?.toSkeletonObj(includeTreeNodeRelationship) 
        };
        if (includeTreeNodeRelationship) skeleton['parent'] = this.parentTreeNode?.pattern;
        return skeleton; 
    }

    buildTreeNode() {
        if (!this.treeNode) {
            this.treeNode = new TreeNode({
                pattern: this.pattern,
                depth: this.depth,
                left: this.left?.treeNode,
                right: this.right?.treeNode,
                out: [],
                mappedOut: []
            })
        }
        if (this.left) {
            this.left.parentTreeNode = this.parentTreeNode || this.treeNode;
            this.left.buildTreeNode();
        }
        if (this.right) {
            this.right.parentTreeNode = this.parentTreeNode || this.treeNode;
            this.right.buildTreeNode();
        }
        this.treeNode['left'] = this.left?.treeNode;
        this.treeNode['right'] = this.right?.treeNode;
    }

    makeLL() {
        this.buildTreeNode();
        this.linkedList = new Tree(
            new TreeNode({
                isRoot: true,
                pattern: this.pattern,
                depth: this.depth,
                left: this.left?.treeNode,
                right: this.right?.treeNode,
                out: [],
                mappedOut: []
            })
        )
    }

    execute(inputs, states) {
        let nextStates = [];
        let nextInputs = [];
        const mappedIndexes = {};
    
        // Try executing both NFAs (left and right) in parallel on the same states
        states.forEach((prevState, i) => {
            const input = inputs[i];
            if (input && input.length > 0) {
                // Execute left NFA
                const leftRes = this.left.execute([input], [prevState]);
                if (leftRes.accepted) {
                    mappedIndexes[i] = true;
                    nextStates = [...nextStates, ...leftRes.nextStates];
                    nextInputs = [...nextInputs, ...leftRes.remainingInputs];
                }
    
                // Execute right NFA
                const rightRes = this.right.execute([input], [prevState]);
                if (rightRes.accepted) {
                    mappedIndexes[i] = true;
                    nextStates = [...nextStates, ...rightRes.nextStates];
                    nextInputs = [...nextInputs, ...rightRes.remainingInputs];
                }
            }
        });

        const out = {
            mappedIndexes,
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0,
        };
        
        // If neither NFA accepts, return failure
        this.feedLL(out);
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

    toSkeletonObj(includeTreeNodeRelationship = false) {
        const skeleton = { 
            type: 'Star',
            node: this.node?.toSkeletonObj(includeTreeNodeRelationship), 
        };
        if (includeTreeNodeRelationship) skeleton['parent'] = this.parentTreeNode?.pattern;
        return skeleton; 
    }

    buildTreeNode() {
        if (!this.treeNode) {
            this.treeNode = new TreeNode({
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: this.node?.treeNode,
                out: [],
                mappedOut: []
            })
        }
        if (this.node) {
            this.node.parentTreeNode = this.parentTreeNode || this.treeNode;
            this.node.buildTreeNode();
            this.treeNode['right'] = this.node.treeNode;
        }
    }

    makeLL() {
        this.buildTreeNode();
        this.linkedList = new Tree(
            new TreeNode({
                isRoot: true,
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: this.node?.treeNode,
                out: [],
                mappedOut: []
            })
        )
    }

    // FIXME merging issue in nextStates? if its (a*)*
    execute(inputs, states) {
        const nextStates = [];
        const nextInputs = [];
        const mappedOut = [];
        const mappedIndexes = {};

        // / Option to skip the node entirely (zero occurrences)
        nextStates.push(this.finalState);
        nextInputs.push(inputs[0]);
        mappedOut.push([inputs[0], inputs[0]]);
        mappedIndexes[0] = true;

        // Iterate to handle one or more occurrences of the node
        let nodeStates = [this.node.initialState];
        let nodeInputs = inputs;
        let nodeResult;
    
        let i = 0;
        while (nodeStates.length > 0) {
            nodeResult = this.node.execute(nodeInputs, nodeStates);
            
            if (!nodeResult.accepted || nodeResult.isZeroOccurence) {
                break; // Stop if the node cannot be matched
            } else {
                // Add next states and inputs from the node
                // console.log('Star nodeRes ', i, '=', nodeResult, 'for inputs', nodeInputs);
                mappedIndexes[i] = true;
                nextStates.push(this.finalState);
                nextInputs.push(nodeResult.remainingInputs[0]);

                mappedOut.push([nodeInputs[0], nodeResult.remainingInputs[0]]);
        
                // Update node states and inputs for the next iteration
                i++;
                nodeStates = nodeResult.nextStates;
                nodeInputs = nodeResult.remainingInputs;
            }
        }

        console.log('Mappedout', mappedOut);

        const out = {
            mappedIndexes,
            mappedOut,
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nextStates.length > 0,
        };

        this.feedLL(out);
        return out;
    }
}

class Question extends NodeUtils {
    constructor(node, depth, pattern) {
        super();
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

    toSkeletonObj(includeTreeNodeRelationship = false) {
        const skeleton = { 
            type: 'Question', 
            node: this.node?.toSkeletonObj(includeTreeNodeRelationship), 
        };
        if (includeTreeNodeRelationship) skeleton['parent'] = this.parentTreeNode?.pattern;
        return skeleton; 
    }

    buildTreeNode() {
        if (!this.treeNode) {
            this.treeNode = new TreeNode({
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: this.node?.treeNode,
                out: [],
                mappedOut: []
            })
        }
        if (this.node) {
            this.node.parentTreeNode = this.parentTreeNode || this.treeNode;
            this.node.buildTreeNode();
            this.treeNode['right'] = this.node.treeNode;
        }
    }

    makeLL() {
        this.buildTreeNode();
        this.linkedList = new Tree(
            new TreeNode({
                isRoot: true,
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: this.node?.treeNode,
                out: [],
                mappedOut: []
            })
        )
    }

    execute(inputs, states) {
        let nextStates = [];
        let nextInputs = [];
        const mappedIndexes = {};

        let mapped_i = 0;

        // Accept zero occurrences of the node (immediate acceptance)
        nextStates.push(this.finalState);
        nextInputs.push(inputs[0]);
        mappedIndexes[mapped_i] = true;

        // Try executing the node for one occurrence
        const nodeResult = this.node.execute(inputs, states);

        // If node matches, return node's result
        if (nodeResult.accepted) {
            mappedIndexes[mapped_i] = true;
            mapped_i++;

            return {
                type: 'question',
                nextStates: nodeResult.nextStates,
                remainingInputs: nodeResult.remainingInputs,
                accepted: true,
            };
        }

        const out = {
            mappedIndexes,
            type: 'question',
            nextStates: nextStates,    // Return the zero occurrences state
            remainingInputs: nextInputs, // Remaining inputs stay the same
            accepted: true, // Zero occurrences still accepted
        };

        // If node doesn't match, still accept (zero occurrences)
        this.feedLL(out);
        return out;
    }
}

class Dot extends NodeUtils {
    constructor(depth) {
        super();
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

    toSkeletonObj(includeTreeNodeRelationship = false) {
        const skeleton =  {
            type: 'Dot',
        }
        if (includeTreeNodeRelationship) skeleton['parent'] = this.parentTreeNode?.pattern;
        return skeleton;
    }

    buildTreeNode() {
        if (!this.treeNode) {
            this.treeNode = new TreeNode({
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: undefined,
                out: [],
                mappedOut: []
            })
        }
    }

    makeLL() {
        this.linkedList = new Tree(
            new TreeNode({
                isRoot: true,
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: undefined,
                out: [],
                mappedOut: []
            })
        )
    }

    execute(inputs, states) {
        // Check if there is input available to match
        const nextStates = [];
        const nextInputs = [];
        const mappedIndexes = {};
        inputs.forEach((input, i) => {
            if (input.length > 0) {
                mappedIndexes[i] = true;
                nextStates.push([ this.finalState ]);
                nextInputs.push(input.slice(1));
            }
        });

        const out = {
            mappedIndexes,
            type: this.type,
            nextStates: nextStates, // Move to the final state
            remainingInputs: nextInputs, // Remove the matched character from input
            accepted: nextStates.length > 0 // Accept the match
        };

        this.feedLL(out);
        return out;
    }
}

class Plus extends NodeUtils {
    constructor(node, depth, pattern) {
        super();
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

    toSkeletonObj(includeTreeNodeRelationship = false) {
        const skeleton = { 
            type: 'Plus', 
            node: this.node?.toSkeletonObj(includeTreeNodeRelationship), 
        };
        if (includeTreeNodeRelationship) skeleton['parent'] = this.parentTreeNode?.pattern;
        return skeleton; 
    }

    buildTreeNode() {
        if (!this.treeNode) {
            this.treeNode = new TreeNode({
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: this.node?.treeNode,
                out: [],
                mappedOut: []
            })
        }
        if (this.node) {
            this.node.parentTreeNode = this.parentTreeNode || this.treeNode;
            this.node.buildTreeNode();
            this.treeNode['right'] = this.node.treeNode;
        }
    }

    makeLL() {
        this.buildTreeNode();
        this.linkedList = new Tree(
            new TreeNode({
                isRoot: true,
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: this.node?.treeNode,
                out: [],
                mappedOut: []
            })
        )
    }

    execute(inputs, states) {
        let nextStates = [];
        let nextInputs = [];
        const mappedIndexes = {};
        const mappedOut = [];
        
        let mapped_i = 0;

        // First, ensure at least one occurrence of the node is matched
        let nodeResult = this.node.execute(inputs, states);
        
        if (!nodeResult.accepted) {
            // console.log('Plus node res1: ', nodeResult, 'for', inputs);
            mappedIndexes[mapped_i] = true;
            mapped_i++;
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

        nodeResult.remainingInputs.forEach((remIn, i) => {
            mappedOut.push([inputs[i], nodeResult.remainingInputs[i]]);
        })
        // console.log('Found', nextInputs, 'for', inputs, 'mapped', mappedOut);

        // Try to match additional occurrences
        let moreStates = nodeResult.nextStates;
        let moreInputs = nodeResult.remainingInputs;

        while (true) {
            let moreResult = this.node.execute(moreInputs, moreStates);
            if (!moreResult.accepted) {
                break;  // No more matches; exit loop
            }
            
            // Accumulate all valid states and inputs from additional matches
            mappedIndexes[mapped_i] = true;
            mapped_i++;
            nextStates.push(...moreResult.nextStates);
            nextInputs.push(...moreResult.remainingInputs);

            nodeResult.remainingInputs.forEach((remIn, i) => {
                mappedOut.push([moreInputs[i], moreResult.remainingInputs[i]]);
            })

            // console.log('Plus node res n', mapped_i, '=', nodeResult, 'for', moreInputs);

            moreStates = moreResult.nextStates;
            moreInputs = moreResult.remainingInputs;
        }

        const out = {
            mappedOut,
            mappedIndexes,
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: true // At least one match was found
        };

        // console.log('Plus RESULt', mappedOut);
        this.feedLL(out);
        // Return all accumulated states and inputs
        return out;
    }
    
}

class Group  extends NodeUtils {
    constructor(node, depth, pattern) {
        super();
        this.type = 'Group';
        this.pattern = pattern;
        this.depth = depth;

        this.node = node;
    }

    toString(short = false) {
        return `Group(\n  node: ${this.node?.toString(short)},\n`;
    }

    toSkeletonObj(includeTreeNodeRelationship = false) {
        const skeleton = { 
            type: 'Group', 
            node: this.node?.toSkeletonObj(includeTreeNodeRelationship), 
        };
        if (includeTreeNodeRelationship) skeleton['parent'] = this.parentTreeNode?.pattern;
        return skeleton; 
    }
    
    buildTreeNode() {
        if (!this.treeNode) {
            this.treeNode = new TreeNode({
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: this.node?.treeNode,
                out: [],
                mappedOut: []
            })
        }
        if (this.node) {
            console.log('Set parent', this.parentTreeNode?.pattern);
            this.node.parentTreeNode = this.parentTreeNode || this.treeNode; 
            this.node.buildTreeNode();
            this.treeNode['right'] = this.node.treeNode;
        }
    }
    
    makeLL() {
        this.buildTreeNode();
        this.linkedList = new Tree(
            new TreeNode({
                isRoot: true,
                pattern: this.pattern,
                depth: this.depth,
                left: undefined,
                right: this.node?.treeNode,
                out: [],
                mappedOut: []
            })
        )
    }

    execute(inputs, states, args) {
        let nextStates = [];
        let nextInputs = [];
        const mappedIndexes = {};
        
        // Execute the node encapsulated in the group
        const nodeResult = this.node.execute(inputs, states, args);

        if (nodeResult.accepted) {
            // If node execution is successful, accumulate the result
            mappedIndexes[0] = true;
            nextStates = nodeResult.nextStates;
            nextInputs = nodeResult.remainingInputs;
        }

        const out = {
            mappedIndexes,
            type: this.type,
            nextStates: nextStates,
            remainingInputs: nextInputs,
            accepted: nodeResult.accepted
        };

        this.feedLL(out);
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