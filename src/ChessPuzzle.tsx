import { useState, useRef, useLayoutEffect } from "react";
import "./portfolio/chess.css";

const initial: Record<string, string> = {
	e1: "♖",
	g1: "♔",
	g8: "♚",
	f7: "♟",
	g7: "♟",
	h7: "♟",
};
const names: Record<string, string> = {
	"♖": "white rook",
	"♔": "white king",
	"♚": "black king",
	"♟": "black pawn",
};
// Legal first moves for this fixed mate-in-one position.
const moves: Record<string, string[]> = {
	e1: "a1 b1 c1 d1 f1 e2 e3 e4 e5 e6 e7 e8".split(" "),
	g1: "f1 f2 g2 h2 h1".split(" "),
};

const files = Array.from("abcdefgh");
const ranks = files.map((_, row) => String(files.length - row));
const squares = ranks.flatMap((rank) => files.map((file) => file + rank));
const dragThresholdPx = 5;
const shellMessages = [
	"The shell cracked! Two more hits.",
	"One more hit!",
	"Nice, you found the secret Easter egg!",
];
const shakeMs = 180;
const arrows: Record<string, [number, number]> = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
};

function Piece({ piece }: { piece: string }) {
	const white = piece === "♖" || piece === "♔";
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 40 40"
			className={white ? "drag white-piece" : "black-piece"}
		>
			{piece === "♖" ? (
				<path d="M7 5h6v6h4V5h6v6h4V5h6v11l-5 4v9l4 3v4H8v-4l4-3v-9l-5-4z M8 16h24 M12 20h16 M12 29h16 M9 32h22" />
			) : piece === "♟" ? (
				<path d="M8 35v-3q0-3 4-5c-4-6-1-11 4-13a6 6 0 1 1 8 0c5 2 8 7 4 13q4 2 4 5v3Z" />
			) : (
				<>
					<path d="M20 3v10 M15 7h10 M10 27C-1 15 9 10 16 16Q20 7 24 16C31 10 41 15 30 27L32 35Q20 38 8 35Z" />
					<path
						d="M16 16l4 8 4-8 M10 27Q20 23 30 27 M9 31Q20 27 31 31"
						fill="none"
						stroke={white ? undefined : "#eee1bc"}
					/>
				</>
			)}
		</svg>
	);
}

