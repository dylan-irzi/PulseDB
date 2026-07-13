'use client';
import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '@/lib/AppContext';

export default function ColumnFormModal({ onClose, onSave }) {
  const { t } = useApp();
  const [colName, setColName] = useState('');
  const [colType, setColType] = useState('TEXT');
  const [colOptions, setColOptions] = useState('');
  const [isRequired, setIsRequired] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!colName.trim()) return;
    
    let sqlColumnType = 'TEXT';
    if (colType === 'INTEGER') sqlColumnType = 'INTEGER';
    if (colType === 'REAL' || colType === 'CURRENCY') sqlColumnType = 'REAL';

    const advancedConfig = { uiType: colType, required: isRequired };
    if (colType === 'SINGLE_SELECT') {
      advancedConfig.options = colOptions ? colOptions.split(',').map(o => o.trim()) : ['Option A', 'Option B'];
    }
    
    onSave({ columnName: colName.trim(), columnType: sqlColumnType, advancedConfig });
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 200,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="glass-panel" style={{ width: '350px', backgroundColor: 'var(--bg-panel)', padding: '24px', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>{t('addFieldTitle')}</h2>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>{t('fieldName')}</label>
            <input type="text" className="input-text" autoFocus value={colName} onChange={e => setColName(e.target.value)} required placeholder={t('placeholderFieldName')} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>{t('fieldType')}</label>
            <select className="input-text" value={colType} onChange={e => setColType(e.target.value)}>
              <option value="TEXT">{t('typeText')}</option>
              <option value="INTEGER">{t('typeNumber')}</option>
              <option value="REAL">{t('typeDecimal')}</option>
              <option value="CURRENCY">{t('typeCurrency')}</option>
              <option value="DATE">{t('typeDate')}</option>
              <option value="SINGLE_SELECT">{t('typeSelect')}</option>
            </select>
          </div>

          {colType === 'SINGLE_SELECT' && (
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>{t('optionsLabel')}</label>
              <input type="text" className="input-text" value={colOptions} onChange={e => setColOptions(e.target.value)} required placeholder={t('placeholderOpts')} />
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0' }}>
            <input 
              type="checkbox" 
              id="isRequiredCheck"
              checked={isRequired} 
              onChange={e => setIsRequired(e.target.checked)} 
              style={{ cursor: 'pointer' }}
            />
            <label htmlFor="isRequiredCheck" style={{ fontSize: '13px', cursor: 'pointer', userSelect: 'none' }}>
              {t('requiredField') || 'Campo Obligatorio'}
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px' }}>
            <button type="button" className="btn" onClick={onClose}>{t('cancel')}</button>
            <button type="submit" className="btn btn-primary">{t('createField')}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
