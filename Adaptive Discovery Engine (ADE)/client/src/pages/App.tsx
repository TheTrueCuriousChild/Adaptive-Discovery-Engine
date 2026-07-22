import { useEffect, useMemo, useState } from "react";
import { AuthModal } from "../components/AuthModal";
import { ContentRail } from "../components/ContentRail";
import { Filters } from "../components/Filters";
import { Hero } from "../components/Hero";
import { SidePanel } from "../components/SidePanel";
import { TopNav } from "../components/TopNav";
import { api, setToken } from "../lib/api";
import type { Collection, Content, Review, User } from "../types";

type HomeState = {
  forYou: Content[];
  trending: Content[];
  newDrops: Content[];
  pulse: Review[];
};

const emptyHome: HomeState = { forYou: [], trending: [], newDrops: [], pulse: [] };

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [home, setHome] = useState<HomeState>(emptyHome);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [results, setResults] = useState<Content[]>([]);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({ genre: "", mood: "", type: "" });
  const [authOpen, setAuthOpen] = useState(false);
  const [authError, setAuthError] = useState("");
  const [toast, setToast] = useState("");

  const hero = useMemo(() => home.forYou[0] || home.trending[0] || null, [home]);
  const visibleSearch = query || filters.genre || filters.mood || filters.type;

  useEffect(() => {
    hydrate();
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      runSearch();
    }, 240);
    return () => window.clearTimeout(timeout);
  }, [query, filters.genre, filters.mood, filters.type]);

  async function hydrate() {
    try {
      const [homeData, publicCollections] = await Promise.all([api.home(), api.collections(false).catch(() => ({ items: [] }))]);
      setHome(homeData);
      setCollections(publicCollections.items);
      const me = await api.me().catch(() => null);
      if (me?.user) setUser(me.user);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to load ADE");
    }
  }

  async function runSearch() {
    if (!visibleSearch) {
      setResults([]);
      return;
    }

    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (filters.genre) params.set("genre", filters.genre);
    if (filters.mood) params.set("mood", filters.mood);
    if (filters.type) params.set("type", filters.type);
    params.set("limit", "30");
    const data = await api.search(params).catch(() => ({ items: [] }));
    setResults(data.items);
  }

  async function handleAuth(mode: "login" | "register", data: { name: string; username: string; email: string; password: string }) {
    try {
      setAuthError("");
      const response =
        mode === "login" ? await api.login(data.email, data.password) : await api.register(data.name, data.username, data.email, data.password);
      setToken(response.token);
      setUser(response.user);
      setAuthOpen(false);
      showToast("Signed in. ADE will now adapt to your actions.");
      hydrate();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Authentication failed");
    }
  }

  async function ensureUser() {
    if (user) return true;
    setAuthOpen(true);
    return false;
  }

  async function save(item: Content) {
    if (!(await ensureUser())) return;
    await api.interact(item._id, "saved");
    showToast(`${item.title} added to your watchlist`);
    hydrate();
  }

  async function rate(item: Content, rating: string) {
    if (!(await ensureUser())) return;
    await api.interact(item._id, "rated", rating, rating === "perfection" ? "This belongs near the top of my list." : "");
    showToast(`Rated ${item.title}`);
    hydrate();
  }

  async function createCollection() {
    if (!(await ensureUser())) return;
    const name = window.prompt("Collection name", "Weekend discoveries");
    if (!name) return;
    const response = await api.createCollection(name, "A living list curated inside ADE.", filters.mood || "Fresh");
    setCollections((current) => [response.collection, ...current]);
    showToast("Collection created");
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  return (
    <main>
      <TopNav user={user} query={query} onQuery={setQuery} onLoginClick={() => setAuthOpen(true)} />
      <Hero item={hero} onSave={save} onRate={rate} />
      <div className="workspace">
        <section className="main-column">
          <Filters
            {...filters}
            onChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
          />
          {visibleSearch ? (
            <ContentRail title="Search results" items={results} onSave={save} onRate={rate} />
          ) : (
            <>
              <ContentRail title="For you" items={home.forYou} onSave={save} onRate={rate} />
              <ContentRail title="Trending with members" items={home.trending} compact onSave={save} onRate={rate} />
              <ContentRail title="New and upcoming" items={home.newDrops} compact onSave={save} onRate={rate} />
            </>
          )}
        </section>
        <SidePanel user={user} pulse={home.pulse} collections={collections} onCreateCollection={createCollection} />
      </div>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onSubmit={handleAuth} error={authError} />
      {toast ? <div className="toast">{toast}</div> : null}
    </main>
  );
}
