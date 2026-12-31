const { test, expect } = require("../fixtures");
const { AxeBuilder } = require("@axe-core/playwright");

test("the day and night switch works across the portfolio and reading room", async ({
	page,
}) => {
	const scene = page.locator("[data-scene]");
	const toggle = page.getByRole("switch", { name: "Night mode" });
	await test.step("GIVEN a first visit in day mode", async () => {
		await page.goto("/");
		await expect(toggle).not.toBeChecked();
		await expect(scene).toHaveAttribute("data-scene", "day");
	});
	await test.step("WHEN the visitor enables night mode with the keyboard", () =>
		toggle.press("Space"));
	await test.step("THEN the night sky appears and the moon responds", async () => {
		await expect(toggle).toBeChecked();
		await expect(scene).toHaveAttribute("data-scene", "night");
		const mask = page.locator("#phase circle");
		const start = await mask.getAttribute("cx");
		await page.getByRole("button", { name: "Change moon phase" }).click();
		await expect(mask).not.toHaveAttribute("cx", start);
		const result = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa"])
			.analyze();
		expect(
			result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
		).toEqual([]);
	});
	await test.step("WHEN the visitor opens Books", async () => {
		await page.getByRole("link", { name: "Books", exact: true }).click();
	});
	await test.step("THEN the reading room opens in night mode", async () => {
		await expect(toggle).toBeChecked();
		await expect(scene).toHaveAttribute("data-scene", "night");
	});
	await test.step("WHEN the visitor switches back to day and goes home", async () => {
		await toggle.click();
		await expect(scene).toHaveAttribute("data-scene", "day");
		await page.getByRole("link", { name: /Haseeb Khan/ }).click();
	});
	await test.step("THEN day mode is remembered", async () => {
		await expect(toggle).not.toBeChecked();
		await expect(scene).toHaveAttribute("data-scene", "day");
	});
});

test("the lamp and dial never change the page or sky", async ({ page }) => {
	const toggle = page.getByRole("switch", { name: "Night mode" });
	const dial = page.getByRole("slider", { name: "Lamp brightness" });
	const lamp = page.getByRole("button", { name: "Desk lamp" });
	const moon = page.getByRole("button", { name: "Change moon phase" });
	const scene = page.locator("[data-scene]");
	const glow = page.locator('ellipse[fill="url(#lamp)"]');
	await test.step("GIVEN a lit desk in daylight", async () => {
		await page.goto("/");
		await expect(lamp).toHaveAttribute("aria-pressed", "true");
	});
	await test.step("WHEN the lamp is turned off", () => lamp.click());
	await test.step("THEN only the desk light goes out", async () => {
		await expect(glow).toHaveAttribute("opacity", "0");
		await expect(scene).toHaveAttribute("data-scene", "day");
		await expect(toggle).not.toBeChecked();
		await expect(moon).toBeHidden();
	});
	await test.step("WHEN night mode is enabled", () => toggle.click());
	await test.step("THEN the moon appears and the lamp stays off", async () => {
		await expect(moon).toBeVisible();
		await expect(lamp).toHaveAttribute("aria-pressed", "false");
	});
	await test.step("WHEN the dial is turned to maximum", () =>
		dial.press("End"));
	await test.step("THEN the desk lights up and night mode persists", async () => {
		await expect(glow).toHaveAttribute("opacity", "1");
		await expect(scene).toHaveAttribute("data-scene", "night");
		await expect(moon).toBeVisible();
		await page.reload();
		await expect(toggle).toBeChecked();
		await expect(moon).toBeVisible();
	});
});

test("portrait, chai and motion controls are reversible", async ({ page }) => {
	await test.step("GIVEN a desk in daylight", async () => {
		await page.goto("/");
	});
	const photo = page.getByRole("button", { name: /^Flip (photo|back)$/ });
	await test.step("WHEN the portrait is turned over", () => photo.click());
	await test.step("THEN a note gives a puzzle hint", async () => {
		await expect(photo).toHaveAccessibleDescription(/chessboard/);
		await expect(photo).toHaveAttribute("aria-pressed", "true");
		await photo.click();
		await expect(photo).toHaveAttribute("aria-pressed", "false");
	});
	await test.step("WHEN the cup is emptied and motion paused", async () => {
		const sip = page.getByRole("button", { name: "Sip chai" });
		await sip.click();
		await sip.click();
		await page.getByText("Pause motion").click();
	});
	await test.step("THEN the visitor can refill and resume", async () => {
		await expect(page.locator(".steam")).toHaveCount(0);
		await page.getByRole("button", { name: "Refill chai" }).click();
		await expect(page.locator(".steam")).toBeVisible();
		await expect(page.locator(".night")).toHaveAttribute("data-paused", "true");
		await page.getByText("Resume motion").click();
		await expect(page.locator(".night")).toHaveAttribute(
			"data-paused",
			"false",
		);
	});
});

