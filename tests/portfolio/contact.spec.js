const { test, expect } = require("../fixtures");

test("copying the address works without opening a mail application", async ({
	page,
}) => {
	const footer = page.getByRole("contentinfo");
	const copy = footer.getByRole("button", { name: "Copy email address" });
	const address = footer.locator('a[href^="mailto:"]');
	await test.step("GIVEN an isolated clipboard and a contact address", async () => {
		await page.addInitScript(() => {
			Object.defineProperty(navigator, "clipboard", {
				value: {
					writeText: async (value) => {
						window.copiedText = value;
					},
				},
			});
		});
		await page.goto("/#contact");
	});
	await test.step("WHEN the visitor copies the email", () => copy.click());
	await test.step("THEN the clipboard matches the mail link and feedback is announced", async () => {
		const copied = await page.evaluate(() => window.copiedText);
		await expect(address).toHaveText(copied);
		await expect(address).toHaveAttribute("href", `mailto:${copied}`);
		await expect(footer.getByRole("status")).toHaveText("Email copied");
	});
	await test.step("WHEN the footer plane takes the visitor back to the top", () =>
		footer.getByRole("link", { name: "Back to top" }).click());
	await test.step("THEN the main navigation is in view", () =>
		expect(page.getByRole("navigation", { name: "Main" })).toBeInViewport());
});

test("a blocked clipboard still allows manual copying", async ({ page }) => {
	await test.step("GIVEN a browser without clipboard access", async () => {
		await page.addInitScript(() => {
			Object.defineProperty(navigator, "clipboard", { value: undefined });
		});
		await page.goto("/#contact");
	});
	await test.step("WHEN copy is requested", () =>
		page.getByRole("button", { name: "Copy email address" }).press("Enter"));
	await test.step("THEN the address alone is selected for manual copying", async () => {
		const address = await page
			.locator('footer a[href^="mailto:"]')
			.textContent();
		expect(await page.evaluate(() => window.getSelection().toString())).toBe(
			address,
		);
		await expect(page.getByRole("contentinfo").getByRole("status")).toHaveText(
			"Copy the selected address",
		);
	});
});
