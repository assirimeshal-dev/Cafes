var C="mc-v7";
self.addEventListener("install",function(e){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf("mc-")===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);
 if(u.origin!==location.origin&&u.hostname!=="cdn.jsdelivr.net")return;
 e.respondWith(fetch(r).then(function(res){if(res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}return res}).catch(function(){return caches.open(C).then(function(c){return c.match(r)})}))});
self.addEventListener("push",function(e){var d={};try{d=e.data.json()}catch(x){d={title:"تنبيه",body:e.data?e.data.text():""}}
 e.waitUntil(self.registration.showNotification(d.title||"تنبيه",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag,data:{url:d.url||"./"},dir:"rtl",lang:"ar"}))});
self.addEventListener("notificationclick",function(e){e.notification.close();var url=new URL((e.notification.data&&e.notification.data.url)||"./",self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(cs){for(var i=0;i<cs.length;i++){if(cs[i].url.indexOf(self.registration.scope)===0&&"focus" in cs[i]){cs[i].navigate(url);return cs[i].focus()}}return self.clients.openWindow(url)}))});
