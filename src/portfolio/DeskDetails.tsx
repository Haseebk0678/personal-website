import { useState } from "react";
const moonOffsets = [70, 21, 1, -21];
export const phaseCount = moonOffsets.length;
const stars = [
	[46, 30],
	[202, 68],
	[257, 52],
	[283, 45],
	[307, 71],
	[329, 80],
	[467, 26],
	[500, 120],
	[613, 35],
	[700, 67],
	[760, 83],
	[738, 32],
];
export function Sky({ phase, dark }: { phase: number; dark: boolean }) {
	return (
		<>
			<defs>
				<mask id="phase">
					<rect width="800" height="200" fill="white" />
					<circle cx={555 + moonOffsets[phase]} cy="65" r="29" />
				</mask>
			</defs>
			{dark ? (
				<g>
					<path
						d="M257 52L283 45 307 71 329 80 319 111 290 97 307 71"
						stroke="#f9efd799"
						fill="none"
					/>
					{stars.map(([x, y]) => (
						<circle key={x} cx={x} cy={y} r="1.8" fill="#fff4cb" />
					))}
					<circle cx="555" cy="65" r="30" mask="url(#phase)" fill="#fff3cf" />
				</g>
			) : (
				<>
					<circle cx="555" cy="65" r="40" fill="#fff3cf44" />
					<circle cx="555" cy="65" r="31" fill="#fff7d8" />
					<path
						className="cloud"
						fill="#fff9"
						d="M38 55q10-15 26-9q11-30 44-6q22-4 26 15ZM600 116q8-19 29-14q12-19 32-3q27-2 34 17Z"
					/>
					<path
						className="birds"
						stroke="#314347"
						fill="none"
						strokeWidth="2"
						d="M287 65q8 0 10 6q4-8 12-7M315 52q7 0 9 5q2-7 10-7"
					/>
				</>
			)}
			<path
				className="airliner"
				fill="#fff4cb"
				d="M0 80h13l-5-7h4l9 7h6q8 3 0 4h-6l-9 7H8l5-7H0Z"
			/>
			<path
				className="curtain"
				fill="#f6e4ca55"
				d="M800 0H730Q807 121 739 245H800Z"
			/>
			<path fill="#fff5" d="M800 0H758Q812 146 764 245H800Z" />
		</>
	);
}
const pours = ["full", "half full", "empty"];
export function Chai() {
	const [cup, setCup] = useState(0);
	const empty = cup === pours.length - 1;
	return (
		<button
			type="button"
			className="tea"
			data-hint={empty ? "Refill" : "Sip"}
			aria-label={empty ? "Refill chai" : "Sip chai"}
			title={pours[cup]}
			onClick={() => setCup((cup + 1) % pours.length)}
		>
			<svg aria-hidden="true" viewBox="0 0 32 32">
				<g strokeLinecap="round" strokeWidth="2" fill="none">
					{!empty && (
						<path
							className="steam"
							d="M10 9C6 6 13 6 10 3M17 9C13 6 20 6 17 3"
							stroke="#ffefcf"
						/>
					)}
					<g stroke="#203e34">
						<path d="M22 14H26C32 14 29 23 22 22M4 28H25" />
						<path d="M4 14Q4 26 14 26T24 14" fill="#f6ba68" />
						<ellipse cx="14" cy="14" rx="10" ry="3" fill="#fff2cf" />
						{!empty && (
							<ellipse
								cx="14"
								cy="14"
								rx={cup ? 5 : 9}
								ry={cup ? 1 : 2}
								fill="#914d2a"
								stroke="none"
							/>
						)}
					</g>
				</g>
			</svg>
		</button>
	);
}
