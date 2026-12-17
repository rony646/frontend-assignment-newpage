# Market Operations console

A streaming assistant and a dashboard over the market dataset from the starter pack.

Live: https://frontend-assignment-newpage.vercel.app

## Screenshots

![Dashboard drilled into Germany: key figures with Germany off track, the attainment map with Germany outlined, and product attainment for Germany](public/screenshots/dashboard-germany.png)

![The assistant answering "Why did Germany dip?" with high confidence, citation chips in the text and an evidence list of three sources](public/screenshots/assistant-answer.png)

![The assistant declining "Will sales grow next year?" with low confidence and no citations, because the data ends in May 2026](public/screenshots/assistant-abstain.png)

![The dashboard drilled into Germany with the assistant collapsed to a slim strip on the right, so the map and charts take the full width](public/screenshots/dashboard-assistant-collapsed.png)

> Draft. TODO sections get written as the code lands.

## Setup

```bash
pnpm install
pnpm dev
```

Node 22. No env vars, no database, no keys. The data and the assistant fixtures are files in `data/`.

## The assistant is faked

`app/api/chat/route.ts` picks a fixture by keyword and streams it back token by token over SSE. No model, no network call. It follows the contract from `CONTRACT.md`.

The dashboard numbers all come from `data/data.json`, and every figure the assistant cites points back to a row in it.

## How it is put together

TODO — the real component tree once it exists.

Planned folders:

- `app/` routes and the SSE handler
- `components/ui` dumb components, no data access
- `components/charts` one folder per chart, each with its own table view
- `lib/schemas` Zod schemas
- `lib/data` aggregation, pure functions
- `lib/url` search-param state

Server state is just the dataset, read on the server. Nothing refetches, so there is no cache layer.

Client state splits in two. What should be shareable goes in the URL: drill path, selection, period, mode. What is throwaway stays local: the running stream, partial text, form drafts.

The only mutation is the threshold form. It updates optimistically and rolls back if the save fails.

## Decisions

Longer version with the alternatives in [NOTES.md](./NOTES.md).

**Next 16 + React 19, pinned versions.** Next 15 is end-of-life on 31 Jan 2027. React 19 gives me `useOptimistic`, which is the rollback the form needs anyway.

**No tRPC.** It solves type safety between two separate builds. This is one project, so importing the type does the same thing for free. It would also mean replacing the SSE contract they gave me.

**No TanStack Query.** Nothing refetches. A cache here is weight I would have to explain.

**Zod at the edges.** The thing that actually breaks typing is JSON coming in untyped. Parse it on the way in and infer the types from the schema.

**Recharts, plus react-simple-maps for the map.** Recharts does radar, time-series and scatter, and its `accessibilityLayer` gives keyboard navigation for free. I skipped ECharts because canvas means building every accessible alternative by hand, Nivo because it has not shipped since May 2025, and visx because I would not finish it in a day.

**The heat map is a `<table>`.** Markets by months already is a table. Writing it as one means the accessible version is the chart, not a second thing to keep in sync.

**Tailwind 4, tokens in CSS.** The status colours are defined once and used by both the classes and the charts.

## Telling AI output from real data

This is the part I spent most time on.

Answers sit in their own box, labelled as generated, always with a confidence badge — including when confidence is low or when it refuses to answer. Numbers inside an answer are chips that carry the market and period and link to the row. Under each answer there is an evidence list.

Tables, charts and saved settings carry no AI marking at all. Nothing generated is styled to look like them.

When the data cannot answer, it says so and cites nothing instead of guessing.

## Accessibility

TODO — what I covered and what I did not.

Aiming at WCAG 2.1 AA. Colour is never the only signal: every status has a label and a shape. Each chart has a table view. Data points are reachable by keyboard. The streaming indicator stops moving under `prefers-reduced-motion`.

## Testing

TODO — what actually got covered.

Vitest and Testing Library for the stream reducer, citation lookup, formatters and the form. One Playwright happy path on Chromium. I skipped visual regression and cross-browser runs.

## Production

TODO — performance budget, error tracking, caching, CI, and which of those are actually wired up here.

## Standards

Kept: strict TypeScript with no `any`, ESLint and Prettier as the only source of truth, Conventional Commits behind a pre-commit hook, no code comments, component boundaries enforced by a lint rule.

Dropped on purpose: TODO.

## How I used AI

Project rules live in `AGENTS.md` at the root. I used `AGENTS.md` rather than `CLAUDE.md` so the rules are not tied to one tool. `design/DESIGN.md` is the visual contract, and it ends with a short list of questions the agent has to ask me instead of answering itself.

I decide first and build second. `NOTES.md` is where decisions go as I make them, with what I considered and what it cost me. Design came before code: `design/mock-dashboard.html` is a throwaway mock built on the real numbers, used to settle the layout and pull the tokens out. Nothing imports it.

Do's and don'ts: TODO.

## With more time

TODO.
