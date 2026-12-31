import { useRef } from "react";
import { BookArt, type Volume } from "./catalog";

export function Bookmark({ book }: { book: Volume }) {
	const artwork = useRef<SVGSVGElement>(null);
	function download() {
		if (!artwork.current) return;
		const svg = new XMLSerializer().serializeToString(artwork.current);
		const link = document.createElement("a");
		link.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
		link.download = `${book.title.toLowerCase().replaceAll(" ", "-")}-bookmark.svg`;
		link.click();
	}
	const lineBreak = book.title.lastIndexOf(" ");
	return (
		<>
			<button
				className="bookmark"
				type="button"
				onClick={download}
				title="Print at 2 × 6 inches (SVG)"
			>
				<svg
					viewBox="0 0 18 22"
					width="15"
					height="19"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.6"
					aria-hidden="true"
				>
					<path d="M2 1h14v19l-7-5-7 5Z" />
				</svg>
				Save bookmark
			</button>
			<div hidden>
				<svg
					ref={artwork}
					width="2in"
					height="6in"
					viewBox="0 0 200 600"
					color={book.foil}
					fill="currentColor"
					fontFamily="Georgia,serif"
					textAnchor="middle"
				>
					<title>
						{book.title} by {book.author}
					</title>
					<rect width="200" height="600" fill={book.cloth} />
					<path
						d="M9 9h182v582H9zM15 30q15 0 15-15h140q0 15 15 15v540q-15 0-15 15H30q0-15-15-15Z"
						fill="none"
						stroke="currentColor"
					/>
					<path d="m100 43 5 12 12 5-12 5-5 12-5-12-12-5 12-5Z" />
					<text x="100" y="135" fontSize="25">
						{book.title.slice(0, lineBreak)}
					</text>
					<text x="100" y="165" fontSize="25">
						{book.title.slice(lineBreak + 1)}
					</text>
					<svg aria-hidden="true" x="20" y="220" width="160" height="150">
						<BookArt book={book} />
					</svg>
					<text x="100" y="423" fontSize="18" fontStyle="italic">
						{book.author}
					</text>
					<path
						d="M54 475h92M78 512l44-17-12 30-15-10 27-20-34 16Z"
						stroke="currentColor"
						fill="none"
					/>
					<text
						x="100"
						y="555"
						fontSize="10"
						letterSpacing="1"
						fontFamily="monospace"
					>
						HASEEB’S BOOKSHELF
					</text>
				</svg>
			</div>
		</>
	);
}
