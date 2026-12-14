// src/worker.ts
// R2 returns at most one page per list() call. Follow the cursor so a prefix
// is listed in full; stop after MAX_PAGES and hand the cursor back so callers
// can continue with ?cursor=.
var MAX_PAGES = 50;
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const key = url.pathname.slice(1);
    const headers = {
      "content-type": "application/json; charset=UTF-8",
      "Access-Control-Allow-Origin": "*"
    };
    if (request.method === "GET" || request.method === "HEAD") {
      if (request.method == "HEAD") {
        return new Response(void 0, { status: 400, headers });
      }
      const objects = [];
      const delimitedPrefixes = [];
      let cursor = url.searchParams.get("cursor") || void 0;
      let truncated = false;
      for (let page = 0; page < MAX_PAGES; page++) {
        const listing = await env.SSEN_BUCKET.list({ prefix: key, cursor });
        objects.push(...listing.objects);
        delimitedPrefixes.push(...listing.delimitedPrefixes);
        truncated = listing.truncated;
        cursor = listing.truncated ? listing.cursor : void 0;
        if (!truncated) break;
      }
      const body = {
        objects: objects.map((e) => ({
          ...e,
          "Content-Type": "text/csv",
          downloadLink: env.PUBLIC_BUCKET_URI + e.key
        })),
        truncated,
        delimitedPrefixes
      };
      if (truncated) body.cursor = cursor;
      return new Response(JSON.stringify(body), { headers });
    }
    return new Response(`Unsupported method`, {
      status: 400
    });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map
