export const limit=25;
export const LABELS={
  inicio:'App abierta',regreso:'App visible',fondo:'App en segundo plano',
  restaurado:'Página restaurada',online:'El navegador indica conexión',offline:'El navegador indica desconexión',
  control:'Cambió el Service Worker',instalada:'Instalación notificada'
};
export function sanitizeLog(raw){
  if(!Array.isArray(raw)) return [];
  return raw.filter(v=>v&&Object.hasOwn(LABELS,v.event)&&typeof v.at==='number'&&Number.isFinite(v.at)&&Math.abs(v.at)<=8.64e15).slice(0,limit).map(({event,at})=>({event,at}));
}
export function byteLabel(num){
  if(typeof num!=='number'||!Number.isFinite(num)||num<0)return 'No disponible';
  if(num<1024)return num+' B';
  const unit=Math.min(3,Math.floor(Math.log2(num)/10));
  return new Intl.NumberFormat('es',{maximumFractionDigits:1}).format(num/(1024**unit))+' '+['B','KiB','MiB','GiB'][unit];
}
export function dimensions(width,height){
  return [width,height].every(Number.isFinite)?Math.round(width)+' × '+Math.round(height)+' px':'No disponible';
}
export function safeLabel({top,right,bottom,left}){
  return 'Arriba '+top+' · Der. '+right+' · Abajo '+bottom+' · Izq. '+left+' px';
}
