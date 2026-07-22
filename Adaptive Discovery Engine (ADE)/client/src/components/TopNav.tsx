import { Compass, Film, Search, Sparkles, UserRound } from "lucide-react";
import type { User } from "../types";

type Props = {
  user: User | null;
  query: string;
  onQuery: (value: string) => void;
  onLoginClick: () => void;
};

export function TopNav({ user, query, onQuery, onLoginClick }: Props) {
  return (
    <header className="top-nav">
      <div className="brand">
        <div className="brand-mark">
          <Film size={20} />
        </div>
        <div>
          <strong>ADE</strong>
          <span>Adaptive Discovery Engine</span>
        </div>
      </div>

      <div className="search-shell">
        <Search size={18} />
        <input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Search films, shows, moods..." />
      </div>

      <nav className="nav-actions" aria-label="Primary">
        <button className="icon-button" title="Discover">
          <Compass size={18} />
        </button>
        <button className="icon-button" title="For you">
          <Sparkles size={18} />
        </button>
        <button className="profile-button" onClick={onLoginClick}>
          <UserRound size={18} />
          <span>{user ? user.name : "Sign in"}</span>
        </button>
      </nav>
    </header>
  );
}
