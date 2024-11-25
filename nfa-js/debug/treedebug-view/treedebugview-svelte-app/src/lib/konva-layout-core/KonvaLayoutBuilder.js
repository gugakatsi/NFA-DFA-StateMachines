import {LAYOUT_PROP_TYPES} from "./KonvaLayoutVars";

export default class KonvaLayoutBuilder {

    constructor() {
        this.cache = {};
    }

    sanitizeNode(node) {
        if (node.padding && typeof node.padding === 'function') {
            node.calculatedPadding = node.padding();
        }
        if (node.diff && typeof node.diff === 'function') {
            node.calculatedDiff = node.diff();
        }
        return {
            ...node,
            padding: node.padding || 0,
            calculatedPadding: node.calculatedPadding || node.padding || 0,
            diff: node.diff || 0,
            calculatedDiff: node.calculatedDiff || node.diff || 0
        };
    }

    getNodeLayout(index, children, parentLayout) {
        const {
            filledWidth, // 0 always if not exclusions
            filledHeight,
            measuredHeight,
            width,
            height,
        } = parentLayout;

        let maxHeight = 0;
        let maxWidth = 0;
        let totalWidth = 0;

        let nodes = Array.isArray(children) ? children : [ children ];
        let childrenLayout = [];
        let sumHeight = 0;
        let sumWidth = 0;
        for (let i = 0; i < nodes.length; i++) {
            const node = this.sanitizeNode(nodes[i]);
            const layout = {
                x: parentLayout.x + sumWidth,
                y: parentLayout.y + measuredHeight
            };
            console.log('XY', layout, 'for px', parentLayout.x, 'FH', filledHeight, 'SumW', sumWidth, 'ID', parentLayout.id);
            const widthLayout = this.calculatedWidth({ index, localIndex: i }, node, parentLayout, sumWidth, sumHeight);
            const heightLayout = this.calculatedHeight({ index, localIndex: i }, node, parentLayout, sumWidth, sumHeight);
            layout['calculatedWidth'] = widthLayout['width'];
            layout['calculatedHeight'] = heightLayout['height'];

            childrenLayout.push({
                ...node,
                ...layout,
                children: widthLayout['childrenLayouts'],
            });
            sumHeight += layout['calculatedHeight'];
            sumWidth += layout['calculatedWidth'];

            if (layout['calculatedHeight'] > maxHeight) maxHeight = layout['calculatedHeight'];
            if (layout['calculatedWidth'] > maxWidth) maxWidth = layout['calculatedWidth'];
            totalWidth += layout['calculatedWidth'];
        }

        return {
            childrenLayout: childrenLayout,
            sumWidth: sumWidth,
            sumHeight: sumHeight,
            maxHeight: maxHeight,
            minHeight: 0,
            totalWidth: totalWidth,
            maxWidth: maxWidth,
            minWidth: 0,
        }
    }

    calculatedWidth(indexMeta, node, parentLayout, sumWidth, sumHeight) {
        if (node.width === LAYOUT_PROP_TYPES.width.FILL) {
            const contentSize = parentLayout.width === 'MATCH_CONTENT' ?
                this.measureContentSize(indexMeta, node, parentLayout, sumWidth, sumHeight) : { width: parentLayout.calculatedWidth - sumWidth };
            return contentSize;
        } else if (node.width === LAYOUT_PROP_TYPES.width.MATCH_CONTENT) {
            const contentSize = this.measureContentSize(indexMeta, node, parentLayout, sumWidth, sumHeight);
            return contentSize;
        } else if (node.width === LAYOUT_PROP_TYPES.width.PROPORTIONAL) {
            const contentSize = parentLayout.width === 'MATCH_CONTENT' ?
                this.measureContentSize(indexMeta, node, parentLayout, sumWidth, sumHeight) : { width: (parentLayout.calculatedWidth + node.diff) / (parentLayout.children[indexMeta.index].length) }; // FIXME children[index].length
            return contentSize;
        } else {
            return node;
        }
    }

    calculatedHeight(indexMeta, node, parentLayout, sumWidth, sumHeight) {
        if (node.height === LAYOUT_PROP_TYPES.height.FILL) {
            const contentSize = parentLayout.height === 'MATCH_CONTENT' ?
                this.measureContentSize(indexMeta, node, parentLayout, sumWidth, sumHeight) : { height: parentLayout.calculatedHeight - parentLayout.filledHeight };
            return contentSize;
        } else if (node.height === LAYOUT_PROP_TYPES.height.MATCH_CONTENT) {
            const contentSize = this.measureContentSize(indexMeta, node, parentLayout, sumWidth, sumHeight);
            return contentSize;
        } else if (node.height === LAYOUT_PROP_TYPES.height.PROPORTIONAL) {
            const contentSize = parentLayout.height === 'MATCH_CONTENT' ?
                this.measureContentSize(indexMeta, node, parentLayout, sumWidth, sumHeight) : { height: (parentLayout.calculatedHeight + node.diff) / (parentLayout.children.length) };
            return contentSize;
        } else {
            return node;
        }
    }

    measureContentSize(indexMeta, node, parentLayout, sumWidth, sumHeight) {
        if (node.children) {
            // #1. Iterate children and sum width/height => save in cache => how to save in cache? by parentLayout's wh key ==> consider padding and parent's wh
            // #2.
            // FIXME caching!
            // const cacheKey = `${parentLayout.calculatedWidth}*${parentLayout.calculatedHeight}`;
            // if (this.cache[cacheKey]) {
            //     return this.cacheKey[cacheKey];
            // }

            let maxWidth = 0;
            let maxHeight = 0;
            const childrenLayouts = [];
            for (let child of node.children) {
                const childLayout = this.getNodeLayout(child, node, 0, 0);
                maxWidth += childLayout.sumWidth;
                maxHeight += childLayout.sumHeight;
            }

            const contentSize = {
                childrenLayouts,
                width: maxWidth + node.calculatedPadding * 2,
                height: maxHeight + node.calculatedPadding * 2,
            };
            // this.cache[cacheKey] = contentSize;

            return contentSize;
        } else if (!node.children && node.title) {
            // #1. Multiply titleLength * titleSize => for width = shrink to max width considering padding => height = after calculating width, shrink to height if any considering padding.
            // #2.
            const titleSize = node.title.length * node.titleSize;


            const width = parentLayout.calculatedWidth ?
                Math.min(titleSize, parentLayout.calculatedWidth - node.calculatedPadding*2) : (titleSize + node.calculatedPadding*2);
            const height = parentLayout.calculatedHeight ?
                Math.min(titleSize, parentLayout.calculatedHeight - node.calculatedPadding*2) :
                    (
                        width === titleSize + node.calculatedPadding*2 ?
                            node.titleSize + node.calculatedPadding*2 :
                            node.calculatedPadding*2 + (Math.ceil(titleSize/width) * node.titleSize)
                    );

            return {
                childrenLayouts: [],
                width,
                height
            };
        } else if (!node.children && !node.title && node.calculatedPadding) {
            // #1. Width and height is just padding
            return {
                childrenLayouts: [],
                width: node.calculatedPadding,
                height: node.calculatedPadding,
            };
        }

        throw Error('No way to measure content: no text or children provided or fixed dimensions');
    }

    measureText(indexMeta, node, parentLayout, sumWidth, sumHeight) {}

}
