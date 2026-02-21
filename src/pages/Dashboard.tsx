import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Task, Issue, Project } from '../types';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Filter } from 'lucide-react';

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');

  useEffect(() => {
    const fetchData = async () => {
      const [taskSnap, issueSnap, projectSnap] = await Promise.all([
        getDocs(collection(db, 'tasks')),
        getDocs(collection(db, 'issues')),
        getDocs(collection(db, 'projects'))
      ]);
      setTasks(taskSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
      setIssues(issueSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Issue)));
      setProjects(projectSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <div>読み込み中...</div>;

  const filteredTasks = selectedProjectId === 'all' ? tasks : tasks.filter(t => t.projectId === selectedProjectId);
  const filteredIssues = selectedProjectId === 'all' ? issues : issues.filter(i => i.projectId === selectedProjectId);

  const taskStats = {
    total: filteredTasks.length,
    completed: filteredTasks.filter(t => t.status === '完了').length,
    rate: filteredTasks.length > 0 ? Math.round((filteredTasks.filter(t => t.status === '完了').length / filteredTasks.length) * 100) : 0
  };

  const issueStats = {
    total: filteredIssues.length,
    completed: filteredIssues.filter(i => i.status === '完了').length,
    rate: filteredIssues.length > 0 ? Math.round((filteredIssues.filter(i => i.status === '完了').length / filteredIssues.length) * 100) : 0
  };

  const taskPieData = [
    { name: '完了', value: taskStats.completed, color: '#22c55e' },
    { name: '未完了', value: taskStats.total - taskStats.completed, color: '#e2e8f0' }
  ];

  const issuePieData = [
    { name: '完了', value: issueStats.completed, color: '#ef4444' },
    { name: '未完了', value: issueStats.total - issueStats.completed, color: '#e2e8f0' }
  ];

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>ダッシュボード</h1>

      <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <Filter size={20} />
        <span style={{ fontWeight: 'bold' }}>対象プロジェクト:</span>
        <select value={selectedProjectId} onChange={e => setSelectedProjectId(e.target.value)} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}>
          <option value="all">すべてのプロジェクト</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <StatCard title="タスク総数" value={taskStats.total} color="#2563eb" />
        <StatCard title="タスク完了率" value={`${taskStats.rate}%`} color="#22c55e" />
        <StatCard title="Issue総数" value={issueStats.total} color="#ef4444" />
        <StatCard title="Issue完了率" value={`${issueStats.rate}%`} color="#f59e0b" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <ChartCard title="タスク完了状況" data={taskPieData} />
        <ChartCard title="Issue完了状況" data={issuePieData} />
      </div>
    </div>
  );
}

function StatCard({ title, value, color }: { title: string, value: string | number, color: string }) {
  return (
    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: `4px solid ${color}` }}>
      <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{title}</p>
      <h2 style={{ fontSize: '1.5rem', color: '#1e293b' }}>{value}</h2>
    </div>
  );
}

function ChartCard({ title, data }: { title: string, data: any[] }) {
  return (
    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <h3>{title}</h3>
      <div style={{ height: '300px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
              {data.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
