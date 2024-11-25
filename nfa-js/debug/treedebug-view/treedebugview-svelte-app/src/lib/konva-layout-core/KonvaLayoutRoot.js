import KonvaLifeCycle from "./KonvaLifecycle.js";
import KonvaStorage from "./KonvaStorage.js";
import KonvaLayoutBuilder from "./KonvaLayoutBuilder.js";
import KonvaMediaQueryBuilder from "./MediaQuery/KonvaMediaQueryBuilder.js";
import KonvaMediaQueryGroup from "./MediaQuery/KonvaMediaQueryGroup.js";
import KonvaMediaQueryExecutor from "./MediaQuery/KonvaMediaQueryExecutor.js";
import KonvaMediaQueryPoolExecutor from "./MediaQuery/KonvaMediaQueryPoolExecutor.js";
import KonvaLayoutDirs from "./LayoutPosition/KonvaLayoutDirs.js";
import KonvaLayoutPosition from "./LayoutPosition/KonvaLayoutPosition.js";
import KonvaLayoutPositionPoolExecutor from "./LayoutPosition/KonvaLayoutPositionPoolExecutor.js";
import KonvaLayoutUnit from "./KonvaLayoutUnit.js";

export default class KonvaLayoutRoot extends KonvaLifeCycle {

    constructor(meta, renderer) {
        super();

        this.renderer = renderer;
        this.init(meta);
    }

    init(meta) {
        const {
            screenRes,
        } = meta;

        this.isPaused = false;
        this.cycleMeta = {};

        this.zoomLevel = 1;
        this.canvasPosition = { x: 0, y: 0 };

        this.storage = new KonvaStorage();
        this.layoutBuilder = new KonvaLayoutBuilder();
        this.mediaQueryBuilder = new KonvaMediaQueryBuilder();
        this.mediaQueryGroup = new KonvaMediaQueryGroup(this.storage);
        this.mediaQueryExecutor = new KonvaMediaQueryExecutor();
        this.mediaQueryPoolExecutor = new KonvaMediaQueryPoolExecutor(this.mediaQueryExecutor, this.storage);
        this.layoutDirs = new KonvaLayoutDirs();
        this.layoutPosition = new KonvaLayoutPosition(screenRes.width, screenRes.height, this.layoutDirs, this.storage);
        this.layoutPositionPoolExecutor = new KonvaLayoutPositionPoolExecutor(this.storage, this.layoutPosition);
        this.lu = new KonvaLayoutUnit(12);

        // For rendering
        this.renderingBatch = [];
    }

    // Zoom, Pan
    setZoomLevel(level) {
        this.zoomLevel = level;
    }

    getZoomLevel() {
        return this.zoomLevel;
    }

    setCanvasPosition(x, y) {
        this.setCanvasPosition({x, y});
    }

    getCanvasPosition() {
        return this.canvasPosition;
    }

    // Layout objects
    findLayoutById(id) {
        return this.storage.getFromIdMap(id);
    }

    addToLayout(layoutObj) {
        this.renderingBatch.push(layoutObj);
    }

    // Rendering
    buildLayout() {}

    render() {}

    // initial, create objects, assets etc...
    create() {}

    // called on: layout update (window resize etc) or manually triggered by xyz for example: zoomIn/Out...
    update() {}

    // removing all objects , including stage
    destroy() {}

    // clearing stage's all objects
    clear() {}

    // pauses konva's objs
    pause() {}

    // resumes konva's objs
    resume() {}

}
