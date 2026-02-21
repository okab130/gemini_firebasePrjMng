import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Issues from './pages/Issues';
import Kanban from './pages/Kanban';
import Gantt from './pages/Gantt';
import Master from './pages/Master';
import './App.css';

// Protected Route component
const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.isApproved) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', textAlign: 'center', padding: '2rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>承認待ち</h2>
        <p style={{ marginBottom: '1.5rem', color: '#64748b' }}>アカウントがまだ管理者によって承認されていません。<br />承認されるまでお待ちください。</p>
        <button 
          onClick={() => window.location.reload()}
          style={{ padding: '0.5rem 1rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          更新する
        </button>
        <button 
          onClick={() => { import('./firebase/config').then(m => m.auth.signOut()); }}
          style={{ marginTop: '1rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', textDecoration: 'underline' }}
        >
          ログアウト
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: '2rem', background: '#f8fafc', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/issues" element={<Issues />} />
            <Route path="/kanban" element={<Kanban />} />
            <Route path="/gantt" element={<Gantt />} />
            <Route path="/master" element={<Master />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
