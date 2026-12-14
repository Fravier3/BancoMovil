import './style.css';
import {LABELS,limit,sanitizeLog,dimensions,safeLabel,byteLabel} from './model.js';
import {stateKey,getSaved,setSaved,localProbe,idbProbe} from './storage.js';
const by=id=>document.getElementById(id);
const put=(id,text)=>{by(id).textContent=text;};
const VERSION=__BANCO_VERSION__;
const userTheme='banco-movil:theme';
const state={viewport:null,touchPeak:0,pointerType:null,network:null,storage:null,offline:null,log:[]};
let registration, activeVersion=VERSION, inspectTask, reloading=false, applying=false;
try{state.log=sanitizeLog(JSON.parse(getSaved(stateKey)||'[]'));}catch{}
function showTheme(dark){document.documentElement.dataset.dark=String(dark);by('theme').setAttribute('aria-pressed',String(dark));}
showTheme(getSaved(userTheme)==='dark');
by('theme').addEventListener('click',()=>{const dark=document.documentElement.dataset.dark!=='true';showTheme(dark);setSaved(userTheme,dark?'dark':'light');});
put('version','v'+VERSION);
function mode(){
  return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true?'App instalada':'Pestaña del navegador';
}
function eventLog(event){
  state.log.unshift({event,at:Date.now()});state.log=state.log.slice(0,limit);
  setSaved(stateKey,JSON.stringify(state.log));renderLog();
}
function renderLog(){
  const list=by('events');list.replaceChildren();
  if(!state.log.length){const item=document.createElement('li');item.textContent='Sin eventos guardados.';list.append(item);return;}
  for (const e of state.log){
    const item=document.createElement('li'), label=document.createElement('span'), time=document.createElement('time');
    label.textContent=LABELS[e.event];time.dateTime=new Date(e.at).toISOString();time.textContent=new Date(e.at).toLocaleTimeString('es-PR',{hour:'numeric',minute:'2-digit',second:'2-digit'});item.append(label,time);list.append(item);
  }
}
by('clear').addEventListener('click',()=>{state.log=[];setSaved(stateKey,'[]');renderLog();});
eventLog('inicio');
function getInsets(){
  const style=getComputedStyle(by('insets'));const read=k=>Math.round(parseFloat(style[k])||0);
  return {top:read('paddingTop'),right:read('paddingRight'),bottom:read('paddingBottom'),left:read('paddingLeft')};
}
let heldHeight=null;
function renderViewport(){
  const v=window.visualViewport;const margins=getInsets(), layoutW=window.innerWidth, layoutH=window.innerHeight;
  state.viewport={layoutW,layoutH,visualW:v?.width??null,visualH:v?.height??null,scale:v?.scale??null,dpr:window.devicePixelRatio,margins};
  put('layout',dimensions(layoutW,layoutH));put('visual',dimensions(v?.width,v?.height));put('scale',v?v.scale.toFixed(2)+'×':'No disponible');
  put('density',Number(window.devicePixelRatio||1).toFixed(2)+'×');put('mode',mode());
  const simulation=by('simulate').checked;
  const shown=simulation?{top:47,right:0,bottom:34,left:0}:margins;
  put('safe-title',simulation?'Ejemplo simulado':'Márgenes reales');put('safe-value',safeLabel(shown));
  for(const k of Object.keys(shown))by('frame').style.setProperty('--f-'+k,Math.max(3,Math.min(22,shown[k]*.32))+'px');
  if(heldHeight!==null && v){
    const delta=Math.round(heldHeight-v.height);
    put('key-result',delta>0?'La ventana visible bajó '+delta+' px desde el enfoque.':'No se detecta una reducción en la ventana visible.');
  }
}
window.addEventListener('resize',renderViewport,{passive:true});window.visualViewport?.addEventListener('resize',renderViewport,{passive:true});
by('simulate').addEventListener('change',renderViewport);
by('keyboard').addEventListener('focus',()=>{heldHeight=window.visualViewport?.height??null;renderViewport();});
by('keyboard').addEventListener('blur',()=>{heldHeight=null;put('key-result','No se guarda lo que escribas.');});
renderViewport();
const touch=by('touch'), pointers=new Map(), labels={touch:'Táctil',pen:'Lápiz',mouse:'Ratón'};
function point(e){
  const line=pointers.get(e.pointerId);if(!line)return;
  const rect=touch.getBoundingClientRect(), x=Math.min(rect.width,Math.max(0,e.clientX-rect.left)),y=Math.min(rect.height,Math.max(0,e.clientY-rect.top));
  line.dot.style.transform='translate('+x+'px, '+y+'px)';
}
function touchMeasure(){
  const activeTouch=[...pointers.values()].filter(v=>v.type==='touch').length;
  state.touchPeak=Math.max(state.touchPeak,activeTouch);
  put('pointer-count',String(pointers.size));put('pointer-peak',String(state.touchPeak));put('pointer-type',state.pointerType||'—');
}
touch.addEventListener('pointerdown',e=>{
  if(pointers.has(e.pointerId))return;
  state.pointerType=labels[e.pointerType]||'No informado';
  const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');touch.append(dot);
  pointers.set(e.pointerId,{dot,type:e.pointerType});try{touch.setPointerCapture(e.pointerId);}catch{}
  point(e);touchMeasure();
});
touch.addEventListener('pointermove',point);
function clearPointer(e){const row=pointers.get(e.pointerId);if(row){row.dot.remove();pointers.delete(e.pointerId);touchMeasure();}}
for(const name of ['pointerup','pointercancel','lostpointercapture'])touch.addEventListener(name,clearPointer);
put('pointer-reported',typeof navigator.maxTouchPoints==='number'?String(navigator.maxTouchPoints):'No disponible');
function resetPointers(){for(const row of pointers.values())row.dot.remove();pointers.clear();touchMeasure();}
by('touch-clear').addEventListener('click',()=>{state.touchPeak=0;state.pointerType=null;resetPointers();});
function showSignal(){put('online-hint',navigator.onLine?'Disponible':'Sin conexión');}
window.addEventListener('online',()=>{showSignal();eventLog('online');checkUpdate(false);});
window.addEventListener('offline',()=>{showSignal();eventLog('offline');});
showSignal();
by('ping').addEventListener('click',async()=>{
  by('ping').disabled=true;put('ping-result','Probando…');const timer=new AbortController();const id=setTimeout(()=>timer.abort(),6500);
  const start=performance.now();
  try{
    const url=new URL('./probe.json',location.href);url.searchParams.set('t',String(Date.now()));
    const r=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',signal:timer.signal});
    if(!r.ok||(await r.json()).ok!=='banco-movil')throw new Error('invalid reply');
    state.network={reachable:true,ms:Math.round(performance.now()-start)};
    put('ping-result','El sitio respondió en '+state.network.ms+' ms.');
  }catch{
    state.network={reachable:false};put('ping-result',timer.signal.aborted?'La petición agotó el tiempo de espera.':'El sitio no respondió a la prueba.');
  }finally{clearTimeout(id);by('ping').disabled=false;}
});
async function verifyCache(){
  by('cache-check').disabled=true;
  try{
    if(!navigator.serviceWorker?.controller||!('caches' in window)){
      state.offline=false;put('cache','Aún no activa');return;
    }
    const cacheName='banco-movil-'+VERSION;
    if(!await caches.has(cacheName)){state.offline=false;put('cache','No encontrada');return;}
    const cache=await caches.open(cacheName);
    const origin=new URL('./',location.href);
    const keys=await cache.keys();
    const clean=keys.every(k=>k.url.startsWith(origin.href));
    state.offline=clean&&keys.length>=6&&Boolean(await cache.match(new URL('index.html',origin)));
    put('cache',state.offline?'Lista para probar':'Incompleta');
  }catch{state.offline=false;put('cache','No disponible');}
  finally{by('cache-check').disabled=false;}
}
by('cache-check').addEventListener('click',verifyCache);
by('storage').addEventListener('click',async()=>{
  by('storage').disabled=true;const local=localProbe();put('ls',local);
  const getEstimate=async()=>{try{return await navigator.storage?.estimate();}catch{return null;}};
  const [idb,estimate]=await Promise.all([idbProbe(),getEstimate()]);
  state.storage={local,idb,usage:estimate?.usage??null,quota:estimate?.quota??null};
  put('idb',idb);put('usage',byteLabel(state.storage.usage));put('quota',byteLabel(state.storage.quota));
  put('storage-note','Prueba terminada. Las estimaciones corresponden al sitio, no al teléfono.');by('storage').disabled=false;
});
function report(){
  return JSON.stringify({app:'Banco Móvil',version:VERSION,fecha:new Date().toISOString(),modo:mode(),
    viewport:state.viewport,tacto:{picoObservado:state.touchPeak,toquesInformados:navigator.maxTouchPoints??null},
    conexion:state.network,almacenamiento:state.storage,copiaLocal:state.offline,actividad:state.log.map(e=>({evento:LABELS[e.evento??e.event],fecha:new Date(e.at).toISOString()}))},null,2);
}
by('export').addEventListener('click',()=>{
  const blob=new Blob([report()],{type:'application/json'}), url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url;a.download='banco-movil-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);put('export-result','Informe preparado para descargar.');
});
by('copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(report());put('export-result','Informe copiado.');}catch{put('export-result','El navegador no permitió copiar. Usa Descargar JSON.');}
});
function updateButton(){
  const ready=activeVersion!==VERSION || Boolean(registration?.waiting && navigator.serviceWorker?.controller);
  by('apply').hidden=!ready;
  if(ready)put('update-result','Hay una versión lista. Aplícala cuando termines la prueba.');
  return ready;
}
function inspectActiveBuild(){
  const controller=navigator.serviceWorker?.controller;
  if(!controller || typeof MessageChannel==='undefined')return Promise.resolve();
  if(inspectTask?.controller===controller)return inspectTask.promise;
  const task={controller,promise:null};
  inspectTask=task;
  task.promise=new Promise(resolve=>{
    const channel=new MessageChannel();
    function finish(version){
      clearTimeout(timer);channel.port1.close();
      if(inspectTask===task)inspectTask=null;
      if(navigator.serviceWorker.controller===controller && typeof version==='string'){
        activeVersion=version;
        updateButton();
      }
      resolve();
    }
    const timer=setTimeout(finish,1000);
    channel.port1.onmessage=event=>finish(event.data);
    try{controller.postMessage({type:'GET_VERSION'},[channel.port2]);}catch{finish();}
  });
  return task.promise;
}
function reloadWithNewBuild(){
  if(!reloading){reloading=true;location.reload();}
}
async function checkUpdate(manual){
  if(!registration){if(manual)put('update-result','La copia aún no está activa en este navegador.');return;}
  if(!navigator.onLine){if(manual)put('update-result','No hay conexión para buscar versiones.');return;}
  if(manual)by('update').disabled=true;
  try{
    await registration.update();
    await inspectActiveBuild();
    if(!updateButton()&&manual)put('update-result',registration.installing?'Descargando la versión nueva…':'No se detectó una versión nueva.');
  }catch{if(manual)put('update-result','No se pudo comprobar en este momento.');}
  finally{if(manual)by('update').disabled=false;}
}
by('update').addEventListener('click',()=>checkUpdate(true));
by('apply').addEventListener('click',()=>{
  if(activeVersion!==VERSION){reloadWithNewBuild();return;}
  if(registration?.waiting){applying=true;registration.waiting.postMessage({type:'APPLY'});}
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){eventLog('fondo');resetPointers();}else{eventLog('regreso');renderViewport();checkUpdate(false);}
});
window.addEventListener('pageshow',e=>{if(e.persisted){eventLog('restaurado');checkUpdate(false);}});
window.addEventListener('appinstalled',()=>{eventLog('instalada');renderViewport();});
if(import.meta.env.PROD && 'serviceWorker' in navigator){
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    eventLog('control');verifyCache();
    if(applying){reloadWithNewBuild();return;}
    void inspectActiveBuild();
  });
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
    registration=reg;verifyCache();updateButton();void inspectActiveBuild();
    function monitor(w){w?.addEventListener('statechange',()=>{if(w.state==='installed')updateButton();});}
    monitor(reg.installing);reg.addEventListener('updatefound',()=>monitor(reg.installing));
  }).catch(()=>put('update-result','No se pudo preparar la copia offline.'));
}else put('update-result','La copia offline solo se activa en la versión compilada y en un contexto compatible.');
