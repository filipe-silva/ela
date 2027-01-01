// Só funciona quando a app está na internet (https). Primeiro a rede, depois a cópia guardada:
// assim há sempre a versão nova, e sem internet a app abre na mesma.
const COPIA = "plano-2027";
const BASE = ["./", "estilo.css", "app.js", "icone.svg", "dados/receitas.js", "dados/exercicios.js", "dados/plano.js", "dados/evolucao.js"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(COPIA).then(c => c.addAll(BASE))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(COPIA).then(x => x.put(e.request, c))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
