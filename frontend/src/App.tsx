import './App.css';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import { isAuthed } from './auth';

function Protected({ children }: { children: JSX.Element }) {
  return isAuthed() ? children : <Navigate to="/auth" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/app" element={<Protected><Dashboard /></Protected>} />
        <Route path="*" element={<Navigate to={isAuthed() ? '/app' : '/auth'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
