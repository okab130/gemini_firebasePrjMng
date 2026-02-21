import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, AlertCircle, BarChart, Columns, Database, LogOut, FolderKanban } from 'lucide-react';
import { auth } from '../firebase/config';

export default function Sidebar() {
  const handleLogout = () => {
    auth.signOut();
  };

  const navItems = [
    { to: '/', label: 'ダッシュボード', icon: <LayoutDashboard size={20} /> },
    { to: '/projects', label: 'プロジェクト管理', icon: <FolderKanban size={20} /> },
    { to: '/tasks', label: 'タスク管理', icon: <CheckSquare size={20} /> },
    { to: '/issues', label: '課題管理', icon: <AlertCircle size={20} /> },
    { to: '/kanban', label: 'カンバンボード', icon: <Columns size={20} /> },
    { to: '/gantt', label: 'ガントチャート', icon: <BarChart size={20} /> },
    { to: '/master', label: '機能分類マスタ', icon: <Database size={20} /> },
  ];

  return (
    <div style={{ width: '240px', background: '#1e293b', color: 'white', height: '100vh', padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ marginBottom: '2rem', fontSize: '1.25rem' }}>プロジェクト管理プロ</h2>
      <nav style={{ flex: 1 }}>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {navItems.map((item) => (
            <li key={item.to} style={{ marginBottom: '0.5rem' }}>
              <NavLink
                to={item.to}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem',
                  borderRadius: '4px',
                  textDecoration: 'none',
                  color: isActive ? 'white' : '#94a3b8',
                  background: isActive ? '#334155' : 'transparent',
                })}
              >
                {item.icon}
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <button
        onClick={handleLogout}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.75rem',
          background: 'none',
          border: 'none',
          color: '#ef4444',
          cursor: 'pointer',
          textAlign: 'left',
          width: '100%'
        }}
      >
        <LogOut size={20} />
        ログアウト
      </button>
    </div>
  );
}
