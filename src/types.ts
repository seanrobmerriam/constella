export type SchemaType =
    | "WebPage"
    | "AboutPage"
    | "ContactPage"
    | "CollectionPage"
    | "Article"
    | "BlogPosting"
    | "FAQPage";

type Schema = Record<string, unknown>;

/** Shared metadata for BaseHead and page layouts. */
export interface SeoProps {
    title?: string;
    description?: string;
    image?: string;
    type?: "website" | "article";
    noindex?: boolean;
    schemaType?: SchemaType;
    schema?: Schema | Schema[] | false;
}
