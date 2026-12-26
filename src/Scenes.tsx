import { PaperPlane } from "./PaperPlane";
import { useRef, useState } from "react";
import "./scenes.css";

export function PaperMap() {
	const plane = useRef<SVGSVGElement>(null);
	return (
		<>
			<button type="button" className="launch" popoverTarget="flight-map">
				<svg ref={plane} viewBox="0 0 140 120" aria-hidden="true">
					<path fill="#f25332" d="M0 53L139 0 99 119 53 80 32 98 36 64Z" />
					<path fill="#992e18" d="M36 64L139 0 47 75 32 98Z" />
					<path fill="#ce3519" d="M32 98L47 75 53 80Z" />
				</svg>
				<em>Unfold me</em>
			</button>
			<div
				id="flight-map"
				popover="auto"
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
							popoverTarget="flight-map"
							popoverTargetAction="hide"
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
							<a
								key={url}
								href={url}
								onClick={(e) =>
									e.currentTarget
										.closest<HTMLElement>("[popover]")
										?.hidePopover()
								}
							>
								<b>0{i + 1}</b>
								{name}
							</a>
						))}
					</nav>
				</div>
			</div>
		</>
	);
}

const strands = Array.from({ length: 31 }, (_, i) => i - 15);
export function Sculpture() {
	return (
		<svg className="flow" viewBox="-5 -25 370 260" aria-hidden="true">
			{strands.map((n) => {
				const d = `M8 ${105 + n * 2} C110 ${105 + n * 14} 120 ${105 - n * 13} 185 105 S290 ${105 + n * 7} 342 105`;
				return (
					<g key={n}>
						<path
							d={d}
							stroke="#b34022"
							strokeOpacity=".52"
							strokeWidth=".8"
							fill="none"
						/>
						<path
							className="pulse"
							d={d}
							pathLength="100"
							stroke="#ff602c"
							strokeWidth="3"
							strokeLinecap="round"
							fill="none"
							strokeDasharray=".25 110"
							style={{ animationDelay: `${n * 0.19}s` }}
						/>
					</g>
				);
			})}
			<circle cx="342" cy="105" r="7" fill="#20201b" />
		</svg>
	);
}

const towers = Array.from({ length: 19 }, (_, i) => i * 44);
const fullTurn = 360;
const halfTurn = fullTurn / 2;
const dialSweep = 270;
const maxBrightness = 100;
const degreesPerPercent = dialSweep / maxBrightness;
const defaultBrightness = 75;
const brightnessStep = 5;
const deadZoneFraction = 0.15;
export function NightDesk() {
	const [brightness, setBrightness] = useState(defaultBrightness);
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
	const [folded, setFolded] = useState(false);
	return (
		<fieldset className="night" aria-label="My desk after hours">
			<svg viewBox="0 0 800 340" aria-hidden="true">
				<defs>
					<linearGradient id="dusk" x2="0" y2="1">
						<stop stopColor="#111933" />
						<stop offset="1" stopColor="#957698" />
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
				<circle cx="555" cy="65" r="30" fill="#fff3cf" />
				{towers.map((x) => (
					<g key={x} transform={`translate(${x} ${120 + ((x * 13) % 85)})`}>
						<rect width="46" height="152" fill="#242642" />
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
				<path
					fill="#111729"
					d="M350 263V116h9V93h8V71h5l3-48 3 48h5v22h8v23h9v147ZM0 224h800v48H0zM220 0h13v240h-13zM660 0h13v240h-13z"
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
					fill={`hsl(29 85% ${31 + brightness * 0.4}%)`}
					d="M99 122q42-100 101 0Z"
				/>
			</svg>
			<button
				type="button"
				className="light"
				aria-label="Desk lamp"
				aria-pressed={brightness > 0}
				onClick={() => adjust(brightness ? 0 : previous.current)}
			/>
			<div
				className="dimmer"
				role="slider"
				tabIndex={0}
				aria-label="Lamp brightness"
				aria-valuemin={0}
				aria-valuemax={maxBrightness}
				aria-valuenow={brightness}
				aria-valuetext={`${brightness}%`}
				title="Turn to adjust brightness"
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
				aria-label="Visit the reading room"
			>
				<i />
				<i />
				<i />
			</a>
			<button
				type="button"
				className="paper"
				aria-label="Fold paper plane"
				aria-pressed={folded}
				onClick={() => setFolded(!folded)}
			>
				<PaperPlane folded={folded} />
			</button>
			<a href="#chess" className="tiles" aria-label="Play the chess puzzle">
				<b>♜</b>
			</a>
			<a href="#contact" className="tea">
				<span className="visually-hidden">Say hello over chai</span>
				<svg
					aria-hidden="true"
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 32 32"
				>
					<g strokeLinecap="round" strokeWidth="2.4" fill="none">
						<path
							d="M10 9C6 6 13 6 10 3M17 9C13 6 20 6 17 3"
							stroke="#bc4626"
						/>
						<g stroke="#203e34">
							<path d="M22 14H26C32 14 29 23 22 22M4 28H25" />
							<path d="M4 14Q4 26 14 26T24 14" fill="#f6ba68" />
							<ellipse cx="14" cy="14" rx="10" ry="2.6" fill="#9a4c24" />
						</g>
					</g>
				</svg>
			</a>
		</fieldset>
	);
}
