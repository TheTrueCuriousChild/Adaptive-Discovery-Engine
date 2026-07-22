
## API Map

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | API health check |
| `POST` | `/api/auth/register` | Create account |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/auth/me` | Current user |
| `GET` | `/api/discovery/home` | Home discovery feed |
| `GET` | `/api/discovery/recommendations` | Personalized recommendations |
| `GET` | `/api/content` | Search and filter catalog |
| `GET` | `/api/content/:id` | Content detail |
| `POST` | `/api/content/:id/interactions` | Save, watch, skip, or rate |
| `GET` | `/api/collections` | Public or personal collections |
| `POST` | `/api/collections` | Create collection |
| `POST` | `/api/collections/:id/items` | Add title to collection |
| `POST` | `/api/social/follow/:userId` | Follow user |
| `DELETE` | `/api/social/follow/:userId` | Unfollow user |
| `GET` | `/api/users/search` | Find users |

---

## How ADE Learns

Every interaction sends a signal.

| User Action | Learning Signal |
| --- | --- |
| `perfection` | Strong positive |
| `go_for_it` | Positive |
| `timepass` | Weak positive |
| `saved` | Positive behavioral |
| `watched` | Positive behavioral |
| `skip_it` | Negative |
| `skipped` | Negative |

ADE updates the user's taste profile across:

```text
genres
moods
languages
creators
```

## Scale Notes
Then the recommendation service scores candidates with:

```text
final score =
  taste affinity
+ community score
+ freshness score
+ collaborative hint
```

This means ADE can recommend familiar-feeling content while still surfacing new and fast-rising titles.

---

## Production Scaling Ideas

ADE is intentionally structured so the MVP can grow into a production-grade recommendation platform.

Recommended next upgrades:

- Move recommendation cache to Redis
- Add background jobs for offline similarity computation
- Track granular events in a dedicated event collection
- Add Atlas Search, OpenSearch, or Typesense for large catalog search
- Add CDN-backed poster and backdrop storage
- Add cursor pagination everywhere
- Add A/B testing for recommendation weights
- Add explicit exploration percentage, such as `80% personalized / 20% exploratory`
- Add observability with structured logs, metrics, and traces

For a large user base, ADE is structured so the hot paths can be scaled independently:
---

- Keep API instances stateless behind a load balancer.
- Move recommendation cache from in-memory TTL to Redis.
- Schedule offline similarity and trend refresh jobs with BullMQ or a stream processor.
- Shard or partition event-heavy collections such as interactions when traffic grows.
- Back the catalog search endpoint with Atlas Search, OpenSearch, or Typesense for large catalogs.
## Run Commands

```powershell
npm run dev
```

Runs frontend and backend together.

```powershell
npm run seed
```

Resets and seeds MongoDB with demo content.

```powershell
npm run build
```

Builds the React client.

```powershell
npm run start
```

Starts the backend server.

---

## Why It Feels Different

Most recommendation demos stop at "users liked X, so show more X."

ADE goes further:

- it learns from explicit and behavioral signals
- it mixes personal taste with community momentum
- it creates explainable match reasons
- it supports social discovery through collections and reviews
- it leaves room for exploration, not just repetition

That gives the product a better long-term discovery loop: familiar enough to feel personal, surprising enough to stay interesting.

---

<div align="center">

## Adaptive Discovery Engine

**Find the next thing worth watching. Then teach the system why.**

</div>
