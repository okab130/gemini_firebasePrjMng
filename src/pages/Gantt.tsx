import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Task, Issue, FunctionMaster, Project } from '../types';
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { Filter } from 'lucide-react';

export default function Gantt() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [masters, setMasters] = useState<FunctionMaster[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterProjectId, setFilterProjectId] = useState<string>('all');

  useEffect(() => {
    const fetchData = async () => {
      const [taskSnap, issueSnap, masterSnap, projectSnap] = await Promise.all([
        getDocs(collection(db, 'tasks')),
        getDocs(collection(db, 'issues')),
        getDocs(collection(db, 'functionMasters')),
        getDocs(collection(db, 'projects'))
      ]);
      setTasks(taskSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
      setIssues(issueSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Issue)));
      setMasters(masterSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as FunctionMaster)));
      setProjects(projectSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
      setLoading(false);
    };
    fetchData();
  }, []);

  const startDate = startOfMonth(new Date());
  const endDate = endOfMonth(addDays(startDate, 60)); 
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const getFunctionLabel = (id: string) => {
    const m = masters.find(m => m.id === id);
    return m ? `${m.system} > ${m.function}` : '未設定';
  };

  const getProjectName = (id: string) => projects.find(p => p.id === id)?.name || '未設定';

  const allItems = [
    ...tasks.map(t => ({ ...t, type: 'task' })),
    ...issues.map(i => ({ ...i, type: 'issue' }))
  ].filter(item => filterProjectId === 'all' || item.projectId === filterProjectId)
   .sort((a, b) => a.startDate.localeCompare(b.startDate));

  if (loading) return <div>読み込み中...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>ガントチャート</h1>

      <div style={{ background: '#e2e8f0', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Filter size={20} />
        <span style={{ fontWeight: 'bold' }}>プロジェクトで絞り込み:</span>
        <select value={filterProjectId} onChange={e => setFilterProjectId(e.target.value)} style={{ padding: '0.5rem', borderRadius: '4px' }}>
          <option value="all">すべて表示</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div style={{ background: 'white', borderRadius: '8px', overflowX: 'auto', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', minWidth: 'fit-content' }}>
          <div style={{ width: '300px', flexShrink: 0, fontWeight: 'bold', padding: '0.5rem' }}>プロジェクト/タスク/課題</div>
          {days.map(day => (
            <div key={day.toISOString()} style={{ width: '40px', flexShrink: 0, textAlign: 'center', fontSize: '0.75rem', borderLeft: '1px solid #f1f5f9' }}>
              {format(day, 'MM/dd')}
            </div>
          ))}
        </div>
        {allItems.map(item => (
          <div key={item.id} style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', minWidth: 'fit-content' }}>
            <div style={{ width: '300px', flexShrink: 0, padding: '0.5rem', fontSize: '0.875rem' }}>
              <div style={{ fontSize: '0.7rem', color: '#3b82f6', fontWeight: 'bold' }}>{getProjectName(item.projectId)}</div>
              <div style={{ fontWeight: 'bold' }}>{item.title}</div>
              <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{getFunctionLabel(item.functionId)}</div>
            </div>
            <div style={{ display: 'flex', position: 'relative', flex: 1 }}>
               {days.map(day => (
                 <div key={day.toISOString()} style={{ width: '40px', flexShrink: 0, borderLeft: '1px solid #f8fafc' }}></div>
               ))}
               <GanttBar item={item} days={days} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function GanttBar({ item, days }: { item: any, days: Date[] }) {
  const itemStart = new Date(item.startDate);
  const itemEnd = new Date(item.endDate);
  
  const startIndex = days.findIndex(d => isSameDay(d, itemStart));
  const endIndex = days.findIndex(d => isSameDay(d, itemEnd));
  
  if (startIndex === -1 && endIndex === -1) return null;

  const left = (startIndex === -1 ? 0 : startIndex) * 40;
  const width = ((endIndex === -1 ? days.length : endIndex) - (startIndex === -1 ? 0 : startIndex) + 1) * 40;

  const color = item.status === '予定' ? '#3b82f6' : item.status === '作業中' ? '#f59e0b' : '#10b981';

  return (
    <div style={{ 
      position: 'absolute', top: '5px', left: `${left}px`, width: `${width}px`, 
      height: '24px', background: color, borderRadius: '4px', opacity: 0.8,
      fontSize: '0.7rem', color: 'white', display: 'flex', alignItems: 'center', paddingLeft: '0.5rem',
      whiteSpace: 'nowrap', overflow: 'hidden'
    }}>
      {item.status}
    </div>
  );
}
