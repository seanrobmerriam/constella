import type { HTMLAttributes } from "astro/types";

type Style = HTMLAttributes<"div">["style"] | false;

/** Combine inline declarations in order so consumer styles can override component defaults. */
export function mergeStyle(...styles: Style[]): string | undefined {
    const declarations = styles.flatMap((style) => {
        if (!style) return [];
        if (typeof style === "string") {
            const text = style.trim().replace(/;+$/, "");
            return text ? [text] : [];
        }

        return Object.entries(style)
            .filter(([, value]) => value != null && value !== false && value !== "")
            .map(([property, value]) => {
                const name = property.startsWith("--")
                    ? property
                    : property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
                return `${name}: ${value}`;
            });
    });

    return declarations.join("; ") || undefined;
}
