import { useState } from 'react';
import { FolderOpen, Heart } from 'lucide-react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { demoRepository } from '../entities/demoRepository';
import WorkspacePage from '../pages/WorkspacePage';
import { sections } from './sections';

export default function App() {
  const [selected, setSelected] = useState<number>();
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
        {sections.map((section) => <Route key={section.path} path={section.path} element={
          <WorkspacePage key={section.kind} section={section} repository={demoRepository} selected={selected} onSelect={setSelected} />
        } />)}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
  </div>;
}
