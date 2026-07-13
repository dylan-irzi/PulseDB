'use client';
import React, { useState, useEffect } from 'react';
import { Plus, Trash, Lock, Trash2 } from 'lucide-react';
import RecordFormModal from './RecordFormModal';
import ColumnFormModal from './ColumnFormModal';
import { useApp } from '@/lib/AppContext';

export default function DataGrid({ 
  projectName, 
  tableName,
  isRecordModalOpen, setIsRecordModalOpen,
  filterConfig,
  sortConfig,
  groupConfig,
  hiddenFields,
  editMode,
  refreshCounter
}) {
  const { t } = useApp();
  const [columns, setColumns] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [editingCell, setEditingCell] = useState(null); // { id, field }
  const [editValue, setEditValue] = useState('');

  const [showColumnModal, setShowColumnModal] = useState(false);

  const fetchSchema = async () => {
    const res = await fetch(`/api/projects/${projectName}/tables/${tableName}/schema`);
    const data = await res.json();
    setColumns(data);
  };

  const fetchRecords = async () => {
    let url = `/api/projects/${projectName}/tables/${tableName}/records`;
    const params = new URLSearchParams();
    if (filterConfig) {
      params.append('filterField', filterConfig.field);
      params.append('filterOp', filterConfig.operator);
      params.append('filterValue', filterConfig.value);
    }
    if (sortConfig) {
      params.append('sortField', sortConfig.field);
      params.append('sortDir', sortConfig.direction);
    }
    if (groupConfig) {
      params.append('groupField', groupConfig.field);
    }
    const q = params.toString();
    if (q) url += `?${q}`;

    const res = await fetch(url);
    const data = await res.json();
    setRecords(data);
  };

  useEffect(() => {
    if (!tableName) return;
    setLoading(true);
    Promise.all([fetchSchema(), fetchRecords()]).then(() => setLoading(false));
  }, [projectName, tableName, filterConfig, sortConfig, groupConfig, refreshCounter]);

  const handleSaveNewRecord = async (formData) => {
    const res = await fetch(`/api/projects/${projectName}/tables/${tableName}/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      setIsRecordModalOpen(false);
      fetchRecords();
    }
  };

  const handleAddColumn = async (columnData) => {
    const res = await fetch(`/api/projects/${projectName}/tables/${tableName}/schema`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        action: 'add', 
        columnName: columnData.columnName, 
        columnType: columnData.columnType,
        advancedConfig: columnData.advancedConfig
      })
    });
    if (res.ok) {
      setShowColumnModal(false);
      fetchSchema();
      fetchRecords();
    }
  };

  const handleDeleteColumn = async (columnName) => {
    if (!confirm(t('deleteFieldConfirm').replace('{columnName}', columnName))) return;
    const res = await fetch(`/api/projects/${projectName}/tables/${tableName}/schema`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'drop', columnName })
    });
    if (res.ok) {
      fetchSchema();
      fetchRecords();
    }
  };

  const handleChangeColType = async (columnName, newType) => {
    const res = await fetch(`/api/projects/${projectName}/tables/${tableName}/schema`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        action: 'alter', 
        columnName, 
        newType 
      })
    });
    if (res.ok) {
      fetchSchema();
    }
  };

  const handleToggleColRequired = async (columnName, currentConfig) => {
    const newConfig = { ...currentConfig, required: !currentConfig?.required };
    const res = await fetch(`/api/projects/${projectName}/tables/${tableName}/schema`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        action: 'set_meta', 
        columnName, 
        advancedConfig: newConfig
      })
    });
    if (res.ok) {
      fetchSchema();
    }
  };

  const startEditing = (record, colName, uiType) => {
    if (colName === 'id') return; // Don't edit PK
    setEditingCell({ id: record.id, field: colName, uiType });
    setEditValue(record[colName] || '');
  };

  const saveEdit = async () => {
    if (!editingCell) return;
    
    let finalValue = editValue;
    // VALIDATIONS
    if (editingCell.uiType === 'INTEGER') {
      finalValue = parseInt(editValue, 10);
      if (isNaN(finalValue)) {
        alert(t('invalidInteger'));
        setEditingCell(null);
        return;
      }
    } else if (editingCell.uiType === 'REAL' || editingCell.uiType === 'CURRENCY') {
      finalValue = parseFloat(editValue);
      if (isNaN(finalValue)) {
        alert(t('invalidDecimal'));
        setEditingCell(null);
        return;
      }
    }

    setRecords(prev => prev.map(r => r.id === editingCell.id ? { ...r, [editingCell.field]: finalValue } : r));
    
    const res = await fetch(`/api/projects/${projectName}/tables/${tableName}/records`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingCell.id,
        data: { [editingCell.field]: finalValue }
      })
    });
    
    if (!res.ok) fetchRecords();
    
    setEditingCell(null);
  };

  const deleteRow = async (id) => {
    const res = await fetch(`/api/projects/${projectName}/tables/${tableName}/records`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (res.ok) {
      setRecords(prev => prev.filter(r => r.id !== id));
    }
  };

  if (loading) return <div className="flex-center" style={{ flex: 1, color: 'var(--text-muted)' }}>{t('loading')}</div>;

  return (
    <div style={{ flex: 1, overflow: 'auto', backgroundColor: 'var(--bg-dark)', paddingBottom: '40px' }}>
      {isRecordModalOpen && (
        <RecordFormModal 
          columns={columns} 
          onClose={() => setIsRecordModalOpen(false)} 
          onSave={handleSaveNewRecord} 
        />
      )}
      {showColumnModal && (
        <ColumnFormModal 
          onClose={() => setShowColumnModal(false)}
          onSave={handleAddColumn}
        />
      )}
      <table style={{ width: 'max-content', minWidth: '100%', borderCollapse: 'collapse', fontSize: '13px', tableLayout: 'fixed' }}>
        <thead style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'var(--bg-panel)', boxShadow: '0 1px 0 var(--border-color)' }}>
          <tr>
            <th style={{ width: '50px', padding: '8px', borderRight: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', textAlign: 'center', color: 'var(--text-muted)' }}>
              #
            </th>
            {columns.filter(c => !hiddenFields?.includes(c.name)).map(col => {
              return (
                <th key={col.name} style={{ 
                  minWidth: '200px',
                  width: '200px',
                  borderRight: '1px solid var(--border-color)',
                  borderBottom: '1px solid var(--border-color)',
                  fontWeight: 500,
                  color: 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {col.name === 'id' && <Lock size={12} />}
                      {col.name}
                      {col.config?.required && <span style={{ color: 'var(--danger)', marginLeft: '2px' }}>*</span>}
                    </div>
                    {col.name !== 'id' && editMode && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <select 
                          value={col.type} 
                          onChange={(e) => handleChangeColType(col.name, e.target.value)}
                          style={{ 
                            fontSize: '11px', 
                            background: 'transparent', 
                            border: 'none', 
                            color: 'var(--text-muted)', 
                            cursor: 'pointer', 
                            outline: 'none',
                            appearance: 'none',
                            padding: '2px 4px',
                            borderRadius: '4px',
                          }}
                          title={t('fieldType')}
                        >
                          <option value="TEXT" style={{ color: 'black' }}>{t('typeText')}</option>
                          <option value="INTEGER" style={{ color: 'black' }}>{t('typeNumber')}</option>
                          <option value="REAL" style={{ color: 'black' }}>{t('typeDecimal')}</option>
                        </select>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '2px', cursor: 'pointer', fontSize: '10px', color: col.config?.required ? 'var(--accent-primary)' : 'var(--text-muted)' }} title={t('requiredField') || 'Required'}>
                          <input 
                            type="checkbox" 
                            checked={!!col.config?.required} 
                            onChange={() => handleToggleColRequired(col.name, col.config)}
                            style={{ cursor: 'pointer' }}
                          />
                          *
                        </label>
                        <button className="btn" onClick={() => handleDeleteColumn(col.name)} style={{ padding: '2px', border: 'none', background: 'transparent', color: 'var(--danger)' }} title={t('deleteFieldConfirm').split('?')[0]}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                </th>
              );
            })}
              <th style={{ padding: '8px', borderBottom: '1px solid var(--border-color)', minWidth: '150px' }}>
                {editMode && (
                  <button className="btn" onClick={() => setShowColumnModal(true)} style={{ padding: '4px 8px', border: 'none', backgroundColor: 'transparent', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Plus size={14} /> {t('newField')}
                  </button>
                )}
              </th>
          </tr>
        </thead>
        <tbody>
          {records.map((row, i) => {
            const showGroupHeader = groupConfig && (i === 0 || row[groupConfig.field] !== records[i-1][groupConfig.field]);
            const totalCols = columns.filter(c => !hiddenFields?.includes(c.name)).length + 2 + (editMode ? 1 : 0);
            
            return (
              <React.Fragment key={row.id}>
                {showGroupHeader && (
                  <tr style={{ backgroundColor: 'var(--bg-panel)', borderBottom: '1px solid var(--border-color)', borderTop: i !== 0 ? '1px solid var(--border-color)' : 'none' }}>
                    <td colSpan={totalCols} style={{ padding: '8px 16px', fontWeight: 600, color: 'var(--accent-primary)', fontSize: '13px' }}>
                      {groupConfig.field}: {row[groupConfig.field] === null || row[groupConfig.field] === '' ? <em style={{opacity:0.5}}>Empty</em> : row[groupConfig.field]}
                      <span style={{ marginLeft: '8px', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>
                        ({records.filter(r => r[groupConfig.field] === row[groupConfig.field]).length})
                      </span>
                    </td>
                  </tr>
                )}
                <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: i % 2 === 0 ? 'var(--bg-dark)' : 'rgba(255,255,255,0.02)' }}>
                  <td style={{ padding: '8px', borderRight: '1px solid var(--border-color)', textAlign: 'center', color: 'var(--text-muted)' }}>
                    {i + 1}
                  </td>
                  {columns.filter(c => !hiddenFields?.includes(c.name)).map(col => {
                    const uiType = col.config?.uiType || col.type;
                    let cellValue = row[col.name];
                    if (uiType === 'CURRENCY' && cellValue != null) cellValue = '$' + Number(cellValue).toFixed(2);

                    return (
                      <td 
                        key={col.name} 
                        onDoubleClick={() => startEditing(row, col.name, uiType)}
                        style={{ 
                          padding: '8px 12px', 
                          borderRight: '1px solid var(--border-color)', 
                          cursor: col.name !== 'id' ? 'text' : 'default', 
                          position: 'relative',
                          minWidth: '200px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {editingCell?.id === row.id && editingCell?.field === col.name ? (
                          <input
                            autoFocus
                            type={uiType === 'INTEGER' || uiType === 'REAL' || uiType === 'CURRENCY' ? 'number' : uiType === 'DATE' ? 'date' : 'text'}
                            step={uiType === 'REAL' || uiType === 'CURRENCY' ? 'any' : '1'}
                            value={editValue}
                            onChange={e => setEditValue(e.target.value)}
                            onBlur={saveEdit}
                            onKeyDown={e => { if (e.key === 'Enter') saveEdit(); }}
                            style={{ 
                              position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                              background: 'var(--bg-panel)', border: '1px solid var(--accent-primary)', 
                              color: 'white', padding: '0 12px', outline: 'none'
                            }}
                          />
                        ) : (
                          cellValue
                        )}
                      </td>
                    );
                  })}
                  <td style={{ textAlign: 'center' }}>
                    <button className="btn" onClick={() => deleteRow(row.id)} style={{ padding: '2px 4px', border: 'none', backgroundColor: 'transparent', color: 'var(--danger)' }}>
                      <Trash size={14} />
                    </button>
                  </td>
                </tr>
              </React.Fragment>
            );
          })}
          {/* Add Row Button */}
          <tr>
            <td style={{ padding: '8px', borderRight: '1px solid var(--border-color)', textAlign: 'center' }}>
              <button className="btn" onClick={() => setIsRecordModalOpen(true)} style={{ padding: '2px 4px', border: 'none', backgroundColor: 'transparent', color: 'var(--text-muted)' }}>
                <Plus size={14} />
              </button>
            </td>
            {columns.filter(c => !hiddenFields?.includes(c.name)).map(col => <td key={'empty-'+col.name} style={{ padding: '8px 12px', borderRight: '1px solid var(--border-color)' }}></td>)}
            <td></td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
