import { Plus, Radio, UsersRound } from "lucide-react";
import type { Collection, Review, User } from "../types";

type Props = {
  user: User | null;
  pulse: Review[];
  collections: Collection[];
  onCreateCollection: () => void;
};

export function SidePanel({ user, pulse, collections, onCreateCollection }: Props) {
  return (
    <aside className="side-panel">
      <section className="profile-strip">
        <div className="avatar">{user?.name?.slice(0, 1) || "A"}</div>
        <div>
          <strong>{user?.name || "Guest explorer"}</strong>
          <span>{user ? `@${user.username}` : "Sign in to train ADE"}</span>
        </div>
      </section>

      <section>
        <div className="side-title">
          <Radio size={17} />
          <h3>Community pulse</h3>
        </div>
        <div className="pulse-list">
          {pulse.map((review) => (
            <article className="pulse-item" key={review._id}>
              <img src={review.content.posterUrl} alt="" />
              <div>
                <strong>{review.content.title}</strong>
                <p>{review.review}</p>
                <span>@{review.user.username}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="side-title split">
          <div>
            <UsersRound size={17} />
            <h3>Collections</h3>
          </div>
          <button className="icon-button small" title="Create collection" onClick={onCreateCollection}>
            <Plus size={16} />
          </button>
        </div>
        <div className="collection-list">
          {collections.map((collection) => (
            <article className="collection-row" key={collection._id}>
              <div>
                <strong>{collection.name}</strong>
                <span>{collection.items.length} titles / {collection.mood}</span>
              </div>
              <div className="mini-posters">
                {collection.items.slice(0, 3).map((item) => <img src={item.posterUrl} alt="" key={item._id} />)}
              </div>
            </article>
          ))}
        </div>
      </section>
    </aside>
  );
}
