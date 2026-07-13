import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const managerDir = path.join(process.cwd(), 'manager');

// Ensure manager directory exists
if (!fs.existsSync(managerDir)) {
  fs.mkdirSync(managerDir, { recursive: true });
}

/**
 * Get all existing projects (databases)
 */
export function getProjects() {
  const files = fs.readdirSync(managerDir);
  return files
    .filter(f => f.endsWith('.sqlite') || f.endsWith('.db'))
    .map(f => {
      const name = f.replace(/\.(sqlite|db)$/, '');
      return { name, file: f };
    });
}

/**
 * Open a specific database
 */
export function getDb(projectName) {
  const safeName = projectName.replace(/[^a-zA-Z0-9_-]/g, '');
  const dbPath = path.join(managerDir, `${safeName}.sqlite`);
  return new Database(dbPath);
}

/**
 * Create a new database
 */
export function createProject(projectName) {
  const db = getDb(projectName);
  // Optional: create some default tables or metadata here if needed
  db.close();
  return { success: true, name: projectName };
}

/**
 * Get tables in a database
 */
export function getTables(projectName) {
  const db = getDb(projectName);
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name != '_pulsedb_metadata' AND name != '_pulsedb_scripts' AND name != '_pulsedb_script_logs' AND name != '_pulsedb_dashboards'").all();
  db.close();
  return tables.map(t => t.name);
}

function ensureMetadataTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _pulsedb_metadata (
      table_name TEXT,
      column_name TEXT,
      type_config TEXT,
      PRIMARY KEY (table_name, column_name)
    )
  `);
}

/**
 * Get columns for a table (with metadata)
 */
export function getColumns(projectName, tableName) {
  const db = getDb(projectName);
  ensureMetadataTable(db);
  const columns = db.pragma(`table_info("${tableName}")`);
  
  // fetch metadata
  const meta = db.prepare(`SELECT column_name, type_config FROM _pulsedb_metadata WHERE table_name = ?`).all(tableName);
  const metaMap = {};
  meta.forEach(m => metaMap[m.column_name] = JSON.parse(m.type_config));

  db.close();
  
  return columns.map(c => ({
    ...c,
    config: metaMap[c.name] || { type: c.type } // default to SQL type if no meta
  }));
}

/**
 * Set metadata for a column
 */
export function setColumnMeta(projectName, tableName, columnName, config) {
  const db = getDb(projectName);
  ensureMetadataTable(db);
  const stmt = db.prepare(`
    INSERT INTO _pulsedb_metadata (table_name, column_name, type_config) 
    VALUES (?, ?, ?) 
    ON CONFLICT(table_name, column_name) DO UPDATE SET type_config = excluded.type_config
  `);
  stmt.run(tableName, columnName, JSON.stringify(config));
  db.close();
}

/**
 * Create a table
 */
export function createTable(projectName, tableName, columns) {
  const db = getDb(projectName);
  // Basic validation to prevent SQL injection in table name
  if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
    throw new Error('Invalid table name');
  }
  
  let colDefs = [];
  if (columns && columns.length > 0) {
    colDefs = columns.map(c => `"${c.name}" ${c.type}`);
  } else {
    // Default column if none provided
    colDefs = ['"id" INTEGER PRIMARY KEY AUTOINCREMENT'];
  }

  const query = `CREATE TABLE "${tableName}" (${colDefs.join(', ')})`;
  db.exec(query);
  db.close();
  return { success: true };
}

/**
 * Add a column to a table
 */
export function addColumn(projectName, tableName, columnName, sqlColumnType, advancedConfig = null) {
  const db = getDb(projectName);
  if (!/^[a-zA-Z0-9_]+$/.test(tableName) || !/^[a-zA-Z0-9_]+$/.test(columnName)) {
    throw new Error('Invalid names');
  }
  db.exec(`ALTER TABLE "${tableName}" ADD COLUMN "${columnName}" ${sqlColumnType}`);
  
  if (advancedConfig) {
    ensureMetadataTable(db);
    const stmt = db.prepare(`INSERT INTO _pulsedb_metadata (table_name, column_name, type_config) VALUES (?, ?, ?)`);
    stmt.run(tableName, columnName, JSON.stringify(advancedConfig));
  }
  
  
  db.close();
  return { success: true };
}

/**
 * Drop a column
 */
export function dropColumn(projectName, tableName, columnName) {
  const db = getDb(projectName);
  if (!/^[a-zA-Z0-9_]+$/.test(tableName) || !/^[a-zA-Z0-9_]+$/.test(columnName)) {
    throw new Error('Invalid names');
  }
  db.exec(`ALTER TABLE "${tableName}" DROP COLUMN "${columnName}"`);
  db.close();
  return { success: true };
}

/**
 * Get records from a table with optional filter/sort
 */
export function getRecords(projectName, tableName, queryOptions = {}) {
  const db = getDb(projectName);
  if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
    throw new Error('Invalid table name');
  }
  
  let query = `SELECT * FROM "${tableName}"`;
  const params = [];
  
  // Basic filtering (e.g. { field: 'Status', operator: '=', value: 'Active' })
  if (queryOptions.filter && queryOptions.filter.field) {
    // Prevent SQL injection on field name by not allowing double quotes
    if (/^[^"]+$/.test(queryOptions.filter.field)) {
       const op = ['=', '!=', 'LIKE', '>', '<', '>=', '<='].includes(queryOptions.filter.operator) 
          ? queryOptions.filter.operator : '=';
       query += ` WHERE "${queryOptions.filter.field}" ${op} ?`;
       if (op === 'LIKE') {
         params.push(`%${queryOptions.filter.value}%`);
       } else {
         params.push(queryOptions.filter.value);
       }
    }
  }

  let orderBys = [];
  if (queryOptions.group && queryOptions.group.field) {
    if (/^[^"]+$/.test(queryOptions.group.field)) {
      orderBys.push(`"${queryOptions.group.field}" COLLATE NOCASE ASC`);
    }
  }

  if (queryOptions.sort && queryOptions.sort.field) {
    if (/^[^"]+$/.test(queryOptions.sort.field)) {
      const direction = queryOptions.sort.direction === 'DESC' ? 'DESC' : 'ASC';
      orderBys.push(`"${queryOptions.sort.field}" COLLATE NOCASE ${direction}`);
    }
  }

  if (orderBys.length > 0) {
    query += ` ORDER BY ${orderBys.join(', ')}`;
  }

  query += ` LIMIT 1000`;
  
  const records = db.prepare(query).all(...params);
  db.close();
  return records;
}

/**
 * Insert a record
 */
export function insertRecord(projectName, tableName, data) {
  const db = getDb(projectName);
  if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
    throw new Error('Invalid table name');
  }
  
  const keys = Object.keys(data);
  const values = Object.values(data);
  
  const placeholders = keys.map(() => '?').join(', ');
  const cols = keys.map(k => `"${k}"`).join(', ');
  
  const stmt = db.prepare(`INSERT INTO "${tableName}" (${cols}) VALUES (${placeholders})`);
  const info = stmt.run(values);
  db.close();
  return { success: true, lastInsertRowid: info.lastInsertRowid };
}

/**
 * Update a record
 */
export function updateRecord(projectName, tableName, id, data) {
  const db = getDb(projectName);
  if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
    throw new Error('Invalid table name');
  }
  const keys = Object.keys(data);
  const values = Object.values(data);
  
  const setCols = keys.map(k => `"${k}" = ?`).join(', ');
  
  const stmt = db.prepare(`UPDATE "${tableName}" SET ${setCols} WHERE id = ?`);
  const info = stmt.run([...values, id]);
  db.close();
  return { success: true, changes: info.changes };
}

/**
 * Delete a record
 */
export function deleteRecord(projectName, tableName, id) {
  const db = getDb(projectName);
  if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
    throw new Error('Invalid table name');
  }
  const stmt = db.prepare(`DELETE FROM "${tableName}" WHERE id = ?`);
  const info = stmt.run(id);
  db.close();
  return { success: true, changes: info.changes };
}

/**
 * Alter column type (SQLite workaround)
 */
export function alterColumnType(projectName, tableName, columnName, newType) {
  const db = getDb(projectName);
  if (!/^[a-zA-Z0-9_]+$/.test(tableName) || !/^[a-zA-Z0-9_]+$/.test(columnName)) {
    throw new Error('Invalid names');
  }
  
  db.transaction(() => {
    const columns = db.pragma(`table_info("${tableName}")`);
    
    // Create new table definition
    const newColDefs = columns.map(c => {
      let type = c.name === columnName ? newType : c.type;
      let pk = c.pk ? 'PRIMARY KEY' + (c.type === 'INTEGER' ? ' AUTOINCREMENT' : '') : '';
      return `"${c.name}" ${type} ${pk}`.trim();
    });

    const tempTableName = `${tableName}_temp_${Date.now()}`;
    
    // Create temp table
    db.exec(`CREATE TABLE "${tempTableName}" (${newColDefs.join(', ')})`);
    
    // Copy data
    const colNames = columns.map(c => `"${c.name}"`).join(', ');
    db.exec(`INSERT INTO "${tempTableName}" (${colNames}) SELECT ${colNames} FROM "${tableName}"`);
    
    // Drop old and rename new
    db.exec(`DROP TABLE "${tableName}"`);
    db.exec(`ALTER TABLE "${tempTableName}" RENAME TO "${tableName}"`);
  })();
  
  db.close();
  return { success: true };
}

/**
 * Reset Auto Increment (Config)
 */
export function resetAutoIncrement(projectName, tableName) {
  const db = getDb(projectName);
  if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
    throw new Error('Invalid table name');
  }
  // This will fail silently if sqlite_sequence doesn't have the table, which is fine
  try {
    db.exec(`DELETE FROM sqlite_sequence WHERE name='${tableName}'`);
  } catch(e) {
    // Ignore if sqlite_sequence doesn't exist
  }
  db.close();
  return { success: true };
}

function ensureScriptsTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _pulsedb_scripts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      trigger_type TEXT NOT NULL, -- 'MANUAL', 'ON_INSERT', or 'CRON'
      target_table TEXT,
      code TEXT NOT NULL,
      cron_interval TEXT, -- '15m', '30m', '1h', '2h', '4h', '8h', '12h', '24h', '1w', '1M'
      last_executed DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  db.exec(`
    CREATE TABLE IF NOT EXISTS _pulsedb_script_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      script_id INTEGER NOT NULL,
      executed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT NOT NULL, -- 'SUCCESS' or 'FAILED'
      logs TEXT NOT NULL
    )
  `);

  try {
    db.exec(`ALTER TABLE _pulsedb_scripts ADD COLUMN cron_interval TEXT`);
  } catch(e) {}
  try {
    db.exec(`ALTER TABLE _pulsedb_scripts ADD COLUMN last_executed DATETIME`);
  } catch(e) {}
}

export function getScripts(projectName) {
  const db = getDb(projectName);
  ensureScriptsTable(db);
  const scripts = db.prepare("SELECT * FROM _pulsedb_scripts ORDER BY created_at DESC").all();
  db.close();
  return scripts;
}

export function getScript(projectName, id) {
  const db = getDb(projectName);
  ensureScriptsTable(db);
  const script = db.prepare("SELECT * FROM _pulsedb_scripts WHERE id = ?").get(id);
  db.close();
  return script;
}

export function saveScript(projectName, scriptData) {
  const db = getDb(projectName);
  ensureScriptsTable(db);
  const { id, name, trigger_type, target_table, code, cron_interval } = scriptData;
  let result;
  if (id) {
    const stmt = db.prepare(`
      UPDATE _pulsedb_scripts 
      SET name = ?, trigger_type = ?, target_table = ?, code = ?, cron_interval = ?
      WHERE id = ?
    `);
    result = stmt.run(name, trigger_type, target_table, code, cron_interval, id);
  } else {
    const stmt = db.prepare(`
      INSERT INTO _pulsedb_scripts (name, trigger_type, target_table, code, cron_interval) 
      VALUES (?, ?, ?, ?, ?)
    `);
    result = stmt.run(name, trigger_type, target_table, code, cron_interval);
  }
  db.close();
  return { success: true, id: id || result.lastInsertRowid };
}

export function deleteScript(projectName, id) {
  const db = getDb(projectName);
  ensureScriptsTable(db);
  const stmt = db.prepare("DELETE FROM _pulsedb_scripts WHERE id = ?");
  stmt.run(id);
  db.prepare("DELETE FROM _pulsedb_script_logs WHERE script_id = ?").run(id);
  db.close();
  return { success: true };
}

export function getScriptLogs(projectName, scriptId) {
  const db = getDb(projectName);
  ensureScriptsTable(db);
  const logs = db.prepare("SELECT * FROM _pulsedb_script_logs WHERE script_id = ? ORDER BY executed_at DESC LIMIT 100").all(scriptId);
  db.close();
  return logs;
}

export function addScriptLog(projectName, scriptId, status, logsText) {
  const db = getDb(projectName);
  ensureScriptsTable(db);
  db.prepare("INSERT INTO _pulsedb_script_logs (script_id, status, logs) VALUES (?, ?, ?)").run(scriptId, status, logsText);
  db.close();
}

export function updateScriptLastExecuted(projectName, scriptId) {
  const db = getDb(projectName);
  ensureScriptsTable(db);
  db.prepare("UPDATE _pulsedb_scripts SET last_executed = CURRENT_TIMESTAMP WHERE id = ?").run(scriptId);
  db.close();
}

function ensureDashboardsTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _pulsedb_dashboards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      layout TEXT NOT NULL, -- JSON structure of widgets
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

export function getDashboards(projectName) {
  const db = getDb(projectName);
  ensureDashboardsTable(db);
  const dashboards = db.prepare("SELECT * FROM _pulsedb_dashboards ORDER BY created_at DESC").all();
  db.close();
  return dashboards.map(d => {
    try {
      return { ...d, layout: JSON.parse(d.layout) };
    } catch (e) {
      return { ...d, layout: [] };
    }
  });
}

export function saveDashboard(projectName, dashboardData) {
  const db = getDb(projectName);
  ensureDashboardsTable(db);
  const { id, name, layout } = dashboardData;
  let result;
  if (id) {
    const stmt = db.prepare(`
      UPDATE _pulsedb_dashboards 
      SET name = ?, layout = ?
      WHERE id = ?
    `);
    result = stmt.run(name, JSON.stringify(layout), id);
  } else {
    const stmt = db.prepare(`
      INSERT INTO _pulsedb_dashboards (name, layout) 
      VALUES (?, ?)
    `);
    result = stmt.run(name, JSON.stringify(layout));
  }
  db.close();
  return { success: true, id: id || result.lastInsertRowid };
}

export function deleteDashboard(projectName, id) {
  const db = getDb(projectName);
  ensureDashboardsTable(db);
  const stmt = db.prepare("DELETE FROM _pulsedb_dashboards WHERE id = ?");
  stmt.run(id);
  db.close();
  return { success: true };
}

