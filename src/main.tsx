import { Contact } from "./portfolio/Contact";
import { PaperMap, Desk } from "./Scenes";
import "./style.css";
import "./portfolio/portfolio.css";
import { Experience } from "./portfolio/Career";
import { Portrait, Roam } from "./portfolio/Featured";
import { ThemeSwitch, useTheme } from "./portfolio/Theme";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import Bookshelf, { Library, readUnlock } from "./Bookshelf";
import ChessPuzzle from "./ChessPuzzle";

function Portfolio() {
	const { theme, toggle } = useTheme();
	const [reward, setReward] = useState<HTMLButtonElement | null>(null);
	const [unlocked, setUnlocked] = useState(readUnlock);
	function updateReward(egg: HTMLButtonElement | null) {
		setReward(egg);
		if (!egg) return;
		setUnlocked(true);
		try {
			localStorage.setItem("portfolio.egg.cracked", "yes");
		} catch {
			/* Private browsing may disable storage. */
		}
	}
	return (
		<div data-scene={theme}>
			<header>
				<a className="logo" href="#home">
					Haseeb Khan<span>.</span>
				</a>
				<ThemeSwitch theme={theme} toggle={toggle} />
				<nav aria-label="Main">
					<a href="#work">Work</a>
					<a href="#about">About</a>
					<a href="books.html">Books</a>
					<a href="#contact">Contact ↘</a>
				</nav>
			</header>
			<main>
				<section className="hero">
					<div>
						<small>New York, NY · Software engineer</small>
						<h1>
							Haseeb
							<br />
							<i>Khan.</i>
						</h1>
						<p>
							At Bloomberg, I work on how we store, search and retrieve
							financial data.
						</p>
						<div className="hero-actions">
							<a className="jump" href="#work">
								Explore my work ↓
							</a>
							<a href="assets/docs/resume.pdf">Résumé ↗</a>
						</div>
					</div>
					<figure>
						<svg
							className="flight-trail"
							aria-hidden="true"
							viewBox="0 0 280 120"
						>
							<path d="M3 20C51 4 143 44 131 76C119 110 78 68 118 49C165 26 205 174 278 55" />
						</svg>
						<Portrait />
						<PaperMap />
					</figure>
				</section>
				<Experience />
				<aside id="projects" aria-label="Side projects">
					<Roam />
					<strong>Earlier projects</strong>
					<a href="https://github.com/Haseebk0678/CISC-4900">
						Face mask detection ↗
					</a>
					<a href="https://github.com/Haseebk0678/codepath-project">
						Memory game ↗
					</a>
				</aside>
				<section id="about">
					<h2>
						About <i>me</i>
					</h2>
					<p>
						I’m based in New York. I studied computer science at Brooklyn
						College, where I co-founded the Macaulay Computer Science Club.
						Outside work, I’m into <a href="#chess">chess</a>,{" "}
						<a href="books.html">reading</a> and <a href="#origami">origami</a>.
					</p>
				</section>
				<Desk theme={theme} />
				<Bookshelf reward={reward} unlocked={unlocked} />
				<ChessPuzzle onReward={updateReward} />
			</main>
			<Contact />
		</div>
	);
}
const root = document.getElementById("root");
if (root)
	createRoot(root).render(
		document.body.id === "reading-room" ? <Library /> : <Portfolio />,
	);
