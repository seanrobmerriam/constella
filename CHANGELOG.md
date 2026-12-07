# Changelog

Changes that affect how components are used. Breaking changes are marked **Breaking** and say how to update.

## Unreleased

### Form fields: Input, Select, Textarea, Range and Choice

- New `description` and `error` props and slots. They render below the control and are linked with `aria-describedby`, after any IDs you pass. An error sets `aria-invalid="true"` on the control and `data-invalid` on the root.
- New `invalid` prop marks a field invalid without a message.
- New `wrapperAttrs` prop passes attributes to the root.
- `labelHidden` is available on all five components. Textarea, Range and Choice didn't have it.
- The root mirrors `disabled` as `data-disabled`.
- The control always has an `id`: yours, or a generated one such as `ui-input-1`.
- Shared styles moved to `src/styles/components/field.css`, and every root also has the class `ui-field`. Disabled controls use `--opacity-disabled` (fallback `0.5`, was `0.55`). The new `--color-field-error` token colors error messages and invalid borders.
- **Breaking:** the root is a `<div>` instead of a `<label>`, and the label is a `<label for>` inside it. Selectors such as `label.ui-input` or `.ui-input > span[data-slot="label"]` no longer match; use `.ui-input [data-slot="label"]`.
- **Breaking:** `label` is required. The default labels are gone: Input's per-variant labels (`"Email"`, `"Text"`, …), Select's (`"Select"`, `"Month"`, …), Textarea's `"Message"` and Range's `"Value"`. Add `label` to each field. A field without `name` is still submitted under a slug of its label.
- **Breaking (Choice):** a `<label data-slot="option">` inside the root now wraps the input and its text. The chip border and the focus outline are drawn on it instead of the root, so target `[data-slot="option"]` (in Tailwind, `[&>label]:…`) to restyle the chip. Radio buttons require `name`; in development, a radio button without one logs a warning.

### Fieldset

- New `legend` slot for legends with markup.
- New `description` and `error` props and slots for the whole group, linked to the fieldset with `aria-describedby`. An error adds `data-invalid`.

### Accordion and AccordionItem

- AccordionItem renders a stable `data-accordion-item` attribute. Accordion groups any `<details data-accordion-item>` at the top level of its content, whatever the attribute order, so items can also be written by hand. Items of a nested accordion keep their own grouping.
- With `single={false}`, an item's own `name` is kept. Before, Accordion removed it.
- New `heading` slot on AccordionItem for headings with markup.
- **Breaking:** the internal `data-accordion-pending` attribute is gone. Nothing should have depended on it.

### Choice

- `variant="toggle"` renders `role="switch"`, so it is announced as an on/off switch.
- **Breaking:** `label` is required; the `"Option"` default is gone. `variant="toggle"` is allowed only with `type="checkbox"`.

### Form

- New `enhance` prop. `enhance={false}` leaves submission to the browser.
- When the endpoint redirects, Form navigates to the final URL. Set `redirect="ignore"` to show the success content instead.
- Form dispatches cancelable `ui-form:success` and `ui-form:error` events before showing its own UI.
- New `success` and `error` slots. `successMessage` and `errorMessage` remain as plain-text fallbacks.
- An element with `data-form-reset` in the success content restores the form for another submission.
- **Breaking:** the success and error regions are `<div>` elements instead of `<p>`, so they can hold block content. The `data-success-message` and `data-error-message` attributes are gone; the messages live in `<template data-form-template>` elements. `data-form-ready` is now present without a value instead of `"true"`.

### Modal

- New `title` prop and `title` slot. The title becomes a heading and names the dialog through `aria-labelledby`. `titleTag` sets the heading level.
- New `closeLabel` prop and `close` slot for the close button, and a `footer` slot.
- New `dismissible` prop, on by default: a click on the backdrop closes the dialog.
- The no-JavaScript close link has a visible focus indicator.
- **Breaking:** `variant` is replaced by `placement` and `size`.

  | Before | After |
  | --- | --- |
  | `variant="small"` (default) | `placement="center"` (default), `size="md"` (default) |
  | `variant="side-panel"` | `placement="side"` |
  | `variant="full-screen"` | `placement="full"` |

  The `data-variant` hook is replaced by `data-placement` and `data-size`.
- **Breaking:** `id` is required by the types. A Modal without an `id` used to render nothing.
- **Breaking:** the close form sits inside a new `[data-slot="header"]` element, so `.ui-modal > [data-slot="close"]` no longer matches. Use `.ui-modal [data-slot="close"]`. The native `title` attribute is no longer available on the dialog.

### Nav

- Following a link inside the open narrow-screen panel closes the panel.
- `logoHref` defaults to `import.meta.env.BASE_URL`, so sites with a `base` path link the logo to their own root.

### Range

- **Breaking:** the `required` prop and its marker are removed. A range input always has a value.

### Slider

- The scrollable track has `role="group"` and takes its name from `label`, which defaults to `"Slides"`. The root `<section>` is no longer named by `label`.
- `bleed` and `crop-start` extend to the edges of the nearest `container-type: inline-size` ancestor instead of the viewport, which avoids sideways scrolling with classic scrollbars when the page sets a container.

### Tabs

- New `label` prop names the tab list. An `aria-label` passed to Tabs moves to the tab list.

### Video

- `autoplay="motion-safe"` starts playback only when the visitor has not asked for reduced motion.
- An imported `thumbnail` image is optimized to at most 1280px wide.
- In development, a video that autoplays and loops without controls logs a warning (WCAG 2.2.2).

### Button

- Styles moved to `src/styles/components/button.css`. The loading spinner no longer depends on Tailwind utilities.
- `hidden` hides a button even where Tailwind Preflight is not loaded.
- The `xl` inline padding uses `--space-4`.
- Disabled opacity reads `--opacity-disabled`.
