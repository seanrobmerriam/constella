/** Generate an ID that stays unique across component instances and page navigations. */
export function uid(prefix: string): string {
    return `${prefix}-${crypto.randomUUID()}`;
}
