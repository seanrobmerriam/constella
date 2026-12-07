const page = "/docs/components/modal/";

async function openState(tab, id) {
    return tab.evaluate((id) => document.getElementById(id).open, id);
}

export default [
    {
        name: "button opens, Escape closes, focus returns to the trigger",
        page,
        async run(tab, assert) {
            const trigger = tab.locator("#modal-preview").getByRole("button", { name: "Centered modal" });
            await trigger.click();
            const dialog = tab.getByRole("dialog", { name: "Centered modal" });
            assert.ok(await dialog.isVisible(), "dialog opens and is named by its title");
            await tab.keyboard.press("Escape");
            assert.equal(await openState(tab, "small-example"), false, "Escape closes");
            assert.equal(await trigger.evaluate((element) => element === document.activeElement), true, "focus returns");
        },
    },
    {
        name: "backdrop click closes a dismissible modal",
        page,
        async run(tab, assert) {
            await tab.locator("#modal-preview").getByRole("button", { name: "Side panel" }).click();
            assert.equal(await openState(tab, "side-example"), true, "opens");
            await tab.mouse.click(5, 5);
            assert.equal(await openState(tab, "side-example"), false, "backdrop click closes");
        },
    },
    {
        name: "click inside the dialog padding keeps it open",
        page,
        async run(tab, assert) {
            await tab.locator("#modal-preview").getByRole("button", { name: "Centered modal" }).click();
            const box = await tab.locator("#small-example").boundingBox();
            await tab.mouse.click(box.x + 3, box.y + box.height / 2);
            assert.equal(await openState(tab, "small-example"), true, "padding click keeps it open");
            await tab.locator("#small-example [data-slot='footer']").getByRole("button", { name: "Cancel" }).click();
            assert.equal(await openState(tab, "small-example"), false, "footer form closes it");
        },
    },
    {
        name: "fragment link and query string open the modal",
        page,
        async run(tab, assert, origin) {
            await tab.locator("#modal-preview").getByRole("link", { name: "Full-screen modal" }).click();
            assert.equal(await openState(tab, "full-example"), true, "fragment link opens");
            assert.ok(await tab.getByRole("dialog", { name: "Full-screen modal example" }).isVisible(), "label names it");
            await tab.keyboard.press("Escape");
            // The dialog's close event, which clears the fragment, fires in a later task.
            await tab.waitForFunction(() => location.hash === "", null, { timeout: 2000 }).catch(() => {});
            assert.equal(new URL(tab.url()).hash, "", "closing clears the fragment");

            await tab.goto(`${origin}${page}?modal=side-example`);
            assert.equal(await openState(tab, "side-example"), true, "query string opens");
        },
    },
];
