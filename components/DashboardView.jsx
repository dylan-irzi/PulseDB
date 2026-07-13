'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, LayoutDashboard, Database, CheckCircle, BarChart3, TrendingUp, X, Settings } from 'lucide-react';
import { useApp } from '@/lib/AppContext';

export default function DashboardView({ project, tables }) {
  const { t } = useApp();
  const [dashboards, setDashboards] = useState([]);
  const [activeDashboard, setActiveDashboard] = useState(null);
  const [dashboardName, setDashboardName] = useState('');
  
  // Widget editor state
  const [showWidgetModal, setShowWidgetModal] = useState(false);
  const [editingWidgetIdx, setEditingWidgetIdx] = useState(null); // null = new, index = edit
  
  // Widget config form state
  const [wName, setWName] = useState('');
  const [wType, setWType] = useState('kpi'); // 'kpi', 'chart_bar', 'chart_line', 'compliance'
  const [wTable, setWTable] = useState('');
  const [wColumn, setWColumn] = useState('');
  const [wOperation, setWOperation] = useState('SUM'); // 'SUM', 'AVG', 'COUNT'
  const [wGroupBy, setWGroupBy] = useState(''); // For charts
  const [wFilterCol, setWFilterCol] = useState('');
  const [wFilterOp, setWFilterOp] = useState('LIKE'); // 'LIKE', '=', '>', '<'
  const [wFilterVal, setWFilterVal] = useState('');
  const [wTargetVal, setWTargetVal] = useState(100000); // For compliance
  const [wSize, setWSize] = useState('1'); // Widget size: 1, 2, 3
  const [wHeight, setWHeight] = useState('md'); // Widget height: sm, md, lg

  // Dashboard rename state
  const [renamingDashboardId, setRenamingDashboardId] = useState(null);
  const [renamingValue, setRenamingValue] = useState('');

  // Loaded data for widgets
  const [tableData, setTableData] = useState({}); // { tableName: [records] }
  const [tableSchemas, setTableSchemas] = useState({}); // { tableName: [columns] }

  useEffect(() => {
    fetchDashboards();
    // Load schemas and records for all tables in project
    tables.forEach(tbl => {
      fetchSchema(tbl);
      fetchRecords(tbl);
    });
  }, [project, tables]);

  const fetchDashboards = async () => {
    try {
      const res = await fetch(`/api/projects/${project}/dashboards`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setDashboards(data);
        if (data.length > 0) {
          selectDashboard(data[0]);
        } else {
          handleCreateDashboard("Tablero Principal");
        }
      }
    } catch (err) {
      console.error('Failed to fetch dashboards', err);
    }
  };

  const selectDashboard = (db) => {
    setActiveDashboard(db);
    setDashboardName(db.name);
    setRenamingDashboardId(null);
  };

  const handleRenameDashboard = async (db) => {
    if (!renamingValue.trim() || renamingValue.trim() === db.name) {
      setRenamingDashboardId(null);
      return;
    }
    try {
      const res = await fetch(`/api/projects/${project}/dashboards/${db.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: renamingValue.trim(), layout: db.layout || [] })
      });
      if (res.ok) {
        const updated = { ...db, name: renamingValue.trim() };
        setDashboards(prev => prev.map(d => d.id === db.id ? updated : d));
        if (activeDashboard?.id === db.id) {
          setActiveDashboard(updated);
          setDashboardName(updated.name);
        }
      }
    } catch (err) { console.error(err); }
    setRenamingDashboardId(null);
  };

  const handleCreateDashboard = async (name = "Nuevo Tablero") => {
    try {
      const res = await fetch(`/api/projects/${project}/dashboards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, layout: [] })
      });
      const data = await res.json();
      if (data.success) {
        fetchDashboards();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDashboard = async () => {
    if (!activeDashboard) return;
    if (!confirm("¿Seguro que deseas eliminar este dashboard?")) return;
    try {
      const res = await fetch(`/api/projects/${project}/dashboards/${activeDashboard.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setActiveDashboard(null);
        fetchDashboards();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSchema = async (tbl) => {
    try {
      const res = await fetch(`/api/projects/${project}/tables/${tbl}/schema`);
      const data = await res.json();
      setTableSchemas(prev => ({ ...prev, [tbl]: data }));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecords = async (tbl) => {
    try {
      const res = await fetch(`/api/projects/${project}/tables/${tbl}/records`);
      const data = await res.json();
      setTableData(prev => ({ ...prev, [tbl]: data }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveWidget = async () => {
    if (!activeDashboard) return;
    
    const widget = {
      name: wName.trim() || `${wType.toUpperCase()} - ${wTable}`,
      type: wType,
      table: wTable,
      column: wColumn,
      operation: wOperation,
      groupBy: wGroupBy,
      filterCol: wFilterCol,
      filterOp: wFilterOp,
      filterVal: wFilterVal,
      targetVal: Number(wTargetVal),
      size: wSize,
      height: wHeight
    };

    let newLayout = [...(activeDashboard.layout || [])];
    if (editingWidgetIdx !== null) {
      newLayout[editingWidgetIdx] = widget;
    } else {
      newLayout.push(widget);
    }

    try {
      const res = await fetch(`/api/projects/${project}/dashboards/${activeDashboard.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: dashboardName, layout: newLayout })
      });
      if (res.ok) {
        setActiveDashboard({ ...activeDashboard, layout: newLayout });
        setShowWidgetModal(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteWidget = async (idx) => {
    if (!activeDashboard) return;
    let newLayout = (activeDashboard.layout || []).filter((_, i) => i !== idx);
    try {
      const res = await fetch(`/api/projects/${project}/dashboards/${activeDashboard.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: dashboardName, layout: newLayout })
      });
      if (res.ok) {
        setActiveDashboard({ ...activeDashboard, layout: newLayout });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openNewWidgetModal = () => {
    setEditingWidgetIdx(null);
    setWName('');
    setWType('kpi');
    setWTable(tables[0] || '');
    setWColumn('');
    setWOperation('SUM');
    setWGroupBy('');
    setWFilterCol('');
    setWFilterOp('LIKE');
    setWFilterVal('');
    setWTargetVal(100000);
    setWSize('1');
    setWHeight('md');
    setShowWidgetModal(true);
  };

  const openEditWidgetModal = (idx) => {
    const w = activeDashboard.layout[idx];
    setEditingWidgetIdx(idx);
    setWName(w.name);
    setWType(w.type);
    setWTable(w.table);
    setWColumn(w.column || '');
    setWOperation(w.operation || 'SUM');
    setWGroupBy(w.groupBy || '');
    setWFilterCol(w.filterCol || '');
    setWFilterOp(w.filterOp || 'LIKE');
    setWFilterVal(w.filterVal || '');
    setWTargetVal(w.targetVal || 100000);
    setWSize(w.size || '1');
    setWHeight(w.height || 'md');
    setShowWidgetModal(true);
  };

  // Metric Calculation Logic
  const getFilteredRecords = (w) => {
    const records = tableData[w.table] || [];
    if (!w.filterCol || !w.filterVal) return records;

    return records.filter(r => {
      const val = String(r[w.filterCol] || '').toLowerCase();
      const target = String(w.filterVal).toLowerCase();

      if (w.filterOp === 'LIKE') return val.includes(target);
      if (w.filterOp === '=') return val === target;
      if (w.filterOp === '>') return Number(r[w.filterCol]) > Number(w.filterVal);
      if (w.filterOp === '<') return Number(r[w.filterCol]) < Number(w.filterVal);
      return true;
    });
  };

  const calculateMetricValue = (w) => {
    const records = getFilteredRecords(w);
    if (records.length === 0) return 0;

    if (w.operation === 'COUNT') return records.length;

    const values = records.map(r => Number(r[w.column] || 0)).filter(v => !isNaN(v));
    if (values.length === 0) return 0;

    const sum = values.reduce((a, b) => a + b, 0);
    if (w.operation === 'SUM') return sum;
    if (w.operation === 'AVG') return sum / values.length;
    return 0;
  };

  // Aggregation for graphs
  const getGraphData = (w) => {
    const records = getFilteredRecords(w);
    if (records.length === 0 || !w.groupBy) return [];

    if (w.operation === 'NONE') {
      return records.map(r => ({
        name: String(r[w.groupBy] || 'Vacio'),
        value: Number(r[w.column] || 0)
      })).slice(0, 15);
    }

    const grouped = {};
    records.forEach(r => {
      const key = String(r[w.groupBy] || 'Vacio');
      const val = Number(r[w.column] || 0);
      if (!grouped[key]) grouped[key] = { key, count: 0, sum: 0 };
      grouped[key].count++;
      grouped[key].sum += val;
    });

    return Object.values(grouped).map(g => ({
      name: g.key,
      value: w.operation === 'COUNT' ? g.count : w.operation === 'AVG' ? g.sum / g.count : g.sum
    })).slice(0, 8); // Max 8 bars
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', overflowY: 'auto', backgroundColor: 'var(--bg-dark)', padding: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <LayoutDashboard size={22} style={{ color: 'var(--accent-primary)' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>Dashboard BI</h2>
        </div>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={() => handleCreateDashboard("Nuevo Tablero")} style={{ gap: '6px', fontSize: '13px' }}>
            <Plus size={14} /> Nuevo Tablero
          </button>
          <button className="btn" onClick={openNewWidgetModal} style={{ gap: '6px', fontSize: '13px' }}>
            <Plus size={14} /> Añadir Widget
          </button>
          <button className="btn" onClick={handleDeleteDashboard} style={{ color: 'var(--danger)', gap: '6px', fontSize: '13px', border: 'none', background: 'transparent' }}>
            <Trash2 size={14} /> Borrar Tablero
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', overflowX: 'auto', paddingBottom: '4px', alignItems: 'center' }}>
        {dashboards.map(db => (
          <div key={db.id} style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
            {renamingDashboardId === db.id ? (
              <input
                autoFocus
                value={renamingValue}
                onChange={e => setRenamingValue(e.target.value)}
                onBlur={() => handleRenameDashboard(db)}
                onKeyDown={e => { if (e.key === 'Enter') handleRenameDashboard(db); if (e.key === 'Escape') setRenamingDashboardId(null); }}
                style={{
                  padding: '6px 10px',
                  borderRadius: '6px',
                  border: '1px solid var(--accent-primary)',
                  backgroundColor: 'rgba(47,129,247,0.1)',
                  color: 'var(--accent-primary)',
                  fontSize: '13px',
                  fontWeight: 500,
                  outline: 'none',
                  minWidth: '120px'
                }}
              />
            ) : (
              <button
                onClick={() => selectDashboard(db)}
                onDoubleClick={() => { setRenamingDashboardId(db.id); setRenamingValue(db.name); }}
                title="Doble clic para renombrar"
                style={{
                  padding: '8px 14px',
                  borderRadius: '6px',
                  border: activeDashboard?.id === db.id ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)',
                  backgroundColor: activeDashboard?.id === db.id ? 'rgba(47,129,247,0.1)' : 'var(--bg-panel)',
                  color: activeDashboard?.id === db.id ? 'var(--accent-primary)' : 'var(--text-main)',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {db.name}
                {activeDashboard?.id === db.id && (
                  <Edit size={10} style={{ opacity: 0.5 }} />
                )}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Grid of Widgets */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '20px',
        flex: 1
      }}>
        {activeDashboard?.layout?.map((w, idx) => {
          const val = calculateMetricValue(w);
          
          return (
            <div key={idx} className="glass-panel" style={{
              gridColumn: w.size === '3' ? '1 / -1' : w.size === '2' ? 'span 2' : 'span 1',
              backgroundColor: 'var(--bg-panel)',
              borderRadius: '10px',
              padding: '20px',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              minHeight: w.height === 'sm' ? '160px' : w.height === 'lg' ? '400px' : '260px',
              height: w.height === 'sm' ? '160px' : w.height === 'lg' ? '400px' : '260px',
              position: 'relative'
            }}>
              {/* Widget Actions */}
              <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '6px' }}>
                <button onClick={() => openEditWidgetModal(idx)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }}>
                  <Edit size={12} />
                </button>
                <button onClick={() => handleDeleteWidget(idx)} style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '2px' }}>
                  <Trash2 size={12} />
                </button>
              </div>

              {/* Title */}
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>
                {w.name}
              </div>

              {/* Type: KPI Card */}
              {w.type === 'kpi' && (
                <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: '16px' }}>
                  <div style={{ 
                    width: '42px', height: '42px', borderRadius: '8px', 
                    backgroundColor: 'rgba(47,129,247,0.15)', color: 'var(--accent-primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Database size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--text-main)', lineHeight: '1.2' }}>
                      {typeof val === 'number' && val % 1 !== 0 ? val.toFixed(2) : val.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {w.operation} de {w.column || 'filas'} en {w.table}
                    </div>
                  </div>
                </div>
              )}

              {/* Type: Compliance Target */}
              {w.type === 'compliance' && (() => {
                const target = w.targetVal || 100000;
                const percent = Math.min(Math.round((val / target) * 100), 1000);
                const isCompleted = percent >= 100;
                
                return (
                  <div style={{ display: 'flex', flex: 1, flexDirection: 'column', justifyContent: 'center', gap: '12px', marginTop: '16px' }}>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                      <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-main)', lineHeight: '1' }}>
                        {typeof val === 'number' && val % 1 !== 0 ? val.toFixed(2) : val.toLocaleString()}
                      </div>
                      <div style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600 }}>
                        Meta: {target.toLocaleString()}
                      </div>
                    </div>

                    {/* Horizontal Progress Bar */}
                    <div style={{ width: '100%', height: '14px', backgroundColor: 'var(--border-color)', borderRadius: '7px', overflow: 'hidden' }}>
                      <div style={{ 
                        width: `${Math.min(percent, 100)}%`, 
                        height: '100%', 
                        backgroundColor: isCompleted ? '#2ea043' : 'var(--accent-primary)',
                        transition: 'width 0.5s ease-out'
                      }} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: isCompleted ? '#2ea043' : 'var(--text-main)' }}>
                        {percent}% Completado
                      </span>
                      {isCompleted && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#2ea043', fontSize: '11px', fontWeight: 600 }}>
                          <CheckCircle size={12} fill="#2ea043" stroke="#0d1117" /> ¡Objetivo Cumplido!
                        </div>
                      )}
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Métrica: {w.operation !== 'NONE' ? w.operation : ''} de {w.column} en {w.table}
                      {w.filterCol && ` (con ${w.filterCol} ${w.filterOp} "${w.filterVal}")`}
                    </div>
                  </div>
                );
              })()}

              {/* Type: Bar Chart - Horizontal */}
              {w.type === 'chart_bar' && (() => {
                const data = getGraphData(w);
                if (data.length === 0) {
                  return <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>Sin datos para mostrar</div>;
                }
                const maxVal = Math.max(...data.map(d => d.value), 1);
                const rowHeight = 28;
                const labelW = 110;
                const barAreaW = 'calc(100% - ' + labelW + 'px)';

                return (
                  <div style={{ flex: 1, overflowY: 'auto', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {data.map((d, i) => {
                      const pct = Math.max((d.value / maxVal) * 100, 2);
                      return (
                        <div key={i} title={`${d.name}: ${d.value.toLocaleString()}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', height: rowHeight + 'px' }}>
                          <div style={{ width: labelW + 'px', flexShrink: 0, fontSize: '11px', color: 'var(--text-muted)', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {d.name}
                          </div>
                          <div style={{ flex: 1, height: '18px', backgroundColor: 'rgba(47,129,247,0.1)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                            <div style={{ width: pct + '%', height: '100%', background: 'linear-gradient(90deg, var(--accent-primary), #1f6feb)', borderRadius: '4px', transition: 'width 0.4s ease' }} />
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-main)', fontWeight: 600, minWidth: '50px', textAlign: 'right' }}>
                            {typeof d.value === 'number' && d.value % 1 !== 0 ? d.value.toFixed(1) : d.value.toLocaleString()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Type: Line Chart */}
              {w.type === 'chart_line' && (() => {
                const data = getGraphData(w);
                if (data.length === 0) {
                  return <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>Sin datos para mostrar</div>;
                }
                const maxVal = Math.max(...data.map(d => d.value), 1);
                const points = data.map((d, i) => ({
                  x: i * 40 + 20,
                  y: 90 - (d.value / maxVal) * 70,
                  name: d.name,
                  value: d.value
                }));
                const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                const fillD = `${pathD} L ${points[points.length - 1].x} 95 L ${points[0].x} 95 Z`;

                return (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginTop: '10px', overflow: 'hidden' }}>
                    <div style={{ flex: 1, minHeight: '120px', width: '100%', overflowX: 'auto' }}>
                      <svg width={Math.max(data.length * 40 + 40, 200)} height="120" style={{ overflow: 'visible' }}>
                        <defs>
                          <linearGradient id={`areaG-${idx}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.4"/>
                            <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0"/>
                          </linearGradient>
                        </defs>
                        <path d={fillD} fill={`url(#areaG-${idx})`} />
                        <path d={pathD} fill="none" stroke="var(--accent-primary)" strokeWidth="2.5" />
                        {points.map((p, i) => (
                          <circle key={i} cx={p.x} cy={p.y} r="4" fill="var(--bg-panel)" stroke="var(--accent-primary)" strokeWidth="2">
                            <title>{p.name}: {p.value}</title>
                          </circle>
                        ))}
                        {points.map((p, i) => (
                          <text key={'t-'+i} x={p.x} y="112" fontSize="9" fill="var(--text-muted)" textAnchor="middle">
                            {p.name.length > 8 ? p.name.slice(0, 8) + '…' : p.name}
                          </text>
                        ))}
                      </svg>
                    </div>
                  </div>
                );
              })()}

            </div>
          );
        })}

        {/* Empty State */}
        {(!activeDashboard?.layout || activeDashboard.layout.length === 0) && (
          <div style={{ gridColumn: '1 / -1', padding: '60px', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '10px' }}>
            <LayoutDashboard size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <div style={{ fontSize: '15px', fontWeight: 600 }}>Lienzo en blanco</div>
            <p style={{ fontSize: '13px', margin: '4px 0 16px' }}>Crea tu primer widget de BI para medir y visualizar tus datos.</p>
            <button className="btn btn-primary" onClick={openNewWidgetModal}>
              <Plus size={14} /> Crear Widget
            </button>
          </div>
        )}
      </div>

      {/* Widget Creator/Editor Modal */}
      {showWidgetModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 300,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-panel" style={{ width: '560px', backgroundColor: 'var(--bg-panel)', borderRadius: '12px', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>
                  {editingWidgetIdx !== null ? 'Editar Widget' : 'Nuevo Widget'}
                </h2>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0' }}>Configura los datos y la apariencia del widget</p>
              </div>
              <button onClick={() => setShowWidgetModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}><X size={18} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>

              {/* ── SECCIÓN 1: Tipo ──────────────────────── */}
              <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '10px' }}>Tipo de Widget</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                  {[
                    { value: 'kpi', label: 'KPI', icon: Database, desc: 'Métrica única' },
                    { value: 'compliance', label: 'Objetivo', icon: CheckCircle, desc: 'Progreso' },
                    { value: 'chart_bar', label: 'Barra', icon: BarChart3, desc: 'Comparativa' },
                    { value: 'chart_line', label: 'Línea', icon: TrendingUp, desc: 'Tendencia' }
                  ].map(tp => {
                    const Icon = tp.icon;
                    return (
                      <button
                        key={tp.value}
                        type="button"
                        onClick={() => setWType(tp.value)}
                        style={{
                          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
                          padding: '10px 6px', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
                          border: wType === tp.value ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                          backgroundColor: wType === tp.value ? 'rgba(47,129,247,0.12)' : 'rgba(255,255,255,0.02)',
                          color: wType === tp.value ? 'var(--accent-primary)' : 'var(--text-main)',
                          cursor: 'pointer', transition: 'all 0.15s'
                        }}
                      >
                        <Icon size={18} />
                        {tp.label}
                        <span style={{ fontSize: '10px', color: wType === tp.value ? 'var(--accent-primary)' : 'var(--text-muted)', fontWeight: 400 }}>{tp.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ── SECCIÓN 2: Datos ─────────────────────── */}
              <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '14px' }}>Datos y Métricas</div>

                {/* Title */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Título del Widget</label>
                  <input type="text" className="input-text" placeholder="Ej: Impresiones Totales" value={wName} onChange={e => setWName(e.target.value)} />
                </div>

                {/* Table */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Tabla Origen</label>
                  <select className="input-text" value={wTable} onChange={e => { setWTable(e.target.value); setWColumn(''); setWGroupBy(''); }}>
                    <option value="">Selecciona una tabla...</option>
                    {tables.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                {wTable && (
                  <>
                    {/* Columna + Operación: grid 2 cols */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Métrica de Columna</label>
                        <select className="input-text" value={wColumn} onChange={e => setWColumn(e.target.value)}>
                          <option value="">Conteo de filas</option>
                          {tableSchemas[wTable]?.map(c => (
                            <option key={c.name} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Operación</label>
                        <select className="input-text" value={wOperation} onChange={e => setWOperation(e.target.value)}>
                          <option value="NONE">Sin operación</option>
                          <option value="SUM">Suma total</option>
                          <option value="AVG">Promedio</option>
                          <option value="COUNT">Conteo</option>
                        </select>
                      </div>
                    </div>

                    {/* Eje X (charts only) */}
                    {(wType === 'chart_bar' || wType === 'chart_line') && (
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Eje X — Agrupar por</label>
                        <select className="input-text" value={wGroupBy} onChange={e => setWGroupBy(e.target.value)}>
                          <option value="">Selecciona una columna...</option>
                          {tableSchemas[wTable]?.map(c => (
                            <option key={c.name} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Valor objetivo (compliance only) */}
                    {wType === 'compliance' && (
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Valor Objetivo</label>
                        <input type="number" className="input-text" value={wTargetVal} onChange={e => setWTargetVal(e.target.value)} />
                      </div>
                    )}

                    {/* Filtro */}
                    <div style={{ backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px' }}>
                      <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Filtro de Datos — Opcional</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '8px', alignItems: 'center' }}>
                        <select className="input-text" style={{ fontSize: '12px' }} value={wFilterCol} onChange={e => setWFilterCol(e.target.value)}>
                          <option value="">Sin filtro</option>
                          {tableSchemas[wTable]?.map(c => (
                            <option key={c.name} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                        <select className="input-text" style={{ fontSize: '12px', width: '90px' }} value={wFilterOp} onChange={e => setWFilterOp(e.target.value)}>
                          <option value="LIKE">contiene</option>
                          <option value="=">=</option>
                          <option value=">">&gt;</option>
                          <option value="<">&lt;</option>
                        </select>
                        <input type="text" className="input-text" style={{ fontSize: '12px' }} placeholder="Valor..." value={wFilterVal} onChange={e => setWFilterVal(e.target.value)} />
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* ── SECCIÓN 3: Diseño ────────────────────── */}
              <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '14px' }}>Diseño del Widget</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Ancho</label>
                    <select className="input-text" value={wSize} onChange={e => setWSize(e.target.value)}>
                      <option value="1">1 columna (estrecho)</option>
                      <option value="2">2 columnas (medio)</option>
                      <option value="3">Ancho completo</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Alto</label>
                    <select className="input-text" value={wHeight} onChange={e => setWHeight(e.target.value)}>
                      <option value="sm">Pequeño (160px)</option>
                      <option value="md">Mediano (260px)</option>
                      <option value="lg">Grande (400px)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* ── Footer Buttons ───────────────────────── */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '16px 24px' }}>
                <button className="btn" onClick={() => setShowWidgetModal(false)}>{t('cancel')}</button>
                <button className="btn btn-primary" onClick={handleSaveWidget}>Guardar Widget</button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
