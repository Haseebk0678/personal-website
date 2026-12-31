import { useSyncExternalStore } from "react";

import "./career.css";

// Each role has a drawing in the same coordinate system as the other roles.
const centerY = 105;
const strandsPerSide = 12,
	strandCount = 2 * strandsPerSide + 1;
const data = Array.from({ length: strandCount }, (_, i) => {
	const n = i - strandsPerSide;
	return `M8 ${centerY + n * 2} C110 ${centerY + n * 14} 120 ${centerY - n * 13} 185 105 S290 ${centerY + n * 7} 342 105`;
});
const lanes = [25, 65, 105, 145, 185];
const roles = [
	{
		id: "bloomberg",
		company: "Bloomberg",
		position: "Software engineer",
		dates: "Mar 2024 – present",
		description: (
			<ul className="impact">
				<li>
					<strong>Database migration.</strong> I led a Cassandra schema
					migration with no downtime. The change cut p99 read latency by 92% on
					the client-facing table.
				</li>
				<li>
					<strong>API performance.</strong> I batched requests and ran them in
					parallel, raising capacity from 500,000 to about 2 million securities
					per request.
				</li>
				<li>
					<strong>Search indexing.</strong> I grouped Solr updates into batches
					so the system could process two to three times as many updates per
					second.
				</li>
			</ul>
		),
		label: "Financial data",
		paths: data,
		nodes: [
			[113, 105],
			[185, 105],
			[342, 105],
		],
	},
	{
		id: "haven-technologies",
		company: "Haven Technologies",
		position: "Full-stack developer intern",
		dates: "Jun – Aug 2022",
		description: (
			<p>
				I split a REST endpoint into smaller components, cutting response time
				by about 13%.
			</p>
		),
		label: "API structure",
		paths: lanes.map(
			(y) =>
				`M15 105 H55 C95 105 80 ${y} 120 ${y} H240 C280 ${y} 265 105 305 105 H345`,
		),
		nodes: lanes.map((y) => [180, y]),
	},
	{
		id: "cvs-aetna",
		company: "CVS Aetna",
		position: "Software engineering intern",
		dates: "Jan 2022",
		description: (
			<p>
				I built a Python risk engine that reduced false high-priority alerts by
				about 40%.
			</p>
		),
		label: "Risk decisions",
		paths: [15, 45, 75, 105, 135, 165, 195].map(
			(y) => `M18 105 H72 L132 ${y < centerY ? 51 : 159} H181 L250 ${y} H338`,
		),
		nodes: [
			[72, 105],
			[181, 51],
			[181, 159],
		],
	},
	{
		id: "haven-life",
		company: "Haven Life",
		position: "Full-stack software engineering intern",
		dates: "Jan 2021",
		description: (
			<p>
				I connected our onboarding site to an API so new hire information stayed
				up to date automatically.
			</p>
		),
		label: "Connected systems",
		paths: lanes.map(
			(y) =>
				`M36 ${y} H76 C130 ${y} 122 ${centerY} 180 ${centerY} S230 ${210 - y} 284 ${210 - y} H324`,
		),
		nodes: lanes.flatMap((y) => [
			[36, y],
			[324, y],
		]),
	},
];
const pulseOffsetSeconds = 0.19;
function subscribeScroll(notify: () => void) {
	window.addEventListener("scroll", notify, { passive: true });
	window.addEventListener("resize", notify);
	return () => {
		window.removeEventListener("scroll", notify);
		window.removeEventListener("resize", notify);
	};
}
function currentRole() {
	const timeline = document.querySelector(".timeline");
	if (!timeline) return 0;
	// Use the same inset as the anchor links, including the sticky mobile heading.
	const inset = Math.ceil(
		Number.parseFloat(getComputedStyle(timeline).scrollMarginTop),
	);
	const rows = timeline.children;
	let active = 0;
	for (const [index, row] of Array.from(rows).entries()) {
		if (Math.round(row.getBoundingClientRect().top) > inset) break;
		active = index;
	}
	return active;
}

export function Experience() {
	const active = useSyncExternalStore(subscribeScroll, currentRole);
	const role = roles[active];
	const previous = roles[active - 1];
	const next = roles[active + 1];

	return (
		<section id="work" aria-labelledby="experience-title">
			<div className="index">
				<h2 id="experience-title">Experience</h2>
				<a className="resume" href="assets/docs/resume.pdf">
					Full résumé ↗
				</a>
				<Sculpture route={role} />
				<nav className="role-controls" aria-label="Experience timeline">
					<span className="diagram-label">
						<b>Fig. {String(active + 1).padStart(2, "0")}</b> {role.label}
					</span>
					<a
						role={previous ? undefined : "link"}
						href={previous && `#${previous.id}`}
						aria-label={
							previous ? `Previous role, ${previous.company}` : "Previous role"
						}
						aria-disabled={!previous}
					>
						↑
					</a>
					<a
						role={next ? undefined : "link"}
						href={next && `#${next.id}`}
						aria-label={next ? `Next role, ${next.company}` : "Next role"}
						aria-disabled={!next}
					>
						↓
					</a>
				</nav>
			</div>
			<div className="timeline">
				{roles.map((job, index) => (
					<div
						key={job.id}
						id={job.id}
						tabIndex={-1}
						data-active={index === active}
					>
						<h3>{job.company}</h3>
						<p className="role">
							{job.position} <span>{job.dates}</span>
						</p>
						{job.description}
					</div>
				))}
			</div>
		</section>
	);
}

function Sculpture({ route }: { route: (typeof roles)[number] }) {
	return (
		<svg
			className="flow"
			viewBox="-5 -25 370 260"
			aria-hidden="true"
			data-diagram={route.label}
		>
			<g key={route.label}>
				{route.paths.map((d, index) => (
					<g key={d} fill="none">
						<path
							d={d}
							stroke="currentColor"
							strokeOpacity=".65"
							strokeWidth={route.paths === data ? ".8" : "1.5"}
						/>
						<path
							className="pulse"
							d={d}
							pathLength="100"
							stroke="currentColor"
							strokeWidth="4"
							strokeLinecap="round"
							strokeDasharray=".25 110"
							style={{ animationDelay: `${-index * pulseOffsetSeconds}s` }}
						/>
					</g>
				))}
				{route.nodes.map(([x, y]) => (
					<circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="currentColor" />
				))}
			</g>
		</svg>
	);
}
