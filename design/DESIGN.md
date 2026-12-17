# DESIGN.md — Market Operations

The visual contract for this project. Any agent building a screen reads this first and follows it.

`design/mock-dashboard.html` is the reference for the analyst dashboard. Open it in a browser. It is a throwaway static mock built with plain HTML, d3 and real numbers from `data.json`. **Nothing in it is imported by the app.** It exists to settle layout and colour, not to be copied.

If the mock and this file disagree, this file wins.

## Intent

A console people trust and act on. Calm, legible, dense where it must be. Light warm neutral base, white panels, one accent. No dark mode, no second accent, no decoration.

## Colour

| Token | Value | Use |
|---|---|---|
| `bg` | `#F7F7F5` | Page background, warm neutral, never pure white |
| `card` | `#FFFFFF` | Panels and tiles |
| `ink` | `#1C1C1A` | Primary text |
| `muted` | `#75756E` | Labels, secondary text |
| `faint` | `#9A9A93` | Captions, axis labels |
| `line` | `#E7E6E1` | Borders |
| `line-soft` | `#F2F1ED` | Table row dividers |
| `accent` | `#4B5BD6` | Active selection, primary button, the "actual" series |

The accent appears only on the current selection, the primary action, and the actual series in a chart. Nowhere else.

## Status

Status is a three-state system and **colour is never the only signal**. Every status carries a label and a distinct shape.

| Status | Colour | Shape | Label |
|---|---|---|---|
| `on_track` | `#0E8A6B` | circle | On track |
| `at_risk` | `#B57A17` | triangle | At risk |
| `off_track` | `#C04A3B` | square | Off track |

Tints for dense fills: `#CFE8DE`, `#F0DCB4`, `#EFC4BD`.

## Diverging scale

Forecast attainment, used by the choropleth and the heat map. **Both use the same scale**, so one colour means one thing across the screen.

`88% #C04A3B` → `94% #DD8C6E` → `100% #EFD9A8` → `104% #9CC9B4` → `108% #0E8A6B`, clamped at both ends.

A country not in the portfolio is `#EDECE7` and must be named in the legend, not left to guesswork.

## Type

System sans. Tabular figures wherever a number can change.

| Token | Size / weight | Use |
|---|---|---|
| `metric` | 25 / 600 | KPI value |
| `title` | 16 / 600 | Product name |
| `section` | 13 / 600 | Panel heading |
| `body` | 13 | Table cells, inputs |
| `label` | 12 | Field and tile labels |
| `caption` | 11 | Legends, axis |

## Shape and depth

Radius: 14 cards, 10 inputs and buttons, 8 small controls, 4 heat-map cells.
One shadow only: `0 1px 2px rgba(28,28,26,.04)`. There is no second elevation level and no hover lift.

## Layout

Page padding 30. Gap between cards 14. Panel padding 16/18.

- Row 1: four KPI tiles, equal width, each with a sparkline.
- Row 2: map `1.5fr`, right column `1fr` holding radar above time-series.
- Row 3: heat map `1fr`, markets table `1fr`, threshold form `.62fr`.

The threshold form is a panel in the flow, not an overlay drawer. An overlay hides the dense table the user is comparing against.

## Charts

- Every chart panel carries a quiet `View as table` control. **A chart without its accessible table is not finished.**
- Chart colours come from the tokens above. No chart library default palette.
- Data points are keyboard reachable. The map's selected country shows a visible focus ring.
- Label the anomaly rather than relying on the reader to spot it: the March 2026 dip is marked on the Germany series.

## Numbers

- Currency: USD, compact above a million (`22.9M`), never raw digits in a KPI.
- Percentages: one decimal, explicit sign for growth (`+7.3%`, `-9.7%`).
- Negative growth is `off` red; positive growth is plain `ink`, not green. Green is reserved for status.
- Periods read as `YYYY-MM` in data and as short month labels in axes.

## Motion

One duration: 200ms, ease-out. No bounce, no spring.

It applies to the streaming indicator and to panel focus. Nothing else moves. Honour `prefers-reduced-motion`: the streaming indicator becomes static text.

## AI versus authoritative

This is the line the brief cares about most, and it is visual as well as structural.

- Authoritative data — dataset values, tables, charts, saved settings — sits on `card` with normal borders and no marking. It is the default.
- Assistant output is visually set apart: its own container, a label naming it as generated, and citations attached to the claims.
- A confidence cue is always present on an assistant answer, including when confidence is low or the assistant abstains.
- Never style an assistant number so it looks like a table value, and never put assistant text inside an authoritative panel.

## Assistant layout

The assistant is a fixed right rail beside the dashboard, 404px wide, not a separate route and not a modal. The answer and the data it cites must be readable at the same time, otherwise a citation is decoration rather than something a user can check. Its header states the current scope, which is the bridge between the two surfaces.

The rail shows, in order: the question, the answer, the evidence block resolving every citation to a named row, and a composer whose primary action becomes Stop while a reply streams.

## Open questions — ask, do not decide

These are deliberately unresolved. When a task reaches one, **stop and ask the user**. Do not pick an option and carry on.

1. **Executive mode and the assistant rail.** Does the rail stay open in Executive, collapse to a button, or disappear? The two audiences may not want the same thing on screen.
2. **Narrow viewports.** Below the two-column width, does the rail become a tab, a drawer over the dashboard, or does the layout drop to a single scrolling column with the assistant at the end?
3. **The error state of the assistant.** The fixtures carry an `error` kind. It is not drawn in the mock, and its treatment is open: inline in the thread, a retry affordance, or both.
