import { lazy, Suspense, useMemo, useState } from 'react';
import { Alert, Button, CircularProgress } from '@mui/material';
import { Heart, LogOut } from 'lucide-react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { createApiRepository } from '../entities/apiRepository';
import useSession from '../features/useSession';
import AuthPage from '../pages/AuthPage';
import { sections } from './sections';

const WorkspacePage = lazy(() => import('../pages/WorkspacePage'));

export default function App() {
  const session = useSession();
  const repository = useMemo(() => createApiRepository(session.request), [session.request]);
  const [selected, setSelected] = useState<number>();
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  async function logout() {
    setSigningOut(true);
    setLogoutError('');
    try {
      await session.signOut();
      setSelected(undefined);
    } catch (failure) {
      setLogoutError(failure instanceof Error ? failure.message : 'Не удалось завершить сессию.');
    } finally {
      setSigningOut(false);
    }
  }

  if (session.loading) return <main className="auth-page">
    <div className="screen-state" role="status"><CircularProgress size={24} color="inherit" />Проверяем сессию…</div>
  </main>;

  if (session.error) return <main className="auth-page">
    <Alert severity="error" action={<Button color="inherit" onClick={session.restore}>Повторить</Button>}>{session.error}</Alert>
  </main>;

  if (!session.user) return <Routes>
    <Route path="/login" element={<AuthPage key="login" onSubmit={session.signIn} />} />
    <Route path="/register" element={<AuthPage key="register" register onSubmit={session.signIn} />} />
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>;

  return <div className="app">
    <aside className="sidebar">
      <Link to="/" className="brand"><span className="brand-mark"><Heart size={23} strokeWidth={3} /></span><span>ФАКТУРА<small>Ассистент журналиста</small></span></Link>
      <nav aria-label="Разделы">{sections.map(({ path, label, icon: Icon }) =>
        <NavLink key={path} to={path} end><Icon size={20} /><span>{label}</span></NavLink>,
      )}</nav>
    </aside>
    <main>
      <div className="topline">
        <span>Рабочее пространство</span>
        <div className="account">
          <span>{session.user.email}</span>
          <Button size="small" color="inherit" startIcon={<LogOut size={15} />} onClick={logout} disabled={signingOut}>Выйти</Button>
        </div>
      </div>
      {logoutError && <Alert severity="error">{logoutError}</Alert>}
      <Suspense fallback={<div className="screen-state" role="status"><CircularProgress size={24} color="inherit" />Загрузка…</div>}>
        <Routes>
          {sections.map((section) => <Route key={section.path} path={section.path} element={
            <WorkspacePage key={section.kind} section={section} repository={repository} selected={selected} onSelect={setSelected} />
          } />)}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </main>
  </div>;
}
