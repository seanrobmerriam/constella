import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { isNoindexRoute } from "../utils/seo";

export const onRequest = defineRouteMiddleware(async ({ locals, url }, next) => {
    if (isNoindexRoute(url.pathname, import.meta.env.BASE_URL)) {
        const head = locals.starlightRoute.head;
        const robots = head.find((entry) => entry.tag === "meta" && entry.attrs?.name === "robots");
        if (robots) robots.attrs = { ...robots.attrs, content: "noindex" };
        else head.push({ tag: "meta", attrs: { name: "robots", content: "noindex" } });
    }
    await next();
});
