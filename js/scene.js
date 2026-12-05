// 场景、灯光、地面、摊位边界、四种相机视角
// 坐标约定：摊位中心在原点；+Z 是客人／过道一侧（摊位正面）；单位 cm
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mat, kraam, planktable} from './builders.js';

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f1114);
  const fog = new THREE.Fog(0x0f1114, 900, 2600);
  scene.fog = fog;

  /* 灯光：室外阴天市集的感觉 */
  scene.add(new THREE.HemisphereLight(0xdfe9f2, 0x3a3a38, 1.5));
  const sun = new THREE.DirectionalLight(0xfff0d8, 1.9);
  sun.position.set(-260, 420, 300);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const s = sun.shadow.camera;
  s.left = -420; s.right = 420; s.top = 420; s.bottom = -420; s.near = 10; s.far = 1400;
  sun.shadow.bias = -0.0012;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xbcd2e8, 0.45);
  fill.position.set(260, 220, -220); scene.add(fill);

  /* 地面 */
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(4000, 4000),
    new THREE.MeshStandardMaterial({color: 0x2a2d31, roughness: .96}));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(4000, 80, 0x3b4048, 0x2f343a);
  grid.position.y = .3; scene.add(grid);

  /* 摊位标记层 */
  const marks = new THREE.Group(); scene.add(marks);
  const neighbors = new THREE.Group(); neighbors.visible = true; scene.add(neighbors);

  /* 相机 */
  const aspect = () => canvas.clientWidth / Math.max(1, canvas.clientHeight);
  const persp = new THREE.PerspectiveCamera(42, aspect(), 2, 6000);
  const ortho = new THREE.OrthographicCamera(-200, 200, 200, -200, -3000, 6000);
  const controls = new OrbitControls(persp, canvas);
  controls.enableDamping = true; controls.dampingFactor = .09;
  controls.maxPolarAngle = Math.PI / 2 - .02;
  controls.minDistance = 50; controls.maxDistance = 2200;
  controls.rotateSpeed = .75;
  controls.screenSpacePanning = true;
  controls.enableZoom = false;          // 滚轮自己处理，照顾触控板

  const api = {
    renderer, scene, persp, ortho, controls, marks, neighbors, grid, ground,
    cam: persp, view: 'persp', stall: {w: 200, d: 150},

    setStall(w, d) {
      api.stall = {w, d};
      marks.clear();
      const half = (n) => n / 2;
      // 摊位地面范围
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d),
        new THREE.MeshStandardMaterial({color: 0x343a40, roughness: .95}));
      floor.rotation.x = -Math.PI / 2; floor.position.y = .6; floor.receiveShadow = true;
      marks.add(floor);
      // 边框
      const pts = [[-half(w), -half(d)], [half(w), -half(d)], [half(w), half(d)], [-half(w), half(d)], [-half(w), -half(d)]];
      const g = new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => new THREE.Vector3(x, 1.2, z)));
      marks.add(new THREE.Line(g, new THREE.LineBasicMaterial({color: 0xf0a04b})));
      // 客人侧（+Z）站立区提示
      const aisle = new THREE.Mesh(new THREE.PlaneGeometry(w + 120, 110),
        new THREE.MeshBasicMaterial({color: 0x5ec7a8, transparent: true, opacity: .07}));
      aisle.rotation.x = -Math.PI / 2; aisle.position.set(0, .8, half(d) + 55);
      marks.add(aisle);
      // 摊主通道提示（后侧 55cm）
      const back = new THREE.Mesh(new THREE.PlaneGeometry(w, 55),
        new THREE.MeshBasicMaterial({color: 0xf0a04b, transparent: true, opacity: .05}));
      back.rotation.x = -Math.PI / 2; back.position.set(0, .8, -half(d) - 27);
      marks.add(back);
      api.layoutNeighbors();
      api.setView(api.view);
    },

    layoutNeighbors() {
      neighbors.clear();
      const {w, d} = api.stall;
      const nd = Math.max(110, Math.min(d, 160)), nw = 300;
      for (const sgn of [-1, 1]) for (let k = 0; k < 2; k++) {
        const cx = sgn * (w / 2 + 20 + nw / 2 + k * (nw + 20));
        const g = new THREE.Group();
        const kr = kraam(nw, nd, 215, '#cdc9bd'); g.add(kr);
        const tb = planktable(nw - 10, Math.min(100, nd - 40), 75, '#a89272');
        tb.position.z = d / 2 - Math.min(100, nd - 40) / 2; g.add(tb);
        for (let i = 0; i < 7; i++) {
          const hh = 12 + Math.random() * 46;
          const b = new THREE.Mesh(new THREE.BoxGeometry(22 + Math.random() * 26, hh, 20 + Math.random() * 18),
            mat(['#6b7076', '#7d7266', '#5f6a70', '#86796a'][i % 4], {rough: .9}));
          b.position.set(-nw / 2 + 25 + i * (nw - 50) / 6, 75 + hh / 2, d / 2 - 45 + (i % 2) * 22);
          b.castShadow = true; g.add(b);
        }
        g.position.x = cx; neighbors.add(g);
      }
    },

    setView(v) {
      api.view = v;
      const {w, d} = api.stall, r = Math.max(w, d);
      scene.fog = (v === 'plan') ? null : fog;
      if (v === 'plan') {
        api.cam = ortho;
        const pad = 1.25, a = aspect();
        let hw = w * pad / 2, hh = d * pad / 2;
        if (hw / hh < a) hw = hh * a; else hh = hw / a;
        ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh;
        ortho.position.set(0, 1000, 0.01); ortho.up.set(0, 0, -1);
        ortho.lookAt(0, 0, 0); ortho.updateProjectionMatrix();
        controls.object = ortho; controls.enabled = false;
      } else {
        api.cam = persp; controls.object = persp; controls.enabled = true;
        persp.up.set(0, 1, 0);
        if (v === 'customer') {
          persp.position.set(0, 165, d / 2 + 185); controls.target.set(0, 100, -d / 5); persp.fov = 60;
        } else if (v === 'aisle') {
          persp.position.set(w / 2 + 235, 165, d / 2 + 135); controls.target.set(-w * .05, 105, -d / 5); persp.fov = 60;
        } else {
          persp.position.set(r * .85, r * .78, d / 2 + r * 1.05); controls.target.set(0, 55, 0); persp.fov = 42;
        }
        persp.updateProjectionMatrix(); controls.update();
      }
      api.resize();
    },

    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      persp.aspect = w / Math.max(1, h); persp.updateProjectionMatrix();
      if (api.view === 'plan') api.setViewOrthoOnly();
    },
    setViewOrthoOnly() {
      const {w, d} = api.stall, pad = 1.25, a = aspect();
      let hw = w * pad / 2, hh = d * pad / 2;
      if (hw / hh < a) hw = hh * a; else hh = hw / a;
      ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh; ortho.updateProjectionMatrix();
    },
  };

  /* ── 导航：触控板模式 = 双指平移 / 捏合缩放；关掉 = 滚轮缩放 ── */
  api.trackpad = true;
  let planZoom = 1;
  const planPan = new THREE.Vector3();

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function dolly(f) {
    const t = controls.target;
    const dir = new THREE.Vector3().subVectors(persp.position, t);
    persp.position.copy(t).add(dir.setLength(clamp(dir.length() * f, 50, 2200)));
  }
  function panBy(cam, dx, dy, k) {
    const off = new THREE.Vector3().setFromMatrixColumn(cam.matrix, 0).multiplyScalar(dx * k)
      .add(new THREE.Vector3().setFromMatrixColumn(cam.matrix, 1).multiplyScalar(dy * k));
    cam.position.add(off);
    return off;
  }

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomIt = e.ctrlKey || e.metaKey || !api.trackpad;
    if (api.view === 'plan') {
      if (zoomIt) {
        planZoom = clamp(planZoom * Math.exp(-e.deltaY * .004), .25, 8);
        ortho.zoom = planZoom; ortho.updateProjectionMatrix();
      } else {
        const k = (ortho.right - ortho.left) / Math.max(1, canvas.clientWidth) / planZoom;
        planPan.add(panBy(ortho, e.deltaX, -e.deltaY, k));
      }
      return;
    }
    if (zoomIt) dolly(Math.exp(e.deltaY * .0016));
    else controls.target.add(panBy(persp, e.deltaX, -e.deltaY, persp.position.distanceTo(controls.target) * .0016));
    controls.update();
  }, {passive: false});

  const _sv = api.setView;
  api.setView = (v) => {
    _sv(v);
    if (v === 'plan') { ortho.zoom = planZoom; ortho.position.add(planPan); ortho.updateProjectionMatrix(); }
  };
  api.resetView = () => {
    planZoom = 1; planPan.set(0, 0, 0);
    api.setView(api.view);
  };


  /* ══ 右上角方位球：拖着转视角，点某一面飞过去 ══ */
  const GDIM = 116, GTOP = 58, GR = GDIM * .47;
  const gScene = new THREE.Scene();
  const gCam = new THREE.OrthographicCamera(-1.55, 1.55, 1.55, -1.55, 0, 20);
  gScene.add(gCam);
  gScene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const gLight = new THREE.DirectionalLight(0xffffff, 2.2);
  gLight.position.set(1.2, 2, 3);
  gCam.add(gLight);                                   // 跟着相机，球转的时候高光不乱跑

  // 球体本身
  const gBall = new THREE.Mesh(
    new THREE.SphereGeometry(.98, 40, 28),
    new THREE.MeshStandardMaterial({color: 0x4b5665, roughness: .6, metalness: .05}));
  gScene.add(gBall);
  gScene.add(new THREE.Mesh(
    new THREE.SphereGeometry(.985, 16, 10),
    new THREE.MeshBasicMaterial({color: 0x9aa6b5, wireframe: true, transparent: true, opacity: .3})));

  // 五个面的标签，贴在球面上
  const gBalls = [];
  function labelTex(txt, fill, fg) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 80;
    const g2 = cv.getContext('2d');
    g2.beginPath(); g2.arc(40, 40, 36, 0, 6.2832); g2.fillStyle = fill; g2.fill();
    g2.lineWidth = 3; g2.strokeStyle = 'rgba(0,0,0,.4)'; g2.stroke();
    g2.fillStyle = fg; g2.textAlign = 'center'; g2.textBaseline = 'middle';
    g2.font = 'bold 40px -apple-system,"PingFang SC",sans-serif';
    g2.fillText(txt, 40, 43);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const DIRS = [
    {v: [0, 0, 1],  t: '前', f: '#5ec7a8', g: '#10231d'},
    {v: [0, 0, -1], t: '后', f: '#79818d', g: '#15181c'},
    {v: [1, 0, 0],  t: '右', f: '#e8705f', g: '#2a0f0b'},
    {v: [-1, 0, 0], t: '左', f: '#79818d', g: '#15181c'},
    {v: [0, 1, 0],  t: '顶', f: '#f0a04b', g: '#2a1a06'},
  ];
  for (const d of DIRS) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelTex(d.t, d.f, d.g), depthTest: false, transparent: true}));
    sp.position.set(...d.v);
    sp.userData.dir = new THREE.Vector3(...d.v);
    gScene.add(sp); gBalls.push(sp);
  }

  const gRay = new THREE.Raycaster();
  let gRect = null, gHover = null;
  const camOff = new THREE.Vector3();

  api.render = function () {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
    renderer.autoClear = true;
    renderer.render(scene, api.cam);

    const gx = w - GDIM - 10, gy = h - GDIM - GTOP;
    if (gx <= 0 || gy <= 0) { gRect = null; return; }

    // 朝着我们这一面的标签亮一点、大一点，背面的淡下去但还能点
    camOff.copy(api.cam.position).sub(controls.target).normalize();
    for (const sp of gBalls) {
      const near = sp.userData.dir.dot(camOff);
      const on = sp === gHover;
      sp.material.opacity = on ? 1 : (near > .1 ? .96 : near > -.35 ? .55 : .26);
      sp.scale.setScalar((near > .1 ? .60 : .44) * (on ? 1.22 : 1));
    }

    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.setScissorTest(true);
    renderer.setScissor(gx, gy, GDIM, GDIM);
    renderer.setViewport(gx, gy, GDIM, GDIM);
    gCam.quaternion.copy(api.cam.quaternion);
    gCam.position.set(0, 0, 6).applyQuaternion(api.cam.quaternion);
    gCam.updateMatrixWorld(true);
    renderer.render(gScene, gCam);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
    renderer.autoClear = true;
    gRect = {x: gx, y: gy};
  };

  /** 命中方位球？返回标签的方向向量；命中球但不在标签上返回 'inside'；否则 null */
  api.hitNav = function (ev) {
    if (!gRect) return null;
    const r = canvas.getBoundingClientRect();
    const px = ev.clientX - r.left, py = r.height - (ev.clientY - r.top);
    const lx = px - gRect.x, ly = py - gRect.y;
    if (Math.hypot(lx - GDIM / 2, ly - GDIM / 2) > GR) return null;   // 圆形判定，不是方框
    gRay.setFromCamera(new THREE.Vector2((lx / GDIM) * 2 - 1, (ly / GDIM) * 2 - 1), gCam);
    const hit = gRay.intersectObjects(gBalls, false)[0];
    return hit ? hit.object.userData.dir.clone() : 'inside';
  };

  api.navHover = function (ev) {
    const h = ev ? api.hitNav(ev) : null;
    gHover = (h && h !== 'inside') ? gBalls.find(s => s.userData.dir.equals(h)) : null;
    return h;
  };

  /* 拖球＝转视角；没拖动就是点一下＝飞到那一面 */
  let navDrag = null;
  const sph = new THREE.Spherical(), tmp = new THREE.Vector3();
  function navOrbit(dx, dy) {
    if (api.view === 'plan') api.setView('persp');
    sph.setFromVector3(tmp.copy(persp.position).sub(controls.target));
    sph.theta -= dx * .009;
    sph.phi = Math.max(controls.minPolarAngle + .02,
              Math.min(controls.maxPolarAngle, sph.phi - dy * .009));
    persp.position.copy(controls.target).add(tmp.setFromSpherical(sph));
    persp.lookAt(controls.target);
    controls.update();
  }
  api.navDown = function (ev) {
    const h = api.hitNav(ev);
    if (!h) return false;
    navDrag = {x: ev.clientX, y: ev.clientY, moved: 0, dir: h === 'inside' ? null : h};
    canvas.style.cursor = 'grabbing';
    return true;
  };
  api.navMove = function (ev) {
    if (!navDrag) return false;
    const dx = ev.clientX - navDrag.x, dy = ev.clientY - navDrag.y;
    navDrag.moved += Math.abs(dx) + Math.abs(dy);
    navDrag.x = ev.clientX; navDrag.y = ev.clientY;
    if (navDrag.moved > 3) navOrbit(dx, dy);
    return true;
  };
  api.navUp = function () {
    if (!navDrag) return false;
    const n = navDrag; navDrag = null;
    canvas.style.cursor = 'default';
    if (n.moved <= 3 && n.dir) api.flyTo(n.dir);
    return true;
  };
  api.navBusy = () => !!navDrag;

  api.flyTo = function (dir) {
    if (api.view === 'plan') api.setView('persp');
    const t = controls.target.clone();
    const dist = Math.max(120, persp.position.distanceTo(t));
    const d = dir.clone().normalize();
    if (d.y > .9) d.set(0, .998, .06).normalize();        // 顶视留一点角度，避免万向锁
    else d.y = Math.max(d.y, .22);                        // 侧视稍微俯一点
    const to = t.clone().add(d.normalize().multiplyScalar(dist));
    const from = persp.position.clone(), t0 = performance.now();
    (function step() {
      const k = Math.min(1, (performance.now() - t0) / 400);
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      persp.position.lerpVectors(from, to, e);
      controls.update();
      if (k < 1) requestAnimationFrame(step);
    })();
  };

  api.setStall(200, 150);
  return api;
}
