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

        this.screenRes = screenRes;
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
        this.lu = new KonvaLayoutUnit(16);

        // For rendering
        this.rawLayout = [];
        this.renderedLayout = [];
        this.renderingBatch = [];
    }

    setMeta(meta) {
        const {
            screenRes,
        } = meta;

        this.screenRes = screenRes;
    }

    // Zoom, Pan
    setZoomLevel(level) {
        this.zoomLevel = level;
    }

    getZoomLevel() {
        return this.zoomLevel;
    }

    setCanvasPosition(x, y) {
        this.setCanvasPosition({ x, y });
    }

    getCanvasPosition() {
        return this.canvasPosition;
    }

    // Layout objects
    findLayoutById(id) {
        return this.storage.getFromIdMap(id);
    }

    addLayoutToStorage(layoutObj) {
        this.storage.addToLayoutMap(layoutObj);
    }

    addToLayout(layoutObj) {
        this.rawLayout.push(layoutObj);
    }

    // Rendering
    buildLayout() {
        this.rawLayout.forEach((rawLayout) => {
            rawLayout.onCreate();
        });
    }

    render() {
        if (this.renderingBatch.length < 1) return;
        this.renderer.setPool(this.renderingBatch);
        const renderedPool = this.renderer.renderPool();
        renderedPool.forEach((renderedLayoutObj) => {
           this.addLayoutToStorage(renderedLayoutObj);
        });

        // Merge
        this.renderedLayout = [
          ...this.renderedLayout,
          ...renderedPool,
        ];

        // clear up
        this.rawLayout = [];
        this.renderingBatch = [];
    }

    // initial, create objects, assets etc...
    onCreate() {
        // Executes @mediaQuery, @positions...
        this.mediaQueryPoolExecutor.executePool(this.screenRes);
        this.layoutPositionPoolExecutor.executePool(this.screenRes);
        // Calculate layout
        this.buildLayout();
        // Render
        this.renderingBatch = this.rawLayout;
        this.render();
    }

    // called on: layout update (window resize etc) or manually triggered by xyz for example: zoomIn/Out...
    onUpdate() {
        // Executes @mediaQuery, @positions...
        this.mediaQueryPoolExecutor.executePool(this.screenRes);
        this.layoutPositionPoolExecutor.executePool(this.screenRes);
        // FIXME: possible bug?
        this.buildLayout();
        // Render
        this.renderingBatch = this.rawLayout;
        this.render();
    }

    onDestroy() {}

    // removing all objects , including stage
    destroy() {}

    // clearing stage's all objects
    clear() {}

    // pauses konva's objs
    pause() {}

    // resumes konva's objs
    resume() {}

}
