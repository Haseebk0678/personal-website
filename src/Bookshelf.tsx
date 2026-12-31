import { ShelfArt } from "./portfolio/ShelfArt";
import { ThemeSwitch, useTheme } from "./portfolio/Theme";
import styles from "./Library.module.css";
import { animate } from "motion/mini";
import { useLayoutEffect, useRef, useState } from "react";
import { BookArt, books, type Volume } from "./books/catalog";
import { Bookmark } from "./books/Bookmark";
import "./books/reader.css";

function Cover({ book }: { book: Volume }) {
	return (
		<>
			<span className="book-title">{book.title}</span>
			<BookArt book={book} />
			<em>{book.author}</em>
		</>
	);
}

const coverTurnSeconds = 0.55;
const coverLiftPixels = 30;

function Book({
	book,
	bonusRef,
	hidden,
	facing = false,
}: {
	book: Volume;
	bonusRef?: React.RefObject<HTMLDivElement | null>;
	hidden: boolean;
	facing?: boolean;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	if (hidden) return null;

	function open(event: React.MouseEvent<HTMLButtonElement>) {
		const spine = event.currentTarget;
		const reader = dialog.current;
		if (!reader) return;
		const start = spine.getBoundingClientRect();
		reader.showModal();
		const cover = reader.querySelector<HTMLElement>(".book-cover");
		if (!cover) return;
		const end = cover.getBoundingClientRect();
		const dx = start.left + start.width / 2 - end.right;
		const dy = start.top + start.height / 2 - end.top - end.height / 2;
		if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
			animate(
				cover,
				{
					transform: [
						`translate(${dx}px,${dy}px) perspective(900px) rotateY(-78deg)`,
						`translate(${dx / 2}px,${dy / 2 - coverLiftPixels}px) perspective(900px) rotateY(-55deg)`,
						"translate(0,0) perspective(900px) rotateY(0)",
					],
				},
				{ duration: coverTurnSeconds, ease: "easeOut" },
			);
		}
	}
	return (
		<div
			ref={bonusRef}
			id={book.secret ? "bonus" : undefined}
			style={
				{ "--cloth": book.cloth, "--gold": book.foil } as React.CSSProperties
			}
		>
			<button type="button" aria-haspopup="dialog" onClick={open}>
				{facing ? <Cover book={book} /> : book.title}
				<span
					className="ribbon"
					aria-hidden="true"
					onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
					onPointerMove={(e) => {
						const ribbon = e.currentTarget;
						if (!ribbon.hasPointerCapture(e.pointerId)) return;
						const bounds = ribbon.getBoundingClientRect();
						if (e.clientY > bounds.bottom) {
							ribbon.releasePointerCapture(e.pointerId);
							ribbon.closest("button")?.click();
						}
					}}
				/>
			</button>
			<dialog ref={dialog} aria-label={book.title} closedby="any">
				<div className="book-cover">
					<Cover book={book} />
				</div>
				<div className="page">
					<span className="genre">{book.genre}</span>
					<p className="synopsis">{book.synopsis}</p>
					<a href={book.url} target="_blank" rel="noreferrer">
						Book details ↗
					</a>
					<h3>My thoughts</h3>
					<p className="thoughts">To be added</p>
				</div>
				<form method="dialog">
					<Bookmark book={book} />
					<button type="submit">Put back</button>
				</form>
			</dialog>
		</div>
	);
}
// Animate the actual spine in document coordinates so it stays aligned as the page scrolls.
function flyToShelf(
	square: HTMLElement,
	bonus: HTMLElement,
	onFinish: () => void,
) {
	const start = square.getBoundingClientRect();
	const end = bonus.getBoundingClientRect();
	const x = start.left + start.width / 2 - end.left - end.width / 2;
	const y = start.top + start.height / 2 - end.top - end.height / 2;
	const pose = (dx: number, dy: number, angle: number, scale: number) =>
		`translate(${dx}px,${dy}px) rotate(${angle}deg) scale(${scale})`;

	const flight = bonus.animate(
		[
			{ transform: pose(x, y, -20, 0.05), offset: 0 },
			{ transform: pose(x, y - 45, -14, 0.38), offset: 0.2 },
			{ transform: pose(x * 0.55 + 36, y * 0.55 - 68, 9, 0.78), offset: 0.52 },
			{ transform: pose(0, -20, -3, 1), offset: 0.84 },
			{ transform: pose(0, 0, 0, 1), offset: 0.94 },
			{ transform: pose(0, -5, 0, 1), offset: 0.97 },
			{ transform: pose(0, 0, 0, 1) },
		],
		{ duration: 1550, easing: "ease-in-out" },
	);
	bonus.classList.add("flying");
	const follow = setTimeout(() => {
		if (end.top < 0 || end.bottom > innerHeight) {
			document
				.querySelector(".shelf")
				?.scrollIntoView({ behavior: "smooth", block: "center" });
		}
	}, 410);
	function finish() {
		clearTimeout(follow);
		bonus.classList.remove("flying");
	}
	flight.onfinish = () => {
		finish();
		onFinish();
	};
	return () => {
		flight.onfinish = null;
		flight.cancel();
		finish();
	};
}

export function readUnlock() {
	try {
		return localStorage.getItem("portfolio.egg.cracked") === "yes";
	} catch {
		return false;
	}
}
export default function Bookshelf({
	reward,
	unlocked,
}: {
	reward: HTMLButtonElement | null;
	unlocked: boolean;
}) {
	const bonus = useRef<HTMLDivElement>(null);
	const [discovered, setDiscovered] = useState(false);
	useLayoutEffect(() => {
		if (!reward || !bonus.current) {
			setDiscovered(false);
			return;
		}
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setDiscovered(true);
			return;
		}
		return flyToShelf(reward, bonus.current, () => setDiscovered(true));
	}, [reward]);
	return (
		<section id="books">
			<div>
				<h2>
					Favorite <i>books.</i>
				</h2>
				<p>
					<a className="library-link" href="books.html">
						Browse my bookshelf ↗
					</a>
				</p>
				{discovered && (
					<p id="discovery">
						Nice, you found the secret Easter egg! My third book recommendation
						is <i>Ready Player One</i>. (If you’ve read it, the Easter egg will
						make more sense.)
					</p>
				)}
			</div>
			<div className="shelf">
				<ShelfArt />
				{books.map((book) => (
					<Book
						key={book.title}
						book={book}
						bonusRef={book.secret ? bonus : undefined}
						hidden={!!book.secret && !unlocked}
					/>
				))}
			</div>
		</section>
	);
}

export function Library() {
	const unlocked = readUnlock();
	const { theme, toggle } = useTheme();
	return (
		<main data-scene={theme} className={styles.library}>
			<nav aria-label="Bookshelf navigation">
				<a href="index.html">← Haseeb Khan</a>
				<i>Reading room</i>
				<ThemeSwitch theme={theme} toggle={toggle} />
			</nav>
			<h1>
				My <i>bookshelf.</i>
			</h1>
			<p>Pick a book to open it.</p>
			<div
				data-testid="reading-shelf"
				className={`shelf ${styles.displayShelf}`}
			>
				{books.map((book) => (
					<Book
						key={book.title}
						book={book}
						facing
						hidden={!!book.secret && !unlocked}
					/>
				))}
			</div>
		</main>
	);
}
