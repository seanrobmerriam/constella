// Smoke tests for the built site. Run `pnpm build` first, then `pnpm test:smoke`.
//
// For every HTML page in dist/:
// 1. The page loads without console errors or uncaught exceptions.
// 2. axe finds no serious or critical WCAG violations inside component previews
//    (`.not-content` on docs pages, `<body>` on app pages).
//
// 3. Every interaction test in tests/interactions/*.mjs passes. Each file default-exports
//    an array of { name, page, run(tab, assert), context?, launch? }. `run` drives a fresh Playwright page
//    already open at `page` and throws (or uses the assert helpers) on failure.
//
// Known violations that a later remediation phase fixes are listed in
// tests/known-issues.json. They are reported but don't fail the run. Entries that
// no longer occur are reported as stale so they can be removed.

import { createServer } from "node:http";
import { readFile, readdir, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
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

const assert = {
    equal(actual, expected, message) {
        if (actual !== expected) throw new Error(`${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    },
    ok(value, message) {
        if (!value) throw new Error(message);
    },
};

async function interactionTests() {
    const directory = join(root, "tests/interactions");
    const files = (await readdir(directory).catch(() => [])).filter((file) => file.endsWith(".mjs")).sort();
    const tests = [];
    for (const file of files) {
        const module = await import(pathToFileURL(join(directory, file)).href);
        for (const test of module.default) tests.push({ ...test, file });
    }
    return tests;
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

    const tests = (await interactionTests()).filter((test) => !only || test.page.includes(only) || test.file.includes(only));
    for (const test of tests) {
        // A test that needs other launch flags, such as visible scrollbars, gets its own browser.
        const testBrowser = test.launch ? await chromium.launch(test.launch) : browser;
        const context = await testBrowser.newContext(test.context ?? {});
        const tab = await context.newPage();
        const errors = [];
        tab.on("pageerror", (error) => errors.push(error.message));
        try {
            await tab.goto(origin + test.page, { waitUntil: "load" });
            await test.run(tab, assert, origin);
            if (errors.length) throw new Error(`page error: ${errors.join("; ")}`);
        } catch (error) {
            failures.push(`${test.page} test "${test.name}": ${error.message.split("\n")[0]}`);
        } finally {
            await context.close();
            if (testBrowser !== browser) await testBrowser.close();
        }
    }

    const stale = knownIssues.filter((issue) => (!only || issue.page.includes(only)) && !seen.has(`${issue.page} ${issue.rule}`));

    console.log(`Checked ${pages.length} page(s) and ran ${tests.length} interaction test(s).`);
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
