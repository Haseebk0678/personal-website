import { useState } from "react";

export type Theme = "day" | "night";
const themeKey = "portfolio.theme";

function readTheme(): Theme {
	try {
		return localStorage.getItem(themeKey) === "night" ? "night" : "day";
	} catch {
		return "day";
	}
}

export function useTheme() {
	const [theme, setTheme] = useState(readTheme);
	function toggle() {
		const next = theme === "day" ? "night" : "day";
		setTheme(next);
		try {
			localStorage.setItem(themeKey, next);
		} catch {
			// The switch still works when the browser blocks storage.
		}
	}
	return { theme, toggle };
}

export function ThemeSwitch({ theme, toggle }: ReturnType<typeof useTheme>) {
	const night = theme === "night";
	return (
		<button
			type="button"
			role="switch"
			aria-label="Night mode"
			aria-checked={night}
			title={night ? "Switch to day mode" : "Switch to night mode"}
			className="theme-switch"
			onClick={toggle}
		>
			<span>
				<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
					{night ? (
						<path d="M21 14A9.5 9.5 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z" />
					) : (
						<>
							<circle cx="12" cy="12" r="5" />
							<path
								d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"
								stroke="currentColor"
								strokeLinecap="round"
								strokeWidth="2"
							/>
						</>
					)}
				</svg>
			</span>
		</button>
	);
}
