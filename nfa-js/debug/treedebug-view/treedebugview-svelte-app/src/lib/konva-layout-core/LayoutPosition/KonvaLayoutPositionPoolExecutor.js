class KonvaLayoutPositionPoolExecutor {
  constructor(storage, positionExecutor) {
    this.storage = storage;
    this.executor = positionExecutor;
  }

  executePool(screenRes) {
    // Update screen res for LayoutPosition
    this.executor.setDimension(screenRes.width, screenRes.height);

    // Cache and pool
    const cache = this.storage.layoutPositionMap;
    const pool = this.storage.layoutPositionPool;

    // Execute or get from cache
    // if (cache[screenRes.key]) return;
    if (!cache[screenRes.key]) cache[screenRes.key] = {};

    for (let i = 0; i < pool.length; i++) {
      const pos = pool[i];
      const coords = pos.fn();
      console.log('COORDS', coords, 'for', screenRes.key);
      cache[screenRes.key][pos.id] = coords;
    }
  }
}

export default KonvaLayoutPositionPoolExecutor;
