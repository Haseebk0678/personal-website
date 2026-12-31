// All three emblems share a 160 × 150 drawing area on the cover and bookmark.
function Temple() {
	return (
		<>
			<path d="M20 118V72a60 60 0 0 1 120 0v46M25 114V72a55 55 0 0 1 110 0v42" />
			<path d="M38 76 80 54l42 22ZM45 80h70M44 113h72M39 117h82M32 121h96M44 126h72M64 131h32" />
			<path
				fill="currentColor"
				d="m54 72 26-13 26 13Zm-21 40q-8-8 0-33 8 25 0 33m94 0q-8-8 0-33 8 25 0 33"
			/>
			<circle cx="80" cy="39" r="9" fill="currentColor" />
			<path d="M54 39h9m-6-6 8 2m-8 10 8-2m32-4h9m-11-4 8-2m-8 10 8 2M47 53h6m-3-3v6m57-3h6m-3-3v6" />
			{[51, 65, 80, 95, 109].map((x) => (
				<path
					key={x}
					transform={`translate(${x} 0)`}
					d="M-5 84H5M-3 86v23h6V86m-8 24h10"
				/>
			))}
		</>
	);
}

function Lyre() {
	return (
		<>
			<path d="M80 130C13 122 8 58 48 29M80 130c67-8 72-72 32-101" />
			{[0, 1].map((side) => (
				<g
					key={side}
					transform={side ? "translate(160 0) scale(-1 1)" : undefined}
				>
					<path
						fill="currentColor"
						d="M38 39q1-16 18-19-5 13-18 19M29 57q-12-9-6-24 9 10 6 24m-4 19Q10 73 9 56q13 6 16 20m3 21Q11 98 7 82q15 1 21 15m13 17q-13 7-25-5 12-3 25 5m16 10q-9 13-24 5 9-9 24-5M30 62Q31 47 45 46q-2 12-15 16M27 84q-2-15 11-21 0 13-11 21m9 20q-9-11-1-23 7 12 1 23m17 16q-13-4-12-18 11 5 12 18"
					/>
					<path
						d="M80 108C38 103 66 61 50 40c25 13-4 54 30 60M80 108v10m-12 3q6-5 12-3"
						strokeWidth="2.5"
					/>
				</g>
			))}
			<path d="M54 56h52M68 56v38m6-38v42m6-42v44m6-44v42m6-42v38" />
			<path
				fill="currentColor"
				d="M80 10q1 19 14 20-13 1-14 19-1-18-14-19 13-1 14-20ZM64 18v8m-4-4h8m28-4v8m-4-4h8"
			/>
		</>
	);
}

function Key() {
	return (
		<>
			<path d="M22 85V62h6V46h10V34h14V24h16v-6h24v6h16v10h14v12h10v16h6v23M11 95h138M8 102h144M4 113h152M4 128h152M16 140l38-45m-6 45 19-45m13 45V95m32 45L93 95m51 45-38-45" />
			<path
				fill="currentColor"
				fillRule="evenodd"
				d="M49 88V74h7v-7h7v-7h8V44h8v-8h24v8h8v24h-8v8H79v7H69v-7h-6v12Zm40-31h10V47H89Z"
			/>
			<path
				d="M37 62h12m-6-6v12m70 15h12m-6-6v12M56 41h6m-3-3v6"
				strokeWidth="3"
			/>
		</>
	);
}

export const books = [
	{
		title: "The Secret History",
		author: "Donna Tartt",
		genre: "Dark academia",
		synopsis:
			"At a small college in Vermont, Richard Papen finds his way into a tight circle of classics students. Then one of them dies.",
		url: "https://www.penguinrandomhouse.com/books/176619/the-secret-history-by-donna-tartt/9781400031702/",
		emblem: Temple,
		cloth: "#203e34",
		foil: "#ffedb3",
	},
	{
		title: "The Song of Achilles",
		author: "Madeline Miller",
		genre: "Greek mythology",
		synopsis:
			"Patroclus tells the story of the boy he fell in love with, long before the world knew Achilles as the hero of Troy.",
		url: "https://madelinemiller.com/the-song-of-achilles/",
		emblem: Lyre,
		cloth: "#802f20",
		foil: "#ffe1a1",
	},
	{
		title: "Ready Player One",
		author: "Ernest Cline",
		genre: "Science fiction",
		synopsis:
			"The creator of a virtual world leaves his fortune to whoever finds a hidden Easter egg. Wade Watts has a lead.",
		url: "https://www.penguinrandomhouse.com/books/209887/ready-player-one-by-ernest-cline/",
		emblem: Key,
		cloth: "#20203c",
		foil: "#8df9d8",
		secret: true,
	},
];
export type Volume = (typeof books)[number];

export function BookArt({ book }: { book: Volume }) {
	return (
		<svg
			className="cover-art"
			viewBox="0 0 160 150"
			aria-hidden="true"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinejoin="round"
		>
			<book.emblem />
		</svg>
	);
}
