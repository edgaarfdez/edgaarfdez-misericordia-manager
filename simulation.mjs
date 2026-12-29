import {temporada,validarTemporada} from './viva/temporada.mjs'
import {orden,validarSalida} from './viva/marcha.mjs'
import {migrar37,gestionar37,conciliar,reserva} from './hermandad37.mjs'
import {validarVida} from './validar3611.mjs'
import {migrar,cerrarSemana} from './ciudad34.mjs'
import {sesion,validarCarrera} from './junta33.mjs'
import { newCareer, dispatch, validate, balance, calendar } from "./engine.mjs";
export function fresh() {
  let s = newCareer();
  Object.assign(s, {
    edition: 2,
    prepared: [],
    peak: 600,
    history: [],
    xp: 0,
    log: [],
    arrears: 0,
  });
  Object.assign(s.budget, {
    cultos: 150000,
    instalaciones: 364000,
    seguros: 96000,
    administracion: 104000,
    conservacion: 75000,
    comunicacion: 40000,
  });
  migrar(s);
  validarCarrera(s);validarVida(s.ciudad);migrar37(s);validarSalida(s);
  return s;
}
const check = (b) => {
  if (!b) throw Error("invalid");
};
export function verify(s) {
  validate(s);
  check(
    s.edition === 2 &&
      Number.isSafeInteger(s.xp) &&
      s.xp >= 0 &&
      s.level === Math.min(100, 1 + Math.floor(s.xp / 100)) &&
      Number.isSafeInteger(s.arrears) &&
      s.arrears >= 0 &&
      s.peak >= s.members &&
      Number.isSafeInteger(s.peak),
  );
  check(
    Array.isArray(s.history) &&
      s.history.every(
        (r) => Number.isSafeInteger(r.year) && Number.isSafeInteger(r.total),
      ) &&
      Array.isArray(s.log) &&
      s.log.length === s.revision &&
      Array.isArray(s.prepared) &&
      new Set(s.prepared).size === s.prepared.length,
  );
  check(
    s.inventory.length <= 24 &&
      ["trono-ecce", "trono-clemencia", "cruz-guia"].every((id) =>
        s.inventory.some((a) => a.id === id && a.protected),
      ),
  );
  check(
    balance(s) >= 0 &&
      s.collections.length === s.year - 2027 + Number(s.week > 4) &&
      s.collections.every(
        (y, i) =>
          y === 2027 + i &&
          s.ledger.filter((m) => m.category === "cuotas" && m.year === y)
            .length === 1,
      ),
  );
  check(
    s.ledger.filter((m) => m.category === "cuotas").length ===
      s.collections.length,
  );
  migrar(s);
  validarCarrera(s);validarVida(s.ciudad);migrar37(s);validarSalida(s);validarTemporada(s);
  return s;
}
export const events = (y) =>
  calendar(y).map((e, i) => ({ ...e, cost: [35000, 85000, 30000][i] }));
export function play(prev, c) {
  verify(prev);
  if(c.type==='salida')return verify(orden(prev,c));
  if(prev.hermandad.salida)throw Error('Cierra primero la salida en curso');
  if(c.type==='temporada')return verify(temporada(prev,c));
  if(c.type==="gestion")return verify(gestionar37(prev,c));
  if(["convocar","votar","desconvocar","firmar"].includes(c.type))return sesion(prev,c,play,verify);
  const { year, week } = prev;
  if (c.type === "buy" && prev.inventory.length >= 24) throw Error("capacity");
  if (c.type === "buy" && prev.arrears) throw Error("debt");
  let s,
    change = 0;
  if (c.type === "prepare") {
    let e = events(year).find((v) => v.id === c.id);
    check(e && week <= e.week && !prev.prepared.includes(e.id));
    s = dispatch(prev, { type: "expense", amount: e.cost, category: "cultos" });
    s.prepared.push(e.id);
  } else if(c.type==='advance'){
    const copia=structuredClone(prev)
    cerrarSemana(copia)
    s=dispatch(copia,c)
  } else s = dispatch(prev, c);
  if (c.type === "advance") {
    if(week===4){
      const aplazados=s.hermandad.socios.filter(a=>a.aplazar===year)
      if(aplazados.length)s.ledger.push({id:'pendiente'+year,year,week,category:'recibos-pendientes',amount:-s.fee*aplazados.length})
    }
    function pay(category, due) {
      let amount = Math.min(balance(s)-reserva(s), due);
      if (amount)
        s.ledger.push({
          id: "m" + s.nextId++,
          year,
          week,
          category,
          amount: -amount,
        });
      s.arrears += due - amount;
    }
    let due = s.arrears;
    s.arrears = 0;
    pay("atrasos", due);
    pay("instalaciones", 7000);
    pay("administracion", 2000);
    if (week === 6) pay("seguros", 96000);
    if (s.arrears) change--;
    for (let e of events(year).filter((x) => x.week === week)) {
      let ok = s.prepared.includes(e.id);
      s.events.find((v) => v.year === year && v.id === e.id).ready = ok;
      change += ok ? 5 : -4;
      s.xp += ok ? 40 : 0;
    }
    if (week % 4 === 0) {
      let delta = Math.round(
        (s.satisfaction - 65) / 9 -
          (prev.fee - 2000) / 440 -
          (s.arrears ? 3 : 0),
      );
      s.members = Math.max(1, s.members + delta);
    }
    if (week === 52) {
      s.history.push({ year, total: balance(s), members: s.members });
      change += s.inventory.slice(0, 3).every((a) => a.condition >= 85)
        ? 3
        : -3;
      s.prepared = [];
      s.xp += 50;
    }
    s.xp++;
  }
  if (c.type === "maintain") s.xp += 5;
  s.satisfaction = Math.min(100, Math.max(0, s.satisfaction + change));
  s.peak = Math.max(s.members, s.peak);
  s.level = Math.min(100, 1 + Math.floor(s.xp / 100));
  conciliar(s,prev);
  s.log.push({ year, week, ...c });
  return verify(s);
}
