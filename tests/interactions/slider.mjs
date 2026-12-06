// Rebuild a page around a copy of the docs preview, with the component CSS from the docs page, so the
// slider sits in a centered column inside a full-width inline-size container. Tall content
// makes a classic scrollbar appear; `overflow-y: scroll` would not do, because Chromium then
// leaves the scrollbar out of `vw`, which hides the problem the test looks for.
async function measure(tab, source, variant) {
    await tab.setContent(`<!doctype html><html><head><style>${source.css}</style></head>
        <body style="margin: 0; container-type: inline-size">
        <main style="max-inline-size: 40rem; margin-inline: auto">${source.slider.replace('data-variant="contained"', `data-variant="${variant}"`)}</main>
        <div style="block-size: 200vh"></div>
        </body></html>`);
    return tab.evaluate(() => {
        const root = document.documentElement;
        const box = document.querySelector(".ui-slider").getBoundingClientRect();
        const main = document.querySelector("main").getBoundingClientRect();
        return {
            overflow: root.scrollWidth - root.clientWidth,
            scrollbar: window.innerWidth - root.clientWidth,
            left: box.left,
            right: root.clientWidth - box.right,
            mainLeft: main.left,
        };
    });
}

export default [
    {
        name: "track is a named, focusable group",
        page: "/docs/components/slider/",
        async run(tab, assert) {
            const track = tab.locator("#slider-preview").getByRole("group", { name: "Recent work" });
            assert.equal(await track.count(), 1, "named group");
            assert.equal(await track.getAttribute("tabindex"), "0", "focusable");
        },
    },
    {
        name: "bleed and crop-start reach the container edges without sideways scroll",
        page: "/docs/components/slider/",
        launch: { ignoreDefaultArgs: ["--hide-scrollbars"] },
        context: { viewport: { width: 1200, height: 800 } },
        async run(tab, assert) {
            const source = await tab.evaluate(() => ({
                // Component styles only: Astro inlines them as <style> elements.
                css: [...document.querySelectorAll("style")].map((style) => style.textContent).join("\n"),
                slider: document.querySelector("#slider-preview .ui-slider").outerHTML,
            }));

            const bleed = await measure(tab, source, "bleed");
            assert.ok(bleed.scrollbar > 0, `test needs a classic scrollbar (width ${bleed.scrollbar})`);
            assert.equal(bleed.overflow, 0, "bleed overflow");
            assert.ok(Math.abs(bleed.left) < 1 && Math.abs(bleed.right) < 1, `bleed reaches both edges (${bleed.left}, ${bleed.right})`);

            const crop = await measure(tab, source, "crop-start");
            assert.equal(crop.overflow, 0, "crop-start overflow");
            assert.ok(Math.abs(crop.left - crop.mainLeft) < 1, `crop-start keeps the start edge (${crop.left} vs ${crop.mainLeft})`);
            assert.ok(Math.abs(crop.right) < 1, `crop-start reaches the end edge (${crop.right})`);
        },
    },
];
