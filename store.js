import { verify } from "./simulation.mjs";
import { zlibSync, unzlibSync, strToU8, strFromU8 } from "fflate";
const key = "mm.v02.career", marca="MM394:";
let source = null;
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
export function copiaGuardada() {
  const raw = localStorage.getItem(key);
  if(raw){
    try {return leer(raw)}
    catch {
      const backup=localStorage.getItem(key+".backup");
      if(!backup)throw Error("invalid");
      return leer(backup);
    }
  }
  const backup=localStorage.getItem(key+".backup");
  return backup?leer(backup):null;
}
export function recover() {
  source = localStorage.getItem(key);
  return copiaGuardada();
}
export function commit(next, prior, restart = false) {
  const raw = codificar(JSON.stringify(verify(next)), 1400000);
  const respaldo = prior && codificar(JSON.stringify(prior), 800000);
  if (localStorage.getItem(key) !== source) throw Error("conflict");
  if (prior) localStorage.setItem(key + (restart ? ".previous" : ".backup"), respaldo);
  if (restart) localStorage.setItem(key + ".backup", raw);
  localStorage.setItem(key, raw);
  if (localStorage.getItem(key) !== raw) throw Error("store");
  source = raw;
}

/** Partidas que hay en este navegador: la actual, la copia automática y la carrera anterior. Una copia dañada se cuenta, pero no se abre. */
export function copias() {
  return ["", ".backup", ".previous"].flatMap((clave) => {
    const raw = localStorage.getItem(key + clave);
    if (!raw) return [];
    try { return [{ clave, s: leer(raw) }]; } catch { return [{ clave, s: null }]; }
  });
}
