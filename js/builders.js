// 程序化模型构建器。约定：单位 = 厘米；每个 builder 返回 Group，
// 其底面在 y=0，XZ 以原点为中心，+Z 朝向客人（摊位正面）。
import * as THREE from 'three';

const _mats = new Map();
export function mat(color, {rough = .72, metal = 0, trans = 0, flat = false} = {}) {
  const key = `${color}|${rough}|${metal}|${trans}|${flat}`;
  if (!_mats.has(key)) {
    _mats.set(key, new THREE.MeshStandardMaterial({
      color, roughness: rough, metalness: metal,
      transparent: trans > 0, opacity: trans > 0 ? 1 - trans : 1,
      side: flat ? THREE.DoubleSide : THREE.FrontSide,
    }));
  }
  return _mats.get(key);
}

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(.5, .5, 1, 20);
const SPH = new THREE.SphereGeometry(.5, 18, 12);

function m(geo, material, w, h, d, x = 0, y = 0, z = 0, ry = 0) {
  const o = new THREE.Mesh(geo, material);
  o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); o.rotation.y = ry;
  o.castShadow = true; o.receiveShadow = true;
  return o;
}
const box = (mt, w, h, d, x, y, z, ry) => m(BOX, mt, w, h, d, x, y, z, ry);
const cyl = (mt, dia, h, x, y, z) => m(CYL, mt, dia, h, dia, x, y, z);
const sph = (mt, dia, x, y, z) => m(SPH, mt, dia, dia, dia, x, y - dia / 2, z);

function shade(hex, f) { // f<1 变暗, f>1 变亮
  const c = new THREE.Color(hex); c.multiplyScalar(f); return c.getHex();
}

/* ─────────── 底座类 ─────────── */

// 折叠长桌 / 市集摊桌
export function table(w, d, h, c) {
  const g = new THREE.Group(), top = mat(c), leg = mat(shade(c, .55));
  const t = 3.5;
  g.add(box(top, w, t, d, 0, h - t, 0));
  const ix = w / 2 - 6, iz = d / 2 - 5;
  for (const [x, z] of [[-ix, -iz], [ix, -iz], [-ix, iz], [ix, iz]])
    g.add(box(leg, 4, h - t, 4, x, 0, z));
  g.add(box(leg, w - 14, 3, 3, 0, h * .35, -iz));
  g.add(box(leg, w - 14, 3, 3, 0, h * .35, iz));
  return g;
}

// 带桌布的桌子：布面垂到地
export function draped(w, d, h, c) {
  const g = new THREE.Group(), cl = mat(c, {rough: .95});
  g.add(box(mat(shade(c, .8), {rough: .95}), w, 2, d, 0, h - 2, 0));
  g.add(box(cl, w + 2, h - 2, 1.5, 0, 0, d / 2 + .5));   // 正面垂布
  g.add(box(cl, w + 2, h - 2, 1.5, 0, 0, -d / 2 - .5));
  g.add(box(cl, 1.5, h - 2, d + 2, -w / 2 - .5, 0, 0));
  g.add(box(cl, 1.5, h - 2, d + 2, w / 2 + .5, 0, 0));
  // 轻微褶皱
  for (let i = 0; i < 5; i++)
    g.add(box(mat(shade(c, .88), {rough: .95}), 2, h - 6, 1,
      -w / 2 + (i + .5) * w / 5, 0, d / 2 + 1.4));
  return g;
}

// 木箱（可翻过来当抬高块）
export function crate(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c), dk = mat(shade(c, .72));
  g.add(box(p, w, 2, d, 0, h - 2, 0));
  g.add(box(dk, w, h - 2, 1.6, 0, 0, d / 2));
  g.add(box(dk, w, h - 2, 1.6, 0, 0, -d / 2));
  g.add(box(dk, 1.6, h - 2, d, -w / 2, 0, 0));
  g.add(box(dk, 1.6, h - 2, d, w / 2, 0, 0));
  g.add(box(mat(shade(c, .6)), w + 1, 2, 2, 0, h * .45, d / 2));
  return g;
}

/* ─────────── 展示架类 ─────────── */

// 阶梯式展示台（tiers 层，向后升高）
export function steps(w, d, h, c, tiers = 3) {
  const g = new THREE.Group(), p = mat(c), dk = mat(shade(c, .7));
  const sd = d / tiers, sh = h / tiers;
  for (let i = 0; i < tiers; i++) {
    const z = d / 2 - sd * (i + .5), y = sh * i;
    g.add(box(p, w, 2.2, sd, 0, y + sh - 2.2, z));         // 踏面
    g.add(box(dk, w, sh - 2.2, 1.8, 0, y, z + sd / 2 - .9)); // 立面
  }
  g.add(box(dk, 1.6, h, d, -w / 2 + .8, 0, 0));
  g.add(box(dk, 1.6, h, d, w / 2 - .8, 0, 0));
  return g;
}

