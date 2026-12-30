import { verify } from "./simulation.mjs";
import { zlibSync, unzlibSync, strToU8, strFromU8 } from "fflate";
const key = "mm.v02.career", marca="MM394:";
let source = null, validada = null;
// Las partidas pequeñas y todos los originales siguen siendo JSON plano.
// Reservar espacio para el histórico y la copia de seguridad de censos grandes.
function codificar(raw, umbral) {
  if (raw.length < umbral) return raw;
  const bytes = zlibSync(strToU8(raw), {level:1});
  let b = "";
  for(let i=0;i<bytes.length;i+=16384)b+=String.fromCharCode(...bytes.subarray(i,i+16384));
  const corto = marca+btoa(b);
  return corto.length < raw.length ? corto : raw;
}
function leer(raw) {
  if(raw.startsWith(marca)){
    const bytes=Uint8Array.from(atob(raw.slice(marca.length)),c=>c.charCodeAt(0));
    raw=strFromU8(unzlibSync(bytes));
  }
  return verify(JSON.parse(raw));
}
function cargar(raw) {
  if (raw) {
    try { return {dato:leer(raw),texto:raw} }
    catch {
      const backup=localStorage.getItem(key+".backup");
      if (!backup) throw Error("invalid");
      return {dato:leer(backup),texto:backup};
    }
  }
  const backup=localStorage.getItem(key+".backup");
  return {dato:backup?leer(backup):null,texto:backup};
}
export function copiaGuardada() {
  return cargar(localStorage.getItem(key)).dato;
}
export function recover() {
  source = localStorage.getItem(key);
  validada = null;
  const {dato,texto}=cargar(source);
  validada=texto;
  return dato;
}
export function commit(next, prior, restart = false) {
  const raw = codificar(JSON.stringify(verify(next)), 1400000);
  const respaldo = prior && codificar(JSON.stringify(prior), 800000);
  escribir(raw,respaldo,restart);
}
// El último JSON verificado ya es una instantánea inmutable. No volver a analizar,
// validar y serializar el censo anterior al abrir una puerta o guardar la posición.
export function guardarActual(next) {
  const raw = codificar(JSON.stringify(verify(next)), 1400000);
  const respaldo = validada && !validada.startsWith(marca) ? codificar(validada,800000) : validada;
  escribir(raw,respaldo,false);
}
function escribir(raw,respaldo,restart) {
  if (localStorage.getItem(key) !== source) throw Error("conflict");
  if (respaldo) localStorage.setItem(key + (restart ? ".previous" : ".backup"), respaldo);
  if (restart) localStorage.setItem(key + ".backup", raw);
  localStorage.setItem(key, raw);
  if (localStorage.getItem(key) !== raw) throw Error("store");
  source = validada = raw;
}
