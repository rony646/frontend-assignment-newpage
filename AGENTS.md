# AGENTS.md

Rules for any coding agent working in this repository. Follow them on every change.

## Project

A Market Operations console: a streaming AI assistant and an analytical dashboard over a fixed market dataset.

- Next.js 16 App Router, React 19, TypeScript strict.
- Tailwind 4 for styling, with design tokens defined in CSS via `@theme`.
- Recharts for radar, time-series and scatter. react-simple-maps for the choropleth. The heat map is a real `<table>`, not a chart library.
- `data/data.json` and `data/fixtures.json` are the source of truth. They are given and must not be rewritten.
- There is no real backend and no real LLM. `app/api/chat/route.ts` streams a fixture over Server-Sent Events. Do not turn it into a service, and do not call a model.

## Folder structure

```
app/                 routes, server components, route handlers
  api/chat/route.ts  the SSE endpoint
components/
  ui/                presentational primitives, no data access
  charts/            one folder per chart, each with its accessible table
  chat/              assistant surface
  dashboard/         dashboard surfaces
lib/
  schemas/           zod schemas for the dataset and the stream events
  data/              dataset loading and aggregation, pure functions
  format/            currency, compact numbers, percent, dates
  url/               typed search-param parsing
data/                data.json, fixtures.json
tests/e2e/           playwright
```

## Code style

- Do not write code comments. Code must be clean, simple and self-explanatory.
- Prefer clear names and small functions over explanations.
- One responsibility per function, component and module.
- No magic numbers or strings: use named constants.
- Keep it simple. Do not add abstractions, layers or options without a current need.
- TypeScript strict. Never use `any`, and never use `as` to silence the compiler.

## Types and data

- Every external shape is parsed with a Zod schema at the boundary, and its TypeScript type is inferred from that schema. This covers `data.json` and every streaming event.
- Schemas live in `lib/schemas`. Do not redefine a shape anywhere else.
- No tRPC and no server-state library. Types cross the client/server line through imports inside this one project.

## Component boundaries

- `components/ui` is presentational: props in, markup out. No fetching, no dataset imports, no route knowledge.
- Aggregation and derivation live in `lib/data` as pure functions, never inside a component.
- A chart component renders the visual and its accessible alternative together. A chart without its table is not finished.

## Design

- `design/DESIGN.md` is the visual contract. Read it before building any screen. If a reference and that file disagree, the file wins.
- `design/mock-dashboard.html` is a throwaway static reference for the analyst dashboard. Open it to check layout and colour. Never import it, copy its markup, or let it reach the bundle.
- Colour, spacing, radius and motion are tokens in `@theme`, taking their values from `design/DESIGN.md`. Components use token-backed classes.
- No ad-hoc hex values and no inline styles for anything a token covers.
- Chart colours read from the same tokens as the rest of the UI. A status colour is defined once.

## State

- Shareable state lives in the URL: drill path, selection, period and audience mode. The URL is the source of truth for anything a user could send to a colleague.
- Ephemeral state stays local: in-flight stream, partial text, abort, form drafts.
- Server state is the dataset, read on the server. There is no refetch, no cache layer and no invalidation.
- The threshold form is the only mutation, and it uses `useActionState` with a pending value shown straight away and rollback on failure.

## Accessibility

- Target WCAG 2.1 AA.
- Colour is never the only signal. A status carries a label or shape as well.
- Every visualisation has a keyboard path and an accessible alternative.
- Respect `prefers-reduced-motion`, including the streaming indicator.

## Lint and format

- ESLint and Prettier at the root are the source of truth.
- Code must pass lint, typecheck and tests before commit. A pre-commit hook runs them.
- Never disable a lint rule to make code pass. Fix the code instead.

ESLint is flat config on `@eslint/js` recommended plus `typescript-eslint` recommended, with `eslint-config-prettier` last. Enforced on top of that:

- `@typescript-eslint/no-magic-numbers`: error, ignoring `0`, `1` and `-1`, with `ignoreEnums`, `ignoreReadonlyClassProperties` and `enforceConst`.
- `no-restricted-imports`: `components/ui/**` must not import from `lib/data`, `@/data` or any dataset file. Primitives take props, never data.

Prettier: single quotes, semicolons, `trailingComma: "all"`, print width 100.

## Tests

- Component and integration tests with Vitest and Testing Library for the streaming reducer, citation resolution, formatting and the threshold form.
- One Playwright end-to-end happy path: ask a question, watch it stream, stop it, drill into a market from the map.
- Do not write tests that assert implementation details.

## Commits

- Conventional Commits on every commit: `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`.
- Use a scope when the change belongs to one surface, for example `feat(chat): stream tokens`.
- Small commits, one concern each.
- Never add an agent or AI tool as commit co-author.

## Workflow

- Read this file and the relevant task before writing code.
- Present the plan and wait for approval before implementing anything non-trivial.
- `design/DESIGN.md` ends with a list of open questions. When a task reaches one, stop and ask the user. Do not choose an option and keep going, and do not treat the mock as the answer: the mock does not cover them.
- Do not install a dependency without saying why a smaller option does not work.
- Decisions go to `NOTES.md` as they are made: the decision, what was considered, and what it costs. The README is written by a human at the end.
