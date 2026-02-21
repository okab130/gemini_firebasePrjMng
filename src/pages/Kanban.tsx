import React, { useState, useEffect } from 'react';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Task, Issue, Status, Project } from '../types';
import { Filter } from 'lucide-react';

interface KanbanItem {
  id: string;
  projectId: string;
  title: string;
  type: 'task' | 'issue';
  status: Status;
}

export default function Kanban() {
  const [items, setItems] = useState<KanbanItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterProjectId, setFilterProjectId] = useState<string>('all');

  const fetchData = async () => {
    setLoading(true);
    const [taskSnap, issueSnap, projectSnap] = await Promise.all([
      getDocs(collection(db, 'tasks')),
      getDocs(collection(db, 'issues')),
      getDocs(collection(db, 'projects'))
    ]);
    
    const tasks = taskSnap.docs.map(doc => ({ id: doc.id, projectId: (doc.data() as Task).projectId, title: (doc.data() as Task).title, status: (doc.data() as Task).status, type: 'task' } as KanbanItem));
    const issues = issueSnap.docs.map(doc => ({ id: doc.id, projectId: (doc.data() as Issue).projectId, title: (doc.data() as Issue).title, status: (doc.data() as Issue).status, type: 'issue' } as KanbanItem));
    
    setItems([...tasks, ...issues]);
    setProjects(projectSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateStatus = async (id: string, type: 'task' | 'issue', newStatus: Status) => {
    try {
      const collectionName = type === 'task' ? 'tasks' : 'issues';
      await updateDoc(doc(db, collectionName, id), { status: newStatus });
      setItems(items.map(item => item.id === id ? { ...item, status: newStatus } : item));
    } catch (err) { console.error(err); }
  };

  const filteredItems = filterProjectId === 'all' ? items : items.filter(i => i.projectId === filterProjectId);
  const getProjectName = (id: string) => projects.find(p => p.id === id)?.name || '未設定';

  if (loading) return <div>読み込み中...</div>;

  const columns: { title: Status, color: string }[] = [
    { title: '予定', color: '#3b82f6' },
    { title: '作業中', color: '#f59e0b' },
    { title: '完了', color: '#10b981' }
  ];

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>カンバンボード</h1>
      
      <div style={{ background: '#e2e8f0', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Filter size={20} />
        <span style={{ fontWeight: 'bold' }}>プロジェクトで絞り込み:</span>
        <select value={filterProjectId} onChange={e => setFilterProjectId(e.target.value)} style={{ padding: '0.5rem', borderRadius: '4px' }}>
          <option value="all">すべて表示</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', height: 'calc(100vh - 250px)' }}>
        {columns.map(col => (
          <div key={col.title} style={{ background: '#f1f5f9', borderRadius: '8px', padding: '1rem', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ borderBottom: `3px solid ${col.color}`, paddingBottom: '0.5rem', marginBottom: '1rem' }}>{col.title}</h3>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {filteredItems.filter(i => i.status === col.title).map(item => (
                <div key={item.id} style={{ background: 'white', padding: '1rem', borderRadius: '4px', marginBottom: '0.75rem', boxShadow: '0 1px 2px rgba(0,0,0,0.1)', borderLeft: `4px solid ${item.type === 'task' ? '#2563eb' : '#ef4444'}` }}>
                  <div style={{ fontSize: '0.65rem', color: '#64748b' }}>{getProjectName(item.projectId)}</div>
                  <div style={{ fontWeight: 'bold', margin: '0.25rem 0' }}>{item.title}</div>
                  <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.5rem' }}>
                    {col.title !== '予定' && <button onClick={() => updateStatus(item.id, item.type, '予定')} style={{ fontSize: '0.6rem' }}>予定</button>}
                    {col.title !== '作業中' && <button onClick={() => updateStatus(item.id, item.type, '作業中')} style={{ fontSize: '0.6rem' }}>作業中</button>}
                    {col.title !== '完了' && <button onClick={() => updateStatus(item.id, item.type, '完了')} style={{ fontSize: '0.6rem' }}>完了</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
