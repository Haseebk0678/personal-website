import { PlaneIcon } from "./portfolio/PlaneIcon";
import { PaperPlane } from "./PaperPlane";
import { useRef, useState } from "react";
import "./scenes.css";
import type { Theme } from "./portfolio/Theme";
import { Sky, Chai, phaseCount } from "./portfolio/DeskDetails";

export function PaperMap() {
	const mapRef = useRef<HTMLDialogElement>(null);
	const plane = useRef<SVGSVGElement>(null);
	return (
		<>
			<button
				type="button"
				className="launch"
				onClick={() => mapRef.current?.showModal()}
			>
				<PlaneIcon ref={plane} />
				<em>Unfold me</em>
			</button>
			<dialog
				ref={mapRef}
				id="flight-map"
				aria-label="Site map"
				closedby="any"
				onBeforeToggle={({ currentTarget: map }) => {
					if (!plane.current) return;
					const rect = plane.current.getBoundingClientRect();
					map.style.setProperty(
						"--flight-x",
						`${rect.left + rect.width / 2 - innerWidth / 2}px`,
					);
					map.style.setProperty(
						"--flight-y",
						`${rect.top + rect.height / 2 - innerHeight / 2}px`,
					);
					map.style.setProperty(
						"--plane-size",
						String(plane.current.clientWidth / Math.min(innerWidth * 0.9, 420)),
					);
				}}
			>
				<div className="map-plane" aria-hidden="true">
					<i />
					<i />
					<i />
					<i />
				</div>
				<div className="itinerary">
					<div className="map-head">
						HK / NYC · Site map
						<button
							type="button"
							aria-label="Close map"
							onClick={() => mapRef.current?.close()}
						>
							×
						</button>
					</div>
					<nav aria-label="Explore the portfolio">
						<svg
							viewBox="0 0 300 240"
							preserveAspectRatio="none"
							aria-hidden="true"
						>
							<path
								d="M24 32 C100 0 292 19 276 89 S-12 83 24 151 S242 163 276 208"
								stroke="#b54725"
								strokeWidth="1.6"
								strokeDasharray="4 5"
								fill="none"
							/>
						</svg>
						{[
							["Experience", "#work"],
							["About me", "#about"],
							["Bookshelf", "books.html"],
							["Chess", "#chess"],
						].map(([name, url], i) => (
							<a key={url} href={url} onClick={() => mapRef.current?.close()}>
								<b>0{i + 1}</b>
								{name}
							</a>
						))}
					</nav>
				</div>
			</dialog>
		</>
	);
}

const towerSpacing = 44,
	sceneWidth = 800,
	maxShift = 8;
const towerCount = Math.ceil(sceneWidth / towerSpacing) + 2;
const towers = Array.from(
	{ length: towerCount },
	(_, i) => (i - 1) * towerSpacing,
);
const horizon = 120,
	roofVariation = 85,
	roofSeed = 13;
const shadeBase = 31,
	shadeRange = 40;
