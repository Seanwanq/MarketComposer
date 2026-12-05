// 本地存储：布局存档 + 自定义物品（淘宝截图做出来的那些）
import {CATALOG, BY_KEY} from './catalog.js';

const K_LAY = 'mc.layouts', K_CUS = 'mc.custom', K_CUR = 'mc.current';
const rd = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } };
const wr = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export let custom = rd(K_CUS, []);

export function allItems() { return [...CATALOG, ...custom]; }
export function getDef(key) { return BY_KEY[key] || custom.find(d => d.key === key) || null; }

export function addCustom(def) {
  def.key = def.key || 'c' + Date.now().toString(36);
  def.mine = 1;
  custom = custom.filter(d => d.key !== def.key).concat([def]);
  wr(K_CUS, custom);
  return def;
}
export function removeCustom(key) { custom = custom.filter(d => d.key !== key); wr(K_CUS, custom); }
export function importCustom(list) {
  for (const d of list) if (d && d.name && d.w) addCustom(d);
  return custom;
}

export const layouts = {
  list: () => Object.keys(rd(K_LAY, {})).sort(),
  get: (n) => rd(K_LAY, {})[n] || null,
  save(n, data) { const a = rd(K_LAY, {}); a[n] = {...data, savedAt: new Date().toISOString()}; wr(K_LAY, a); wr(K_CUR, n); },
  del(n) { const a = rd(K_LAY, {}); delete a[n]; wr(K_LAY, a); },
  current: () => rd(K_CUR, null),
  setCurrent: (n) => wr(K_CUR, n),
};
