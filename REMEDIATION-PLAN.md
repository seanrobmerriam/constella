# Constella remediation plan

Source: [`AUDIT.md`](AUDIT.md) (baseline `main` at `a9eec0a`).
Goal: every component and docs page meets the Button standard and `AGENTS.md`,
with no regressions to the existing no-JavaScript behavior.

The plan has nine phases, delivered as 16 small pull requests. Each task lists:

- the files it touches,
- what to change,
- acceptance criteria.

Section 10 maps every audit finding to a task.

---

## 0. Decisions to confirm before starting

Each decision below has a recommended default. The plan assumes the
recommendation. Changing one affects only the tasks listed beside it.

| ID | Decision | Recommendation | Affects |
| --- | --- | --- | --- |
| D1 | Breaking changes while the package is at `0.0.1` | Allow them. Rename and restructure directly, with no deprecated aliases. Record each change in a new `CHANGELOG.md` under "Unreleased → Breaking". | P6, P8 |
| D2 | Prop that chooses the root element | `as` everywhere, matching Button. Keep `headingTag` only where a component renders a heading *inside* its root. | P4.3 |
| D3 | `size` on form controls clashes with the native `size` attribute | `size` is the visual size (`xs`–`xl`). The native attribute becomes `htmlSize` on Input and Select. | P2, P4.1 |
| D4 | Shared CSS between components | Allow a few shared primitive stylesheets in `src/styles/components/`, imported by each component that uses them. `typography.css` already works this way. Add a rule to AGENTS.md. | P1, P2, P3 |
| D5 | Breakpoints | Use Tailwind's default values: `sm` 40rem, `md` 48rem, `lg` 64rem, `xl` 80rem. Responsive props are named `base`, `sm`, `md`, `lg`, `xl`. Media queries can't read custom properties, so the values are written out and documented as "mirrors Tailwind defaults". | P4.4 |
| D6 | Renames | Header → `Heading`, Slider → `Carousel`, SkipLink `target` → `targetId`. Keep the name Dropdown, but document it as a disclosure. | P6 |
| D7 | Site-specific code | Rework Footer into a generic slot-based component that stays in `ui/`. Move BaseHead to `src/components/site/` and its docs to `/docs/site/base-head`. | P6 |
| D8 | Automated checks | Add a zero-dependency docs linter (`scripts/check-docs.mjs`). Add Playwright smoke tests using the preinstalled browser, plus `axe-core` as a **dev-only** dependency for accessibility checks. AGENTS.md's dependency rule covers the library, not dev tooling, but confirm. | P0.4 |
| D9 | Visual defaults that change appearance (for example Section's `gap` default dropping from `"8"` to `"4"`) | Change them, and list each one in the changelog. | P5, P8 |

---

## 1. Delivery overview

| Phase | Pull request(s) | Theme | Depends on |
| --- | --- | --- | --- |
| P0 | PR-1 | Groundwork: AGENTS.md conventions, shared primitives, `uid` rewrite, docs template, checks | — |
| P1 | PR-2 | Button fixes (the reference must be right first) | P0 |
| P2 | PR-3 | Accessibility and functional bugs | P0, P1 |
| P3 | PR-4 | Form-field foundation (Input, Select, Textarea, Choice, Range) | P0 |
| P4 | PR-5 | Compose Button (toggles, Dropdown, TabLink) | P1 |
| P5 | PR-6, PR-7 | Conventions: `size`, `unstyled`, `as`, breakpoints, presence attributes | P3, P4 |
| P6 | PR-8 | Tokens and fallbacks | P0 |
| P7 | PR-9 | Renames and relocations (breaking) | P5 |
| P8 | PR-10 to PR-15 | Documentation, in six batches | each component's code PR |
| P9 | PR-16 | Final sweep: README, AGENTS.md, changelog, full verification | all |

Rules for every pull request:

- Run `pnpm build`, `node scripts/check-docs.mjs` and `pnpm test:smoke` (from P0.4)
  before merging.
- Update a component's docs in the **same** pull request as its code, as
  AGENTS.md requires. The P8 batches are for pages whose code didn't change.

---

## P0 — Groundwork (PR-1)

**Status: done.** What was built differs from the plan below in these ways:

- **Template location (P0.5):** `src/content/docs/components/_template.mdx`.
  Starlight's loader skips files that start with `_`, so the `.txt` suffix is
  not needed, and the file can be checked by MDX tooling.
- **Shared stylesheets (P0.2):** only `visually-hidden.css` was added. It
  provides `.ui-visually-hidden` and `.ui-visually-hidden-focusable` (for
  SkipLink) rather than a `[data-visually-hidden]` hook. `button.css` moves to
  P1.7, where Button's CSS is reorganized anyway, and `field.css` moves to P3,
  where the field anatomy it styles is defined.
- **`uid` (P0.3):** the signature is `uid(Astro.locals, prefix)`. The counter
  lives in a module-level `WeakMap` keyed by the `locals` object, so nothing is
  written into `locals`. IDs carry a `ui-` prefix (`ui-tabs-1`). Two builds
  were byte-identical.
- **Smoke tests (P0.4):** `tests/smoke.mjs` is a plain Node script that serves
  `dist/` itself and drives Playwright's library API, so no test runner or
  `pnpm preview` is needed. Known violations are listed in
  `tests/known-issues.json` (currently empty). `verify` is
  `astro build && node scripts/check-docs.mjs && node tests/smoke.mjs`.
- **Docs linter (P0.4):** props are read from the component's
  `Astro.props` destructuring rather than the `Props` type, which catches the
  props a component actually uses. Directives are
  `docs-check: omit <Section> — <reason>` and
  `docs-check: ignore <hook or token> — <reason>`. Baseline: 0 of 35 pages
  pass; Button is missing only Behavioral Limitations and its color tokens.

### P0.1 Update AGENTS.md with the new conventions
File: `AGENTS.md`. Add or amend these sections:

- **Root element prop:** use `as` (D2), with a discriminated union when the
  allowed attributes differ.
- **Size:** `size` is visual; native `size` becomes `htmlSize` (D3). Using
  `variant` to control size is not allowed.
- **Responsive props and breakpoints:** list the D5 values and prop names.
- **Shared component stylesheets:** list the allowed files in
  `src/styles/components/` (D4). Each must use the standard layer preamble
  and namespaced selectors only.
- **User-visible strings:** every string a component renders must be
  overridable with a prop or slot. Defaults are English.
- **Field anatomy:** the label, description, error and control slots, plus the
  ARIA wiring defined in P3.
- **IDs:** generate them with `uid(Astro.locals, prefix)`, never `crypto.randomUUID()`
  (P0.3).
- **Presence attributes:** render boolean `data-*` attributes as `""` or omit
  them. Never render `"true"` or `"false"`.
- **Site components:** code tied to `src/consts.ts` lives in
  `src/components/site/` and is exempt from the `ui-` rules.
- **Docs template:** point to `src/content/docs/components/_template.mdx` (P0.5) and
  the docs linter.

Acceptance: AGENTS.md describes every convention that later phases enforce.

### P0.2 Add shared primitive stylesheets
New files, each starting with `@layer theme, base, components, utilities;`:

| File | Contents | Replaces duplicates in |
| --- | --- | --- |
| `src/styles/components/visually-hidden.css` | `.ui-visually-hidden` and a matching `[data-visually-hidden]` hook | Fieldset, Input, Select, SkipLink |
| `src/styles/components/field.css` | Field root grid, label, required indicator, description, error and control rules, with `--field-*` tokens | Input, Select, Textarea, Range, Choice |
| `src/styles/components/button.css` | All `.ui-button` rules, moved out of `Button.astro` | Dropdown trigger, TabLink, toggles (via P4) |

`button.css` is imported by `Button.astro`, `Dropdown.astro` and
`TabLink.astro`. Astro includes a stylesheet once however many components
import it. Add a check that the output CSS contains the `.ui-button` rules
only once.

Acceptance: the build output contains each shared rule once, and pages that use
none of these components don't load the stylesheets.

### P0.3 Make `uid` deterministic
File: `src/utils/unique-ids.ts`.

```ts
/** Per-request counter: stable across builds, unique within a page. */
export function uid(astro: { locals: Record<string, unknown> }, prefix: string): string {
    const key = "__constellaUid";
    const next = ((astro.locals[key] as number | undefined) ?? 0) + 1;
    astro.locals[key] = next;
    return `${prefix}-${next}`;
}
```

- Update the callers: Accordion, Nav, Range and Tabs, plus the new users in P3
  (field components) and P2 (Modal title).
- If `Astro.locals` turns out not to be shared across component renders on a
  page in static builds, fall back to a module-level counter that a small
  integration resets on `astro:build:start`. Check this first.

Acceptance: two consecutive `pnpm build` runs produce byte-identical HTML
(`diff -r`), and no page contains duplicate IDs.

### P0.4 Add automated checks
- `scripts/check-docs.mjs` (Node, no dependencies):
  1. Every `src/components/ui/*.astro` file has
     `src/content/docs/components/<kebab>.mdx`.
  2. Every page contains the required headings from the template (P0.5).
     Sections that don't apply can be skipped with
     `{/* docs-check: omit <Section> because <reason> */}`.
  3. The names in the props table match the keys parsed from the component's
     `Props` type, so every prop is documented and nothing undocumented is
     listed.
  4. Every `data-slot="…"` and `data-*` attribute in the component source
     appears in the page's hook tables.
  5. Every `var(--…)` the component reads appears in the page's token table,
     except a shared allow-list such as `--space-*`, which the design-tokens
     page documents.
- `tests/smoke.spec.mjs` (Playwright, with the preinstalled Chromium), run
  against `pnpm preview`:
  - every docs page loads without console errors;
  - axe has no serious or critical violations inside `.not-content` previews;
  - the interaction tests from P2 and P3.
- `package.json` scripts: `"check:docs"`, `"test:smoke"`, and
  `"verify": "astro build && node scripts/check-docs.mjs && playwright test --trace off"`.

Acceptance: `pnpm verify` runs locally. It is expected to fail until P8 is
done, so keep `check:docs` in report-only mode (exit 0 plus a summary) until
PR-15, then switch it to failing.

### P0.5 Write the docs template
File: `src/content/docs/components/_template.mdx`. The leading underscore
stops Starlight from publishing it. It follows the Button page, in this order:

1. Frontmatter (`title`, `slug`, `description`)
2. Preview (`not-content`)
3. Overview
4. Import
5. Basic usage
6. Variants (one subsection and example each, then a reference table)
7. Sizes (with a values table)
8. States
9. Layout options
10. Composition and slots (with a slots table)
11. Props (table)
12. Native HTML attributes (where they go, with examples)
13. Styling (layer note)
14. Design tokens (table: token, fallback, description)
15. Styling hooks (root-attribute table and internal-slot table)
16. Customization (Tailwind instance, global CSS, variant, slot, unstyled)
17. Accessibility (semantics, keyboard, focus, naming, states, motion, contrast)
18. Behavioral limitations
19. Examples
20. Troubleshooting
21. Implementation (table: file, root class, layer, default element,
    defaults, client JS, dependencies)

Conventions:

- write "—" for no default;
- every example must render without changes;
- every page imports `docs-examples.css` and has a matching `@source` line.

---

## P1 — Button fixes (PR-2)

**Status: done.** Notes:

- P1.4: the `xl` inline padding now uses `--space-4` (20–24px, previously a
  fixed 20px). The `xs` block padding and font size and the `sm` block padding
  stay literal because they are below the smallest scale steps; a comment in
  `button.css` and the Sizes section of the docs say so. No `--text-xsmall`
  token was added.
- P1.5: `--opacity-disabled` is read with a `0.5` fallback. Defining it in
  `tokens.css` is still part of P6.
- P1.7: `scripts/check-docs.mjs` now also reads the shared stylesheets a
  component imports from `src/styles/components/`, so moving CSS out of a
  component doesn't hide its tokens from rule 5.
- Before and after measurements of every size on the Button docs page match,
  except the intended `xl` padding change.

| Task | Change | Files | Acceptance |
| --- | --- | --- | --- |
| P1.1 (B1) | Replace the spinner's Tailwind classes with component CSS: `[data-slot="spinner"] svg { inline-size: 1em; block-size: 1em; }` and a `ui-button-spin` keyframe inside `@media (prefers-reduced-motion: no-preference)`. Remove `Button.astro` from the `@source` list in `docs-examples.css`. | `Button.astro`, `button.css`, `docs-examples.css` | The spinner sizes and spins with Tailwind scanning disabled for the component, and stays still with reduced motion. |
| P1.2 | Add `.ui-button[hidden] { display: none; }`. Without it, `display: inline-flex` overrides `hidden` wherever Preflight isn't loaded, such as Starlight. P4 needs this. | `button.css` | `<Button hidden>` is invisible on docs pages. |
| P1.3 (B3) | Remove the size declarations repeated in the base rule. The `md` size rule is the only source. | `button.css` | No visual change in before and after screenshots of every size. |
| P1.4 (B4) | Use tokens for the `xs` and `xl` paddings and font size. Add `--text-xsmall` to `tokens.css` if needed, or document the literals as intentional. | `button.css`, `tokens.css` | — |
| P1.5 (B5) | Use `opacity: var(--opacity-disabled, 0.5)`. The token is added in P6. | `button.css` | — |
| P1.6 (B2) | Complete the Design Tokens table with every custom property Button reads, and add `--opacity-disabled`. Update the Reduced motion text for P1.1. | `button.mdx` | `check:docs` rule 5 passes for Button. |
| P1.7 | Move the shared CSS into `button.css` (P0.2), keeping the cascade-layer preamble. | `Button.astro` | The style blocks in the Button docs page are unchanged. |

---

## P2 — Accessibility and functional bugs (PR-3)

**Status: done.** Deviations from the plan below:

- Interaction tests live in `tests/interactions/*.mjs` and run from
  `tests/smoke.mjs` after the page sweep (22 tests). They use the docs previews
  as fixtures, so new previews were added where a case had none.
- P2.2: bleed uses `50cqi`; with no inline-size container it still falls back
  to the viewport, which the docs describe. The test rebuilds a centered page
  with the component CSS, because Starlight's layout is not centered.
  `overflow-y: scroll` cannot be used to force the scrollbar: Chromium then
  leaves it out of `vw`.
- P2.3: the title's ID is `<id>-title` rather than a `uid()`, since `id` is
  now required. The JS backdrop fallback runs only where `closedby` is not
  supported. Breaking changes are listed in the new `CHANGELOG.md`.
- P2.4: the motion-safe script starts each video once, so a paused video stays
  paused after `astro:page-load`.
- P2.5: success and error content is cloned from `<template>` elements into
  the live regions, so it is announced when it appears.
- P2.6: Accordion reads the native `open` attribute instead of a
  `data-default-open` marker, so standalone items carry only
  `data-accordion-item`. It only rewrites top-level items, so nested
  accordions keep their own groups. The attribute parser is
  `src/utils/html-attributes.ts`.
- Not done here: Tabs' "Pause autoplay" text and Nav's `data-nav-open="true"`
  values remain; they belong to the string (X8) and presence-attribute work in
  later phases.

### P2.1 Choice toggle is not exposed as a switch
- Render `role="switch"` on the input when `variant === "toggle"`.
- Change the types so `toggle` is allowed only with `type: "checkbox"`. Make
  `label` required (no `"Option"` default).
- Smoke test: axe reports a switch role, and Space toggles `aria-checked`.

### P2.2 Slider (Carousel after P7): focusable track has no name
- Give the track `role="group"` and `aria-label={label ?? "Slides"}` (the
  default can be overridden).
- Add `aria-roledescription="carousel"` only if user testing supports it.
  Leave it out by default.
- Fix the `bleed` overflow: use `margin-inline: calc(50% - 50cqi)` inside a
  container-query parent, or `calc(50% - 50dvw)` with `overflow-x: clip` on
  the documented parent. Document the remaining limitation.
- Smoke test: axe passes, and the page has no horizontal scroll with a classic
  scrollbar (Chromium flag `--force-classic-scrollbars` or an emulated width).

### P2.3 Modal naming and dismissal
- Add a `title` prop and `title` slot. When either is present, render
  `<h2 data-slot="title" id={uid}>` (heading level set by `titleTag`) and set
  `aria-labelledby`. Without a title, keep `label` as `aria-label`. The
  "Dialog" fallback stays only when neither is given, with a development
  warning.
- Add a `close` slot and a `closeLabel` prop (default `"Close"`), used for both
  the button and the fallback link. Add a `footer` slot.
- Add a `dismissible` prop (default `true`) that renders `closedby="any"`, with
  a JS fallback that closes the dialog when a click lands on the dialog element
  itself.
- Make `id: string` required in `Props` and remove the runtime "no ID"
  branch.
- Give the fallback close link a focus-visible style.
- Split `variant` into `placement` (`"center" | "side" | "full"`) and `size`
  (`"sm" | "md" | "lg"`, applied to `center` only). This breaking change is
  listed in the changelog.
- Document the document-level click listener in Behavioral limitations.
- Smoke tests: open via a button, a fragment and a query string; Escape and the
  backdrop close it; focus returns to the trigger; the accessible name comes
  from the title.

### P2.4 Video motion and pause
- Allow `autoplay` to be `boolean | "motion-safe"`. With `"motion-safe"`,
  render without the `autoplay` attribute, and have an 8-line inline module
  call `play()` only when `prefers-reduced-motion: no-preference`. This is the
  only new client JavaScript in the plan.
- In development, warn when `autoplay && loop && !controls`, citing WCAG 2.2.2.
- Optimize `thumbnail` when it is `ImageMetadata`, with `getImage()` at 1280px.
- Use `slotContent()` instead of `Astro.slots.has()`.

### P2.5 Form: add an opt-out and events
- Add an `enhance` prop (default `true`). With `false`, the script skips the
  form and the browser submits natively.
- If `response.redirected`, navigate to `response.url` instead of showing the
  success message. Add a `redirect` prop: `"follow" | "ignore"`, default
  `"follow"`.
- Dispatch cancelable `ui-form:success` and `ui-form:error` `CustomEvent`s
  with `detail: { response }` before the default UI runs. If the consumer calls
  `preventDefault()`, the component's message UI is skipped.
- Replace the string-only messages with `success` and `error` slots. Keep the
  `successMessage` and `errorMessage` props as plain-text fallbacks.
- Add a reset path: any element with `[data-form-reset]` inside the success
  region restores the fields, calls `form.reset()` and sets the state back to
  `idle`.
- Remove the redundant destructuring of `name` and `action`.
- Smoke tests run against a mock endpoint, served from `src/pages/api/` in
  development or with Playwright `route()` (preferred). They cover 200, 303
  redirect, 422, network error, `enhance={false}`, and an event cancelled with
  `preventDefault()`.

### P2.6 Accordion: replace the fragile rewrite and stop the leak
- AccordionItem emits a documented, stable hook `data-accordion-item` (always)
  and `data-default-open` (when `open`). It stops emitting
  `data-accordion-pending`.
- Accordion matches only the opening tag (`/<details\b[^>]*\bdata-accordion-item\b[^>]*>/g`)
  and parses that tag's attributes with a small attribute tokenizer. Attribute
  order no longer matters. It then:
  - sets or removes `open` according to `single` and `openFirst`;
  - sets `name` **only** when `single` is true, so a consumer's `name` on
    independent items is kept;
  - removes `data-default-open`.
- A standalone AccordionItem keeps only the documented `data-accordion-item`
  hook.
- Add a `heading` slot (rich titles) next to the `heading` prop.
- Document the screen-reader caveat about headings inside `<summary>`.
- Smoke tests: openFirst, an explicit open item, attribute order shuffled, two
  accordions on one page, and `single={false}` keeping a consumer name.

### P2.7 Small accessibility fixes
- **Tabs:** move the label to a `label` prop applied to the tablist. If a
  consumer passes `aria-label`, move it to the tablist and remove it from the
  `<constella-tabs>` element.
- **Range:** remove the `required` prop. A required marker on a range is
  misleading because range inputs always have a value.
- **Nav:** close the panel when a link inside it is activated. Make the
  `logoHref` default `import.meta.env.BASE_URL`.

---

## P3 — Form-field foundation (PR-4)

**Status: done.** Deviations from the plan below:

- Choice's root is a `<div>` too, as AGENTS.md's Form Fields section
  requires, rather than a `<label>` wrapped in `div.ui-choice-field` only
  when a description is present. A `label[data-slot="option"]` inside the
  root wraps the input, so the chip and focus styles moved to it. A root
  whose element changes with its content would have made `class` and the
  data attributes land on different elements.
- `label` is required on all five components, as AGENTS.md says. The
  variant default labels of Input and Select (`"Email"`, `"Select"`, …) and
  the `"Message"` and `"Value"` defaults are gone.
- Radio buttons require `name` in the types, and a missing one warns in
  development.
- `field.css` wraps its selectors in `:where()`, so each component overrides
  them without depending on stylesheet order. Input, Select and Textarea keep
  their own tokens and pass them to `field.css` through private `--_field-*`
  properties. `check:docs` skips `--_` properties.
- The description uses the text color at 75% instead of `--color-muted`,
  which failed contrast on the docs site where Starlight's text color differs
  from `--color-foreground`. Errors read a new `--color-field-error` token
  (fallback `currentColor`); the invalid border adds an inner line so the
  state isn't shown by color alone.
- `check:docs`: `ignore` directives can now name hyphenated hooks such as
  `data-form-ready`. The old pattern never matched them.
- `size` and `htmlSize` stay in P5.1.

### P3.1 Field anatomy and API
The same pattern applies to Input, Select, Textarea and Range. Choice gets the
same props but its own layout.

```astro
<div class="ui-input" data-component="input" data-variant data-size
     data-required? data-invalid? data-disabled? data-label-hidden?>
    <label for={id} data-slot="label">…<span data-slot="required-indicator" aria-hidden="true"> *</span></label>
    <input id={id} data-slot="control" aria-describedby="{descId} {errId} {consumer}" aria-invalid={invalid || undefined} … />
    {description && <span id={descId} data-slot="description">…</span>}
    {error && <span id={errId} data-slot="error">…</span>}
</div>
```

- **Breaking:** the root changes from `<label>` to `<div>`. Inside a wrapping
  label, the description text would become part of the accessible name, so
  the root can't stay a label. `class` still goes to the root.
- New props:
  - `description` (string, or a `description` slot);
  - `error` (string, or an `error` slot). When present, it sets `aria-invalid`
    and `data-invalid`;
  - `invalid` (boolean, for server-side errors without a message);
  - `labelHidden` on **all five** components;
  - `size` (P5);
  - `wrapperAttrs?: HTMLAttributes<"div">` for the root.
- `id` is the consumer's `id` or `uid(Astro.locals, "<component>")`. Merge a consumer's
  `aria-describedby` instead of replacing it.
- `disabled` is mirrored as `data-disabled` on the root, matching Button's hook.
- Choice: the root stays a `<label>` wrapping the input. Description and error
  render in a sibling element inside a `div.ui-choice-field` wrapper only when
  either is present. Choice also requires `name` when `type="radio"`; at
  minimum, warn in development when it falls back to the slug.
- All five import `field.css` and `visually-hidden.css`. The duplicated control
  CSS is deleted.

Acceptance:

- axe passes with and without errors;
- the accessible name equals the label;
- the description is announced through `aria-describedby`;
- forwarded `aria-describedby` values are preserved;
- the HTML IDs are deterministic.

### P3.2 Fieldset
- Add a `legend` slot.
- Replace the inline visually-hidden CSS with the shared one.
- Optional: an `error` and `description` pair for group-level errors, wired to
  the fieldset with `aria-describedby`.

### P3.3 Docs
Rewrite the input, select, textarea, choice, range and fieldset pages to the
template in this pull request. They are the highest-traffic form pages.

---

## P4 — Compose Button (PR-5)

| Task | Change |
| --- | --- |
| P4.1 Nav toggle | `<Button variant="outline" size="sm" data-slot="toggle" aria-controls aria-expanded hidden>`. Delete the `.ui-nav > [data-slot="toggle"]` visual CSS and keep only the display rules. Depends on P1.2. |
| P4.2 Marquee toggle | `<Button variant="outline" size="xs" data-slot="toggle" hidden>`. Add `pauseLabel` and `playLabel` props. Add a `speed` prop (pixels per second, default 48). |
| P4.3 Tabs toggle | Same as Marquee. Add `pauseLabel`, `playLabel` and `interval` (ms, default 6000) props. |
| P4.4 Dropdown trigger | The `summary` gets `class="ui-button"`, `data-variant={triggerVariant}` (default `"outline"`) and `data-size={size}`. Add a `trigger` slot (icon or rich label) next to `label`. Add `variant: "default" \| "unstyled"`, which also unstyles the panel. Add `--radius-dropdown` and `--color-dropdown-border` to the docs. |
| P4.5 TabLink | Root gets `class="ui-button ui-tab-link"`, `data-variant={variant}` (default `"ghost"`) and `data-size`. Keep the `aria-selected` styling in TabLink. `data-component` stays `"tab-link"`. |

Acceptance:

- all toggles show Button's hover, focus and disabled states;
- the toggles' button CSS no longer exists anywhere but `button.css`;
- the JS selectors (`[data-slot="toggle"]`) still work;
- the no-JS behavior is unchanged.

---

## P5 — Conventions (PR-6 and PR-7)

### P5.1 Add `size` (PR-6)
| Component | Sizes | Controls |
| --- | --- | --- |
| Input, Select, Textarea | `sm`, `md`, `lg` | min-block-size, padding, font size (field tokens) |
| Choice | `sm`, `md`, `lg` | control and indicator dimensions, chip padding |
| Range | `sm`, `md`, `lg` | track height (via `accent-color` and native sizing), label size |
| TabLink, Dropdown | `xs`–`xl` (inherited from Button) | from `button.css` |
| Eyebrow | `sm`, `md`, `lg` | font size and pill padding |
| Icon | `xs`, `sm`, `md`, `lg`, `xl` plus a `fullWidth` boolean | replaces `variant` |

Default `md`. Expose `data-size`. Select's native `size` becomes `htmlSize`
(D3).

### P5.2 Add `unstyled` (PR-6)
Add `variant="unstyled"` to Choice, Eyebrow, Card and Dropdown (P4.4).
TabLink inherits it from Button. Input, Select and Textarea already use
`variant` to choose the input type or option preset, so they get an
`unstyled` boolean instead. Follow AGENTS.md:
keep display, alignment, minimal spacing and focus; remove border, background,
radius and decoration. Each component's CSS puts the unstyled rules in the
"Unstyled overrides" position of the ordering.

### P5.3 Use `as` for the root element (PR-7)
- Header (Heading after P7), Eyebrow and Paragraph: `tag` → `as`.
- Card: add `as` (`article | div | section | li`, default `article`).
- Keep `headingTag` on Card and AccordionItem (a nested heading).

### P5.4 Breakpoints and responsive props (PR-7)
- Grid and Slider: rename `xsmall | small | medium | large` to `base | sm | md | lg`
  and move the media queries to 40, 48 and 64rem (D5). Update the custom
  properties (`--grid-base`, `--grid-sm`, and so on).
- Nav: keep 40rem (it is already Tailwind `sm`) and say so in the docs.
- Fieldset: 48rem (`md`) and ContentWrapper: 64rem (`lg`) already match. Add a
  comment and a note in the docs.
- Grid: add a `gap` prop that sets `--grid-gap`. Document that
  `[--grid-gap:…]` works with automatic layouts, and correct the inaccurate
  `gap-*` statement.

### P5.5 Presence attributes (PR-7)
- Nav: replace `data-nav-open="true|false"` with presence-only `data-open`.
  Update the CSS to `.ui-nav:not([data-open]) > [data-slot="panel"]`, scoped
  under `[data-enhanced]` so the panel stays visible without JS.
- Paragraph and RichText: render `data-max-width=""` instead of `"true"`.

### P5.6 Card composition (PR-7)
- Render the image with `Img` (`variant="full-width"`), so imported assets are
  optimized and lazy-loaded.
- Add `buttonVariant` (default `"solid"`). The docs recommend the `footer` slot
  for anything more.
- In development, warn when `image` is passed with `variant="default"`.

### P5.7 ContentWrapper (PR-7)
- Define local fallbacks: `--layout-edge-distance: 0px` and
  `--content-sticky-offset: var(--space-3, 1rem)` on the root, so `breakout` and
  `sticky` degrade predictably outside a Section. Document the Section
  dependency.
- Choose one pattern for inner-element attributes: rename `column1Class` and
  `column2Class` to `column1Attrs` and `column2Attrs` (class merged), matching
  Section's `containerAttrs`. Keep Section's `containerClass` as shorthand, or
  remove it (D1 allows either; recommend removing it).

---

## P6 — Tokens and fallbacks (PR-8)

| Task | Change |
| --- | --- |
| P6.1 | Fix the duplicated radius fallback in Dropdown, Marquee, Nav, SkipLink, TabLink and Tabs. (Most of these disappear in P4; fix what remains.) |
| P6.2 | Make every fallback match its token's value: `--space-1` → `0.375rem` (the token's minimum), `--font-weight-primary-medium` → `500`, `--max-width-main` → `90rem`, dark fallback → `oklch(0.2333824 0.0035834 345.54088)`. Add a check to `check-docs.mjs` (or `scripts/check-tokens.mjs`) that parses `tokens.css` and flags fallbacks that differ from the declared static value. |
| P6.3 | Add tokens: `--opacity-disabled: 0.5`, `--radius-control` (shared by fields), `--radius-dropdown`, `--radius-modal` (already read), and `--radius-tab-link` aliased to `--radius-button`. Document them on the design-tokens page. |
| P6.4 | Stop reading palette tokens in components. Section's light, dark and brand themes and ContentWrapper's `card` use `var(--color-background)` and `var(--color-foreground)`, which `tokens.css` already remaps on `[data-theme]`. ContentWrapper's card renders `data-theme={theme}` (new prop, default `"dark"`). Card's cover uses `--color-card-cover-background` → `--color-background` within a `data-theme="dark"` scope. |
| P6.5 | Remove the `[data-component="content-wrapper"][data-variant="card"]` selectors from `tokens.css`, which P6.4 makes unnecessary. |
| P6.6 | Section's brand theme sets `color-scheme: light`. BaseLayout's `html[data-theme]` uses the same semantic-token approach. |
| P6.7 | Section's `gap` default `"8"` → `"4"` (D9). |

