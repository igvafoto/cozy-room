// 网络优先代理：永远从网络取最新文件，彻底避免旧缓存导致 Vision Pro 空白
// 装好即接管页面，并清空所有历史缓存（含旧版 cozyroom-v1/v2）
var CACHE = 'cozyroom-v3';

self.addEventListener('install', function (e) {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
  // 新版本装好后，自动重载一次当前页面，立刻用干净代码接管（仅一次，不会循环）
  self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cls) {
    cls.forEach(function (c) { try { c.navigate(c.url); } catch (e) {} });
  });
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  // 网络优先：在线永远拿到最新代码；离线再回退缓存
  e.respondWith(
    fetch(e.request).then(function (resp) {
      if (resp && resp.ok && resp.type === 'basic') {
        var clone = resp.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, clone); });
      }
      return resp;
    }).catch(function () {
      return caches.match(e.request);
    })
  );
});
