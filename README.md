# Constella CSS Framework

Constella is a source-based component library for Astro 7, TypeScript, and Tailwind CSS 4. It includes layout wrappers, typography, media, form controls, and interactive components such as tabs, accordions, and dialogs. Components use native HTML where possible, with shared design tokens and Tailwind utilities for customization.

## Run locally

Use Node.js 22.23.4 or later and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the [component docs](http://localhost:4321/docs/components/button) and use the sidebar to browse the library. The [design token guide](http://localhost:4321/docs/design-tokens) covers the palette, fluid typography and spacing, and per-component overrides.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts Astro's development server. |
| `pnpm build` | Generates the static site and sitemap in `dist/`. |
| `pnpm preview` | Serves the generated build locally. |

## Use a component

Import components directly from `src/components/ui/`. For example, in an Astro page under `src/pages/`:

```astro
---
import BaseLayout from "../layouts/BaseLayout.astro";
import Button from "../components/ui/Button.astro";
import Header from "../components/ui/Header.astro";
import Section from "../components/ui/Section.astro";
---

<BaseLayout title="Getting started">
    <Section theme="dark" align="center">
        <Header tag="h1">Getting started</Header>
        <Button as="a" href="/docs/components/button">Browse components</Button>
    </Section>
</BaseLayout>
```

BaseLayout provides the document head, navigation, skip link, and footer. Edit [the shared tokens](src/styles/tokens.css) for site-wide changes, or pass Tailwind classes to customize one instance.

## Repository guide

| Path | Contents |
| --- | --- |
| [`src/components/ui/`](src/components/ui/) | Astro component source. |
| [`src/content/docs/components/`](src/content/docs/components/) | Starlight component references and examples. |
| [`src/layouts/BaseLayout.astro`](src/layouts/BaseLayout.astro) | Shared page layout and application stylesheet entry point. |
| [`src/styles/`](src/styles/) | Shared tokens, typography, and the stylesheet entries for the app and docs. |
| [`src/consts.ts`](src/consts.ts) | Site name, description, canonical URL, locale, and default noindex routes. |

The app loads Tailwind Preflight. Starlight shares the design tokens and loads example utilities without Preflight.

## Build for another origin

The default canonical origin is `https://constella.com`. Override it at build time to generate canonical URLs, social metadata, and the sitemap for another origin.

```sh
SITE_URL=https://example.com pnpm build
```

## Contributing

See [AGENTS.md](AGENTS.md) for component conventions, documentation requirements, and verification guidance. `CLAUDE.md` points to the same file. Add or update the matching MDX page when changing a component, and run `pnpm build` before opening a pull request.
