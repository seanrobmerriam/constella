# AGENTS.md

## Project Overview

This project is a lightweight, customizable component library built
with Astro, TypeScript, and Tailwind CSS v4.

The library provides reusable, accessible, and minimally styled
components that consumers can customize without modifying component
source code.

Components should provide sensible defaults for layout, spacing,
structure, and behavior without imposing a particular visual identity.

## Core Principles

- Prefer composition over duplication.
- Prefer props and variants over separate component implementations.
- Prefer native HTML elements over custom abstractions.
- Prefer CSS over JavaScript whenever possible.
- Prefer semantic design tokens over hardcoded visual values.
- Provide minimal but functional default styling.
- Preserve the ability to override styles using Tailwind utilities.
- Avoid unnecessary dependencies.
- Do not introduce client-side JavaScript unless required.
- Treat accessibility as a core component requirement.
- Document every component.

## Project Structure

```text
src/
├── components/
│   └── ui/
│       └── Button.astro
├── content/
│   └── docs/
│       └── components/
│           └── button.mdx
├── layouts/
│   └── BaseLayout.astro
├── pages/
│   └── index.astro
├── styles/
│   ├── global.css
│   ├── tokens.css
│   ├── typography.css
│   ├── docs-tokens.css
│   └── docs-examples.css
├── utils/
├── consts.ts
└── types.ts
```

Each component must have a corresponding MDX documentation file. Use
`slug: docs/components/<name>` to publish it under
`/docs/components/<name>`.

`AGENTS.md` is the source for repository guidance. `CLAUDE.md`
is a relative symlink to this file. Edit the source file when guidance changes.

## Component Architecture

### Component Files

Components must be implemented as `.astro` files.

Prefer self-contained components containing:

1. TypeScript imports.
2. Type and prop definitions.
3. Prop destructuring and default values.
4. Derived values and component logic.
5. Semantic HTML markup.
6. Component-specific CSS.
7. Client-side scripts only when necessary.

Do not introduce React, Vue, Svelte, or other frontend frameworks
for functionality that can be implemented natively in Astro.

### Naming Conventions

| Item | Convention | Example |
| --- | --- | --- |
| Component file | PascalCase | `Button.astro` |
| Component name | PascalCase | `Button` |
| Props | camelCase | `fullWidth` |
| CSS classes | kebab-case | `ui-button` |
| Data attributes | kebab-case | `data-full-width` |
| Slots | kebab-case | `leading` |
| CSS variables | kebab-case | `--radius-button` |
| Documentation | kebab-case | `button.mdx` |

### Component Namespacing

All component root classes must use the `ui-` prefix.

Examples:

- `ui-button`
- `ui-card`
- `ui-input`
- `ui-select`
- `ui-dialog`
- `ui-navbar`

Internal selectors should be scoped through the component's root
class or another explicitly namespaced class.

Avoid global selectors that could unintentionally affect unrelated
elements.

## Props

### TypeScript

All component props must be explicitly typed.

Use Astro's native HTML attribute types whenever applicable.

```astro
---
import type { HTMLAttributes } from "astro/types";

interface Props extends HTMLAttributes<"button"> {
    variant?: "solid" | "outline" | "ghost";
    size?: "sm" | "md" | "lg";
}

const {
    variant = "solid",
    size = "md",
    class: className,
    ...attributes
} = Astro.props;
---
```

Use discriminated unions when a component supports multiple
underlying HTML elements with different attribute requirements.

Avoid `any` and unnecessary type assertions.

### Native HTML Attributes

Components should preserve applicable native HTML attributes.

Examples include:

- `id`
- `name`
- `value`
- `type`
- `disabled`
- `required`
- `href`
- `target`
- `tabindex`
- `aria-*`
- `data-*`

Forward attributes to the appropriate underlying HTML element.

Component-managed attributes should take precedence over conflicting
forwarded attributes when necessary for correct behavior.

### Default Values

Every optional prop that influences rendering should have a sensible
default when appropriate.

Defaults should produce a usable component without requiring
additional configuration.

### Class Forwarding

All components must accept a `class` prop.

Use Astro's `class:list` directive to combine the component's
namespaced class with consumer-provided classes.

```astro
<div
    {...attributes}
    class:list={["ui-component", className]}
>
    <slot />
</div>
```

Never discard consumer-provided classes.

## Variants

Variants represent alternate visual presentations or layouts of the
same underlying component.

Do not create separate components when a variant can accomplish
the same result.

Avoid:

