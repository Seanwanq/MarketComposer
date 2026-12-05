import * as THREE from 'three';
import {createScene} from './scene.js';
import {createEditor} from './editor.js';
import {CATS, icon} from './catalog.js';
import {allItems, getDef, addCustom, removeCustom, importCustom, layouts} from './store.js';
import {analyze} from './advice.js';
import {STARTER, PRESETS} from './presets.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#c'), stage = $('#stage');
const S = createScene(canvas);
const E = createEditor(S, {onChange, onSelect: renderInspector, onDragMove: (it) => hudFor(it)});

let filter = 'all', query = '';

/* ══════════ 物品库 ══════════ */
function renderCats() {
  const n = $('#cats');
  n.innerHTML = `<button data-c="all" class="${filter === 'all' ? 'active' : ''}">全部</button>` +
    CATS.map(c => `<button data-c="${c.id}" class="${filter === c.id ? 'active' : ''}">${c.name}</button>`).join('') +
    `<button data-c="mine" class="${filter === 'mine' ? 'active' : ''}">我的</button>`;
  n.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    filter = b.dataset.c; renderCats(); renderCatalog();
  };
}

function cardHTML(d) {
  return `<div class="card ${d.mine ? 'mine' : ''}" data-k="${d.key}" title="${d.name}  ${d.w}×${d.d}×${d.h}cm">
    <div class="ico">${icon(d)}</div><div class="nm">${d.name}</div>
    <div class="sz">${d.w}×${d.d}×${d.h}</div></div>`;
}

function renderCatalog() {
  const q = query.trim().toLowerCase();
  let list = allItems();
  if (filter === 'mine') list = list.filter(d => d.mine);
  else if (filter !== 'all') list = list.filter(d => d.cat === filter);
  if (q) list = list.filter(d => (d.name + ' ' + (d.tags || '') + ' ' + d.cat).toLowerCase().includes(q));

  const byCat = {};
  for (const d of list) (byCat[d.cat] ||= []).push(d);
  let html = '';
  for (const c of CATS) {
    if (!byCat[c.id]) continue;
    if (filter === 'all' || filter === 'mine' || q) html += `<div class="cat-title">${c.name}</div>`;
    for (const d of byCat[c.id]) html += cardHTML(d);
  }
  if (!html) html = `<div class="cat-title">没找到「${query}」</div>`;

  const el = $('#catalog');
  el.innerHTML = html;
  el.querySelectorAll('.card').forEach(c => {
    c.draggable = true;
    c.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/mc', c.dataset.k));
    c.addEventListener('click', () => {
      const it = E.add(c.dataset.k, {x: 0, z: S.stall.d / 2 - 45});
      if (it) E.select(it.uid);
    });
    c.addEventListener('contextmenu', (e) => {
      const d = getDef(c.dataset.k);
      if (d && d.mine) {
        e.preventDefault();
        confirmBox(`从物品库删除「${d.name}」？`).then(ok => { if (ok) { removeCustom(d.key); renderCatalog(); } });
      }
    });
  });
}

$('#search').addEventListener('input', (e) => { query = e.target.value; renderCatalog(); });

/* 从物品库拖到画布上放置 */
stage.addEventListener('dragover', (e) => e.preventDefault());
stage.addEventListener('drop', (e) => {
  e.preventDefault();
  const key = e.dataTransfer.getData('text/mc'); if (!key) return;
  const p = E.worldPoint(e) || new THREE.Vector3();
  let x = p.x, z = p.z;
  if (E.snap) { x = Math.round(x / 5) * 5; z = Math.round(z / 5) * 5; }
  const it = E.add(key, {x, z});
  if (it) E.select(it.uid);
});

