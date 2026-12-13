(function () {
  'use strict';

  const JG = window.JingyanGame;

  function boot() {
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const state = JG.createInitialState();
    JG.state = state;

    // Preload Nano Banana 16-bit pixel sprites & room background
    JG.assets.loadAll();

    const resetGame = () => {
      const fresh = JG.createInitialState();
      // Preserve mute preference across resets
      fresh.muted = state.muted;
      Object.assign(state, fresh);
      JG.hud.renderToolDock(state);
      JG.hud.sync(state);
      JG.dialogue.say(state, 'taunts', 'smug', true);
    };

    JG.hud.init(state, resetGame);
    JG.input.bind(canvas, state);

    let lastTs = performance.now();

    function frame(now) {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      JG.input.updateCooldowns(state, dt);
      JG.physics.update(state, dt);
      JG.dialogue.update(state, dt);
      JG.particles.update(state, dt);

      // Crisp pixel canvas render with proportional screen shake
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, JG.CONFIG.WIDTH, JG.CONFIG.HEIGHT);

      if (state.shakeMag > 0.2) {
        const sx = Math.round(JG.math.rand(-state.shakeMag, state.shakeMag));
        const sy = Math.round(JG.math.rand(-state.shakeMag, state.shakeMag));
        ctx.translate(sx, sy);
      }

      JG.roomRenderer.render(ctx, state);
      JG.jingyanRenderer.render(ctx, state);
      JG.particles.render(ctx, state);
      JG.propsRenderer.render(ctx, state);
      ctx.restore();

      JG.hud.sync(state);
      window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
