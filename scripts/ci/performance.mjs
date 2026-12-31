import { readFileSync, appendFileSync } from "node:fs";

const report = JSON.parse(readFileSync(process.argv[2], "utf8"));
const minimumScore = 0.85;
const score = report.categories.performance.score;
if (typeof score !== "number" || report.runtimeError)
	throw new Error("Lighthouse could not measure the portfolio");
const result = `Lighthouse mobile performance: ${Math.round(score * 100)}/100`;
console.log(result);
if (process.env.GITHUB_STEP_SUMMARY)
	appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${result}\n`);
if (score < minimumScore)
	throw new Error(`Performance below ${minimumScore * 100}/100`);
