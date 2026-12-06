export default [
    {
        name: "nav panel closes when a link inside it is followed",
        page: "/docs/components/nav/",
        context: { viewport: { width: 480, height: 800 } },
        async run(tab, assert) {
            const nav = tab.locator("#nav-preview .ui-nav");
            const toggle = nav.getByRole("button", { name: "Menu" });
            await toggle.click();
            assert.equal(await toggle.getAttribute("aria-expanded"), "true", "menu opens");
            // Keep the page here so the panel state can be read after the click.
            await tab.evaluate(() => document.addEventListener("click", (event) => event.preventDefault(), { capture: true }));
            await nav.getByRole("link", { name: "Card" }).click();
            assert.equal(await toggle.getAttribute("aria-expanded"), "false", "panel closed");
            assert.equal(await nav.getByRole("link", { name: "Card" }).isVisible(), false, "links hidden");
        },
    },
    {
        name: "tabs label names the tab list, not the wrapper",
        page: "/docs/components/tabs/",
        async run(tab, assert) {
            const tablist = tab.getByRole("tablist", { name: "Project phases" });
            assert.equal(await tablist.count(), 1, "named tab list");
            assert.equal(await tab.locator('[data-component="tabs"][aria-label]').count(), 0, "no aria-label on the wrapper");
        },
    },
];
