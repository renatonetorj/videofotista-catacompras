// Videofotista Catacompras: guarda os arquivos para funcionar sem internet
const CACHE = "catacompras-1.3.0";
const ARQUIVOS = ["./", "index.html", "firebase.min.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("catacompras-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// O que está guardado abre primeiro: dentro do mercado o sinal é fraco e o app não pode esperar a rede.
// A versão nova é buscada por trás e aparece na abertura seguinte.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardado = await c.match(e.request, { ignoreSearch: true });
    const rede = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (guardado) { e.waitUntil(rede.catch(() => {})); return guardado; }
    return rede.catch(() => e.request.mode === "navigate" ? c.match("index.html") : Response.error());
  }));
});
