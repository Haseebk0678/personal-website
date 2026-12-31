const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");
const { readFile } = require("node:fs/promises");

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
		await page.getByRole("button", { name: /Play walkthrough/ }).click();
	});
	await test.step("THEN the local recording advances", async () => {
		await expect(video).toHaveJSProperty("controls", true);
		await expect
			.poll(() => video.evaluate((player) => player.currentTime))
			.toBeGreaterThan(0);
	});
});

test("a matching printable bookmark downloads without a connection", async ({
	page,
	context,
}) => {
	const title = "The Secret History";
	await test.step("GIVEN the offline reading room and an open book", async () => {
		await context.setOffline(true);
		await page.goto(pathToFileURL("preview/books.html").href);
		await page.getByRole("button", { name: title }).click();
	});
	const download =
		await test.step("WHEN the reader saves a bookmark", async () => {
			const saved = page.waitForEvent("download");
			await page.getByRole("button", { name: "Save bookmark" }).press("Enter");
			return saved;
		});
	await test.step("THEN the standalone print file has the selected title, size and artwork", async () => {
		expect(download.suggestedFilename()).toBe(
			"the-secret-history-bookmark.svg",
		);
		const file = await readFile(await download.path(), "utf8");
		const print = await page.evaluate((source) => {
			const svg = new DOMParser().parseFromString(
				source,
				"image/svg+xml",
			).documentElement;
			const emblem = document.querySelector(
				"dialog[open] .book-cover .cover-art",
			);
			return {
				title: svg.querySelector("title")?.textContent,
				width: svg.getAttribute("width"),
				height: svg.getAttribute("height"),
				matching: svg.querySelector(".cover-art")?.isEqualNode(emblem),
			};
		}, file);
		expect(print).toEqual({
			title: "The Secret History by Donna Tartt",
			width: "2in",
			height: "6in",
			matching: true,
		});
		await expect(page.getByRole("dialog", { name: title })).toBeVisible();
	});
});
