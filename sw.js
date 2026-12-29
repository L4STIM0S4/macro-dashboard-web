// Service worker of the phone page (dist-phone/sw.js): the page and its icon open from this phone; each open also
// fetches them again for the next time. Everything else (the published copy) goes to the network untouched.
'use strict';
const CACHE = 'phone-page';
const FILES = ['./', 'icon-180.png'];
const urlOf = (f) => new URL(f, self.registration.scope).href;

async function renew(url) {
  const r = await fetch(url, { cache: 'no-cache', credentials: 'omit' });
  if (r.ok && !r.redirected) await (await caches.open(CACHE)).put(url, r.clone());
  return r;
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(Promise.all(FILES.map((f) => renew(urlOf(f)))));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const here = e.request.url.split(/[?#]/)[0].replace(/index\.html$/, '');
  if (e.request.method !== 'GET' || !FILES.some((f) => urlOf(f) === here)) return;
  const fresh = renew(here);
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then((c) => c.match(here)).then((hit) => hit || fresh));
});
