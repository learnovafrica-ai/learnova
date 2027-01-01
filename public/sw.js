/* learnOVA service worker: offline shell + safe caching */
var VERSION = 'learnova-v287';
var SHELL = [
  '/',
  '/index.html','/home-learn.js','/final-task.js',
  '/enhancements.css',
  '/enhancements.js',
  '/bot-ova.js',
  '/bot-ova.css',
  '/bot-talk.js',
  '/bot-ai.js',
  '/bot-riddles.js',
  '/essay.js',
  '/pro.js',
  '/pro.css',
  '/bot-show.js','/bot-topic.js','/community-media.js','/group-call.js','/home-photo.js','/home-photo.css','/community-media.css',
  '/bot-show.css',
  '/back-nav.js',
  '/bot-talk.css',
  '/chat-fun.js',
  '/library-data.js',
  '/library-more.js',
  '/lib-pdf.js',
  '/library.js',
  '/speech-lang.js',
  '/read-aloud.js',
  '/quiet-check.js',
  '/call-ring.js',
  '/promo.js',
  '/work-programs.js',
  '/qr.js',
  '/training.html',
  '/pdf-lite.js','/vendor/pdfjs/pdf.min.mjs','/vendor/pdfjs/pdf.worker.min.mjs',
  '/home-hero.css',
  '/img/promo-friend.jpg',
  '/interactive-ui.css',
  '/interactive-ui.js',
  '/claude-shim.js',
  '/merchant-apply.js','/order-chat.js','/pay-page.js','/pay-choose.js','/welcome-tour.js','/bot-teacher.js',
  '/edge-cards.css',
  '/new-courses.json',
  '/home-dash.js',
  '/social-menu.js',
  '/social-menu.css',
  '/acronyms.js',
  '/practice-adv.js',
  '/practice.js',
  '/practice-bank.json',
  '/practice-gen.js',
  '/fun-gen.js',
  '/offline.js',
  '/img/covers/b1.jpg','/img/covers/b2.jpg','/img/covers/b3.jpg','/img/covers/s1.jpg','/img/covers/s2.jpg','/img/covers/s3.jpg','/img/covers/s4.jpg','/img/covers/s5.jpg','/img/covers/s6.jpg','/img/covers/s7.jpg','/img/covers/s8.jpg',
  '/pc.css',
  '/course-split.js',
  '/level-videos.js',
  '/career-data-1.js',
  '/career-data-2.js',
  '/career-data-3.js',
  '/career-data-4.js',
  '/career-boost.js',
  '/topic-explainer-data.js',
  '/topic-explainer.js',
  '/game-bank.json',
  '/manifest.webmanifest',
  '/topic-images.json',
  '/img/icon.png','/img/logo-mark.jpg','/img/logo-card.jpg','/img/logo-full.jpg','/img/logo-white.png','/img/logo-blue.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      // add one by one so a single missing file never breaks install
      return Promise.all(SHELL.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/api/') === 0) return;   // never cache API calls
  if (url.pathname === '/sw.js') return;

  // Pages and code: network first, so an update shows on the very first open.
  // The saved copy is used only when offline or when the server is failing.
  var page = req.mode === 'navigate';
  if (page || /\.(js|mjs|css|json|webmanifest|html)$/.test(url.pathname)) {
    var saved = function () {
      return caches.match(req).then(function (m) {
        return m || (page ? caches.match('/index.html').then(function (i) { return i || caches.match('/'); }) : undefined);
      });
    };
    e.respondWith(
      fetch(req, page ? undefined : { cache: 'no-cache' }).then(function (res) {
        if (res.status === 200) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        if (res.status >= 500) return saved().then(function (m) { return m || res; });
        return res;
      }).catch(saved)
    );
    return;
  }

  // Pictures and other files: saved copy first, refreshed in the background
  e.respondWith(
    caches.match(req).then(function (cached) {
      var net = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || net;
    })
  );
});

// Study reminders sent by the server (Web Push). Shown even when the app is closed.
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { }
  var call = d.kind === 'call';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    /* a call rings inside the app when it is open on screen, so no second alert */
    if (call && cs.some(function (c) { return c.visibilityState === 'visible'; })) { cs.forEach(function (c) { c.postMessage({ ln: 'ring' }); }); return; }
    var o = { body: d.body || 'Time to learn something new.', icon: '/img/icon.png', badge: '/img/icon.png', tag: d.tag || 'learnova-study', data: { url: d.url || '/', call: call } };
    if (d.tag === 'learnova-admin' || d.tag === 'learnova-merchant') { o.renotify = true; o.vibrate = [200, 100, 200]; }
    if (call) { o.vibrate = [400, 200, 400, 200, 400, 200, 400]; o.requireInteraction = true; o.renotify = true; o.actions = [{ action: 'join', title: 'Join call' }]; }
    return self.registration.showNotification(d.title || 'learnOVA', o);
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/', call = !!(e.notification.data && e.notification.data.call);
  if (url === '/' || url.indexOf('/?') === 0) url = '/app' + url.slice(1);   // stay inside the installed app
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { var path = new URL(cs[i].url).pathname; if (url === '/admin.html' || url === '/merchant.html' ? path !== url : path === '/admin.html' || path === '/merchant.html') continue; if ('focus' in cs[i]) { if (call) cs[i].postMessage({ ln: 'ring' }); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
