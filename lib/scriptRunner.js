import vm from 'vm';
import { getRecords, insertRecord, updateRecord, deleteRecord } from './db';

/**
 * Runs a user-defined JS script inside a secure VM context.
 * 
 * @param {string} projectName The project database name
 * @param {string} code The JS code to execute
 * @param {object} contextParams Optional extra variables (e.g. { newRecord: { ... } })
 * @returns {Promise<{ success: boolean, logs: string[], error: string | null }>}
 */
export async function runScript(projectName, code, contextParams = {}) {
  const logs = [];
  
  // Custom console mapping
  const customConsole = {
    log: (...args) => {
      logs.push(args.map(arg => typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)).join(' '));
    },
    error: (...args) => {
      logs.push('[ERROR] ' + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)).join(' '));
    },
    warn: (...args) => {
      logs.push('[WARN] ' + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)).join(' '));
    }
  };

  // Wrapped DB operations for the specific project
  const dbContext = {
    getRecords: (tableName, queryOptions = {}) => {
      return getRecords(projectName, tableName, queryOptions);
    },
    insertRecord: (tableName, data) => {
      return insertRecord(projectName, tableName, data);
    },
    updateRecord: (tableName, id, data) => {
      return updateRecord(projectName, tableName, id, data);
    },
    deleteRecord: (tableName, id) => {
      return deleteRecord(projectName, tableName, id);
    }
  };

  const sandbox = {
    console: customConsole,
    db: dbContext,
    fetch: global.fetch,
    URL: global.URL,
    URLSearchParams: global.URLSearchParams,
    ...contextParams // Inject parameters like newRecord
  };

  try {
    // If the code is asynchronous, we run it inside an async IIFE wrapper so we can await it
    const wrappedCode = `
      (async () => {
        ${code}
      })()
    `;

    const script = new vm.Script(wrappedCode);
    const context = vm.createContext(sandbox);
    
    // Execute and await the promise returned by the async IIFE
    await script.runInContext(context, { timeout: 10000 }); // 10s execution timeout

    return {
      success: true,
      logs,
      error: null
    };
  } catch (err) {
    logs.push(`[RUNTIME ERROR] ${err.message}`);
    return {
      success: false,
      logs,
      error: err.message
    };
  }
}
