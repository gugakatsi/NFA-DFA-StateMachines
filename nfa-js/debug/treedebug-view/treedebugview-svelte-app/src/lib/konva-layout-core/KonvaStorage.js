export default class KonvaStorage {

    constructor() {
        this.layoutIdMap = {};
        this.mediaQueryMap = {}; // Saved queryId - screenRes, acts like cache as well
        this.mediaQueryPool = [];
        this.layoutPositionMap = {};
        this.layoutPositionPool = [];
    }

    addToLayoutMap(layoutObj) {
        if (!layoutObj.id) throw Error('Storage error adding to layoutMap: no id');
        this.layoutIdMap[layoutObj.id] = layoutObj;
    }

    addToLayoutPositionPool(position) {
        this.layoutPositionPool.push(position);
    }

    addToMediaQueryPool(mediaQuery) {
        this.mediaQueryPool.push(mediaQuery);
    }

    getFromIdMap(id) {
        return this.layoutIdMap[id];
    }

    getFromMediaQueryMap() {}

    clearIdMap() {}

    clearMediaQueryMap() {}

    clearMediaQueryPool() {}

}
