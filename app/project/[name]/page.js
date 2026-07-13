'use client';
import { use, useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import DataGrid from '@/components/DataGrid';
import SuperpowerView from '@/components/SuperpowerView';
import DashboardView from '@/components/DashboardView';

export default function ProjectDashboard({ params }) {
  const unwrappedParams = use(params);
  const projectName = unwrappedParams.name;
  
  const [tables, setTables] = useState([]);
  const [activeTable, setActiveTable] = useState('');

  // Lifted state
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [activeView, setActiveView] = useState('table'); // 'table', 'dashboard', 'superpower'
  const [refreshCounter, setRefreshCounter] = useState(0);
  
  // DataGrid state managed from TopBar
  const [filterConfig, setFilterConfig] = useState(null); // { field, operator, value }
  const [sortConfig, setSortConfig] = useState(null);     // { field, direction }
  const [groupConfig, setGroupConfig] = useState(null);   // { field }
  const [hiddenFields, setHiddenFields] = useState([]);   // array of column names
  const [editMode, setEditMode] = useState(false);        // true = admin schema

  // Fetch tables on mount
  useEffect(() => {
    fetch(`/api/projects/${projectName}/tables`)
      .then(res => res.json())
      .then(data => {
        setTables(data);
        if (data.length > 0) setActiveTable(data[0]);
      })
      .catch(console.error);
  }, [projectName]);

  return (
    <div className="app-container">
      <Sidebar 
        project={projectName} 
        tables={tables} 
        activeTable={activeTable} 
        activeView={activeView}
        onSelectTable={(tbl) => { setActiveTable(tbl); setActiveView('table'); }}
        onSelectView={setActiveView}
        setTables={setTables}
      />
      
      <div className="main-content">
        {activeView === 'dashboard' && (
          <DashboardView project={projectName} tables={tables} />
        )}
        
        {activeView === 'superpower' && (
          <SuperpowerView project={projectName} tables={tables} />
        )}
        
        {activeView === 'table' && (
          activeTable ? (
            <>
              <TopBar 
                projectName={projectName} 
                tableName={activeTable} 
                onNewRecord={() => setIsRecordModalOpen(true)}
                onSuperpower={() => setActiveView('superpower')}
                filterConfig={filterConfig}
                setFilterConfig={setFilterConfig}
                sortConfig={sortConfig}
                setSortConfig={setSortConfig}
                groupConfig={groupConfig}
                setGroupConfig={setGroupConfig}
                hiddenFields={hiddenFields}
                setHiddenFields={setHiddenFields}
                editMode={editMode}
                setEditMode={setEditMode}
              />
              <DataGrid 
                projectName={projectName} 
                tableName={activeTable} 
                isRecordModalOpen={isRecordModalOpen}
                setIsRecordModalOpen={setIsRecordModalOpen}
                filterConfig={filterConfig}
                sortConfig={sortConfig}
                groupConfig={groupConfig}
                hiddenFields={hiddenFields}
                editMode={editMode}
                refreshCounter={refreshCounter}
              />
            </>
          ) : (
            <div className="flex-center" style={{ flex: 1, color: 'var(--text-muted)' }}>
              No tables yet. Create one from the sidebar.
            </div>
          )
        )}
      </div>
    </div>
  );
}
