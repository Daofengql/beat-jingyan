(function () {
  'use strict';

  const JG = window.JingyanGame;

  const MANIFEST = {
    room_bg: 'assets/sprites/room_bg.png',
    jingyan_smug: 'assets/sprites/jingyan_smug.png',
    jingyan_super: 'assets/sprites/jingyan_super.png',
    jingyan_shocked: 'assets/sprites/jingyan_shocked.png',
    jingyan_hurt: 'assets/sprites/jingyan_hurt.png',
    jingyan_frizz: 'assets/sprites/jingyan_frizz.png',
    jingyan_ko: 'assets/sprites/jingyan_ko.png',
    wing_white: 'assets/sprites/wing_white.png',
    wing_bbq: 'assets/sprites/wing_bbq.png',
    wing_bald: 'assets/sprites/wing_bald.png',
    feather: 'assets/sprites/feather.png',
    hammer: 'assets/sprites/hammer.png',
    fan: 'assets/sprites/fan.png',
    spray: 'assets/sprites/spray.png',
    bbq_brush: 'assets/sprites/bbq_brush.png',
    hand_open: 'assets/sprites/hand_open.png',
    hand_grab: 'assets/sprites/hand_grab.png'
  };

  const images = {};
  let readyCount = 0;
  const totalCount = Object.keys(MANIFEST).length;

  JG.assets = {
    loadAll(onComplete) {
      const keys = Object.keys(MANIFEST);
      let done = false;
      const checkDone = () => {
        if (!done && readyCount >= totalCount) {
          done = true;
          if (typeof onComplete === 'function') onComplete();
        }
      };

      keys.forEach((key) => {
        const img = new Image();
        img.onload = () => {
          readyCount += 1;
          checkDone();
        };
        img.onerror = () => {
          readyCount += 1;
          checkDone();
        };
        img.src = MANIFEST[key];
        images[key] = img;
      });
    },

    get(key) {
      const img = images[key];
      return img && img.complete && img.naturalWidth > 0 ? img : null;
    },

    isReady() {
      return readyCount >= totalCount;
    }
  };
})();
