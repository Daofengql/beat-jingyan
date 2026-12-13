(function () {
  'use strict';

  const JG = window.JingyanGame;

  // Map every game expression to the matching Nano Banana 16-bit Jingyan sprite
  // plus subtle X alignment so his torso stays rock-solid centered between his wings
  const POSE_MAP = {
    smug: { key: 'jingyan_smug', dx: 6 },
    super: { key: 'jingyan_super', dx: -6 },
    shocked: { key: 'jingyan_shocked', dx: 7 },
    bbqPanic: { key: 'jingyan_shocked', dx: 7 },
    hurt: { key: 'jingyan_hurt', dx: 7 },
    tickle: { key: 'jingyan_hurt', dx: 7 },
    frizz: { key: 'jingyan_frizz', dx: 5 },
    dizzy: { key: 'jingyan_ko', dx: 2 },
    ko: { key: 'jingyan_ko', dx: 2 }
  };

  function drawDizzyStars(ctx, time) {
    const px = JG.px;
    const P = JG.CONFIG.PALETTE;
    for (let i = 0; i < 3; i += 1) {
      const a = time * 5.4 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 32;
      const sy = -76 + Math.sin(a) * 7;
      px.rect(ctx, sx - 3, sy - 3, 7, 7, P.outline);
      px.rect(ctx, sx - 1, sy - 3, 3, 7, P.gold);
      px.rect(ctx, sx - 3, sy - 1, 7, 3, P.gold);
    }
  }

  function drawSlapMark(ctx, side) {
    const px = JG.px;
    const sx = side * 18;
    px.line(ctx, sx - 5, -24, sx + 4, -20, '#e63946', 2);
    px.line(ctx, sx - 5, -20, sx + 4, -16, '#e63946', 2);
    px.line(ctx, sx - 4, -28, sx + 5, -24, '#e63946', 2);
  }

  JG.jingyanRenderer = {
    render(ctx, state) {
      const j = state.jingyan;
      const px = JG.px;
      const bodyX = Math.round(j.x + j.offsetX);
      const bodyY = Math.round(j.y + j.offsetY);

      // Grounded pixel shadow on the blue rug
      const shadowScale = JG.math.clamp(1 - (JG.CONFIG.JINGYAN_Y - bodyY) * 0.009, 0.55, 1.15);
      px.ellipse(ctx, bodyX, 228, 42 * shadowScale, 9 * shadowScale, 'rgba(18, 24, 42, 0.34)');

      // Non-grabbed white wings render cleanly behind Jingyan's shoulders
      if (!j.leftWing.grabbed) JG.wingsRenderer.renderWing(ctx, state, -1);
      if (!j.rightWing.grabbed) JG.wingsRenderer.renderWing(ctx, state, 1);

      const pose = POSE_MAP[j.expression] || POSE_MAP.smug;
      const sprite = JG.assets.get(pose.key);

      ctx.save();
      ctx.translate(bodyX, bodyY);
      ctx.rotate(j.rot);
      ctx.scale(j.scaleX, j.scaleY);

      if (sprite) {
        // Bottom-center anchor so feet sit firmly on the blue rug at y = +44
        const sw = sprite.naturalWidth;
        const sh = sprite.naturalHeight;
        ctx.drawImage(sprite, Math.round(-sw / 2 + pose.dx), Math.round(48 - sh));
      }

      if (j.slapMarkTimer > 0) {
        drawSlapMark(ctx, j.slapMarkSide);
      }

      if (j.dizzyTimer > 0 || j.koTimer > 0) {
        drawDizzyStars(ctx, state.time);
      }

      ctx.restore();

      // Actively grabbed/stretched wing renders on top for maximum slapstick drama!
      if (j.leftWing.grabbed) JG.wingsRenderer.renderWing(ctx, state, -1);
      if (j.rightWing.grabbed) JG.wingsRenderer.renderWing(ctx, state, 1);
    },

    hitTestPart(state, x, y) {
      // Priority 1: Either white dragon wing ("鸡翅膀")
      if (JG.wingsRenderer.hitTestWing(state, x, y, -1)) return 'leftWing';
      if (JG.wingsRenderer.hitTestWing(state, x, y, 1)) return 'rightWing';

      const j = state.jingyan;
      const lx = x - (j.x + j.offsetX);
      const ly = y - (j.y + j.offsetY);

      // Priority 2: Curved pale-blue horns
      if (lx > -34 && lx < 34 && ly > -84 && ly < -48) {
        return 'horn';
      }
      // Priority 3: White-tipped tail on either side
      if ((lx > 28 && lx < 64 && ly > -6 && ly < 42) || (lx > -64 && lx < -28 && ly > -6 && ly < 42)) {
        return 'tail';
      }
      // Priority 4: Fluffy head & cheeks
      if (JG.math.dist(lx, ly, 0, -24) <= 38) {
        return 'head';
      }
      // Priority 5: Chubby belly & seated body
      if (JG.math.dist(lx, ly, 0, 18) <= 34) {
        return 'belly';
      }
      return null;
    }
  };
})();