/* ══════════ 画布交互 ══════════ */
let down = null;
stage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  if (S.navDown(e)) {                        // 右上角方位球：拖＝转，点＝飞过去
    e.stopPropagation(); e.preventDefault();
    S.controls.enabled = false;
    down = 'nav'; return;
  }
  if (E.gizmoBusy()) return;                 // 正在拖三轴手柄，别抢
  const uid = E.pickUid(e);
  if (uid != null) {
    e.stopPropagation(); e.preventDefault();
    S.controls.enabled = false;
    E.select(uid); E.beginDrag(e, uid);
    down = uid;
  } else down = 'empty';
}, true);

stage.addEventListener('pointermove', (e) => {
  if (E.gizmoBusy()) return;
  if (down === 'nav') { e.stopPropagation(); S.navMove(e); return; }
  if (E.dragging()) { e.stopPropagation(); E.moveDrag(e); }
}, true);

window.addEventListener('pointerup', () => {
  if (down === 'nav') { S.navUp(); E.syncCamera(); hudBase(); }
  if (E.dragging()) E.endDrag();
  if (down === 'empty') E.select(null);
  down = null;
  if (S.view !== 'plan') S.controls.enabled = true;
});

/* 悬停提示 */
stage.addEventListener('pointermove', (e) => {
  if (E.dragging() || E.gizmoBusy() || S.navBusy()) return;
  if (S.navHover(e)) { canvas.style.cursor = 'grab'; return; }
  const uid = E.pickUid(e);
  canvas.style.cursor = uid != null ? 'grab' : 'default';
  if (uid != null) hudFor(E.items.find(t => t.uid === uid)); else hudBase();
});

/* 键盘 */
addEventListener('keydown', (e) => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if ((e.metaKey || e.ctrlKey) && k === 'z') { e.preventDefault(); e.shiftKey ? E.redo() : E.undo(); return; }
  if (k === '1' || k === '2' || k === '3') {
    setMode(['translate', 'rotate', 'scale'][+k - 1]); return;
  }
  if (k === 'q') { $('#btn-space').click(); return; }
  const sel = E.sel, it = E.items.find(t => t.uid === sel);
  if (!it) { if (k === 'escape') E.select(null); return; }
  if (k === 'backspace' || k === 'delete') { e.preventDefault(); E.remove(sel); }
  else if (k === 'r') { E.pushUndo(); E.set(sel, 'rot', ((it.rot || 0) + (e.shiftKey ? -15 : 15) + 360) % 360); renderInspector(it); }
  else if (k === 'd' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); E.duplicate(sel); }
  else if (k === 'escape') E.select(null);
  else if (k.startsWith('arrow')) {
    e.preventDefault();
    const s = e.shiftKey ? 1 : 5;
    const dx = k === 'arrowleft' ? -s : k === 'arrowright' ? s : 0;
    const dz = k === 'arrowup' ? -s : k === 'arrowdown' ? s : 0;
    E.pushUndo(); E.set(sel, 'x', it.x + dx); E.set(sel, 'z', it.z + dz);
    hudFor(it);
  }
});

/* ══════════ 工具栏 ══════════ */
$('#views').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  $('#views').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
  S.setView(b.dataset.view);
  S.controls.enabled = b.dataset.view !== 'plan';
  E.syncCamera();
  hudBase();
};

const toggle = (sel, fn, on) => {
  const b = $(sel);
  b.classList.toggle('active', !!on);
  b.onclick = () => {
    const v = !b.classList.contains('active');
    b.classList.toggle('active', v); fn(v);
  };
};
toggle('#btn-snap', v => E.snap = v, true);
toggle('#btn-grid', v => S.grid.visible = v, true);
toggle('#btn-neighbors', v => S.neighbors.visible = v, true);
toggle('#btn-canopy', v => {
  const ex = E.items.find(t => getDef(t.key).role === 'struct');
  if (v && !ex) E.add(S.stall.d >= 280 ? 'xcan3' : 'xcan2', {x: 0, z: 0});
  else if (!v && ex) E.remove(ex.uid);
}, false);
toggle('#btn-trackpad', v => S.trackpad = v, true);
$('#btn-reset').onclick = () => { S.resetView(); E.syncCamera(); hudBase(); };

