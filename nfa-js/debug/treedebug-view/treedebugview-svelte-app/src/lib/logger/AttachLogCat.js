class AttachLogCat {
  constructor() {
    this.debuggerAttached = null; // { 'all': false, 'someMethod': true }
  }

  setLogcat(attachMeta) {
    this.debuggerAttached = attachMeta;
  }

  // Executes FN
  isAllDebugEnabled(args) {
    return this.debuggerAttached && this.debuggerAttached['all'] && this.debuggerAttached['all'](args);
  }

  isKeyInDebugEnabled(key, args) {
    return this.debuggerAttached && this.debuggerAttached[key] && this.debuggerAttached[key](args);
  }

}

export default AttachLogCat;
