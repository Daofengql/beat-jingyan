(function () {
  'use strict';

  const JG = window.JingyanGame;

  function drawHammerFx(ctx, fx) {
    const img = JG.assets.get('hammer');
    if (!img) return;
    const progress = 1 - fx.timer / fx.duration;
    const angle = JG.math.lerp(-1.1, 0.25, Math.min(1, progress * 1.6));

    ctx.save();
    ctx.translate(Math.round(fx.x + 22), Math.round(fx.y + 12));
    ctx.rotate(angle);
    ctx.drawImage(img, -46, -46, 56, 56);
    ctx.restore();
  }

  function drawFanFx(ctx, fx) {
    const img = JG.assets.get('fan');
    if (!img) return;
    const progress = 1 - fx.timer / fx.duration;
    const swing = JG.math.lerp(-0.95, 0.3, Math.min(1, progress * 1.7));

    ctx.save();
    ctx.translate(Math.round(fx.x + 24), Math.round(fx.y + 16));
    ctx.rotate(swing);
    ctx.drawImage(img, -44, -46, 54, 54);
    ctx.restore();
  }

  function drawSprayFx(ctx, fx) {
    const img = JG.assets.get('spray');
    if (!img) return;
    const rx = Math.round(fx.x + 24);
    const ry = Math.round(fx.y - 16);
    ctx.drawImage(img, rx, ry, 44, 44);

    // Pixel water mist spray cone
    for (let i = 0; i < 8; i += 1) {
      const mx = rx - 6 - i * 5;
      const my = ry + 6 + ((i % 3) - 1) * 5;
      JG.px.rect(ctx, mx, my, 3, 3, '#b8f3ff');
    }
  }

  function drawFeatherFx(ctx, fx, time) {
    const img = JG.assets.get('feather');
    if (!img) return;
    const wiggle = Math.sin(time * 48) * 7;
    ctx.save();
    ctx.translate(Math.round(fx.x + wiggle), Math.round(fx.y));
    ctx.rotate(Math.sin(time * 40) * 0.35);
    ctx.drawImage(img, -16, -16, 32, 32);
    ctx.restore();
  }

  function drawBbqFx(ctx, fx, time) {
    const img = JG.assets.get('bbq_brush');
    if (!img) return;
    const sweep = Math.sin(time * 36) * 8;
    ctx.save();
    ctx.translate(Math.round(fx.x + sweep), Math.round(fx.y));
    ctx.rotate(Math.sin(time * 32) * 0.25);
    ctx.drawImage(img, -24, -26, 48, 48);
    ctx.restore();
  }

  function drawGrabHand(ctx, x, y, grabbing) {
    const img = JG.assets.get(grabbing ? 'hand_grab' : 'hand_open');
    if (!img) return;
    const sz = 30;
    ctx.drawImage(img, Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
  }

  JG.propsRenderer = {
    render(ctx, state) {
      const fx = state.propFx;
      if (fx.timer > 0 && fx.type) {
        if (fx.type === 'hammer') drawHammerFx(ctx, fx);
        else if (fx.type === 'fan') drawFanFx(ctx, fx);
        else if (fx.type === 'spray') drawSprayFx(ctx, fx);
        else if (fx.type === 'feather') drawFeatherFx(ctx, fx, state.time);
        else if (fx.type === 'bbq') drawBbqFx(ctx, fx, state.time);
      }

      // Draw pixel cartoon glove hand hovering or clenching onto the wing!
      const p = state.pointer;
      if (state.activeTool === 'hand' && p.inside) {
        if (p.grabTarget === 'leftWing' || p.grabTarget === 'rightWing') {
          const side = p.grabTarget === 'leftWing' ? -1 : 1;
          const pt = JG.wingsRenderer.getGrabPoint(state, side);
          drawGrabHand(ctx, pt.x, pt.y, true);
        } else if (p.hoverPart === 'leftWing' || p.hoverPart === 'rightWing') {
          drawGrabHand(ctx, p.x, p.y, false);
        }
      }

      // Impact screen flash overlay
      if (state.flashAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = state.flashAlpha;
        ctx.fillStyle = state.flashColor || '#ffffff';
        ctx.fillRect(0, 0, JG.CONFIG.WIDTH, JG.CONFIG.HEIGHT);
        ctx.restore();
      }
    }
  };
})();