/* 手柄模式：移动 / 旋转 / 缩放 */
function setMode(m) {
  E.setMode(m);
  $('#modes').querySelectorAll('[data-m]').forEach(b => b.classList.toggle('active', b.dataset.m === m));
}
$('#modes').onclick = (e) => {
  const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m);
};
let localSpace = false;
$('#btn-space').onclick = () => {
  localSpace = !localSpace;
  E.setSpace(localSpace ? 'local' : 'world');
  $('#btn-space').textContent = localSpace ? '自身' : '世界';
  $('#btn-space').classList.toggle('active', localSpace);
};
$('#btn-undo').onclick = () => E.undo();
$('#btn-redo').onclick = () => E.redo();
$('#btn-advice').onclick = () => renderAdvice(true);

/* ══════════ 摊位尺寸 / 存档 ══════════ */
$('#stall-w').onchange = $('#stall-d').onchange = () => {
  S.setStall(+$('#stall-w').value || 200, +$('#stall-d').value || 150);
  renderAdvice(); hudBase();
};

function refreshLayoutList() {
  const sel = $('#layout-list'), cur = layouts.current(), l = layouts.list();
  sel.innerHTML = l.length
    ? l.map(n => `<option ${n === cur ? 'selected' : ''}>${n}</option>`).join('')
    : '<option value="">（还没有存档）</option>';
}
$('#layout-list').onchange = (e) => {
  const d = layouts.get(e.target.value); if (!d) return;
  layouts.setCurrent(e.target.value);
  if (d.stall) { $('#stall-w').value = d.stall.w; $('#stall-d').value = d.stall.d; S.setStall(d.stall.w, d.stall.d); }
  E.load(d);
};
$('#btn-save').onclick = async () => {
  const n = layouts.current() || await ask('存档名字', '周末方案 A'); if (!n) return;
  layouts.save(n, E.serialize()); refreshLayoutList(); flash(`已保存：${n}`);
};
$('#btn-saveas').onclick = async () => {
  const n = await ask('另存为', new Date().toISOString().slice(5, 10) + ' 方案'); if (!n) return;
  layouts.save(n, E.serialize()); refreshLayoutList(); flash(`已保存：${n}`);
};
$('#btn-export').onclick = () => openText('导出布局 JSON（复制到对话里给 Claude 做复盘）', JSON.stringify(E.serialize(), null, 1));
$('#btn-import').onclick = () => openText('粘贴布局 JSON，或自定义物品 JSON 数组', '', (txt) => {
  try {
    const d = JSON.parse(txt);
    if (Array.isArray(d)) { importCustom(d); renderCatalog(); flash(`导入 ${d.length} 个物品`); }
    else if (d.customItems) { importCustom(d.customItems); renderCatalog(); flash('物品已导入'); }
    else if (d.items) {
      if (d.stall) { $('#stall-w').value = d.stall.w; $('#stall-d').value = d.stall.d; S.setStall(d.stall.w, d.stall.d); }
      E.load(d); flash('布局已导入');
    }
  } catch (err) { flash('JSON 解析失败：' + err.message); }
});
$('#btn-clear').onclick = async () => { if (await confirmBox('清空当前摊位？', '可以用 ⌘Z 撤销。')) E.clear(); };

const presetSel = $('#preset');
presetSel.innerHTML = '<option value="">参照方案…</option>' +
  PRESETS.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
presetSel.onchange = async (e) => {
  const p = PRESETS.find(x => x.id === e.target.value); e.target.value = '';
  if (!p) return;
  if (E.items.length && !await confirmBox(`载入「${p.name}」？`, '会覆盖当前布局（⌘Z 可撤销）。')) return;
  $('#stall-w').value = p.data.stall.w; $('#stall-d').value = p.data.stall.d;
  S.setStall(p.data.stall.w, p.data.stall.d);
  E.load(p.data); flash(`已载入 ${p.name}`);
};