```astro
<PrimaryButton />
<OutlineButton />
<GhostButton />
<LargeButton />
```

Prefer:

```astro
<Button variant="solid" />
<Button variant="outline" />
<Button variant="ghost" />
<Button size="lg" />
```

### Variant Types

Define supported variants as TypeScript string unions.

```typescript
type Variant =
    | "solid"
    | "outline"
    | "ghost"
    | "link"
    | "unstyled";
```

Only include variants that are meaningful for the component.

Do not force every component to support the same variants.

### Size Variants

Use the following size naming convention where applicable:

```typescript
type Size = "xs" | "sm" | "md" | "lg" | "xl";
```

The default size should generally be `md`.

Components do not need to implement every size.

Sizes should primarily control:

- Padding.
- Minimum dimensions.
- Font size.
- Internal spacing.
- Icon dimensions, where appropriate.

Avoid using fixed pixel dimensions for general component sizing.

### Independent Configuration

Visual variants, sizes, states, and layout options should remain
independent whenever possible.

```astro
<Button
    variant="outline"
    size="lg"
    fullWidth
    disabled
>
    Continue
</Button>
```

Avoid combined variants such as `large-outline-disabled`.

## Data Attributes

Use data attributes as stable styling hooks.

### Component Identity

Every component must expose its identity on its root element.

```html
data-component="button"
```

### Variants and Sizes

Expose applicable variants and sizes.

```html
data-variant="outline"
data-size="md"
```

### State Attributes

Represent boolean states with presence-based attributes.

```astro
data-disabled={disabled || undefined}
data-loading={loading || undefined}
data-full-width={fullWidth || undefined}
```

Style these attributes using presence selectors.

```css
.ui-button[data-disabled] {
    opacity: 0.5;
}
```

Do not render `data-disabled="false"` when using presence selectors,
because the selector would still match.

Data attributes are styling hooks and do not replace native HTML
semantics or accessibility attributes.

## Slots and Composition

Use Astro slots to allow consumers to supply arbitrary content.

Prefer slots over props containing HTML strings.

### Default Slots

Use the default slot for the component's primary content.

```astro
<div class="ui-card">
    <slot />
</div>
```

### Named Slots

Use named slots for distinct structural regions.

Examples:

- `leading`
- `trailing`
- `header`
- `footer`
- `title`
- `description`
- `actions`

Render optional wrappers only when their slot is populated.

```astro
{
    Astro.slots.has("leading") && (
        <span data-slot="leading">
            <slot name="leading" />
        </span>
    )
}
```

### Internal Styling Hooks

Expose important internal elements through `data-slot`.

```html
<span data-slot="leading"></span>
<span data-slot="trailing"></span>
```

Consumers should be able to customize internal elements without
modifying the component source.

## Styling Architecture

### Tailwind CSS

The project uses Tailwind CSS v4 through the official Vite plugin.

Do not use the legacy `@astrojs/tailwind` integration or introduce
a JavaScript-based Tailwind configuration unnecessarily.

The global stylesheet must be imported by the root Astro layout.

```astro
---
import "../styles/global.css";
---
```

### Cascade Layers

The project uses the following cascade layer order:

```css
@layer theme, base, components, utilities;
```

For normal author declarations, the layers have the following
priority, from lowest to highest:

1. `theme`
2. `base`
3. `components`
4. `utilities`
5. Unlayered author CSS

This order allows Tailwind utilities to override component defaults.

### Explicit Layer Ordering

Every component stylesheet must explicitly establish the cascade
layer order before declaring component styles.

```astro
<style is:global>
    @layer theme, base, components, utilities;

    @layer components {
        .ui-component {
            /* Component styles */
        }
    }
</style>
```

This requirement is mandatory.

Astro may load component stylesheets before the global Tailwind
stylesheet. CSS cascade layers are ordered according to their first
declaration, so failing to declare the layer order can cause Tailwind
Preflight to override component styles.

This behavior has been reproduced and the explicit layer ordering
has been verified in this project.

Do not remove cascade layers as a permanent workaround.

### Global Component Styles

Use `<style is:global>` for component styles.

All global component styles must be namespaced through the component's
root class.

```astro
<style is:global>
    @layer theme, base, components, utilities;

    @layer components {
        .ui-card {
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }

        .ui-card [data-slot="header"] {
            padding: 1rem;
        }
    }
</style>
```

Avoid unscoped selectors such as:

```css
button {
    padding: 1rem;
}

header {
    display: flex;
}
```

### Native CSS

Use native CSS for component default styles.

Tailwind should primarily provide:

