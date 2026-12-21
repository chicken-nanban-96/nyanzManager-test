'use strict';
// No fetch handler, no caching, no real user records or auth credentials.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const target=new URL('gas-ux-test.html',self.registration.scope).href;
 e.waitUntil((async()=>{for(const c of await self.clients.matchAll({type:'window',includeUncontrolled:true})){if(c.url.split('?')[0]===target){await c.focus();return;}}await self.clients.openWindow(target);})());
});
