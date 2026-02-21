import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Issue, FunctionMaster, User, Status, Project } from '../types';
import { Plus, Edit, Trash2, X, Check, Filter } from 'lucide-react';

export default function Issues() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [masters, setMasters] = useState<FunctionMaster[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterProjectId, setFilterProjectId] = useState<string>('all');
  
  const initialForm = {
    projectId: '', title: '', description: '', assignee: '', functionId: '', 
    startDate: '', endDate: '', status: '予定' as Status
  };
  const [newForm, setNewForm] = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);

  const fetchData = async () => {
    setLoading(true);
    const [issueSnap, projectSnap, masterSnap, userSnap] = await Promise.all([
      getDocs(collection(db, 'issues')),
      getDocs(collection(db, 'projects')),
      getDocs(collection(db, 'functionMasters')),
      getDocs(collection(db, 'users'))
    ]);
    
    setIssues(issueSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Issue)));
    setProjects(projectSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
    setMasters(masterSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as FunctionMaster)));
    setUsers(userSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as User)));
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.projectId) { alert('プロジェクトを選択してください'); return; }
    try {
      await addDoc(collection(db, 'issues'), { ...newForm, createdAt: serverTimestamp() });
      setNewForm(initialForm);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleEdit = (issue: Issue) => {
    setEditingId(issue.id);
    setEditForm({
      projectId: issue.projectId, title: issue.title, description: issue.description, 
      assignee: issue.assignee, functionId: issue.functionId, 
      startDate: issue.startDate, endDate: issue.endDate, status: issue.status
    });
  };

  const handleUpdate = async (id: string) => {
    try {
      const updateData: any = { ...editForm };
      if (editForm.status === '完了' && issues.find(i => i.id === id)?.status !== '完了') {
        updateData.completedDate = new Date().toISOString().split('T')[0];
      }
      await updateDoc(doc(db, 'issues', id), updateData);
      setEditingId(null);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const filteredIssues = filterProjectId === 'all' 
    ? issues 
    : issues.filter(i => i.projectId === filterProjectId);

  const getProjectName = (id: string) => projects.find(p => p.id === id)?.name || '未設定';
  const getFunctionLabel = (id: string) => {
    const m = masters.find(m => m.id === id);
    return m ? `${m.system} > ${m.function}` : '未設定';
  };
  const getAssigneeName = (uid: string) => users.find(u => u.uid === uid)?.displayName || '未設定';

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>課題管理</h1>

      <div style={{ background: '#e2e8f0', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Filter size={20} />
        <span style={{ fontWeight: 'bold' }}>プロジェクトで絞り込み:</span>
        <select value={filterProjectId} onChange={e => setFilterProjectId(e.target.value)} style={{ padding: '0.5rem', borderRadius: '4px' }}>
          <option value="all">すべて表示</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <form onSubmit={handleAdd} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.25rem' }}>プロジェクト</label>
            <select value={newForm.projectId} onChange={e => setNewForm({...newForm, projectId: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}>
              <option value="">選択してください</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.25rem' }}>課題名</label>
            <input type="text" value={newForm.title} onChange={e => setNewForm({...newForm, title: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.25rem' }}>担当者</label>
            <select value={newForm.assignee} onChange={e => setNewForm({...newForm, assignee: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}>
              <option value="">選択してください</option>
              {users.map(u => <option key={u.uid} value={u.uid}>{u.displayName}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.25rem' }}>ステータス</label>
            <select value={newForm.status} onChange={e => setNewForm({...newForm, status: e.target.value as Status})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}>
              <option value="予定">予定</option><option value="作業中">作業中</option><option value="完了">完了</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          <div><label style={{ display: 'block' }}>発生日</label><input type="date" value={newForm.startDate} onChange={e => setNewForm({...newForm, startDate: e.target.value})} required style={{ width: '100%', padding: '0.5rem' }} /></div>
          <div><label style={{ display: 'block' }}>解消予定日</label><input type="date" value={newForm.endDate} onChange={e => setNewForm({...newForm, endDate: e.target.value})} required style={{ width: '100%', padding: '0.5rem' }} /></div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}><button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px' }}>課題を追加</button></div>
        </div>
      </form>

      <div style={{ background: 'white', borderRadius: '8px', overflowX: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '1000px' }}>
          <thead style={{ background: '#f1f5f9' }}>
            <tr><th style={{ padding: '1rem' }}>プロジェクト</th><th style={{ padding: '1rem' }}>課題名</th><th style={{ padding: '1rem' }}>担当者</th><th style={{ padding: '1rem' }}>ステータス</th><th style={{ padding: '1rem' }}>操作</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>読み込み中...</td></tr>
            ) : filteredIssues.map(issue => (
              <tr key={issue.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                {editingId === issue.id ? (
                  <td colSpan={5} style={{ padding: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.5rem' }}>
                      <select value={editForm.projectId} onChange={e => setEditForm({...editForm, projectId: e.target.value})}>
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <input type="text" value={editForm.title} onChange={e => setEditForm({...editForm, title: e.target.value})} />
                      <input type="date" value={editForm.startDate} onChange={e => setEditForm({...editForm, startDate: e.target.value})} />
                      <input type="date" value={editForm.endDate} onChange={e => setEditForm({...editForm, endDate: e.target.value})} />
                      <select value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value as Status})}>
                        <option value="予定">予定</option><option value="作業中">作業中</option><option value="完了">完了</option>
                      </select>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleUpdate(issue.id)} style={{ padding: '0.25rem', background: '#22c55e', color: 'white', border: 'none', borderRadius: '4px' }}><Check size={18} /></button>
                        <button onClick={() => setEditingId(null)} style={{ padding: '0.25rem', background: '#94a3b8', color: 'white', border: 'none', borderRadius: '4px' }}><X size={18} /></button>
                      </div>
                    </div>
                  </td>
                ) : (
                  <>
                    <td style={{ padding: '1rem' }}>{getProjectName(issue.projectId)}</td>
                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>{issue.title}</td>
                    <td style={{ padding: '1rem' }}>{getAssigneeName(issue.assignee)}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', background: issue.status === '予定' ? '#fee2e2' : '#dcfce7' }}>{issue.status}</span>
                    </td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleEdit(issue)} style={{ padding: '0.25rem', background: '#64748b', color: 'white', border: 'none', borderRadius: '4px' }}><Edit size={18} /></button>
                      <button onClick={() => (window.confirm('削除しますか？') && deleteDoc(doc(db, 'issues', issue.id)).then(fetchData))} style={{ padding: '0.25rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px' }}><Trash2 size={18} /></button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