// 开放层架（tiers 层水平板 + 四柱）
export function shelf(w, d, h, c, tiers = 3) {
  const g = new THREE.Group(), p = mat(c), po = mat(shade(c, .6));
  for (let i = 0; i < tiers; i++) {
    const y = i === 0 ? 1 : (h - 2) * i / (tiers - 1);
    g.add(box(p, w - 3, 2, d - 2, 0, y, 0));
  }
  const ix = w / 2 - 1.5, iz = d / 2 - 1.5;
  for (const [x, z] of [[-ix, -iz], [ix, -iz], [-ix, iz], [ix, iz]])
    g.add(box(po, 3, h, 3, x, 0, z));
  return g;
}

// 金属网格层架（更轻透）
export function wirerack(w, d, h, c, tiers = 4) {
  const g = new THREE.Group(), wire = mat(c, {rough: .4, metal: .65});
  for (let i = 0; i < tiers; i++) {
    const y = (h - 4) * i / (tiers - 1) + 2;
    g.add(box(wire, w, 1, 1.4, 0, y, -d / 2 + 1));
    g.add(box(wire, w, 1, 1.4, 0, y, d / 2 - 1));
    for (let k = 0; k <= 6; k++) g.add(box(wire, 1.1, 1, d, -w / 2 + k * w / 6, y, 0));
  }
  const ix = w / 2 - 1, iz = d / 2 - 1;
  for (const [x, z] of [[-ix, -iz], [ix, -iz], [-ix, iz], [ix, iz]])
    g.add(cyl(wire, 2.4, h, x, 0, z));
  return g;
}

// 立板 / 洞洞板 / 网格墙（挂饰品）
export function panel(w, d, h, c) {
  const g = new THREE.Group(), f = mat(c), bar = mat(shade(c, .7), {rough: .45, metal: .5});
  g.add(box(f, w, h, Math.max(1.6, d * .3), 0, 0, 0));
  for (let i = 1; i < 6; i++) g.add(box(bar, w - 2, .8, .8, 0, h * i / 6, d * .2));
  // 支脚
  g.add(box(bar, 4, 3, d * 2.4, -w / 2 + 4, 0, 0));
  g.add(box(bar, 4, 3, d * 2.4, w / 2 - 4, 0, 0));
  return g;
}

// A 字架（双面招牌 / 黑板）
export function aframe(w, d, h, c) {
  const g = new THREE.Group(), fr = mat(c), bd = mat('#2b2f2c', {rough: .95});
  const lean = .22;
  for (const s of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.add(box(fr, w, h, 3, 0, 0, 0));
    leaf.add(box(bd, w - 7, h - 10, 1.2, 0, 5, 2));
    leaf.rotation.x = s * lean; leaf.position.z = s * h * lean / 2.4;
    g.add(leaf);
  }
  return g;
}

// 衣架 / 挂杆
export function garmentrack(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c, {rough: .35, metal: .7});
  g.add(cyl(p, 3, h, -w / 2 + 2, 0, 0));
  g.add(cyl(p, 3, h, w / 2 - 2, 0, 0));
  const bar = m(CYL, p, 2.4, w - 4, 2.4, 0, h - 2.4, 0); bar.rotation.z = Math.PI / 2;
  bar.position.y = h - 1.2; g.add(bar);
  for (const x of [-w / 2 + 2, w / 2 - 2]) g.add(box(p, 5, 2, d, x, 0, 0));
  return g;
}

/* ─────────── 招牌 / 文字 ─────────── */

// 立式横幅 / 旗帜（挂在摊前）
export function banner(w, d, h, c) {
  const g = new THREE.Group();
  g.add(box(mat(c, {rough: .9, flat: true}), w, h, .8, 0, 0, 0));
  g.add(box(mat('#d8d2c4', {rough: .9}), w * .72, h * .14, 1.2, 0, h * .6, .7));
  g.add(box(mat('#d8d2c4', {rough: .9}), w * .45, h * .07, 1.2, 0, h * .42, .7));
  return g;
}

// 桌面小立牌 / 价签
export function tent(w, d, h, c) {
  const g = new THREE.Group(), card = mat(c, {rough: .9});
  for (const s of [-1, 1]) {
    const f = box(card, w, h, .5, 0, 0, s * h * .17);
    f.rotation.x = s * .3; g.add(f);
  }
  g.add(box(mat('#4a4a4a'), w * .7, h * .1, .9, 0, h * .55, 1.1));
  return g;
}

// 立柱式招牌（高，过道可见）
export function tallsign(w, d, h, c) {
  const g = new THREE.Group(), po = mat('#6b5b44'), face = mat(c, {rough: .85});
  g.add(cyl(po, 4, h * .62, 0, 0, 0));
  g.add(box(face, w, h * .38, 2.5, 0, h * .62, 0));
  g.add(box(mat('#2f3330'), w - 6, h * .3, 1.2, 0, h * .66, 1.4));
  g.add(cyl(po, 26, 2.5, 0, 0, 0));
  return g;
}

