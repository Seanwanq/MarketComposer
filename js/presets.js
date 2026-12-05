// 参照方案。+Z 是客人那一侧。
// 摊位 = 主办方的 kraam：棚架 + 木板桌（深 100），身后约 50cm 站人，左右都有邻摊。

const WOOD = '#b08a5e';

/* ══ A · 现状：2 米（照片 1 / 4 / 7 的样子） ══ */
export const CURRENT = {
  v: 1, stall: {w: 200, d: 150},
  items: [
    {key: 'xkr200', x: 0,   z: 0,   rot: 0},
    {key: 'tkv200', x: 0,   z: 25,  rot: 0},

    // 唯一立起来的两件
    {key: 'jleanL', x: -18, z: -10, rot: 0},
    {key: 'jslot',  x: -72, z: -2,  rot: 0},

    // 右半边：一片平铺的戒指盘和玻璃盒
    {key: 'jtrayL', x: 35,  z: -6,  rot: 0},
    {key: 'jtrayL', x: 78,  z: -6,  rot: 0},
    {key: 'jtray',  x: 32,  z: 30,  rot: 0},
    {key: 'jtray',  x: 72,  z: 30,  rot: 0},
    {key: 'jglass', x: 48,  z: 60,  rot: 0},
    {key: 'jglass', x: 85,  z: 60,  rot: 0},

    // 左半边 / 前排：全部平躺在丝绒上
    {key: 'jnk',    x: -42, z: 54,  rot: 0},
    {key: 'jnk',    x: -6,  z: 56,  rot: 0},
    {key: 'jbr',    x: -64, z: 26,  rot: 0},
    {key: 'jfanf',  x: -8,  z: 24,  rot: 0},
    {key: 'jdishL', x: -82, z: 54,  rot: 0},

    // 招牌：一块 A5 手写立牌
    {key: 'jeasel', x: -90, z: -16, rot: 0},
    {key: 'jtag',   x: 35,  z: 14,  rot: 0},
    {key: 'jtag',   x: 78,  z: 14,  rot: 0},

    {key: 'ustor',  x: -50, z: 20,  rot: 0},
    {key: 'uvend',  x: 50,  z: -48, rot: 0},
  ],
};

/* ══ B · 优化：2 米 ══ */
export const OPT2M = {
  v: 1, stall: {w: 200, d: 150},
  items: [
    {key: 'xkr200', x: 0,   z: 0,   rot: 0},
    {key: 'tkv200', x: 0,   z: 25,  rot: 0},

    /* 棚架后横杆挂背板：把摊位框起来，同时多出一整面垂直陈列 */
    {key: 'rpan',   x: -50, z: -66, rot: 0, color: '#8d8f92'},
    {key: 'rpan',   x: 48,  z: -66, rot: 0, color: '#8d8f92'},
    {key: 'jleanL', x: -50, z: -59, rot: 0, lift: 78},
    {key: 'jslotW', x: 48,  z: -59, rot: 0, lift: 85},

    /* 棚檐下吊一块招牌：过道里 5 米外就能读到 */
    {key: 'shang',  x: 0,   z: 64,  rot: 0, w: 150, h: 30, lift: 172, color: '#e8dfc9'},
    {key: 'lstr',   x: 0,   z: -20, rot: 0, w: 190, lift: 186},

    /* 戒指抬到阶梯架上，并整体前移到够得到的范围 */
    {key: 'rs3w',   x: -45, z: 14,  rot: 0, color: WOOD},
    {key: 'jtrayXL',x: -66, z: 14,  rot: 0},
    {key: 'jtrayL', x: -16, z: 14,  rot: 0},

    /* 项链 / 耳环立起来，高度错开；最里面那 30cm 只放立面 */
    {key: 'jtbarL', x: 58,  z: -12, rot: 0},
    {key: 'jears',  x: 58,  z: 12,  rot: 0},
    {key: 'jglass', x: 24,  z: 10,  rot: 0},

    /* 前沿黄金区：斜面戒指盘 + 可上手的小件 + 价签 */
    {key: 'jtrayT', x: -80, z: 52,  rot: 0},
    {key: 'jtrayT', x: -50, z: 52,  rot: 0},
    {key: 'jtrayB', x: -12, z: 52,  rot: 0},
    {key: 'jdish',  x: 24,  z: 54,  rot: 0},
    {key: 'jscr',   x: 58,  z: 54,  rot: 0},
    {key: 'jtag',   x: -80, z: 71,  rot: 0},
    {key: 'jtag',   x: -50, z: 71,  rot: 0},
    {key: 'jtag',   x: -12, z: 71,  rot: 0},
    {key: 'jtag',   x: 24,  z: 71,  rot: 0},

    /* 右侧：试戴镜 + 刷卡机 */
    {key: 'jmir',   x: 88,  z: 64,  rot: 0, color: WOOD},
    {key: 'urdr',   x: 88,  z: 28,  rot: 0},
    {key: 'jbag',   x: -84, z: -59, rot: 0, lift: 104},
    {key: 'lclip',  x: -88, z: -14, rot: 0},
    {key: 'jeasel', x: -30, z: -14, rot: 0},

    {key: 'ustor',  x: -55, z: 22,  rot: 0},
    {key: 'ubag',   x: 55,  z: 22,  rot: 0},
    {key: 'ust',    x: -30, z: -56, rot: 0},
    {key: 'uvend',  x: 28,  z: -50, rot: 0},
  ],
};

