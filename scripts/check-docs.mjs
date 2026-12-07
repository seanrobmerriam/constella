// Check component documentation against the template and the component source.
//
//   node scripts/check-docs.mjs            report only (exit 0)
//   node scripts/check-docs.mjs --strict   exit 1 when any page has problems
//   node scripts/check-docs.mjs card tabs  check only the named pages
//
// Rules, for each src/components/ui/<Name>.astro and docs page <name>.mdx:
//   1. The docs page exists.
//   2. The page has every required section heading from the template, or an omit comment.
//   3. Every prop the component destructures appears in a props table, and every documented
//      prop is mentioned in the component's frontmatter.
//   4. Every data-* attribute and data-slot value the component renders or sets in its script
//      appears on the page.
//   5. Every custom property the component reads, in its <style> blocks or in the shared
//      stylesheets it imports from src/styles/components/, appears on the page, except shared
//      scale tokens documented on the design-tokens page, properties the component declares itself,
//      and private properties whose names start with --_.
//
// Page-level directives, written as MDX comments:
//   {/* docs-check: omit Sizes — the component has no size options */}
//   {/* docs-check: ignore data-form-ready — internal initialization flag */}
// A reason is required for both.

import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const componentsDir = join(root, "src/components/ui");
const docsDir = join(root, "src/content/docs/components");
const args = process.argv.slice(2);
const strict = args.includes("--strict");
const only = args.filter((arg) => !arg.startsWith("--"));

/** Required sections, in template order. Each entry lists the headings that satisfy it. */
const sections = [
    ["Import"],
    ["Basic Usage", "Usage"],
    ["Variants"],
    ["Sizes"],
    ["States"],
    ["Layout", "Layout Options"],
    ["Slots", "Composition and Slots"],
    ["Props"],
    ["Native HTML Attributes"],
    ["Styling"],
    ["Design Tokens"],
    ["Styling Hooks"],
    ["Customization"],
    ["Accessibility"],
    ["Behavioral Limitations", "Limitations"],
    ["Examples"],
    ["Troubleshooting"],
    ["Implementation"],
];

/**
 * Native attributes a component may destructure only to forward or merge. They count as
 * documented when the page mentions them in backticks, typically under Native HTML Attributes.
 */
const nativeAttributes = new Set([
    "id", "name", "value", "type", "href", "target", "style", "placeholder", "required", "disabled",
    "multiple", "size", "sizes", "alt", "src", "poster", "controls", "playsinline", "autoplay", "loop",
    "muted", "open", "action", "method", "tabindex", "role",
]);

/** Scale tokens documented once on the design-tokens page. */
const sharedTokens = [
    /^--space-\d/,
    /^--text-(display|h[1-6]|large|main|small)(-|$)/,
    /^--leading-/,
    /^--tracking-/,
    /^--font-weight-/,
    /^--border-width$/,
    /^--focus-(width|offset|offset-inner)$/,
    /^--hover-(duration|ease)$/,
    /^--open-(duration|ease)$/,
    /^--site-(margin|gutter)$/,
    /^--section-space-/,
    /^--max-width-/,
    /^--type-margin-(top|bottom)$/,
];

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const camelToData = (name) => `data-${kebab(name)}`;
const normalize = (text) => text.toLowerCase().replace(/[`*_]/g, "").replace(/\s+/g, " ").trim();

/** Split a destructuring body on top-level commas. */
function splitTopLevel(text) {
    const parts = [];
    let depth = 0;
    let quote = "";
    let current = "";
    for (const char of text) {
        if (quote) {
            if (char === quote) quote = "";
        } else if ("\"'`".includes(char)) quote = char;
        else if ("{[(".includes(char)) depth++;
        else if ("}])".includes(char)) depth--;
        else if (char === "," && depth === 0) {
            parts.push(current);
            current = "";
            continue;
        }
        current += char;
    }
    if (current.trim()) parts.push(current);
    return parts.map((part) => part.trim()).filter(Boolean);
}

function frontmatter(source) {
    return source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
}

function destructuredProps(front) {
    const match = front.match(/const\s*\{([\s\S]*?)\}\s*=\s*Astro\.props/);
    if (!match) return [];
    return splitTopLevel(match[1])
        .filter((entry) => !entry.startsWith("..."))
        .map((entry) => entry.match(/^([A-Za-z_$][\w$]*)/)?.[1])
        .filter(Boolean);
}

function documentedProps(doc) {
    const props = new Set();
    for (const block of doc.matchAll(/^\|\s*Prop\s*\|[^\n]*\n\|[-\s|:]+\|\n((?:\|[^\n]*\n?)*)/gm)) {
        for (const row of block[1].split("\n")) {
            const name = row.match(/^\|\s*`([^`]+)`/)?.[1];
            if (name) props.add(name);
        }
    }
    return props;
}

function renderedHooks(source) {
    const withoutFront = source.replace(/^---\n[\s\S]*?\n---/, "");
    const hooks = new Set();
    for (const match of source.matchAll(/data-slot="([^"]+)"/g)) hooks.add(`slot:${match[1]}`);
    for (const match of withoutFront.matchAll(/\s(data-[a-z][a-z0-9-]*)(?=[\s=>{])/g)) hooks.add(match[1]);
    for (const match of source.matchAll(/["'`]\[?(data-[a-z][a-z0-9-]*)/g)) hooks.add(match[1]);
    for (const match of source.matchAll(/\bdataset\.([a-zA-Z]+)\s*(?:=|\|\|=|\?\?=)/g)) hooks.add(camelToData(match[1]));
    for (const match of source.matchAll(/(?:toggleAttribute|setAttribute|removeAttribute)\("(data-[a-z0-9-]+)"/g)) hooks.add(match[1]);
    return [...hooks].filter((hook) => hook !== "data-slot");
}