/* ─────────── 货品类 ─────────── */

// 平托盘 / 展示盘
export function plate(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c);
  g.add(box(p, w, h * .4, d, 0, 0, 0));
  const r = Math.max(1, h * .6);
  g.add(box(p, w, r, 1.4, 0, h * .4, d / 2)); g.add(box(p, w, r, 1.4, 0, h * .4, -d / 2));
  g.add(box(p, 1.4, r, d, -w / 2, h * .4, 0)); g.add(box(p, 1.4, r, d, w / 2, h * .4, 0));
  return g;
}

// 篮 / 碗（上宽下窄）
export function bowl(w, d, h, c) {
  const g = new THREE.Group();
  const o = new THREE.Mesh(new THREE.CylinderGeometry(.5, .34, 1, 22, 1, true), mat(c, {flat: true}));
  o.scale.set(w, h, d); o.position.y = h / 2; o.castShadow = true; g.add(o);
  g.add(box(mat(shade(c, .8)), w * .68, 1, d * .68, 0, 0, 0));
  return g;
}

// 一摞东西（印刷品 / 书 / 布品）
export function stack(w, d, h, c) {
  const g = new THREE.Group(); const n = Math.max(2, Math.round(h / 2.2));
  for (let i = 0; i < n; i++)
    g.add(box(mat(shade(c, 1 - (i % 3) * .07)), w, h / n, d,
      (Math.random() - .5) * 1.6, h * i / n, (Math.random() - .5) * 1.6));
  return g;
}

// 小件阵列（蜡烛/陶器/首饰等，在 w×d 上铺一片）
export function cluster(w, d, h, c, {cols = 0, rows = 0, kind = 'cyl'} = {}) {
  const g = new THREE.Group();
  const dia = kind === 'cyl' ? Math.min(h * .8, 9) : Math.min(h, 8);
  cols = cols || Math.max(1, Math.floor(w / (dia + 2.5)));
  rows = rows || Math.max(1, Math.floor(d / (dia + 2.5)));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = -w / 2 + (i + .5) * w / cols, z = -d / 2 + (j + .5) * d / rows;
    const cc = shade(c, .9 + ((i + j) % 3) * .08);
    if (kind === 'sph') g.add(sph(mat(cc), dia, x, h, z));
    else if (kind === 'box') g.add(box(mat(cc), dia, h, dia * .7, x, 0, z, (i + j) * .3));
    else { g.add(cyl(mat(cc), dia, h, x, 0, z)); if (h > 8) g.add(box(mat('#3a3a3a'), .7, 1.6, .7, x, h, z)); }
  }
  return g;
}

// 挂卡展示（首饰卡插在板上）
export function cardboard(w, d, h, c) {
  const g = new THREE.Group();
  g.add(box(mat(c, {rough: .9}), w, h, 1.4, 0, 0, 0));
  const cols = Math.max(2, Math.floor(w / 9)), rows = Math.max(2, Math.floor(h / 11));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++)
    g.add(box(mat(shade('#f2ece0', .94 + (i % 2) * .05)), 7, 8, .6,
      -w / 2 + (i + .5) * w / cols, (j + .2) * h / rows, 1));
  return g;
}

// 首饰托 / 颈模
export function bust(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c, {rough: .6});
  g.add(cyl(p, w, 2.5, 0, 0, 0));
  g.add(cyl(p, w * .3, h * .55, 0, 2.5, 0));
  const t = new THREE.Mesh(new THREE.CylinderGeometry(w * .5, w * .22, h * .42, 18), p);
  t.position.y = 2.5 + h * .55 + h * .21; t.castShadow = true; g.add(t);
  return g;
}

/* ─────────── 灯光 / 氛围 ─────────── */

export function cliplamp(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c, {rough: .4, metal: .6});
  g.add(cyl(p, 3, h * .8, 0, 0, 0));
  const sh = new THREE.Mesh(new THREE.ConeGeometry(w / 2, h * .25, 18, 1, true), mat(c, {flat: true, rough: .45, metal: .5}));
  sh.position.set(0, h * .86, d * .3); sh.rotation.x = .5; g.add(sh);
  const b = sph(mat('#fff3d0', {rough: .2}), 5, 0, h * .84, d * .3); g.add(b);
  g.add(cyl(p, 20, 2, 0, 0, 0));
  return g;
}

