import { readFile } from "node:fs/promises";
import sitemap from "@astrojs/sitemap";
import type { AstroIntegration } from "astro";
import { isNoindexRoute, routePath } from "../utils/seo";

async function readPageHead(directory: URL, route: string): Promise<string | undefined> {
    const pages = route ? [`${route}/index.html`, `${route}.html`] : ["index.html"];
    for (const page of pages) {
        try {
            const html = await readFile(new URL(`./${page}`, directory), "utf8");
            return html.match(/<head(?:\s[^>]*)?>([\s\S]*?)<\/head>/i)?.[1];
        } catch (error) {
            if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
        }
    }
}

export function siteSitemap(): AstroIntegration {
    let directory: URL;
    let base = "/";

    const integration = sitemap({
        async serialize(entry) {
            const { pathname } = new URL(entry.url);
            const route = routePath(pathname, base).replace(/\.html$/i, "");
            const head = await readPageHead(directory, route);
            const meta = head?.match(/<meta\b[^>]*>/gi) ?? [];
            const excluded = meta.some((tag) =>
                /\sname=["']robots["']/i.test(tag) &&
                /(?:^|[,\s])(?:noindex|none)(?:$|[,\s])/i.test(tag.match(/\scontent=["']([^"']*)["']/i)?.[1] ?? ""),
            );

            if (excluded) return undefined;
            // BaseHead has already resolved explicit noindex overrides in prerendered pages.
            if (head?.includes('data-component="base-head"')) return entry;
            return isNoindexRoute(pathname, base) ? undefined : entry;
        },
    });

    return {
        ...integration,
        hooks: {
            ...integration.hooks,
            "astro:config:done": async (event) => {
                base = event.config.base;
                await integration.hooks["astro:config:done"]?.(event);
            },
            "astro:build:done": async (event) => {
                directory = event.dir;
                await integration.hooks["astro:build:done"]?.(event);
            },
        },
    };
}
