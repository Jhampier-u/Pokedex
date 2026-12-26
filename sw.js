// ════════════════════════════════════════════════════════
//  SERVICE WORKER  —  Pokédex offline
//
//  Dos estrategias distintas a propósito:
//   · Archivos de la app  → network-first. Así, al editar el código, el
//     navegador siempre coge la versión nueva; el caché solo entra en juego
//     si no hay red. (Un cache-first aquí serviría código viejo durante el
//     desarrollo, que es justo el problema que queremos evitar.)
//   · Sprites y respuestas de PokéAPI → cache-first. Son inmutables, así que
//     una vez descargados no vuelve a hacer falta la red.
// ════════════════════════════════════════════════════════
const SHELL_CACHE = "pokedex-shell-v4";
// Versión propia: subir la de la app no debe borrar los sprites ya guardados,
// que son lo que permite usarla sin conexión.
const ASSET_CACHE = "pokedex-assets-v2";

// Con cobertura mala, network-first dejaba la app instalada en blanco hasta que
// la red se rendía. Pasado este margen se sirve la copia guardada (y la
// respuesta de la red, si acaba llegando, la actualiza para la próxima vez).
const RED_LENTA_MS = 2500;

const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./device.css",
  "./js/index.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-192.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./fonts/Nintendo-DS-BIOS.ttf",
  "./fonts/Pokemon Solid.ttf",
];

const ASSET_HOSTS = ["raw.githubusercontent.com", "pokeapi.co"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      // addAll falla entero si un archivo falta; los metemos uno a uno
      .then(cache => Promise.all(SHELL.map(u => cache.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== SHELL_CACHE && k !== ASSET_CACHE)
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  let url;
  try { url = new URL(req.url); } catch { return; }
  if (!url.protocol.startsWith("http")) return;

  // ── Sprites y API: cache-first ──
  if (ASSET_HOSTS.some(h => url.hostname.endsWith(h))) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async cache => {
        const hit = await cache.match(req);
        // Los sprites se piden ahora con crossorigin (hay que leer sus píxeles
        // para encajarlos). Una copia opaca, guardada por versiones anteriores,
        // haría fallar esa petición: se ignora y se vuelve a pedir.
        if (hit && !(hit.type === "opaque" && req.mode === "cors")) return hit;
        try {
          const res = await fetch(req);
          // Las respuestas opacas (no-cors) también valen para imágenes
          if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
          return res;
        } catch {
          return Response.error();
        }
      })
    );
    return;
  }

  // ── Archivos de la app: network-first ──
  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      const red = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
      const guardada = async () =>
        (await caches.match(req)) ||
        // Navegación sin red: servimos la app desde caché
        (req.mode === "navigate" ? caches.match("./index.html") : undefined);
      const lenta = new Promise(res => setTimeout(res, RED_LENTA_MS)).then(guardada);
      try {
        return (await Promise.race([red, lenta])) || (await red);
      } catch {
        return (await guardada()) || Response.error();
      }
    })());
  }
});
