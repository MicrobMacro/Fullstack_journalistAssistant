import { Chip } from '@mui/material';
import { FileText, Link2, ShieldCheck } from 'lucide-react';
import { statuses, type Records } from '../entities/data';

type Props = { kind: keyof Records; records: Records; actions?: (id: number) => React.ReactNode };

export default function RecordsView({ kind, records, actions }: Props) {
  const titleOf = (id: number) => records.sources.find((source) => source.id === id)?.title ?? 'Источник';

  if (kind === 'investigations') {
    return <div className="board">{statuses.map((status, index) => {
      const cases = records.investigations.filter((item) => item.status === status);
      return <section className="lane" key={status}>
        <h2><i className={'status-mark status-' + index} />{status}<span>{cases.length}</span></h2>
        <div className="lane-items">
          {cases.map((item) => <article className="record" key={item.id}>
            <span className="meta">ДЕЛО {String(item.id).padStart(2, '0')}</span>
            <h3>{item.title}</h3><p>{item.description}</p>{actions?.(item.id)}
          </article>)}
          {!cases.length && <p className="empty-lane">Здесь пока нет дел</p>}
        </div>
      </section>;
    })}</div>;
  }

  if (kind === 'connections') {
    return <>
      <div className="map panel" aria-label="Граф связей">
        {records.connections.map((item) => <div className="map-edge" key={item.id}>
          <div className="node">{titleOf(item.from_id)}</div>
          <div className="edge-label"><span>{item.title}</span></div>
          <div className="node">{titleOf(item.to_id)}</div>
        </div>)}
      </div>
      <div className="record-list">{records.connections.map((item) => <article className="record row" key={item.id}>
        <Link2 /><div><h3>{item.title}</h3><p>{titleOf(item.from_id)} → {titleOf(item.to_id)}</p></div>{actions?.(item.id)}
      </article>)}</div>
    </>;
  }

  if (kind === 'events') {
    const events = [...records.events].sort((a, b) => a.date.localeCompare(b.date));
    return <ol className="timeline">{events.map((item) => <li key={item.id}>
      <time dateTime={item.date}>{item.date.split('-').reverse().join('.')}</time>
      <article className="record"><h3>{item.title}</h3><p>{item.description}</p>{actions?.(item.id)}</article>
    </li>)}</ol>;
  }

  if (kind === 'sources') {
    return <div className="card-grid">{records.sources.map((item) => <article className="record source-card" key={item.id}>
      <div className="record-top"><ShieldCheck size={24} /><Chip label={item.trust + ' уровень'} size="small" className={'trust trust-' + item.trust} /></div>
      <h3>{item.title}</h3><p>{item.description}</p>{actions?.(item.id)}
    </article>)}</div>;
  }

  return <div className="record-list">{records.evidence.map((item) => <article className="record row" key={item.id}>
    <FileText /><div><h3><a href={item.url} target="_blank" rel="noreferrer">{item.title}</a></h3><p>{item.description}</p></div>{actions?.(item.id)}
  </article>)}</div>;
}
