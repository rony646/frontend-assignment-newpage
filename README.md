# Market Operations console

A streaming assistant and a dashboard over the market dataset from the starter pack.

Live: https://frontend-assignment-newpage.vercel.app

Walkthrough video: https://drive.google.com/file/d/1OQqXEvhhBd5zkD6aXNdHlvE1jG9nO17X/view?usp=sharing

## Screenshots

![Dashboard drilled into Germany: key figures with Germany off track, the attainment map with Germany outlined, and product attainment for Germany](public/screenshots/dashboard-germany.png)

![The assistant answering "Why did Germany dip?" with high confidence, citation chips in the text and an evidence list of three sources](public/screenshots/assistant-answer.png)

![The assistant declining "Will sales grow next year?" with low confidence and no citations, because the data ends in May 2026](public/screenshots/assistant-abstain.png)

![The dashboard drilled into Germany with the assistant collapsed to a slim strip on the right, so the map and charts take the full width](public/screenshots/dashboard-assistant-collapsed.png)

## Setup

```bash
npm install
npm run dev
```

Other scripts: `npm test`, `npm run test:e2e` (run `npm run test:e2e:install` once first), `npm run typecheck`, `npm run lint`, `npm run build`.

Every number the assistant cites points back to a row in `data/data.json`.

## How it is put together

```
app/
  page.tsx              server component, reads the data and does the maths
  api/chat/route.ts     picks a fixture by keyword and streams it over SSE
  api/thresholds/route.ts  a mock save that fails on purpose for one input
components/
  ui/                   plain components, no data access
  charts/               one folder per chart, each with its own table
  chat/                 the assistant rail
  dashboard/            tiles, selectors, tables, the threshold form
lib/
  schemas/              Zod schemas
  data/                 the maths, plain functions
  format/               numbers, money, percentages, dates
  geo/                  the map atlas and country matching
  stream/               SSE parser, reader, reducer, hook
  url/                  the state that lives in the URL
  theme/                design tokens, shared with the charts
```

`page.tsx` runs on the server. It reads the data once, does all the maths there, and hands finished numbers to the charts. The charts never see the dataset, which is why `lib/data` has no React in it and is easy to test.

A drill works like this: you click a country, the map writes a new query string, the server renders again with the new scope, and every panel gets new numbers. No chart recalculates anything.

### Server and client state

The data is server state. It is read on the server and never refetched, so there is no cache layer and no query library.

For the rest I asked one question: should a link carry it?

If yes, it goes in the URL — the drill, market, product, period, comparison, mode and sorting. `?market=de&product=veltrix&period=2026-03` is the whole screen. Send it to someone and they see what you see.

If no, it stays local — the running stream, the partial text, the form draft, whether the rail is collapsed.

The only thing that changes data is the threshold form. It updates on screen straight away and rolls back if the save fails.

## Decisions

**Tailwind 4 with the tokens in CSS, Radix for the primitives.** The tokens are written once in `globals.css` and `lib/theme/tokens.ts` hands the same values to the charts. So a status colour cannot be one shade on a badge and another on a chart cell. Radix gives me the select, the segmented control and the tooltip with keyboard behaviour I would not get right by hand in a day. I skipped shadcn/ui because I would be shipping copied code I had not read, and MUI because it fights Tailwind and brings weight I do not need.

**Streaming with** `fetch` **and** `POST`**, not** `EventSource`**.** `EventSource` only does GET and cannot send a body, and I need to send the question plus what is on screen. The reading side is split into three small pieces: one turns bytes into events, one deals with chunks that cut a character in half, one turns events into state. All three are plain functions, so the awkward cases are cheap to test.

**Recharts, and react-simple-maps for the map.** Recharts does the radar, the time series and the sparklines, and its `accessibilityLayer` gives keyboard navigation for free. I skipped ECharts because canvas means building every accessible version by hand, Nivo because it has not shipped since May 2025, and visx because I would not have finished. The map is SVG from the 110m atlas installed as a dependency, with a small alias table for country names that do not match the dataset.

**The heat map is a real** `<table>`**.** Markets by months is already a table. Writing it as one means the accessible version is the chart, not a second thing to keep in sync.

**URL state with** `useSearchParams` **and a typed wrapper, no library.** Every selector reads and writes through it and keeps no copy of its own. I looked at nuqs and passed: for seven parameters a thin wrapper is less to explain than a dependency.

**Zod at the edges, with the types inferred from the schemas.** The thing that actually breaks typing is JSON arriving untyped, so the dataset, the fixtures, the stream events and the threshold form all get parsed on the way in. The form reuses that schema for validation, so the rules live in one place instead of two. To see the optimistic update roll back, set "at risk below" to 99 and save: the new value shows at once, the mock endpoint returns a 500, and the field goes back to what it was with the error next to it.

## Telling AI output from real data

Answers sit in their own card, tinted and labelled, always with a confidence badge, including when confidence is low or when it refuses to answer. Numbers inside an answer are chips carrying the market and period, and clicking one moves the dashboard to that row. Under each answer there is a list of sources.

Tables, charts and saved settings carry no AI marking at all, and nothing generated is made to look like them.

When the data cannot answer, it says so and cites nothing instead of guessing.

## Accessibility

