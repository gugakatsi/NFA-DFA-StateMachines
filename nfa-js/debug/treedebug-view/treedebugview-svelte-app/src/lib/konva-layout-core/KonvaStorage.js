export default class KonvaStorage {

    constructor() {
        this.layoutIdMap = {};
        this.mediaQueryMap = {}; // Saved queryId - screenRes, acts like cache as well
        this.mediaQueryPool = [];
        this.layoutPositionMap = {};
        this.layoutPositionPool = [];
    }

    addToLayoutPositionPool(position) {
        this.layoutPositionPool.push(position);
    }

    addToMediaQueryPool(mediaQuery) {
        this.mediaQueryPool.push(mediaQuery);
    }

    getFromIdMap() {}

    getFromMediaQueryMap() {}

    clearIdMap() {}

    clearMediaQueryMap() {}

    clearMediaQueryPool() {}

}
