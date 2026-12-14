import {readdir,readFile,writeFile} from 'node:fs/promises';
const {version}=JSON.parse(await readFile('package.json','utf8'));
const paths=(await readdir('dist',{recursive:true,withFileTypes:true})).filter(x=>x.isFile()).map(x=>x.parentPath.slice(5).concat('/',x.name).replace(/^\//,'')).filter(x=>x!=='probe.json').sort();
const cache='banco-movil-'+version;
await writeFile('dist/sw.js',`const CACHE=${JSON.stringify(cache)}, PREFIX='banco-movil-', VERSION=${JSON.stringify(version)};
const CORE=${JSON.stringify(paths)}.map(path=>new URL(path,self.registration.scope).href);
const shell=new URL('index.html',self.registration.scope).href;
const probe=new URL('probe.json',self.registration.scope).pathname;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(CORE.map(url=>new Request(url,{cache:'reload'})));
  // Cambia la próxima navegación, no recarga la página abierta.
  await self.skipWaiting();
})()));
self.addEventListener('message',event=>{
  if(event.data?.type==='APPLY')event.waitUntil(self.skipWaiting());
  if(event.data?.type==='GET_VERSION')event.ports[0]?.postMessage(VERSION);
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  // Conserva la última versión adicional para ventanas abiertas con assets anteriores.
  const keys=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE);
  await Promise.all(keys.slice(0,-1).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope)||url.pathname===probe)return;
  if(req.mode==='navigate'){
    // La navegación y los assets salen del mismo build hasta activar otro.
    event.respondWith((async()=>await (await caches.open(CACHE)).match(shell)||fetch(req))());return;
  }
  if(CORE.includes(url.href))event.respondWith((async()=>await (await caches.open(CACHE)).match(req)||fetch(req))());
  else if(url.pathname.startsWith(new URL('assets/',self.registration.scope).pathname)){
    event.respondWith((async()=>{
      for(const key of (await caches.keys()).filter(k=>k.startsWith(PREFIX)).reverse()){
        const found=await(await caches.open(key)).match(req);if(found)return found;
      }
      return fetch(req);
    })());
  }
});
`);
console.log('PWA: '+paths.length+' recursos públicos en caché.');
