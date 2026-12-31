export const pageNames = ["index.html", "books.html", "404.html"];

// Only GitHub Pages needs the Jekyll permalink declaration.
export function pageHtml(source) {
	return source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
}
