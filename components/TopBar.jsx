'use client';
import { useState, useEffect } from 'react';
import { Plus, Filter, ArrowUpDown, Eye, Users, Code, Zap, History, Share, MoreHorizontal } from 'lucide-react';
import { useApp } from '@/lib/AppContext';

export default function TopBar({ 
  projectName, 
  tableName, 
  onNewRecord,
  onSuperpower,
  filterConfig, setFilterConfig,
  sortConfig, setSortConfig,
  groupConfig, setGroupConfig,
  hiddenFields, setHiddenFields,
  editMode, setEditMode
}) {
  const { t } = useApp();
  const [showFilter, setShowFilter] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const [showGroup, setShowGroup] = useState(false);
  const [showFields, setShowFields] = useState(false);
  const [columns, setColumns] = useState([]);

  useEffect(() => {
    fetch(`/api/projects/${projectName}/tables/${tableName}/schema`)
      .then(res => res.json())
      .then(setColumns)
      .catch(console.error);
  }, [projectName, tableName]);
  
  // Dummy local state for the popovers
  const [filterField, setFilterField] = useState(filterConfig?.field || '');
  const [filterOp, setFilterOp] = useState(filterConfig?.operator || 'LIKE');
  const [filterVal, setFilterVal] = useState(filterConfig?.value || '');

  const [sortField, setSortField] = useState(sortConfig?.field || '');
  const [sortDir, setSortDir] = useState(sortConfig?.direction || 'ASC');

  const [groupField, setGroupField] = useState(groupConfig?.field || '');

  const applyFilter = () => {
    if (filterField) {
      setFilterConfig({ field: filterField, operator: filterOp, value: filterVal });
    } else {
      setFilterConfig(null);
    }
    setShowFilter(false);
  };

  const applySort = () => {
    if (sortField) {
      setSortConfig({ field: sortField, direction: sortDir });
    } else {
      setSortConfig(null);
    }
    setShowSort(false);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      borderBottom: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-dark)'
    }}>
      {/* Top section: Title and main actions */}
      <div style={{
        height: '48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>{tableName}</h1>
          <button className="btn btn-primary" onClick={onNewRecord}>
            <Plus size={14} /> {t('newRecord')}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button 
            className="btn" 
            style={{ backgroundColor: editMode ? 'var(--accent-primary)' : 'transparent', border: '1px solid var(--border-color)', color: editMode ? 'white' : 'var(--text-muted)' }}
            onClick={() => setEditMode(!editMode)}
            title="Toggle Edit Mode (Add/Delete Columns)"
          >
            <Code size={14} /> {t('editMode')}
          </button>
          <button 
            className="btn" 
            style={{ backgroundColor: 'transparent', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
            onClick={onSuperpower}
          >
            <Zap size={14} /> {t('superpower')}
          </button>
          <button className="btn" style={{ backgroundColor: 'transparent', border: '1px solid var(--border-color)' }}>
            <History size={14} /> {t('rollback')}
          </button>
          <button className="btn" style={{ backgroundColor: 'var(--accent-primary)', border: 'none', color: 'white' }}>
            <Share size={14} /> {t('share')}
          </button>
        </div>
      </div>

      {/* Bottom section: Views and filters */}
      <div style={{
        height: '40px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: '16px',
        fontSize: '13px',
        color: 'var(--text-muted)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', borderRight: '1px solid var(--border-color)', paddingRight: '16px' }}>
          <span style={{ color: 'var(--accent-primary)', fontWeight: 500 }}>{t('grid')}</span>
          <span>{t('kanban')}</span>
          <span>{t('gallery')}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
          <button className="btn" style={{ padding: '4px 8px', border: 'none', backgroundColor: 'transparent', color: filterConfig ? 'var(--accent-primary)' : 'var(--text-muted)' }} onClick={() => { setShowFilter(!showFilter); setShowSort(false); }}>
            <Filter size={14} /> {filterConfig ? `${t('filteredBy')} ${filterConfig.field}` : t('filter')}
          </button>
          
          <button className="btn" style={{ padding: '4px 8px', border: 'none', backgroundColor: 'transparent', color: sortConfig ? 'var(--accent-primary)' : 'var(--text-muted)' }} onClick={() => { setShowSort(!showSort); setShowFilter(false); setShowFields(false); setShowGroup(false); }}>
            <ArrowUpDown size={14} /> {sortConfig ? `${t('sortedBy')} ${sortConfig.field}` : t('sort')}
          </button>
          
          <button className="btn" style={{ padding: '4px 8px', border: 'none', backgroundColor: 'transparent', color: groupConfig ? 'var(--accent-primary)' : 'var(--text-muted)' }} onClick={() => { setShowGroup(!showGroup); setShowFilter(false); setShowSort(false); setShowFields(false); }}>
            <Users size={14} /> {groupConfig ? `${t('groupedBy')} ${groupConfig.field}` : t('group')}
          </button>

          <button className="btn" style={{ padding: '4px 8px', border: 'none', backgroundColor: 'transparent', color: hiddenFields.length > 0 ? 'var(--accent-primary)' : 'var(--text-muted)' }} onClick={() => { setShowFields(!showFields); setShowFilter(false); setShowSort(false); setShowGroup(false); }}>
            <Eye size={14} /> {t('fields')}
          </button>

          {/* Simple Filter Popover */}
          {showFilter && (
            <div style={{ position: 'absolute', top: '35px', left: 0, zIndex: 100, backgroundColor: 'var(--bg-panel)', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '240px' }}>
              <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>{t('filterRecords')}</div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px' }}>{t('field')}</label>
                <select className="input-text" value={filterField} onChange={e => { setFilterField(e.target.value); setFilterVal(''); }}>
                  <option value="">{t('selectField')}</option>
                  {columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px' }}>{t('operator')}</label>
                <select className="input-text" value={filterOp} onChange={e => setFilterOp(e.target.value)}>
                  <option value="LIKE">{t('contains')}</option>
                  <option value="=">{t('equals')}</option>
                  <option value="!=">{t('notEquals')}</option>
                  <option value=">">{t('greaterThan')}</option>
                  <option value="<">{t('lessThan')}</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px' }}>{t('value')}</label>
                {columns.find(c => c.name === filterField)?.config?.uiType === 'SINGLE_SELECT' ? (
                  <select className="input-text" value={filterVal} onChange={e => setFilterVal(e.target.value)}>
                    <option value="">{t('selectValue')}</option>
                    {(columns.find(c => c.name === filterField)?.config?.options || []).map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input type="text" placeholder={t('value')} className="input-text" value={filterVal} onChange={e => setFilterVal(e.target.value)} />
                )}
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={applyFilter}>{t('applyFilter')}</button>
                <button className="btn" onClick={() => { setFilterConfig(null); setShowFilter(false); }}>{t('clear')}</button>
              </div>
            </div>
          )}

          {/* Simple Sort Popover */}
          {showSort && (
            <div style={{ position: 'absolute', top: '35px', left: '80px', zIndex: 100, backgroundColor: 'var(--bg-panel)', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '240px' }}>
              <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>{t('sortRecords')}</div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px' }}>{t('field')}</label>
                <select className="input-text" value={sortField} onChange={e => setSortField(e.target.value)}>
                  <option value="">{t('selectField')}</option>
                  {columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px' }}>{t('direction')}</label>
                <select className="input-text" value={sortDir} onChange={e => setSortDir(e.target.value)}>
                  <option value="ASC">{t('ascending')}</option>
                  <option value="DESC">{t('descending')}</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={applySort}>{t('applySort')}</button>
                <button className="btn" onClick={() => { setSortConfig(null); setShowSort(false); }}>{t('clear')}</button>
              </div>
            </div>
          )}

          {/* Simple Group Popover */}
          {showGroup && (
            <div style={{ position: 'absolute', top: '35px', left: '160px', zIndex: 100, backgroundColor: 'var(--bg-panel)', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '220px' }}>
              <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>{t('groupRecords')}</div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px' }}>{t('field')}</label>
                <select className="input-text" value={groupField} onChange={e => setGroupField(e.target.value)}>
                  <option value="">{t('selectField')}</option>
                  {columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { setGroupConfig({ field: groupField }); setShowGroup(false); }}>{t('applyGroup')}</button>
                <button className="btn" onClick={() => { setGroupConfig(null); setShowGroup(false); }}>{t('clear')}</button>
              </div>
            </div>
          )}

          {/* Simple Fields Popover */}
          {showFields && (
            <div style={{ position: 'absolute', top: '35px', left: '220px', zIndex: 100, backgroundColor: 'var(--bg-panel)', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '200px' }}>
              <div style={{ fontWeight: 500, borderBottom: '1px solid var(--border-color)', paddingBottom: '4px', marginBottom: '4px' }}>{t('toggleFields')}</div>
              {columns.map(col => (
                <label key={col.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={!hiddenFields.includes(col.name)} 
                    onChange={(e) => {
                      if (e.target.checked) setHiddenFields(prev => prev.filter(f => f !== col.name));
                      else setHiddenFields(prev => [...prev, col.name]);
                    }}
                  />
                  {col.name}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
