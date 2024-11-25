import KonvaLifeCycle from "./KonvaLifecycle";

// TODO: ada support for Line, Arrow, Text props
export default class KonvaLayout extends KonvaLifeCycle {

    constructor(layout, layoutBuilder) {
        super();

        this.layout = layout;
        this.layoutBuilder = layoutBuilder;
    }

    initRoot(layout) {
        const {
            attrs,
            type,
            id,
            children,
            height,
            width,
            x,
            y,
        } = layout;

        this.attrs = attrs || {};
        this.id = id;
        this.type = type;
        this.children = children || [];
        this.height = typeof height === 'function' ? height() : height;
        this.width = typeof width === 'function' ? width() : width;
        this.x = typeof x === 'function' ? x() : x;
        this.y = typeof y === 'function' ? y() : y;
        this.midX = undefined;
        this.midY = undefined;

        // For layout building
        this.builtChildren = [];
        this.filledHeight = 0;
        this.filledWidth = {};
        this.measuredHeight = 0;

        // If fixed dimensions set calculated W,H
        this.calculatedWidth = typeof this.width === 'number' ? this.width : undefined;
        this.calculatedHeight = typeof this.height === 'number' ? this.height : undefined;
    }

    // FIXME handle recalcs?
    setCoords(x = this.x, y = this.y) {
        this.x = x;
        this.y = y;
    }

    setDimensions(w = this.width, h = this.height) {
        this.width = w;
        this.height = h;
    }

    setChildren(children) {
        this.children = children;
    }

    sanitizeLayout() {}

    // LifeCycle
    onCreate() {
        this.initRoot(this.layout);
        this.calculateChildrenLayout(this.children);
    }

    onUpdate() {
        this.initRoot(this.layout);
        this.calculateChildrenLayout(this.children);
    }

    onLayoutUpdate() {
        this.initRoot(this.layout);
        this.calculateChildrenLayout(this.children);
    }

    onVisiblityChange() {
        this.initRoot(this.layout);
        this.calculateChildrenVisibility(this.children);
    }

    onDestroy() {
        this.destroyChildren(this.children);
    }

    // Props/Funcs
    destroyChildren(children) {}

    calculateChildrenLayout(children) {
        let dynamicHeight = 0;
        let dynamicWidth = 0;

        for (let i = 0; i < children.length; i++) {
            const child = children[i];
            const {
                childrenLayout,
                sumWidth,
                sumHeight,
                maxHeight,
                minHeight,
                totalWidth,
                minWidth,
                maxWidth,
            } = this.layoutBuilder.getNodeLayout(i, child, {
                id: this.id,
                x: this.x,
                y: this.y,
                children: this.children,
                width: this.width,
                height: this.height,
                calculatedWidth: this.calculatedWidth,
                calculatedHeight: this.calculatedHeight,
                filledWidth: this.filledWidth,
                filledHeight: this.filledHeight,
                measuredHeight: this.measuredHeight,
            });

            this.filledWidth[i] = (this.filledWidth[i] || 0) + sumWidth;
            this.filledHeight += sumHeight;
            this.measuredHeight += maxHeight;

            this.builtChildren[i] = childrenLayout;

            dynamicHeight += maxHeight;
            if (totalWidth > dynamicWidth) dynamicWidth = totalWidth;
        }

        // console.log('Built children', this.builtChildren);

        // If not calculated in the begging
        // Height = Sum of row heights (each_row's maxHeight)
        if (!this.calculatedHeight) {
            this.calculatedHeight = dynamicHeight;
        }
        // Width = maxWidth of rows
        if (!this.calculatedWidth) {
            this.calculatedWidth = dynamicWidth;
        }
    }

    calculateChildrenVisibility(children) {}

}