/* ══════════ 检查器 ══════════ */
function renderInspector(it) {
  const box = $('#inspector');
  if (!it) {
    box.innerHTML = `<div class="empty">点选场景里的物品<br>可调位置 / 高度 / 颜色<br><br>
      <span style="font-size:11px">拖物品库到画布 · R 旋转 · ⌫ 删除<br>⌘Z 撤销 · 方向键微调 · Alt 拖动不吸附</span></div>`;
    return;
  }
  const d = getDef(it.key);
  const w = it.w ?? d.w, dp = it.d ?? d.d, h = it.h ?? d.h;
  box.innerHTML = `
    <div class="insp-h"><h3>${d.name}</h3><span class="tag">${(CATS.find(c => c.id === d.cat) || {}).name || ''}</span></div>
    <div class="rowz"><label>旋转</label><input id="i-rot" type="range" min="0" max="355" step="5" value="${it.rot || 0}"><output>${it.rot || 0}°</output></div>
    <div class="rowz"><label>${d.base === 'hang' ? '挂高' : '抬高'}</label><input id="i-lift" type="range" min="0" max="220" step="2" value="${it.lift || 0}"><output>${Math.round(it.y || 0)}cm</output></div>
    <div class="rowz"><label>宽 W</label><input id="i-w" type="range" min="${Math.max(4, Math.round(d.w * .4))}" max="${Math.round(d.w * 2)}" step="1" value="${w}"><output>${Math.round(w)}</output></div>
    <div class="rowz"><label>深 D</label><input id="i-d" type="range" min="${Math.max(3, Math.round(d.d * .4))}" max="${Math.round(d.d * 2)}" step="1" value="${dp}"><output>${Math.round(dp)}</output></div>
    <div class="rowz"><label>高 H</label><input id="i-h" type="range" min="${Math.max(1, Math.round(d.h * .4))}" max="${Math.round(d.h * 2)}" step="1" value="${h}"><output>${Math.round(h)}</output></div>
    <div class="rowz"><label>颜色</label><input id="i-c" type="color" value="${it.color || d.color}"><output></output></div>
    <div class="btn-row">
      <button class="btn" id="i-rot90">转 90°</button>
      <button class="btn" id="i-center">水平居中</button>
      <button class="btn" id="i-front">贴前沿</button>
    </div>
    <div class="btn-row">
      <button class="btn" id="i-dup">复制</button>
      <button class="btn" id="i-reset">还原尺寸</button>
      <button class="btn danger" id="i-del">删除</button>
    </div>
    <div style="margin-top:9px;color:var(--fg3);font-size:10.5px;line-height:1.6">
      位置 X ${Math.round(it.x)} · Z ${Math.round(it.z)}<br>
      底面 ${Math.round(it.y || 0)}cm · 顶 ${Math.round((it.y || 0) + h)}cm
    </div>`;

  const bind = (id, prop, remodel) => {
    const el = box.querySelector(id); if (!el) return;
    el.oninput = () => {
      E.set(it.uid, prop, el.type === 'color' ? el.value : +el.value, remodel);
      const o = el.parentElement.querySelector('output');
      if (o && el.type === 'range')
        o.textContent = prop === 'rot' ? el.value + '°' : prop === 'lift' ? Math.round(it.y || 0) + 'cm' : el.value;
      hudFor(it);
    };
    el.onchange = () => { renderInspector(E.items.find(t => t.uid === it.uid)); renderAdvice(); };
  };
  bind('#i-rot', 'rot'); bind('#i-lift', 'lift');
  bind('#i-w', 'w', 1); bind('#i-d', 'd', 1); bind('#i-h', 'h', 1); bind('#i-c', 'color', 1);

  box.querySelector('#i-rot90').onclick = () => { E.pushUndo(); E.set(it.uid, 'rot', ((it.rot || 0) + 90) % 360); renderInspector(it); };
  box.querySelector('#i-center').onclick = () => { E.pushUndo(); E.set(it.uid, 'x', 0); renderInspector(it); };
  box.querySelector('#i-front').onclick = () => {
    E.pushUndo();
    const host = E.items.filter(t => t.uid !== it.uid && getDef(t.key).support && E.inRect(it.x, it.z, E.rectOf(t)))[0];
    const edge = host ? host.z + (host.d ?? getDef(host.key).d) / 2 : S.stall.d / 2;
    E.set(it.uid, 'z', edge - (it.d ?? d.d) / 2 - 2);
    renderInspector(it);
  };
  box.querySelector('#i-dup').onclick = () => E.duplicate(it.uid);
  box.querySelector('#i-del').onclick = () => E.remove(it.uid);
  box.querySelector('#i-reset').onclick = () => {
    E.pushUndo();
    delete it.w; delete it.d; delete it.h; delete it.color;
    E.rebuild(it); renderInspector(it); renderAdvice();
  };
}

