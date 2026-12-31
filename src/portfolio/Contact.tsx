import { useRef, useState } from "react";
import { PlaneIcon } from "./PlaneIcon";
import "./contact.css";

const email = "haseebkhan0678@gmail.com";

export function Contact() {
	const [feedback, setFeedback] = useState("");
	const address = useRef<HTMLAnchorElement>(null);
	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(email);
			setFeedback("Email copied");
		} catch {
			if (address.current)
				window.getSelection()?.selectAllChildren(address.current);
			setFeedback("Copy the selected address");
		}
	}

	return (
		<footer id="contact">
			<h2>
				Say <i>hello.</i>
			</h2>
			<div>
				<div className="address">
					<a ref={address} href={`mailto:${email}`}>
						{email}
					</a>
					<button
						type="button"
						aria-label="Copy email address"
						title="Copy email address"
						onClick={copyEmail}
						onBlur={() => setFeedback("")}
					>
						<svg
							aria-hidden="true"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.7"
						>
							<rect x="8" y="8" width="12" height="13" rx="2" />
							<path d="M5 16H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
						</svg>
					</button>
					<span role="status">{feedback}</span>
				</div>
				<nav aria-label="More links">
					<a href="https://github.com/Haseebk0678">GitHub ↗</a>
					<a href="https://www.linkedin.com/in/haseeb-khan0678/">LinkedIn ↗</a>
					<a href="./assets/docs/resume.pdf">Résumé ↗</a>
				</nav>
			</div>
			<a className="to-top" href="#home">
				<PlaneIcon />
				Back to top
			</a>
		</footer>
	);
}
