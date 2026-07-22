import { Bookmark, CirclePlay, Star } from "lucide-react";
import type { Content } from "../types";

type Props = {
  item: Content | null;
  onSave: (item: Content) => void;
  onRate: (item: Content, rating: string) => void;
};

export function Hero({ item, onSave, onRate }: Props) {
  if (!item) return <section className="hero hero-empty" />;

  return (
    <section className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(11,13,18,.96), rgba(11,13,18,.62), rgba(11,13,18,.2)), url(${item.backdropUrl})` }}>
      <div className="hero-copy">
        <div className="eyebrow">
          <Star size={16} />
          {item.matchScore ? `${item.matchScore}% match` : "Community pick"}
        </div>
        <h1>{item.title}</h1>
        <p>{item.synopsis}</p>
        <div className="hero-meta">
          <span>{item.type}</span>
          <span>{new Date(item.releaseDate).getFullYear()}</span>
          <span>{item.durationMinutes} min</span>
          <span>{item.ageRating}</span>
        </div>
        <div className="hero-actions">
          <button className="primary-action">
            <CirclePlay size={18} />
            <span>Preview</span>
          </button>
          <button className="secondary-action" onClick={() => onSave(item)}>
            <Bookmark size={18} />
            <span>Watchlist</span>
          </button>
          <button className="secondary-action" onClick={() => onRate(item, "perfection")}>Perfection</button>
        </div>
      </div>
    </section>
  );
}
