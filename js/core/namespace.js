(function () {
  'use strict';

  const JG = (window.JingyanGame = window.JingyanGame || {});

  JG.math = {
    clamp(val, min, max) {
      return val < min ? min : val > max ? max : val;
    },
    lerp(a, b, t) {
      return a + (b - a) * t;
    },
    rand(min, max) {
      return min + Math.random() * (max - min);
    },
    randInt(min, max) {
      return Math.floor(min + Math.random() * (max - min + 1));
    },
    pick(arr, exclude) {
      if (!arr || arr.length === 0) return '';
      if (arr.length === 1) return arr[0];
      let chosen = arr[Math.floor(Math.random() * arr.length)];
      let tries = 0;
      while (chosen === exclude && tries < 6) {
        chosen = arr[Math.floor(Math.random() * arr.length)];
        tries += 1;
      }
      return chosen;
    },
    dist(x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      return Math.sqrt(dx * dx + dy * dy);
    }
  };
})();
