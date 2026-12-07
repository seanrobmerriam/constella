/** Text of the elements an element's aria-describedby points at, in order. */
async function description(locator) {
    return locator.evaluate((element) =>
        (element.getAttribute("aria-describedby") ?? "")
            .split(/\s+/)
            .filter(Boolean)
            .map((id) => document.getElementById(id)?.textContent.trim() ?? `missing #${id}`)
            .join(" | "));
}

export default [
    {
        name: "input is named by its label and described by its description",
        page: "/docs/components/input/",
        async run(tab, assert) {
            const preview = tab.locator("#input-preview");
            const password = preview.getByRole("textbox", { name: "Password", exact: true });
            assert.equal(await password.count(), 1, "named by the label alone");
            assert.equal(await description(password), "At least 12 characters.", "description");
            assert.equal(await password.getAttribute("aria-invalid"), null, "not invalid");

            const email = preview.getByRole("textbox", { name: "Email", exact: true });
            assert.equal(await email.count(), 1, "required asterisk is not part of the name");
            assert.equal(await email.getAttribute("aria-describedby"), null, "no empty describedby");
        },
    },
    {
        name: "input error sets aria-invalid and is announced after the description",
        page: "/docs/components/input/",
        async run(tab, assert) {
            const field = tab.locator("#input-states-preview [data-component='input'][data-invalid]");
            assert.equal(await field.count(), 1, "root has data-invalid");
            const control = field.getByRole("textbox", { name: "Invalid", exact: true });
            assert.equal(await control.getAttribute("aria-invalid"), "true", "aria-invalid");
            assert.equal(await description(control), "Enter an email address like name@example.com.", "error is linked");
        },
    },
    {
        name: "input keeps the consumer's aria-describedby first",
        page: "/docs/components/input/",
        async run(tab, assert) {
            const control = tab.locator("#input-describedby-preview").getByLabel("Password", { exact: true });
            assert.equal(
                await description(control),
                "Passwords need 12 or more characters. | Avoid reusing a password.",
                "consumer ID, then description",
            );
        },
    },
    {
        name: "hidden label still names the field",
        page: "/docs/components/input/",
        async run(tab, assert) {
            const search = tab.locator("#input-hidden-label-preview").getByRole("searchbox", { name: "Search documentation" });
            assert.equal(await search.count(), 1, "searchbox named by hidden label");
            assert.ok(await search.isVisible(), "control is visible");
            const label = tab.locator("#input-hidden-label-preview [data-slot='label']");
            assert.equal(await label.evaluate((element) => element.getBoundingClientRect().width), 1, "label is visually hidden");
        },
    },
    {
        name: "description slot keeps its markup",
        page: "/docs/components/input/",
        async run(tab, assert) {
            const field = tab.locator("#input-slots-preview [data-component='input']");
            assert.equal(await field.locator("[data-slot='description'] a").count(), 1, "link in the description");
            const control = field.getByLabel("Password", { exact: true });
            assert.equal(await description(control), "Use 12 or more characters. Why?", "slot is linked");
        },
    },
    {
        name: "select, textarea and range share the field wiring",
        page: "/docs/components/select/",
        async run(tab, assert) {
            const select = tab.locator("#select-preview").getByRole("combobox", { name: "State", exact: true });
            assert.equal(await description(select), "Where the order ships.", "select description");
            const invalid = tab.locator("#select-states-preview").getByRole("combobox", { name: "Invalid", exact: true });
            assert.equal(await invalid.getAttribute("aria-invalid"), "true", "select aria-invalid");

            await tab.goto(new URL("/docs/components/textarea/", tab.url()).href);
            const textarea = tab.locator("#textarea-preview").getByRole("textbox", { name: "Feedback", exact: true });
            assert.equal(await description(textarea), "We read every message.", "textarea description");

            await tab.goto(new URL("/docs/components/range/", tab.url()).href);
            const range = tab.locator("#range-preview").getByRole("slider", { name: "Distance", exact: true });
            assert.equal(await description(range), "How far you're willing to travel.", "range description");
        },
    },
    {
        name: "choice description and error stay outside the accessible name",
        page: "/docs/components/choice/",
        async run(tab, assert) {
            const toggle = tab.locator("#choice-preview").getByRole("switch", { name: "Enable reminders", exact: true });
            assert.equal(await toggle.count(), 1, "named by the label alone");
            assert.equal(await description(toggle), "We send one reminder the day before.", "description");

            const terms = tab.locator("#choice-states-preview").getByRole("checkbox", { name: "I accept the terms", exact: true });
            assert.equal(await terms.getAttribute("aria-invalid"), "true", "aria-invalid");
            assert.equal(await description(terms), "Accept the terms to continue.", "error");

            const chip = tab.locator("#choice-preview [data-variant='chip']").first();
            const option = chip.locator("[data-slot='option']");
            await option.click();
            assert.ok(await chip.getByRole("radio").isChecked(), "clicking the chip selects it");
        },
    },
    {
        name: "fieldset links its group error and keeps the legend slot",
        page: "/docs/components/fieldset/",
        async run(tab, assert) {
            const group = tab.locator("#fieldset-slots-preview").getByRole("group", { name: "Topics (choose one or more)" });
            assert.equal(await group.count(), 1, "legend slot names the group");
            assert.equal(await description(group), "Choose at least one topic.", "group error");
            assert.ok(await group.evaluate((element) => element.hasAttribute("data-invalid")), "data-invalid");

            const plain = tab.locator("#fieldset-basic-preview fieldset");
            assert.equal(await plain.getAttribute("id"), null, "no generated ID without a description or error");
        },
    },
];
