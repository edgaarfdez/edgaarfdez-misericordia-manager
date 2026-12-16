// Núcleo de desarrollo aislado. Parámetros de balance provisionales, NO cuentas reales.
export const CONFIG = Object.freeze({
  opening: 500000,
  members: 600,
  fee: 2000,
  feeMin: 1500,
  feeMax: 3000,
  weeks: 52,
  firstYear: 2027,
  collectionWeek: 4,
});
export const CATALOG = Object.freeze([
  { id: "candles", name: "Cirios / Cirios", price: 1800 },
  { id: "robe", name: "Túnica / Túnica", price: 8500 },
  { id: "lantern", name: "Farol / Farol", price: 12000 },
  {
    id: "flowers",
    name: "Ornamentación floral / Ornamentación floral",
    price: 9000,
  },
]); // precios de prueba; no cotizaciones de proveedores
const START_ASSETS = [
  {
    id: "trono-ecce",
    name: "Trono del Ecce-Homo",
    condition: 90,
    protected: true,
  },
  {
    id: "trono-clemencia",
    name: "Trono de la Clemencia",
    condition: 90,
    protected: true,
  },
  { id: "cruz-guia", name: "Cruz de guía", condition: 90, protected: true },
]; // identificación del catálogo histórico; estado simulado
export const CATEGORIES = Object.freeze([
  "cultos",
  "bandas",
  "instalaciones",
  "conservacion",
  "seguros",
  "procesiones",
  "accion-social",
  "comunicacion",
  "grupo-joven",
  "administracion",
  "imprevistos",
]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fail = (m) => {
  throw Error(m);
};
const money = (n) => Number.isSafeInteger(n) && n >= 0;
export const balance = (s) => s.ledger.reduce((n, m) => n + m.amount, 0);
export function newCareer() {
  return {
    schema: 1,
    year: CONFIG.firstYear,
    week: 1,
    revision: 0,
    members: 600,
    satisfaction: 70,
    fee: 2000,
    feeNext: 2000,
    level: 1,
    collections: [],
    ledger: [
      {
        id: "opening",
        year: 2027,
        week: 1,
        category: "opening",
        amount: 500000,
      },
    ],
    budget: Object.fromEntries(CATEGORIES.map((k) => [k, 0])),
    inventory: structuredClone(START_ASSETS),
    events: [],
    feeChangedYear: null,
    nextId: 1,
  };
}
function record(s, category, amount) {
  if (!Number.isSafeInteger(amount) || !amount) fail("Importe inválido");
  s.ledger.push({
    id: `m${s.nextId++}`,
    year: s.year,
    week: s.week,
    category,
    amount,
  });
}
export function validate(s) {
  if (
    !s ||
    s.schema !== 1 ||
    !Number.isInteger(s.year) ||
    s.year < 2027 ||
    !Number.isInteger(s.week) ||
    s.week < 1 ||
    s.week > 52 ||
    !Number.isSafeInteger(s.revision) ||
    s.revision < 0 ||
    !Number.isSafeInteger(s.members) ||
    s.members < 0 ||
    !Number.isInteger(s.satisfaction) ||
    s.satisfaction < 0 ||
    s.satisfaction > 100 ||
    !Number.isInteger(s.level) ||
    s.level < 1 ||
    ![s.fee, s.feeNext].every((x) => money(x) && x >= 1500 && x <= 3000) ||
    !Array.isArray(s.ledger) ||
    !Array.isArray(s.collections) ||
    !Array.isArray(s.inventory) ||
    !Array.isArray(s.events) ||
    !Number.isSafeInteger(s.nextId) ||
    s.nextId < 1
  )
    fail("Estado inválido");
  if (
    s.ledger[0]?.id !== "opening" ||
    s.ledger[0]?.amount !== CONFIG.opening ||
    s.ledger.some(
      (m) =>
        !m ||
        typeof m.id !== "string" ||
        !Number.isSafeInteger(m.amount) ||
        m.amount === 0,
    ) ||
    new Set(s.ledger.map((m) => m.id)).size !== s.ledger.length ||
    !Number.isSafeInteger(balance(s))
  )
    fail("Libro inválido");
  if (
    new Set(s.collections).size !== s.collections.length ||
    s.collections.some((y) => !Number.isInteger(y) || y < 2027 || y > s.year)
  )
    fail("Cuotas inválidas");
  if (!s.budget || CATEGORIES.some((k) => !money(s.budget[k])))
    fail("Presupuesto inválido");
  if (
    s.inventory.some(
      (a) =>
        !a ||
        typeof a.id !== "string" ||
        typeof a.name !== "string" ||
        !Number.isInteger(a.condition) ||
        a.condition < 0 ||
        a.condition > 100 ||
        typeof a.protected !== "boolean",
    ) ||
    new Set(s.inventory.map((a) => a.id)).size !== s.inventory.length
  )
    fail("Inventario inválido");
  return s;
}
export function easter(year) {
  const a = year % 19,
    b = Math.floor(year / 100),
    c = year % 100,
    d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451),
    v = h + l - 7 * m + 114;
  return new Date(Date.UTC(year, Math.floor(v / 31) - 1, (v % 31) + 1));
}
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
export function weekOf(date) {
  const y = date.getUTCFullYear();
  return Math.min(52, 1 + Math.floor((date - Date.UTC(y, 0, 1)) / 604800000));
}
export function calendar(year) {
  const firstMarch = new Date(Date.UTC(year, 2, 1));
  const friday = addDays(firstMarch, (5 - firstMarch.getUTCDay() + 7) % 7);
  return [
    {
      id: "tres-gracias",
      name: "Tres Gracias / Tres Grazas",
      date: friday,
      source: "tradición prevista",
    },
    {
      id: "jueves",
      name: "Jueves Santo / Xoves Santo",
      date: addDays(easter(year), -3),
      source: "litúrgico",
    },
    {
      id: "san-juan",
      name: "San Juan Evangelista / San Xoán Evanxelista",
      date: new Date(Date.UTC(year, 11, 27)),
      source: "festividad litúrgica; acto por confirmar",
    },
  ]
    .map((e) => ({
      ...e,
      date: e.date.toISOString().slice(0, 10),
      week: weekOf(e.date),
    }))
    .sort((a, b) => a.week - b.week);
}
// Reducer puro: un comando inválido no altera el estado anterior.
export function dispatch(prev, command) {
  validate(prev);
  const s = structuredClone(prev);
  switch (command.type) {
    case "fee": {
      if (s.feeChangedYear === s.year) fail("La cuota ya se modificó este año");
      const n = command.amount;
      if (!money(n) || n < 1500 || n > 3000) fail("Cuota entre 15 y 30 €");
      if (s.collections.includes(s.year)) s.feeNext = n;
      else {
        s.fee = n;
        s.feeNext = n;
      }
      s.feeChangedYear = s.year;
      break;
    }
    case "budget": {
      if (!CATEGORIES.includes(command.category) || !money(command.amount))
        fail("Presupuesto inválido");
      s.budget[command.category] = command.amount;
      break;
    }
    case "expense": {
      if (
        !CATEGORIES.includes(command.category) ||
        !money(command.amount) ||
        command.amount === 0 ||
        command.amount > balance(s)
      )
        fail("Gasto no permitido");
      record(s, command.category, -command.amount);
      break;
    }
    case "campaign": {
      const cost = 10000;
      if (balance(s) < cost) fail("Saldo insuficiente");
      record(s, "comunicacion", -cost);
      s.members += 2;
      s.satisfaction = clamp(s.satisfaction + 1, 0, 100);
      break;
    }
    case "buy": {
      const p = CATALOG.find((p) => p.id === command.id);
      if (!p || balance(s) < p.price) fail("Compra no permitida");
      record(s, "compra-bien", -p.price);
      s.inventory.push({
        id: `a${s.nextId++}`,
        name: p.name,
        condition: 100,
        protected: false,
      });
      break;
    }
    case "maintain": {
      const item = s.inventory.find((a) => a.id === command.id);
      if (!item || item.condition === 100) fail("No necesita mantenimiento");
      const cost = 5000;
      if (balance(s) < cost) fail("Saldo insuficiente");
      record(s, "conservacion", -cost);
      item.condition = Math.min(100, item.condition + 10);
      break;
    }
    case "advance": {
      if (s.week === CONFIG.collectionWeek && !s.collections.includes(s.year)) {
        const total = s.members * s.fee;
        if (total) record(s, "cuotas", total);
        s.collections.push(s.year);
      }
      for (const e of calendar(s.year).filter((e) => e.week === s.week))
        s.events.push({ year: s.year, week: s.week, id: e.id });
      if (s.week === 52) {
        for (const a of s.inventory) a.condition = Math.max(0, a.condition - 5);
        s.year++;
        s.week = 1;
        s.fee = s.feeNext;
      } else s.week++;
      break;
    }
    default:
      fail("Comando desconocido");
  }
  s.revision++;
  return validate(s);
}
export const SAVE_KEY = "misericordia-next-dev-v1";
export function save(store, state) {
  validate(state);
  const raw = JSON.stringify(state);
  store.setItem(SAVE_KEY, raw);
  if (store.getItem(SAVE_KEY) !== raw) fail("No se pudo verificar el guardado");
}
export function load(store) {
  const raw = store.getItem(SAVE_KEY);
  return raw === null ? null : validate(JSON.parse(raw));
}
