(function () {
  'use strict';

  const JG = window.JingyanGame;

  JG.roomRenderer = {
    render(ctx, state) {
      const W = JG.CONFIG.WIDTH;
      const H = JG.CONFIG.HEIGHT;
      const bg = JG.assets.get('room_bg');

      if (bg) {
        ctx.drawImage(bg, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#2b3957';
        ctx.fillRect(0, 0, W, H);
      }

      // Dramatic arcade overlay during FEVER TIME ("狂薅时间!")
      if (state.feverActive) {
        this.renderFeverOverlay(ctx, state, W, H);
      }
    },

    renderFeverOverlay(ctx, state, W, H) {
      const px = JG.px;
      const shift = Math.floor(state.time * 58) % 36;

      ctx.save();
      ctx.globalAlpha = 0.28;
      const colors = ['#ff5d73', '#ffd447', '#53e3a6', '#6cc9ff'];
      for (let i = -H; i < W + H; i += 24) {
        const idx = Math.abs(Math.floor(i / 24)) % colors.length;
        ctx.fillStyle = colors[idx];
        for (let y = 0; y < H; y += 4) {
          ctx.fillRect(Math.round(i + y - shift), y, 10, 4);
        }
      }
      ctx.restore();

      // Flashing retro arcade stars
      for (let i = 0; i < 14; i += 1) {
        const sx = (i * 67 + Math.floor(state.time * 88)) % W;
        const sy = 50 + ((i * 37) % 140);
        px.rect(ctx, sx, sy, 3, 3, i % 2 === 0 ? '#ffd447' : '#ff5d73');
      }
    }
  };
})();
