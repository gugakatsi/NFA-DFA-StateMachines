class TreeNode {
    constructor(value, children = []) {
        this.value = value;
        this.children = children;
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
