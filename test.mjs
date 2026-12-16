import { test } from "node:test";
import assert from "node:assert/strict";
import {
  newCareer,
  dispatch,
  balance,
  calendar,
  validate,
  save,
  load,
  SAVE_KEY,
} from "./engine.mjs";
const advance = (s, n) => {
  for (let i = 0; i < n; i++) s = dispatch(s, { type: "advance" });
  return s;
};
test("inicio 5000 EUR, 600, 20 EUR", () => {
  let s = newCareer();
  assert.equal(balance(s), 500000);
  assert.equal(s.members, 600);
  assert.equal(s.fee, 2000);
});
test("cuota única de 12000 y año de 52 semanas", () => {
  let s = advance(newCareer(), 52);
  assert.equal(s.year, 2028);
  assert.equal(s.week, 1);
  assert.equal(balance(s), 1700000);
  assert.deepEqual(s.collections, [2027]);
  s = advance(s, 4);
  assert.equal(balance(s), 2900000);
  assert.deepEqual(s.collections, [2027, 2028]);
});
test("cuota dentro del rango y cambio posterior al cobro para año siguiente", () => {
  let s = advance(newCareer(), 4);
  assert.throws(() => dispatch(s, { type: "fee", amount: 1499 }));
  s = dispatch(s, { type: "fee", amount: 3000 });
  assert.equal(s.fee, 2000);
  s = advance(s, 48);
  assert.equal(s.fee, 3000);
});
test("presupuesto no mueve efectivo", () => {
  let s = dispatch(newCareer(), {
    type: "budget",
    category: "cultos",
    amount: 20000,
  });
  assert.equal(balance(s), 500000);
  assert.equal(s.budget.cultos, 20000);
});
test("gasto real y rechazo sin mutar", () => {
  let s = newCareer();
  let t = dispatch(s, { type: "expense", category: "cultos", amount: 10001 });
  assert.equal(balance(t), 489999);
  assert.equal(balance(s), 500000);
  assert.throws(() =>
    dispatch(s, { type: "expense", category: "cultos", amount: 500001 }),
  );
  assert.throws(() =>
    dispatch(s, { type: "expense", category: "cultos", amount: 1.5 }),
  );
  assert.equal(s.revision, 0);
});
test("campaña cambia saldo y cofrades, sin límite artificial de acciones", () => {
  let s = newCareer();
  for (let i = 0; i < 6; i++) s = dispatch(s, { type: "campaign" });
  assert.equal(s.members, 612);
  assert.equal(balance(s), 440000);
  assert.equal(s.week, 1);
});
test("Jueves Santo 2027 y 2028 se calculan correctamente", () => {
  assert.equal(
    calendar(2027).find((e) => e.id === "jueves").date,
    "2027-03-25",
  );
  assert.equal(
    calendar(2028).find((e) => e.id === "jueves").date,
    "2028-04-13",
  );
});
test("guardado separado, recuperación exacta", () => {
  let m = new Map();
  const st = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
  };
  assert.equal(load(st), null);
  const s = advance(newCareer(), 7);
  save(st, s);
  assert.deepEqual(load(st), s);
  assert.equal(m.size, 1);
  assert.ok(m.has(SAVE_KEY));
  m.set(SAVE_KEY, "{");
  assert.throws(() => load(st));
});
test("rechazo estado dañado", () => {
  const s = newCareer();
  s.ledger.push({ ...s.ledger[0] });
  assert.throws(() => validate(s));
});

test("una sola modificación anual de cuota", () => {
  let s = dispatch(newCareer(), { type: "fee", amount: 2500 });
  assert.throws(() => dispatch(s, { type: "fee", amount: 2600 }));
  s = advance(s, 52);
  assert.doesNotThrow(() => dispatch(s, { type: "fee", amount: 2600 }));
});
test("compra y mantenimiento del inventario", () => {
  let s = newCareer();
  s = dispatch(s, { type: "buy", id: "robe" });
  assert.equal(balance(s), 491500);
  assert.equal(s.inventory.length, 4);
  s = dispatch(s, { type: "maintain", id: "trono-ecce" });
  assert.equal(balance(s), 486500);
  assert.equal(s.inventory[0].condition, 100);
  assert.throws(() => dispatch(s, { type: "maintain", id: "trono-ecce" }));
});
