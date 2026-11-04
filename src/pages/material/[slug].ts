import type { APIRoute } from "astro";

export const prerender = false;

// Each file in src/material is a finished standalone document, so it is served
// byte for byte instead of being wrapped in the site layout.
const documents = import.meta.glob<string>("/src/material/*.html", {
  query: "?raw",
  import: "default",
  eager: true,
});

const documentsBySlug = new Map(
  Object.entries(documents).map(([path, html]) => [
    path.slice(path.lastIndexOf("/") + 1, -".html".length),
    html,
  ]),
);

export const GET: APIRoute = ({ params, rewrite }) => {
  const html = documentsBySlug.get(params.slug ?? "");

  if (html === undefined) {
    return rewrite("/404");
  }

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
};