test("the featured project plays on demand", async ({ page }) => {
	const video = page.locator("#roam video");
	await test.step("GIVEN Roam comes before the older projects", async () => {
		await page.goto("/");
		await expect(page.locator("#projects > :first-child")).toHaveAttribute(
			"id",
			"roam",
		);
		await expect(video).toHaveJSProperty("paused", true);
	});
	await test.step("WHEN the project scrolls into view", () =>
		video.scrollIntoViewIfNeeded());
	await test.step("THEN the lazy preview appears before the video plays", async () => {
		const cover = page.locator("#roam .screen img");
		await expect(cover).toHaveAttribute("loading", "lazy");
		await expect(cover).toHaveAttribute("fetchpriority", "low");
		await expect
			.poll(() => cover.evaluate((image) => image.naturalWidth))
			.toBeGreaterThan(0);
		await expect(video).toHaveJSProperty("paused", true);
	});
	await test.step("WHEN the featured play button is selected", () =>
		page.getByRole("button", { name: /Play walkthrough/ }).click());
	await test.step("THEN the local video plays with controls", async () => {
		await expect(video).toHaveJSProperty("paused", false);
		await expect(video).toHaveJSProperty("controls", true);
		await expect(page.locator("#roam .screen img")).toHaveCount(0);
	});
});

test("the career drawing tracks the visible employer", async ({ page }) => {
	const drawing = page.locator("svg.flow");
	await test.step("GIVEN the work timeline", async () => {
		await page.goto("/");
	});
	for (const [company, diagram] of Object.entries({
		Bloomberg: "Financial data",
		"Haven Technologies": "API structure",
		"CVS Aetna": "Risk decisions",
		"Haven Life": "Connected systems",
	})) {
		await test.step(`WHEN ${company} reaches the reading position`, async () => {
			await page
				.getByRole("heading", { name: company })
				.evaluate((el) =>
					el.scrollIntoView({ block: "start", behavior: "instant" }),
				);
		});
		await test.step("THEN the marker and drawing match the employer", async () => {
			await expect(drawing).toHaveAttribute("data-diagram", diagram);
			await expect(page.locator(".timeline [data-active=true] h3")).toHaveText(
				company,
			);
		});
	}
});