export function stringlights(w, d, h, c) {
  const g = new THREE.Group(), wire = mat('#3a3a3a');
  const n = Math.max(4, Math.round(w / 18));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x = -w / 2 + t * w;
    const sag = Math.sin(t * Math.PI) * Math.min(12, h * .5);
    g.add(cyl(wire, .7, 5, x, h - sag - 5, 0));
    g.add(sph(mat('#ffe9ae', {rough: .25}), 4.5, x, h - sag - 5, 0));
  }
  return g;
}

export function plant(w, d, h, c) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(w * .34, w * .25, h * .3, 16), mat('#a9654a'));
  pot.position.y = h * .15; pot.castShadow = true; g.add(pot);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, r = w * .3 * (.4 + Math.random() * .6);
    const lf = box(mat(shade(c, .8 + Math.random() * .4)), 7, h * .5 * (.5 + Math.random() * .5), 2.5,
      Math.cos(a) * r, h * .25, Math.sin(a) * r, a);
    lf.rotation.z = (Math.random() - .5) * .7; g.add(lf);
  }
  return g;
}

export function vase(w, d, h, c) {
  const g = new THREE.Group();
  const v = new THREE.Mesh(new THREE.CylinderGeometry(w * .28, w * .36, h * .55, 18), mat(c, {rough: .3}));
  v.position.y = h * .275; v.castShadow = true; g.add(v);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * 6.28;
    g.add(cyl(mat('#6f8f63'), 1.2, h * .45, Math.cos(a) * 2, h * .55, Math.sin(a) * 2));
    g.add(sph(mat(shade('#e8a0b4', .85 + Math.random() * .3)), 5,
      Math.cos(a) * w * .22, h, Math.sin(a) * w * .22));
  }
  return g;
}

export function mirror(w, d, h, c) {
  const g = new THREE.Group();
  g.add(box(mat(c), w, h, 2.5, 0, 0, 0));
  g.add(box(mat('#cdd9df', {rough: .06, metal: .95}), w - 5, h - 5, 1, 0, 2.5, 1.6));
  g.add(box(mat(c), 6, 3, d * 2, 0, 0, 0));
  return g;
}

export function carpet(w, d, h, c) {
  const g = new THREE.Group();
  g.add(box(mat(c, {rough: .98}), w, 1, d, 0, 0, 0));
  g.add(box(mat(shade(c, .82), {rough: .98}), w - 12, 1.2, d - 12, 0, 1, 0));
  return g;
}

/* ─────────── 杂物 / 人 ─────────── */

export function chair(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c), dk = mat(shade(c, .65));
  const sh = h * .52;
  g.add(box(p, w, 3, d, 0, sh - 3, 0));
  g.add(box(p, w, h - sh, 3, 0, sh, -d / 2 + 2));
  const ix = w / 2 - 3, iz = d / 2 - 3;
  for (const [x, z] of [[-ix, -iz], [ix, -iz], [-ix, iz], [ix, iz]]) g.add(box(dk, 3.5, sh - 3, 3.5, x, 0, z));
  return g;
}

export function stool(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c);
  g.add(cyl(p, w, 4, 0, h - 4, 0));
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * 6.28;
    g.add(cyl(mat(shade(c, .6)), 3.5, h - 4, Math.cos(a) * w * .33, 0, Math.sin(a) * w * .33));
  }
  return g;
}

export function cashbox(w, d, h, c) {
  const g = new THREE.Group();
  g.add(box(mat(c, {rough: .4, metal: .4}), w, h * .75, d, 0, 0, 0));
  g.add(box(mat(shade(c, .8), {rough: .4, metal: .4}), w, h * .25, d * .9, 0, h * .75, 0));
  g.add(box(mat('#2b2b2b'), w * .3, 2, 3, 0, h * .9, d / 2));
  return g;
}

export function cardreader(w, d, h, c) {
  const g = new THREE.Group();
  g.add(cyl(mat('#3b3f45', {rough: .5}), w, h * .8, 0, 0, 0));
  const scr = box(mat('#1b2b3a', {rough: .2}), w * .8, h * .34, 2, 0, h * .6, 1);
  scr.rotation.x = -.35; g.add(scr);
  g.add(cyl(mat('#2b2f34'), w * 1.3, 2, 0, 0, 0));
  return g;
}

export function bin(w, d, h, c) {
  const g = new THREE.Group();
  const o = new THREE.Mesh(new THREE.CylinderGeometry(.5, .42, 1, 18, 1, true), mat(c, {flat: true}));
  o.scale.set(w, h, d); o.position.y = h / 2; o.castShadow = true; g.add(o);
  g.add(box(mat(shade(c, .8)), w * .8, 1, d * .8, 0, 0, 0));
  return g;
}

// 人形（摊主 / 客人），用于检查遮挡与站位
export function person(w, d, h, c) {
  const g = new THREE.Group(), sk = mat('#d9a98c'), cl = mat(c, {rough: .9});
  g.add(cyl(cl, w * .9, h * .46, 0, 0, 0));            // 腿
  g.add(box(cl, w, h * .32, d, 0, h * .46, 0));        // 躯干
  g.add(cyl(sk, w * .22, h * .15, 0, h * .75, 0));     // 颈
  g.add(sph(sk, w * .52, 0, h - w * .26, 0));          // 头
  return g;
}

