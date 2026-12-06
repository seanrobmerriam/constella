# Constella component audit

Date: 2026-12-06 · Baseline: `main` at `a9eec0a` (after PRs #18 OKLCH colors and #19 favicons)

Reference standard: `src/components/ui/Button.astro` and
`src/content/docs/components/button.mdx`, read alongside `AGENTS.md`.

Scope: all 34 files in `src/components/ui/`, `src/layouts/BaseLayout.astro`,
all 35 pages in `src/content/docs/components/`, and the shared styles and utilities
they depend on. `pnpm build` succeeds (39 pages). Findings marked **verified**
were checked against the built HTML in `dist/`.

---

## 1. Summary

The component **implementations** are in better shape than the **documentation**.
Every component uses the required cascade-layer declaration, a `ui-` root class,
`data-component`, `class:list` forwarding, and native elements. Most interactive
pieces have a `:focus-visible` outline. The JavaScript components (Form, Modal,
Nav, Range, Tabs, Marquee) are progressively enhanced and guard against double
initialisation.

The main gaps against the Button standard:

1. **Docs are far behind Button.** `button.mdx` has 1,093 lines and 18 sections.
   The next most complete page, `card.mdx`, has 149 lines. No other page has a
   Customization section, a styling-hook table, an Implementation table, or a
   Troubleshooting section. Only 2 of 34 pages have a design-token table.
2. **Size and unstyled conventions are not followed.** Only Button has an
   `unstyled` variant. Only Button and Img have a `size` prop. Icon, Modal and
   Paragraph use `variant` to control size.
3. **The library duplicates button styling.** Dropdown's trigger, Nav's toggle,
   the Marquee and Tabs toggles, and TabLink each re-declare button CSS instead
   of composing `Button`. As a result they have no hover, size, variant or
   disabled treatment.
4. **Form controls cannot show hints or errors.** Input, Select, Textarea,
   Choice and Range have no description or error slot and no `aria-invalid` or
   `aria-describedby` wiring.
5. **Token use is inconsistent.** Fallbacks disagree with the token values,
   some components read palette tokens directly, and the same disabled opacity,
   radius, visually-hidden and breakpoint values are hard-coded in several places.
6. **Some components are site code, not library components.** `Footer` and
   `BaseHead` import `SITE_NAME`, the site logo and favicons. Footer's docs tell
   consumers to edit its source.

### Scorecard

✅ meets the Button standard · ◐ partial · ❌ missing · — not applicable

| Component | Typed props / `class` | `data-*` hooks | Variants / `size` | `unstyled` | Slots over strings | Focus / disabled | Docs vs Button |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Button** (reference) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Accordion | ✅ | ✅ | — | — | ✅ | — | ◐ |
| AccordionItem | ✅ | ◐ leaks marker attr | — | ❌ | ❌ `heading` string only | ✅ | ◐ |
| ButtonWrapper | ✅ | ✅ | — | — | ✅ | — | ◐ |
| Card | ✅ | ✅ | ✅ layout | ❌ | ◐ | — | ◐ best of the rest |
| Choice | ◐ attrs go to input, `class` to label | ✅ | ◐ no `size` | ❌ | ❌ `label` string only | ✅ | ◐ |
| ContentWrapper | ✅ | ✅ | ✅ | — | ✅ | — | ◐ |
| Dropdown | ✅ | ◐ no state hook | ❌ | ❌ | ❌ `label` string only | ◐ no hover | ◐ thin |
| Eyebrow | ✅ (`tag`, not `as`) | ✅ | ◐ | ❌ | ✅ | — | ◐ thin |
| Fieldset | ✅ | ✅ | ✅ | — | ❌ `legend` string only | — | ◐ |
| Footer | ◐ `render` prop | ✅ | — | — | ❌ no slots | ✅ | ❌ tells users to edit source |
| Form | ✅ | ✅ `data-state` | — | — | ✅ | — | ◐ no preview |
| FormattedDate | ✅ | ◐ | — | — | — | — | ◐ |
| Grid | ✅ | ✅ | ✅ | — | ✅ | — | ◐ one inaccurate claim |
| Header | ✅ (`tag`, not `as`) | ✅ | ◐ variant = size | — | ✅ | — | ◐ |
| Icon | ✅ | ✅ | ❌ variant used as size | — | — | — | ◐ |
| Img | ✅ | ✅ | ✅ `size` | — | — | — | ◐ good |
| Input | ◐ attrs go to input, `class` to label | ✅ | ◐ no `size` | ❌ | ❌ no hint or error | ✅ | ◐ good |
| Marquee | ✅ | ✅ | — | — | ◐ hard-coded strings | ✅ | ◐ |
| Modal | ◐ `id` typed optional | ✅ | ❌ variant mixes size and layout | — | ❌ no title or close slot | ✅ | ◐ |
| Nav | ✅ | ◐ `data-nav-open="false"` | — | — | ✅ | ◐ toggle duplicates Button | ◐ |
| NavLink | ✅ | ◐ | — | — | ✅ | ✅ | ◐ thin |
| Overlay | ✅ | ✅ | ✅ | — | — | — | ◐ |
| Paragraph | ✅ (`tag`) | ◐ `data-max-width="true"` | ◐ variant = size | — | ✅ | — | ◐ |
| Range | ◐ | ✅ | ❌ | ❌ | ❌ | ✅ | ◐ |
| RichText | ✅ | ◐ | ✅ | — | ✅ | ✅ | ◐ has token table |
| Section | ✅ | ✅ | ✅ | — | ✅ | — | ◐ |
| Select | ◐ | ✅ | ◐ native `size` collides | ❌ | ❌ | ✅ | ◐ |
| SkipLink | ◐ `target` shadows native attr | ✅ | — | — | ❌ `label` string only | ✅ | ◐ thin |
| Slider | ✅ | ✅ | ✅ | — | ✅ | ◐ unnamed focus stop | ◐ |
| TabLink | ✅ | ◐ | ❌ | ❌ | ✅ | ✅ | ◐ no preview |
| Tabs | ✅ | ✅ | ✅ | — | ◐ hard-coded strings | ✅ | ◐ |
| Textarea | ◐ | ✅ | ❌ | ❌ | ❌ | ✅ | ◐ |
| Video | ✅ | ✅ | ✅ | — | ✅ | ◐ | ◐ |
| BaseHead | ❌ no `class`, lives in `ui/` | ◐ on `<link>` | — | — | — | — | ◐ |

---

## 2. The reference: what Button sets and where it falls short

### The pattern the other components should match

- A discriminated union of `as: "button" | "a"`, with an `href` required for anchors.
- Independent `variant`, `size` (`xs`–`xl`) and boolean layout props.
- Presence-only state attributes: `data-disabled`, `data-loading`,
  `data-full-width`, `data-icon-only`.
- Named slots (`leading`, `trailing`) whose wrappers render only when populated.
  `slotContent()` treats whitespace and comments as empty.
- Component-managed attributes override forwarded ones (`type`, `disabled`,
  `href`, `aria-disabled`, `tabindex`).
- CSS follows the AGENTS order: base, focus, variants, sizes, states, layout,
  slots, unstyled, reduced motion.
- The docs page follows the 16-section structure in AGENTS.md and adds
  Troubleshooting and an Implementation table.

### Problems in Button itself

| # | Severity | Finding |
| --- | --- | --- |
| B1 | Medium | The spinner relies on Tailwind utilities (`size-[1em] motion-safe:animate-spin`). This is the only component whose default appearance depends on utility generation. If a consumer's Tailwind does not scan the component's path (for example when installed from a package), the spinner is unsized and does not spin. The docs site works only because `docs-examples.css` has an explicit `@source` for `Button.astro`. Move the size and animation into the component's `@layer components` block, with a `prefers-reduced-motion` guard. |
| B2 | Medium | The docs' Design Tokens table lists 3 tokens. The component actually reads about 20: `--space-1/2/3`, `--border-width`, `--radius-small`, `--text-small/main/large`, `--leading-huge`, `--hover-duration`, `--hover-ease`, `--focus-width`, `--focus-offset`, `--color-focus`, `--color-primary-hover(-foreground)`, `--color-secondary-*`, `--color-placeholder` and `--color-link`. Because this page is the standard, the table should be complete. |
| B3 | Low | `.ui-button` base styles repeat the `md` size rules (padding, min-height, font-size). Harmless, but there are now two places to change the default size. |
| B4 | Low | The `xs` size uses literal `0.75rem` and `0.25rem` where other sizes use tokens. `xl` uses literal `1.25rem`. |
| B5 | Low | Disabled opacity is `0.5`. Every other component uses `0.55` (see X5). |

---

## 3. Cross-cutting findings

### X1. Documentation falls far short of the Button standard (High)

Every page except `button.mdx` uses a compressed layout: preview, Usage, Props,
and a prose paragraph for styling and accessibility. Counting against the
Button page's sections:

| Section in `button.mdx` | Pages that have it (of 34) |
| --- | --- |
| Live preview | 31 (missing: form, tab-link; base-head and base-layout don't need one) |
| Separate Import section | 2 (card, img). The rest fold the import into Usage, which is acceptable. |
| One example per variant | 2 (card, img). Others use a table or the preview only. |
| Props table | 34 ✅ |
| Native HTML attributes list | 0 as a section. All have one prose sentence. |
| Slots table (where named slots exist) | 6 (card, content-wrapper, nav, nav-link, section, tabs) |
| Styling-hook tables (root attributes and internal slots) | **0**. All hooks are listed in prose. |
| Design-token table | **2** (card, rich-text) |
| Customization (Tailwind, global CSS, variant, slot) | **0** |
| Accessibility heading (often merged with Styling) | 23 |
| Examples | 0 beyond the preview |
| Troubleshooting | 0 |
| Implementation table (client JS, dependencies, hydration) | **0**. This matters most for Form, Modal, Nav, Range, Tabs and Marquee, which ship scripts. |

Other docs-wide inconsistencies:

- `class` defaults read "Omitted" everywhere except Button, which uses "—".
- Pages with no Accessibility heading: button-wrapper, footer, formatted-date,
  grid, overlay, paragraph, section, select, skip-link, slider. Slider mentions
  keyboard use only in its introduction.
- No page outside Button shows a Tailwind override on an instance. AGENTS.md
  lists that as a primary customization method and a required verification.

**Recommendation:** write a `docs/components/_template.mdx` from `button.mdx`
and bring each page up to it. Start with the JS-backed components and the form
controls. At minimum, every page should add:

1. a root-attribute table,
2. an internal-slot table,
3. a token table,
4. a Customization block with one Tailwind and one CSS example,
5. an Implementation table.

### X2. `unstyled` and `size` are missing outside Button (Medium)

AGENTS.md: *"Components that offer multiple visual variants should generally
provide an `unstyled` variant"* and *"Use `xs | sm | md | lg | xl`"*.

- **Need `unstyled`:** Choice (`default | toggle | chip`), Eyebrow
  (`default | tag`), Card, Dropdown (bordered trigger and panel), TabLink, and
  the Input, Select and Textarea controls.
- **Need `size`:** Input, Select, Textarea, Choice, Range, TabLink, Dropdown,
  Eyebrow, and Nav's toggle.
- **Use `variant` to mean size, which breaks "independent configuration":**
  - Icon: `small | medium | large | full-width` should be `size: xs–xl` plus a
    `fullWidth` boolean, like Button.
  - Modal: `small | side-panel | full-screen` mixes size and placement. Split it
    into `placement` (`center | side | full`) and `size`.
  - Paragraph and RichText: `small | main | large` are typography scale steps.
    That can stay, but say so in the docs and in AGENTS.md.
- **Naming collision:** `size` is also a native attribute on `<input>` and
  `<select>`. Select already forwards native `size`. Decide on a convention
  before adding visual sizes to form controls (for example `controlSize`, or
  reserve `size` for the visual size and document how to pass the native one)
  and record it in AGENTS.md.

### X3. Button styling is duplicated instead of composed (Medium)

AGENTS.md: *"Prefer composition over duplication."* Modal composes `Button`.
These elements re-implement button CSS instead:

| Element | File | What's missing compared with Button |
| --- | --- | --- |
| `summary[data-slot="trigger"]` | `Dropdown.astro` | hover, size, variants, `unstyled` |
| `button[data-slot="toggle"]` | `Nav.astro` | hover, size, variants |
| `button[data-slot="toggle"]` | `Marquee.astro` | hover, size, variants |
| `button[data-slot="toggle"]` | `Tabs.astro` | hover, size, variants |
| root `<button>` | `TabLink.astro` | hover, size, `unstyled` |

Use `<Button variant="outline" size="sm">` for the three toggles. Dropdown's
`summary` can't be a Button, so give it a shared rule instead, for example
`.ui-button, .ui-dropdown > summary`, or a `--button-*` token set. Marquee,
Tabs and Nav also hard-code `border: 1px solid currentColor` and the duplicated
radius fallback described in X5.

### X4. Form controls have no hint or error slots (Medium, accessibility)

Input, Select, Textarea, Choice and Range accept only a string `label`. None of
them offers:

- a `description` or `hint` slot,
- an `error` slot or prop,
- `aria-describedby` or `aria-invalid` wiring,
- a `data-invalid` styling hook.

Consumers have to hand-build IDs and pass `aria-describedby`, and there is
nowhere inside the component to render the text. This is the single largest
functional gap for a forms kit.

Other inconsistencies across these controls:

- `labelHidden` exists on Input and Select, but not on Textarea, Range or Choice.
- `class` goes to the wrapping `<label>`, while every other attribute goes to
  the inner control. There is no way to set an `id` or `data-*` on the wrapper.
  Add a `wrapperAttrs` prop, or document the split (Section already uses
  `containerAttrs`).
- The control CSS (border, padding, min-height, focus and disabled rules) is
  copied almost verbatim across Input, Select and Textarea. Visually-hidden
  CSS is copied in Fieldset, Input, Select and SkipLink. Extract a shared
  `.ui-visually-hidden` rule and a shared control rule (or field tokens).
- The `name` default is slugified from the label. With Choice radios, each
  option gets a different name unless one is passed, so the radio group breaks
  silently. Consider requiring `name` when `type="radio"`.

### X5. Token and fallback inconsistencies (Low–Medium)

| Issue | Where |
| --- | --- |
| `var(--radius-small, var(--radius-small, 0.25rem))`: duplicated fallback, a search-and-replace artifact | Dropdown, Marquee, Nav, SkipLink, TabLink, Tabs |
| `--space-1` fallback is `0.375rem` in 12 places and `0.5rem` in 11 | all |
| `--font-weight-primary-medium` fallback is `500` in 6 places and `600` in 3 | Fieldset, Footer, BaseLayout use 600 |
| `--max-width-main` fallback is `72rem`, but the token is 90rem (1440/16), which the Section docs state | Section, Footer |
| Dark fallbacks are `oklch(0.2046 0 0)`, but `--color-dark-900` is now `oklch(0.2334 0.0036 345.5)` | Card, ContentWrapper, Section, BaseLayout |
| Disabled opacity is `0.5` in Button and `0.55` in six other components. There is no `--opacity-disabled` token. | Choice, Input, Range, Select, TabLink, Textarea |
| Components read **palette** tokens (`--color-dark-900`, `--color-light-100`) instead of semantic ones, against AGENTS' *"Prefer semantic design tokens"* | Card (cover), ContentWrapper (card), Section (light and dark) |
| `tokens.css` contains a rule for `[data-component="content-wrapper"][data-variant="card"]`, which couples the token file to one component | `tokens.css` |
| Only Button, Input, Select and Textarea expose a component radius token. Dropdown, TabLink, Modal and the toggles share `--radius-small`. | — |

### X6. Breakpoints are hard-coded and disagree (Low–Medium)

Four media-query breakpoints appear across components, none of them tokens:

- `30rem`: Grid, Slider
- `40rem`: Nav
- `48rem`: Fieldset, Grid, Slider
- `64rem`: ContentWrapper, Grid, Slider

Grid and Slider call `30rem` "small", but Tailwind's `sm` is `40rem`. A
consumer who writes `sm:` utilities next to `<Grid small={2}>` will see the two
change at different widths. Align these with Tailwind's breakpoints (`sm` 40,
`md` 48, `lg` 64) and use the same `xs | sm | md | lg` naming. Where a
component can respond to its container instead of the viewport, consider
container queries.

### X7. Polymorphic element props are named differently (Low)

Button uses `as`. Header, Eyebrow and Paragraph use `tag`. Card and
AccordionItem use `headingTag`. Pick one name for the root element (`as`
matches Button and common practice) and keep `headingTag` only for a nested
heading.

### X8. Hard-coded English strings (Low)

These strings have no prop or slot to replace them:

- Marquee: "Pause animation", "Play animation", "Scrolling items"
- Tabs: "Pause autoplay", "Start autoplay", and the "Tabs" fallback label
- Modal: "Close" (both the button and the no-JS fallback link)
- Select: English month names (the `month` variant formats with locale `"en"`)
  and US-only states

Add slot or prop overrides, as Nav already does with its `toggle` slot.

### X9. Presence-attribute rule violations (Low)

AGENTS.md: *"Do not render `data-disabled="false"`."*

- Nav renders `data-nav-open="false"` and styles it with a value selector.
- Paragraph and RichText render `data-max-width="true"` (**verified**), where an
  empty presence attribute is expected. Use `|| undefined` with `""`.

### X10. Non-deterministic IDs (Low)

`uid()` uses `crypto.randomUUID()` at render time (Accordion, Nav, Range, Tabs).
Every build therefore produces different HTML, which defeats diffing and CDN or
HTML caching. Consider a deterministic per-render counter, or let consumers
pass an `id`.

---

## 4. Per-component findings

Severity: **H** = functional or accessibility bug · **M** = convention or API
problem · **L** = polish.

### Accordion / AccordionItem
- **M (verified)** — Used outside an Accordion, AccordionItem leaks
  `data-accordion-pending="open"` into the final DOM.
- **M** — Accordion rewrites rendered HTML with a regex that expects AccordionItem's
  exact attribute order (`data-accordion-pending`, then `open`, then `name`). Any
  change to AccordionItem's markup breaks grouping silently. It also drops a
  consumer-supplied `name` even when `single={false}`.
- **M (a11y)** — The heading sits inside `<summary>`. Several screen readers
  (notably VoiceOver on iOS) treat `summary` contents as a button label, so the
  heading level is lost. Document this, or offer an alternative structure.
- **M** — `heading` accepts only a string, so icons and rich titles are
  impossible. Add a `heading` slot, as Card does.
- **L** — Neither component has hover feedback or a styling hook for the open
  state (`details[open]` works, but isn't documented). The marker can't be
  restyled without global CSS.
- **Docs** — No slots table. The Accordion page doesn't explain the
  `data-accordion-pending` mechanism or that AccordionItem's `name` is
  overwritten.

### ButtonWrapper
- **L** — No `role="group"` guidance. `marginTop` duplicates logic from
  Section's `gap`; share a helper.
- **Docs** — No accessibility section, no customization example.

### Card
- **M** — Renders a raw `<img>` and uses `ImageMetadata.src` directly, so
  imported images are not optimized and have no `loading` or `decoding`
  attributes. Compose `Img` instead.
- **M** — The root is always `<article>`, which is wrong for plain grid tiles or
  list items. Add `as` (`article | div | section | li`).
- **M** — The `buttonLabel` and `buttonHref` props always render a solid
  Button, with no way to choose its variant. Recommend the `footer` slot in
  the docs, or add a `buttonVariant` prop.
- **L** — In the `default` variant, `image` is silently ignored.
- **Docs** — Closest to the standard. Still missing: a root-attribute table, a
  Customization section, and an accessibility note on cover-image contrast
  beyond one sentence. The token table says `--color-card-border` defaults to
  "currentColor mixed to 25%", but it resolves `--color-border` first.

### Choice
- **H (a11y, verified)** — The `toggle` variant draws a switch but renders a
  plain checkbox. Add `role="switch"` when `variant="toggle"`, and forbid
  `type="radio"` with `toggle` in the types.
- **M** — Defaults to the visible label "Option" and the name `option`. A
  missing label should be a type error, not a placeholder.
- **M** — No `size`, no `unstyled`, no description slot (see X2 and X4).
- **L** — The chip has no hover state. The toggle thumb has no transition, which
  is fine, but there is no reduced-motion note if one is added later.

### ContentWrapper
- **M** — The `breakout` and `sticky` variants depend on `--layout-edge-distance`
  and `--section-site-margin`, which only Section defines. Outside a Section
  they fall back silently. Document this, or define the defaults locally.
- **M** — The `card` variant hard-codes a dark scheme from palette tokens and is
  special-cased in `tokens.css` (X5).
- **L** — `column1Class` and `column2Class` here, `containerClass` and
  `containerAttrs` in Section: pick one pattern.

### Dropdown
- **M** — The name suggests a floating menu, but it is an in-flow disclosure
  that doesn't close on outside click or Escape. The docs say "panel appears
  in the document flow"; say plainly that it is *not* a menu or popover.
- **M** — The trigger duplicates button CSS (X3). There is no `size`, no
  `unstyled`, and `label` accepts only a string (no icon or chevron slot).
- **L** — Duplicated radius fallback (X5).

### Eyebrow
- **L** — Imports `typography.css` only for the `.ui-eyebrow` small-text rule. No
  `unstyled` variant (X2). Uses `tag` rather than `as` (X7).
- **Docs** — Thin: no hooks table, no customization example.

### Fieldset
- **M** — `legend` accepts only a string; add a `legend` slot for rich legends.
- **L** — Uses the hard-coded `48rem` breakpoint. The `600` font-weight fallback
  disagrees with the rest (X5).

### Footer — site code, not a library component
- **M** — Imports `SITE_NAME` and the site logo, and has no slots. The docs say
  *"Edit `Footer.astro` to add links"*, which contradicts AGENTS' *"customize
  without modifying component source code."*
- **M** — `render={false}` is an anti-pattern; consumers can simply not render
  the component.
- **Recommendation:** move it to `src/components/site/`, or turn it into a
  slot-based `Footer` with `brand`, default and `legal` slots.

### Form
- **H** — Every POST submission is replaced by `fetch()`, and there is no opt-out.
  Server responses that redirect to a thank-you page, return re-rendered HTML,
  or return field-level validation errors are discarded. Any 2xx counts as
  success and anything else shows one generic message. Add a
  `data-enhance="false"` or `enhance={false}` prop and an event
  (`ui-form:success` / `ui-form:error`) with the `Response`.
- **M** — The `success` state is terminal, with no reset path.
- **L** — `name` and `action` are destructured only to be passed back.
- **Docs** — No live preview. No Implementation table, though this component
  ships client JS and intercepts navigation.

### FormattedDate
- **L** — Fine as a utility. It has no styles, so `ui-formatted-date` is a hook
  only; say so in the docs.

### Grid
- **M (docs inaccurate)** — The docs say *"A Tailwind `gap-*` utility can
  override it."* That holds for `columns`. In `autofit` and `autofill` the
  track-cap calculation uses `--grid-gap`, not the actual `gap`. A larger
  utility gap can therefore produce fewer columns than `maxColumnCount` allows.
  Document setting `--grid-gap` (`[--grid-gap:2rem]`), or add a `gap` prop.
- **M** — Breakpoint names and values (X6).
- **Docs** — No accessibility or customization section.

### Header
- **M** — The name collides with the `<header>` element and with Card's `header`
  slot. `Heading` would be clearer.
- **L** — `variant` sets the visual size; consider `size`, or document it as a
  type scale (X2).

### Icon
- **M** — `variant` sets the size (X2). Rename it to `size`, and make
  `full-width` a boolean.
- **L** — `fill: currentColor` applies whenever the root has no `fill`
  attribute. Stroke-only SVGs exported without `fill="none"` render as filled
  blobs. Document this.

### Img
- **L** — Solid. `size` follows the convention, though `xs` is absent. The docs
  are good, but lack hooks and customization tables.

### Input
- See X2 and X4. It is otherwise well built: autocomplete presets and a
  `labelHidden` option.

### Marquee
- **M** — Hard-coded speed (48 px/s) and strings (X8). Add a `speed` prop.
- **L** — The toggle duplicates button CSS (X3). WCAG 2.2.2 (pause control) is
  satisfied.

### Modal
- **M** — `id` is required at runtime (nothing renders without it) but typed as
  optional. Make it required in `Props`.
- **M (a11y)** — No `title` slot. The accessible name comes only from `label`
  and falls back to the generic "Dialog". Add a `title` slot rendered as a
  heading and wired with `aria-labelledby`, plus `footer` and `close` slots.
- **M** — The Close button can't be relabelled or restyled, and the fallback
  close `<a>` has no focus style.
- **M** — A document-level click listener inspects every `a[href^="#"]` on
  the site. That is acceptable for fragment opening, but document it, per
  AGENTS' *"avoid global event handlers unless necessary"*.
- **L** — There is no light-dismiss (backdrop click). Consider `closedby="any"`
  with a JS fallback.

### Nav
- **M** — The toggle duplicates Button (X3). Uses the `40rem` breakpoint (X6).
  Renders `data-nav-open="false"` (X9).
- **L** — `logoHref` defaults to `"/"` and ignores `BASE_URL`. The panel doesn't
  close when a link is chosen. The script selects `.ui-nav` while every other
  script selects `data-component`.

### NavLink
- **L** — Could set `aria-current="page"` automatically from `Astro.url`. Could
  render its own `<li>`, or Nav could wrap it, so consumers don't have to.

### Overlay
- **L** — Gradient direction is fixed. Otherwise good.

### Paragraph / RichText
- **L** — `data-max-width="true"` (X9). RichText's `:where()` scoping is a good
  low-specificity pattern that other components could follow.

### Range
- **M** — `required` only draws an asterisk; native range inputs can't be
  empty. Remove the prop, or document it as decorative only (the docs already
  half-say this).
- **L** — The readout is hidden until JS runs, which is correct. There is no
  `labelHidden` and no `size`.

### Section
- **M** — Two theming systems overlap: Section sets background and foreground
  from palette tokens, while `tokens.css` also remaps semantic colors on
  `[data-theme]`. The brand theme doesn't set `color-scheme`.
- **L** — The default `gap="8"` (40–64px) is heavy for an unopinionated default.
  The `--max-width-main` fallback is wrong (X5).
- **Docs** — No accessibility section (landmarks, naming a `<section>` with
  `aria-labelledby`).

### Select
- **M** — Native `size` collides with the size convention (X2). The `month` and
  `state` presets are English and US-only (X8). The `year` preset is frozen at
  build time in static output; the docs say "current render year", which is
  accurate but easy to miss.
- **Docs** — No accessibility section.

### SkipLink
- **M** — The `target` prop shadows the native anchor `target` attribute. Rename
  it to `targetId`.

### Slider
- **M** — The name collides with the common meaning (Range is the actual
  slider). `Carousel` or `ScrollRow` would be clearer.
- **M (a11y)** — The track is a focus stop (`tabindex="0"`) with no role or
  accessible name. Add `role="group"` and an `aria-label`, or reuse `label`.
- **L** — `bleed` uses `calc(50% - 50vw)`, which overflows horizontally when the
  page has a classic scrollbar (Windows).
- **Docs** — Keyboard behavior is buried in the introduction; there is no
  accessibility section.

### TabLink / Tabs
- **L (a11y)** — Tabs copies `aria-label` to the tablist but also leaves it on
  `<constella-tabs>`, a generic element on which ARIA prohibits naming.
- **L** — The autoplay interval is fixed at 6 s; expose it. There are hard-coded
  strings (X8). TabLink has no hover, size or `unstyled` (X2, X3).
- **Docs** — The TabLink page has no preview.

### Textarea
- **L** — No `labelHidden`, unlike Input and Select. Sets `style` with an object
  where every other component uses `mergeStyle`.

### Video
- **M (a11y)** — `autoplay` ignores `prefers-reduced-motion`, and
  `controls={false}` with `autoplay` and `loop` gives no way to pause
  (WCAG 2.2.2). Warn in development, or keep controls.
- **L** — `thumbnail` as `ImageMetadata` isn't optimized. Uses
  `Astro.slots.has()` instead of `slotContent()`, so a whitespace-only slot
  counts as content.

### BaseHead / BaseLayout
- **M** — BaseHead lives in `components/ui/` but is site infrastructure: no
  `class` prop, no root element, and `data-component` placed on the canonical
  `<link>`. Move it to `src/components/site/` or `src/layouts/`, or exempt it
  from the component rules in AGENTS.md.
- **L** — `base-layout.mdx` documents a layout under `/docs/components/`.

---

## 5. Recommended order of work

1. **Accessibility bugs (H):** Choice `role="switch"`; Slider track name and
   role; Modal title slot and `aria-labelledby`; Video reduced-motion and pause;
   the Form enhancement opt-out.
2. **Form-field foundation:** add shared `description` and `error` slots with
   `aria-describedby`, `aria-invalid` and `data-invalid` wiring; a shared
   visually-hidden rule; shared control CSS; `labelHidden` everywhere; and
   wrapper attribute passthrough.
3. **Composition:** replace the duplicated toggle and trigger CSS with `Button`
   or a shared button rule (X3).
4. **Conventions:** add `size` and `unstyled` where AGENTS.md calls for them; use
   `as` for root polymorphism; align breakpoints with Tailwind; fix the
   presence attributes; make `Modal.id` required.
5. **Tokens:** remove duplicated and wrong fallbacks; add `--opacity-disabled`
   and component radius tokens; stop reading palette tokens inside components;
   remove the ContentWrapper rule from `tokens.css`.
6. **Docs:** create a template from `button.mdx` and bring every page up to it,
   starting with Form, Modal, Tabs, Nav, Input, Select, Textarea and Choice. Fix
   the inaccurate Grid `gap` statement and the Footer "edit the source" advice.
   Complete Button's own token table.
7. **Housekeeping:** move Footer and BaseHead out of `ui/`; rename Header,
   Slider and SkipLink's `target`; make IDs deterministic.
