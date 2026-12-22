// Service worker: guarda só a casca da ferramenta em cache versionado
// para abrir sem rede. Material colado e relatório nunca entram
// em cache: a varredura é local e o material não persiste aqui.
const CACHE = "cdn-sem-assinatura-v1";
const CASCA = [
  "./",
  "index.html",
  "src/main.js",
  "src/styles.css",
  "src/lib/auditor.js",
  "public/manifest.webmanifest",
  "public/icons/icon-192.png",
  "public/icons/icon-512.png",
  "public/icons/maskable-512.png",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CASCA)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(chaves.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  if (evento.request.method !== "GET") return;
  evento.respondWith(
    caches.match(evento.request, { ignoreSearch: true }).then((guardado) => guardado || fetch(evento.request)),
  );
});