- Design tokens.
- CSS reset and base styles.
- Consumer-level utility classes.
- Utility-based customization.
- Responsive and state-based overrides.

Prefer native CSS properties over large collections of `@apply`
directives inside component stylesheets.

Avoid coupling components to a particular global stylesheet path
through `@reference` unless necessary.

### Relative Units

Use relative units wherever appropriate.

Prefer:

- `rem` for spacing and typography.
- `em` for dimensions relative to the current element.
- `%` for proportional dimensions.
- `ch` for text measure.
- `fr` for grid sizing.
- `dvh` and `dvw` for dynamic viewport dimensions.
- Unitless values for line height.
- CSS logical properties for direction-aware spacing.

Pixel units are acceptable for thin borders, outlines, and other
details where a fixed physical CSS pixel width is intentional.

Avoid fixed pixel dimensions for general component layout.

### Default Styling

Unopinionated does not mean unstyled.

Every component should have enough default styling to be usable
without additional CSS.

Default styles may include:

- Display and positioning.
- Alignment.
- Padding and margin where appropriate.
- Internal spacing.
- Minimum dimensions.
- Border width and basic border treatments.
- Focus indicators.
- Disabled-state styling.
- Necessary interaction feedback.

Text must not touch component boundaries by default.

Avoid imposing:

- Strong brand colors.
- Decorative shadows.
- Large border radii.
- Gradients.
- Decorative animations.
- Specific font families.
- Unnecessary ornamentation.

### Design Tokens

Use semantic CSS custom properties for shared visual values.

Define shared Tailwind-compatible design tokens using `@theme static` in
`src/styles/tokens.css`. The app imports them through `global.css`.
Starlight imports them through `docs-tokens.css`, which leaves out Tailwind
Preflight. Use `typography.css` for the shared text styles.

```css
@layer theme, base, components, utilities;

@layer theme {
    @theme static {
        --color-brand-500: oklch(0.8618 0.1653 105.88);
        --radius-small: 0.5rem;
        --radius-button: var(--radius-small);
    }
}
```

Components should consume tokens with reasonable fallback values.

```css
.ui-button {
    background-color: var(--color-primary, oklch(0.2686183 0 0));
    color: var(--color-primary-foreground, oklch(1 0 0));
    border-radius: var(--radius-button, 0.25rem);
}
```

Do not introduce component-specific tokens unnecessarily.

Prefer shared semantic tokens when multiple components need the
same design value.

Introduce component-specific tokens when independent customization
is useful.

Use neutral fallback colors rather than imposing a brand identity.

## Component CSS Organization

Organize component styles in the following order when applicable:

1. Base styles.
2. Focus styles.
3. Visual variants.
4. Size variants.
5. State styles.
6. Layout options.
7. Internal slots.
8. Unstyled overrides.
9. Responsive styles.
10. Reduced-motion preferences.

Example:

```css
@layer components {
    /* Base */

    .ui-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0.375rem 0.75rem;
    }

    /* Focus */

    .ui-button:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 2px;
    }

    /* Variants */

    .ui-button[data-variant="outline"] {
        border-color: currentColor;
        background: transparent;
    }

    /* Sizes */

    .ui-button[data-size="lg"] {
        padding: 0.5rem 1rem;
    }

    /* States */

    .ui-button[data-disabled] {
        opacity: 0.5;
        cursor: not-allowed;
    }
}
```

Avoid excessive selector specificity and unnecessary `!important`
declarations.

## Unstyled Variants

Components that offer multiple visual variants should generally
provide an `unstyled` variant when appropriate.

```astro
<Button variant="unstyled">
    Custom button
</Button>
```

The unstyled variant should remove most visual presentation while
preserving necessary structure, behavior, and accessibility.

It may retain:

- Display and alignment.
- Minimal spacing.
- Focus indicators.
- Required interaction behavior.

It should remove unnecessary:

- Background colors.
- Borders.
- Border radii.
- Decorative effects.
- Variant-specific visual treatments.

The unstyled variant does not mean that all CSS must be removed.

## Customization

Components must support three primary customization methods.

### Design Tokens

Consumers can modify global semantic tokens.

```css
@theme {
    --color-primary: oklch(0.55 0.2 250);
    --color-primary-foreground: oklch(1 0 0);
    --radius-button: 0.5rem;
}
```

### Tailwind Utilities

Consumers can override individual component instances.

```astro
<Button class="rounded-full bg-blue-600 px-8 text-white">
    Custom button
</Button>
```

Component defaults belong in `@layer components` so that Tailwind
utilities can override them.