// 平铺在桌面上的项链 / 手链（就是你们现在的样子）
export function flatchains(w, d, h, c) {
  const g = new THREE.Group();
  const n = Math.max(3, Math.round(w / 9));
  for (let i = 0; i < n; i++) {
    const len = d * (.55 + (i % 3) * .18), x = -w / 2 + (i + .5) * w / n;
    const ch = new THREE.Mesh(new THREE.TorusGeometry(len / 2, .45, 5, 20, Math.PI * 1.25),
      mat(i % 3 ? '#cdd3d8' : '#d9b46a', {rough: .25, metal: .9}));
    ch.position.set(x, Math.max(.8, h * .5), 0);
    ch.rotation.set(Math.PI / 2, 0, i * .35);
    ch.castShadow = true; g.add(ch);
  }
  return g;
}

/* ─────────── 场地结构 ─────────── */

// 主办方搭的木板桌：几块板拼成的台面 + 支架
export function planktable(w, d, h, c) {
  const g = new THREE.Group();
  const pl = mat(c, {rough: .88}), dk = mat(shade(c, .7), {rough: .9}), fr = mat('#6e6f73', {rough: .5, metal: .55});
  const n = Math.max(3, Math.round(d / 19)), gap = .7, pd = (d - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const z = -d / 2 + pd / 2 + i * (pd + gap);
    const b = box(i % 2 ? pl : mat(shade(c, .94), {rough: .9}), w, 3.2, pd, 0, h - 3.2, z);
    g.add(b);
  }
  g.add(box(dk, w + 1.5, 4.5, 2.2, 0, h - 4.6, d / 2 + .6));      // 前沿压条
  const ix = w / 2 - 9;
  for (const x of [-ix, ix]) {
    g.add(box(fr, 5, h - 4, 5, x, 0, -d / 2 + 7));
    g.add(box(fr, 5, h - 4, 5, x, 0, d / 2 - 7));
    g.add(box(fr, 5, 4, d - 12, x, h * .3, 0));
  }
  g.add(box(fr, w - 16, 4, 4, 0, h * .3, -d / 2 + 7));
  g.add(box(fr, w - 16, 4, 4, 0, h * .3, d / 2 - 7));
  return g;
}

// 市集棚架（kraam）：立柱 + 斜顶雨棚 + 后横杆，顶下可以挂东西
export function kraam(w, d, h, c) {
  const g = new THREE.Group();
  const po = mat('#8f949a', {rough: .35, metal: .75});
  const ix = w / 2 - 3, iz = d / 2 - 3;
  for (const [x, z] of [[-ix, -iz], [ix, -iz], [-ix, iz], [ix, iz]]) g.add(cyl(po, 5.5, h, x, 0, z));
  g.add(box(po, w, 4, 4, 0, h - 4, -iz));                 // 后横杆（挂背板用）
  g.add(box(po, w, 4, 4, 0, h - 4, iz));
  g.add(box(po, 4, 4, d, -ix, h - 4, 0));
  g.add(box(po, 4, 4, d, ix, h - 4, 0));
  // 斜顶：后高前低
  const rise = 22, roof = new THREE.Group();
  const stripes = Math.max(4, Math.round(w / 45));
  for (let i = 0; i < stripes; i++) {
    const sw = w / stripes;
    roof.add(box(mat(i % 2 ? c : shade(c, .82), {rough: .92}), sw - .4, 2.2,
      Math.hypot(d, rise), -w / 2 + (i + .5) * sw, 0, 0));
  }
  roof.rotation.x = Math.atan2(rise, d);
  roof.position.y = h + rise / 2 - 1;
  g.add(roof);
  g.add(box(mat(shade(c, .9), {rough: .92}), w, 16, 2, 0, h - 14, iz + 1)); // 前檐
  return g;
}

export function canopy(w, d, h, c) {
  const g = new THREE.Group(), po = mat('#9aa0a6', {rough: .35, metal: .7});
  const ix = w / 2 - 4, iz = d / 2 - 4;
  for (const [x, z] of [[-ix, -iz], [ix, -iz], [-ix, iz], [ix, iz]]) g.add(cyl(po, 5, h, x, 0, z));
  const roofH = Math.min(40, h * .22);
  const r = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * .76, roofH, 4), mat(c, {rough: .9, flat: true}));
  r.position.y = h + roofH / 2 - 2; r.rotation.y = Math.PI / 4; g.add(r);
  g.add(box(mat(c, {rough: .9}), w, 22, 2, 0, h - 24, -d / 2 + 4));  // 后幕
  return g;
}


