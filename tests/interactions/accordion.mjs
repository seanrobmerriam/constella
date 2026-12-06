const page = "/docs/components/accordion/";

function state(tab, preview) {
    return tab.locator(`#${preview} details`).evaluateAll((items) =>
        items.map((item) => ({ open: item.open, name: item.getAttribute("name") })));
}

export default [
    {
        name: "openFirst opens the first item and groups the items",
        page,
        async run(tab, assert) {
            const items = await state(tab, "accordion-preview");
            assert.equal(items[0].open, true, "first open");
            assert.equal(items[1].open, false, "second closed");
            assert.ok(items[0].name && items[0].name === items[1].name, "shared group name");
        },
    },
    {
        name: "an explicitly open item stays open",
        page,
        async run(tab, assert) {
            const items = await state(tab, "accordion-open-preview");
            assert.equal(items[0].open, false, "first closed");
            assert.equal(items[1].open, true, "second open");
        },
    },
    {
        name: "two accordions on one page are independent",
        page,
        async run(tab, assert) {
            const first = await state(tab, "accordion-preview");
            const second = await state(tab, "accordion-open-preview");
            assert.ok(first[0].name !== second[0].name, "different group names");
            await tab.locator("#accordion-open-preview summary").first().click();
            assert.equal((await state(tab, "accordion-preview"))[0].open, true, "other accordion unaffected");
            const after = await state(tab, "accordion-open-preview");
            assert.equal(after[0].open && !after[1].open, true, "exclusive within its group");
        },
    },
    {
        name: "single={false} keeps item names and open state, in any attribute order",
        page,
        async run(tab, assert) {
            const items = await state(tab, "accordion-custom-preview");
            assert.equal(items[0].name, "plan-choice", "consumer name kept");
            assert.equal(items[1].name, "plan-choice", "consumer name kept on the second item");
            assert.equal(items[0].open, true, "open kept");
            assert.equal(await tab.locator("#accordion-custom-preview details").first().getAttribute("data-note"), "monthly > yearly", "value with > kept");
        },
    },
    {
        name: "independent items do not share a name",
        page,
        async run(tab, assert) {
            const items = await state(tab, "accordion-independent-preview");
            assert.equal(items[0].name, null, "no group name");
            assert.equal(items[0].open, true, "openFirst still applies");
        },
    },
];
