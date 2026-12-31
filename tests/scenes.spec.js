const { test, expect } = require("./fixtures");

test.beforeEach(async ({ page }) => {
	await test.step("GIVEN the portfolio is open", async () => {
		await page.goto("/");
	});
});

test("the portrait plane opens a keyboard accessible map", async ({ page }) => {
	const launch = page.getByRole("button", { name: "Unfold me" });
	const map = page.getByRole("navigation", { name: "Explore the portfolio" });
	await test.step("WHEN the visitor unfolds the map", async () => {
		await launch.press("Enter");
	});
	await test.step("THEN Escape closes the map", async () => {
		await expect(map).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(map).toBeHidden();
	});
	await test.step("WHEN the visitor reopens it and chooses Chess", async () => {
		await launch.click();
		await map.getByRole("link", { name: /Chess/ }).click();
	});
	await test.step("THEN the map closes and the puzzle comes into view", async () => {
		await expect(map).toBeHidden();
		await expect(page.locator("#board")).toBeInViewport();
	});
});

test("the desk sheet folds and unfolds", async ({ page }) => {
	const paper = page.getByRole("button", { name: "Fold paper plane" });
	const drawing = paper.locator("svg");
	const shape = () =>
		drawing.evaluate((svg) =>
			Array.from(svg.querySelectorAll("polygon"), (p) =>
				p.getAttribute("points"),
			),
		);
	await expect(paper).toHaveAttribute("aria-pressed", "false");
	const sheet = await shape();
	await test.step("WHEN the sheet is clicked", async () => {
		await paper.click();
	});
	await test.step("THEN the finished plane has additional folded layers", async () => {
		await expect(paper).toHaveAttribute("aria-pressed", "true");
		const reduced = await page.evaluate(
			() => matchMedia("(prefers-reduced-motion: reduce)").matches,
		);
		if (!reduced) {
			await expect(drawing).toHaveAttribute("data-folding", "true");
			await expect(drawing).toHaveCSS("animation-name", "none");
		}
		await expect
			.poll(async () => (await shape()).length)
			.toBeGreaterThan(sheet.length);
		await expect(drawing).toHaveAttribute("data-folding", "false", {
			timeout: test.info().timeout,
		});
		await expect(drawing).toHaveCSS(
			"animation-name",
			reduced ? "none" : "launch-dart",
		);
	});
	await test.step("WHEN the plane is clicked again", async () => {
		await paper.click();
	});
	await test.step("THEN the original flat sheet returns", async () => {
		await expect.poll(shape, { timeout: test.info().timeout }).toEqual(sheet);
	});
});

test("the lamp restores the selected brightness", async ({ page }) => {
	const dial = page.getByRole("slider", { name: "Lamp brightness" });
	const lamp = page.getByRole("button", { name: "Desk lamp" });
	await test.step("WHEN brightness is lowered with the keyboard", async () => {
		await dial.press("End");
		await dial.press("ArrowLeft");
	});
	const selected = await dial.getAttribute("aria-valuenow");
	await test.step("THEN the lamp can be switched off", async () => {
		expect(Number(selected)).toBeLessThan(
			Number(await dial.getAttribute("aria-valuemax")),
		);
		await lamp.click();
		await expect(dial).toHaveAttribute(
			"aria-valuenow",
			await dial.getAttribute("aria-valuemin"),
		);
	});
	await test.step("WHEN the lamp is switched back on", async () => {
		await lamp.click();
	});
	await test.step("THEN it restores the previous setting", async () => {
		await expect(dial).toHaveAttribute("aria-valuenow", selected);
	});
});

test("reversing the dial across the bottom seam never jumps to full brightness", async ({
	page,
}) => {
	const dial = page.getByRole("slider");
	const { left, right } = await test.step("GIVEN the dial is at minimum and the pointer is inside its lower left edge", async () => {
		await dial.press("Home");
		await dial.evaluate((element) =>
			element.scrollIntoView({ block: "center", behavior: "instant" }),
		);
		await expect(dial).toHaveAttribute(
			"aria-valuenow",
			await dial.getAttribute("aria-valuemin"),
		);
		const box = await dial.boundingBox();
		const centerX = box.x + box.width / 2;
		const centerY = box.y + box.height / 2;
		// Stay inside the circular hit area and outside the center dead zone.
		const radius = box.width / 2;
		const dragRadius = radius / 2;
		const diagonal = dragRadius / Math.SQRT2;
		const left = { x: centerX - diagonal, y: centerY + diagonal };
		const right = { x: centerX + diagonal, y: centerY + diagonal };
		await page.mouse.move(left.x, left.y);
		expect(await dial.evaluate((element) => element.matches(":hover"))).toBe(true);
		return { left, right };
	});
	await test.step("WHEN the dial turns counterclockwise through the seam at minimum", async () => {
		await page.mouse.down();
		await page.mouse.move(right.x, right.y);
	});
	await test.step("THEN the dial stays at its minimum", async () => {
		await expect(dial).toHaveAttribute(
			"aria-valuenow",
			await dial.getAttribute("aria-valuemin"),
		);
	});
	await test.step("WHEN the drag reverses", async () => {
		await page.mouse.move(left.x, left.y);
		await page.mouse.up();
	});
	await test.step("THEN brightness increases without jumping to maximum", async () => {
		const value = Number(await dial.getAttribute("aria-valuenow"));
		expect(value).toBeGreaterThan(
			Number(await dial.getAttribute("aria-valuemin")),
		);
		expect(value).toBeLessThan(
			Number(await dial.getAttribute("aria-valuemax")),
		);
	});
});

test("the Experience artwork fits inside its viewport", async ({ page }) => {
	const art = page.locator("svg.flow");
	await test.step("WHEN the artwork is in view", async () => {
		await art.scrollIntoViewIfNeeded();
	});
	await test.step("THEN the outer curves fit without clipping", async () => {
		const fits = await art.evaluate((svg) => {
			const frame = svg.viewBox.baseVal;
			const bounds = svg.getBBox();
			return (
				bounds.y >= frame.y &&
				bounds.y + bounds.height <= frame.y + frame.height
			);
		});
		expect(fits).toBe(true);
	});
});
