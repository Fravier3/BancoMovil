export const stateKey='banco-movil:log:v1';
export function getSaved(key){try{return localStorage.getItem(key);}catch{return null;}}
export function setSaved(key,value){try{localStorage.setItem(key,value);return true;}catch{return false;}}
export function localProbe(){
  const key='banco-movil:probe:'+Date.now()+':'+Math.random();
  try {
    localStorage.setItem(key,'banco');
    return localStorage.getItem(key)==='banco'?'Lectura correcta':'Valor inesperado';
  } catch{return 'Bloqueado o lleno';}
  finally{try{localStorage.removeItem(key);}catch{}}
}
export async function idbProbe(){
  if(!globalThis.indexedDB)return 'No disponible';
  const name='banco-movil-prueba-'+Date.now()+'-'+Math.random();
  return new Promise(resolve=>{
    let db, finished=false;
    const cleanup=()=>{try{db?.close();indexedDB.deleteDatabase(name);}catch{}};
    function finish(result) {if(finished)return;finished=true;clearTimeout(timer);cleanup();resolve(result);}
    const timer=setTimeout(()=>finish('Sin respuesta'),3500);
    try {
      const open=indexedDB.open(name,1);
      open.onerror=()=>finish('No se pudo abrir');
      open.onblocked=()=>finish('Bloqueado');
      open.onupgradeneeded=()=>{open.result.createObjectStore('prueba');};
      open.onsuccess=()=>{
        db=open.result;
        if(finished){cleanup();return;}
        try{
          const tx=db.transaction('prueba','readwrite'), s=tx.objectStore('prueba');let ok=false;
          s.put('banco',1);
          const find=s.get(1);
          find.onsuccess=()=>{ok=find.result==='banco';s.delete(1);};
          tx.oncomplete=()=>finish(ok?'Lectura correcta':'Valor inesperado');
          tx.onerror=tx.onabort=()=>finish('No se pudo escribir');
        }catch{finish('Bloqueado');}
      };
    } catch {finish('Bloqueado');}
  });
}
