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
    const blob = new Blob([this.allLogs.join("\n")], { type: "text/plain" });
    this._downloadFile(blob, filename);
  }

  saveCategoryLogsToFile() {
    for (const [filter, logs] of Object.entries(this.categoryLogs)) {
      const blob = new Blob([logs.join("\n")], { type: "text/plain" });
      this._downloadFile(blob, `${filter}_logs.txt`);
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
}

const logcat = new Logcat();
export default logcat;
