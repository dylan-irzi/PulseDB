'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Database, Plus } from 'lucide-react';

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [newProject, setNewProject] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => setProjects(data))
      .catch(err => console.error(err));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newProject) return;
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newProject })
    });
    if (res.ok) {
      router.push(`/project/${newProject}`);
    }
  };

  return (
    <div className="flex-center" style={{ width: '100%', height: '100%' }}>
      <div className="glass-panel" style={{ padding: '40px', width: '400px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
          <img 
            src="/assets/logo-pulsedb.svg" 
            alt="PulseDB" 
            style={{ width: '220px', height: 'auto', filter: 'brightness(0) invert(1)' }} 
          />
        </div>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '14px' }}>
          Select a workspace or create a new one.
        </p>

        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          <input 
            type="text" 
            className="input-text" 
            placeholder="New Project Name" 
            value={newProject}
            onChange={(e) => setNewProject(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={16} />
          </button>
        </form>

        <div style={{ textAlign: 'left' }}>
          <h2 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '12px', fontWeight: 600 }}>
            Recent Projects
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {projects.map(p => (
              <button 
                key={p.name}
                className="btn" 
                style={{ width: '100%', justifyContent: 'flex-start', padding: '12px' }}
                onClick={() => router.push(`/project/${p.name}`)}
              >
                <Database size={16} style={{ color: 'var(--accent-primary)' }} />
                {p.name}
              </button>
            ))}
            {projects.length === 0 && (
              <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>No projects found.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
