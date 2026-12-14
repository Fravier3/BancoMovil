import test from 'node:test';
import assert from 'node:assert/strict';
import {sanitizeLog,byteLabel,dimensions,safeLabel} from '../src/model.js';
test('filtra entradas desconocidas, evita campos de texto y limita el tamaño',()=>{
  const valid={event:'inicio',at:1,ignored:'hola'};
  assert.deepEqual(sanitizeLog([null,{},valid,{event:'constructor',at:1},{event:'fondo',at:Infinity},{event:'fondo',at:1e20}]),[{event:'inicio',at:1}]);
  assert.equal(sanitizeLog(Array(40).fill(valid)).length,25);
  assert.deepEqual(sanitizeLog(null),[]);
});
test('formato claro sin fingir capacidades',()=>{
  assert.equal(byteLabel(null),'No disponible');assert.equal(byteLabel(0),'0 B');assert.equal(byteLabel(1024),'1 KiB');
  assert.equal(dimensions(390,742.9),'390 × 743 px');assert.equal(dimensions(null,742.9),'No disponible');
  assert.equal(safeLabel({top:47,right:0,bottom:34,left:0}),'Arriba 47 · Der. 0 · Abajo 34 · Izq. 0 px');
});
