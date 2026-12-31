// Never run a PR bundle in the Pages origin. Only the sandbox can render it.
const frame = document.querySelector("iframe");
const statusLine = document.querySelector('[role="status"]');
const commit = new URLSearchParams(location.search).get("commit");
const repository = "Haseebk0678/personal-website";
const root = `https://raw.githubusercontent.com/${repository}/${commit}/`;

async function source(path) {
	const response = await fetch(root + path, { credentials: "omit" });
	if (!response.ok) throw new Error(path);
	return response.text();
}

async function preview() {
	if (!/^[a-f0-9]{40}$/.test(commit ?? "")) {
		statusLine.textContent = "Open the preview from a portfolio pull request.";
		return;
	}
	const [home, books, css, js] = await Promise.all(
		[
			"src/pages/index.html",
			"src/pages/books.html",
			"assets/app.css",
			"assets/app.js",
		].map(source),
	);
	const pages = { "index.html": home, "books.html": books };
	function show(name) {
		const html = pages[name]
			.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
			.replace(
				'href="assets/app.css"',
				() => `href="data:text/css;charset=utf-8,${encodeURIComponent(css)}"`,
			)
			.replace(
				'src="assets/app.js"',
				() =>
					`src="data:text/javascript;charset=utf-8,${encodeURIComponent(js)}"`,
			);
		frame.srcdoc = html.replace(
			"<head>",
			() => `<head><base href="${root}">
 <script>
 document.addEventListener("click",event=>{
 const href=event.target.closest("a")?.getAttribute("href");
 if(!href)return;
 if(href.startsWith("#")){
 event.preventDefault();
 document.getElementById(href.slice(1))?.scrollIntoView();
 }else if(href==="index.html"||href==="books.html"){
 event.preventDefault();
 parent.postMessage(href,"*");
 }
 });
 <\/script>`,
		);
	}
	window.addEventListener("message", (event) => {
		if (
			event.source === frame.contentWindow &&
			(event.data === "books.html" || event.data === "index.html")
		)
			show(event.data);
	});
	statusLine.textContent = `Preview · ${commit.slice(0, 7)} · Isolated session`;
	show("index.html");
}
preview().catch(() => {
	statusLine.textContent =
		"Preview unavailable. Use the ZIP in the pull request.";
});