Acceptance:

- screenshots of the docs previews before and after show only the intended
  changes (P6.7, and the dark fallback when tokens are absent);
- the token check passes;
- `tokens.css` contains no component selectors.

---

## P7 — Renames and relocations (PR-9, breaking)

| Task | Change | Also update |
| --- | --- | --- |
| P7.1 | `Header.astro` → `Heading.astro`, class `ui-heading`, `data-component="heading"`. Rename the `.ui-header[data-variant]` selectors in `typography.css`. | Card, AccordionItem, README, all docs, `docs-examples.css` `@source` lines, the docs slug `/docs/components/heading` (add a redirect from `header` in `astro.config.mjs` `redirects`) |
| P7.2 | `Slider.astro` → `Carousel.astro` (`ui-carousel`, `data-component="carousel"`) | docs slug and redirect |
| P7.3 | SkipLink `target` → `targetId` | BaseLayout, docs |
| P7.4 | Footer: remove `render` and the `SITE_NAME` and logo imports. Add `brand`, default (links) and `legal` slots, with wrappers rendered only when populated. BaseLayout passes the site brand into the `brand` slot. | footer docs: remove "edit the source" |
| P7.5 | Move BaseHead to `src/components/site/BaseHead.astro`. Move its docs to `src/content/docs/site/base-head.mdx` (slug `docs/site/base-head`), and BaseLayout's docs to `docs/site/base-layout`. Add redirects. | BaseLayout import, README repository table |
| P7.6 | Dropdown keeps its name (D6). The docs title says "Dropdown (disclosure)", with an explicit "not a menu or popover" limitation. | — |
| P7.7 | Icon: `variant` → `size` plus `fullWidth` (if it wasn't done in P5.1) | Footer, BaseLayout, docs |

Acceptance: `grep -r` finds no old names (`ui-header`, `Slider.astro`,
`data-component="slider"`, `render=`) outside the changelog, every redirect
resolves, and the build passes.

---

## P8 — Documentation (PR-10 to PR-15)

### P8.1 Required content for each page
Each page follows the P0.5 template. These are the minimum per page; omitted
sections need an omit comment that the linter recognizes.

| Required | Notes |
| --- | --- |
| Preview | Every page, including Form (with a mocked endpoint, or a `data-demo` mode that resolves locally) and TabLink (inside Tabs). |
| Import | Its own section, matching Button. |
| A section and example per variant | Plus a variant reference table. |
| Sizes | With a values table, for every component that gains `size` in P5. |
| States | Disabled, loading, invalid, open and selected, wherever they apply. |
| Slots table | Every component with a named slot, and components whose default slot has rules (Tabs, Grid, Slider). |
| Props table | Generated by hand, verified by the linter. Use "—" for no default. |
| Native HTML attributes | Which element receives them, plus a list of examples. |
| Design tokens table | Every custom property read, with its fallback. |
| Styling hooks | Root-attribute table and internal-slot table. |
| Customization | At minimum: a Tailwind instance override, a global CSS override, a `data-variant` override and a slot override. Unstyled usage where it exists. |
| Accessibility | Semantics, keyboard, focus, naming, states, motion and contrast subsections, as applicable. |
| Behavioral limitations | For example Dropdown (not a menu), Form (CORS, redirects), Modal (global click listener), Accordion (heading in summary), Select year (frozen at build), Img (optimization rules). |
| Examples | At least two real-world compositions. |
| Troubleshooting | Common failures: layer order, utilities not applying, JS not initializing after client-side navigation, IDs. |
| Implementation table | Client JS yes or no; for scripts, the events listened to and whether it supports Astro's client router. |

### P8.2 Batches and order
Code-changing pull requests rewrite their own pages (P2 to P7). The remaining
pages are done in these batches:

| PR | Pages | Why this order |
| --- | --- | --- |
| PR-10 | form, modal, tabs, tab-link, nav, nav-link, marquee | Ship client JS; users most need the Implementation and limitations sections |
| PR-11 | card, grid, carousel (slider), content-wrapper, section, button-wrapper | Layout primitives used on every page |
| PR-12 | accordion, accordion-item, dropdown, choice (if not done in P3) | Disclosure and toggle patterns |
| PR-13 | heading, paragraph, eyebrow, rich-text | Typography |
| PR-14 | img, video, icon, overlay, formatted-date, skip-link, footer | Media and utilities |
| PR-15 | site/base-head, site/base-layout, design-tokens, button (final pass) | Site docs and the token reference. Switch `check:docs` to failing mode. |

### P8.3 Specific corrections to include
- Grid: replace the inaccurate `gap-*` claim (P5.4).
- Footer: remove "Edit `Footer.astro`"; document the slots (P7.4).
- Card: correct the `--color-card-border` resolution order.
- Section: give the `--section-max-width` fallback as 90rem, and add an
  accessibility section on landmarks and `aria-labelledby`.
- Accordion: document the `data-accordion-item` hook, `name` handling and the
  summary-heading caveat.
- Slider and Carousel, Select, Paragraph, Grid, ButtonWrapper, FormattedDate,
  SkipLink and Overlay: add the missing Accessibility sections.
- Every page: change "Omitted" to "—" in props tables.
- Add Starlight sidebar groups to `astro.config.mjs` (Actions, Forms, Layout,
  Typography, Media, Navigation, Overlays, Site). This sets the ordering
  convention AGENTS.md requires before sidebar order is assigned. Record it in
  AGENTS.md.

### P8.4 Docs quality bar for review
- `check:docs` passes (failing mode from PR-15).
- Every code example on the page was rendered at least once, either in the
  preview or a scratch page during review.
- Each page shows both a default and a Tailwind-customized instance, as
  AGENTS.md "Testing and Verification" requires.
- The page is reviewed side by side with `button.mdx` for structure, and with
  the component source for accuracy.

---

## P9 — Final sweep (PR-16)
- README: new names, field API, `pnpm verify`.
- AGENTS.md: project-structure tree (`src/styles/components/`,
  `src/components/site/`, `scripts/`, `tests/`).
- `CHANGELOG.md`: list every breaking change with before and after snippets.
- Run `pnpm verify` and fix whatever remains.
- Re-audit with `AUDIT.md` as a checklist. Mark each item resolved, or record
  why it was deliberately left as is. Then delete or archive `AUDIT.md` and
  this plan.

---

## 10. Traceability: audit finding → task

| Audit finding | Task(s) |
| --- | --- |
| B1 spinner depends on Tailwind | P1.1 |
| B2 incomplete token table | P1.6 |
| B3 duplicate md rules | P1.3 |
| B4 literal sizes | P1.4 |
| B5 disabled opacity | P1.5, P6.3 |
| X1 docs gap | P0.4, P0.5, P3.3, P8 |
| X2 size and unstyled missing; variant used for size; native `size` clash | P5.1, P5.2, P7.7, P2.3 (Modal), D3 |
| X3 duplicated button CSS | P0.2, P4 |
| X4 field hints and errors, labelHidden, wrapper attributes, duplicated CSS, radio names | P3.1 |
| X5 token fallbacks, palette use, `tokens.css` coupling, opacity, radii | P6 |
| X6 breakpoints | P5.4, D5 |
| X7 `tag` / `as` / `headingTag` | P5.3, D2 |
| X8 hard-coded strings | P2.3, P4.2, P4.3, P2.2, P0.1 rule. Select month and state localization: add a `locale` prop for `month` and document `state` as US-only (P8). |
| X9 presence attributes | P5.5 |
| X10 random IDs | P0.3 |
| Accordion leak, regex, `name` drop | P2.6 |
| Accordion heading in summary | P2.6 (docs), P8.3 |
| AccordionItem heading as a string | P2.6 |
| ButtonWrapper group guidance | P8 (PR-11) |
| Card raw `<img>`, `as`, button variant, ignored image | P5.6, P5.3 |
| Choice switch role, "Option" default, radio names | P2.1, P3.1 |
| ContentWrapper Section dependency, palette, class props | P5.7, P6.4 |
| Dropdown semantics, trigger, slots | P4.4, P7.6 |
| Eyebrow `unstyled` and `as` | P5.2, P5.3 |
| Fieldset legend slot | P3.2 |
| Footer is site-specific; `render` prop | P7.4 |
| Form interception, terminal success, redundant destructuring | P2.5 |
| FormattedDate hook-only docs | P8 (PR-14) |
| Grid gap claim, breakpoints | P5.4 |
| Header name collision | P7.1 |
| Icon variant used as size; fill note | P5.1, P7.7, P8 (PR-14) |
| Img `xs` | P5.1 (optional), P8 |
| Marquee speed, strings, toggle | P4.2 |
| Modal `id` type, title, close, light dismiss, global listener | P2.3 |
| Nav toggle, breakpoint, `data-nav-open`, `logoHref`, close on link | P4.1, P5.4, P5.5, P2.7 |
| NavLink automatic `aria-current`; `<li>` | Add `current?: boolean \| "auto"` that compares `Astro.url.pathname` (PR-7), and document the `<li>` requirement (P8) |
| Overlay gradient direction | Add `direction?: "to-bottom" \| "to-top" \| "to-end" \| "to-start"` (PR-7) |
| Paragraph and RichText `data-max-width` | P5.5 |
| Range `required` | P2.7 |
| Section dual theming, brand color-scheme, gap default, fallback | P6.4, P6.6, P6.7, P6.2 |
| Select `size` clash, presets | D3, X8 row |
| SkipLink `target` | P7.3 |
| Slider name, track role, bleed overflow | P7.2, P2.2 |
| Tabs aria-label, interval, strings | P2.7, P4.3 |
| Textarea `labelHidden`, style object | P3.1 (use `mergeStyle`) |
| Video motion, pause, thumbnail, slot check | P2.4 |
| BaseHead location and hooks | P7.5 |
| base-layout docs location | P7.5 |

---

## 11. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Restructuring the field root (`label` → `div`) breaks consumer CSS that targets `label.ui-input` | The class and `data-*` hooks are unchanged. List it in the changelog. Selectors that used the element name are the only breakage. |
| A shared `button.css` loads on pages that use only Dropdown or TabLink | That is acceptable: it's the cost of composition, and the file is small. Check that it's emitted once per page. |
| `Astro.locals` might not persist between components during static rendering | Check it first in P0.3, with the integration-reset fallback ready. |
| The Accordion rewrite remains string-based | The tag-scoped tokenizer and smoke tests that shuffle attribute order cover it. As a long-term option, add an `items` prop for data-driven accordions. |
| Docs volume (34 pages × 18 sections) | The template, the linter and batching keep it manageable. Omit comments prevent filler sections. |
| Visual regressions from token and fallback changes | Use Playwright screenshots of each `.not-content` preview before and after P6, reviewed by hand. They are not committed as golden files, to avoid churn. |
