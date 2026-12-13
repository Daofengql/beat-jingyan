(function () {
  'use strict';

  const JG = window.JingyanGame;

  JG.CONFIG = {
    WIDTH: 384,
    HEIGHT: 272,

    // Jingyan's default seated anchor on the cozy blue rug
    JINGYAN_X: 192,
    JINGYAN_Y: 184,

    // Wing stretch gameplay thresholds (in 384x272 logical pixels)
    WING_SNAP_DIST: 68,
    WING_STRETCH_MAX: 88,
    WING_BALD_PLUCKS: 3,
    WING_BALD_DURATION: 8.5,
    BBQ_DURATION: 9.0,
    FRIZZ_DURATION: 5.5,
    DIZZY_DURATION: 4.0,
    KO_DURATION: 3.6,
    FEVER_DURATION: 8.0,

    // Authentic palette sampled from the 3 Jingyan reference artworks
    PALETTE: {
      outline: '#181e32',
      fur: '#79bceb',
      furLight: '#b8dff9',
      furShadow: '#4f8ec4',
      belly: '#99ccf3',
      horn: '#cde8fc',
      hornShadow: '#95c4ea',
      brow: '#e3f3ff',
      browShadow: '#b7dcf8',
      earInner: '#d8c2e6',
      earInnerDark: '#b89ccd',
      eyeBlue: '#1f74de',
      eyeDeep: '#104596',
      eyeWhite: '#ffffff',
      mouthPink: '#f09aa8',
      mouthDark: '#9e4157',
      blush: '#ff8da3',
      wingWhite: '#ffffff',
      wingShade: '#d5e5f5',
      wingWarm: '#ffb347',
      wingBbq: '#d95b26',
      wingBbqGlow: '#ffd86b',
      wingBone: '#ffd5c2',
      bandAid: '#f7d59c',
      bandAidDark: '#cf9e58',
      gold: '#ffd447',
      coral: '#ff5d73',
      water: '#6be3ff'
    },

    // Comedy Arsenal Tools (with Nano Banana 16-bit pixel icons)
    TOOLS: [
      {
        id: 'hand',
        hotkey: '1',
        sprite: 'assets/sprites/hand_grab.png',
        icon: '🖐️',
        name: '扯翅神手',
        desc: '拖拽扯鸡翅膀',
        hint: '按住并拖拽白色鸡翅膀狂扯薅毛，或快速摇晃把他甩晕！'
      },
      {
        id: 'hammer',
        hotkey: '2',
        sprite: 'assets/sprites/hammer.png',
        icon: '🔨',
        name: '充气大锤',
        desc: '100t 搞笑压扁',
        hint: '对着晶焰的嚣张大脸猛敲，直接拍成像素蓝猫饼！'
      },
      {
        id: 'spray',
        hotkey: '3',
        sprite: 'assets/sprites/spray.png',
        icon: '🔫',
        name: '滋水喷壶',
        desc: '猫科克星炸毛',
        hint: '对着猫猫龙滋水！立刻触发全身炸毛与嘶哈反应！'
      },
      {
        id: 'feather',
        hotkey: '4',
        sprite: 'assets/sprites/feather.png',
        icon: '🪶',
        name: '挠痒白毛',
        desc: '用他毛挠他',
        hint: '拿他刚掉的白色翅毛疯狂挠痒，让他笑到求饶！'
      },
      {
        id: 'fan',
        hotkey: '5',
        sprite: 'assets/sprites/fan.png',
        icon: '🪭',
        name: '吐槽纸扇',
        desc: '精准打断狠话',
        hint: '趁他【欠打暴击时刻】用折扇猛拍，触发 3 倍精准反击！'
      },
      {
        id: 'bbq',
        hotkey: '6',
        sprite: 'assets/sprites/bbq_brush.png',
        icon: '🍗',
        name: '奥尔良刷',
        desc: '鸡翅刷孜然酱',
        hint: '刷在他的白色鸡翅膀上！给高贵龙翼撒满蜜汁孜然！'
      }
    ]
  };
})();