export default function ChessPuzzle({
	onReward,
}: {
	onReward: (egg: HTMLButtonElement | null) => void;
}) {
	const [selected, select] = useState("");
	const [position, setPosition] = useState(initial);
	const [message, setMessage] = useState("");
	const [hits, setHits] = useState(0);
	const drag = useRef<{
		cell: HTMLButtonElement;
		x: number;
		y: number;
		id: number;
		moving?: boolean;
	} | null>(null);
	const egg = useRef<HTMLButtonElement>(null);
	const reward = useRef<HTMLAnchorElement>(null);
	const solved = position.e8 === "♖";
	const done = position !== initial;
	const cracked = hits === shellMessages.length;
	useLayoutEffect(() => {
		if (solved)
			(cracked ? reward : egg).current?.focus({ preventScroll: true });
	}, [solved, cracked]);

	function play(square: string) {
		if (done) return;
		if (moves[square]) {
			select(square);
			const piece = names[initial[square]];
			setMessage(
				`${piece[0].toUpperCase()}${piece.slice(1)} selected. Choose a marked square.`,
			);
		} else if (moves[selected]?.includes(square)) {
			setPosition({
				...initial,
				[selected]: "",
				[square]: initial[selected],
			});
			select("");
			setMessage(
				square === "e8"
					? "Re8# — checkmate! Crack the egg."
					: "No checkmate. Reset to try another move.",
			);
		} else
			setMessage(
				selected ? "Choose a marked square." : "Pick a white piece first.",
			);
	}
	function navigate(
		event: React.KeyboardEvent<HTMLButtonElement>,
		square: string,
	) {
		const board = event.currentTarget.parentElement;
		const focusSquare = (id: string) =>
			board?.querySelector<HTMLButtonElement>(`[data-square="${id}"]`)?.focus();
		if (event.key === "Escape" && selected) {
			focusSquare(selected);
			select("");
			setMessage("");
			return;
		}
		const direction = arrows[event.key];
		if (!direction || event.altKey || event.metaKey || event.ctrlKey) return;
		event.preventDefault();
		const [dx, dy] = direction;
		let file = files.indexOf(square[0]) + dx;
		let rank = ranks.indexOf(square[1]) + dy;
		// Skip unavailable cells and stop at the edge of this rank or file.
		while (files[file] && ranks[rank]) {
			const next = files[file] + ranks[rank];
			if (moves[next] || moves[selected]?.includes(next)) {
				focusSquare(next);
				return;
			}
			file += dx;
			rank += dy;
		}
	}
	function start(event: React.PointerEvent<HTMLButtonElement>) {
		if (event.button !== 0 || drag.current) return;
		event.preventDefault();
		const cell = event.currentTarget;
		play(cell.dataset.square || "");
		cell.setPointerCapture(event.pointerId);
		drag.current = {
			cell,
			x: event.clientX,
			y: event.clientY,
			id: event.pointerId,
		};
	}
	function move(event: React.PointerEvent) {
		const current = drag.current;
		if (current?.id !== event.pointerId) return;
		const dx = event.clientX - current.x,
			dy = event.clientY - current.y;
		if (Math.hypot(dx, dy) > dragThresholdPx) current.moving = true;
		if (current.moving)
			(current.cell.firstElementChild as SVGElement).style.transform =
				`translate(${dx}px,${dy}px)`;
	}
	function release(event: React.PointerEvent) {
		const current = drag.current;
		if (current?.id !== event.pointerId) return;
		drag.current = null;
		(current.cell.firstElementChild as SVGElement).style.transform = "";
		if (!current.moving || event.type !== "pointerup") return;
		const target = document.elementFromPoint(event.clientX, event.clientY);
		if (
			target instanceof HTMLButtonElement &&
			target.classList.contains("target")
		)
			play(target.dataset.square || "");
	}
	function reset() {
		select("");
		setHits(0);
		setPosition(initial);
		setMessage("");
		onReward(null);
	}
	function hit() {
		if (!egg.current) return;
		const next = hits + 1;
		setHits(next);
		setMessage(shellMessages[hits]);
		if (next === shellMessages.length) {
			for (const animation of egg.current.getAnimations()) animation.cancel();
			onReward(egg.current);
		} else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
			egg.current.animate(
				{ rotate: ["0deg", "-9deg", "7deg", "-3deg", "0deg"] },
				shakeMs,
			);
		}
	}
	return (
		<section id="chess">
			<div>
				<h2>
					Mate in <i>one.</i>
				</h2>
				<p id="result" role="status">
					{message || (
						<>
							<span className="tap-help">
								White to move. Drag a piece or tap it, then choose a square.
							</span>
							<span className="board-help">
								White to move. Use arrows to move, Enter to select and Esc to
								cancel.
							</span>
						</>
					)}
				</p>
				<a id="reward" href="#books" ref={reward} hidden={!cracked}>
					See the secret book ↗
				</a>
				<div className="puzzle-actions">
					<button
						type="button"
						disabled={done}
						onClick={() =>
							setMessage(
								"Try the rook. The black king can’t get past its pawns.",
							)
						}
					>
						Hint
					</button>
					<button type="button" id="reset" onClick={reset}>
						Reset puzzle
					</button>
				</div>
			</div>
			<div className="puzzle">
				<div className="ranks" aria-hidden="true">
					{ranks.map((rank) => (
						<span key={rank}>{rank}</span>
					))}
				</div>
				<div className="files" aria-hidden="true">
					{files.map((file) => (
						<span key={file}>{file}</span>
					))}
				</div>
				<fieldset
					id="board"
					aria-describedby="result"
					aria-label="Chess puzzle"
					onPointerMove={move}
					onPointerUp={release}
					onLostPointerCapture={release}
				>
					{squares.map((square, i) => {
						const piece = position[square];
						const movable = !done && Boolean(moves[square]);
						const target = moves[selected]?.includes(square);
						const classes = [
							(i + Math.floor(i / files.length)) % 2 && "dark",
							movable && "piece",
							selected === square && "selected",
							target && "target",
						]
							.filter(Boolean)
							.join(" ");
						return (
							<button
								key={square}
								type="button"
								data-square={square}
								className={classes}
								aria-label={[square, names[piece]].filter(Boolean).join(" ")}
								aria-pressed={movable ? selected === square : undefined}
								disabled={done || Boolean(piece && !movable)}
								onKeyDown={(event) => navigate(event, square)}
								tabIndex={movable || target ? 0 : -1}
								onPointerDown={movable ? start : undefined}
								onClick={(event) => {
									if (!movable || event.detail === 0) play(square);
								}}
							>
								{piece && <Piece piece={piece} />}
							</button>
						);
					})}
				</fieldset>
				<button
					type="button"
					id="egg"
					ref={egg}
					onClick={hit}
					hidden={!solved}
					disabled={cracked}
					data-hits={hits}
					className={cracked ? "cracked" : ""}
					aria-label="Crack the egg"
				>
					<span aria-hidden="true"></span>
					<span aria-hidden="true"></span>
					<svg aria-hidden="true" viewBox="0 0 76 98">
						<path d="M3 55L23 41 42 53 M23 41L27 31 21 26" />
						<path d="M42 53L55 39 73 48 M42 53L37 66 45 74 41 83 M55 39L51 28 57 21" />
					</svg>
					<strong>Crack the egg</strong>
				</button>
			</div>
		</section>
	);
}
