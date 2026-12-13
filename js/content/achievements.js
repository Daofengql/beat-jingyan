(function () {
  'use strict';

  const JG = window.JingyanGame;

  JG.ACHIEVEMENTS = [
    {
      id: 'first_yank',
      icon: '🪽',
      name: '初次薅鸡翅',
      desc: '成功扯住晶焰的白色龙翼并弹飞羽毛',
      check: (s) => s.stats.wingSnaps >= 1
    },
    {
      id: 'feather_storm',
      icon: '❄️',
      name: '人工羽绒服厂',
      desc: '累计从晶焰翅膀上薅下 30 根白色羽毛',
      check: (s) => s.feathersPlucked >= 30
    },
    {
      id: 'bald_wing',
      icon: '🍗',
      name: '秃翅危机',
      desc: '连续狂薅同一边翅膀直到触发半秃鸡翅状态',
      check: (s) => s.stats.baldTriggered >= 1
    },
    {
      id: 'orleans_chef',
      icon: '🌶️',
      name: '奥尔良烤翅大厨',
      desc: '给晶焰高贵的白色龙翼刷上孜然烧烤酱',
      check: (s) => s.stats.bbqBrushes >= 1
    },
    {
      id: 'just_punish',
      icon: '⚡',
      name: '现世报专家',
      desc: '在晶焰【欠打暴击时刻】精准打断他的狠话',
      check: (s) => s.stats.superCounters >= 1
    },
    {
      id: 'cat_confirmed',
      icon: '💦',
      name: '猫科动物实锤',
      desc: '用喷壶把嘴硬的猫猫龙滋到全身炸毛',
      check: (s) => s.stats.sprays >= 1
    },
    {
      id: 'spin_gyro',
      icon: '🌀',
      name: '晶焰鸡毛掸子',
      desc: '揪着鸡翅膀疯狂左右摇晃把晶焰甩晕',
      check: (s) => s.stats.dizzyShakes >= 1
    },
    {
      id: 'total_honest',
      icon: '🏳️',
      name: '彻底老实',
      desc: '清空晶焰的嚣张值，逼他举白旗喊喵',
      check: (s) => s.stats.kos >= 1
    }
  ];

  JG.checkAchievements = function checkAchievements(state, onUnlock) {
    const newlyUnlocked = [];
    for (let i = 0; i < JG.ACHIEVEMENTS.length; i += 1) {
      const ach = JG.ACHIEVEMENTS[i];
      if (!state.unlockedAchievements[ach.id] && ach.check(state)) {
        state.unlockedAchievements[ach.id] = true;
        newlyUnlocked.push(ach);
        if (typeof onUnlock === 'function') {
          onUnlock(ach);
        }
      }
    }
    return newlyUnlocked;
  };
})();
