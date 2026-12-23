/* global self, caches, assets, version */
const scope = self.registration.scope;
const prefix = "christmas-fun:" + scope + ":";
const name = prefix + version;
const urls = new Set(assets.map((path) => new URL(path, scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(name).then((cache) => cache.addAll([...urls])));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter(
        (key) => key.startsWith(prefix) && key !== name,
      );
      await Promise.all(old.map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

// Media elements, particularly in WebKit, request part of a cached song at a time.
async function rangeResponse(full, header) {
  const matches = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!matches || (!matches[1] && !matches[2])) return full;
  const blob = await full.blob();
  const start = matches[1]
    ? Number(matches[1])
    : Math.max(0, blob.size - Number(matches[2]));
  const end =
    matches[1] && matches[2]
      ? Math.min(Number(matches[2]), blob.size - 1)
      : blob.size - 1;
  if (start > end)
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": "bytes */" + blob.size },
    });
  return new Response(blob.slice(start, end + 1, blob.type), {
    status: 206,
    headers: {
      "Content-Range": `bytes ${start}-${end}/${blob.size}`,
      "Content-Type": blob.type,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = url.hash = "";
  if (url.href === scope) url.pathname += "index.html";
  if (!urls.has(url.href)) return;
  event.respondWith(
    (async () => {
      const response = await (await caches.open(name)).match(url.href);
      if (!response) return fetch(request);
      const range = request.headers.get("Range");
      return range ? rangeResponse(response, range) : response;
    })(),
  );
});
