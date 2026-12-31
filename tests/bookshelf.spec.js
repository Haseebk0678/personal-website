const { AxeBuilder } = require("@axe-core/playwright");
const { test, expect } = require("./fixtures");
const recommendations = [
	{
		title: "The Secret History",
		character: "Richard Papen",
		details: /penguinrandomhouse\.com\/books\/176619\//,
	},
	{
		title: "The Song of Achilles",
		character: "Patroclus",
		details: /madelinemiller\.com\/the-song-of-achilles\//,
	},
];
for (const { title, character, details } of recommendations) {
	test(title, async ({ page }) => {
		const spine = page.getByRole("button", { name: title });
		const dialog = page.getByRole("dialog", { name: title });
		await test.step("GIVEN the portfolio is open", async () => {
			await page.goto("/");
		});
		await test.step("WHEN a spine is selected", async () => {
			await spine.click();
		});
		await test.step("THEN the illustrated book separates its synopsis from personal notes", async () => {
			await expect(dialog.locator(".book-cover .cover-art")).toBeVisible();
			await expect(dialog.locator(".synopsis")).toContainText(character);
			await expect(
				dialog.getByRole("link", { name: "Book details" }),
			).toHaveAttribute("href", details);
			await expect(
				dialog.getByRole("heading", { name: "My thoughts" }),
			).toBeVisible();
			await expect(dialog.locator(".thoughts")).toHaveText("To be added");
			await expect(
				dialog.getByRole("button", { name: "Put back" }),
			).toBeInViewport({ ratio: 1 });
		});
		await test.step("WHEN the book is returned", async () => {
			await dialog.getByText("Put back").click();
		});
		await test.step("THEN the spine is back on the shelf", async () => {
			await expect(dialog).toBeHidden();
			await expect(spine).toBeVisible();
		});
	});
}

test("dedicated bookshelf supports keyboard reading", async ({
	page,
}, info) => {
	const publicTitles = recommendations.map((book) => book.title);
	await test.step("GIVEN a first visit before any chess move", async () => {
		await page.goto("/");
		await expect(
			page.locator("#books .shelf > div > button:visible"),
		).toHaveText(publicTitles);
		await expect(page.locator("#books")).not.toContainText("Ready Player One");
	});
	await test.step("WHEN Books is selected", async () => {
		await page.getByRole("link", { name: "Books", exact: true }).click();
	});
	const cover = page.getByRole("button", { name: "The Secret History" });
	await test.step("THEN only the public recommendations appear", async () => {
		await expect(page).toHaveURL(/books\.html$/);
		await expect(
			page.locator(
				"[data-testid=reading-shelf] > div > button:visible .book-title",
			),
		).toHaveText(publicTitles);
		await expect(page.locator(".shelf").getByRole("button")).toHaveCount(
			publicTitles.length,
		);
		await expect(page.locator("#board")).toHaveCount(0);
		await expect(page.locator("#bonus")).toHaveCount(0);
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBe(true);
		const scan = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
			.analyze();
		expect(scan.violations.map((v) => v.id)).toEqual([]);
		await page.screenshot({
			path: info.outputPath(`books-${info.project.name}.png`),
			fullPage: true,
		});
	});
	await test.step("WHEN Enter opens a cover", async () => {
		await cover.press("Enter");
	});
	await test.step("THEN the book opens", async () => {
		await expect(page.getByRole("dialog")).toBeVisible();
	});
	await test.step("WHEN Escape returns the book", async () => {
		await page.keyboard.press("Escape");
	});
	await test.step("THEN focus returns to the cover", async () => {
		await expect(cover).toBeFocused();
	});
});

test("the night reader is accessible and can be dismissed from the backdrop", async ({
	page,
}) => {
	const cover = page.getByRole("button", { name: "The Song of Achilles" });
	const dialog = page.getByRole("dialog");
	await test.step("GIVEN the reading room in night mode", async () => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/books.html");
		await page.getByRole("switch", { name: "Night mode" }).click();
	});
	await test.step("WHEN a reader opens the second volume", () => cover.click());
	await test.step("THEN the spread fits and passes the accessibility checks", async () => {
		await expect(dialog).toBeInViewport({ ratio: 1 });
		expect(
			await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
		).toBe(true);
		const scan = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
			.analyze();
		expect(scan.violations.map((v) => v.id)).toEqual([]);
	});
	await test.step("WHEN the reader clicks outside the pages", async () => {
		const box = await dialog.boundingBox();
		await page.mouse.click(box.x / 2, box.y / 2);
	});
	await test.step("THEN the reader is back at the same cover", async () => {
		await expect(dialog).toBeHidden();
		await expect(cover).toBeFocused();
	});
});

test("the book actions and employer controls fit in landscape", async ({
	page,
}) => {
	const landscapePhone = { width: 667, height: 375 };
	await test.step("GIVEN a short landscape screen", async () => {
		await page.setViewportSize(landscapePhone);
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/");
	});
	await test.step("WHEN opening the first book", () =>
		page.getByRole("button", { name: "The Secret History" }).click());
	await test.step("THEN the reader can save or put back the book without scrolling", async () => {
		for (const name of ["Save bookmark", "Put back"]) {
			await expect(page.getByRole("button", { name })).toBeInViewport({
				ratio: 1,
			});
		}
	});
	await test.step("WHEN the visitor returns the book and browses the timeline", async () => {
		await page.getByRole("button", { name: "Put back" }).click();
		await page.getByRole("link", { name: "Explore my work" }).click();
		await page
			.getByRole("link", { name: "Next role, Haven Technologies" })
			.click();
	});
	await test.step("THEN both arrows stay in view above the active employer", async () => {
		const controls = page.getByRole("navigation", {
			name: "Experience timeline",
		});
		await expect(controls).toBeInViewport({ ratio: 1 });
		const employer = page.getByRole("heading", { name: "Haven Technologies" });
		const box = await controls.boundingBox();
		const title = page.getByRole("heading", {
			name: "Experience",
			exact: true,
		});
		expect((await title.boundingBox()).x).toBeLessThan(box.x);
		expect((await employer.boundingBox()).y).toBeGreaterThan(
			box.y + box.height,
		);
	});
});
