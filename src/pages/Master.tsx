import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { FunctionMaster, Project } from '../types';
import { Plus, Edit, Trash2, X, Check, Copy, Filter } from 'lucide-react';

export default function Master() {
  const [masters, setMasters] = useState<FunctionMaster[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterProjectId, setFilterProjectId] = useState<string>('all');
  
  const initialForm = { projectId: '', system: '', function: '', screenReport: '' };
  const [newMaster, setNewMaster] = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);

  const fetchData = async () => {
    setLoading(true);
    const [masterSnap, projectSnap] = await Promise.all([
      getDocs(collection(db, 'functionMasters')),
      getDocs(collection(db, 'projects'))
    ]);
    setMasters(masterSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as FunctionMaster)));
    setProjects(projectSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMaster.projectId) { alert('プロジェクトを選択してください'); return; }
    try {
      await addDoc(collection(db, 'functionMasters'), newMaster);
      setNewMaster({ ...newMaster, system: '', function: '', screenReport: '' });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleCopy = (master: FunctionMaster) => {
    setNewMaster({
      projectId: master.projectId,
      system: `${master.system} (コピー)`,
      function: master.function,
      screenReport: master.screenReport
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEdit = (master: FunctionMaster) => {
    setEditingId(master.id);
    setEditForm({
      projectId: master.projectId,
      system: master.system,
      function: master.function,
      screenReport: master.screenReport
    });
  };

  const handleUpdate = async (id: string) => {
    try {
      await updateDoc(doc(db, 'functionMasters', id), editForm);
      setEditingId(null);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('本当に削除しますか？')) {
      try {
        await deleteDoc(doc(db, 'functionMasters', id));
        fetchData();
      } catch (err) { console.error(err); }
    }
  };

  const filteredMasters = filterProjectId === 'all' ? masters : masters.filter(m => m.projectId === filterProjectId);
  const getProjectName = (id: string) => projects.find(p => p.id === id)?.name || '未設定';

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>機能分類マスタ</h1>

      {/* フィルター */}
      <div style={{ background: '#e2e8f0', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Filter size={20} />
        <span style={{ fontWeight: 'bold' }}>プロジェクトで絞り込み:</span>
        <select value={filterProjectId} onChange={e => setFilterProjectId(e.target.value)} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}>
          <option value="all">すべて表示</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {/* 新規登録フォーム */}
      <form onSubmit={handleAdd} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', alignItems: 'flex-end', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.25rem' }}>プロジェクト</label>
          <select value={newMaster.projectId} onChange={e => setNewMaster({...newMaster, projectId: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}>
            <option value="">選択してください</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.25rem' }}>システム名</label>
          <input type="text" value={newMaster.system} onChange={e => setNewMaster({...newMaster, system: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.25rem' }}>機能名</label>
          <input type="text" value={newMaster.function} onChange={e => setNewMaster({...newMaster, function: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.25rem' }}>画面・帳票名</label>
          <input type="text" value={newMaster.screenReport} onChange={e => setNewMaster({...newMaster, screenReport: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
        </div>
        <button type="submit" style={{ padding: '0.5rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          <Plus size={18} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> 登録
        </button>
      </form>

      {/* マスタ一覧 */}
      <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '1rem' }}>プロジェクト</th>
              <th style={{ padding: '1rem' }}>システム名</th>
              <th style={{ padding: '1rem' }}>機能名</th>
              <th style={{ padding: '1rem' }}>画面・帳票名</th>
              <th style={{ padding: '1rem' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>読み込み中...</td></tr>
            ) : filteredMasters.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>データがありません。</td></tr>
            ) : (
              filteredMasters.map(master => (
                <tr key={master.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  {editingId === master.id ? (
                    <>
                      <td style={{ padding: '0.75rem' }}>
                        <select value={editForm.projectId} onChange={e => setEditForm({...editForm, projectId: e.target.value})} style={{ width: '100%' }}>
                          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </td>
                      <td style={{ padding: '0.75rem' }}><input type="text" value={editForm.system} onChange={e => setEditForm({...editForm, system: e.target.value})} style={{ width: '100%' }} /></td>
                      <td style={{ padding: '0.75rem' }}><input type="text" value={editForm.function} onChange={e => setEditForm({...editForm, function: e.target.value})} style={{ width: '100%' }} /></td>
                      <td style={{ padding: '0.75rem' }}><input type="text" value={editForm.screenReport} onChange={e => setEditForm({...editForm, screenReport: e.target.value})} style={{ width: '100%' }} /></td>
                      <td style={{ padding: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleUpdate(master.id)} style={{ padding: '0.25rem', background: '#22c55e', color: 'white', border: 'none', borderRadius: '4px' }}><Check size={18} /></button>
                        <button onClick={() => setEditingId(null)} style={{ padding: '0.25rem', background: '#94a3b8', color: 'white', border: 'none', borderRadius: '4px' }}><X size={18} /></button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: '1rem' }}>{getProjectName(master.projectId)}</td>
                      <td style={{ padding: '1rem' }}>{master.system}</td>
                      <td style={{ padding: '1rem' }}>{master.function}</td>
                      <td style={{ padding: '1rem' }}>{master.screenReport}</td>
                      <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleCopy(master)} title="複写" style={{ padding: '0.25rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}><Copy size={18} /></button>
                        <button onClick={() => handleEdit(master)} title="編集" style={{ padding: '0.25rem', background: '#64748b', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}><Edit size={18} /></button>
                        <button onClick={() => handleDelete(master.id)} title="削除" style={{ padding: '0.25rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}><Trash2 size={18} /></button>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
