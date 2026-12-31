import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pageNames, pageHtml } from "./pages.mjs";
import { dirname } from "node:path";

mkdirSync("preview", { recursive: true });
for (const page of pageNames) {
	const source = readFileSync(`src/pages/${page}`, "utf8");
	writeFileSync(`preview/${page}`, pageHtml(source));
}

for (const file of [
	"reviews/index.html",
	"reviews/viewer.js",
	"assets/images/portfolio.jpg",
	"assets/app.js",
	"assets/app.css",
	"assets/docs/resume.pdf",
	"assets/images/portrait.webp",
	"assets/images/chai.svg",
	"assets/images/roam-cover.jpg",
	"assets/video/roam-tour.webm",
]) {
	const output = `preview/${file}`;
	mkdirSync(dirname(output), { recursive: true });
	copyFileSync(file, output);
}
