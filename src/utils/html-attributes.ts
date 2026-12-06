/** One attribute of an HTML start tag. `value` is undefined for a bare attribute such as `open`. */
export type Attribute = { name: string; value?: string };

const attributePattern = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

/** Parse the attributes of a start tag such as `<details open name="faq">`. Order is kept. */
export function parseAttributes(tag: string): Attribute[] {
    const body = tag.replace(/^<[^\s>\/]+/, "").replace(/\/?>$/, "");
    return Array.from(body.matchAll(attributePattern), (match) => ({
        name: match[1],
        value: match[2] ?? match[3] ?? match[4],
    }));
}

/** Serialize a start tag. Values are already escaped in rendered HTML, so they are written as they are. */
export function serializeTag(tagName: string, attributes: Attribute[]): string {
    const parts = attributes.map(({ name, value }) =>
        value === undefined ? name : `${name}="${value.replace(/"/g, "&quot;")}"`);
    return `<${tagName}${parts.length ? ` ${parts.join(" ")}` : ""}>`;
}
