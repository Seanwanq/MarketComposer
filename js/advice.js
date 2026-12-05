// 布局分析引擎：按市集陈列的常见规律给出可执行建议
import {getDef} from './store.js';

const DEG = Math.PI / 180;

// 旋转后的轴对齐包围盒（XZ 平面）
function aabb(it) {
  const d = getDef(it.key);
  const w = it.w ?? d.w, dp = it.d ?? d.d, h = it.h ?? d.h;
  const a = (it.rot || 0) * DEG, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const ew = (w * c + dp * s) / 2, ed = (w * s + dp * c) / 2;
  return {
    x0: it.x - ew, x1: it.x + ew, z0: it.z - ed, z1: it.z + ed,
    cx: it.x, cz: it.z, w, d: dp, h, area: w * dp,
    bot: it.y || 0, top: (it.y || 0) + h, def: d, it,
  };
}
const ovX = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);

export function analyze(items, stall) {
  const B = items.map(aabb);
  const role = (r) => B.filter(b => b.def.role === r);
  const frontZ = stall.d / 2;                     // 客人所在的那条边
  const bases = role('base'), risers = role('riser'), prods = role('product');
  const signs = B.filter(b => b.def.role === 'sign');
  const lights = role('light'), people = role('person');
  const vendor = people.find(b => b.def.vendor);
  const decos = role('deco'), utils = role('util'), structs = role('struct');
  // 承载货品的东西：货品本身 + 展架 + 氛围物
  const show = [...prods, ...risers, ...decos.filter(b => b.h > 8)];

  const out = [];
  const add = (lvl, w, title, text, fix) => out.push({lvl, w, title, text, fix});

  /* 1 ─ 底座 */
  if (!bases.length) {
    add('bad', 3, '还没有桌子', '摊位里没有任何底座，货品只能落地。', '从「底座」里拖一张折叠长桌 180 进来，先把骨架定下来。');
    return finish(out, {empty: true});
  }
  const surfTop = Math.max(...bases.map(b => b.top));

  /* 2 ─ 高度层次：市集陈列的第一原则 */
  const buckets = new Set(show.filter(b => b.h > 3).map(b => Math.round(b.top / 10)));
  const lv = buckets.size;
  if (lv <= 1) add('bad', 3, '所有东西都在同一个高度', '整张桌子是一个平面，视觉上是「一片」而不是「一组」，人走过时眼睛没有落点。',
    '加 2 个阶梯架或木箱，把一部分货抬高 20–50cm。目标是至少 3 个高度层次。');
  else if (lv === 2) add('warn', 3, '高度层次只有 2 层', `现在有 ${lv} 个高度层次，还偏平。`, '再加一个高一点的（桌面层架 45cm 或立板 50cm），凑到 3–4 层。');
  else add('ok', 3, `高度层次 ${lv} 层`, '高低错落，视线有落点。');

  /* 3 ─ 过道可见性：1.4–2.0m 是行人的眼睛高度 */
  const tall = B.filter(b => b.def.role !== 'struct' && b.def.role !== 'person' && b.top >= 140);
  if (!tall.length) add('bad', 3, '3 米以外看不见你', '摊位最高点低于 140cm，低于行人眼睛高度。人流只会在走到摊前时才发现你，损失掉大部分路过的人。',
    '加一个竖向的高物：竖幅旗 180、立柱招牌 200、或网格墙 150。这是市集里性价比最高的一次改动。');
  else add('ok', 3, '有过道可见的高点', `最高 ${Math.round(Math.max(...tall.map(b => b.top)))}cm，走在过道里就能看到。`);

  /* 4 ─ 招牌 */
  if (!signs.length) add('bad', 2.5, '没有店名招牌', '没人知道你是谁、卖什么。市集上「无名摊」很难被记住，也很难被拍照传播。',
    '至少一个：立柱招牌 200 立在摊位一角，或桌前横幅挂在桌布外侧。写品牌名 + 一句话说明卖什么。');
  else {
    const hi = Math.max(...signs.map(s => s.top));
    if (hi < 110) add('warn', 2.5, '招牌太低', `最高的招牌只到 ${Math.round(hi)}cm，被前排货品和人挡住。`, '把主招牌升到 150cm 以上，或换成立柱招牌 / 竖幅旗。');
    else add('ok', 2.5, '招牌高度够', `主招牌到 ${Math.round(hi)}cm，站在过道能读到。`);
  }

  /* 5 ─ 价格标示 */
  const price = signs.filter(s => s.h <= 26);
  if (prods.length >= 3 && price.length < 2)
    add('warn', 2, '价格看不见', '荷兰客人不太爱问价；看不到价格，很多人会直接走开。',
      `每一组货配一个小价签（现在 ${prods.length} 组货只有 ${price.length} 个价签）。整价区间也行：「All prints €15」。`);
  else if (price.length >= 2) add('ok', 2, '有价签', `${price.length} 个价签。`);

  /* 6 ─ 前后遮挡 */
  const blocked = [];
  for (const b of show) {
    if (b.h < 5) continue;
    for (const f of B) {
      if (f === b || f.def.role === 'struct' || f.def.role === 'person' || f.def.base === 'hang') continue;
      if (f.z0 > b.z1 - 2 && ovX(f, b) > Math.min(f.w, b.w) * .35 && f.top > b.top + 6)
        { blocked.push([b, f]); break; }
    }
  }
  if (blocked.length) {
    const names = [...new Set(blocked.map(([b]) => b.def.name))].slice(0, 3).join('、');
    add('bad', 2.5, `${blocked.length} 处被前排挡住`, `${names} 被更高的东西挡在后面，客人看不到。`,
      '按「前低后高」重排：最矮的放最靠客人的 30cm，越往里越高。拖动时切到「客人视角」就能直接看到挡没挡。');
  } else add('ok', 2.5, '没有前后遮挡', '前低后高，视线通畅。');

  /* 7 ─ 金字塔构图 */
  if (show.length >= 4) {
    const mid = (Math.min(...show.map(b => b.z0)) + Math.max(...show.map(b => b.z1))) / 2;
    const bk = show.filter(b => b.cz < mid), ft = show.filter(b => b.cz >= mid);
    const avg = (a) => a.length ? a.reduce((s, b) => s + b.top, 0) / a.length : 0;
    if (ft.length && bk.length && avg(ft) > avg(bk) + 8)
      add('warn', 1.5, '高的东西放在了前面', `靠客人那半边平均 ${Math.round(avg(ft))}cm，比里面那半边 ${Math.round(avg(bk))}cm 还高，整体是个倒三角。`,
        '把高架、高瓶、立板往后移，前排留给小件和价签。');
    else add('ok', 1.5, '构图是正三角', '后高前低，很稳。');
  }

  /* 8 ─ 触手可及的黄金区（前沿 0–35cm，高 70–115cm） */
  const gold = prods.filter(b => b.z1 > frontZ - 999 && (frontZ - b.z1) < 38 && b.bot >= 60 && b.bot <= 118);
  if (prods.length && !gold.length)
    add('warn', 2, '最前排的黄金位空着', '离客人最近的那条 30cm 是转化率最高的位置——手一伸就能摸到。现在那里没有货。',
      '把「可以上手摸」的小件（蜡烛、皂、明信片、首饰）放到桌子最前沿，并配一个「可以试／摸」的小牌子。');
  else if (gold.length) add('ok', 2, '前排有可上手的货', `${gold.length} 组货在触手可及区。`);

  /* 9 ─ 桌面占用率 */
  const surfArea = bases.reduce((s, b) => s + b.area, 0);
  const overBase = (b) => bases.some(q => b.cx >= q.x0 && b.cx <= q.x1 && b.cz >= q.z0 && b.cz <= q.z1);
  const onBase = (b) => b.bot >= 40 && b.bot <= surfTop + 3 && overBase(b);
  const used = [...prods, ...risers].filter(onBase).reduce((s, b) => s + b.area, 0);
  const fill = surfArea ? used / surfArea : 0;
  if (fill < .28) add('warn', 2, `桌面太空（${Math.round(fill * 100)}%）`, '空荡的摊位会让人觉得「卖得不好／快收摊了」，反而不敢买。',
    '两条路：① 加货或加重复陈列（同款堆量比单件更有吸引力）；② 换小一号的桌子，用 120 的桌子摆满比 180 的桌子摆一半好看。');
  else if (fill > .72) add('warn', 2, `桌面太满（${Math.round(fill * 100)}%）`, '密度太高时客人无法聚焦，什么都看不见，也不敢拿起来看（怕碰倒）。',
    '留白是陈列的一部分。拿掉 20–30% 的 SKU，给每组货留 5cm 以上呼吸空间，收起来的放桌下备货。');
  else add('ok', 2, `桌面密度合适（${Math.round(fill * 100)}%）`, '有货也有留白。');

  /* 10 ─ 摊位宽度利用 */
  if (bases.length) {
    const span = Math.max(...bases.map(b => b.x1)) - Math.min(...bases.map(b => b.x0));
    if (span < stall.w * .72)
      add('warn', 1.5, '摊位宽度没用满', `你的摊位有 ${stall.w}cm 宽，桌子只占了 ${Math.round(span)}cm。`,
        '摊位的「正面宽度」就是你的广告位。加一张边角小桌、一个落地展架或地毯把宽度占满，顺便挡住和邻摊的分界。');
    else add('ok', 1.5, '宽度用满了', `正面宽 ${Math.round(span)}cm。`);
  }

  /* 11 ─ 纵深可达性 */
  const far = prods.filter(b => (frontZ - b.z0) > 85 && b.bot < 85);
  if (far.length) add('warn', 1.8, `${far.length} 组货客人拿不到`, '主办方的木板桌有 1 米深，离摊前超过 85cm 的东西，客人要趴到桌上才够得着——等于只能看，不能挑。',
    '桌子最里面那 30cm 留给背景和高架，想让人拿起来的（戒指盘、小件）统统往前搬到 60cm 以内。');

  /* 12 ─ 桌下与桌布 */
  const hasCloth = bases.some(b => b.def.shape === 'draped') || decos.some(b => /桌旗|台布/.test(b.def.name));
  const underStuff = utils.filter(b => b.bot < 60 && b.h > 15);
  if (!hasCloth) add('warn', 2, '桌子没有盖布', '裸的折叠桌腿 + 桌下的纸箱和包，是业余感最大的来源，也是照片里最难看的部分。',
    '换成「长桌+桌布 180」，或加一块垂到地面的桌布（深色素色最安全）。桌下立刻变成免费储物间。');
  else add('ok', 2, '有桌布遮挡', underStuff.length ? `桌下还放了 ${underStuff.length} 件收纳，正好被挡住。` : '桌下干净。');

  /* 13 ─ 灯光（深色桌布时权重更高） */
  const lum = (hex) => {
    const c = String(hex || '#888888').replace('#', '');
    const v = i => parseInt(c.slice(i, i + 2), 16) / 255;
    return .2126 * v(0) + .7152 * v(2) + .0722 * v(4);
  };
  const darkCloth = bases.some(b => lum(b.it.color ?? b.def.color) < .22);
  if (!lights.length) {
    if (darkCloth) add('bad', 2.5, '深色桌布 + 没有灯',
      '黑丝绒显质感，但它吸光。阴天或者下午光一弱，整个摊位就是一块黑布——金属不反光，首饰就不「闪」，而「闪」正是让人扭头的那一下。手机拍出来也是灰的。',
      '一盏夹式射灯打在戒指盘上就够了（12–18W 暖白，充电宝供电）。首饰摊的灯不是氛围，是让金属反光的工具；再加一条串灯定调。');
    else add('warn', 2, '没有灯', '荷兰的天：阴天、下午 4 点就开始暗。有灯的摊位在暗光里亮着，是唯一能被看见的那个。',
      '一个夹式射灯打在主推货上，再加一条串灯。充电宝供电即可。');
  } else add('ok', 2, '有灯光', `${lights.length} 件灯具${darkCloth ? '，深色桌布需要它' : ''}。`);

  /* 14 ─ 颜色数量 */
  const props = [...risers, ...decos, ...bases].filter(b => b.top > 40);
  const cols = new Set(props.map(b => (b.it.color ?? b.def.color).toLowerCase()));
  if (cols.size > 8) add('warn', 1.5, `道具颜色太多（${cols.size} 种）`, '桌布、架子、托盘的颜色一多，货品自己的颜色就不突出了。',
    '道具（桌布、架子、托盘）压到 2–3 个中性色（木色＋米白＋深色），把彩色全部留给货品。');
  else add('ok', 1.5, `道具配色克制（${cols.size} 种）`, '道具不抢货品的戏。');

  /* 15 ─ 互动 / 试用 */
  const inter = B.some(b => b.def.interactive || /镜|试用|体验/.test(b.def.name));
  if (!inter) add('warn', 2, '没有镜子 / 不能试', '首饰是必须上身才会买的东西。没有镜子，客人拿起一枚戒指，看两秒就放回去了——他没法想象戴在自己身上的样子。而且一旦有人站在你摊前照镜子，后面的人就会围过来（人聚人）。',
    '前沿立一面桌面小镜（20×30 就够），旁边手写一句「Try me ✦」。耳环可以备一包酒精棉片，当场可试这件事本身就是卖点。');
  else add('ok', 1.5, '有互动点', '客人有理由停下来上手。');

  /* 16 ─ 背板 / 把摊位框起来 */
  const backdrop = B.some(b => (b.def.shape === 'panel' || b.def.shape === 'banner' || b.def.shape === 'cardboard' || b.def.shape === 'leanboard') && b.top > 125);
  if (!backdrop) add('warn', 1.5, '没有背景板', '棚架本身不算背景——它是空的，后面的人流、垃圾桶、邻摊全都穿过来，照片里也很乱。',
    '在棚架后横杆上挂一块网格墙 150 或一张布，立刻把摊位「框」成一个店，而且多出一整面垂直陈列。');
  else add('ok', 1.5, '有背景把摊位框住', '视觉上是一个独立的小店。');

  /* 17 ─ 摊主站位 */
  if (!vendor) {
    add('warn', 1, '没放「摊主」', '你自己站的位置会挡货、也决定客人敢不敢靠近。',
      '从「杂物」拖一个「摊主（人）」进来，站到你平时的位置，再切「客人视角」看一眼。');
  } else {
    const minBackZ = Math.min(...bases.map(b => b.z0));
    const gap = minBackZ - (-stall.d / 2);
    if (vendor.cz > minBackZ) add('warn', 1, '摊主站在货前面', '你站在桌子客人那一侧，等于用身体挡住了陈列，客人也不好意思挑。',
      '退到桌子后面；需要迎客时站在摊位的一侧角上，留出正面。');
    else if (gap < 45) add('warn', 1, `摊主只有 ${Math.round(gap)}cm 可站`, '桌子离摊位后沿太近，你站不下，拿备货要挤。',
      '桌子整体往客人那边推，后面留 50–60cm 作为自己的通道。');
    else add('ok', 1, '摊主位置合理', `后面留了 ${Math.round(gap)}cm 通道，站在货后面。`);
  }

  /* 18 ─ 收银位 */
  const cash = utils.filter(b => /钱箱|刷卡|收银/.test(b.def.name));
  if (cash.length) {
    const centerish = cash.some(b => Math.abs(b.cx) < stall.w * .18 && (frontZ - b.z1) < 45);
    if (centerish) add('warn', 1, '收银占了正中间的黄金位', '摊位正面中央是最值钱的陈列位，用来放钱箱很浪费，还会让人觉得「是来收钱的」。',
      '收银挪到左右某一侧的边角，顺手但不显眼。');
    else add('ok', 1, '收银在侧边', '不挡主陈列。');
  } else add('warn', .8, '没有收银位', '付款时手忙脚乱会打断下一个客人。', '固定一个角落放钱箱＋刷卡机（荷兰市集 Tikkie/PIN 是刚需，摆个二维码牌）。');

  /* 19 ─ SKU 聚焦 */
  const kinds = new Set(prods.map(b => b.def.key)).size;
  if (kinds >= 9) add('warn', 1.2, `品类有 ${kinds} 种，有点杂`, '摊位越像杂货摊，越难被记住，也越难定价。',
    '选 1 个「英雄产品」占最显眼的位置和最大的面积，其余做配角。路过的人应该 2 秒内说出你卖什么。');

  /* 20 ─ 重复陈列 */
  const dupMax = Math.max(0, ...Object.values(prods.reduce((m, b) => (m[b.def.key] = (m[b.def.key] || 0) + 1, m), {})));
  if (prods.length >= 6 && dupMax < 2) add('warn', 1, '每样只有一件', '单件陈列看起来像展览，堆量看起来像「卖得好」，后者更有说服力。',
    '主推款做成 6–12 件的整齐方阵（同款同色排成一片），比摆 12 种不同的东西更抓眼。');

  /* 21 ─ 垂直陈列面：小件首饰最关键的一条 */
  const VERTSHAPE = ['panel', 'cardboard', 'leanboard', 'slotboard', 'tbar', 'earbars', 'bust', 'ringcone', 'fanstand', 'aframe'];
  const vert = B.filter(b => (b.def.vert || VERTSHAPE.includes(b.def.shape)) && b.h >= 14);
  const needVert = Math.max(2, Math.min(5, Math.ceil(prods.length / 4)));
  if (prods.length >= 3) {
    if (!vert.length) add('bad', 3, '全是平铺，没有一个立面',
      '小件首饰平铺在桌面上有两个致命问题：过道里的人根本看不到（视线是水平的，桌面是水平的），走到跟前还得低头。同一批项链挂起来和躺着，被拿起来的次数差好几倍。',
      '先立起来三样：项链上 T 架或插槽板，耳环上卡板，戒指放阶梯架抬高。你们已经有这些道具了，只是没用上。');
    else if (vert.length < needVert) add('warn', 2.5, `立面只有 ${vert.length} 个，货有 ${prods.length} 组`,
      '立起来的东西太少，摊位整体还是一片平的。',
      `这么多货至少要 ${needVert} 个立面，高度错开（40 / 55 / 70cm），在客人视角里连成一条起伏的线。`);
    else add('ok', 2.5, `${vert.length} 个垂直陈列面`, '货立起来了，远处能看见，近处不用低头。');
  }

  /* 22 ─ 平铺占比 */
  // 戒指盘、玻璃盒这类"本来就该低头看进去"的不算平铺问题
  const onTable = prods.filter(b => onBase(b) && !b.def.lookdown);
  if (onTable.length >= 3) {
    const flatA = onTable.filter(b => b.h <= 8).reduce((s, b) => s + b.area, 0);
    const allA = onTable.reduce((s, b) => s + b.area, 0) || 1;
    const fr = flatA / allA;
    if (fr > .62) add(fr > .8 ? 'bad' : 'warn', 2, `桌面 ${Math.round(fr * 100)}% 是平铺`,
      '平铺的东西只有站在摊前低头才看得见，等于只服务已经停下来的人，对「让人停下来」毫无贡献。',
      '戒指盘不算在内（它本来就该让人低头挑）。要挪的是项链、手链、扇子这些「有形状、有垂坠」的东西——它们躺着完全看不出好看在哪。');
    else add('ok', 2, `平铺占 ${Math.round(fr * 100)}%`, '平的和立的有搭配。');
  }

  return finish(out, {
    levels: lv, fill, surfTop, vert: vert.length,
    tallest: Math.round(Math.max(0, ...B.filter(b => b.def.role !== 'struct' && b.def.role !== 'person').map(b => b.top))),
    counts: {base: bases.length, riser: risers.length, product: prods.length, sign: signs.length, light: lights.length},
  });
}

function finish(out, meta) {
  const W = out.reduce((s, o) => s + o.w, 0) || 1;
  const got = out.reduce((s, o) => s + o.w * (o.lvl === 'ok' ? 1 : o.lvl === 'warn' ? .45 : 0), 0);
  const score = Math.round(got / W * 100);
  const order = {bad: 0, warn: 1, ok: 2};
  out.sort((a, b) => order[a.lvl] - order[b.lvl] || b.w - a.w);
  const top3 = out.filter(o => o.lvl !== 'ok').slice(0, 3);
  return {score, items: out, top3, meta};
}
