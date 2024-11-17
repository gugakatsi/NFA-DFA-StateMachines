class KonvaMediaQueryExecutor {

  constructor() {
    this.cache = {};

    this.debuggerAttached = false;
  }

  execute(mediaQueries, screenResolution) {
    const { queries, defaultValue } = mediaQueries;
    let value;
    for (let i = 0; i < queries.length; i++) {
      const res = queries[i].execute('generated-id', screenResolution);
      value = res === null ? (value || defaultValue) : res;

      if (this.debuggerAttached) console.log('value', queries[i].execute('generated-id', screenResolution));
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
