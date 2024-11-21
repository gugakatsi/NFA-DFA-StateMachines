class KonvaMediaQueryExecutor {

  constructor() {
    this.cache = {};

    this.debuggerAttached = false;
  }

  execute(id, queries, screenResolution) {
    let value = null;

    if (this.debuggerAttached) console.log('this', JSON.stringify(queries), 'pid', id);

    for (let i = 0; i < queries.length; i++) {
      const res = queries[i].execute(id, screenResolution);
      if (this.debuggerAttached) console.log('res ->', res, 'for id', id);

      value = (res !== null && res !== undefined) ? res : value;
    }

    // disable debug if any
    this.debuggerAttached = false;

    return value;
  }

  attachDebugger() {
    this.debuggerAttached = true;
  }

}

export default KonvaMediaQueryExecutor;