### CSS Selectors

Consumers can target component classes and data attributes.

```css
[data-component="button"] {
    font-weight: 500;
}

[data-component="button"][data-variant="outline"] {
    border-width: 2px;
}
```

Internal slots should also be customizable.

```css
.ui-button [data-slot="leading"] {
    opacity: 0.8;
}
```

## Accessibility

### Semantic HTML

Always use the appropriate native HTML element.

Examples:

- `<button>` for actions.
- `<a>` for navigation.
- `<input>` for text entry.
- `<label>` for form labels.
- `<details>` and `<summary>` for disclosures.
- `<dialog>` for dialogs where appropriate.
- `<nav>` for navigation regions.

Do not replace native interactive elements with generic elements
unless there is a compelling reason.

### Keyboard Navigation

Interactive components must support normal keyboard interaction.

Preserve native keyboard behavior wherever possible.

Custom interactive components must implement all required keyboard
behavior for their accessibility pattern.

### Focus Indicators

Interactive components must have a visible `:focus-visible` state.

```css
.ui-component:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
}
```

Never remove focus indicators without providing an accessible
replacement.

### Disabled States

Use native `disabled` attributes on supported elements.

Use `aria-disabled` where native disabled behavior is unavailable.

ARIA attributes do not disable behavior by themselves. Components
must also prevent the associated interaction.

Disabled elements must not appear interactive.

### Accessible Names

Interactive components must have an accessible name.

Icon-only controls require an accessible label.

```astro
<Button iconOnly aria-label="Close dialog">
    <CloseIcon aria-hidden="true" />
</Button>
```

Decorative icons and loading indicators should be hidden from
assistive technologies.

### Loading States

Loading states should communicate that an operation is in progress.

Use `aria-busy` when appropriate.

Prevent repeated actions while loading where applicable.

Do not assume that an Astro prop changes reactively in the browser.
Astro props describe render-time values unless client-side behavior
is explicitly implemented.

### Reduced Motion

Respect the user's reduced-motion preference.

```css
@media (prefers-reduced-motion: reduce) {
    .ui-component {
        transition: none;
    }
}
```

Avoid animations that are unnecessary for understanding or
interacting with the component.

### Color and Contrast

Default component styles should provide readable contrast.

Consumers who replace design tokens or visual styles are
responsible for maintaining appropriate contrast in their themes.

Do not communicate important state exclusively through color.

## Client-Side JavaScript

Avoid client-side JavaScript unless the component requires behavior
that cannot be implemented with HTML and CSS.

Examples that generally do not require JavaScript:

- Buttons.
- Cards.
- Badges.
- Basic inputs.
- Separators.
- Native disclosure elements.
- Static navigation.

Examples that may require JavaScript:

- Custom comboboxes.
- Command palettes.
- Interactive menus.
- Tabs with custom keyboard behavior.
- Complex dialogs.
- Toast notifications.

When JavaScript is required:

- Prefer TypeScript.
- Prefer browser APIs.
- Support multiple instances on the same page.
- Avoid unnecessary global state.
- Avoid global event handlers unless necessary.
- Prevent duplicate event listeners.
- Account for Astro client-side navigation when applicable.
- Preserve keyboard and accessibility behavior.
- Document the interaction model.

Do not introduce a JavaScript framework solely to implement
component behavior.

## Dependencies

The core component library should depend only on Astro and
Tailwind CSS wherever possible.

Do not introduce additional dependencies without a clear
technical justification.

Avoid requiring:

- Class variance libraries.
- CSS-in-JS libraries.
- Runtime styling frameworks.
- Animation libraries.
- Component frameworks.
- A specific icon library.

Components should accept consumer-provided icons through slots.

## Documentation

### Documentation Requirements

Every component must have a corresponding `.mdx` documentation file
compatible with Astro Starlight.

Documentation is part of the component implementation, not an
optional follow-up task.

A component is not considered complete until its documentation
has been created or updated.

### Documentation Location

```text
src/content/docs/components/
```

Examples:

```text
src/content/docs/components/button.mdx
src/content/docs/components/card.mdx
src/content/docs/components/input.mdx
src/content/docs/components/modal.mdx
```

Use lowercase kebab-case filenames.

### Frontmatter

Every documentation file must include valid Starlight frontmatter.

```yaml
---
title: Button
description: A customizable button component for actions and navigation.
---
```

Do not assign sidebar ordering unless an ordering convention has
been established for the documentation site.

### Documentation Structure

Component documentation should include the following sections
where applicable:

