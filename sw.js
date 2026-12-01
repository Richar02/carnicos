/* Service worker de Cárnicos (v1.3.6): guarda la app en el teléfono para que
   abra sin internet. La app es un solo archivo (index.html) y los datos viven
   en el teléfono, así que con guardar ese archivo basta. La app ya lo
   registra sola con navigator.serviceWorker.register("./sw.js"). */
var CACHE = "carnicos-v1.3.6";
var SHELL = ["./", "./index.html"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (e.request.mode === "navigate") {
    /* Abrir la app: sirve la copia guardada, con o sin internet. */
    e.respondWith(
      caches.match("./index.html", { ignoreSearch: true })
        .then(function (r) { return r || fetch(e.request); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (r) {
      if (r) return r;
      return fetch(e.request).then(function (resp) {
        if (resp && resp.ok) {
          var copy = resp.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return resp;
      }).catch(function () {
        return caches.match("./index.html", { ignoreSearch: true });
      });
    })
  );
});
