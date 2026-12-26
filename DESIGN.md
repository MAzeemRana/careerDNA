# Design notes

Written to survive a fresh session. Read this before changing anything visual.

## Direction

**Type:** DM Sans for text, Manrope for headings. Both are geometric sans-serifs that read
clearly at small sizes on a job board, where most labels are short and many are scanned
rather than read. Manrope at 700–800 gives headings enough weight to separate them from
seven levels of surrounding metadata without resorting to color.

**Color:** `#0b5cad` on white. A single blue, chosen because the site's only job is
"find and act" — one accent carries the primary action, the current filter, and the
active nav state. Greys carry structure. Nothing else is colored.

**Layout:** Two-column hero on the homepage — the search on the left, a live preview of
real openings on the right. Dense list pages elsewhere. The right-hand hero column is the
one place the page shows the actual product instead of describing it.

**Idea:** The homepage preview shows three real jobs from the database, not a marketing
illustration. If the data is sample data, the page says so in the same breath.

**Left out on purpose:** Testimonial carousels, logo walls, pricing tiers, fabricated
statistics, and a hero image. A job board with eight listings has no social proof to show,
and inventing it would be a lie. Depth comes from the real data instead.

## Job card

Each card uses only data the database already holds:

- **Featured** — a coloured top edge and an uppercase chip. One signal, not three.
- **Workplace chip** — Remote / Hybrid / On-site, colour-coded per value.
- **Relative date** — "Posted last week" rather than a raw ISO date.
- **Sample badge** — bottom-right, only on `is_demo` rows.

There is no salary bar. An earlier version drew one, but the scale was invented, so the
bar implied a comparison that didn't exist. The number alone is honest.

## Tokens

Defined once in `app/globals.css` `:root`. Nothing in a component types a raw hex,
spacing value, or radius.

| Group | Tokens |
|---|---|
| Color | `--ink`, `--ink-2`, `--muted`, `--line`, `--line-soft`, `--paper`, `--white` |
| Accent | `--accent`, `--accent-dark`, `--accent-soft`, `--on-accent` |
| State | `--danger`, `--success`, `--warning` (+ `-soft` variants), `--focus` |
| Space | `--space-1` … `--space-24` |
| Type | `--step--2` … `--step-5`, `--sans`, `--display` |
| Radius | `--radius-sm`, `--radius-md`, `--radius-pill` |
| Motion | `--ease`, `--fast` |

Limits held: 2 font families, 8 type steps, 3 radii, 1 accent, 1 icon set (lucide).

## Measured contrast

All pairs cleared WCAG AA at their used size, verified in a real browser with the
audit script described below, plus computed ratios:

| Pair | Ratio |
|---|---|
| White on `--accent` (`#0b5cad`) | 6.67:1 |
| `--accent` on white | 6.67:1 |
| `--accent` on `--paper` (`#f4f5f6`) | 5.8:1 |
| `--muted` on white | 5.97:1 |
| `--warning` on `--warning-soft` | 8.6:1 |
| `--focus` ring (`#2563eb`) on white | 5.17:1 |

The original palette used `#1479e8`, which measured 4.26:1 on white and failed AA for
small button text. It was replaced, not worked around.

## Accessibility decisions

- Focus is visible everywhere. There is no `outline: none` in either stylesheet; inputs
  that sit inside a styled wrapper get their own `:focus-visible` ring.
- `prefers-reduced-motion` disables every transition and hover transform, and turns off
  smooth scrolling.
- Interactive targets are at least 44px tall: nav links, filter controls, bookmark and
  arrow buttons, tab controls.
- Color is never the only signal. Saved state uses a filled icon plus `aria-pressed`;
  validation errors use text plus `role="alert"`.
- One `h1` per page. Cards use `h3` under a section `h2`. The h1 is a stretched link
  target so the whole card is clickable without nested interactive elements.

## Sample data

Rows in `database/jobs.json` carry `is_demo: true` and use invented company names. The UI
renders a "Sample" chip on the card and a notice on the detail page. Anything that reads
as a real employer with a real salary is a bug.

## Verifying a change

1. `npm run build` — catches import and rendering errors.
2. Screenshot at 390px and 1440px and read them as a stranger.
3. Run the measurement script from `WEBSITE.md` §13C in the browser at both widths.
   Its checks cover contrast, tap targets, missing labels, sidebar scrolling, and the
   token limits in this file.
4. Keyboard through the page in order and confirm every stop has a visible ring.
