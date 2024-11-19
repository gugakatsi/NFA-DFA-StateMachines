export default class KonvaStorage {

    constructor() {
        this.idMap = {};
        this.mediaQueryMap = {}; // Saved queryId - screenRes, acts like cache as well
        this.mediaQueryPool = [];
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