1. Overview.
2. Import.
3. Basic usage.
4. Variants.
5. Sizes.
6. States.
7. Layout options.
8. Composition and slots.
9. Props API.
10. Native HTML attributes.
11. Styling hooks.
12. Design tokens.
13. Customization.
14. Accessibility.
15. Behavioral limitations.
16. Additional examples.

Omit sections that are not relevant to the component.

### Documentation Examples

Use fenced `astro` code blocks for component usage.

```astro
<Button variant="outline" size="lg">
    Continue
</Button>
```

Use fenced `typescript` code blocks for TypeScript examples.

Use fenced `css` code blocks for styling examples.

Examples must reflect the actual component implementation.

Do not document unsupported props, variants, states, or behaviors.

If examples require another component or external dependency,
include the necessary import or clearly identify the requirement.

Documentation must remain usable without installing an additional
documentation-specific component library.

### Props Tables

Every documented component must include a props table.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `string` | `"solid"` | Visual variant. |
| `size` | `string` | `"md"` | Component size. |
| `disabled` | `boolean` | `false` | Disables interaction. |

Use the actual supported TypeScript types rather than generic
types whenever practical.

### Slots Tables

Components with named slots must include a slots table.

| Slot | Description |
| --- | --- |
| Default | Primary component content. |
| `leading` | Content before the primary content. |

### Styling Hooks

Document public data attributes and component-specific CSS variables.

Consumers should not need to inspect component source code to
discover supported customization hooks.

### Documentation Updates

Whenever a component is modified, update its documentation to
reflect any changes to:

- Props.
- Variants.
- Defaults.
- Slots.
- Behavior.
- Accessibility.
- CSS classes.
- Data attributes.
- Design tokens.

## Testing and Verification

Before considering a component complete, verify the following:

- The component renders without errors.
- Default styling is applied.
- Default spacing is sufficient.
- All supported variants render correctly.
- All supported sizes render correctly.
- Optional slots render correctly.
- Empty optional slots do not create unnecessary wrappers.
- Native HTML attributes are forwarded.
- Consumer-provided classes are preserved.
- Tailwind utilities override component defaults.
- Disabled states prevent interaction where applicable.
- Loading states behave as documented.
- Keyboard interaction works.
- Focus indicators remain visible.
- Multiple component instances work on the same page.
- Reduced-motion preferences are respected where applicable.
- The project builds successfully.
- Documentation matches the implementation.

For styling verification, always test a default component and
a consumer-customized component.

```astro
<Button>Default</Button>

<Button class="rounded-full bg-blue-600 px-8 text-white">
    Customized
</Button>
```

If both fail, inspect stylesheet loading and generated markup.

If component defaults fail but Tailwind utilities work, inspect
the CSS cascade layer order.

If consumer utilities cannot override component defaults, inspect
whether component styles are incorrectly declared outside
`@layer components`.

## Component Development Workflow

When implementing a new component:

1. Determine its purpose and responsibilities.
2. Choose the appropriate semantic HTML elements.
3. Define its public props and TypeScript types.
4. Determine meaningful variants and sizes.
5. Identify required slots.
6. Identify interactive states.
7. Implement the Astro markup.
8. Add minimal default component styles.
9. Expose stable data attributes and styling hooks.
10. Implement necessary accessibility behavior.
11. Add client-side JavaScript only if required.
12. Verify default rendering and customization.
13. Create the corresponding Starlight MDX documentation.
14. Verify that the implementation and documentation agree.

Do not unnecessarily modify existing components while implementing
a new component.

When introducing a new shared convention, update this file.

## Definition of Done

A component is complete when it:

- Has a self-contained `.astro` implementation.
- Has an explicitly typed public API.
- Uses appropriate semantic HTML.
- Provides functional default styling.
- Supports relevant variants and sizes.
- Supports consumer customization.
- Preserves native HTML attributes.
- Uses the established cascade layer ordering.
- Meets applicable accessibility requirements.
- Does not introduce unnecessary dependencies.
- Has corresponding Starlight MDX documentation.
- Has been verified against its documented behavior.

## Non-Goals

This library is not intended to:

- Impose a complete visual design system.
- Provide a fixed brand identity.
- Require a specific color palette.
- Replace native HTML functionality.
- Require a client-side framework.
- Provide multiple components for simple visual variations.
- Introduce abstractions without practical benefits.
- Prevent consumers from overriding default styles.

The library should provide structure, behavior, accessibility,
and sensible defaults while leaving visual identity to the
consumer.
