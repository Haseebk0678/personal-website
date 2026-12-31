import { useCallback, useRef, useState } from "react";

type Point = [number, number, number];
type Face = { id: string; points: Point[]; shade: number };
const length = 140;
const sheet: Face[] = [
	{
		id: "sheet",
		points: [
			[0, 0, 0],
			[50, 0, 0],
			[50, length, 0],
			[0, length, 0],
		],
		shade: 0,
	},
];
const pi = Math.PI;
const duration = 11;

// Resolve a point along and across the crease, then rotate only the
// across-crease component and height. Both sides share the same hinge.
function rotate([x, y, z]: Point, slope: number, angle: number): Point {
	const scale = Math.hypot(1, slope);
	const across = (x - slope * y) / scale;
	const distance = across * Math.cos(angle) - z * Math.sin(angle);
	const shift = (distance - across) / scale;
	return [
		x + shift,
		y - shift * slope,
		across * Math.sin(angle) + z * Math.cos(angle),
	];
}

// Each new crease is made with the preceding layers pressed flat.
function fold(faces: Face[], slope: number, angle: number) {
	if (angle === 0) return faces;
	const base: Face[] = [],
		flaps: Face[] = [];
	for (const face of faces) {
		const inside: Point[] = [],
			outside: Point[] = [];
		face.points.forEach(([x, y], i) => {
			const [u, v] = face.points[(i + 1) % face.points.length];
			const a = x - slope * y,
				b = u - slope * v;
			if (a <= 0) inside.push([x, y, 0]);
			if (a >= 0) outside.push([x, y, 0]);
			if (a * b < 0) {
				const t = a / (a - b);
				const hit: Point = [x + t * (u - x), y + t * (v - y), 0];
				inside.push(hit);
				outside.push(hit);
			}
		});
		if (inside.length >= 3) base.push({ ...face, points: inside });
		if (outside.length >= 3)
			flaps.push({
				id: `${face.id}-fold${slope}`,
				points: outside.map((point) => rotate(point, slope, angle)),
				shade: face.shade - 6 * Math.sin(Math.abs(angle) / 2),
			});
	}
	return angle < 0
		? flaps.reverse().concat(base)
		: base.concat(flaps.reverse());
}

function frameAt(time: number) {
	const phase = (start: number) => {
		const t = Math.max(0, Math.min(1, (time - start) / 0.9));
		return (1 - Math.cos(pi * t)) / 2;
	};
	const body = phase(6);
	const spread = phase(9);
	const yaw = 0.56 * phase(5.75) - 0.29 * phase(9.5);
	const pitch = 0.21 + 0.16 * body;
	const faces: Face[] = [];
	// A rectangular sheet, mirrored across its long center crease.
	for (const side of time < 2 ? [-1, 1] : [1, -1]) {
		const delay = side === 1 ? 0 : 1;
		const center = side === 1 ? pi * (phase(0) - phase(1)) : 0;
		const corners = fold(sheet, 1, pi * phase(2 + delay));
		// Bisect the 45 degree angle to bring the diagonal edge to center.
		const nose = fold(corners, Math.tan(pi / 8), pi * phase(4 + delay));
		// Fold each wing back against the body, then lift both into a shallow V.
		const wing = pi * phase(7 + delay) - spread * (pi / 2 + 0.13);
		const layers = fold(nose, 12 / length, -wing);
		for (const layer of layers) {
			const points = layer.points.map((point): Point => {
				const [width, y, z] = rotate(point, 0, center + (body * pi) / 2);
				const [x, , height] = rotate([side * width, y, z], 0, -yaw);
				return [
					x,
					70 + (y - 70) * Math.cos(pitch) - height * Math.sin(pitch),
					height,
				];
			});
			const [a, b, c] = points;
			const area =
				(b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
			faces.push({
				id: side + layer.id,
				points,
				shade: layer.shade + side * body * 5 + (area * side < 0 ? 8 : 0),
			});
		}
	}
	return { faces, turn: phase(10) * 56 };
}

const foldStepMs = 460;
export function PaperPlane() {
	const [folded, setFolded] = useState(false);
	const [time, setTime] = useState(0);
	const frame = useRef(0);
	const attach = useCallback(
		() => () => cancelAnimationFrame(frame.current),
		[],
	);
	function toggle() {
		cancelAnimationFrame(frame.current);
		const target = folded ? 0 : duration;
		setFolded(!folded);
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setTime(target);
			return;
		}
		const then = performance.now();
		const steps = Math.abs(target - time);
		function tick(now: number) {
			const distance = Math.min(steps, Math.max(0, now - then) / foldStepMs);
			setTime(
				distance === steps
					? target
					: time + Math.sign(target - time) * distance,
			);
			if (distance < steps) frame.current = requestAnimationFrame(tick);
		}
		frame.current = requestAnimationFrame(tick);
	}
	const { faces, turn } = frameAt(time);
	return (
		<button
			ref={attach}
			type="button"
			id="origami"
			className="paper"
			data-hint={folded ? "Unfold" : "Fold"}
			aria-label="Fold paper plane"
			aria-pressed={folded}
			onClick={toggle}
		>
			<svg
				data-folding={time !== (folded ? duration : 0)}
				viewBox="-80 -10 160 160"
				aria-hidden="true"
			>
				<g transform={`rotate(${turn} 0 70)`}>
					{faces.map(({ id, points, shade }) => (
						<polygon
							key={id}
							points={points.map(([x, y]) => `${x},${y}`).join(" ")}
							fill={`hsl(14 92% ${61 + shade}%)`}
							stroke="#972b18"
							strokeWidth=".65"
							strokeLinejoin="round"
						/>
					))}
				</g>
			</svg>
		</button>
	);
}
