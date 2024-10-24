class TreeNode {
    constructor(props) {
        const {
            isRoot,
            pattern,
            depth,
            left,
            right,
            out,
            mappedOut
        } = props;

        this.isRoot = isRoot;
        this.pattern = pattern;
        this.depth = depth;
        this.left = left;
        this.right = right;
        this.out = out || [];
        this.mappedOut = mappedOut || [];
    }
}

class Tree {
    constructor(root) {
        this.root = root;
    }
}

module.exports = {
    TreeNode,
    Tree
}