/* ══════════ 建议面板 ══════════ */
function renderAdvice(force) {
  const box = $('#advice');
  if (!E.items.length) {
    box.innerHTML = `<p class="sec-h">布局分析</p><div class="adv-empty">摊位是空的。<br>先从左边拖一张桌子进来。</div>`;
    return;
  }
  const r = analyze(E.items, S.stall);
  const col = r.score >= 75 ? 'var(--good)' : r.score >= 50 ? 'var(--warn)' : 'var(--bad)';
  const bad = r.items.filter(i => i.lvl === 'bad').length;
  const warn = r.items.filter(i => i.lvl === 'warn').length;
  const m = r.meta, c = m.counts || {};
  box.innerHTML = `
    <p class="sec-h">布局分析</p>
    <div class="score"><b style="color:${col}">${r.score}</b><span>/100 · ${bad} 个硬问题 · ${warn} 个可改进</span></div>
    <div class="bar"><i style="width:${r.score}%;background:${col}"></i></div>
    ${r.items.map(i => `
      <div class="adv-item ${i.lvl}">
        <h4>${i.lvl === 'bad' ? '⛔' : i.lvl === 'warn' ? '⚠️' : '✓'} ${i.title}</h4>
        <p>${i.text}${i.fix ? `<span class="fix">→ ${i.fix}</span>` : ''}</p>
      </div>`).join('')}
    <p class="sec-h" style="margin-top:18px">数据</p>
    <div class="adv-item" style="border-color:var(--line)"><p>
      高度层次 ${m.levels ?? '-'} 层 · 最高点 ${m.tallest ?? '-'}cm · 立面 ${m.vert ?? 0} 个<br>
      桌面密度 ${m.fill != null ? Math.round(m.fill * 100) + '%' : '-'}<br>
      桌 ${c.base || 0} · 架 ${c.riser || 0} · 货 ${c.product || 0} · 牌 ${c.sign || 0} · 灯 ${c.light || 0}
    </p></div>`;
  if (force) box.scrollTop = 0;
}

/* ══════════ HUD ══════════ */
const TIPS = {
  persp: '选中后拖三轴箭头 · 1/2/3 切移动·旋转·缩放 · 右上角方位球：拖＝转视角，点＝飞过去',
  plan: '平面图：直接拖物品摆位，距离看得最准 · 双指平移 · 捏合缩放',
  customer: '客人视角：站在摊前 1.2m，视高 1.65m。被挡住的货在这里一眼看出来',
  aisle: '过道视角：客人从侧面走过来看到的样子。这一眼决定他会不会停下',
};
function hudBase() {
  $('#hud').textContent = `摊位 ${S.stall.w}×${S.stall.d}cm · ${E.items.length} 件物品\n${TIPS[S.view]}`;
}
function hudFor(it) {
  if (!it) return hudBase();
  const d = getDef(it.key);
  const w = it.w ?? d.w, dp = it.d ?? d.d, h = it.h ?? d.h;
  const front = S.stall.d / 2 - (it.z + dp / 2);
  $('#hud').textContent =
    `${d.name}  ${Math.round(w)}×${Math.round(dp)}×${Math.round(h)}cm\n` +
    `X ${Math.round(it.x)}  Z ${Math.round(it.z)}  旋转 ${it.rot || 0}°\n` +
    `底面 ${Math.round(it.y || 0)}cm  顶 ${Math.round((it.y || 0) + h)}cm  离摊前 ${Math.round(front)}cm`;
}
function flash(msg) {
  $('#hud').textContent = '✓ ' + msg;
  clearTimeout(flash.t); flash.t = setTimeout(hudBase, 2200);
}

