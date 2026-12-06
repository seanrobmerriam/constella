/** Create a default form field name from its label. */
export function slug(text: string): string {
    return text.trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}
