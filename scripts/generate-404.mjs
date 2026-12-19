import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import RouteFailurePage, { routeFailureMeta } from "../src/components/RouteFailurePage.tsx";

const build = resolve(import.meta.dirname, "../build/client");
const home = await readFile(resolve(build, "fr/index.html"), "utf8");
const styles = home.match(/<link\b(?=[^>]*\brel="stylesheet")[^>]*>/g);
if (!styles?.length) throw new Error("Cannot find the production stylesheet for the 404 page.");

const meta = routeFailureMeta("fr").map((item) => item.title
  ? renderToStaticMarkup(createElement("title", null, item.title))
  : renderToStaticMarkup(createElement("meta", { name: item.name, content: item.content })));
const body = renderToStaticMarkup(createElement(RouteFailurePage, { language: "fr", alternateLanguages: true }));

// This document is served for arbitrary paths. Use absolute asset links and
// keep navigation native so no router ever hydrates a mismatched URL.
await writeFile(resolve(build, "404.html"), `<!doctype html>
<html lang="fr" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${meta.join("\n  ")}
  ${styles.join("\n  ")}
</head>
<body>${body}</body>
</html>\n`);
console.log("Generated 404.html with native recovery links");