/* ══ C · 优化：1 米（小摊位，只能往上长） ══ */
export const OPT1M = {
  v: 1, stall: {w: 100, d: 150},
  items: [
    {key: 'xkr100', x: 0,   z: 0,   rot: 0},
    {key: 'tkv100', x: 0,   z: 25,  rot: 0},

    {key: 'rpan',   x: 0,   z: -66, rot: 0, color: '#8d8f92'},
    {key: 'jleanL', x: 0,   z: -59, rot: 0, lift: 76},
    {key: 'shang',  x: 0,   z: 64,  rot: 0, w: 88, h: 30, lift: 172, color: '#e8dfc9'},
    {key: 'lstr',   x: 0,   z: -20, rot: 0, w: 92, lift: 184},

    {key: 'jtbar',  x: -26, z: -8,  rot: 0},
    {key: 'jears',  x: -26, z: 16,  rot: 0},
    {key: 'jtray',  x: 16,  z: 4,   rot: 0},
    {key: 'jtrayT', x: 16,  z: 30,  rot: 0},
    {key: 'jglassS',x: -32, z: 48,  rot: 0},
    {key: 'jdish',  x: -14, z: 66,  rot: 0},
    {key: 'jcone',  x: -44, z: 66,  rot: 0},
    {key: 'jmir',   x: 40,  z: 52,  rot: 0, color: WOOD},
    {key: 'urdr',   x: 40,  z: 70,  rot: 0},
    {key: 'lclip',  x: -38, z: -62, rot: 0, lift: 96},
    {key: 'jeasel', x: 38,  z: 22,  rot: 0},
    {key: 'jtag',   x: -44, z: 72,  rot: 0},
    {key: 'jtag',   x: -14, z: 72,  rot: 0},
    {key: 'jtag',   x: 16,  z: 40,  rot: 0},

    {key: 'ustor',  x: 0,   z: 20,  rot: 0},
    {key: 'uvend',  x: 0,   z: -48, rot: 0},
  ],
};

export const STARTER = CURRENT;

export const PRESETS = [
  {id: 'current', name: 'A · 你们的现状（2 米）', data: CURRENT},
  {id: 'opt2m',   name: 'B · 优化版（2 米）',     data: OPT2M},
  {id: 'opt1m',   name: 'C · 优化版（1 米）',     data: OPT1M},
];