/* ─────────── 首饰摊专用道具（按你们照片里的实物做） ─────────── */

// 红丝绒戒指盘：一格格的排槽
export function ringtray(w, d, h, c, {tilt = 0, velvet = '#6e1f24'} = {}) {
  const g = new THREE.Group(), fr = mat(c, {rough: .62}), vel = mat(velvet, {rough: .97});
  const body = new THREE.Group();
  const t = Math.max(1.4, h * .3);
  body.add(box(fr, w, t, d, 0, 0, 0));                            // 盘底
  body.add(box(vel, w - 4.5, Math.max(1, h - t), d - 4.5, 0, t, 0)); // 绒面
  const rim = Math.max(1.6, h * .42);
  for (const [sx, sz, bw, bd] of [[0, d / 2 - 1.1, w, 2.2], [0, -d / 2 + 1.1, w, 2.2],
                                  [-w / 2 + 1.1, 0, 2.2, d], [w / 2 - 1.1, 0, 2.2, d]])
    body.add(box(fr, bw, h + rim * .3, bd, sx, 0, sz));
  const rows = Math.max(2, Math.round((d - 7) / 6.2));
  const cols = Math.max(3, Math.round((w - 7) / 6.2));
  for (let j = 0; j < rows; j++) {
    const z = -d / 2 + 4.5 + (j + .5) * (d - 9) / rows;
    body.add(box(mat(velvet, {rough: .97}), w - 8, 1.4, 2.8, 0, h - .4, z));   // 绒面凸条
    for (let i = 0; i < cols; i++) {
      const x = -w / 2 + 4.5 + (i + .5) * (w - 9) / cols;
      const gold = (i * 3 + j * 5) % 7 < 2;
      const r = new THREE.Mesh(new THREE.TorusGeometry(1.45, .42, 6, 14),
        mat(gold ? '#d9b46a' : '#cfd5da', {rough: .16, metal: .95}));
      r.position.set(x, h + 1.5, z);
      r.rotation.set(Math.PI / 2 * .1, (i + j) * .4, 0);
      r.castShadow = true; body.add(r);
      if ((i + j) % 4 === 0) {                                      // 偶尔一颗石头
        const st = sph(mat((i + j) % 8 ? '#9fc3cf' : '#d8c27a', {rough: .08, metal: .25}), 1.5, x, h + 3.1, z);
        body.add(st);
      }
    }
  }
  if (tilt) { body.rotation.x = -tilt; body.position.y = Math.sin(tilt) * d / 2; 
    g.add(box(mat(shade(c, .8)), w - 6, Math.sin(tilt) * d, 2.5, 0, 0, -d / 2 + 2)); }
  g.add(body);
  return g;
}

// 玻璃盖木展示盒（半开）
export function glassbox(w, d, h, c) {
  const g = new THREE.Group(), fr = mat(c), vel = mat('#6e1f24', {rough: .96});
  g.add(box(fr, w, h * .5, d, 0, 0, 0));
  g.add(box(vel, w - 4, 1, d - 4, 0, h * .5 - 1, 0));
  for (let i = 0; i < 6; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.6, .5, 5, 12), mat(i % 2 ? '#d9b46a' : '#cdd3d8', {rough: .2, metal: .92}));
    r.position.set(-w / 2 + (i % 3 + .8) * w / 3.6, h * .5 + 1.5, -d / 4 + (i < 3 ? 0 : d / 2));
    r.rotation.x = Math.PI / 2; r.castShadow = true; g.add(r);
  }
  const lid = new THREE.Group();
  lid.add(box(fr, w, 2, d, 0, 0, 0));
  lid.add(box(mat('#bcd4de', {rough: .06, metal: .25, trans: .55}), w - 5, 1, d - 5, 0, .6, 0));
  lid.position.set(0, h * .5, -d / 2); lid.rotation.x = -1.05; g.add(lid);
  return g;
}

// 斜靠的耳环卡板（软木 / 亚麻底，插一格格耳环卡）
export function leanboard(w, d, h, c) {
  const g = new THREE.Group(), lean = .42;
  const leaf = new THREE.Group();
  leaf.add(box(mat(c), w, h, 2.2, 0, 0, 0));
  leaf.add(box(mat('#a78963', {rough: .95}), w - 4, h - 4, .8, 0, 2, 1.4));
  const cols = Math.max(3, Math.floor(w / 9)), rows = Math.max(2, Math.floor(h / 11));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = -w / 2 + (i + .5) * w / cols, y = 3 + (j + .3) * (h - 6) / rows;
    leaf.add(box(mat('#f1ece1', {rough: .92}), 7.4, 8.4, .6, x, y, 2));
    for (const sx of [-1.8, 1.8]) {
      const e = new THREE.Mesh(new THREE.TorusGeometry(1.5, .38, 5, 10),
        mat((i + j) % 2 ? '#d9b46a' : '#cdd3d8', {rough: .2, metal: .9}));
      e.position.set(x + sx, y + 1.6, 2.6); e.castShadow = true; leaf.add(e);
    }
  }
  leaf.rotation.x = lean; leaf.position.z = -Math.sin(lean) * h / 2;
  g.add(leaf);
  g.add(box(mat(shade(c, .75)), w * .5, 2.5, d, 0, 0, d * .2));
  return g;
}

