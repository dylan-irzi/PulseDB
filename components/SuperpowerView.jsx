'use client';
import { useState, useEffect } from 'react';
import { Play, Save, Trash2, Plus, Terminal, HelpCircle, History, BookOpen, Clock, Zap } from 'lucide-react';
import { useApp } from '@/lib/AppContext';

const CRON_INTERVALS = [
  { value: '15m', label: 'Cada 15 minutos' },
  { value: '30m', label: 'Cada 30 minutos' },
  { value: '1h', label: 'Cada 1 hora' },
  { value: '2h', label: 'Cada 2 horas' },
  { value: '4h', label: 'Cada 4 horas' },
  { value: '8h', label: 'Cada 8 horas' },
  { value: '12h', label: 'Cada 12 horas' },
  { value: '24h', label: 'Cada 24 horas' },
  { value: '1w', label: 'Cada 1 semana' },
  { value: '1M', label: 'Cada 1 mes' }
];

const TEMPLATES = {
  api_enrichment: {
    name: 'Actualizar métricas (API)',
    trigger_type: 'MANUAL',
    cron_interval: '',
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
    cron_interval: '',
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
  cron_report: {
    name: 'Reporte diario consolidado (CRON)',
    trigger_type: 'CRON',
    cron_interval: '24h',
    code: `// Ejemplo: Calcular estadísticas acumuladas cada 24 horas y guardarlas
console.log("Iniciando reporte cron consolidado...");
const campaigns = await db.getRecords('Campaigns');

let totalReach = 0;
let totalImpressions = 0;
for (const c of campaigns) {
  totalReach += (c.reach || 0);
  totalImpressions += (c.impressions || 0);
}

console.log(\`Métricas totales: Reach=\${totalReach}, Impresiones=\${totalImpressions}\`);
// Opcional: enviar webhook o guardar en tabla de historial/logs
// await fetch('https://api.myweb.com/webhook', { method: 'POST', body: JSON.stringify({ totalReach }) });`
  },
  basic_loop: {
    name: 'Consultar registros (Básico)',
    trigger_type: 'MANUAL',
    cron_interval: '',
    code: `// Ejemplo básico para listar registros de una tabla en la consola
// Asegúrate de cambiar 'MyTable' por el nombre de tu tabla
const records = await db.getRecords('MyTable');
console.log("Registros encontrados:", records);`
  }
};

export default function SuperpowerView({ project, tables }) {
  const { t } = useApp();
  const [scripts, setScripts] = useState([]);
  const [activeScript, setActiveScript] = useState(null);
  const [name, setName] = useState('');
  const [triggerType, setTriggerType] = useState('MANUAL');
  const [targetTable, setTargetTable] = useState('');
  const [cronInterval, setCronInterval] = useState('1h');
  const [code, setCode] = useState('');
  const [logs, setLogs] = useState([]);
  const [executing, setExecuting] = useState(false);

  // Tabs for output pane
  const [activeOutputTab, setActiveOutputTab] = useState('console'); // 'console' or 'history'
  const [historyLogs, setHistoryLogs] = useState([]);
  const [showDocs, setShowDocs] = useState(false);

  useEffect(() => {
    fetchScripts();
  }, [project]);

  useEffect(() => {
    if (activeScript && activeOutputTab === 'history') {
      fetchHistoryLogs();
    }
  }, [activeScript, activeOutputTab]);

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

  const fetchHistoryLogs = async () => {
    if (!activeScript) return;
    try {
      const res = await fetch(`/api/projects/${project}/scripts/${activeScript.id}/logs`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setHistoryLogs(data);
      }
    } catch (err) {
      console.error('Failed to load history logs', err);
    }
  };

  const selectScript = (script) => {
    setActiveScript(script);
    setName(script.name);
    setTriggerType(script.trigger_type);
    setTargetTable(script.target_table || '');
    setCronInterval(script.cron_interval || '1h');
    setCode(script.code);
    setLogs([]);
    setActiveOutputTab('console');
  };

  const handleNewScript = () => {
    setActiveScript(null);
    setName('');
    setTriggerType('MANUAL');
    setTargetTable(tables[0] || '');
    setCronInterval('1h');
    setCode(`// Escribe tu código JavaScript aquí
// Puedes usar la API db y fetch()
console.log("Hola desde Superpower!");
`);
    setLogs([]);
    setActiveOutputTab('console');
  };

  const handleSave = async () => {
    if (!name.trim() || !code.trim()) return;
    
    const payload = {
      name: name.trim(),
      trigger_type: triggerType,
      target_table: triggerType === 'ON_INSERT' ? targetTable : null,
      cron_interval: triggerType === 'CRON' ? cronInterval : null,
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
    setActiveOutputTab('console');

    try {
      const url = activeScript 
        ? `/api/projects/${project}/scripts/${activeScript.id}/execute`
        : `/api/projects/${project}/scripts/execute`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      const data = await res.json();
      
      if (data.logs) {
        setLogs(data.logs);
      }
      if (data.success) {
        setLogs(prev => [...prev, '[SYSTEM] Execution finished successfully.']);
        if (activeScript) fetchHistoryLogs();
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
    <div style={{ display: 'flex', flex: 1, height: '100%', overflow: 'hidden' }}>
      {/* Sidebar de scripts */}
      <div style={{ 
        width: '240px', 
        borderRight: '1px solid var(--border-color)', 
        display: 'flex', 
        flexDirection: 'column', 
        backgroundColor: 'var(--bg-sidebar)',
        padding: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Zap size={18} style={{ color: 'var(--accent-primary)' }} />
          <h2 style={{ fontSize: '15px', fontWeight: 600, margin: 0 }}>Superpower</h2>
        </div>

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
                padding: '10px 12px',
                borderRadius: '6px',
                backgroundColor: activeScript?.id === s.id ? 'rgba(47,129,247,0.12)' : 'transparent',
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
                marginTop: '4px' 
              }}>
                {s.trigger_type === 'ON_INSERT' ? `Al Insertar (${s.target_table})` : s.trigger_type === 'CRON' ? `CRON (${s.cron_interval})` : 'Manual'}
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

      {/* Editor & output */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: '#0d1117' }}>
        {/* Header bar */}
        <div style={{ 
          padding: '12px 20px', 
          borderBottom: '1px solid var(--border-color)', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          backgroundColor: 'var(--bg-panel)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-main)' }}>
              {activeScript ? activeScript.name : 'Crear Script'}
            </span>
          </div>
          <button 
            onClick={() => setShowDocs(!showDocs)}
            className="btn" 
            style={{ padding: '6px 12px', fontSize: '12px', gap: '4px', background: showDocs ? 'var(--accent-primary)' : 'transparent', color: showDocs ? 'white' : 'var(--text-muted)' }}
          >
            <BookOpen size={13} /> {showDocs ? 'Cerrar Docs' : 'Documentación'}
          </button>
        </div>

        {showDocs ? (
          <div style={{ flex: 1, overflowY: 'auto', padding: '32px', color: '#c9d1d9', fontSize: '14px', lineHeight: '1.6', backgroundColor: 'var(--bg-dark)' }}>
            <h2 style={{ marginTop: 0, color: 'white', fontWeight: 500, fontSize: '20px' }}>📖 Documentación de Superpower</h2>
            <p style={{ color: 'var(--text-muted)' }}>Superpower te permite ejecutar scripts de JavaScript en el entorno del servidor para automatizar tareas, validar datos o conectar con APIs externas.</p>
            
            <h3 style={{ color: 'var(--accent-primary)', marginTop: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', fontWeight: 500 }}>Entorno de Ejecución</h3>
            <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li><code>db</code>: Objeto global para interactuar con la base de datos local de tu proyecto.</li>
              <li><code>fetch(url, options)</code>: Función estándar para realizar peticiones HTTP a APIs externas.</li>
              <li><code>console</code>: Funciones <code>.log()</code>, <code>.warn()</code>, <code>.error()</code> que capturan la salida y la imprimen en el terminal inferior.</li>
              <li><code>newRecord</code>: Variable especial que se inyecta <b>únicamente</b> en los scripts configurados como <code>ON_INSERT</code> (Al Insertar). Contiene el registro creado.</li>
            </ul>

            <h3 style={{ color: 'var(--accent-primary)', marginTop: '32px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', fontWeight: 500 }}>API Base de Datos (`db`)</h3>
            
            <div style={{ marginBottom: '16px', backgroundColor: '#0d1117', padding: '16px', borderRadius: '8px', border: '1px solid #30363d' }}>
              <code style={{ color: '#79c0ff', display: 'block', marginBottom: '8px', fontSize: '15px' }}>await db.getRecords(tableName, queryOptions?)</code>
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
            </div>

            <div style={{ marginBottom: '16px', backgroundColor: '#0d1117', padding: '16px', borderRadius: '8px', border: '1px solid #30363d' }}>
              <code style={{ color: '#79c0ff', display: 'block', marginBottom: '8px', fontSize: '15px' }}>await db.updateRecord(tableName, id, data)</code>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Toolbar */}
            <div style={{ 
              padding: '16px 20px', 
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
                  placeholder={t('scriptNamePlaceholder') || "Nombre del script..."}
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
                      setCronInterval(TEMPLATES[val].cron_interval || '1h');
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

              <div style={{ width: '140px' }}>
                <select 
                  className="input-text" 
                  value={triggerType} 
                  onChange={e => setTriggerType(e.target.value)}
                >
                  <option value="MANUAL">Manual</option>
                  <option value="ON_INSERT">Al Insertar</option>
                  <option value="CRON">Cron (Programado)</option>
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

              {triggerType === 'CRON' && (
                <div style={{ width: '160px' }}>
                  <select 
                    className="input-text" 
                    value={cronInterval} 
                    onChange={e => setCronInterval(e.target.value)}
                  >
                    {CRON_INTERVALS.map(ci => <option key={ci.value} value={ci.value}>{ci.label}</option>)}
                  </select>
                </div>
              )}
            </div>

            {/* Code Editor */}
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
                  backgroundColor: '#0d1117',
                  color: '#e6edf3',
                  fontFamily: 'Consolas, Monaco, monospace',
                  fontSize: '13px',
                  padding: '20px',
                  resize: 'none',
                  lineHeight: '1.5',
                  tabSize: 2
                }}
                placeholder="// Escribe tu código JS aquí..."
              />
            </div>

            {/* Output pane (Terminal console + Execution History logs) */}
            <div style={{ 
              height: '220px', 
              borderTop: '1px solid var(--border-color)', 
              display: 'flex', 
              flexDirection: 'column',
              backgroundColor: '#070a0e' 
            }}>
              {/* Output tabs header */}
              <div style={{ 
                padding: '0 16px', 
                borderBottom: '1px solid var(--border-color)', 
                backgroundColor: 'rgba(0,0,0,0.3)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: '36px'
              }}>
                <div style={{ display: 'flex', gap: '16px', height: '100%' }}>
                  <button
                    onClick={() => setActiveOutputTab('console')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      borderBottom: activeOutputTab === 'console' ? '2px solid var(--accent-primary)' : 'none',
                      color: activeOutputTab === 'console' ? 'white' : 'var(--text-muted)',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '0 4px'
                    }}
                  >
                    <Terminal size={12} />
                    <span>Consola de Salida</span>
                  </button>
                  {activeScript && (
                    <button
                      onClick={() => setActiveOutputTab('history')}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        borderBottom: activeOutputTab === 'history' ? '2px solid var(--accent-primary)' : 'none',
                        color: activeOutputTab === 'history' ? 'white' : 'var(--text-muted)',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '0 4px'
                      }}
                    >
                      <History size={12} />
                      <span>Historial de Ejecuciones (Logs)</span>
                    </button>
                  )}
                </div>
                {activeOutputTab === 'console' ? (
                  <button 
                    onClick={() => setLogs([])} 
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '10px', cursor: 'pointer' }}
                  >
                    {t('clear') || 'Clear'}
                  </button>
                ) : (
                  <button 
                    onClick={fetchHistoryLogs} 
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
                  >
                    <Clock size={10} /> Refrescar
                  </button>
                )}
              </div>

              {/* Output view container */}
              <div style={{ flex: 1, padding: '12px 16px', overflowY: 'auto', fontFamily: 'Consolas, Monaco, monospace', fontSize: '12px' }}>
                {activeOutputTab === 'console' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: '#8b949e' }}>
                    {logs.map((log, i) => {
                      let color = '#8b949e';
                      if (log.startsWith('[ERROR]') || log.startsWith('[RUNTIME ERROR]')) color = '#f85149';
                      else if (log.startsWith('[WARN]')) color = '#d29922';
                      else if (log.startsWith('[SYSTEM]')) color = 'var(--accent-primary)';
                      return <div key={i} style={{ color, whiteSpace: 'pre-wrap' }}>{log}</div>;
                    })}
                    {logs.length === 0 && (
                      <div style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        Presiona "Ejecutar Script" para ver los logs de consola.
                      </div>
                    )}
                  </div>
                )}

                {activeOutputTab === 'history' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {historyLogs.map(hl => (
                      <div key={hl.id} style={{ 
                        padding: '10px', 
                        borderRadius: '6px', 
                        backgroundColor: '#161b22', 
                        border: '1px solid #30363d',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                          <span style={{ 
                            padding: '2px 6px', 
                            borderRadius: '4px', 
                            backgroundColor: hl.status === 'SUCCESS' ? 'rgba(46,160,67,0.15)' : 'rgba(248,81,73,0.15)',
                            color: hl.status === 'SUCCESS' ? '#3fb950' : '#f85149',
                            fontWeight: 600 
                          }}>
                            {hl.status}
                          </span>
                          <span style={{ color: 'var(--text-muted)' }}>{new Date(hl.executed_at + ' UTC').toLocaleString()}</span>
                        </div>
                        <div style={{ color: '#e6edf3', whiteSpace: 'pre-wrap', fontSize: '11px', maxHeight: '100px', overflowY: 'auto', backgroundColor: '#0d1117', padding: '6px', borderRadius: '4px' }}>
                          {hl.logs || '(Sin logs de salida)'}
                        </div>
                      </div>
                    ))}
                    {historyLogs.length === 0 && (
                      <div style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        No hay logs de ejecuciones guardadas para este script.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div style={{ 
              padding: '12px 20px', 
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
                    <Trash2 size={14} /> Eliminar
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
                  <Play size={14} fill="currentColor" /> {executing ? 'Ejecutando...' : 'Ejecutar Script'}
                </button>
                
                <button 
                  className="btn btn-primary" 
                  onClick={handleSave}
                  style={{ gap: '6px', fontSize: '13px' }}
                >
                  <Save size={14} /> Guardar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
