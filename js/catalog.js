// 物品库。尺寸单位 = 厘米 (w 宽 / d 深 / h 高)
// role: base 底座 | riser 抬高展架 | product 货品 | sign 招牌 | light 灯
//       deco 氛围 | util 杂物 | struct 结构 | person 人
// support: true 表示顶面可以再放东西（拖动时自动叠放）
// base: 'floor' 落地 | 'surface' 一般放在桌面上 | 'hang' 悬挂（可自由调高）

export const CATS = [
  {id: 'table',   name: '底座'},
  {id: 'riser',   name: '展架'},
  {id: 'sign',    name: '招牌'},
  {id: 'product', name: '货品'},
  {id: 'light',   name: '灯光'},
  {id: 'deco',    name: '氛围'},
  {id: 'util',    name: '杂物'},
  {id: 'struct',  name: '结构'},
];

const I = (o) => o;

export const CATALOG = [
  /* ── 底座 ───────────────────────────── */
  I({key:'t180', name:'折叠长桌 180', cat:'table', role:'base', shape:'table',  w:180,d:75,h:75, color:'#c8a87c', support:1, tags:'桌子 长桌 table trestle'}),
  I({key:'t150', name:'折叠桌 150',   cat:'table', role:'base', shape:'table',  w:150,d:70,h:75, color:'#c8a87c', support:1, tags:'桌子 table'}),
  I({key:'t120', name:'折叠桌 120',   cat:'table', role:'base', shape:'table',  w:120,d:60,h:75, color:'#c8a87c', support:1, tags:'桌子 table'}),
  I({key:'t80',  name:'方桌 80',      cat:'table', role:'base', shape:'table',  w:80, d:80,h:75, color:'#c8a87c', support:1, tags:'方桌 square'}),
  I({key:'td180',name:'长桌+桌布 180',cat:'table', role:'base', shape:'draped', w:180,d:75,h:75, color:'#8e6f8d', support:1, tags:'桌布 tablecloth 盖布'}),
  I({key:'td120',name:'桌+桌布 120',  cat:'table', role:'base', shape:'draped', w:120,d:60,h:75, color:'#8e6f8d', support:1, tags:'桌布 tablecloth'}),
  I({key:'tside',name:'边角小桌 60',  cat:'table', role:'base', shape:'table',  w:60, d:45,h:70, color:'#b89468', support:1, tags:'小桌 side'}),
  I({key:'thigh',name:'高台桌 100',   cat:'table', role:'base', shape:'table',  w:100,d:50,h:100,color:'#b89468', support:1, tags:'高桌 吧台 bar'}),
  I({key:'tpal', name:'木托盘台',     cat:'table', role:'base', shape:'crate',  w:120,d:80,h:16, color:'#a8854f', support:1, tags:'托盘 pallet 低台'}),

  /* ── 展架 ───────────────────────────── */
  I({key:'rs3',  name:'三层阶梯架',   cat:'riser', role:'riser', shape:'steps', w:60, d:30,h:30, color:'#d6b78a', support:1, base:'surface', args:{tiers:3}, tags:'阶梯 riser steps 抬高'}),
  I({key:'rs4',  name:'四层阶梯架',   cat:'riser', role:'riser', shape:'steps', w:80, d:44,h:48, color:'#d6b78a', support:1, base:'surface', args:{tiers:4}, tags:'阶梯 riser steps'}),
  I({key:'rs3w', name:'宽阶梯架 100', cat:'riser', role:'riser', shape:'steps', w:100,d:36,h:36, color:'#d6b78a', support:1, base:'surface', args:{tiers:3}, tags:'阶梯 riser'}),
  I({key:'rcl',  name:'木箱 大',      cat:'riser', role:'riser', shape:'crate', w:50, d:35,h:32, color:'#b08552', support:1, tags:'木箱 crate 箱子'}),
  I({key:'rcs',  name:'木箱 小',      cat:'riser', role:'riser', shape:'crate', w:35, d:25,h:22, color:'#b08552', support:1, base:'surface', tags:'木箱 crate'}),
  I({key:'rsh3', name:'三层木层架',   cat:'riser', role:'riser', shape:'shelf', w:80, d:30,h:90, color:'#c49a6c', support:1, args:{tiers:3}, tags:'层架 shelf 书架'}),
  I({key:'rsht', name:'桌面小层架',   cat:'riser', role:'riser', shape:'shelf', w:45, d:22,h:45, color:'#c49a6c', support:1, base:'surface', args:{tiers:3}, tags:'层架 shelf 桌面'}),
  I({key:'rw4',  name:'四层金属架',   cat:'riser', role:'riser', shape:'wirerack', w:90,d:40,h:150, color:'#b7bcc2', support:1, args:{tiers:4}, tags:'金属架 网格 wire rack'}),
  I({key:'rwt',  name:'桌面网格架',   cat:'riser', role:'riser', shape:'wirerack', w:50,d:25,h:40, color:'#b7bcc2', support:1, base:'surface', args:{tiers:3}, tags:'网格 wire'}),
  I({key:'rlad', name:'梯形展架',     cat:'riser', role:'riser', shape:'shelf', w:70, d:36,h:120,color:'#c08f5e', support:1, args:{tiers:4}, tags:'梯架 ladder'}),
  I({key:'rpan', name:'网格墙 150',   cat:'riser', role:'riser', shape:'panel', w:90, d:12,h:150,color:'#9aa0a6', tags:'网格墙 洞洞板 pegboard 挂'}),
  I({key:'rpans',name:'桌面立板',     cat:'riser', role:'riser', shape:'panel', w:60, d:10,h:50, color:'#c6a279', base:'surface', tags:'立板 洞洞板 挂'}),
  I({key:'rgar', name:'挂衣杆',       cat:'riser', role:'riser', shape:'garmentrack', w:120,d:45,h:160, color:'#aab0b6', tags:'衣架 挂杆 garment rack'}),
  I({key:'rbust',name:'颈模（项链）', cat:'riser', role:'riser', shape:'bust', w:15, d:15,h:32, color:'#e6ded0', base:'surface', tags:'颈模 bust 项链'}),
  I({key:'rcard',name:'首饰卡立板',   cat:'riser', role:'riser', shape:'cardboard', w:40,d:8,h:30, color:'#cbb79a', base:'surface', tags:'首饰 耳环 卡片'}),
  I({key:'rrot', name:'旋转展示架',   cat:'riser', role:'riser', shape:'cyl', w:30, d:30,h:45, color:'#d0b084', support:1, base:'surface', tags:'旋转 转盘'}),

  /* ── 招牌 ───────────────────────────── */
  I({key:'saf',  name:'A 字黑板',     cat:'sign', role:'sign', shape:'aframe', w:60, d:50,h:90, color:'#9b7b4f', tags:'招牌 黑板 a-frame'}),
  I({key:'stall',name:'立柱招牌 200', cat:'sign', role:'sign', shape:'tallsign',w:70, d:10,h:200,color:'#d9cdb6', tags:'招牌 高 立柱 sign'}),
  I({key:'sbv',  name:'竖幅旗 180',   cat:'sign', role:'sign', shape:'banner', w:60, d:3, h:180,color:'#c2543f', tags:'旗 竖幅 banner'}),
  I({key:'sbh',  name:'桌前横幅',     cat:'sign', role:'sign', shape:'banner', w:170,d:3, h:40, color:'#c2543f', base:'hang', hangY:33, tags:'横幅 桌前 banner'}),
  I({key:'shang',name:'吊挂招牌',     cat:'sign', role:'sign', shape:'banner', w:120,d:3, h:35, color:'#d9cdb6', base:'hang', hangY:175, tags:'吊牌 hanging sign'}),
  I({key:'stnt', name:'桌面立牌',     cat:'sign', role:'sign', shape:'tent', w:24, d:10,h:20, color:'#efe6d2', base:'surface', tags:'立牌 台牌 tent'}),
  I({key:'sprc', name:'价签 小',      cat:'sign', role:'sign', shape:'tent', w:10, d:6, h:8,  color:'#efe6d2', base:'surface', tags:'价签 价格 price'}),

  /* ── 货品 ───────────────────────────── */
  I({key:'ptray',name:'展示托盘',     cat:'product', role:'product', shape:'plate', w:40,d:30,h:5, color:'#c9b394', support:1, base:'surface', tags:'托盘 tray'}),
  I({key:'pbask',name:'藤篮',         cat:'product', role:'product', shape:'bowl', w:32,d:32,h:16, color:'#c9a570', base:'surface', tags:'篮子 basket'}),
  I({key:'pcand',name:'蜡烛一片',     cat:'product', role:'product', shape:'cluster', w:40,d:25,h:10, color:'#e8dcc3', base:'surface', args:{kind:'cyl'}, tags:'蜡烛 candle'}),
  I({key:'pcera',name:'陶器一片',     cat:'product', role:'product', shape:'cluster', w:45,d:30,h:13, color:'#b5856a', base:'surface', args:{kind:'cyl'}, tags:'陶 杯 ceramic mug'}),
  I({key:'pjar', name:'瓶罐一片',     cat:'product', role:'product', shape:'cluster', w:36,d:24,h:18, color:'#9fb8a8', base:'surface', args:{kind:'cyl'}, tags:'瓶 罐 jar'}),
  I({key:'psoap',name:'手工皂一片',   cat:'product', role:'product', shape:'cluster', w:30,d:20,h:6,  color:'#e3c9a8', base:'surface', args:{kind:'box'}, tags:'皂 soap'}),
  I({key:'pjew', name:'首饰小件',     cat:'product', role:'product', shape:'cluster', w:26,d:18,h:4,  color:'#d8c27a', base:'surface', args:{kind:'sph'}, tags:'首饰 耳环 jewelry'}),
  I({key:'pprnt',name:'印刷品一摞',   cat:'product', role:'product', shape:'stack', w:30,d:21,h:6,  color:'#e9e2d2', base:'surface', support:1, tags:'版画 印刷 print A4'}),
  I({key:'pbook',name:'书/本一摞',    cat:'product', role:'product', shape:'stack', w:22,d:15,h:14, color:'#8a9ab0', base:'surface', support:1, tags:'书 本 book zine'}),
  I({key:'ptxt', name:'布品一摞',     cat:'product', role:'product', shape:'stack', w:35,d:26,h:12, color:'#8fa98f', base:'surface', support:1, tags:'布 包 围巾 textile'}),
  I({key:'pcrd', name:'明信片盒',     cat:'product', role:'product', shape:'plate', w:22,d:14,h:12, color:'#d8c9ae', base:'surface', tags:'明信片 卡 postcard'}),
  I({key:'pplnt',name:'小盆栽一片',   cat:'product', role:'product', shape:'cluster', w:42,d:30,h:15, color:'#7f9c6a', base:'surface', args:{kind:'cyl'}, tags:'盆栽 植物 plant'}),
  I({key:'part', name:'带框画作',     cat:'product', role:'product', shape:'box', w:30,d:5,h:40, color:'#a98b63', base:'surface', tags:'画 框 art frame'}),
  I({key:'ppos', name:'斜靠画板',     cat:'product', role:'product', shape:'panel', w:45,d:8,h:55, color:'#cbb79a', tags:'海报 画板 poster'}),
  I({key:'pbag', name:'包/布袋挂排',  cat:'product', role:'product', shape:'cardboard', w:60,d:8,h:40, color:'#a98b63', tags:'包 布袋 bag'}),

  /* ── 灯光 ───────────────────────────── */
  I({key:'lclip',name:'夹灯 / 射灯',  cat:'light', role:'light', shape:'cliplamp', w:20,d:20,h:45, color:'#8e9399', base:'surface', tags:'灯 射灯 lamp'}),
  I({key:'lstr', name:'串灯',         cat:'light', role:'light', shape:'stringlights', w:180,d:4,h:30, color:'#ffe9ae', base:'hang', hangY:185, tags:'串灯 氛围 string lights'}),
  I({key:'llan', name:'小提灯',       cat:'light', role:'light', shape:'cyl', w:18,d:18,h:26, color:'#f0d9a0', base:'surface', tags:'提灯 lantern'}),

  /* ── 氛围 ───────────────────────────── */
  I({key:'dpl',  name:'绿植',         cat:'deco', role:'deco', shape:'plant', w:35,d:35,h:48, color:'#6f8f63', base:'surface', tags:'绿植 植物 plant'}),
  I({key:'dvase',name:'花瓶',         cat:'deco', role:'deco', shape:'vase', w:18,d:18,h:38, color:'#b7c6cc', base:'surface', tags:'花 瓶 flower vase'}),
  I({key:'dmir', name:'立镜',         cat:'deco', role:'deco', shape:'mirror', w:30,d:14,h:42, color:'#a98b63', base:'surface', tags:'镜子 mirror 试戴'}),
  I({key:'dcarp',name:'地毯 200×140', cat:'deco', role:'deco', shape:'carpet', w:200,d:140,h:1.5, color:'#8d5f52', tags:'地毯 carpet rug'}),
  I({key:'drun', name:'桌旗 / 台布',  cat:'deco', role:'deco', shape:'carpet', w:160,d:40,h:1, color:'#7f6f93', base:'surface', support:1, tags:'桌旗 台布 runner'}),
  I({key:'dsmp', name:'试用 / 体验台',cat:'deco', role:'deco', shape:'plate', w:30,d:22,h:7, color:'#9fb8a8', base:'surface', interactive:1, tags:'试用 sample 体验'}),
  I({key:'dstory',name:'品牌故事牌',  cat:'deco', role:'sign', shape:'box', w:22,d:6,h:28, color:'#cbb79a', base:'surface', tags:'故事 说明 about'}),

  /* ── 杂物 ───────────────────────────── */
  I({key:'uch',  name:'折叠椅',       cat:'util', role:'util', shape:'chair', w:45,d:45,h:85, color:'#7a8086', tags:'椅子 chair'}),
  I({key:'ust',  name:'圆凳',         cat:'util', role:'util', shape:'stool', w:32,d:32,h:62, color:'#9b7b4f', tags:'凳 stool'}),
  I({key:'ucash',name:'钱箱',         cat:'util', role:'util', shape:'cashbox', w:26,d:18,h:11, color:'#8d9298', base:'surface', tags:'钱箱 收银 cash'}),
  I({key:'urdr', name:'刷卡机',       cat:'util', role:'util', shape:'cardreader', w:11,d:11,h:22, color:'#3b3f45', base:'surface', tags:'刷卡 pin 支付 reader'}),
  I({key:'ubag', name:'纸袋盒',       cat:'util', role:'util', shape:'crate', w:30,d:20,h:26, color:'#b9a98c', tags:'纸袋 包装 bag'}),
  I({key:'ubin', name:'收纳桶',       cat:'util', role:'util', shape:'bin', w:36,d:36,h:42, color:'#7f8a90', tags:'桶 收纳 bin'}),
  I({key:'ustor',name:'收纳箱(桌下)', cat:'util', role:'util', shape:'crate', w:60,d:40,h:34, color:'#6e7a82', tags:'收纳 箱 storage'}),
  I({key:'uvend',name:'摊主（人）',   cat:'util', role:'person', shape:'person', w:46,d:28,h:168, color:'#4a6f8a', vendor:1, tags:'摊主 人 自己 vendor'}),
  I({key:'ucust',name:'客人（人）',   cat:'util', role:'person', shape:'person', w:46,d:28,h:164, color:'#8a6f4a', tags:'客人 人 customer'}),

  /* ── 你们的实物道具（按照片做） ── */
  I({key:'tk200', name:'摊位桌 200×80',  cat:'table', role:'base', shape:'table',  w:200,d:80,h:75, color:'#c8a87c', support:1, tags:'摊位 kraam 2米 桌'}),
  I({key:'tk100', name:'摊位桌 100×80',  cat:'table', role:'base', shape:'table',  w:100,d:80,h:75, color:'#c8a87c', support:1, tags:'摊位 kraam 1米 桌'}),
  I({key:'tv200', name:'黑丝绒桌 200',   cat:'table', role:'base', shape:'draped', w:200,d:80,h:75, color:'#1d1d20', support:1, tags:'黑丝绒 桌布 velvet 2米'}),
  I({key:'tv150', name:'黑丝绒桌 150',   cat:'table', role:'base', shape:'draped', w:150,d:75,h:75, color:'#1d1d20', support:1, tags:'黑丝绒 桌布 velvet'}),
  I({key:'tv100', name:'黑丝绒桌 100',   cat:'table', role:'base', shape:'draped', w:100,d:80,h:75, color:'#1d1d20', support:1, tags:'黑丝绒 桌布 velvet 1米'}),
  I({key:'tg200', name:'绿桌布长桌 200', cat:'table', role:'base', shape:'draped', w:200,d:80,h:75, color:'#8d9c3f', support:1, tags:'绿 桌布 green'}),

  I({key:'jleanL',name:'耳环卡板 大',   cat:'riser', role:'riser', shape:'leanboard', w:75,d:26,h:55, color:'#b08a5e', base:'surface', vert:1, tags:'耳环 卡板 软木 斜靠 earring board'}),
  I({key:'jlean', name:'耳环卡板 小',   cat:'riser', role:'riser', shape:'leanboard', w:55,d:22,h:42, color:'#b08a5e', base:'surface', vert:1, tags:'耳环 卡板 软木 earring'}),
  I({key:'jslotW',name:'插槽项链板 宽', cat:'riser', role:'riser', shape:'slotboard', w:60,d:16,h:42, color:'#e4dccb', base:'surface', vert:1, tags:'项链 插槽 板 necklace board'}),
  I({key:'jslot', name:'插槽项链板',    cat:'riser', role:'riser', shape:'slotboard', w:42,d:14,h:36, color:'#d8c39c', base:'surface', vert:1, tags:'项链 插槽 板 necklace'}),
  I({key:'jtbarL',name:'T 型项链架 大', cat:'riser', role:'riser', shape:'tbar', w:60,d:16,h:50, color:'#e0cfa8', base:'surface', vert:1, tags:'项链 T架 挂 necklace stand'}),
  I({key:'jtbar', name:'T 型项链架',    cat:'riser', role:'riser', shape:'tbar', w:44,d:14,h:40, color:'#e0cfa8', base:'surface', vert:1, tags:'项链 T架 挂 necklace'}),
  I({key:'jears', name:'横杆耳环架',    cat:'riser', role:'riser', shape:'earbars', w:42,d:14,h:32, color:'#8a6a45', base:'surface', vert:1, tags:'耳环 横杆 架 earring rack'}),
  I({key:'jcone', name:'戒指托',        cat:'riser', role:'riser', shape:'ringcone', w:11,d:11,h:15, color:'#efe8dc', base:'surface', vert:1, tags:'戒指 托 ring cone'}),
  I({key:'jfan',  name:'扇子立架',      cat:'riser', role:'riser', shape:'fanstand', w:28,d:12,h:28, color:'#e8dce4', base:'surface', vert:1, tags:'扇子 立架 fan'}),

  I({key:'jtrayL', lookdown:1,name:'戒指盘 大',     cat:'product', role:'product', shape:'ringtray', w:45,d:30,h:5, color:'#8a6a45', base:'surface', tags:'戒指 盘 丝绒 ring tray'}),
  I({key:'jtray', lookdown:1, name:'戒指盘',        cat:'product', role:'product', shape:'ringtray', w:35,d:25,h:5, color:'#8a6a45', base:'surface', tags:'戒指 盘 丝绒 ring tray'}),
  I({key:'jglass', lookdown:1,name:'玻璃盖展示盒',  cat:'product', role:'product', shape:'glassbox', w:26,d:19,h:8, color:'#6b4f33', base:'surface', tags:'玻璃盒 戒指 display box'}),
  I({key:'jdishL',name:'装饰盘+发夹 大',cat:'product', role:'product', shape:'dish', w:34,d:34,h:10, color:'#c9a96a', base:'surface', args:{n:9}, tags:'发夹 抓夹 盘 hair claw'}),
  I({key:'jdish', name:'装饰盘+发夹',   cat:'product', role:'product', shape:'dish', w:27,d:27,h:9,  color:'#c9a96a', base:'surface', args:{n:6}, tags:'发夹 抓夹 盘 hair claw'}),
  I({key:'jscr',  name:'发圈一堆',      cat:'product', role:'product', shape:'softpile', w:26,d:20,h:7, color:'#d8b9c4', base:'surface', tags:'发圈 scrunchie 头绳'}),
  I({key:'jbag',  name:'钩织包',        cat:'product', role:'product', shape:'softbag', w:24,d:13,h:22, color:'#d6c4a8', base:'surface', tags:'钩织 包 crochet bag'}),
  I({key:'jnk',   name:'项链平铺',      cat:'product', role:'product', shape:'flatchains', w:32,d:24,h:2, color:'#cdd3d8', base:'surface', flat:1, tags:'项链 平铺 necklace flat'}),
  I({key:'jbr',   name:'手链平铺',      cat:'product', role:'product', shape:'flatchains', w:26,d:14,h:2, color:'#d9b46a', base:'surface', flat:1, tags:'手链 平铺 bracelet flat'}),
  I({key:'jfanf', name:'扇子平放',      cat:'product', role:'product', shape:'box', w:32,d:17,h:3, color:'#e8dce4', base:'surface', flat:1, tags:'扇子 平放 fan flat'}),

  I({key:'jeasel',name:'手写立牌(画架)',cat:'sign', role:'sign', shape:'easelsign', w:22,d:15,h:26, color:'#efe9dc', base:'surface', tags:'手写 立牌 handmade 画架'}),
  I({key:'jchalk',name:'小黑板立牌',    cat:'sign', role:'sign', shape:'easelsign', w:26,d:15,h:22, color:'#2b2f2c', base:'surface', tags:'黑板 立牌 chalkboard'}),
  I({key:'jtag',  name:'手写价签 kraft',cat:'sign', role:'sign', shape:'tagcard', w:9, d:5, h:6,  color:'#cbab7d', base:'surface', tags:'价签 kraft 手写 price'}),
  I({key:'jmir',  name:'桌面试戴镜',    cat:'deco', role:'deco', shape:'mirror', w:22,d:11,h:30, color:'#b08a5e', base:'surface', interactive:1, tags:'镜子 试戴 mirror'}),

  /* ── 主办方的棚 + 木板桌（你们实际用的） ── */
  I({key:'tkr300',name:'木板桌 300×100', cat:'table', role:'base', shape:'planktable', w:300,d:100,h:75, color:'#c4a476', support:1, tags:'主办方 木板 kraam 桌 3米'}),
  I({key:'tkr200',name:'木板桌 200×100', cat:'table', role:'base', shape:'planktable', w:200,d:100,h:75, color:'#c4a476', support:1, tags:'主办方 木板 kraam 桌 2米'}),
  I({key:'tkr100',name:'木板桌 100×100', cat:'table', role:'base', shape:'planktable', w:100,d:100,h:75, color:'#c4a476', support:1, tags:'主办方 木板 kraam 桌 1米'}),
  I({key:'tkv300',name:'木板桌+黑绒 300', cat:'table', role:'base', shape:'draped', w:300,d:100,h:75, color:'#1d1d20', support:1, tags:'木板 黑丝绒 桌布 3米'}),
  I({key:'tkv200',name:'木板桌+黑绒 200', cat:'table', role:'base', shape:'draped', w:200,d:100,h:75, color:'#1d1d20', support:1, tags:'木板 黑丝绒 桌布 2米'}),
  I({key:'tkv100',name:'木板桌+黑绒 100', cat:'table', role:'base', shape:'draped', w:100,d:100,h:75, color:'#1d1d20', support:1, tags:'木板 黑丝绒 桌布 1米'}),

  /* ── 戒指盘 / 展示盒 更多尺寸 ── */
  I({key:'jtrayXL',name:'戒指盘 特大', lookdown:1, cat:'product', role:'product', shape:'ringtray', w:55,d:35,h:5, color:'#8a6a45', base:'surface', tags:'戒指 盘 大 ring tray'}),
  I({key:'jtrayS', name:'戒指盘 小',   lookdown:1, cat:'product', role:'product', shape:'ringtray', w:26,d:18,h:4, color:'#8a6a45', base:'surface', tags:'戒指 盘 小 ring tray'}),
  I({key:'jtrayT', name:'斜面戒指盘',  lookdown:1, cat:'product', role:'product', shape:'ringtray', w:25,d:17,h:8, color:'#7d6245', base:'surface', args:{tilt:.38}, tags:'戒指 斜面 托盘 slanted'}),
  I({key:'jtrayB', name:'麻布戒指板',  lookdown:1, cat:'product', role:'product', shape:'ringtray', w:38,d:22,h:4, color:'#8a6a45', base:'surface', args:{velvet:'#c3ae8a'}, tags:'戒指 麻布 burlap 板'}),
  I({key:'jtrayG', name:'绿绒戒指板',  lookdown:1, cat:'product', role:'product', shape:'ringtray', w:30,d:20,h:4, color:'#6b533a', base:'surface', args:{velvet:'#7b8a3f'}, tags:'戒指 绿绒 板'}),
  I({key:'jglassL',name:'玻璃盖盒 大',  lookdown:1, cat:'product', role:'product', shape:'glassbox', w:32,d:24,h:9, color:'#6b4f33', base:'surface', tags:'玻璃盒 戒指 大 display box'}),
  I({key:'jglassS',name:'玻璃盖盒 小',  lookdown:1, cat:'product', role:'product', shape:'glassbox', w:20,d:15,h:7, color:'#6b4f33', base:'surface', tags:'玻璃盒 戒指 小 display box'}),

  /* ── 结构 ───────────────────────────── */
  I({key:'xkr300',name:'市集棚架 300×150', cat:'struct', role:'struct', shape:'kraam', w:300,d:150,h:215, color:'#e6e2d6', tags:'棚 kraam 摊位 雨棚 3米'}),
  I({key:'xkr200',name:'市集棚架 200×150', cat:'struct', role:'struct', shape:'kraam', w:200,d:150,h:215, color:'#e6e2d6', tags:'棚 kraam 摊位 雨棚 2米'}),
  I({key:'xkr100',name:'市集棚架 100×150', cat:'struct', role:'struct', shape:'kraam', w:100,d:150,h:215, color:'#e6e2d6', tags:'棚 kraam 摊位 雨棚 1米'}),
  I({key:'xcan3',name:'帐篷 300×300', cat:'struct', role:'struct', shape:'canopy', w:300,d:300,h:215, color:'#e4e0d6', tags:'帐篷 canopy gazebo'}),
  I({key:'xcan2',name:'帐篷 300×200', cat:'struct', role:'struct', shape:'canopy', w:300,d:200,h:215, color:'#e4e0d6', tags:'帐篷 canopy'}),
];

