import { VIEWS } from '../../constants';

export default function Header({ user, view, onViewChange, onLogout }) {
  return (
    <header className="header">
      <h1 className="brand">Visit Flow</h1>
      <nav className="tabs" aria-label="Navigasi utama">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            className={`tab ${view === v.id ? 'is-active' : ''}`}
            aria-current={view === v.id ? 'page' : undefined}
            onClick={() => onViewChange(v.id)}
          >
            {v.label}
          </button>
        ))}
      </nav>
      <div className="user">
        <span className="muted">
          {user.name} · {user.role === 'manager' ? 'Manager' : 'Sales'}
        </span>
        <button className="btn" onClick={onLogout}>Keluar</button>
      </div>
    </header>
  );
}
