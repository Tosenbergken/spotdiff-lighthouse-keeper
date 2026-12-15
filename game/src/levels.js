// Level definitions. Each level names a scene and an explicit list of real
// differences: every entry must correspond to a hook in scenes.js with the
// same id, and its (x, y) anchor is the normalised centre of the changed
// element in the 480x540 panel, r the normalised hit radius.
//
// RULES enforced here:
//  - every diff carries its own explicit value (color hex / dx dy / angle /
//    factor), so each difference is ONE local element changing while the rest
//    of the two panels stay pixel-identical (same shared palette);
//  - no whole-scene palette swap: colour diffs pick a per-object alternate;
//  - difficulty ramps: level 1 = 8 large obvious changes; later levels add
//    more diffs on smaller elements with subtler colour shifts and nudges.

export const LEVELS = [
  {
    id: 'lighthouse-1',
    scene: 'lighthouse',
    name: '第 1 关 · 灯塔守望',
    time: 150,
    hint: '找找颜色和大物件',
    diffs: [
      { id: 'stripe', kind: 'color', value: '#e8b74a', x: 130 / 480, y: 320 / 540, r: 0.07, label: '灯塔条纹变金色了' },
      { id: 'moon', kind: 'color', value: '#d890b8', x: 395 / 480, y: 85 / 540, r: 0.06, label: '月亮色温不同' },
      { id: 'lamp', kind: 'color', value: '#7ad0c4', x: 130 / 480, y: 131 / 540, r: 0.045, label: '塔灯光色不同' },
      { id: 'boat', kind: 'move', dx: -42, dy: 6, x: 352 / 480, y: 452 / 540, r: 0.075, label: '渔船移动了' },
      { id: 'win2', kind: 'hide', x: 329 / 480, y: 368 / 540, r: 0.04, label: '一扇窗不亮了' },
      { id: 'gull', kind: 'hide', x: 305 / 480, y: 150 / 540, r: 0.04, label: '海鸥飞走了' },
      { id: 'buoy', kind: 'color', value: '#e08a3a', x: 210 / 480, y: 500 / 540, r: 0.04, label: '浮标换色了' },
      { id: 'flag', kind: 'rotate', angle: 0.85, x: 168 / 480, y: 140 / 540, r: 0.045, label: '旗子转向了' },
    ],
  },
  {
    id: 'observatory-1',
    scene: 'observatory',
    name: '第 2 关 · 星空观测站',
    time: 140,
    hint: '圆顶、镜头与天线都值得细看',
    diffs: [
      { id: 'dome', kind: 'color', value: '#e8b74a', x: 220 / 480, y: 280 / 540, r: 0.08, label: '圆顶颜色不同' },
      { id: 'scope', kind: 'rotate', angle: 0.28, x: 210 / 480, y: 255 / 540, r: 0.06, label: '望远镜角度变了' },
      { id: 'dish', kind: 'scale', factor: 0.62, x: 52 / 480, y: 440 / 540, r: 0.05, label: '天线缩小了' },
      { id: 'mast', kind: 'hide', x: 420 / 480, y: 390 / 540, r: 0.05, label: '天线杆不见了' },
      { id: 'meteor', kind: 'hide', x: 325 / 480, y: 72 / 540, r: 0.05, label: '流星消失了' },
      { id: 'win1', kind: 'hide', x: 194 / 480, y: 383 / 540, r: 0.035, label: '一扇窗熄灯了' },
      { id: 'win2', kind: 'color', value: '#7ad0c4', x: 254 / 480, y: 383 / 540, r: 0.035, label: '窗光颜色不同' },
      { id: 'sat', kind: 'move', dx: -26, dy: 14, x: 330 / 480, y: 96 / 540, r: 0.05, label: '卫星漂移了' },
      { id: 'tripod', kind: 'move', dx: 22, dy: -6, x: 400 / 480, y: 490 / 540, r: 0.05, label: '三脚架挪了位置' },
      { id: 'slit', kind: 'rotate', angle: 0.5, x: 158 / 480, y: 310 / 540, r: 0.055, label: '圆顶缝转了向' },
      { id: 'tripodScope', kind: 'color', value: '#e06070', x: 400 / 480, y: 467 / 540, r: 0.03, label: '镜筒颜色不同' },
    ],
  },
  {
    id: 'harbor-1',
    scene: 'harbor',
    name: '第 3 关 · 渔港码头',
    time: 130,
    hint: '码头上的物件有小动作',
    diffs: [
      { id: 'lantern1', kind: 'color', value: '#7ad0c4', x: 30 / 480, y: 352 / 540, r: 0.035, label: '左灯换色了' },
      { id: 'lantern2', kind: 'color', value: '#d890b8', x: 190 / 480, y: 352 / 540, r: 0.035, label: '右灯换色了' },
      { id: 'crate', kind: 'hide', x: 157 / 480, y: 392 / 540, r: 0.04, label: '少了一个木箱' },
      { id: 'fish', kind: 'hide', x: 66 / 480, y: 352 / 540, r: 0.035, label: '鱼不见了' },
      { id: 'barrel', kind: 'scale', factor: 0.72, x: 230 / 480, y: 385 / 540, r: 0.04, label: '木桶变小了' },
      { id: 'rope', kind: 'move', dx: 26, dy: 6, x: 150 / 480, y: 470 / 540, r: 0.05, label: '缆绳挪动了' },
      { id: 'gull', kind: 'hide', x: 192 / 480, y: 345 / 540, r: 0.04, label: '歇脚的海鸥走了' },
      { id: 'boat', kind: 'move', dx: -30, dy: 8, x: 370 / 480, y: 455 / 540, r: 0.075, label: '渔船移位了' },
      { id: 'rowboat', kind: 'rotate', angle: 0.35, x: 96 / 480, y: 515 / 540, r: 0.06, label: '小艇转了向' },
      { id: 'cloud', kind: 'move', dx: -30, dy: 12, x: 325 / 480, y: 115 / 540, r: 0.06, label: '云飘移了' },
      { id: 'moon', kind: 'scale', factor: 0.76, x: 96 / 480, y: 84 / 540, r: 0.05, label: '月亮变小了' },
      { id: 'buoy', kind: 'color', value: '#e8b74a', x: 300 / 480, y: 505 / 540, r: 0.035, label: '浮标变色了' },
      { id: 'lhlight', kind: 'hide', x: 452 / 480, y: 300 / 540, r: 0.035, label: '远处塔灯熄了' },
    ],
  },
  {
    id: 'stormcliff-1',
    scene: 'stormcliff',
    name: '第 4 关 · 风暴之崖',
    time: 120,
    hint: '风暴里藏着更细微的变化',
    diffs: [
      { id: 'bolt', kind: 'hide', x: 322 / 480, y: 100 / 540, r: 0.05, label: '闪电消失了' },
      { id: 'beam', kind: 'rotate', angle: 0.5, x: 150 / 480, y: 255 / 540, r: 0.055, label: '光束转向了' },
      { id: 'win', kind: 'color', value: '#7ad0c4', x: 420 / 480, y: 270 / 540, r: 0.035, label: '小屋窗色不同' },
      { id: 'hutwall', kind: 'color', value: '#2e3a58', x: 420 / 480, y: 290 / 540, r: 0.045, label: '小屋墙面色异' },
      { id: 'smoke', kind: 'hide', x: 440 / 480, y: 208 / 540, r: 0.04, label: '炊烟散了' },
      { id: 'ring', kind: 'color', value: '#e8b74a', x: 472 / 480, y: 288 / 540, r: 0.035, label: '救生圈变色' },
      { id: 'sign', kind: 'rotate', angle: -0.22, x: 70 / 480, y: 305 / 540, r: 0.045, label: '路牌歪了' },
      { id: 'wave1', kind: 'hide', x: 230 / 480, y: 445 / 540, r: 0.05, label: '一道浪头没了' },
      { id: 'wave2', kind: 'move', dx: 18, dy: -5, x: 340 / 480, y: 492 / 540, r: 0.05, label: '浪涌移位了' },
      { id: 'buoy', kind: 'color', value: '#d890b8', x: 180 / 480, y: 510 / 540, r: 0.03, label: '小浮标变色' },
      { id: 'tree', kind: 'rotate', angle: -0.18, x: 430 / 480, y: 280 / 540, r: 0.05, label: '松树倾角不同' },
      { id: 'gull', kind: 'move', dx: 8, dy: -16, x: 120 / 480, y: 250 / 540, r: 0.04, label: '海鸥挪了窝' },
    ],
  },
  {
    id: 'aurora-1',
    scene: 'aurora',
    name: '第 5 关 · 极光之夜',
    time: 110,
    hint: '最后一夜，眼力见真章',
    diffs: [
      { id: 'aurora1', kind: 'move', dx: 10, dy: -14, x: 90 / 480, y: 150 / 540, r: 0.07, label: '外侧极光移位' },
      { id: 'aurora1c', kind: 'color', value: '#3ac6b0', x: 200 / 480, y: 170 / 540, r: 0.07, label: '极光带色相微调' },
      { id: 'aurora2', kind: 'move', dx: 0, dy: 10, x: 240 / 480, y: 225 / 540, r: 0.07, label: '第二条极光飘移' },
      { id: 'aurora3c', kind: 'color', value: '#4a90d8', x: 150 / 480, y: 268 / 540, r: 0.07, label: '内层极光变色' },
      { id: 'constellation', kind: 'hide', x: 402 / 480, y: 125 / 540, r: 0.055, label: '星座连线消失' },
      { id: 'halo', kind: 'scale', factor: 0.8, x: 340 / 480, y: 76 / 540, r: 0.05, label: '月晕缩小了' },
      { id: 'win1', kind: 'color', value: '#7ad0c4', x: 93 / 480, y: 470 / 540, r: 0.035, label: '木屋窗色不同' },
      { id: 'win2', kind: 'hide', x: 160 / 480, y: 479 / 540, r: 0.03, label: '小窗熄灯了' },
      { id: 'smoke', kind: 'hide', x: 98 / 480, y: 418 / 540, r: 0.035, label: '烟囱不冒烟了' },
      { id: 'pine', kind: 'scale', factor: 0.78, x: 300 / 480, y: 485 / 540, r: 0.05, label: '松树矮了一截' },
      { id: 'icicle', kind: 'hide', x: 89 / 480, y: 477 / 540, r: 0.03, label: '冰凌不见了' },
      { id: 'sled', kind: 'move', dx: 16, dy: 0, x: 420 / 480, y: 518 / 540, r: 0.05, label: '雪橇挪动了' },
      { id: 'fox', kind: 'hide', x: 255 / 480, y: 512 / 540, r: 0.04, label: '狐狸溜走了' },
      { id: 'reflection', kind: 'hide', x: 210 / 480, y: 528 / 540, r: 0.055, label: '湖面反光没了' },
    ],
  },
];
