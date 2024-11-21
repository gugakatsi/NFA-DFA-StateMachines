class KonvaMediaQueryPoolExecutor {

  constructor(mediaQueryExecutor, konvaStorage) {
    this.queryExectur = mediaQueryExecutor;
    this.storage = konvaStorage;
  }

  executePool(screenRes) {
    const pool = this.storage.mediaQueryPool;
    const cache = this.storage.mediaQueryMap;

    if (cache[screenRes.key]) return;
    if (!cache[screenRes.key]) cache[screenRes.key] = {};

    for (let i = 0; i < pool.length; i++) {
      const mediaQuery = pool[i];
      // this.queryExectur.attachDebugger();
      cache[screenRes.key][mediaQuery.id] = this.queryExectur.execute(
        mediaQuery.id,
        mediaQuery.type === 'mediaQueryGroup' ? mediaQuery.queries : [ mediaQuery ],
        screenRes
      );
    }
  }

}

export default KonvaMediaQueryPoolExecutor;
