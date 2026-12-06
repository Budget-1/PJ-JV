const CDN=/fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com\/firebasejs|cdnjs\.cloudflare\.com/;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open('b1').then(c=>c.addAll(['./','index.html','manifest.json','icon-192.png','icon-512.png'])).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const u=e.request.url;if(e.request.method!=='GET')return;const own=u.startsWith(self.location.origin),cdn=CDN.test(u);if(!own&&!cdn)return;
 const put=r=>{if(r&&(r.ok||r.type==='opaque')){const c=r.clone();caches.open('b1').then(x=>x.put(e.request,c))}return r};
 /* libraries and fonts never change at their address: open the saved copy at once and refresh it quietly */
 if(cdn){e.respondWith(caches.match(e.request).then(m=>{const f=fetch(e.request).then(put).catch(()=>m);return m||f}));return}
 /* the app's own files: take the newest copy, but fall back to the saved one if the signal is slow */
 e.respondWith(Promise.race([fetch(e.request,{cache:'no-cache'}).then(put),new Promise((_,rej)=>setTimeout(rej,4000))]).catch(()=>caches.match(e.request).then(m=>m||fetch(e.request))))});
async function chk(){const c=await caches.open('due'),r=await c.match('due.json');if(!r)return;const D=await r.json(),n=new Date(),h=n.getHours(),t=new Date();t.setHours(0,0,0,0);
 const m=v=>'₱'+Number(v).toLocaleString('en-PH',{minimumFractionDigits:2}),L=(D.items||[]).filter(i=>i.late||(i.due&&(new Date(i.due+'T00:00')-t)/864e5<=3)),S=(a,b,tag)=>self.registration.showNotification(a,{body:b,icon:'icon-192.png',badge:'icon-192.png',tag});
 if(L.length)await S('💸 Payment reminder',L.slice(0,4).map(i=>i.n.replace('🐷 ','')+' '+(i.bal!==undefined?m(i.bal)+' left':m(i.a))+(i.due?' · due '+i.due.slice(5):' · unpaid')).join('\n'),'due');
 if(D.cashLow)await S('👛 Cash is running low','Cash on hand '+m(D.cashLow.purse)+' is below the daily budget of '+m(D.cashLow.need)+'.','cash');
 if(D.notes>0&&h>=19)await S('📝 Notes to log','You have '+D.notes+' note'+(D.notes>1?'s':'')+' waiting to be added to today’s expenses.','notes')}
self.addEventListener('periodicsync',e=>{if(e.tag==='due-check')e.waitUntil(chk())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
