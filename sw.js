self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open('b1').then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
async function chk(){const c=await caches.open('due'),r=await c.match('due.json');if(!r)return;const{items}=await r.json(),t=new Date();t.setHours(0,0,0,0);
 const m=n=>'₱'+Number(n).toLocaleString('en-PH',{minimumFractionDigits:2}),
 L=items.filter(i=>i.late||(i.due&&(new Date(i.due+'T00:00')-t)/864e5<=3));if(!L.length)return;
 await self.registration.showNotification('💸 Payment reminder',{body:L.slice(0,4).map(i=>i.n.replace('🐷 ','')+' '+(i.bal!==undefined?m(i.bal)+' left':m(i.a))+(i.due?' · due '+i.due.slice(5):' · unpaid')).join('\n'),icon:'icon-192.png',badge:'icon-192.png',tag:'due'})}
self.addEventListener('periodicsync',e=>{if(e.tag==='due-check')e.waitUntil(chk())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