/* ══════════ 自定义物品 ══════════ */
$('#btn-new-item').onclick = () => $('#dlg-item').showModal();
$('#form-item').onsubmit = (e) => {
  if (!e.submitter || e.submitter.value !== 'ok') return;
  const f = new FormData($('#form-item'));
  const cat = f.get('cat');
  addCustom({
    name: f.get('name'), cat,
    role: {table: 'base', riser: 'riser', sign: 'sign', product: 'product', light: 'light', deco: 'deco', util: 'util'}[cat],
    shape: f.get('shape'),
    w: +f.get('w'), d: +f.get('d'), h: +f.get('h'),
    color: f.get('color'), support: +f.get('support') ? 1 : 0,
    base: ['product', 'sign', 'light', 'deco'].includes(cat) ? 'surface' : 'floor',
    tags: f.get('name'),
  });
  renderCatalog(); flash(`已加入物品库：${f.get('name')}`);
  $('#form-item').reset();
};

/* 输入 / 确认对话框（沙箱里不能用 prompt / confirm） */
function ask(title, def = '', hint) {
  return new Promise(res => {
    const d = $('#dlg-ask'), f = $('#form-ask');
    $('#ask-title').textContent = title;
    const h = $('#ask-hint'); h.hidden = !hint; h.textContent = hint || '';
    f.val.hidden = false; f.val.value = def;
    d.onclose = () => res(d.returnValue === 'ok' ? (f.val.value.trim() || null) : null);
    d.showModal(); f.val.select();
  });
}
function confirmBox(title, hint) {
  return new Promise(res => {
    const d = $('#dlg-ask'), f = $('#form-ask');
    $('#ask-title').textContent = title;
    const h = $('#ask-hint'); h.hidden = !hint; h.textContent = hint || '';
    f.val.hidden = true;
    d.onclose = () => res(d.returnValue === 'ok');
    d.showModal();
  });
}

/* 文本对话框（导入 / 导出） */
let textCb = null;
function openText(title, value, cb) {
  $('#dlg-text-title').textContent = title;
  $('#form-text').payload.value = value;
  textCb = cb || null;
  $('#dlg-text').showModal();
  if (!cb) $('#form-text').payload.select();
}
$('#form-text').onsubmit = (e) => {
  if (e.submitter && e.submitter.value === 'ok' && textCb) textCb($('#form-text').payload.value);
  textCb = null;
};

/* ══════════ 启动 ══════════ */
function onChange() { renderAdvice(); hudBase(); }

renderCats(); renderCatalog(); refreshLayoutList();
const boot = layouts.current() ? layouts.get(layouts.current()) : null;
if (boot) {
  if (boot.stall) { $('#stall-w').value = boot.stall.w; $('#stall-d').value = boot.stall.d; S.setStall(boot.stall.w, boot.stall.d); }
  E.load(boot);
} else {
  E.load(STARTER);
}
renderInspector(null); renderAdvice(); hudBase();

addEventListener('resize', () => S.resize());
S.resize();

(function loop() {
  requestAnimationFrame(loop);
  if (S.controls.enabled) S.controls.update();
  S.render();
})();

// 控制台里 MC.dump() 可导出当前布局，交给 Claude 做复盘
window.MC = {E, S, analyze: () => analyze(E.items, S.stall), dump: () => JSON.stringify(E.serialize())};
