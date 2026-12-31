const { test, expect } = require("../fixtures");
const { readFile, writeFile } = require("node:fs/promises");
const { spawnSync } = require("node:child_process");

test("the desk illustration matches the approved layout", async ({ page }) => {
	await test.step("GIVEN a still desktop or phone scene", async () => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/");
		// Align the crop to a pixel boundary regardless of the preceding text's line height.
		await page.locator("#desk").evaluate((desk) => {
			const { top } = desk.getBoundingClientRect();
			desk.style.top = `${Math.round(top) - top}px`;
		});
	});
	for (const scene of ["day", "night"]) {
		await test.step(`WHEN the desk is viewed in ${scene} mode`, async () => {
			if (scene === "night")
				await page.getByRole("switch", { name: "Night mode" }).click();
			await expect(page.locator("[data-scene]")).toHaveAttribute(
				"data-scene",
				scene,
			);
		});
		await test.step("THEN the skyline and desk objects keep their positions", async () => {
			// Allow minor differences in SVG antialiasing across platforms.
			const renderingTolerance = 0.005;
			await expect(page.locator(".night")).toHaveScreenshot(
				`desk-${scene}.png`,
				{
					maxDiffPixelRatio: renderingTolerance,
				},
			);
		});
	}
});

test("shared pages advertise a local card and a missing page has a way home", async ({
	page,
	request,
}) => {
	const home = "https://haseebk0678.github.io/personal-website/";
	await test.step("GIVEN a packaged portfolio", async () => {
		await page.goto("/");
	});
	for (const path of ["index.html", "books.html"]) {
		await test.step(`WHEN the link to ${path} is shared`, () =>
			page.goto(path));
		await test.step("THEN its preview image is available", async () => {
			const sharedPage =
				path === "index.html" ? home : new URL(path, home).href;
			await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
				"content",
				sharedPage,
			);
			const image = await page
				.locator('meta[property="og:image"]')
				.getAttribute("content");
			expect(image).toBe(new URL("assets/images/portfolio.jpg", home).href);
			const response = await request.get(image.slice(home.length));
			expect(response.headers()["content-type"]).toContain("image/jpeg");
		});
	}
	await test.step("WHEN the 404 page opens", () => page.goto("/404.html"));
	await test.step("THEN its link returns to the public portfolio", () =>
		expect(page.getByRole("link")).toHaveAttribute("href", home));
});

test("the review viewer isolates the submitted site and routes its reading room", async ({
	page,
}) => {
	const gitShaLength = 40;
	const commit = "a".repeat(gitShaLength);
	await test.step("GIVEN a review of the built files at a pinned revision", async () => {
		await page.route(
			`https://raw.githubusercontent.com/Haseebk0678/personal-website/${commit}/**`,
			async (route) => {
				const filename = new URL(route.request().url()).pathname.split(
					`/${commit}/`,
				)[1];
				await route.fulfill({
					body: await readFile(filename),
					headers: { "Access-Control-Allow-Origin": "*" },
				});
			},
		);
		await page.goto("/reviews/?commit=main");
		await expect(page.getByRole("status")).toContainText("pull request");
	});
	const frame = page.frameLocator("iframe");
	await test.step("WHEN the commit link is opened", () =>
		page.goto(`/reviews/?commit=${commit}`));
	await test.step("THEN the app runs in a sandbox without the production origin", async () => {
		await expect(page.locator("iframe")).toHaveAttribute(
			"sandbox",
			"allow-scripts",
		);
		await expect(frame.getByRole("heading", { name: /Haseeb/ })).toBeVisible();
	});
	await test.step("WHEN Books is selected", () =>
		frame.getByRole("link", { name: "Books", exact: true }).click());
	await test.step("THEN the bookshelf opens inside the preview", () =>
		expect(
			frame.getByRole("button", { name: "The Secret History" }),
		).toBeVisible());
});

test("the performance check reports the threshold and rejects regressions", async () => {
	const report = test.info().outputPath("lighthouse.json");
	const summary = test.info().outputPath("summary.md");
	const minimum = 85;
	const percent = 100;
	for (const points of [minimum, minimum - 1]) {
		await test.step(`GIVEN a mobile performance score of ${points}`, async () => {
			const performance = { score: points / percent };
			await writeFile(report, JSON.stringify({ categories: { performance } }));
		});
		const result = await test.step("WHEN CI reads the Lighthouse report", () =>
			spawnSync(process.execPath, ["scripts/ci/performance.mjs", report], {
				encoding: "utf8",
				env: { GITHUB_STEP_SUMMARY: summary },
			}));
		await test.step("THEN the summary includes the score and only passing builds continue", async () => {
			expect(await readFile(summary, "utf8")).toContain(`${points}/${percent}`);
			if (points >= minimum) expect(result.status).toBe(0);
			else {
				expect(result.status).not.toBe(0);
				expect(result.stderr).toContain(`Performance below ${minimum}`);
			}
		});
	}
});

test("the browser discovers the portrait in the initial HTML", async ({
	page,
}) => {
	const photos = [];
	await test.step("GIVEN a fresh browser loading the homepage", async () => {
		page.on("request", (request) => {
			if (request.url().endsWith("/portrait.webp")) photos.push(request.url());
		});
	});
	const html = await test.step("WHEN the portfolio opens", async () => {
		const response = await page.goto("/");
		return response.text();
	});
	await test.step("THEN the HTML preloads the displayed photo and the browser fetches it once", async () => {
		const portrait = page.locator(".portrait img");
		const source = await portrait.getAttribute("src");
		const preload = await page.evaluate((markup) => {
			const initial = new DOMParser().parseFromString(markup, "text/html");
			return initial
				.querySelector('link[rel="preload"][as="image"][fetchpriority="high"]')
				?.getAttribute("href");
		}, html);
		expect(preload).toBe(source);
		expect(photos).toEqual([new URL(source, page.url()).href]);
	});
});

test("development and packaged pages keep the public URLs", async ({
	request,
}) => {
	const routes = {
		"/": "index.html",
		"/index.html": "index.html",
		"/books.html": "books.html",
		"/404.html": "404.html",
	};
	const dev =
		await test.step("GIVEN the Vite server and built portfolio", async () => {
			const { createServer } = await import("vite");
			const server = await createServer({
				server: { host: "127.0.0.1", port: 0, open: false },
				logLevel: "error",
			});
			await server.listen();
			return server;
		});
	try {
		for (const [route, file] of Object.entries(routes)) {
			const pages =
				await test.step(`WHEN visiting ${route} on both servers`, async () => {
					const responses = await Promise.all([
						request.get(route),
						request.get(new URL(route, dev.resolvedUrls.local[0]).href),
					]);
					for (const response of responses) expect(response.status()).toBe(200);
					return Promise.all(responses.map((response) => response.text()));
				});
			await test.step("THEN the correct document is served without Jekyll front matter", async () => {
				const source = await readFile(`src/pages/${file}`, "utf8");
				expect(source).toContain(`permalink: /${file}`);
				const title = source.match(/<title>.*<\/title>/)[0];
				for (const html of pages) {
					expect(html).toMatch(/^<!DOCTYPE html>/i);
					expect(html).toContain(title);
				}
				const [built, development] = pages;
				expect(built).toBe(await readFile(`preview/${file}`, "utf8"));
				if (file !== "404.html") {
					expect(development).toContain('src="/src/main.tsx"');
					expect(built).toContain('src="assets/app.js"');
				}
			});
		}
	} finally {
		await dev.close();
	}
});
