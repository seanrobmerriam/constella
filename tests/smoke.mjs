// Smoke tests for the built site. Run `pnpm build` first, then `pnpm test:smoke`.
//
// For every HTML page in dist/:
// 1. The page loads without console errors or uncaught exceptions.
// 2. axe finds no serious or critical WCAG violations inside component previews
//    (`.not-content` on docs pages, `<body>` on app pages).
//
// Known violations that a later remediation phase fixes are listed in
// tests/known-issues.json. They are reported but don't fail the run. Entries that
// no longer occur are reported as stale so they can be removed.

import { createServer } from "node:http";
import { readFile, readdir, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const dist = join(root, "dist");
const axeSource = await readFile(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const knownIssues = JSON.parse(await readFile(join(root, "tests/known-issues.json"), "utf8"));
const only = process.argv.slice(2).find((arg) => !arg.startsWith("-"));

const types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript",
    ".mjs": "text/javascript",
    ".css": "text/css",
    ".svg": "image/svg+xml",
    ".json": "application/json",
    ".xml": "application/xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".ico": "image/x-icon",
    ".mp4": "video/mp4",
    ".woff2": "font/woff2",
    ".webmanifest": "application/manifest+json",
    ".wasm": "application/wasm",
};

async function fileFor(urlPath) {
    const path = join(dist, decodeURIComponent(urlPath));
    if (!path.startsWith(dist)) return null;
    for (const candidate of [path, join(path, "index.html"), `${path}.html`]) {
        try {
            if ((await stat(candidate)).isFile()) return candidate;
        } catch {}
    }
    return null;
}

const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");
    const file = await fileFor(pathname);
    if (!file) {
        response.writeHead(404).end("Not found");
        return;
    }
    response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    response.end(await readFile(file));
});

async function htmlPages(directory) {
    const pages = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) pages.push(...(await htmlPages(path)));
        else if (entry.name === "index.html") {
            const route = `/${relative(dist, directory).split(sep).join("/")}`;
            pages.push(route === "/" ? route : `${route}/`);
        }
    }
    return pages.sort();
}

function isKnown(page, rule) {
    return knownIssues.some((issue) => issue.page === page && issue.rule === rule);
}

await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const failures = [];
const known = [];
const seen = new Set();

try {
    const pages = (await htmlPages(dist)).filter((page) => !only || page.includes(only));
    for (const page of pages) {
        const tab = await browser.newPage();
        const errors = [];
        tab.on("console", (message) => {
            if (message.type() === "error") errors.push(message.text());
        });
        tab.on("pageerror", (error) => errors.push(error.message));

        await tab.goto(origin + page, { waitUntil: "load" });
        await tab.addScriptTag({ content: axeSource });
        const violations = await tab.evaluate(async () => {
            // App pages use BaseLayout; docs pages are Starlight, where only the previews are ours.
            const isApp = document.documentElement.dataset.layout === "base";
            const context = isApp
                ? [document.body]
                : Array.from(document.querySelectorAll(".not-content")).filter((element) => !element.closest(".expressive-code"));
            if (!context.length) return [];
            const result = await window.axe.run(context, {
                runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
                resultTypes: ["violations"],
            });
            return result.violations
                .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
                .map((violation) => ({
                    rule: violation.id,
                    impact: violation.impact,
                    help: violation.help,
                    targets: violation.nodes.map((node) => node.target.join(" ")).slice(0, 3),
                }));
        });

        for (const error of errors) failures.push(`${page} console: ${error}`);
        for (const violation of violations) {
            const line = `${page} axe ${violation.impact} ${violation.rule}: ${violation.help} (${violation.targets.join(", ")})`;
            seen.add(`${page} ${violation.rule}`);
            if (isKnown(page, violation.rule)) known.push(line);
            else failures.push(line);
        }
        await tab.close();
    }

    const stale = knownIssues.filter((issue) => (!only || issue.page.includes(only)) && !seen.has(`${issue.page} ${issue.rule}`));

    console.log(`Checked ${pages.length} page(s).`);
    if (known.length) {
        console.log(`\nKnown issues (${known.length}), scheduled in tests/known-issues.json:`);
        for (const line of known) console.log(`  - ${line}`);
    }
    if (stale.length) {
        console.log(`\nStale known issues (${stale.length}), no longer reproduced; remove them:`);
        for (const issue of stale) console.log(`  - ${issue.page} ${issue.rule}`);
    }
    if (failures.length) {
        console.log(`\nFailures (${failures.length}):`);
        for (const line of failures) console.log(`  - ${line}`);
        process.exitCode = 1;
    } else {
        console.log("\nNo new failures.");
    }
} finally {
    await browser.close();
    server.close();
}
