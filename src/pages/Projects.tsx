import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Project } from '../types';
import { Plus, Edit, Trash2, X, Check } from 'lucide-react';

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [editForm, setEditForm] = useState({ name: '', description: '' });

  const fetchProjects = async () => {
    setLoading(true);
    const querySnapshot = await getDocs(collection(db, 'projects'));
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
    setProjects(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'projects'), { ...newProject, createdAt: serverTimestamp() });
      setNewProject({ name: '', description: '' });
      fetchProjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingId(project.id);
    setEditForm({ name: project.name, description: project.description });
  };

  const handleUpdate = async (id: string) => {
    try {
      await updateDoc(doc(db, 'projects', id), editForm);
      setEditingId(null);
      fetchProjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('このプロジェクトに関連するデータが残っている可能性がありますが、本当に削除しますか？')) {
      try {
        await deleteDoc(doc(db, 'projects', id));
        fetchProjects();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>プロジェクト管理</h1>

      <form onSubmit={handleAdd} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'flex-end', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', marginBottom: '0.25rem' }}>プロジェクト名</label>
          <input type="text" value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
        </div>
        <div style={{ flex: 2 }}>
          <label style={{ display: 'block', marginBottom: '0.25rem' }}>概要</label>
          <input type="text" value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
        </div>
        <button type="submit" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', height: 'fit-content' }}>
          <Plus size={18} /> 新規登録
        </button>
      </form>

      <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '1rem' }}>プロジェクト名</th>
              <th style={{ padding: '1rem' }}>概要</th>
              <th style={{ padding: '1rem' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3} style={{ padding: '2rem', textAlign: 'center' }}>読み込み中...</td></tr>
            ) : projects.length === 0 ? (
              <tr><td colSpan={3} style={{ padding: '2rem', textAlign: 'center' }}>データがありません。</td></tr>
            ) : (
              projects.map(project => (
                <tr key={project.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  {editingId === project.id ? (
                    <>
                      <td style={{ padding: '0.75rem' }}><input type="text" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} style={{ width: '100%', padding: '0.25rem' }} /></td>
                      <td style={{ padding: '0.75rem' }}><input type="text" value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} style={{ width: '100%', padding: '0.25rem' }} /></td>
                      <td style={{ padding: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleUpdate(project.id)} style={{ padding: '0.25rem', background: '#22c55e', color: 'white', border: 'none', borderRadius: '4px' }}><Check size={18} /></button>
                        <button onClick={() => setEditingId(null)} style={{ padding: '0.25rem', background: '#94a3b8', color: 'white', border: 'none', borderRadius: '4px' }}><X size={18} /></button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: '1rem', fontWeight: 'bold' }}>{project.name}</td>
                      <td style={{ padding: '1rem' }}>{project.description}</td>
                      <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleEdit(project)} style={{ padding: '0.25rem', background: '#64748b', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}><Edit size={18} /></button>
                        <button onClick={() => handleDelete(project.id)} style={{ padding: '0.25rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}><Trash2 size={18} /></button>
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