// 插槽项链板（上沿开槽，项链垂下来）
export function slotboard(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c);
  g.add(box(p, w, h, 2, 0, 0, 0));
  const n = Math.max(4, Math.floor(w / 9));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + .5) * w / n;
    g.add(box(mat(shade(c, .72)), 2.2, 5, 3, x, h - 5, 0));        // 槽齿
    const len = h * (.38 + (i % 3) * .11);
    const nk = new THREE.Mesh(new THREE.TorusGeometry(len / 2, .42, 5, 20, Math.PI),
      mat(i % 2 ? '#d9b46a' : '#cdd3d8', {rough: .22, metal: .9}));
    nk.position.set(x, h - 6, 1.6); nk.rotation.z = Math.PI; nk.castShadow = true; g.add(nk);
  }
  g.add(box(mat(shade(c, .7)), w * .55, 2.5, d * 1.6, 0, 0, 0));   // 底座
  return g;
}

// T 型项链架
export function tbar(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c);
  g.add(box(p, w * .7, 2.5, d, 0, 0, 0));
  for (const sx of [-1, 1]) g.add(box(p, 3, h - 2, 3, sx * (w / 2 - 2), 2.5, 0));
  g.add(box(p, w, 3, 3.5, 0, h - 3, 0));
  const n = Math.max(4, Math.floor(w / 8));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + .5) * w / n, len = h * (.4 + (i % 4) * .08);
    const nk = new THREE.Mesh(new THREE.TorusGeometry(len / 2, .4, 5, 20, Math.PI),
      mat(i % 3 ? '#cdd3d8' : '#d9b46a', {rough: .22, metal: .9}));
    nk.position.set(x, h - 4, 0); nk.rotation.z = Math.PI; nk.castShadow = true; g.add(nk);
  }
  return g;
}

// 多层横杆耳环架
export function earbars(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c);
  for (const sx of [-1, 1]) g.add(box(p, 3.5, h, 3.5, sx * (w / 2 - 2), 0, 0));
  g.add(box(p, w, 2.5, d, 0, 0, 0));
  const tiers = 3;
  for (let t = 0; t < tiers; t++) {
    const y = h * (.32 + t * .3);
    g.add(box(p, w - 4, 2, 2, 0, y, 0));
    const n = Math.max(3, Math.floor(w / 7));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + .6) * w / n;
      const e = new THREE.Mesh(new THREE.TorusGeometry(1.7, .4, 5, 12),
        mat((i + t) % 2 ? '#d9b46a' : '#cdd3d8', {rough: .2, metal: .9}));
      e.position.set(x, y - 2, .6); e.castShadow = true; g.add(e);
      g.add(sph(mat((i + t) % 3 ? '#e0c89a' : '#b8c6cf', {rough: .25, metal: .7}), 2.4, x, y - 4.4, .6));
    }
  }
  return g;
}

// 扇子立架（打开的折扇）
export function fanstand(w, d, h, c) {
  const g = new THREE.Group(), wd = mat('#c9a06a');
  g.add(box(wd, w * .7, 2, d, 0, 0, 0));
  g.add(box(wd, 3, h * .35, 3, 0, 2, 0));
  const fan = new THREE.Mesh(new THREE.CircleGeometry(h * .6, 20, Math.PI * .18, Math.PI * .64),
    mat(c, {rough: .9, flat: true}));
  fan.position.set(0, h * .34, .8); g.add(fan);
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * .18 + i * Math.PI * .64 / 8;
    const rb = box(wd, .9, h * .6, .6, 0, 0, 1.2);
    rb.position.set(Math.cos(a) * h * .3, h * .34 + Math.sin(a) * h * .3, 1.2);
    rb.rotation.z = a - Math.PI / 2; g.add(rb);
  }
  return g;
}

// 装饰盘（盘子里堆小件，比如发夹）
export function dish(w, d, h, c, {kind = 'claw', n = 7} = {}) {
  const g = new THREE.Group();
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2 * .78, Math.max(1.6, h * .22), 22),
    mat(c, {rough: .45, metal: .25}));
  pl.position.y = h * .11; pl.castShadow = true; pl.receiveShadow = true; g.add(pl);
  const PAL = ['#2e2e30', '#8a5a3a', '#e8dfd2', '#b9793f', '#6f8f63', '#d8b9c4'];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.28, r = w * .3 * (.3 + (i % 3) * .3);
    const cl = mat(PAL[i % PAL.length], {rough: .35});
    const b = box(cl, w * .3, h * .5, w * .1, Math.cos(a) * r, h * .22, Math.sin(a) * r, a * 1.4);
    b.rotation.z = (i % 2 ? .25 : -.2); g.add(b);
  }
  return g;
}

