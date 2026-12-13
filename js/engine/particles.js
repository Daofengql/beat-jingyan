(function () {
  'use strict';

  const JG = window.JingyanGame;

  JG.particles = {
    spawnFeatherBurst(x, y, count, seasoned) {
      const state = JG.state;
      if (!state) return;
      for (let i = 0; i < count; i += 1) {
        const angle = JG.math.rand(0, Math.PI * 2);
        const speed = JG.math.rand(36, 128);
        state.particles.push({
          kind: 'feather',
          x: x + JG.math.rand(-8, 8),
          y: y + JG.math.rand(-8, 8),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - JG.math.rand(20, 58),
          life: JG.math.rand(1.2, 2.3),
          maxLife: 2.3,
          phase: JG.math.rand(0, 6.28),
          spin: JG.math.rand(-4, 4),
          angle: JG.math.rand(-0.8, 0.8),
          seasoned: Boolean(seasoned),
          scale: JG.math.rand(0.55, 0.95)
        });
      }
    },

    spawnImpactStars(x, y, count, color) {
      const state = JG.state;
      if (!state) return;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + JG.math.rand(-0.3, 0.3);
        const speed = JG.math.rand(55, 145);
        state.particles.push({
          kind: 'star',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 22,
          life: JG.math.rand(0.35, 0.68),
          maxLife: 0.68,
          color: color || JG.CONFIG.PALETTE.gold
        });
      }
    },

    spawnWaterDrops(x, y, count) {
      const state = JG.state;
      if (!state) return;
      for (let i = 0; i < count; i += 1) {
        state.particles.push({
          kind: 'water',
          x: x + JG.math.rand(-14, 14),
          y: y + JG.math.rand(-10, 10),
          vx: JG.math.rand(-85, 85),
          vy: JG.math.rand(-105, -20),
          life: JG.math.rand(0.45, 0.85),
          maxLife: 0.85
        });
      }
    },

    spawnBbqSparks(x, y, count) {
      const state = JG.state;
      if (!state) return;
      const colors = ['#ffd447', '#ff7b29', '#e63946', '#c96f1d'];
      for (let i = 0; i < count; i += 1) {
        state.particles.push({
          kind: 'spice',
          x: x + JG.math.rand(-14, 14),
          y: y + JG.math.rand(-10, 10),
          vx: JG.math.rand(-52, 52),
          vy: JG.math.rand(-70, -15),
          life: JG.math.rand(0.5, 1.0),
          maxLife: 1.0,
          color: JG.math.pick(colors)
        });
      }
    },

    spawnSweat(x, y, count) {
      const state = JG.state;
      if (!state) return;
      for (let i = 0; i < count; i += 1) {
        state.particles.push({
          kind: 'sweat',
          x: x + JG.math.rand(-24, 24),
          y: y + JG.math.rand(-16, 4),
          vx: JG.math.rand(-40, 40),
          vy: JG.math.rand(-65, -30),
          life: JG.math.rand(0.42, 0.72),
          maxLife: 0.72
        });
      }
    },

    spawnText(x, y, text, color) {
      const state = JG.state;
      if (!state) return;
      state.floatingTexts.push({
        x: x + JG.math.rand(-10, 10),
        y: y + JG.math.rand(-4, 4),
        vy: -42,
        text,
        color: color || '#ffd447',
        life: 0.95,
        maxLife: 0.95
      });
    },

    update(state, dt) {
      const clampedDt = Math.min(dt, 0.05);
      const particles = state.particles;
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life -= clampedDt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        if (p.kind === 'feather') {
          p.phase += clampedDt * 6.8;
          p.angle += p.spin * clampedDt;
          p.vx *= Math.exp(-3.1 * clampedDt);
          p.vy += 52 * clampedDt;
          p.vy = Math.min(p.vy, 30);
          p.x += (p.vx + Math.sin(p.phase) * 32) * clampedDt;
          p.y += p.vy * clampedDt;
        } else {
          p.vy += (p.kind === 'spice' ? 115 : 220) * clampedDt;
          p.x += p.vx * clampedDt;
          p.y += p.vy * clampedDt;
        }
      }

      const texts = state.floatingTexts;
      for (let i = texts.length - 1; i >= 0; i -= 1) {
        const t = texts[i];
        t.life -= clampedDt;
        if (t.life <= 0) {
          texts.splice(i, 1);
          continue;
        }
        t.y += t.vy * clampedDt;
        t.vy *= Math.exp(-2.8 * clampedDt);
      }
    },

    render(ctx, state) {
      const P = JG.CONFIG.PALETTE;
      const featherImg = JG.assets.get('feather');
      const particles = state.particles;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const rx = Math.round(p.x);
        const ry = Math.round(p.y);
        const alpha = Math.min(1, p.life / 0.25);
        ctx.globalAlpha = alpha;

        if (p.kind === 'feather') {
          if (featherImg && !p.seasoned) {
            ctx.save();
            ctx.translate(rx, ry);
            ctx.rotate(Math.sin(p.phase) * 0.65);
            const sz = Math.round(22 * p.scale);
            ctx.drawImage(featherImg, -sz / 2, -sz / 2, sz, sz);
            ctx.restore();
          } else {
            ctx.fillStyle = P.outline;
            ctx.fillRect(rx - 4, ry - 2, 9, 5);
            ctx.fillStyle = p.seasoned ? P.wingWarm : P.wingWhite;
            ctx.fillRect(rx - 3, ry - 1, 7, 3);
            ctx.fillStyle = p.seasoned ? P.wingBbq : P.wingShade;
            ctx.fillRect(rx, ry, 3, 2);
          }
        } else if (p.kind === 'star') {
          ctx.fillStyle = P.outline;
          ctx.fillRect(rx - 3, ry - 3, 7, 7);
          ctx.fillStyle = p.color;
          ctx.fillRect(rx - 1, ry - 3, 3, 7);
          ctx.fillRect(rx - 3, ry - 1, 7, 3);
        } else if (p.kind === 'water' || p.kind === 'sweat') {
          ctx.fillStyle = P.outline;
          ctx.fillRect(rx - 2, ry - 3, 4, 6);
          ctx.fillStyle = P.water;
          ctx.fillRect(rx - 1, ry - 2, 2, 4);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(rx - 1, ry - 2, 1, 1);
        } else if (p.kind === 'spice') {
          ctx.fillStyle = p.color;
          ctx.fillRect(rx, ry, 3, 3);
        }
      }

      ctx.globalAlpha = 1;

      // Crisp 16-bit floating combat text
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      for (let i = 0; i < state.floatingTexts.length; i += 1) {
        const t = state.floatingTexts[i];
        const tx = Math.round(t.x);
        const ty = Math.round(t.y);
        ctx.globalAlpha = Math.min(1, t.life / 0.25);
        ctx.fillStyle = P.outline;
        ctx.fillText(t.text, tx + 1, ty + 1);
        ctx.fillText(t.text, tx - 1, ty);
        ctx.fillText(t.text, tx + 1, ty);
        ctx.fillText(t.text, tx, ty - 1);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, tx, ty);
      }
      ctx.globalAlpha = 1;
    }
  };
})();
