import { NOINDEX_ROUTES } from "../consts";

export type SchemaType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "Article" | "BlogPosting" | "FAQPage";

type Schema = Record<string, unknown>;

export interface SeoProps {
    title?: string;
    description?: string;
    image?: string;
    type?: "website" | "article";
    noindex?: boolean;
    schemaType?: SchemaType;
    schema?: Schema | Schema[] | false;
}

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
