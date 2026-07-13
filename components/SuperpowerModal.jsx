'use client';
import { useState, useEffect } from 'react';
import { X, Play, Save, Trash2, Plus, Terminal, HelpCircle } from 'lucide-react';
import { useApp } from '@/lib/AppContext';

const TEMPLATES = {
  api_enrichment: {
    name: 'Actualizar métricas (API)',
    trigger_type: 'MANUAL',
    code: `// Ejemplo: Obtener registros, llamar a una API externa y actualizar campos
const records = await db.getRecords('Campaigns'); // Reemplaza por tu tabla
console.log(\`Procesando \${records.length} campañas...\\n\`);

for (const record of records) {
  if (!record.idCampaing) continue;
  
  console.log(\`Consultando API para Campaña ID: \${record.idCampaing}\`);
  try {
    // Reemplaza con tu endpoint de API real
    const res = await fetch(\`https://jsonplaceholder.typicode.com/posts/1\`);
    const data = await res.json();
    
    // Simulamos datos de respuesta de la API externa
    const reach = Math.floor(Math.random() * 5000) + 1000;
    const impressions = reach * (Math.floor(Math.random() * 4) + 2);
    
    // Actualizamos las columnas 'reach' e 'impressions' en la base de datos
    await db.updateRecord('Campaigns', record.id, {
      reach: reach,
      impressions: impressions
    });
    console.log(\`Fila ID \${record.id} actualizada. (Reach: \${reach}, Imp: \${impressions})\\n\`);
  } catch (err) {
    console.error(\`Error al procesar fila \${record.id}: \${err.message}\\n\`);
  }
}`
  },
  on_insert_validation: {
    name: 'Auto-calcular en Inserción (ON_INSERT)',
    trigger_type: 'ON_INSERT',
    code: `// Ejemplo de validación y cálculo al insertar registros
// El registro insertado está disponible en la variable global 'newRecord'
const row = newRecord;
console.log("Nuevo registro detectado en Sales:", row);

if (row.quantity <= 0) {
  console.warn("Cantidad inválida. Modificando a 1.");
  await db.updateRecord('Sales', row.id, { quantity: 1 });
}

// Auto-calcular total
const price = row.price || 0;
const qty = row.quantity > 0 ? row.quantity : 1;
const total = price * qty;

await db.updateRecord('Sales', row.id, { total: total });
console.log(\`Total auto-calculado: \$\${total} para venta ID \${row.id}\`);`
  },
  basic_loop: {
    name: 'Consultar registros (Básico)',
    trigger_type: 'MANUAL',
    code: `// Ejemplo básico para listar registros de una tabla en la consola
// Asegúrate de cambiar 'MyTable' por el nombre de tu tabla
const records = await db.getRecords('MyTable');
console.log("Registros encontrados:", records);`
  }
};

