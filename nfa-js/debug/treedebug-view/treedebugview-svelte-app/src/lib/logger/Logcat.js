class Logcat {
  constructor() {
    if (Logcat.instance) {
      return Logcat.instance;
    }

    this.allLogs = [];
    this.categoryLogs = {};
    Logcat.instance = this;

    return this;
  }

  printLogs(n = this.allLogs.length) {
    console.log(this.allLogs.slice(-n).join("\n"));
  }

  printCategoryLogs(filters = []) {
    filters.forEach(filter => {
      if (this.categoryLogs[filter]) {
        console.log(`Logs for ${filter}:`);
        console.log(this.categoryLogs[filter].join("\n"));
      } else {
        console.log(`No logs for category: ${filter}`);
      }
    });
  }

  addToLogs(log) {
    const timestamp = new Date().toISOString();
    const formattedLog = `[${timestamp}] ${log}`;
    this.allLogs.push(formattedLog);
  }

  addToCategoryLogs(log, filter) {
    if (!this.categoryLogs[filter]) {
      this.categoryLogs[filter] = [];
    }
    const timestamp = new Date().toISOString();
    const formattedLog = `[${timestamp}] ${log}`;
    this.categoryLogs[filter].push(formattedLog);
    this.addToLogs(`Category (${filter}): ${log}`); // Also add to general logs
  }

  clearLogs() {
    this.allLogs = [];
  }

  clearCategoryLogs(filters = []) {
    filters.forEach(filter => {
      if (this.categoryLogs[filter]) {
        delete this.categoryLogs[filter];
      }
    });
  }

  saveLogsToFile(filename = "logs.txt") {
    const data = this.allLogs.join("\n");
    if (this._isBrowser()) {
      const blob = new Blob([data], { type: "text/plain" });
      this._downloadFile(blob, filename);
    } else {
      this._saveFileNode(data, filename);
    }
  }

  saveCategoryLogsToFile() {
    for (const [filter, logs] of Object.entries(this.categoryLogs)) {
      const data = logs.join("\n");
      if (this._isBrowser()) {
        const blob = new Blob([data], { type: "text/plain" });
        this._downloadFile(blob, `${filter}_logs.txt`);
      } else {
        this._saveFileNode(data, `${filter}_logs.txt`);
      }
    }
  }

  _downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  _saveFileNode(data, filename) {
    const fs = import('fs');
    console.log('FS', JSON.stringify(fs));
    fs.writeFileSync(filename, data, { encoding: 'utf8' });
    console.log(`File saved to ${filename}`);
  }

  _isBrowser() {
    return typeof window !== "undefined" && typeof window.document !== "undefined";
  }
}

const logcat = new Logcat();
export default logcat;