// 发圈 / 软布小件一堆
export function softpile(w, d, h, c) {
  const g = new THREE.Group();
  const PAL = ['#d8b9c4', '#cfd8c4', '#e8dcc3', '#b8c6cf', '#d9b48a'];
  const n = Math.max(5, Math.round(w * d / 90));
  for (let i = 0; i < n; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(h * .62, h * .34, 6, 14), mat(PAL[i % PAL.length], {rough: .95}));
    t.position.set((Math.random() - .5) * (w - h * 2), h * .4 + (i % 2) * h * .35, (Math.random() - .5) * (d - h * 2));
    t.rotation.set(Math.PI / 2 + (Math.random() - .5) * .5, 0, Math.random() * 3);
    t.castShadow = true; g.add(t);
  }
  return g;
}

// 钩织包 / 软包
export function softbag(w, d, h, c) {
  const g = new THREE.Group(), m2 = mat(c, {rough: .98});
  const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 10), m2);
  b.scale.set(w, h * 1.25, d); b.position.y = h * .45; b.castShadow = true; g.add(b);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(w * .26, 1.4, 6, 16, Math.PI), m2);
  hd.position.y = h * .9; hd.castShadow = true; g.add(hd);
  return g;
}

// 戒指托 / 小颈托
export function ringcone(w, d, h, c) {
  const g = new THREE.Group(), p = mat(c, {rough: .7});
  g.add(cyl(p, w, h * .22, 0, 0, 0));
  const cn = new THREE.Mesh(new THREE.CylinderGeometry(w * .14, w * .34, h * .78, 16), p);
  cn.position.y = h * .22 + h * .39; cn.castShadow = true; g.add(cn);
  for (let i = 0; i < 4; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(w * .2 - i * .9, .5, 5, 14), mat('#cdd3d8', {rough: .2, metal: .9}));
    r.position.y = h * (.35 + i * .15); r.rotation.x = Math.PI / 2; g.add(r);
  }
  return g;
}

// 手写 kraft 价签（斜插在货前面）
export function tagcard(w, d, h, c) {
  const g = new THREE.Group();
  const card = box(mat(c, {rough: .95}), w, h, .5, 0, 0, 0);
  card.rotation.x = -.5; g.add(card);
  g.add(box(mat('#3a3a38'), w * .62, h * .13, .9, 0, h * .55, .5));
  g.add(box(mat('#3a3a38'), w * .42, h * .1, .9, 0, h * .3, .8));
  return g;
}

// 立式手写小黑板 / 画架立牌
export function easelsign(w, d, h, c) {
  const g = new THREE.Group(), wd = mat('#9b7b4f');
  const face = box(mat(c, {rough: .92}), w, h * .72, 1.5, 0, h * .28, 0);
  face.rotation.x = -.18; g.add(face);
  for (const sx of [-1, 1]) {
    const l = box(wd, 2.2, h, 2.2, sx * w * .42, 0, -d * .2);
    l.rotation.x = .16; g.add(l);
  }
  const bk = box(wd, 2.2, h * .9, 2.2, 0, 0, d * .35); bk.rotation.x = -.3; g.add(bk);
  g.add(box(mat('#3a3a38'), w * .6, h * .1, .8, 0, h * .66, 1.2));
  g.add(box(mat('#3a3a38'), w * .46, h * .09, .8, 0, h * .48, 1.4));
  return g;
}

export const SHAPES = {
  box: (w, d, h, c) => { const g = new THREE.Group(); g.add(box(mat(c), w, h, d, 0, 0, 0)); return g; },
  table, draped, crate, steps, shelf, wirerack, panel, aframe, garmentrack,
  banner, tent, tallsign, plate, bowl, stack, cluster, cardboard, bust,
  cliplamp, stringlights, plant, vase, mirror, carpet,
  chair, stool, cashbox, cardreader, bin, person, canopy, planktable, kraam,
  ringtray, glassbox, leanboard, flatchains, slotboard, tbar, earbars, fanstand, dish, softpile, softbag, ringcone, tagcard, easelsign,
  cyl: (w, d, h, c) => { const g = new THREE.Group(); g.add(cyl(mat(c), Math.max(w, d), h, 0, 0, 0)); return g; },
};

export function build(def, over = {}) {
  const w = over.w ?? def.w, d = over.d ?? def.d, h = over.h ?? def.h;
  const c = over.color ?? def.color;
  const fn = SHAPES[def.shape] || SHAPES.box;
  const g = fn(w, d, h, c, def.args || {});
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
