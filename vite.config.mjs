import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { pageHtml, pageNames } from "./scripts/pages.mjs";

// GitHub Pages and extracted previews use a classic script so file:// works.
export default defineConfig({
	publicDir: false,
	plugins: [
		react(),
		{
			name: "portfolio-dev-entry",
			apply: "serve",
			configureServer(server) {
				server.middlewares.use((req, _res, next) => {
					const url = new URL(req.url, "http://localhost");
					const page =
						url.pathname === "/" ? "index.html" : url.pathname.slice(1);
					if (pageNames.includes(page))
						req.url = `/src/pages/${page}${url.search}`;
					next();
				});
			},
			transformIndexHtml: {
				order: "pre",
				handler(html) {
					return pageHtml(html)
						.replace(
							'<script src="assets/app.js">',
							'<script type="module" src="/src/main.tsx">',
						)
						.replace('<link rel="stylesheet" href="assets/app.css">', "");
				},
			},
		},
	],
	build: {
		outDir: "assets",
		emptyOutDir: false,
		sourcemap: "hidden",
		lib: {
			entry: "src/main.tsx",
			name: "Portfolio",
			formats: ["iife"],
			fileName: () => "app.js",
			cssFileName: "app",
		},
	},
	define: {
		"process.env.NODE_ENV": JSON.stringify(
			process.env.NODE_ENV || "production",
		),
	},
});
