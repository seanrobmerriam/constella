const page = "/docs/components/form/";
const endpoint = "**/docs/components/form/example-endpoint/";

async function submit(tab) {
    const form = tab.locator("#form-enhanced-example");
    await form.getByRole("textbox", { name: "Email" }).fill("person@example.com");
    await form.getByRole("button", { name: "Subscribe" }).click();
    return form;
}

async function waitForState(form, state) {
    await form.and(form.page().locator(`[data-state="${state}"]`)).waitFor({ timeout: 5000 });
}

export default [
    {
        name: "200 shows the success slot, and data-form-reset restores the fields",
        page,
        async run(tab, assert) {
            await tab.route(endpoint, (route) => route.fulfill({ status: 200, body: "ok" }));
            const form = await submit(tab);
            await waitForState(form, "success");
            const status = form.getByRole("status");
            assert.ok((await status.textContent()).includes("Thanks, you are subscribed."), "success slot content");
            assert.equal(await form.locator('[data-slot="fields"]').isHidden(), true, "fields hidden");

            await status.getByRole("button", { name: "Subscribe another address" }).click();
            await waitForState(form, "idle");
            assert.equal(await form.locator('[data-slot="fields"]').isVisible(), true, "fields shown again");
            assert.equal(await form.getByRole("textbox", { name: "Email" }).inputValue(), "", "fields reset");
            assert.equal(await status.textContent(), "", "success cleared");
        },
    },
    {
        name: "303 redirect navigates to the final URL",
        page,
        async run(tab, assert, origin) {
            await tab.route(endpoint, (route) =>
                route.fulfill({ status: 303, headers: { location: `${origin}/docs/components/button/` } }));
            await submit(tab);
            await tab.waitForURL(`${origin}/docs/components/button/`, { timeout: 5000 });
            assert.ok(true, "navigated");
        },
    },
    {
        name: "422 shows the error message and keeps the input",
        page,
        async run(tab, assert) {
            await tab.route(endpoint, (route) => route.fulfill({ status: 422, body: "invalid" }));
            const form = await submit(tab);
            await waitForState(form, "error");
            assert.equal(await form.getByRole("alert").textContent(), "This could not be sent. Please try again.", "error message");
            assert.equal(await form.getByRole("textbox", { name: "Email" }).inputValue(), "person@example.com", "input kept");
        },
    },
    {
        name: "network error shows the error message",
        page,
        async run(tab, assert) {
            await tab.route(endpoint, (route) => route.abort("failed"));
            const form = await submit(tab);
            await waitForState(form, "error");
            assert.ok((await form.getByRole("alert").textContent()).length > 0, "error shown");
        },
    },
    {
        name: "preventDefault on ui-form:success skips the default UI",
        page,
        async run(tab, assert) {
            await tab.route(endpoint, (route) => route.fulfill({ status: 200, body: "ok" }));
            await tab.evaluate(() => {
                const form = document.querySelector("#form-enhanced-example");
                form.addEventListener("ui-form:success", (event) => {
                    event.preventDefault();
                    form.dataset.handled = String(event.detail.response.status);
                });
            });
            const form = await submit(tab);
            await waitForState(form, "success");
            assert.equal(await form.getAttribute("data-handled"), "200", "listener received the response");
            assert.equal(await form.getByRole("status").textContent(), "", "no success content");
            assert.equal(await form.locator('[data-slot="fields"]').isVisible(), true, "fields still shown");
        },
    },
    {
        name: "enhance={false} submits natively",
        page,
        async run(tab, assert) {
            let posted = false;
            await tab.route("**/docs/components/form/native-endpoint/", (route) => {
                posted = route.request().method() === "POST";
                return route.fulfill({ status: 200, contentType: "text/html", body: "<p>Native response</p>" });
            });
            const form = tab.locator("#form-native-example");
            assert.equal(await form.locator('[data-slot="success"]').count(), 0, "no feedback regions");
            await form.getByRole("textbox").fill("person@example.com");
            await form.getByRole("button").click();
            await tab.getByText("Native response").waitFor({ timeout: 5000 });
            assert.ok(posted, "browser posted the form");
        },
    },
];
