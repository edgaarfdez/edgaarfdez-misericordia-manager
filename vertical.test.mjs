import test from "node:test";
import assert from "node:assert/strict";
import { fresh, play, verify, events } from "./simulation.mjs";
import { balance } from "./engine.mjs";
import { recover, commit } from "./store.js";
const advance = (s, n) => {
  while (n--) s = play(s, { type: "advance" });
  return s;
};
test("52 semanas, cuotas exactas, cero duplicados, gastos y conservación", () => {
  let s = advance(fresh(), 52);
  assert.equal(balance(s), 1136000);
  assert.equal(s.inventory[1].condition, 85);
  assert.equal(s.year, 2028);
  assert.equal(s.events.length, 3);
  assert.equal(s.log.length, 52);
});
test("centimos y cuotas tras campaña", () => {
  let s = play(fresh(), { type: "campaign" });
  s = play(s, { type: "fee", amount: 2150 });
  s = advance(s, 4);
  assert.equal(
    s.ledger.find((m) => m.category === "cuotas").amount,
    602 * 2150,
  );
  assert.throws(() => play(s, { type: "fee", amount: 2200 }));
});
test("cada acto solo una vez, recompensa al cierre de su semana", () => {
  let e = events(2027)[0],
    c = { type: "prepare", id: e.id },
    s = play(fresh(), c);
  assert.throws(() => play(s, c));
  assert.equal(s.satisfaction, 70);
  s = advance(s, e.week);
  assert.equal(s.satisfaction, 75);
  assert.equal(s.events[0].ready, true);
  assert.throws(() => play(s, c));
});
test("deuda y recuperación sin destitución", () => {
  let s = advance(
    play(fresh(), { type: "expense", amount: 500000, category: "seguros" }),
    3,
  );
  assert.equal(s.arrears, 27000);
  s = advance(s, 1);
  assert.equal(s.arrears, 0);
  assert.equal(balance(s), 1164000);
});
test("límite del almacén y protección", () => {
  let s = fresh(),
    c = { type: "buy", id: "candles" };
  for (let i = 0; i < 21; i++) s = play(s, c);
  assert.throws(() => play(s, c));
  s.inventory.shift();
  assert.throws(() => verify(s));
});
test("12 temporadas, conciliación y 36 actos", () => {
  let s = advance(fresh(), 624);
  assert.equal(s.year, 2039);
  assert.equal(s.events.length, 36);
  assert.equal(s.collections.length, 12);
  assert.equal(new Set(s.ledger.map((m) => m.id)).size, s.ledger.length);
});
test("reserva, escritura concurrente e independencia del legado", () => {
  let m = new Map([["misericordia-next-dev-v1", "legacy"]]);
  globalThis.localStorage = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
  };
  assert.equal(recover(), null);
  let s = fresh();
  commit(s, null, true);
  commit(advance(s, 1), s);
  assert.equal(recover().week, 2);
  m.set("mm.v02.career", "{");
  assert.throws(() => commit(s, null));
  assert.deepEqual(recover(), s);
  assert.equal(m.get("misericordia-next-dev-v1"), "legacy");
});