/** Stylesheets from src/styles/components/ that the component imports in its frontmatter. */
async function importedStyles(front) {
    const files = [...front.matchAll(/import\s+["'](?:\.\.\/)+styles\/components\/([\w-]+\.css)["']/g)];
    return Promise.all(files.map((match) => readFile(join(root, "src/styles/components", match[1]), "utf8")));
}

function tokens(source, shared = []) {
    const styles = [
        ...[...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]),
        ...shared,
    ].join("\n");
    const read = new Set([...styles.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]));
    const declared = new Set([
        ...[...styles.matchAll(/(?:^|[;{\s])(--[\w-]+)\s*:/g)].map((match) => match[1]),
        ...[...source.matchAll(/["'](--[\w-]+)["']\s*:/g)].map((match) => match[1]),
        ...[...source.matchAll(/setProperty\(\s*["'](--[\w-]+)/g)].map((match) => match[1]),
    ]);
    return [...read].filter((token) =>
        !token.startsWith("--_") && !declared.has(token) && !sharedTokens.some((pattern) => pattern.test(token)));
}

function directives(doc, kind) {
    return [...doc.matchAll(new RegExp(`docs-check:\\s*${kind}\\s+([^*]+?)\\s+(?:—|-)\\s+\\S`, "g"))]
        .map((match) => normalize(match[1]));
}

function headings(doc) {
    return new Set([...doc.matchAll(/^#{2,4}\s+(.+)$/gm)].map((match) => normalize(match[1])));
}

const mentions = (doc, text) => doc.includes(text);
const mentionsSlot = (doc, name) => new RegExp(`[\`"]${name.replace(/[-]/g, "\\-")}[\`"]`).test(doc);

const components = (await readdir(componentsDir)).filter((file) => file.endsWith(".astro")).sort();
const report = [];

for (const file of components) {
    const name = kebab(file.replace(/\.astro$/, ""));
    if (only.length && !only.includes(name)) continue;

    const source = await readFile(join(componentsDir, file), "utf8");
    const problems = [];
    let doc;
    try {
        doc = await readFile(join(docsDir, `${name}.mdx`), "utf8");
    } catch {
        report.push({ name, problems: [`missing docs page src/content/docs/components/${name}.mdx`] });
        continue;
    }

    const present = headings(doc);
    const omitted = new Set(directives(doc, "omit"));
    const ignored = new Set(directives(doc, "ignore"));
    const missingSections = sections
        .filter((aliases) => !aliases.some((alias) => present.has(normalize(alias)) || omitted.has(normalize(alias))))
        .map((aliases) => aliases[0]);
    if (missingSections.length) problems.push(`sections: ${missingSections.join(", ")}`);

    const front = frontmatter(source);
    const documented = documentedProps(doc);
    if (!documented.size) problems.push("props: no props table (header row must start with | Prop |)");
    const undocumented = destructuredProps(front).filter((prop) =>
        !documented.has(prop) && !(nativeAttributes.has(prop) && doc.includes(`\`${prop}\``)));
    if (documented.size && undocumented.length) problems.push(`props not documented: ${undocumented.join(", ")}`);
    const stale = [...documented].filter((prop) => !new RegExp(`\\b${prop}\\b`).test(front));
    if (stale.length) problems.push(`props documented but not in the component: ${stale.join(", ")}`);

    const hooks = renderedHooks(source).filter((hook) => !ignored.has(normalize(hook.replace(/^slot:/, ""))));
    const missingHooks = hooks.filter((hook) =>
        hook.startsWith("slot:") ? !mentionsSlot(doc, hook.slice(5)) : !mentions(doc, hook));
    if (missingHooks.length) problems.push(`hooks: ${missingHooks.map((hook) => hook.replace(/^slot:/, "slot ")).join(", ")}`);

    const missingTokens = tokens(source, await importedStyles(front)).filter((token) => !mentions(doc, token) && !ignored.has(token));
    if (missingTokens.length) problems.push(`tokens: ${missingTokens.join(", ")}`);

    report.push({ name, problems });
}

const failing = report.filter((entry) => entry.problems.length);
for (const entry of report) {
    if (!entry.problems.length) {
        console.log(`✓ ${entry.name}`);
        continue;
    }
    console.log(`✗ ${entry.name}`);
    for (const problem of entry.problems) console.log(`    ${problem}`);
}
console.log(`\n${report.length - failing.length} of ${report.length} page(s) pass.${strict ? "" : " Report only; pass --strict to fail on problems."}`);
if (strict && failing.length) process.exitCode = 1;
