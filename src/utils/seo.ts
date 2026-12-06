import { NOINDEX_ROUTES } from "../consts";

export type { SchemaType, SeoProps } from "../types";

export function routePath(pathname: string, base = "/"): string {
    const path = pathname.replace(/^\/+|\/+$/g, "");
    const prefix = base.replace(/^\/+|\/+$/g, "");
    if (!prefix) return path;
    if (path === prefix) return "";
    return path.startsWith(prefix + "/") ? path.slice(prefix.length + 1) : path;
}

export function isNoindexRoute(pathname: string, base = "/"): boolean {
    const key = routePath(pathname, base).replace(/\.html$/i, "");
    return NOINDEX_ROUTES.some((route) => routePath(route) === key);
}
