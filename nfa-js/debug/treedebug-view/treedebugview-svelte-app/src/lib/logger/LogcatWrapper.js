// TODO handle static methods as well
import logcat from "./Logcat.js";

const logcatWrapper = (obj) => {
  // if (import.meta.env.MODE !== 'development') {
  //   console.log("Not running in development mode, so skipping logcat");
  //   return;
  // }

  Object.getOwnPropertyNames(Object.getPrototypeOf(obj))
    .filter((key) => typeof obj[key] === "function" && key !== "constructor") // Exclude the constructor
    .forEach((methodName) => {
      const originalMethod = obj[methodName];
      obj[methodName] = function (...args) {
        const start = performance.now();
        const result = originalMethod.apply(this, args);
        const end = performance.now();

        const ctxLog = `Context: ${JSON.stringify(this)}`;
        const executionLog = `${methodName} executed in ${end - start}ms`;
        const argsLog = `Calling ${methodName} with arguments: ${JSON.stringify(args)}`;
        const resLog = `${methodName} returned: ${JSON.stringify(result)}`;
        logcat.addToCategoryLogs(ctxLog, 'Context');
        logcat.addToLogs(argsLog);
        logcat.addToLogs(resLog);
        logcat.addToLogs(executionLog);

        return result;
      };
    });
};

export default logcatWrapper;

