import type { Connection, Source } from '../entities/data';

export default function ConnectionMap({ sources, connections }: { sources: Source[]; connections: Connection[] }) {
  const width = Math.max(580, sources.length * 52);
  const height = Math.max(310, sources.length * 37);
  const points = new Map(sources.map((source, index) => {
    const angle = 2 * Math.PI * index / sources.length;
    return [source.id, {
      x: width / 2 + (width / 2 - 88) * Math.cos(angle),
      y: height / 2 + (height / 2 - 46) * Math.sin(angle),
    }];
  }));

  return <div className="map panel" aria-label="Граф связей">
    <div className="map-canvas" style={{ width, height }}>
      {connections.map((connection) => {
        const start = points.get(connection.from_id);
        const end = points.get(connection.to_id);
        if (!start || !end) return null;
        const x = end.x - start.x;
        const y = end.y - start.y;
        return <div key={connection.id} className="map-line" style={{
          left: start.x, top: start.y, width: Math.hypot(x, y), transform: 'rotate(' + Math.atan2(y, x) + 'rad)',
        }} />;
      })}
      {sources.map((source) => <div key={source.id} className="node" style={{
        left: points.get(source.id)?.x, top: points.get(source.id)?.y,
      }} title={source.title}><span>{source.title}</span></div>)}
    </div>
  </div>;
}