const fullTurn = 360;
const halfTurn = fullTurn / 2;
const dialSweep = 270;
const maxBrightness = 100;
const degreesPerPercent = dialSweep / maxBrightness;
const defaultBrightness = 75;
const brightnessStep = 5;
const deadZoneFraction = 0.15;
export function Desk({ theme }: { theme: Theme }) {
	const [brightness, setBrightness] = useState(defaultBrightness);
	const [phase, setPhase] = useState(0);
	const [paused, setPaused] = useState(false);
	const [labels, setLabels] = useState(false);
	const previous = useRef(defaultBrightness);
	function adjust(value: number) {
		if (value > 0) previous.current = value;
		setBrightness(value);
	}
	const drag = useRef<{ angle: number | null; value: number }>({
		angle: null,
		value: 0,
	});
	function turn(e: React.PointerEvent<HTMLDivElement>) {
		const box = e.currentTarget.getBoundingClientRect();
		const x = e.clientX - box.left - box.width / 2;
		const y = e.clientY - box.top - box.height / 2;
		const dial = drag.current;
		if (Math.hypot(x, y) < box.width * deadZoneFraction) {
			dial.angle = null;
			return;
		}
		const angle = (Math.atan2(x, -y) * halfTurn) / Math.PI;
		if (dial.angle !== null) {
			// Follow the shortest arc across the -180°/180° boundary.
			const delta =
				((angle - dial.angle + fullTurn + halfTurn) % fullTurn) - halfTurn;
			dial.value = Math.max(
				0,
				Math.min(maxBrightness, dial.value + delta / degreesPerPercent),
			);
			adjust(Math.round(dial.value));
		}
		dial.angle = angle;
	}

	return (
		<>
			<div className="desk-tools">
				<span>New York · {theme}</span>
				<button
					type="button"
					aria-controls="desk"
					aria-expanded={labels}
					onClick={() => setLabels(!labels)}
				>
					{labels ? "Hide" : "Show"} labels
				</button>
				<button type="button" onClick={() => setPaused(!paused)}>
					{paused ? "Resume" : "Pause"} motion
				</button>
			</div>
			<fieldset
				id="desk"
				className="night"
				data-labels={labels}
				onPointerMove={(event) => {
					if (paused || event.pointerType !== "mouse" || event.buttons) return;
					const desk = event.currentTarget;
					const rect = desk.getBoundingClientRect();
					const position = (event.clientX - rect.left) / rect.width;
					desk.style.setProperty(
						"--shift",
						`${(1 - 2 * position) * maxShift}px`,
					);
				}}
				onPointerLeave={(event) =>
					event.currentTarget.style.removeProperty("--shift")
				}
				aria-label="My desk"
				data-paused={paused}
				style={
					{ "--intensity": brightness / maxBrightness } as React.CSSProperties
				}
			>
				<svg viewBox="0 0 800 340" aria-hidden="true">
					<defs>
						<linearGradient id="dusk" x2="0" y2="1">
							<stop className="sky-top" />
							<stop offset="1" className="sky-bottom" />
						</linearGradient>
						<radialGradient id="lamp">
							<stop stopColor="#ffc574" stopOpacity=".8" />
							<stop offset="1" stopColor="#f27b36" stopOpacity="0" />
						</radialGradient>
						<pattern
							id="windows"
							width="17"
							height="24"
							patternUnits="userSpaceOnUse"
						>
							<path fill="#ffd697" d="M3 3h4v6H3zM11 14h3v5h-3z" />
						</pattern>
					</defs>
					<rect width="800" height="340" fill="url(#dusk)" />
					<Sky phase={phase} dark={theme === "night"} />
					<g className="buildings">
						{towers.map((x) => (
							<g
								className="tower"
								key={x}
								transform={`translate(${x} ${horizon + (Math.abs(x * roofSeed) % roofVariation)})`}
							>
								<rect width="46" height="152" className="building" />
								<rect
									x="4"
									y="6"
									width="36"
									height="124"
									fill="url(#windows)"
									opacity=".48"
								/>
							</g>
						))}
					</g>
					<path
						className="skyline"
						d="M350 263V116h9V93h8V71h5l3-48 3 48h5v22h8v23h9v147ZM0 224h800v48H0zM220 0h13v240h-13zM660 0h13v240h-13z"
					/>
					<path
						className="traffic"
						d="M-40 232h8m5 0h4"
						stroke="#fff4bd"
						strokeWidth="3"
						strokeLinecap="round"
					/>
					<path fill="#644139" d="M0 242h800v98H0z" />
					<path stroke="#382836" strokeWidth="3" d="M0 265h800M0 308h800" />
					<ellipse
						opacity={brightness / maxBrightness}
						cx="160"
						cy="207"
						rx="260"
						ry="195"
						fill="url(#lamp)"
					/>
					<path
						stroke="#17172a"
						strokeWidth="12"
						fill="none"
						d="M32 260h87M70 260L32 114l86-62 35 42"
					/>
					<path
						className="shade"
						fill={`hsl(29 85% ${shadeBase + (brightness / maxBrightness) * shadeRange}%)`}
						d="M99 122q42-100 101 0Z"
					/>
				</svg>
				<button
					type="button"
					className="moon"
					data-hint="Phase"
					hidden={theme !== "night"}
					aria-label="Change moon phase"
					onClick={() => setPhase((phase + 1) % phaseCount)}
				/>
				<button
					type="button"
					className="light"
					data-hint="Lamp"
					aria-label="Desk lamp"
					aria-pressed={brightness > 0}
					onClick={() => adjust(brightness ? 0 : previous.current)}
				/>
				<div
					className="dimmer"
					data-hint="Turn"
					role="slider"
					tabIndex={0}
					aria-label="Lamp brightness"
					aria-valuemin={0}
					aria-valuemax={maxBrightness}
					aria-valuenow={brightness}
					aria-valuetext={`${brightness}%`}
					onPointerDown={(e) => {
						if (!e.isPrimary || e.button !== 0) return;
						drag.current = { angle: null, value: brightness };
						e.currentTarget.focus({ preventScroll: true });
						e.currentTarget.setPointerCapture(e.pointerId);
						turn(e);
					}}
					onPointerMove={(e) => {
						if (e.isPrimary && e.currentTarget.hasPointerCapture(e.pointerId))
							turn(e);
					}}
					onKeyDown={(e) => {
						const values: Record<string, number> = {
							Home: 0,
							End: maxBrightness,
							ArrowUp: brightness + brightnessStep,
							ArrowRight: brightness + brightnessStep,
							ArrowDown: brightness - brightnessStep,
							ArrowLeft: brightness - brightnessStep,
						};
						if (Object.hasOwn(values, e.key)) {
							e.preventDefault();
							adjust(Math.min(maxBrightness, Math.max(0, values[e.key])));
						}
					}}
				>
					<i
						style={{
							transform: `rotate(${brightness * degreesPerPercent - dialSweep / 2}deg)`,
						}}
					/>
				</div>
				<a
					href="books.html"
					className="volumes"
					data-hint="Books"
					aria-label="Visit the reading room"
				>
					<i />
					<i />
					<i />
				</a>
				<PaperPlane />
				<a href="#chess" className="tiles" data-hint="Play">
					<span className="visually-hidden">Play the chess puzzle</span>
					<svg
						viewBox="0 0 54 82"
						aria-hidden="true"
						fill="#fffaea"
						stroke="#28202a"
						strokeWidth="2.5"
						strokeLinejoin="round"
					>
						<path d="M6 4h9v9h7V4h10v9h7V4h9v18l-8 7 2 30 6 6v6h3v7H3v-7h3v-6l6-6 2-30-8-7Z" />
						<path d="M7 22h40M14 29h26M12 59h30M6 66h42M6 71h42" fill="none" />
						<path d="M34 31h4l2 26h-8Z" fill="#d5c3ad" stroke="none" />
					</svg>
				</a>
				<Chai />
			</fieldset>
		</>
	);
}