export const BY_KEY = Object.fromEntries(CATALOG.map(d => [d.key, d]));

/* ── 卡片用的 SVG 缩略图（按真实比例画侧视轮廓） ── */
export function icon(def) {
  const {w, h, shape, color} = def;
  const VB = 64, pad = 5, maxW = VB - pad * 2, maxH = 34;
  const k = Math.min(maxW / w, maxH / h);
  const W = Math.max(5, w * k), H = Math.max(3, h * k);
  const x = (VB - W) / 2, y = maxH + pad - H;
  const g = `stroke="${color}" fill="${color}22" stroke-width="1.5" stroke-linejoin="round"`;
  const l = `stroke="${color}" stroke-width="1.5" stroke-linecap="round"`;
  let b = '';
  switch (shape) {
    case 'table': case 'draped': case 'planktable':
      b = `<rect x="${x}" y="${y}" width="${W}" height="${Math.max(2.5, H * .1)}" ${g}/>` +
          (shape === 'draped'
            ? `<path d="M${x} ${y + H * .1} L${x} ${y + H} M${x + W} ${y + H * .1} L${x + W} ${y + H} M${x} ${y + H} L${x + W} ${y + H}" ${l} fill="none"/>`
            : `<path d="M${x + 2} ${y + H * .1} V${y + H} M${x + W - 2} ${y + H * .1} V${y + H}" ${l}/>`); break;
    case 'steps': {
      const t = def.args?.tiers || 3; let p = '';
      for (let i = 0; i < t; i++) p += `<rect x="${x}" y="${y + H * (t - 1 - i) / t}" width="${W}" height="${H / t}" ${g}/>`;
      b = p; break; }
    case 'shelf': case 'wirerack': {
      const t = def.args?.tiers || 3; let p = `<rect x="${x}" y="${y}" width="${W}" height="${H}" ${g} fill="none"/>`;
      for (let i = 1; i < t; i++) p += `<path d="M${x} ${y + H * i / t} H${x + W}" ${l}/>`;
      b = p; break; }
    case 'panel': case 'cardboard':
      b = `<rect x="${x}" y="${y}" width="${W}" height="${H}" ${g}/>` +
          `<path d="M${x + W / 3} ${y} V${y + H} M${x + 2 * W / 3} ${y} V${y + H} M${x} ${y + H / 3} H${x + W} M${x} ${y + 2 * H / 3} H${x + W}" ${l} opacity=".5"/>`; break;
    case 'aframe':
      b = `<path d="M${x + W / 2} ${y} L${x} ${y + H} M${x + W / 2} ${y} L${x + W} ${y + H} M${x + W * .2} ${y + H * .6} H${x + W * .8}" ${l} fill="none"/>`; break;
    case 'banner':
      b = `<rect x="${x}" y="${y}" width="${W}" height="${H}" ${g}/><path d="M${x + W * .2} ${y + H * .35} H${x + W * .8} M${x + W * .3} ${y + H * .62} H${x + W * .7}" ${l} opacity=".7"/>`; break;
    case 'tallsign':
      b = `<rect x="${x}" y="${y}" width="${W}" height="${H * .38}" ${g}/><path d="M${x + W / 2} ${y + H * .38} V${y + H}" ${l}/>`; break;
    case 'tent':
      b = `<path d="M${x + W / 2} ${y} L${x} ${y + H} H${x + W} Z" ${g}/>`; break;
    case 'crate':
      b = `<rect x="${x}" y="${y}" width="${W}" height="${H}" ${g}/><path d="M${x} ${y + H * .45} H${x + W}" ${l}/>`; break;
    case 'bowl': case 'bin':
      b = `<path d="M${x} ${y} L${x + W * .14} ${y + H} H${x + W * .86} L${x + W} ${y} Z" ${g}/>`; break;
    case 'plate':
      b = `<path d="M${x} ${y} V${y + H} H${x + W} V${y}" ${g} fill="none"/>`; break;
    case 'stack': {
      let p = ''; const n = 4;
      for (let i = 0; i < n; i++) p += `<rect x="${x + (i % 2) * 1.5}" y="${y + H * i / n}" width="${W}" height="${H / n}" ${g}/>`;
      b = p; break; }
    case 'cluster': {
      let p = ''; const n = 4, r = Math.min(W / (n * 2.3), H / 2);
      for (let i = 0; i < n; i++) p += `<circle cx="${x + (i + .5) * W / n}" cy="${y + H - r}" r="${r}" ${g}/>`;
      b = p; break; }
    case 'bust':
      b = `<path d="M${x + W / 2} ${y} a${W / 2} ${H * .22} 0 1 0 .1 0 Z" ${g}/><path d="M${x + W / 2} ${y + H * .4} V${y + H * .9} M${x + W * .15} ${y + H} H${x + W * .85}" ${l}/>`; break;
    case 'cliplamp':
      b = `<path d="M${x} ${y + H * .3} L${x + W} ${y + H * .3} L${x + W * .72} ${y} H${x + W * .28} Z" ${g}/><path d="M${x + W / 2} ${y + H * .3} V${y + H}" ${l}/>`; break;
    case 'stringlights': {
      let p = `<path d="M${x} ${y} Q${x + W / 2} ${y + H * 1.4} ${x + W} ${y}" ${l} fill="none"/>`;
      for (let i = 1; i < 4; i++) { const t = i / 4, bx = x + t * W, by = y + Math.sin(t * Math.PI) * H; p += `<circle cx="${bx}" cy="${by + 3}" r="2.2" fill="${color}"/>`; }
      b = p; break; }
    case 'plant':
      b = `<path d="M${x + W * .25} ${y + H * .55} L${x + W * .33} ${y + H} H${x + W * .67} L${x + W * .75} ${y + H * .55} Z" ${g}/>` +
          `<path d="M${x + W / 2} ${y + H * .55} V${y + H * .2} M${x + W / 2} ${y + H * .35} L${x + W * .2} ${y + H * .1} M${x + W / 2} ${y + H * .35} L${x + W * .8} ${y + H * .1}" ${l}/>`; break;
    case 'vase':
      b = `<path d="M${x + W * .3} ${y + H * .45} Q${x} ${y + H * .7} ${x + W * .25} ${y + H} H${x + W * .75} Q${x + W} ${y + H * .7} ${x + W * .7} ${y + H * .45} Z" ${g}/><circle cx="${x + W / 2}" cy="${y + H * .18}" r="${W * .22}" ${g}/>`; break;
    case 'mirror':
      b = `<rect x="${x}" y="${y}" width="${W}" height="${H * .8}" ${g}/><path d="M${x + W / 2} ${y + H * .8} V${y + H}" ${l}/>`; break;
    case 'carpet':
      b = `<rect x="${x}" y="${y + H - 4}" width="${W}" height="4" rx="1.5" ${g}/>`; break;
    case 'chair':
      b = `<path d="M${x} ${y} V${y + H * .55} H${x + W} M${x + 2} ${y + H * .55} V${y + H} M${x + W - 2} ${y + H * .55} V${y + H}" ${l} fill="none"/>`; break;
    case 'stool':
      b = `<rect x="${x}" y="${y}" width="${W}" height="3" ${g}/><path d="M${x + 2} ${y + 3} L${x + W * .3} ${y + H} M${x + W - 2} ${y + 3} L${x + W * .7} ${y + H}" ${l}/>`; break;
    case 'person':
      b = `<circle cx="${x + W / 2}" cy="${y + H * .1}" r="${Math.min(W * .4, H * .1)}" ${g}/>` +
          `<path d="M${x + W / 2} ${y + H * .2} V${y + H * .62} M${x + W * .1} ${y + H * .32} H${x + W * .9} M${x + W / 2} ${y + H * .62} L${x + W * .2} ${y + H} M${x + W / 2} ${y + H * .62} L${x + W * .8} ${y + H}" ${l} fill="none"/>`; break;
    case 'canopy': case 'kraam':
      b = `<path d="M${x} ${y + H * .25} L${x + W / 2} ${y} L${x + W} ${y + H * .25} Z" ${g}/><path d="M${x + 3} ${y + H * .25} V${y + H} M${x + W - 3} ${y + H * .25} V${y + H}" ${l}/>`; break;
    case 'garmentrack':
      b = `<path d="M${x} ${y} H${x + W} M${x + 3} ${y} V${y + H} M${x + W - 3} ${y} V${y + H}" ${l} fill="none"/>` +
          `<path d="M${x + W * .3} ${y} l-4 8 h8 z M${x + W * .6} ${y} l-4 8 h8 z" ${g}/>`; break;
    case 'cashbox': case 'cardreader':
      b = `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="2" ${g}/><path d="M${x + W * .25} ${y + H * .4} H${x + W * .75}" ${l}/>`; break;
    case 'ringtray': {
      let p = `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="1" ${g}/>`;
      for (let i = 0; i < 5; i++) p += `<circle cx="${x + (i + .5) * W / 5}" cy="${y - 1.5}" r="1.5" fill="none" stroke="${color}" stroke-width="1"/>`;
      b = p; break; }
    case 'glassbox':
      b = `<rect x="${x}" y="${y + H * .45}" width="${W}" height="${H * .55}" ${g}/>` +
          `<path d="M${x} ${y + H * .45} L${x + W * .72} ${y}" ${l}/>`; break;
    case 'leanboard': {
      let p = `<path d="M${x + W * .18} ${y} L${x + W * .82} ${y} L${x + W} ${y + H} L${x} ${y + H} Z" ${g}/>`;
      for (let i = 0; i < 3; i++) p += `<path d="M${x + 2} ${y + H * (i + 1) / 4} H${x + W - 2}" ${l} opacity=".55"/>`;
      b = p; break; }
    case 'slotboard': {
      let p = `<rect x="${x}" y="${y}" width="${W}" height="${H}" ${g}/>`;
      for (let i = 0; i < 4; i++) { const cx = x + (i + .5) * W / 4;
        p += `<path d="M${cx} ${y + 2} a4 ${H * .4} 0 1 0 .1 0" fill="none" stroke="${color}" stroke-width="1"/>`; }
      b = p; break; }
    case 'tbar': {
      let p = `<path d="M${x} ${y} H${x + W} M${x + 3} ${y} V${y + H} M${x + W - 3} ${y} V${y + H} M${x + 3} ${y + H} H${x + W - 3}" ${l} fill="none"/>`;
      for (let i = 0; i < 3; i++) { const cx = x + (i + 1) * W / 4;
        p += `<path d="M${cx} ${y} a4 ${H * .35} 0 1 0 .1 0" fill="none" stroke="${color}" stroke-width="1"/>`; }
      b = p; break; }
    case 'earbars': {
      let p = `<path d="M${x + 2} ${y} V${y + H} M${x + W - 2} ${y} V${y + H}" ${l}/>`;
      for (let t = 0; t < 3; t++) { const yy = y + H * (.18 + t * .3);
        p += `<path d="M${x + 2} ${yy} H${x + W - 2}" ${l}/>`;
        for (let i = 0; i < 3; i++) p += `<circle cx="${x + (i + 1) * W / 4}" cy="${yy + 2.6}" r="1.4" fill="none" stroke="${color}" stroke-width="1"/>`; }
      b = p; break; }
    case 'fanstand':
      b = `<path d="M${x + W / 2} ${y + H * .72} L${x} ${y + H * .18} A${W * .55} ${H * .6} 0 0 1 ${x + W} ${y + H * .18} Z" ${g}/>` +
          `<path d="M${x + W / 2} ${y + H * .72} V${y + H}" ${l}/>`; break;
    case 'dish': {
      let p = `<ellipse cx="${x + W / 2}" cy="${y + H * .8}" rx="${W / 2}" ry="${Math.max(2.5, H * .2)}" ${g}/>`;
      for (let i = 0; i < 4; i++) p += `<rect x="${x + W * (.14 + i * .2)}" y="${y + H * .3}" width="${W * .12}" height="${H * .45}" rx="1.5" ${g}/>`;
      b = p; break; }
    case 'softpile': {
      let p = '';
      for (let i = 0; i < 4; i++) p += `<circle cx="${x + (i % 3 + .5) * W / 3}" cy="${y + H - 3 - (i > 2 ? 4 : 0)}" r="3" fill="none" stroke="${color}" stroke-width="1.6"/>`;
      b = p; break; }
    case 'softbag':
      b = `<path d="M${x} ${y + H * .3} Q${x + W / 2} ${y + H * 1.15} ${x + W} ${y + H * .3} Z" ${g}/>` +
          `<path d="M${x + W * .3} ${y + H * .3} a${W * .2} ${H * .3} 0 0 1 ${W * .4} 0" fill="none" ${l}/>`; break;
    case 'ringcone':
      b = `<path d="M${x + W * .36} ${y} L${x + W * .12} ${y + H * .82} H${x + W * .88} L${x + W * .64} ${y} Z" ${g}/>` +
          `<path d="M${x + W * .2} ${y + H * .5} H${x + W * .8} M${x + W * .26} ${y + H * .66} H${x + W * .74}" ${l}/>`; break;
    case 'tagcard':
      b = `<path d="M${x} ${y + H * .25} L${x + W * .82} ${y} L${x + W} ${y + H * .7} L${x + W * .18} ${y + H} Z" ${g}/>`; break;
    case 'easelsign':
      b = `<rect x="${x}" y="${y}" width="${W}" height="${H * .68}" ${g}/>` +
          `<path d="M${x + W * .2} ${y + H * .68} L${x + W * .08} ${y + H} M${x + W * .8} ${y + H * .68} L${x + W * .92} ${y + H}" ${l}/>` +
          `<path d="M${x + W * .22} ${y + H * .24} H${x + W * .78} M${x + W * .3} ${y + H * .44} H${x + W * .7}" ${l} opacity=".6"/>`; break;
    case 'flatchains': {
      let p = '';
      for (let i = 0; i < 3; i++) p += `<path d="M${x + i * W / 3 + 2} ${y + H} q${W / 6} -${Math.max(5, H * 2)} ${W / 3 - 4} 0" fill="none" stroke="${color}" stroke-width="1.4"/>`;
      b = p; break; }
    default:
      b = `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="1.5" ${g}/>`;
  }
  return `<svg viewBox="0 0 ${VB} ${maxH + pad * 2}" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
}
