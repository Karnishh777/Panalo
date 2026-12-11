// panalo-world/ is a separate project kept in this repo for safe keeping
// (see panalo-world/README.md). Cloudflare Pages serves the repo root as-is,
// so this Function answers every /panalo-world path with a 404 instead of
// publishing those files on the Panalo Students site.
export const onRequest = () =>
  new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
