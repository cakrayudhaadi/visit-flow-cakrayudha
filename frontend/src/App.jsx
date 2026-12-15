import { useEffect, useState } from 'react';
import { LOGOUT_EVENT } from './api/http.js';
import { session } from './api/session.js';
import Header from './components/layout/Header.jsx';
import EntitiesPage from './pages/EntitiesPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import VisitsPage from './pages/VisitsPage.jsx';

export default function App() {
  const [user, setUser] = useState(() => session.get()?.user ?? null);
  const [view, setView] = useState('visits');

  // Dipicu saat server menolak token (kedaluwarsa atau tidak valid).
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener(LOGOUT_EVENT, onLogout);
    return () => window.removeEventListener(LOGOUT_EVENT, onLogout);
  }, []);

  function logout() {
    session.clear();
    setUser(null);
    setView('visits');
  }

  if (!user) return <LoginPage onLogin={setUser} />;

  return (
    <div className="shell">
      <Header user={user} view={view} onViewChange={setView} onLogout={logout} />
      <main className="content">
        {view === 'visits' ? <VisitsPage user={user} /> : <EntitiesPage />}
      </main>
    </div>
  );
}
