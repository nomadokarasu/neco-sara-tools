const CACHE_PREFIX =
"gururi-paint-testing-";

const CACHE_VERSION =
"2.0.21-dev-download3";

const CACHE_NAME =
`${CACHE_PREFIX}${CACHE_VERSION}`;

const STATIC_RESOURCES = [
"./",
"./index.html",
"./home-content.json",
"./style.css?v=2.0.21-dev-download3",
"./script.js?v=2.0.21-dev-download3",
"./oss/open-source-licenses.html",
"./images/gururi-paint-hero.png",
"./images/home-title-ja.png",
"./images/home-title-en.png",
"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js",
"https://cdn.jsdelivr.net/npm/@jaames/iro@5.5.2/dist/iro.es.js"
];


self.addEventListener(
"install",
(event) => {

event.waitUntil(
caches.open(
CACHE_NAME
).then(
(cache) => {

return cache.addAll(
STATIC_RESOURCES
);
}
).then(
() => {

return self.skipWaiting();
}
)
);
}
);


self.addEventListener(
"activate",
(event) => {

event.waitUntil(
caches.keys().then(
(cacheNames) => {

return Promise.all(
cacheNames
.filter(
(cacheName) => {

return (
cacheName.startsWith(
CACHE_PREFIX
) &&
cacheName !== CACHE_NAME
);
}
)
.map(
(cacheName) => {

return caches.delete(
cacheName
);
}
)
);
}
).then(
() => {

return self.clients.claim();
}
)
);
}
);


self.addEventListener(
"fetch",
(event) => {

const request =
event.request;

if (request.method !== "GET") {
return;
}

const requestUrl =
new URL(
request.url
);

const appIndexUrl =
new URL(
"./index.html",
self.location.href
);

const appRootUrl =
new URL(
"./",
self.location.href
);

const isAppDocument =
requestUrl.origin === appIndexUrl.origin &&
(
requestUrl.pathname === appIndexUrl.pathname ||
requestUrl.pathname === appRootUrl.pathname
);

if (
requestUrl.origin === self.location.origin &&
requestUrl.pathname.toLowerCase().endsWith(
".php"
)
) {
return;
}

if (
request.mode === "navigate" &&
!isAppDocument
) {
return;
}


if (
requestUrl.pathname.endsWith(
"/home-content.json"
)
)
{

event.respondWith(
fetch(
request
).then(
async (response) => {

if (response.ok) {

const cache =
await caches.open(
CACHE_NAME
);

await cache.put(
"./home-content.json",
response.clone()
);
}

return response;
}
).catch(
async () => {

return (
await caches.match(
"./home-content.json"
)
) || Response.error();
}
)
);

return;
}


if (request.mode === "navigate") {

event.respondWith(
fetch(
request
).then(
async (response) => {

if (
response.ok &&
!response.redirected &&
(
response.headers.get(
"Content-Type"
) || ""
).includes(
"text/html"
)
) {

const cache =
await caches.open(
CACHE_NAME
);

await cache.put(
"./index.html",
response.clone()
);
}

return response;
}
).catch(
async () => {

const cache =
await caches.open(
CACHE_NAME
);

return (
await cache.match(
"./index.html"
)
) || Response.error();
}
)
);

return;
}

event.respondWith(
caches.match(
request
).then(
(cachedResponse) => {

if (cachedResponse) {
return cachedResponse;
}

return fetch(
request
).then(
(response) => {

if (response.ok) {

const responseForCache =
response.clone();

caches.open(
CACHE_NAME
).then(
(cache) => {

return cache.put(
request,
responseForCache
);
}
).catch(
() => {
}
);
}

return response;
}
).catch(
() => {

return Response.error();
}
);
}
)
);
}
);