test("the timeline can be browsed in either direction", async ({ page }) => {
	const controls = page.getByRole("navigation", {
		name: "Experience timeline",
	});
	await test.step("GIVEN the first employer on the timeline", async () => {
		await page.goto("/#work");
		await expect(controls.getByLabel("Previous role")).toBeDisabled();
	});
	for (const company of ["Haven Technologies", "CVS Aetna", "Haven Life"]) {
		await test.step("WHEN the next role is selected", async () => {
			await controls
				.getByRole("link", { name: `Next role, ${company}` })
				.click();
		});
		await test.step("THEN the employer, drawing and controls all fit", async () => {
			const active = page.locator(".timeline [data-active=true]");
			await expect(active).toBeFocused();
			await expect(active.locator("h3")).toHaveText(company);
			await expect(active.locator("h3")).toBeInViewport({ ratio: 1 });
			await expect(page.locator("#work .index")).toBeInViewport({ ratio: 1 });
		});
	}
	await test.step("WHEN going back from the final role by keyboard", async () => {
		await expect(controls.getByLabel("Next role")).toBeDisabled();
		await controls
			.getByRole("link", { name: "Previous role, CVS Aetna" })
			.press("Enter");
	});
	await test.step("THEN the previous employer is active and linked", async () => {
		await expect(page).toHaveURL(/#cvs-aetna$/);
		await expect(page.locator("#cvs-aetna")).toHaveAttribute(
			"data-active",
			"true",
		);
		await expect(
			controls.getByRole("link", { name: "Next role, Haven Life" }),
		).toBeVisible();
	});
});

test("portrait map holds keyboard focus and returns it on dismissal", async ({
	page,
}) => {
	const launch = page.getByText("Unfold me");
	await test.step("GIVEN an open site map", async () => {
		await page.goto("/");
		await launch.click();
	});
	await test.step("WHEN tabbing beyond Chess", async () => {
		await page.getByRole("link", { name: /04.*Chess/ }).focus();
		await page.keyboard.press("Tab");
	});
	await test.step("THEN focus cannot move to the background", async () => {
		await expect(page.getByText("Full résumé")).not.toBeFocused();
		await page.keyboard.press("Escape");
		await expect(page.getByRole("button", { name: "Unfold me" })).toBeFocused();
	});
});

test("a ribbon opens the correct volume", async ({ page }) => {
	const title = "The Secret History";
	await test.step("GIVEN the reading room", async () => {
		await page.goto("/books.html");
	});
	await test.step("WHEN the ribbon is pulled down", async () => {
		const ribbon = page.getByRole("button", { name: title }).locator(".ribbon");
		await ribbon.scrollIntoViewIfNeeded();
		const box = await ribbon.boundingBox();
		const center = box.x + box.width / 2;
		await page.mouse.move(center, box.y + box.height / 2);
		await page.mouse.down();
		await page.mouse.move(center, box.y + box.height * 2);
		await page.mouse.up();
	});
	await test.step("THEN the book opens", () =>
		expect(page.getByRole("dialog", { name: title })).toBeVisible());
});

test("city depth responds to the desk alone and respects reduced motion", async ({
	page,
}) => {
	const desk = page.locator(".night");
	const skyline = desk.locator(".buildings");
	await test.step("GIVEN the desk with motion enabled", async () => {
		await page.emulateMedia({ reducedMotion: "no-preference" });
		await page.goto("/");
		await desk.scrollIntoViewIfNeeded();
	});
	await test.step("WHEN a pointer moves toward the left edge", async () => {
		const box = await desk.boundingBox();
		const leftQuarter = box.width / 4;
		await desk.hover({ position: { x: leftQuarter, y: box.height / 2 } });
	});
	await test.step("THEN the background shifts", async () => {
		await expect
			.poll(() =>
				skyline.evaluate(
					(el) => new DOMMatrix(getComputedStyle(el).transform).m41,
				),
			)
			.toBeGreaterThan(0);
	});
	await test.step("WHEN reduced motion is enabled", () =>
		page.emulateMedia({ reducedMotion: "reduce" }));
	await test.step("THEN the sky and paper are still", async () => {
		await expect(skyline).toHaveCSS("transform", "none");
		await page.getByRole("button", { name: "Fold paper plane" }).click();
		await expect(page.locator(".paper svg")).toHaveCSS(
			"animation-name",
			"none",
		);
	});
});

test("visitors can find the résumé and turn the portrait from its caption", async ({
	page,
}) => {
	const portrait = page.getByRole("button", { name: /^Flip (photo|back)$/ });
	const actions = page.locator(".hero-actions");
	await test.step("GIVEN the introduction at phone and desktop widths", async () => {
		await page.goto("/");
		await expect(actions.getByRole("link", { name: /Résumé/ })).toHaveAttribute(
			"href",
			await page
				.getByText("Full résumé", { exact: false })
				.getAttribute("href"),
		);
		await expect(page.locator(".postmark")).toBeVisible();
		await expect(page.locator(".hero h1")).toBeInViewport();
	});
	await test.step("WHEN the flip caption is clicked", () =>
		portrait.getByText("Flip photo").click());
	await test.step("THEN the postcard is readable and the caption offers a return", async () => {
		await expect(portrait).toHaveAccessibleDescription(/chessboard/);
		await expect(portrait.getByText("Flip back")).toBeVisible();
	});
	await test.step("WHEN the caption is clicked again", () =>
		portrait.getByText("Flip back").click());
	await test.step("THEN the original photo returns", async () => {
		await expect(portrait).toHaveAttribute("aria-pressed", "false");
		await expect(portrait.getByText("Flip photo")).toBeVisible();
	});
});

test("desk labels reveal actions and the About links reach the right objects", async ({
	page,
}) => {
	const paper = page.getByRole("button", { name: "Fold paper plane" });
	const desk = page.locator("#desk");
	const labels = page.getByRole("button", { name: /labels/ });
	const visibility = () =>
		desk
			.locator("[data-hint]:visible")
			.evaluateAll((items) =>
				items.map((item) => getComputedStyle(item, "::after").visibility),
			);
	await test.step("GIVEN a desk in night mode", async () => {
		await page.goto("/");
		await page.getByRole("switch", { name: "Night mode" }).click();
		await expect(labels).toHaveAttribute("aria-expanded", "false");
	});
	await test.step("WHEN the visitor shows the labels", () => labels.click());
	await test.step("THEN every interactive object has a visible hint", async () => {
		await expect(labels).toHaveAttribute("aria-expanded", "true");
		const controls = desk.locator('button:visible, a, [role="slider"]');
		expect(await visibility()).toEqual(
			Array(await controls.count()).fill("visible"),
		);
	});
	await test.step("WHEN the visitor hides the labels and follows the origami link", async () => {
		await labels.click();
		await page.locator("#about").getByRole("link", { name: "origami" }).click();
	});
	await test.step("THEN the paper is ready for a keyboard fold", async () => {
		await expect(labels).toHaveAttribute("aria-expanded", "false");
		await expect(paper).toBeFocused();
		await expect(paper).toBeInViewport();
		await page.keyboard.press("Enter");
		await expect(paper).toHaveAttribute("aria-pressed", "true");
		await expect(paper).toHaveAttribute("data-hint", "Unfold");
	});
	await test.step("WHEN reading is selected", () =>
		page.locator("#about").getByRole("link", { name: "reading" }).click());
	await test.step("THEN the reading room opens", () =>
		expect(page).toHaveURL(/books\.html$/));
});
