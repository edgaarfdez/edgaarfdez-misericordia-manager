import { verify } from "./simulation.mjs";
const key = "mm.v02.career";
let source = null;
export function copiaGuardada() {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return verify(JSON.parse(raw));
  } catch {
    const backup = localStorage.getItem(key + ".backup");
    if (!backup) throw Error("invalid");
    return verify(JSON.parse(backup));
  }
}
export function recover() {
  source = localStorage.getItem(key);
  return copiaGuardada();
}
export function commit(next, prior, restart = false) {
  let raw = JSON.stringify(verify(next));
  if (localStorage.getItem(key) !== source) throw Error("conflict");
  if (prior)
    localStorage.setItem(
      key + (restart ? ".previous" : ".backup"),
      JSON.stringify(prior),
    );
  if (restart) localStorage.setItem(key + ".backup", raw);
  localStorage.setItem(key, raw);
  if (localStorage.getItem(key) !== raw) throw Error("store");
  source = raw;
}