Aiming at WCAG 2.1 AA. Colour is never the only signal. Every status has a label and a shape: circle, triangle, square. The attainment scale is the same five steps on the map and in the heat map, so one number is never two colours.

Every chart has a table with the same numbers. The heat map already is one, and each cell is a button that reads "Germany, Mar 2026: 92.2% attainment".

Countries, cells and citations are real buttons, so the keyboard reaches everything. The map has a written summary of what it shows. Streaming answers and the save confirmation are live regions, so changes get announced without stealing focus. Sparklines are decoration and hidden from screen readers. `prefers-reduced-motion` turns off every transition, including the streaming caret.

What I would add: contrast measured with a tool instead of judged by eye, a test with a real screen reader, a skip link, and axe in CI.

## Observability

No SDK, no account and no key. Everything goes to two route handlers that check the payload with Zod and write one JSON line to the server log, so on Vercel it shows up in the deploy's runtime logs.

- **Web vitals.** `useReportWebVitals` sends LCP, INP, CLS and TTFB with `sendBeacon` to `/api/vitals`.
- **Stream metrics.** Each answer reports time to first token, total duration, token count and how it ended (done with its kind, stopped by the user, or error) to the same endpoint. The timing lives in a ref beside the reducer, not in its state, so the reducer tests stay deterministic.
- **Error boundaries.** Every dashboard panel and the assistant has its own boundary. One broken chart shows "Radar could not be shown" with a Retry button, and the rest of the page keeps working. `app/error.tsx` and `app/global-error.tsx` cover the page and the root layout. Each one posts the component name and the message to `/api/errors`. No stack trace on screen.
- **Server errors.** `instrumentation.ts` uses `onRequestError` to log failures in route handlers and rendering. A failure inside the chat stream happens after the response has started, which `onRequestError` never sees, so the chat route logs it itself and sends an `error` event. The user gets the error card instead of a stream that just stops.

To send this to a real collector, replace the `console.info` line in `lib/observability/log-event.ts`. It is a one-line change. `@vercel/speed-insights` would be a reasonable extra on top, not a replacement.

### Build and CI

`.github/workflows/ci.yml` runs on every push and pull request: typecheck, lint, format check, the unit tests, the production build, then the Playwright run. The node and npm caches come from `setup-node`, and the Chromium download is cached by Playwright version so the end to end step does not reinstall a browser on every run. Nothing merges without all of it passing.

The build is a normal Next production build on Vercel, with hashed immutable assets and the page rendered on demand because it reads the search params. On budgets, the one I care about is first load JavaScript: deferring the charts and the atlas took it down by about 40%, and the next step would be enforcing a ceiling in CI so a stray import cannot quietly undo that.

## Testing

340 unit tests and one end-to-end run.

The unit tests cover the maths, the formatters, the stream reader and the components. The numbers are checked against figures I worked out by hand from `data.json`, which is how I know the dashboard is not confidently wrong. The stream cases get the most attention: a cut-off stream, a dropped connection, an abstain, an error with retry, a stop that keeps the text so far.

The end-to-end run is Playwright on Chromium, against a production build: land, drill into a market, ask a question, wait for the stream, click a citation, check the dashboard moved. I picked Playwright because it is light and fast, and one browser is enough signal here.

## Engineering standards

The rules are written down in `AGENTS.md` and the tooling enforces them: strict TypeScript with no `any`, Zod at the edges with the types inferred from the schemas, named constants instead of numbers sitting in the code, and no comments explaining what a well named function already says. ESLint and Prettier are the only source of truth on style, and a lint rule stops `components/ui` from importing data so the boundary cannot rot. Commits follow Conventional Commits, with husky and commitlint checking the message and running typecheck, lint and the tests before a commit lands. I left out a changelog and semver, Storybook, and an ADR folder: useful on a product with a design system and several contributors, noise on a two day take-home.

## How I used AI to build it

I made the technical decisions first, then designed the screens, then set the project rules, and only then wrote code.

The rules live in the repo. `AGENTS.md` holds the project rules, and I used that name rather than `CLAUDE.md` so they are not tied to one tool. `design/DESIGN.md` is the visual contract, covering tokens, the attainment scale, spacing and motion, and it ends with a list of questions the agent has to bring to me instead of deciding alone. `design/mock-dashboard.html` is a throwaway mock built on the real numbers, used to settle the layout before any component existed. Nothing imports it.

Then I created the tasks in Linear with Claude, 25 of them, each tagged with its phase and its dependencies. Two reasons: traceability, and cutting the work into small pieces so each change arrives as a small PR I can actually review.

For the code I used Claude Code with several cloud workstreams running at once, so more than one task moved in parallel. For small fixes, and for running and testing commands locally, I used Grok Build (Cursor).

## With more time

1. A lighter chart library. Every chart and the map atlas now load after the page, which cut the home page's first load by about 40%, from roughly 450 KB to roughly 270 KB of compressed JavaScript, summed from the chunk requests the deployed page makes. Recharts is still the largest deferred chunk. The absolute figures shift with how you measure, so the 40% is the claim.
2. Contrast measured properly and axe in CI.
3. Narrow screens. The layout is built for 1440 and the rail collapses, but I did not design the phone case and would rather say that than ship a guess.
4. Make the assistant answer from the scope on screen instead of matching a keyword, still from fixtures with no model.
