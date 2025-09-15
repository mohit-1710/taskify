import { useState } from 'react';
import { login, register } from '../api';
import { saveToken } from '../auth';
import { useNavigate } from 'react-router-dom';

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (mode === 'register') {
        await register(name, email, password);
        const res = await login(email, password);
        saveToken(res.token);
      } else {
        const res = await login(email, password);
        saveToken(res.token);
      }
      navigate('/app');
    } catch (err: any) {
      setError(err?.message || 'Something went wrong');
    }
  }

  return (
    <div className="container">
      <h1>Taskify</h1>
      <div className="card">
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <button className={mode === 'login' ? 'primary' : ''} onClick={() => setMode('login')}>Login</button>
          <button className={mode === 'register' ? 'primary' : ''} onClick={() => setMode('register')}>Register</button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8 }}>
          {mode === 'register' && (
            <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
          )}
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="submit" className="primary">{mode === 'login' ? 'Login' : 'Create Account'}</button>
          {error && <div className="error">{error}</div>}
        </form>
      </div>
    </div>
  );
}

