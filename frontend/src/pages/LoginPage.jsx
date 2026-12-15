import { useState } from 'react';
import { authApi } from '../api';
import { session } from '../api/session.js';
import Alert from '../components/common/Alert.jsx';
import Field from '../components/common/Field.jsx';

export default function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
  });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.username.trim() || !form.password) return setError('Username dan password wajib diisi.');
    setLoading(true);
    setError('');
    try {
      const data = await authApi.login(form.username.trim(), form.password);
      session.set(data);
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login">
      <form className="card form" onSubmit={handleSubmit} noValidate>
        <h1>Visit Flow</h1>
        <p className="muted">Masuk untuk mencatat dan memantau kunjungan.</p>
        {error && <Alert>{error}</Alert>}
        <Field label="Username">
          <input autoFocus autoComplete="username" {...bind('username')} />
        </Field>
        <Field label="Password">
          <input type="password" autoComplete="current-password" {...bind('password')} />
        </Field>
        <button className="btn btn-primary" disabled={loading}>{loading ? 'Memproses...' : 'Masuk'}</button>
        <p className="muted small">Akun demo: rina / rina123 · budi / budi123 · manager / manager123</p>
      </form>
    </main>
  );
}
