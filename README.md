# Startup Idea Generator

Generate startup ideas at the intersection of four dimensions — a small app for finding
non-obvious ideas in deep tech, built around one structured prompt.

Pick signals across four dimensions, then let the model find an idea where all four are
load-bearing:

- **Technical feasibility** — which capability makes this buildable *today*
- **Economic value** — which measurable pain it eliminates, and who pays
- **Strategic timing** — which observable condition opens a window *right now*
- **Symbolic imagination** — which civilizational story the venture participates in

Each dimension ships with curated signals (robotics, demographic aging, post-scarcity
future, …) and accepts your own. Every idea comes back as a two-level output — a general
thesis plus a specific venture with a named customer and mechanism — scored 1–10 on each
dimension.

## Setup

```bash
npm install
cp .env.example .env.local   # add your OpenRouter key
npm run dev
```

Ideas are generated through [OpenRouter](https://openrouter.ai) (default model:
`anthropic/claude-sonnet-4-5`, override with `OPENROUTER_MODEL`).

## Notes

- **History is stored in your browser** (localStorage) — nothing is persisted
  server-side. Use Export/Import JSON on the History tab to move it between browsers.
- `/api/generate` has a small in-memory rate limit (10 requests / 5 min / IP) so a
  public deployment doesn't drain your OpenRouter credits. For serious traffic, put a
  real limiter or bring-your-own-key flow in front.

## Stack

Next.js 15 · React 19 · Tailwind · one API route

## License

MIT
