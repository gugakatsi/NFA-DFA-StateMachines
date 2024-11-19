class KonvaMediaQueryPoolExecutor {

  constructor(mediaQueryExecutor, konvaStorage) {
    this.queryExecturo = mediaQueryExecutor;
    this.storage = konvaStorage;
  }

  executePool(screenRes) {
    const pool = this.storage.mediaQueryPool;
    const cache = this.storage.mediaQueryMap;

    if (cache[screenRes]) return;
    if (!cache[screenRes]) cache[screenRes] = {};

    for (let i = 0; i < pool.length; i++) {
      const mediaQuery = pool[i];
      cache[screenRes][mediaQuery.id] = this.queryExecturo.execute(mediaQuery.id, mediaQuery);
    }
  }

}

export default KonvaMediaQueryPoolExecutor;
