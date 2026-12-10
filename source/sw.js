// 浏览器推送：收到消息弹系统通知，点通知打开文章。不做离线缓存。
self.addEventListener('push', e => {
  const d = e.data ? e.data.json() : { title: '1e9 的博客有更新', url: '/' };
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: '/img/push/icon-192.png', tag: d.url, data: d.url }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow(e.notification.data || '/'));
});
