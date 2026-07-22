import { Clapperboard, Languages, SlidersHorizontal } from "lucide-react";

type Props = {
  genre: string;
  mood: string;
  type: string;
  onChange: (key: "genre" | "mood" | "type", value: string) => void;
};

const genres = ["", "Mystery", "Sci-Fi", "Comedy", "Drama", "Thriller", "Documentary"];
const moods = ["", "Feel-good", "Mind-bending", "Late night", "Warm", "Tense", "Quick watch"];
const types = ["", "movie", "series", "documentary", "short"];

export function Filters({ genre, mood, type, onChange }: Props) {
  return (
    <section className="filters">
      <div className="filter-title">
        <SlidersHorizontal size={18} />
        <span>Discovery controls</span>
      </div>
      <label>
        <Clapperboard size={16} />
        <select value={genre} onChange={(event) => onChange("genre", event.target.value)}>
          {genres.map((item) => <option value={item} key={item}>{item || "All genres"}</option>)}
        </select>
      </label>
      <label>
        <Languages size={16} />
        <select value={mood} onChange={(event) => onChange("mood", event.target.value)}>
          {moods.map((item) => <option value={item} key={item}>{item || "Any mood"}</option>)}
        </select>
      </label>
      <div className="segmented">
        {types.map((item) => (
          <button className={type === item ? "active" : ""} key={item} onClick={() => onChange("type", item)}>
            {item || "all"}
          </button>
        ))}
      </div>
    </section>
  );
}
