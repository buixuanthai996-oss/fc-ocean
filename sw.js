// Service worker tối giản: cho phép cài app lên màn hình chính, luôn lấy bản mới nhất từ mạng.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
