import { Bookmark, Check, Flame, MessageCircle, ThumbsUp, X } from "lucide-react";
import type { Content } from "../types";

type Props = {
  title: string;
  items: Content[];
  compact?: boolean;
  onSave: (item: Content) => void;
  onRate: (item: Content, rating: string) => void;
};

const ratings = [
  { key: "perfection", label: "Perfect", icon: Flame },
  { key: "go_for_it", label: "Go", icon: Check },
  { key: "timepass", label: "Okay", icon: ThumbsUp },
  { key: "skip_it", label: "Skip", icon: X }
];

export function ContentRail({ title, items, compact, onSave, onRate }: Props) {
  return (
    <section className="rail">
      <div className="section-heading">
        <h2>{title}</h2>
        <span>{items.length} picks</span>
      </div>
      <div className={compact ? "content-grid compact" : "content-grid"}>
        {items.map((item) => (
          <article className="poster-card" key={item._id}>
            <img src={item.posterUrl} alt="" loading="lazy" />
            <div className="poster-body">
              <div className="poster-title">
                <strong>{item.title}</strong>
                {item.matchScore ? <span>{item.matchScore}%</span> : null}
              </div>
              <p>{item.reason || item.genres.slice(0, 2).join(" / ")}</p>
              <div className="chip-row">
                {item.moods.slice(0, 2).map((mood) => (
                  <span className="chip" key={mood}>{mood}</span>
                ))}
              </div>
              <div className="card-actions">
                <button className="icon-button small" title="Save" onClick={() => onSave(item)}>
                  <Bookmark size={16} />
                </button>
                {ratings.map(({ key, label, icon: Icon }) => (
                  <button className="icon-button small" title={label} key={key} onClick={() => onRate(item, key)}>
                    <Icon size={16} />
                  </button>
                ))}
                <span className="discussion">
                  <MessageCircle size={14} />
                  {item.metrics.discussionCount}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
