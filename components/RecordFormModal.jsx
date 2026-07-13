'use client';
import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '@/lib/AppContext';

export default function RecordFormModal({ columns, onClose, onSave }) {
  const { t } = useApp();
  const [formData, setFormData] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (col, value) => {
    setFormData(prev => ({ ...prev, [col]: value }));
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="glass-panel" style={{ width: '400px', backgroundColor: 'var(--bg-panel)', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600 }}>{t('addNewRecordTitle')}</h2>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {columns.map(col => {
            if (col.name === 'id') return null;
            
            const metaType = col.config?.uiType || col.type; // Extract advanced type if exists
            const isReq = !!col.config?.required;

            return (
              <div key={col.name}>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  {col.name}
                  {isReq && <span style={{ color: 'var(--danger)', marginLeft: '2px' }}>*</span>}
                </label>
                
                {metaType === 'TEXT' && <input type="text" className="input-text" onChange={e => handleChange(col.name, e.target.value)} required={isReq} />}
                
                {metaType === 'INTEGER' && <input type="number" step="1" className="input-text" onChange={e => handleChange(col.name, e.target.value)} required={isReq} />}
                
                {metaType === 'REAL' && <input type="number" step="any" className="input-text" onChange={e => handleChange(col.name, e.target.value)} required={isReq} />}
                
                {metaType === 'DATE' && <input type="date" className="input-text" onChange={e => handleChange(col.name, e.target.value)} required={isReq} />}
                
                {metaType === 'CURRENCY' && (
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '10px', top: '8px', color: 'var(--text-muted)' }}>$</span>
                    <input type="number" step="0.01" className="input-text" style={{ paddingLeft: '24px' }} onChange={e => handleChange(col.name, e.target.value)} required={isReq} />
                  </div>
                )}
                
                {metaType === 'SINGLE_SELECT' && (
                  <select className="input-text" onChange={e => handleChange(col.name, e.target.value)} required={isReq}>
                    <option value="">{t('selectValue')}</option>
                    {(col.config?.options || []).map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                )}
                
                {metaType === 'MULTI_SELECT' && (
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>(Multi-select UI coming soon)</div>
                )}

              </div>
            );
          })}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
            <button type="button" className="btn" onClick={onClose}>{t('cancel')}</button>
            <button type="submit" className="btn btn-primary">{t('saveRecord')}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
