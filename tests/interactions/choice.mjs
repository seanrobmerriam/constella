export default [
    {
        name: "toggle is a switch that Space turns on and off",
        page: "/docs/components/choice/",
        async run(tab, assert) {
            const toggle = tab.locator("#choice-variants-preview").getByRole("switch", { name: "Enable reminders" });
            assert.equal(await toggle.count(), 1, "switch role");
            assert.equal(await toggle.isChecked(), false, "starts off");
            await toggle.focus();
            await tab.keyboard.press("Space");
            assert.equal(await toggle.isChecked(), true, "Space turns it on");
            await tab.keyboard.press("Space");
            assert.equal(await toggle.isChecked(), false, "Space turns it off");
            const checkbox = tab.locator("#choice-variants-preview").getByRole("checkbox", { name: "Email me a receipt" });
            assert.equal(await checkbox.count(), 1, "default variant stays a checkbox");
        },
    },
];
