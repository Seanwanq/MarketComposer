// 摆放 / 选中 / 拖拽 / 旋转 / 自动叠放 / 撤销
import * as THREE from 'three';
import {TransformControls} from 'three/addons/controls/TransformControls.js';
import {build} from './builders.js';
import {getDef} from './store.js';

const DEG = Math.PI / 180;
let _uid = 1;

export function createEditor(S, hooks = {}) {
  const root = new THREE.Group(); S.scene.add(root);
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();

  const E = {
    items: [],          // 放置记录
    nodes: new Map(),   // uid -> THREE.Group
    sel: null,
    snap: true,
    root,
    undoStack: [], redoStack: [],
  };

  /* ── 几何辅助 ── */
  const rect = (it) => {
    const d = getDef(it.key);
    const w = it.w ?? d.w, dp = it.d ?? d.d;
    return {x: it.x, z: it.z, w, d: dp, rot: it.rot || 0};
  };
  const inRect = (px, pz, r) => {
    const a = -(r.rot || 0) * DEG, c = Math.cos(a), s = Math.sin(a);
    const dx = px - r.x, dz = pz - r.z;
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    return Math.abs(lx) <= r.w / 2 && Math.abs(lz) <= r.d / 2;
  };
  E.inRect = inRect; E.rectOf = rect;

  // 叠放等级：低的只能当底，不能被放到高的上面。
  // 桌子/结构/人永远落地；展架只能放在桌子上；货品可以放桌子或展架上。
  const RANK = {base: 0, struct: 0, person: 0, riser: 1, product: 2, deco: 2, util: 2, sign: 2, light: 2};
  const rank = (d) => RANK[d.role] ?? 2;
  const areaOf = (it, d) => (it.w ?? d.w) * (it.d ?? d.d);

  const topOf = (it) => {
    const d = getDef(it.key);
    return (it.y || 0) + (it.h ?? d.h);
  };
  E.topOf = topOf;

  /** 这个物品脚下的支撑面高度（没有就是 0 = 地面） */
  function supportTopFor(it) {
    const d = getDef(it.key);
    if (d.base !== 'surface') return 0;       // 落地物永远落地
    let best = 0;
    for (const o of E.items) {
      if (o === it) continue;
      const od = getDef(o.key);
      if (!od.support) continue;
      const rd = rank(od), ri = rank(d);
      if (rd > ri) continue;
      if (rd === ri && areaOf(o, od) < areaOf(it, d) * 1.3) continue;
      const t = topOf(o);
      if (t <= best || t > 165) continue;
      if (inRect(it.x, it.z, rect(o))) best = t;
    }
    return best;
  }
  E.supportTopFor = supportTopFor;

  /** 计算每个物品的底面高度 y（自动叠放）。多轮迭代解决层层叠放。 */
  function resolveY() {
    for (const it of E.items) {
      const d = getDef(it.key);
      it.y = d.base === 'hang' ? (it.lift ?? d.hangY ?? 150) : (it.lift || 0);
    }
    for (let pass = 0; pass < 5; pass++) {
      let moved = false;
      for (const it of E.items) {
        const d = getDef(it.key);
        if (d.base !== 'surface') continue;
        const want = supportTopFor(it) + (it.lift || 0);
        if (Math.abs(want - it.y) > .01) { it.y = want; moved = true; }
      }
      if (!moved) break;
    }
    for (const it of E.items) {
      const n = E.nodes.get(it.uid);
      if (n) n.position.set(it.x, it.y, it.z);
    }
  }
  E.resolveY = resolveY;

  /** 直接或间接放在 uid 顶面上的所有物品 */
  function childrenOf(uid, acc = []) {
    const host = E.items.find(t => t.uid === uid); if (!host) return acc;
    const hd = getDef(host.key); if (!hd.support) return acc;
    const ht = topOf(host), hr = rect(host);
    for (const o of E.items) {
      if (o === host || acc.includes(o)) continue;
      const od = getDef(o.key);
      if (od.base === 'hang' || od.role === 'struct') continue;
      if (Math.abs((o.y || 0) - (ht + (o.lift || 0))) < 1.2 && inRect(o.x, o.z, hr)) {
        acc.push(o); childrenOf(o.uid, acc);
      }
    }
    return acc;
  }
  E.childrenOf = childrenOf;

  /* ── 建模 / 增删 ── */
  function applyRot(n, it) {
    n.rotation.set((it.rx || 0) * DEG, (it.rot || 0) * DEG, (it.rz || 0) * DEG, 'YXZ');
  }
  E.applyRot = applyRot;

  function mesh(it) {
    const d = getDef(it.key);
    const g = build(d, it);
    applyRot(g, it);
    g.userData.uid = it.uid;
    g.traverse(o => { o.userData.uid = it.uid; });
    return g;
  }

  function rebuild(it) {
    const old = E.nodes.get(it.uid);
    if (old) { root.remove(old); dispose(old); }
    const n = mesh(it);
    E.nodes.set(it.uid, n); root.add(n);
    resolveY();
    if (E.sel === it.uid) { outline(it.uid); if (E.tc) E.tc.attach(n); }
  }
  E.rebuild = rebuild;

  function dispose(n) { n.traverse(o => { if (o.isMesh && o.geometry?.dispose && o.geometry.parameters === undefined) o.geometry.dispose(); }); }

  E.add = function (key, pos = {}, silent) {
    const d = getDef(key); if (!d) return null;
    if (!silent) push();
    const it = {
      uid: _uid++, key, x: pos.x ?? 0, z: pos.z ?? 0,
      rot: pos.rot ?? (d.base === 'hang' ? 0 : 0), lift: 0, y: 0,
    };
    E.items.push(it);
    const n = mesh(it); E.nodes.set(it.uid, n); root.add(n);
    resolveY(); changed();
    return it;
  };

  E.remove = function (uid) {
    push();
    const i = E.items.findIndex(t => t.uid === uid); if (i < 0) return;
    const n = E.nodes.get(uid); if (n) { root.remove(n); dispose(n); }
    E.nodes.delete(uid); E.items.splice(i, 1);
    if (E.sel === uid) E.select(null);
    resolveY(); changed();
  };

  E.duplicate = function (uid) {
    const src = E.items.find(t => t.uid === uid); if (!src) return;
    push();
    const it = {...src, uid: _uid++, x: src.x + 12, z: src.z + 12};
    E.items.push(it);
    const n = mesh(it); E.nodes.set(it.uid, n); root.add(n);
    resolveY(); changed(); E.select(it.uid);
  };

  E.set = function (uid, prop, val, remodel) {
    const it = E.items.find(t => t.uid === uid); if (!it) return;
    if (prop === 'rot' && getDef(it.key).support) {
      const kids = childrenOf(uid);
      const a = (val - (it.rot || 0)) * DEG, c = Math.cos(a), sn = Math.sin(a);
      for (const k of kids) {
        const dx = k.x - it.x, dz = k.z - it.z;
        k.x = it.x + dx * c + dz * sn;
        k.z = it.z - dx * sn + dz * c;
        k.rot = ((k.rot || 0) + (val - (it.rot || 0)) + 360) % 360;
        const n = E.nodes.get(k.uid); if (n) applyRot(n, k);
      }
    }
    if (prop === 'x' || prop === 'z') {
      for (const k of childrenOf(uid)) k[prop] += val - it[prop];
    }
    it[prop] = val;
    if (remodel) rebuild(it);
    else {
      const n = E.nodes.get(uid);
      if (n) applyRot(n, it);
      resolveY();
    }
    if (E.sel === uid) outline(uid);
    changed();
  };

  E.clear = function (silent) {
    if (!silent) push();
    for (const n of E.nodes.values()) { root.remove(n); dispose(n); }
    E.nodes.clear(); E.items.length = 0; E.select(null); changed();
  };

  /* ── 选中与高亮框 ── */
  let box = null;
  function outline(uid) {
    if (box) { root.remove(box); box = null; }
    if (!uid) return;
    const it = E.items.find(t => t.uid === uid); if (!it) return;
    const d = getDef(it.key);
    const w = it.w ?? d.w, dp = it.d ?? d.d, h = it.h ?? d.h;
    const g = new THREE.Group();
    const be = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 1.5, h + 1.5, dp + 1.5)),
      new THREE.LineBasicMaterial({color: 0x5ec7a8}));
    be.position.y = h / 2; g.add(be);
    // 地面投影十字，方便看位置
    const fp = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w, .5, dp)),
      new THREE.LineBasicMaterial({color: 0xf0a04b, transparent: true, opacity: .6}));
    fp.position.y = -it.y + 1.5; g.add(fp);
    g.position.set(it.x, it.y, it.z); applyRot(g, it);
    root.add(g); box = g;
  }

  E.select = function (uid) {
    E.sel = uid; outline(uid);
    const n = uid != null ? E.nodes.get(uid) : null;
    if (E.tc) { n ? E.tc.attach(n) : E.tc.detach(); }
    hooks.onSelect?.(uid ? E.items.find(t => t.uid === uid) : null);
  };

  /* ── 拾取与拖拽 ── */
  function ndc(ev) {
    const r = S.renderer.domElement.getBoundingClientRect();
    return new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1,
                             -((ev.clientY - r.top) / r.height) * 2 + 1);
  }
  function pickUid(ev) {
    ray.setFromCamera(ndc(ev), S.cam);
    const hits = ray.intersectObjects(root.children, true);
    for (const h of hits) {
      let o = h.object;
      while (o && o.userData.uid === undefined) o = o.parent;
      if (o) return o.userData.uid;
    }
    return null;
  }
  E.pickUid = pickUid;

  /** 光标指向的世界坐标。打到桌子/架子时一律换算到它的顶面（侧面、桌布、桌腿都算），
   *  所以只要光标在桌子上，东西就会落到桌面而不是地上。 */
  function worldPoint(ev, exclude) {
    ray.setFromCamera(ndc(ev), S.cam);
    for (const h of ray.intersectObjects(root.children, true)) {
      let o = h.object;
      while (o && o.userData.uid === undefined) o = o.parent;
      if (!o) continue;                                  // 选中高亮框之类，跳过
      const uid = o.userData.uid;
      if (exclude && exclude.has(uid)) continue;
      const host = E.items.find(t => t.uid === uid);
      const hd = host && getDef(host.key);
      if (hd && hd.support) {
        const top = topOf(host);
        plane.constant = -top;
        if (ray.ray.intersectPlane(plane, hit)) {
          const r = rect(host), a = -(r.rot || 0) * DEG;
          const ca = Math.cos(a), sa = Math.sin(a);
          const dx = hit.x - r.x, dz = hit.z - r.z;
          const m = 2;
          const lx = Math.max(-r.w / 2 + m, Math.min(r.w / 2 - m, dx * ca - dz * sa));
          const lz = Math.max(-r.d / 2 + m, Math.min(r.d / 2 - m, dx * sa + dz * ca));
          const cb = Math.cos((r.rot || 0) * DEG), sb = Math.sin((r.rot || 0) * DEG);
          return new THREE.Vector3(r.x + lx * cb - lz * sb, top, r.z + lx * sb + lz * cb);
        }
      }
      return h.point.clone();
    }
    plane.constant = 0;
    return ray.ray.intersectPlane(plane, hit) ? hit.clone() : null;
  }
  E.worldPoint = worldPoint;

  function groundAt(ev, y) {
    plane.constant = -y;
    ray.setFromCamera(ndc(ev), S.cam);
    return ray.ray.intersectPlane(plane, hit) ? hit.clone() : null;
  }
  E.groundAt = groundAt;

  let drag = null;
  E.beginDrag = function (ev, uid) {
    const it = E.items.find(t => t.uid === uid); if (!it) return false;
    const kidList = childrenOf(uid);
    const skip = new Set([uid, ...kidList.map(k => k.uid)]);
    const p = worldPoint(ev, skip); if (!p) return false;
    push();
    const kids = kidList.map(k => ({it: k, dx: k.x - it.x, dz: k.z - it.z}));
    drag = {uid, skip, ox: it.x - p.x, oz: it.z - p.z, moved: false, kids,
            vert: ev.shiftKey && getDef(it.key).base === 'hang', sy: ev.clientY, l0: it.lift || 0};
    return true;
  };
  E.moveDrag = function (ev) {
    if (!drag) return;
    const it = E.items.find(t => t.uid === drag.uid); if (!it) return;
    if (drag.vert) {
      it.lift = Math.max(0, Math.round((drag.l0 + (drag.sy - ev.clientY) * .7) / 2) * 2);
    } else {
      const p = worldPoint(ev, drag.skip); if (!p) return;
      let x = p.x + drag.ox, z = p.z + drag.oz;
      if (E.snap && !ev.altKey) { x = Math.round(x / 5) * 5; z = Math.round(z / 5) * 5; }
      it.x = x; it.z = z;
      for (const k of drag.kids) { k.it.x = x + k.dx; k.it.z = z + k.dz; }
    }
    drag.moved = true;
    resolveY(); outline(it.uid); hooks.onDragMove?.(it);
  };
  E.endDrag = function () {
    const moved = drag?.moved; drag = null;
    if (moved) changed(); else E.undoStack.pop();
  };
  E.dragging = () => !!drag;


  /* ══ CAD 式变换手柄：三轴箭头 / 旋转环 / 缩放 ══ */
  const tc = new TransformControls(S.cam, S.renderer.domElement);
  tc.setSize(1.08);
  tc.setTranslationSnap(5);
  tc.setRotationSnap(15 * DEG);
  S.scene.add(tc.getHelper ? tc.getHelper() : tc);
  E.tc = tc;
  E.gizmoBusy = () => !!(tc.dragging || (tc.object && tc.axis));
  E.syncCamera = () => { tc.camera = S.cam; };
  E.setMode = (m) => {
    tc.setMode(m);
    tc.showX = tc.showZ = true;
    tc.showY = m !== 'rotate' ? true : true;   // 旋转时三个环都给，但只有 Y 常用
    hooks.onMode?.(m);
  };
  E.getMode = () => tc.mode;
  E.setSpace = (sp) => tc.setSpace(sp);

  let gKids = null, gStart = null;

  tc.addEventListener('dragging-changed', (ev) => {
    S.controls.enabled = !ev.value && S.view !== 'plan';
    const it = E.items.find(t => t.uid === E.sel);
    if (ev.value) {
      if (!it) return;
      push();
      const kl = childrenOf(it.uid);
      gKids = kl.map(k => ({it: k, dx: k.x - it.x, dz: k.z - it.z, rot0: k.rot || 0}));
      gStart = {x: it.x, z: it.z, rot: it.rot || 0};
    } else {
      if (it && tc.mode === 'scale') {           // 缩放在松手时写回真实尺寸并重建
        const n = E.nodes.get(it.uid), d = getDef(it.key);
        if (n) {
          const sx = n.scale.x, sy = n.scale.y, sz = n.scale.z;
          if (Math.abs(sx - 1) + Math.abs(sy - 1) + Math.abs(sz - 1) > .004) {
            it.w = Math.max(2, Math.round((it.w ?? d.w) * sx));
            it.h = Math.max(1, Math.round((it.h ?? d.h) * sy));
            it.d = Math.max(2, Math.round((it.d ?? d.d) * sz));
          }
          n.scale.set(1, 1, 1);
          rebuild(it);
        }
      }
      gKids = null; gStart = null;
      if (it) hooks.onSelect?.(it);
      changed();
    }
  });

  tc.addEventListener('objectChange', () => {
    const it = E.items.find(t => t.uid === E.sel); if (!it) return;
    const n = E.nodes.get(it.uid); if (!n) return;
    if (tc.mode === 'translate') {
      it.x = Math.round(n.position.x * 10) / 10;
      it.z = Math.round(n.position.z * 10) / 10;
      it.lift = Math.max(0, Math.round((n.position.y - supportTopFor(it)) * 10) / 10);
      if (gKids) for (const k of gKids) { k.it.x = it.x + k.dx; k.it.z = it.z + k.dz; }
    } else if (tc.mode === 'rotate') {
      const e = new THREE.Euler().setFromQuaternion(n.quaternion, 'YXZ');
      it.rot = Math.round(((e.y / DEG) % 360 + 360) % 360);
      it.rx = Math.round(e.x / DEG);
      it.rz = Math.round(e.z / DEG);
      if (gKids && gStart && getDef(it.key).support) {
        const da = (it.rot - gStart.rot) * DEG, c = Math.cos(da), sn = Math.sin(da);
        for (const k of gKids) {
          k.it.x = it.x + k.dx * c + k.dz * sn;
          k.it.z = it.z - k.dx * sn + k.dz * c;
          k.it.rot = ((k.rot0 + (it.rot - gStart.rot)) % 360 + 360) % 360;
          const kn = E.nodes.get(k.it.uid); if (kn) applyRot(kn, k.it);
        }
      }
    } else return;                                // 缩放过程中只做视觉预览
    resolveY(); outline(it.uid); hooks.onDragMove?.(it);
  });

  /* ── 撤销 ── */
  const snap = () => JSON.parse(JSON.stringify(E.items));
  function push() { E.undoStack.push(snap()); if (E.undoStack.length > 60) E.undoStack.shift(); E.redoStack.length = 0; }
  E.pushUndo = push;
  function apply(list) {
    for (const n of E.nodes.values()) { root.remove(n); dispose(n); }
    E.nodes.clear(); E.items = list;
    for (const it of E.items) { const n = mesh(it); E.nodes.set(it.uid, n); root.add(n); }
    _uid = Math.max(1, ...E.items.map(i => i.uid)) + 1;
    resolveY(); E.select(null); changed();
  }
  E.undo = function () { if (!E.undoStack.length) return; E.redoStack.push(snap()); apply(E.undoStack.pop()); };
  E.redo = function () { if (!E.redoStack.length) return; E.undoStack.push(snap()); apply(E.redoStack.pop()); };

  /* ── 序列化 ── */
  E.serialize = () => ({
    v: 1, stall: {...S.stall},
    items: E.items.map(({uid, y, ...r}) => r),
  });
  E.load = function (data) {
    E.clear(true);
    E.undoStack.length = 0; E.redoStack.length = 0;
    for (const r of data.items || []) {
      if (!getDef(r.key)) continue;
      const it = {...r, uid: _uid++, y: 0, lift: r.lift || 0};
      E.items.push(it);
      const n = mesh(it); E.nodes.set(it.uid, n); root.add(n);
    }
    resolveY(); changed();
  };

  function changed() { hooks.onChange?.(); }
  return E;
}
