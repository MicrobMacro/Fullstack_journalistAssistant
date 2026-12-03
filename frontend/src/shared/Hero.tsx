import { Heart } from 'lucide-react';

export default function Hero({ title, note, icon: Icon }: { title: string; note: string; icon: typeof Heart }) {
  return <header className="hero">
    <div className="hero-copy"><h1>{title}</h1><p>{note}</p></div>
    <div className="hero-art" aria-hidden="true"><div className="hero-heart">
      <Heart /><Icon className="heart-icon" />
    </div></div>
  </header>;
}
