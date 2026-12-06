export function favicon(base = "/") {
    return `${base.replace(/\/$/, "")}/favicon.ico`;
}

export function siteIconLinks(base = "/") {
    const directory = base.replace(/\/$/, "");
    return [
        { rel: "icon", type: "image/png", sizes: "16x16", href: `${directory}/favicon-16x16.png` },
        { rel: "icon", type: "image/png", sizes: "32x32", href: `${directory}/favicon-32x32.png` },
        { rel: "apple-touch-icon", sizes: "180x180", href: `${directory}/apple-touch-icon.png` },
        { rel: "manifest", href: `${directory}/site.webmanifest` },
    ];
}
