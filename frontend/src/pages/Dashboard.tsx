import { useEffect, useMemo, useState } from 'react';
import { Task, createTask, deleteTask, getTasks, updateTask } from '../api';
import { clearToken } from '../auth';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [taskCategory, setTaskCategory] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const categories = useMemo(() => Array.from(new Set(tasks.map(t => t.category))).sort(), [tasks]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await getTasks(category || undefined);
      setTasks(data);
    } catch (e: any) {
      setError(e?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [category]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !taskCategory) return;
    const newTask = await createTask({ title, description: desc || undefined, category: taskCategory });
    setTasks(prev => [newTask, ...prev]);
    setTitle(''); setDesc(''); setTaskCategory('');
  }

  async function toggleDone(t: Task) {
    const updated = await updateTask(t.id, { isDone: !t.isDone });
    setTasks(prev => prev.map(p => p.id === t.id ? updated : p));
  }

  async function removeTask(id: string) {
    await deleteTask(id);
    setTasks(prev => prev.filter(p => p.id !== id));
  }

  function logout() {
    clearToken();
    navigate('/auth');
  }

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Dashboard</h2>
        <button onClick={logout}>Logout</button>
      </header>

      <section className="card" style={{ marginBottom: 16 }}>
        <h3>Add Task</h3>
        <form onSubmit={addTask} style={{ display: 'grid', gap: 8 }}>
          <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
          <input placeholder="Description (optional)" value={desc} onChange={e => setDesc(e.target.value)} />
          <input placeholder="Category" value={taskCategory} onChange={e => setTaskCategory(e.target.value)} required />
          <button type="submit" className="primary">Add</button>
        </form>
      </section>

      <section className="card">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
          <strong>Filter:</strong>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">All</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={load} disabled={loading}>{loading ? 'Loading…' : 'Refresh'}</button>
        </div>
        {error && <div className="error">{error}</div>}
        <ul className="list">
          {tasks.map(t => (
            <li key={t.id} className="list-item">
              <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="checkbox" checked={t.isDone} onChange={() => toggleDone(t)} />
                <span style={{ textDecoration: t.isDone ? 'line-through' : 'none' }}>{t.title}</span>
                <small className="tag">{t.category}</small>
              </label>
              <div style={{ marginLeft: 26, color: '#666' }}>{t.description}</div>
              <div style={{ marginLeft: 'auto' }}>
                <button onClick={() => removeTask(t.id)} className="danger">Delete</button>
              </div>
            </li>
          ))}
          {tasks.length === 0 && <li className="muted">No tasks yet.</li>}
        </ul>
      </section>
    </div>
  );
}

