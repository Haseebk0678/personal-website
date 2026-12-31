import { copyFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

for (const file of [
	"index.html",
	"404.html",
	"assets/images/portfolio.jpg",
	"books.html",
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
