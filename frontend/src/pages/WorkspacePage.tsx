import { useEffect, useState } from 'react';
import { Alert, Button, CircularProgress, MenuItem, TextField } from '@mui/material';
import { Download, FolderOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Section } from '../app/sections';
import type { ConnectionEndpoints, Records } from '../entities/data';
import type { Entry, Payload, Repository } from '../entities/repository';
import { downloadEvidence } from '../features/downloadEvidence';
import RecordForm from '../features/RecordForm';
import RemoveRecord from '../features/RemoveRecord';
import Hero from '../shared/Hero';
import RecordsView from './RecordsView';

const empty: Records = { investigations: [], sources: [], events: [], connections: [], evidence: [] };

type Props = {
  section: Section;
  repository: Repository;
  selected: number | undefined;
  onSelect: (id: number) => void;
};

type LoadResult = {
  records: Records;
  caseId?: number;
};

export default function WorkspacePage({ section, repository, selected, onSelect }: Props) {
  const { kind } = section;
  const board = kind === 'investigations';
  const [result, setResult] = useState<LoadResult>({ records: empty });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [editing, setEditing] = useState<Entry | ConnectionEndpoints | 'new' | null>(null);
  const [removing, setRemoving] = useState<Entry | null>(null);
  const { records, caseId } = result;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    async function load() {
      try {
        const investigations = await repository.list('investigations');
        const current = investigations.some((item) => item.id === selected) ? selected : investigations[0]?.id;
        const next = { ...empty, investigations };
        if (kind !== 'investigations' && current !== undefined) {
          const items = await repository.list(kind, current);
          Object.assign(next, { [kind]: items });
          if (kind === 'connections') next.sources = await repository.list('sources', current);
        }
        if (active) setResult({ records: next, caseId: current });
      } catch (failure) {
        if (active) setError(failure instanceof Error ? failure.message : 'Не удалось загрузить данные.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [repository, kind, selected, revision]);

  const items = records[kind];
  const current = records.investigations.find((item) => item.id === caseId);
  const parentId = board ? undefined : caseId;
  const editedItem = editing && editing !== 'new' && 'id' in editing ? editing : undefined;
  const endpoints = editing && editing !== 'new' && !('id' in editing) ? editing : undefined;
  const canAdd = !loading && !error && (board || Boolean(current)) && (kind !== 'connections' || records.sources.length >= 2);

  function reload() {
    setLoading(true);
    setRevision((value) => value + 1);
  }

  async function save(payload: Payload) {
    await repository.save(kind, payload, parentId, editedItem?.id);
    setEditing(null);
    reload();
  }

  async function remove() {
    if (!removing) return;
    await repository.remove(kind, removing.id, parentId);
    setRemoving(null);
    reload();
  }

  function actions(id: number) {
    const item = items.find((record) => record.id === id);
    if (!item) return null;
    return <div className="record-actions">
      {board && <Button component={Link} to="/sources" color="inherit"
        aria-label={'Открыть: ' + item.title} onClick={() => onSelect(id)}><FolderOpen size={16} /></Button>}
      <Button color="inherit" aria-label={'Изменить: ' + item.title} onClick={() => setEditing(item)}><Pencil size={16} /></Button>
      <Button color="inherit" aria-label={'Удалить: ' + item.title} onClick={() => setRemoving(item)}><Trash2 size={16} /></Button>
    </div>;
  }

  return <>
    <Hero title={section.title} note={section.note} icon={section.icon} />
    <div className="section-bar">
      {board ? <h2>Расследования</h2> : <TextField
        select size="small" label="Расследование" className="case-select"
        value={caseId ?? ''} disabled={loading || !records.investigations.length}
        onChange={(event) => { setLoading(true); onSelect(Number(event.target.value)); }}
      >
        {!records.investigations.length && <MenuItem value="">Нет дел</MenuItem>}
        {records.investigations.map((item) => <MenuItem key={item.id} value={item.id}>{item.title}</MenuItem>)}
      </TextField>}
      <span className="count" aria-label="Число записей">{loading || error ? '—' : items.length}</span>
      <div className="page-actions">
        {kind === 'evidence' && current && !loading && !error && items.length > 0 &&
          <Button color="inherit" variant="outlined" startIcon={<Download size={17} />} onClick={() => downloadEvidence(current, records.evidence)}>Скачать пакет</Button>}
        <Button variant="contained" disableElevation startIcon={<Plus size={19} />} disabled={!canAdd}
          onClick={() => setEditing('new')}>{section.add}</Button>
      </div>
    </div>
    {loading && <div className="screen-state" role="status"><CircularProgress size={24} color="inherit" />Загрузка…</div>}
    {!loading && error && <Alert severity="error" action={<Button color="inherit" onClick={reload}>Повторить</Button>}>{error}</Alert>}
    {!loading && !error && <>
      {!items.length && <p className="screen-state">{
        board ? 'Создайте первое расследование.' : !current ? 'Сначала создайте дело на доске.' :
          kind === 'connections' && records.sources.length < 2 ? 'Добавьте два источника, чтобы связать их.' : 'Записей пока нет.'
      }</p>}
      {(board || items.length > 0 || (kind === 'connections' && records.sources.length > 0)) &&
        <RecordsView kind={kind} records={records} actions={actions} onConnect={setEditing} />}
    </>}
    {editing && <RecordForm kind={kind} item={editedItem} endpoints={endpoints} sources={records.sources}
      onCancel={() => setEditing(null)} onSave={save} />}
    {removing && <RemoveRecord kind={kind} item={removing} onCancel={() => setRemoving(null)} onRemove={remove} />}
  </>;
}
