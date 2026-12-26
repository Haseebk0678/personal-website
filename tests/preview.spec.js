const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");

test("the downloaded preview works offline", async ({ page, context }) => {
	await test.step("GIVEN the packaged site without a network connection", async () => {
		await context.setOffline(true);
		await page.goto(pathToFileURL("preview/index.html").href);
		await expect(page.locator("#board button")).toHaveCount(64);
		await expect(page.getByRole("link", { name: "Roam ↗" })).toHaveCount(0);
	});
	await test.step("WHEN a visitor follows the bookshelf link", async () => {
		await page.getByRole("link", { name: "Browse my bookshelf" }).click();
	});
	await test.step("THEN the shelf and its local styles are available", async () => {
		await expect(
			page.getByRole("button", { name: "The Song of Achilles" }),
		).toHaveCSS("writing-mode", "horizontal-tb");
		await expect(page.locator("[data-testid=reading-shelf]")).toHaveCSS(
			"display",
			"flex",
		);
	});
});

test("Roam demo plays offline", async ({ page, context }) => {
	const video = page.locator("#roam video");
	await test.step("GIVEN an offline portfolio preview", async () => {
		await context.setOffline(true);
		await page.goto(pathToFileURL("preview/index.html").href);
		await expect(video).toHaveJSProperty("paused", true);
	});
	await test.step("WHEN the visitor plays the demo", async () => {
		await video.evaluate((player) => player.play());
	});
	await test.step("THEN the local recording advances", async () => {
		await expect.poll(() => video.evaluate((player) => player.currentTime)).toBeGreaterThan(0);
	});
});
