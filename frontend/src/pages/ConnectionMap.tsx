import { useState, type PointerEvent } from 'react';
import type { Connection, ConnectionEndpoints, Source } from '../entities/data';

type Point = { x: number; y: number };
type Drag = { pointerId: number; from: number; end: Point; target?: number };
type Props = {
  sources: Source[];
  connections: Connection[];
  onConnect: (endpoints: ConnectionEndpoints) => void;
};

function lineStyle(start: Point, end: Point) {
  const x = end.x - start.x;
  const y = end.y - start.y;
  return { left: start.x, top: start.y, width: Math.hypot(x, y), transform: 'rotate(' + Math.atan2(y, x) + 'rad)' };
}

function sourceAt(canvas: HTMLDivElement, x: number, y: number) {
  const node = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-source-id]');
  return node && canvas.contains(node) ? Number(node.dataset.sourceId) : undefined;
}

export default function ConnectionMap({ sources, connections, onConnect }: Props) {
  const [drag, setDrag] = useState<Drag>();
  const [keyboardSource, setKeyboardSource] = useState<number>();
  const canConnect = sources.length > 1;
  const width = Math.max(580, sources.length * 52);
  const height = Math.max(310, sources.length * 37);
  const points = new Map(sources.map((source, index) => {
    const angle = 2 * Math.PI * index / sources.length;
    return [source.id, {
      x: width / 2 + (width / 2 - 88) * Math.cos(angle),
      y: height / 2 + (height / 2 - 46) * Math.sin(angle),
    }];
  }));

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!canConnect || drag || !event.isPrimary || event.button !== 0) return;
    const from = sourceAt(event.currentTarget, event.clientX, event.clientY);
    const start = from === undefined ? undefined : points.get(from);
    if (from === undefined || !start) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setKeyboardSource(undefined);
    setDrag({ pointerId: event.pointerId, from, end: start });
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const canvas = event.currentTarget;
    const bounds = canvas.getBoundingClientRect();
    const target = sourceAt(canvas, event.clientX, event.clientY);
    const end = {
      x: Math.max(0, Math.min(width, event.clientX - bounds.left)),
      y: Math.max(0, Math.min(height, event.clientY - bounds.top)),
    };
    setDrag({ ...drag, end, target: target === drag.from ? undefined : target });
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const to = sourceAt(event.currentTarget, event.clientX, event.clientY);
    setDrag(undefined);
    if (to !== undefined && to !== drag.from) onConnect({ from_id: drag.from, to_id: to });
  }

  function cancelDrag(event: PointerEvent<HTMLDivElement>) {
    setDrag((current) => current?.pointerId === event.pointerId ? undefined : current);
  }

  function selectByKeyboard(id: number) {
    if (keyboardSource === undefined) {
      setKeyboardSource(id);
      return;
    }
    setKeyboardSource(undefined);
    if (keyboardSource !== id) onConnect({ from_id: keyboardSource, to_id: id });
  }

  const draftStart = drag && points.get(drag.from);
  const draftEnd = drag?.target === undefined ? drag?.end : points.get(drag.target);

  return <>
    {canConnect && <p className="map-hint" id="connection-map-hint">Перетащите линию от одного источника к другому. С клавиатуры выберите два источника по очереди.</p>}
    <div className="map panel" role="region" aria-label="Граф связей"
      aria-describedby={canConnect ? 'connection-map-hint' : undefined}>
      <div className="map-canvas" style={{ width, height }}
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={finishDrag}
        onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setDrag(undefined);
            setKeyboardSource(undefined);
          }
        }}>
        {connections.map((connection) => {
          const start = points.get(connection.from_id);
          const end = points.get(connection.to_id);
          if (!start || !end) return null;
          return <div key={connection.id} className="map-line" style={lineStyle(start, end)} />;
        })}
        {draftStart && draftEnd && <div className="map-line map-line-draft" style={lineStyle(draftStart, draftEnd)} />}
        {sources.map((source) => <button key={source.id} type="button" className="node"
          data-source-id={source.id} data-drop-target={drag?.target === source.id}
          aria-pressed={(drag?.from ?? keyboardSource) === source.id} disabled={!canConnect}
          style={{ left: points.get(source.id)?.x, top: points.get(source.id)?.y }}
          title={source.title} onClick={(event) => { if (event.detail === 0) selectByKeyboard(source.id); }}>
          <span>{source.title}</span>
        </button>)}
      </div>
    </div>
  </>;
}
