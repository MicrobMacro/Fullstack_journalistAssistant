import { Button } from '@mui/material';
import { Archive, ArrowUpRight, Clock3, FolderOpen, Heart, LayoutGrid, Network, ShieldCheck } from 'lucide-react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { demo, type Records } from './entities/data';
import RecordsView from './pages/RecordsView';

export const sections = [
  { path: '/', kind: 'investigations', label: 'Доска', title: 'Доска расследований', note: 'Дела редакции от первого зацепа до готового материала.', icon: LayoutGrid },
  { path: '/sources', kind: 'sources', label: 'Источники', title: 'Источники', note: 'Фиксируйте происхождение сведений и степень доверия.', icon: ShieldCheck },
  { path: '/connections', kind: 'connections', label: 'Карта связей', title: 'Карта связей', note: 'Сопоставляйте участников расследования и их связи.', icon: Network },
  { path: '/timeline', kind: 'events', label: 'Таймлайн', title: 'Таймлайн событий', note: 'Восстановите порядок событий в деле.', icon: Clock3 },
  { path: '/evidence', kind: 'evidence', label: 'Пакет доказательств', title: 'Пакет доказательств', note: 'Соберите подтверждающие материалы для редактора.', icon: Archive },
] satisfies { path: string; kind: keyof Records; label: string; title: string; note: string; icon: typeof Heart }[];

function Workspace({ section }: { section: typeof sections[number] }) {
  const Icon = section.icon;
  const board = section.kind === 'investigations';
  return <>
    <header className="hero">
      <div className="hero-copy"><h1>{section.title}</h1><p>{section.note}</p></div>
      <div className="hero-art" aria-hidden="true"><div className="hero-heart"><Heart /><Icon className="heart-icon" /></div></div>
    </header>
    <div className="section-bar">
      <h2>{board ? 'Расследования' : demo.investigations[0].title}</h2>
      <span className="count">{demo[section.kind].length}</span>
      {board && <Button component={Link} to="/sources" variant="contained" disableElevation endIcon={<ArrowUpRight size={17} />}>Источники</Button>}
    </div>
    <RecordsView kind={section.kind} records={demo} />
  </>;
}

export default function App() {
  return <div className="app">
    <aside className="sidebar">
      <Link to="/" className="brand"><span className="brand-mark"><Heart size={23} strokeWidth={3} /></span><span>ФАКТУРА<small>Ассистент журналиста</small></span></Link>
      <nav aria-label="Разделы">{sections.map(({ path, label, icon: Icon }) =>
        <NavLink key={path} to={path} end><Icon size={20} /><span>{label}</span></NavLink>,
      )}</nav>
      <div className="sidebar-footer"><FolderOpen size={18} /> Редакция</div>
    </aside>
    <main>
      <div className="topline"><span>Рабочее пространство</span><span>ФАКТУРА / РЕДАКЦИЯ</span></div>
      <Routes>
        {sections.map((section) => <Route key={section.path} path={section.path} element={<Workspace section={section} />} />)}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
  </div>;
}
