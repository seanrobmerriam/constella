const counters = new WeakMap<object, number>();

/**
 * Generate an ID that is unique within one page render and identical between builds.
 *
 * Pass `Astro.locals`, which Astro shares across every component rendered for a request.
 * The counter restarts for each page, so the same markup always produces the same IDs.
 */
export function uid(scope: object, prefix: string): string {
    const next = (counters.get(scope) ?? 0) + 1;
    counters.set(scope, next);
    return `ui-${prefix}-${next}`;
}