export default function SuperpowerModal({ project, tables, onClose, onSuccess }) {
  const { t } = useApp();
  const [scripts, setScripts] = useState([]);
  const [activeScript, setActiveScript] = useState(null);
  const [name, setName] = useState('');
  const [triggerType, setTriggerType] = useState('MANUAL');
  const [targetTable, setTargetTable] = useState('');
  const [code, setCode] = useState('');
  const [logs, setLogs] = useState([]);
  const [executing, setExecuting] = useState(false);
  const [showDocs, setShowDocs] = useState(false);
  const [testRecord, setTestRecord] = useState('{}'); // JSON string for simulating newRecord in ON_INSERT tests

  useEffect(() => {
    fetchScripts();
  }, [project]);

  const fetchScripts = async () => {
    try {
      const res = await fetch(`/api/projects/${project}/scripts`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setScripts(data);
        if (data.length > 0 && !activeScript) {
          selectScript(data[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load scripts', err);
    }
  };

  const selectScript = (script) => {
    setActiveScript(script);
    setName(script.name);
    setTriggerType(script.trigger_type);
    setTargetTable(script.target_table || '');
    setCode(script.code);
    setLogs([]);
    // Pre-fill testRecord with a sample based on the target table schema if ON_INSERT
    if (script.trigger_type === 'ON_INSERT') {
      setTestRecord(JSON.stringify({ id: 1, example_field: 'value' }, null, 2));
    }
  };

  const handleNewScript = () => {
    setActiveScript(null);
    setName('');
    setTriggerType('MANUAL');
    setTargetTable(tables[0] || '');
    setCode(`// Write your JavaScript code here
// Available APIs:
// - await db.getRecords('tableName', queryOptions)
// - await db.insertRecord('tableName', data)
// - await db.updateRecord('tableName', recordId, data)
// - await db.deleteRecord('tableName', recordId)
// - await fetch('https://api.example.com')
// - console.log('Message')

console.log("Hello from PulseDB Superpower!");
`);
    setLogs([]);
  };

  const handleSave = async () => {
    if (!name.trim() || !code.trim()) return;
    
    const payload = {
      name: name.trim(),
      trigger_type: triggerType,
      target_table: triggerType === 'ON_INSERT' ? targetTable : null,
      code: code.trim()
    };

    try {
      const url = activeScript 
        ? `/api/projects/${project}/scripts/${activeScript.id}`
        : `/api/projects/${project}/scripts`;
      
      const method = activeScript ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (data.success) {
        await fetchScripts();
        if (!activeScript) {
          // If it was a new script, select it
          const created = { id: data.id, ...payload };
          setActiveScript(created);
        } else {
          setActiveScript({ ...activeScript, ...payload });
        }
        alert(t('scriptSaved') || 'Script saved successfully!');
      }
    } catch (err) {
      alert('Error saving script: ' + err.message);
    }
  };

  const handleDelete = async () => {
    if (!activeScript) return;
    if (!confirm(t('confirmDeleteScript') || 'Are you sure you want to delete this script?')) return;

    try {
      const res = await fetch(`/api/projects/${project}/scripts/${activeScript.id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        setActiveScript(null);
        setName('');
        setCode('');
        setTriggerType('MANUAL');
        setTargetTable('');
        setLogs([]);
        await fetchScripts();
      }
    } catch (err) {
      alert('Error deleting script: ' + err.message);
    }
  };

  const handleRun = async () => {
    setExecuting(true);
    setLogs(['[SYSTEM] Executing script...']);

    // Parse testRecord for ON_INSERT scripts
    let contextParams = {};
    if (triggerType === 'ON_INSERT') {
      try {
        contextParams.newRecord = JSON.parse(testRecord || '{}');
        setLogs(prev => [...prev, '[SYSTEM] Using simulated newRecord: ' + JSON.stringify(contextParams.newRecord)]);
      } catch {
        setLogs(['[ERROR] El JSON del registro de prueba es inválido. Corrígelo antes de ejecutar.']);
        setExecuting(false);
        return;
      }
    }

    try {
      const res = await fetch(`/api/projects/${project}/scripts/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, contextParams })
      });
      const data = await res.json();
      
      if (data.logs) {
        setLogs(data.logs);
      }
      if (data.success) {
        setLogs(prev => [...prev, '[SYSTEM] Execution finished successfully.']);
        if (onSuccess) onSuccess();
      } else {
        setLogs(prev => [...prev, `[SYSTEM] Execution failed: ${data.error}`]);
      }
    } catch (err) {
      setLogs(prev => [...prev, `[SYSTEM] Error executing request: ${err.message}`]);
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 300,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backdropFilter: 'blur(4px)'
    }}>
      <div className="glass-panel" style={{ 
        width: '900px', 
        height: '650px', 
        backgroundColor: 'var(--bg-panel)', 
        borderRadius: '12px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{ 
          padding: '16px 24px', 
          borderBottom: '1px solid var(--border-color)', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          backgroundColor: 'rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-primary)' }} />
            <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>Superpower Scripts ({project})</h2>
            <button 
              onClick={() => setShowDocs(!showDocs)}
              className="btn" 
              style={{ padding: '4px 8px', marginLeft: '12px', fontSize: '12px', gap: '4px', background: showDocs ? 'var(--accent-primary)' : 'transparent', color: showDocs ? 'white' : 'var(--text-muted)' }}
            >
              <HelpCircle size={14} /> Docs
            </button>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        {/* Workspace Body */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left panel: scripts list */}
          <div style={{ 
            width: '220px', 
            borderRight: '1px solid var(--border-color)', 
            display: 'flex', 
            flexDirection: 'column', 
            backgroundColor: 'var(--bg-sidebar)',
            padding: '12px'
          }}>
            <button 
              className="btn btn-primary" 
              onClick={handleNewScript} 
              style={{ width: '100%', gap: '8px', marginBottom: '16px', justifyContent: 'center', fontSize: '13px' }}
            >
              <Plus size={14} /> {t('addScript') || 'New Script'}
            </button>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {scripts.map(s => (
                <button
                  key={s.id}
                  onClick={() => selectScript(s)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    backgroundColor: activeScript?.id === s.id ? 'rgba(47,129,247,0.15)' : 'transparent',
                    border: 'none',
                    color: activeScript?.id === s.id ? 'var(--accent-primary)' : 'var(--text-main)',
                    fontSize: '13px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    fontWeight: activeScript?.id === s.id ? 600 : 400,
                    transition: 'all 0.15s'
                  }}
                >
                  {s.name}
                  <span style={{ 
                    display: 'block', 
                    fontSize: '10px', 
                    color: 'var(--text-muted)', 
                    fontWeight: 400,
                    marginTop: '2px' 
                  }}>
                    {s.trigger_type === 'ON_INSERT' ? `On insert (${s.target_table})` : 'Manual'}
                  </span>
                </button>
              ))}
              {scripts.length === 0 && (
                <div style={{ textAlign: 'center', padding: '20px 10px', fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  {t('noScripts') || 'No scripts found'}
                </div>
              )}
            </div>
          </div>

          {/* Right panel: editor & console */}
          {showDocs ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', backgroundColor: 'var(--bg-dark)', padding: '32px', color: '#c9d1d9', fontSize: '14px', lineHeight: '1.6' }}>
              <h2 style={{ marginTop: 0, color: 'white', fontWeight: 500, fontSize: '20px' }}>📖 Documentación de Superpower</h2>
              <p style={{ color: 'var(--text-muted)' }}>Superpower te permite ejecutar scripts de JavaScript en el entorno del servidor para automatizar tareas, validar datos o conectar con APIs externas.</p>
              
              <h3 style={{ color: 'var(--accent-primary)', marginTop: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', fontWeight: 500 }}>Entorno de Ejecución</h3>
              <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li><code>db</code>: Objeto global para interactuar con la base de datos local de tu proyecto de PulseDB.</li>
                <li><code>fetch(url, options)</code>: Función estándar para realizar peticiones HTTP a APIs externas (REST, GraphQL, etc.).</li>
                <li><code>console</code>: Funciones <code>.log()</code>, <code>.warn()</code>, <code>.error()</code> que capturan la salida y la imprimen en el terminal de la interfaz.</li>
                <li><code>newRecord</code>: Variable especial que se inyecta <b>únicamente</b> en los scripts configurados como <code>ON_INSERT</code> (Al Insertar). Contiene el objeto JSON del registro que se acaba de crear, incluyendo su nuevo <code>id</code>.</li>
              </ul>

              <h3 style={{ color: 'var(--accent-primary)', marginTop: '32px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', fontWeight: 500 }}>API Base de Datos (`db`)</h3>
              
              <div style={{ marginBottom: '16px', backgroundColor: '#0d1117', padding: '16px', borderRadius: '8px', border: '1px solid #30363d' }}>
                <code style={{ color: '#79c0ff', display: 'block', marginBottom: '8px', fontSize: '15px' }}>await db.getRecords(tableName, queryOptions?)</code>
                <p style={{ margin: 0, fontSize: '13px', color: '#8b949e' }}>Obtiene registros de una tabla. <code>queryOptions</code> es un objeto opcional para filtrar, ordenar o agrupar la consulta:</p>
                <pre style={{ margin: '12px 0 0', backgroundColor: '#161b22', padding: '12px', borderRadius: '6px', fontSize: '13px', color: '#e6edf3' }}>
{`const options = {
  filter: { field: "Status", operator: "=", value: "Active" },
  sort: { field: "createdAt", direction: "DESC" }
};
const rows = await db.getRecords("Users", options);`}
                </pre>
              </div>

              <div style={{ marginBottom: '16px', backgroundColor: '#0d1117', padding: '16px', borderRadius: '8px', border: '1px solid #30363d' }}>
                <code style={{ color: '#79c0ff', display: 'block', marginBottom: '8px', fontSize: '15px' }}>await db.insertRecord(tableName, data)</code>
                <p style={{ margin: 0, fontSize: '13px', color: '#8b949e' }}>Inserta un nuevo registro. Retorna un objeto con <code style={{color: '#a5d6ff'}}>success: true</code> y el <code style={{color: '#a5d6ff'}}>lastInsertRowid</code> generado.</p>
                <pre style={{ margin: '12px 0 0', backgroundColor: '#161b22', padding: '12px', borderRadius: '6px', fontSize: '13px', color: '#e6edf3' }}>
{`const result = await db.insertRecord("Logs", { action: "Login", user: "Admin" });
console.log("Nuevo ID generado:", result.lastInsertRowid);`}
                </pre>
              </div>

              <div style={{ marginBottom: '16px', backgroundColor: '#0d1117', padding: '16px', borderRadius: '8px', border: '1px solid #30363d' }}>
                <code style={{ color: '#79c0ff', display: 'block', marginBottom: '8px', fontSize: '15px' }}>await db.updateRecord(tableName, id, data)</code>
                <p style={{ margin: 0, fontSize: '13px', color: '#8b949e' }}>Actualiza los campos especificados en <code>data</code> para el registro con el <code>id</code> provisto.</p>
                <pre style={{ margin: '12px 0 0', backgroundColor: '#161b22', padding: '12px', borderRadius: '6px', fontSize: '13px', color: '#e6edf3' }}>
{`await db.updateRecord("Campaigns", row.id, { reach: 5000, active: 1 });`}
                </pre>
              </div>

              <div style={{ marginBottom: '16px', backgroundColor: '#0d1117', padding: '16px', borderRadius: '8px', border: '1px solid #30363d' }}>
                <code style={{ color: '#79c0ff', display: 'block', marginBottom: '8px', fontSize: '15px' }}>await db.deleteRecord(tableName, id)</code>
                <p style={{ margin: 0, fontSize: '13px', color: '#8b949e' }}>Elimina permanentemente el registro especificado por su <code>id</code>.</p>
                <pre style={{ margin: '12px 0 0', backgroundColor: '#161b22', padding: '12px', borderRadius: '6px', fontSize: '13px', color: '#e6edf3' }}>
{`await db.deleteRecord("TempData", 45);`}
                </pre>
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: 'var(--bg-dark)' }}>
            {/* Toolbar fields */}
            <div style={{ 
              padding: '16px', 
              borderBottom: '1px solid var(--border-color)', 
              display: 'flex', 
              gap: '12px', 
              alignItems: 'center', 
              backgroundColor: 'var(--bg-panel)' 
            }}>
              <div style={{ flex: 1 }}>
                <input 
                  type="text" 
                  className="input-text" 
                  placeholder={t('scriptNamePlaceholder') || "Script name..."}
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                />
              </div>

              <div style={{ width: '180px' }}>
                <select 
                  className="input-text" 
                  defaultValue=""
                  onChange={e => {
                    const val = e.target.value;
                    if (val && TEMPLATES[val]) {
                      setCode(TEMPLATES[val].code);
                      setTriggerType(TEMPLATES[val].trigger_type);
                      setName(TEMPLATES[val].name);
                      e.target.value = '';
                    }
                  }}
                  style={{ border: '1px dashed var(--accent-primary)', color: 'var(--accent-primary)', fontWeight: 500 }}
                >
                  <option value="" disabled>📋 Cargar Plantilla...</option>
                  {Object.entries(TEMPLATES).map(([k, v]) => (
                    <option key={k} value={k}>{v.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ width: '130px' }}>
                <select 
                  className="input-text" 
                  value={triggerType} 
                  onChange={e => setTriggerType(e.target.value)}
                >
                  <option value="MANUAL">{t('manualTrigger') || 'Manual'}</option>
                  <option value="ON_INSERT">{t('onInsertTrigger') || 'On Insert'}</option>
                </select>
              </div>

              {triggerType === 'ON_INSERT' && (
                <div style={{ width: '130px' }}>
                  <select 
                    className="input-text" 
                    value={targetTable} 
                    onChange={e => setTargetTable(e.target.value)}
                  >
                    <option value="">Select Table...</option>
                    {tables.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              )}
            </div>

            {/* Code Textarea editor */}
            <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
              <textarea
                value={code}
                onChange={e => setCode(e.target.value)}
                style={{
                  flex: 1,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  outline: 'none',
                  backgroundColor: 'var(--bg-dark)',
                  color: '#e6edf3',
                  fontFamily: 'Consolas, Monaco, "Courier New", Courier, monospace',
                  fontSize: '13px',
                  padding: '16px',
                  resize: 'none',
                  lineHeight: '1.5',
                  tabSize: 2
                }}
                placeholder="// JavaScript goes here..."
              />
            </div>

            {/* Console section */}
            <div style={{ 
              borderTop: '1px solid var(--border-color)', 
              display: 'flex', 
              flexDirection: 'column',
              backgroundColor: '#090d13' 
            }}>

              {/* ON_INSERT: Test Record Panel */}
              {triggerType === 'ON_INSERT' && (
                <div style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'rgba(255,165,0,0.05)' }}>
                  <div style={{ 
                    padding: '6px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#d29922', fontWeight: 600 }}>
                      <span style={{ fontSize: '12px' }}>⚡</span>
                      newRecord de prueba <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(JSON que simula el registro insertado)</span>
                    </div>
                  </div>
                  <textarea
                    value={testRecord}
                    onChange={e => setTestRecord(e.target.value)}
                    spellCheck={false}
                    style={{
                      width: '100%',
                      height: '72px',
                      border: 'none',
                      outline: 'none',
                      backgroundColor: 'transparent',
                      color: '#e6edf3',
                      fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                      fontSize: '12px',
                      padding: '4px 16px 8px',
                      resize: 'none',
                      lineHeight: '1.5'
                    }}
                    placeholder='{"id": 1, "name": "Campaign A", "reach": 5000}'
                  />
                </div>
              )}
              {/* Console header */}
              <div style={{ 
                padding: '6px 16px', 
                borderBottom: '1px solid var(--border-color)', 
                backgroundColor: 'rgba(0,0,0,0.3)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
                  <Terminal size={12} />
                  <span>{t('consoleLog') || 'Console Output'}</span>
                </div>
                <button 
                  onClick={() => setLogs([])} 
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '10px', cursor: 'pointer' }}
                >
                  {t('clear') || 'Clear'}
                </button>
              </div>

              {/* Console logs list */}
              <div style={{ 
                flex: 1, 
                padding: '10px 16px', 
                overflowY: 'auto', 
                fontFamily: 'Consolas, Monaco, monospace', 
                fontSize: '11px', 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '4px',
                color: '#8b949e'
              }}>
                {logs.map((log, i) => {
                  let color = '#8b949e';
                  if (log.startsWith('[ERROR]') || log.startsWith('[RUNTIME ERROR]')) color = '#f85149';
                  else if (log.startsWith('[WARN]')) color = '#d29922';
                  else if (log.startsWith('[SYSTEM]')) color = 'var(--accent-primary)';
                  
                  return (
                    <div key={i} style={{ color, whiteSpace: 'pre-wrap' }}>
                      {log}
                    </div>
                  );
                })}
                {logs.length === 0 && (
                  <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '11px' }}>
                    Run the script to see terminal logs.
                  </div>
                )}
              </div>
            </div>

            {/* Action Bar */}
            <div style={{ 
              padding: '12px 16px', 
              borderTop: '1px solid var(--border-color)', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              backgroundColor: 'var(--bg-panel)' 
            }}>
              <div>
                {activeScript && (
                  <button 
                    className="btn" 
                    onClick={handleDelete} 
                    style={{ color: 'var(--danger)', border: 'none', backgroundColor: 'transparent', gap: '6px', fontSize: '13px' }}
                  >
                    <Trash2 size={14} /> {t('delete') || 'Delete'}
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="btn" 
                  onClick={handleRun} 
                  disabled={executing}
                  style={{ border: '1px solid var(--border-color)', backgroundColor: 'transparent', color: 'var(--accent-primary)', gap: '6px', fontSize: '13px' }}
                >
                  <Play size={14} fill="currentColor" /> {executing ? (t('running') || 'Running...') : (t('run') || 'Run Script')}
                </button>
                
                <button 
                  className="btn btn-primary" 
                  onClick={handleSave}
                  style={{ gap: '6px', fontSize: '13px' }}
                >
                  <Save size={14} /> {t('save') || 'Save'}
                </button>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
