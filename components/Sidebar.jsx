'use client';
import { useState, useEffect } from 'react';
import { ChevronDown, Plus, Search, Star, Trash, Settings, Table2, Folder, LayoutDashboard, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/AppContext';

export default function Sidebar({ project, tables, activeTable, activeView, onSelectTable, onSelectView, setTables }) {
  const router = useRouter();
  const { t } = useApp();

  const [expanded, setExpanded] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);

  // Load favorites from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`pulsedb_favorites_${project}`);
    if (saved) setFavorites(JSON.parse(saved));
  }, [project]);

  const saveFavorites = (newFavs) => {
    setFavorites(newFavs);
    localStorage.setItem(`pulsedb_favorites_${project}`, JSON.stringify(newFavs));
  };

  const toggleFavorite = (tableName, e) => {
    e.stopPropagation();
    const isFav = favorites.includes(tableName);
    saveFavorites(isFav ? favorites.filter(f => f !== tableName) : [...favorites, tableName]);
  };

  const handleCreateTable = async (e) => {
    if (e.key === 'Enter' && newTableName.trim()) {
      const res = await fetch(`/api/projects/${project}/tables`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableName: newTableName.trim() })
      });
      if (res.ok) {
        setTables([...tables, newTableName.trim()]);
        onSelectTable(newTableName.trim());
        setNewTableName('');
        setIsCreating(false);
      }
    }
  };

  const filteredTables = tables.filter(t => t.toLowerCase().includes(search.toLowerCase()));
  const displayTables = showFavorites ? filteredTables.filter(t => favorites.includes(t)) : filteredTables;

  return (
    <div style={{
      width: '240px',
      minWidth: '240px',
      height: '100%',
      backgroundColor: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => router.push('/')}>
        <img 
          src="/assets/isologo-pulsedb.svg" 
          alt="PulseDB" 
          style={{ width: '26px', height: '26px', filter: 'brightness(0) invert(1)' }} 
        />
        <span style={{ fontWeight: 700, fontSize: '18px', letterSpacing: '0.5px' }}>PulseDB</span>
      </div>

      {/* Search */}
      <div style={{ padding: '0 16px 12px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '8px', top: '9px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder={t('search')}
            className="input-text"
            style={{ paddingLeft: '28px', backgroundColor: 'var(--bg-dark)' }}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Main Navigation */}
      <div style={{ padding: '0 16px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <button
          className="btn"
          style={{
            width: '100%',
            justifyContent: 'flex-start',
            border: 'none',
            backgroundColor: activeView === 'dashboard' ? 'rgba(47, 129, 247, 0.12)' : 'transparent',
            color: activeView === 'dashboard' ? 'var(--accent-primary)' : 'var(--text-main)',
            fontSize: '13px',
            gap: '8px',
            padding: '6px 8px',
            borderRadius: '6px'
          }}
          onClick={() => onSelectView('dashboard')}
        >
          <LayoutDashboard size={14} />
          <span>Dashboard</span>
        </button>
        <button
          className="btn"
          style={{
            width: '100%',
            justifyContent: 'flex-start',
            border: 'none',
            backgroundColor: activeView === 'superpower' ? 'rgba(47, 129, 247, 0.12)' : 'transparent',
            color: activeView === 'superpower' ? 'var(--accent-primary)' : 'var(--text-main)',
            fontSize: '13px',
            gap: '8px',
            padding: '6px 8px',
            borderRadius: '6px'
          }}
          onClick={() => onSelectView('superpower')}
        >
          <Zap size={14} />
          <span>Superpower</span>
        </button>
      </div>

      {/* Favorites quick toggle bar */}
      {favorites.length > 0 && (
        <div style={{ padding: '0 8px 8px', display: 'flex', gap: '4px' }}>
          <button
            className="btn"
            style={{
              flex: 1,
              fontSize: '11px',
              border: 'none',
              padding: '4px 8px',
              backgroundColor: showFavorites ? 'rgba(255,193,7,0.1)' : 'transparent',
              color: showFavorites ? '#ffd700' : 'var(--text-muted)'
            }}
            onClick={() => setShowFavorites(!showFavorites)}
          >
            <Star size={12} fill={showFavorites ? '#ffd700' : 'none'} stroke={showFavorites ? '#ffd700' : 'currentColor'} />
            {t('favorites')} ({favorites.length})
          </button>
        </div>
      )}

      {/* Projects / DB List */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ padding: '0 8px' }}>

          <div
            className="btn"
            style={{ width: '100%', justifyContent: 'space-between', border: 'none', backgroundColor: 'transparent' }}
            onClick={() => setExpanded(!expanded)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Folder size={14} style={{ color: 'var(--accent-primary)' }} />
              <span style={{ fontSize: '13px', fontWeight: 500 }}>{project}</span>
            </div>
            <ChevronDown size={14} style={{ transform: expanded ? 'rotate(0)' : 'rotate(-90deg)', transition: 'transform 0.2s' }} />
          </div>

          {expanded && (
            <div style={{ paddingLeft: '24px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {displayTables.length === 0 && search && (
                <div style={{ padding: '8px', fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>{t('noResults')}</div>
              )}
              {displayTables.length === 0 && showFavorites && !search && (
                <div style={{ padding: '8px', fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>{t('noFavorites')}</div>
              )}

              {displayTables.map(tableName => {
                const isFav = favorites.includes(tableName);
                return (
                  <div
                    key={tableName}
                    className="btn"
                    style={{
                      width: '100%',
                      justifyContent: 'space-between',
                      border: 'none',
                      backgroundColor: activeTable === tableName ? 'rgba(47, 129, 247, 0.12)' : 'transparent',
                      color: activeTable === tableName ? 'var(--accent-primary)' : 'var(--text-main)',
                      padding: '6px 8px',
                      fontSize: '13px'
                    }}
                    onClick={() => onSelectTable(tableName)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
                      <Table2 size={13} style={{ flexShrink: 0, color: activeTable === tableName ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tableName}</span>
                    </div>
                    <button
                      onClick={(e) => toggleFavorite(tableName, e)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: isFav ? '#ffd700' : 'var(--text-muted)',
                        opacity: isFav ? 1 : 0,
                        transition: 'opacity 0.15s',
                        padding: '2px',
                        flexShrink: 0
                      }}
                      className="star-btn"
                    >
                      <Star size={12} fill={isFav ? '#ffd700' : 'none'} stroke={isFav ? '#ffd700' : 'currentColor'} />
                    </button>
                  </div>
                );
              })}

              {!showFavorites && (
                <>
                  {isCreating ? (
                    <div style={{ padding: '4px 8px' }}>
                      <input
                        type="text"
                        autoFocus
                        className="input-text"
                        style={{ padding: '4px 8px', fontSize: '13px' }}
                        placeholder={t('tableName')}
                        value={newTableName}
                        onChange={(e) => setNewTableName(e.target.value)}
                        onKeyDown={handleCreateTable}
                        onBlur={() => setIsCreating(false)}
                      />
                    </div>
                  ) : (
                    <div
                      className="btn"
                      style={{ width: '100%', justifyContent: 'flex-start', border: 'none', backgroundColor: 'transparent', padding: '6px 8px', fontSize: '13px', color: 'var(--text-muted)' }}
                      onClick={() => setIsCreating(true)}
                    >
                      <Plus size={14} />
                      {t('newTable')}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Tools */}
      <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div
          className="btn"
          style={{ width: '100%', justifyContent: 'flex-start', border: 'none', backgroundColor: 'transparent', color: 'var(--text-muted)' }}
          onClick={() => setShowFavorites(!showFavorites)}
        >
          <Star size={14} fill={showFavorites ? '#ffd700' : 'none'} stroke={showFavorites ? '#ffd700' : 'currentColor'} style={{ color: showFavorites ? '#ffd700' : undefined }} />
          <span style={{ color: showFavorites ? '#ffd700' : undefined }}>{t('favorites')}</span>
        </div>
        <div className="btn" style={{ width: '100%', justifyContent: 'flex-start', border: 'none', backgroundColor: 'transparent', color: 'var(--text-muted)' }}>
          <Trash size={14} />
          {t('trash')}
        </div>
        <div
          className="btn"
          style={{ width: '100%', justifyContent: 'flex-start', border: 'none', backgroundColor: 'transparent', color: 'var(--text-muted)' }}
          onClick={() => router.push('/settings')}
        >
          <Settings size={14} />
          {t('settings')}
        </div>
      </div>

      <style>{`
        .btn:hover .star-btn { opacity: 1 !important; }
      `}</style>
    </div>
  );
}
