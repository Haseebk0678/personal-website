import { useRef, useState } from "react";

function Postmark() {
	return (
		<svg className="postmark" aria-hidden="true" viewBox="0 0 112 112">
			<g stroke="currentColor" fill="none">
				<circle cx="56" cy="56" r="53" strokeWidth="2" />
				<circle cx="56" cy="56" r="49" />
				<circle cx="56" cy="56" r="33" />
				<path id="postmark-city" d="M18 56a38 38 0 0 1 76 0" stroke="none" />
				<path id="postmark-state" d="M11 56a45 45 0 0 0 90 0" stroke="none" />
				<path d="M31 72h50M39 77h34M48 81h16" strokeWidth="1.5" />
			</g>
			<g fill="currentColor" textAnchor="middle">
				<text>
					<textPath href="#postmark-city" startOffset="50%">
						BROOKLYN
					</textPath>
				</text>
				<text>
					<textPath href="#postmark-state" startOffset="50%">
						NEW YORK
					</textPath>
				</text>
				<circle cx="15" cy="56" r="2.5" />
				<circle cx="97" cy="56" r="2.5" />
				<path d="M29 68V54h6v5h3V46h7v12h3V46h3v-5h3l2-13 2 13h3v5h3v12h4V49l5-7 4 7v9h6v10Z" />
			</g>
		</svg>
	);
}

export function Portrait() {
	const [back, flip] = useState(false);
	return (
		<div className="portrait">
			<span className="photo-sheet">
				<img
					aria-hidden={back}
					src="assets/images/portrait.webp"
					alt="Haseeb Khan"
					width="800"
					height="800"
					fetchPriority="high"
				/>
				<span className="postcard" id="photo-note" aria-hidden={!back}>
					Hello from Brooklyn!
					<br />
					There’s a little surprise on the chessboard.<i>— Haseeb</i>
				</span>
			</span>
			<Postmark />
			<button
				type="button"
				className="flip"
				aria-pressed={back}
				aria-describedby={back ? "photo-note" : undefined}
				onClick={() => flip(!back)}
			>
				<span className="flip-caption">
					{back ? "Flip back" : "Flip photo"}
					<svg
						aria-hidden="true"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.6"
					>
						<path d="M19 8a8 8 0 1 0 .5 7M19 2v6h-6" />
					</svg>
				</span>
			</button>
		</div>
	);
}

export function Roam() {
	const video = useRef<HTMLVideoElement>(null);
	const [started, setStarted] = useState(false);
	const [error, setError] = useState(false);
	return (
		<div className="roam" id="roam">
			<div>
				<small>Featured project</small>
				<h2>
					<i>Roam</i>
				</h2>
				<p id="roam-description">
					I built Roam to find trips that fit my budget and days off. Follow a
					search for Japan, from comparing return fares to finding a long
					weekend.
				</p>
				<p className="stack">React · TypeScript · Python</p>
				<a href="assets/video/roam-tour.webm" download>
					Download walkthrough ↓
				</a>
			</div>
			<div className="demo">
				<div className="browser-bar" aria-hidden="true">
					<i />
					Roam · Trip planner
				</div>
				<div className="screen">
					<video
						ref={video}
						controls={started || error}
						muted
						playsInline
						preload="none"
						aria-label="Roam dashboard walkthrough"
						aria-describedby="roam-description"
						src="assets/video/roam-tour.webm"
						onPlay={() => setStarted(true)}
						onEnded={() => setStarted(false)}
						onError={() => setError(true)}
					/>
					{!started && !error && (
						<>
							<img
								src="assets/images/roam-cover.jpg"
								loading="lazy"
								fetchPriority="low"
								width="1366"
								height="850"
								alt=""
							/>
							<button
								type="button"
								className="play"
								onClick={() =>
									video.current
										?.play()
										.then(() => video.current?.focus())
										.catch(() => setError(true))
								}
							>
								▶ Play walkthrough
							</button>
						</>
					)}
				</div>
				<div className="caption">
					{error
						? "Playback unavailable. Download the walkthrough to watch it."
						: "Silent walkthrough · Sample fares"}
				</div>
			</div>
		</div>
	);
}
