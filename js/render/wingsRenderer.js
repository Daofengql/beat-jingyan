(function () {
  'use strict';

  const JG = window.JingyanGame;

  function computeWingGeometry(state, side) {
    const j = state.jingyan;
    const wing = side < 0 ? j.leftWing : j.rightWing;
    const bodyX = j.x + j.offsetX;
    const bodyY = j.y + j.offsetY;

    // Shoulder sockets tucked right behind Jingyan's back on 384x272 canvas
    const rootX = bodyX + side * 20 * j.scaleX;
    const rootY = bodyY + 8 * j.scaleY;

    const isBald = wing.baldTimer > 0;
    const spanX = isBald ? 56 : 70;
    const spanY = isBald ? -16 : -32;
    const flapLift = Math.sin(wing.flapAngle) * 18;

    const restTipX = rootX + side * spanX;
    const restTipY = rootY + spanY - flapLift;

    const tipX = restTipX + wing.pullX;
    const tipY = restTipY + wing.pullY;

    return { rootX, rootY, restTipX, restTipY, tipX, tipY, wing, isBald };
  }

  function getWingSprite(wing) {
    if (wing.baldTimer > 0) return JG.assets.get('wing_bald');
    if (wing.seasonedTimer > 0) return JG.assets.get('wing_bbq');
    return JG.assets.get('wing_white');
  }

  function drawTensionSparks(ctx, rootX, rootY, stretchRatio, time) {
    if (stretchRatio < 0.3) return;
    const px = JG.px;
    const count = stretchRatio > 0.72 ? 5 : 3;
    const color = stretchRatio > 0.75 ? '#ff5d73' : '#ffd447';
    for (let i = 0; i < count; i += 1) {
      const a = time * 11 + i * 1.4;
      const r = 9 + stretchRatio * 7;
      const rx = rootX + Math.cos(a) * r;
      const ry = rootY + Math.sin(a) * r;
      px.line(ctx, rx, ry, rx + Math.cos(a) * 6, ry + Math.sin(a) * 6, color, 2);
    }
  }

  function drawHoverCallout(ctx, state, tx, ty, time) {
    const px = JG.px;
    const P = JG.CONFIG.PALETTE;
    const bx = Math.round(tx);
    const by = Math.round(ty - 14 + Math.sin(time * 9) * 2);
    px.rect(ctx, bx - 18, by - 7, 36, 14, P.outline);
    px.rect(ctx, bx - 17, by - 6, 34, 12, '#ffd447');
    ctx.fillStyle = P.outline;
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.activeTool === 'bbq' ? '刷酱!' : '扯翅!', bx, by + 3);
  }

  function drawStretchedSpriteWing(ctx, img, geom, side, time) {
    const { rootX, rootY, tipX, tipY, wing, isBald } = geom;
    const w = img.naturalWidth;
    const h = img.naturalHeight;

    // Subtle frantic tremble as the player yanks the wing hard!
    const tremble = wing.grabbed && wing.stretchRatio > 0.25
      ? Math.sin(time * 58) * (wing.stretchRatio * 2.2)
      : 0;
    const tx = tipX + tremble;
    const ty = tipY + tremble * 0.6;

    // Smooth quadratic Bezier spine from shoulder root to dragged wing tip
    const midX = JG.math.lerp(rootX, tx, 0.48);
    const midY = JG.math.lerp(rootY, ty, 0.52) + 8 * (1 - Math.min(1, wing.stretchRatio * 0.6));

    const curveAt = (t) => {
      const inv = 1 - t;
      return {
        x: inv * inv * rootX + 2 * inv * t * midX + t * t * tx,
        y: inv * inv * rootY + 2 * inv * t * midY + t * t * ty
      };
    };

    const currLen = Math.max(24, JG.math.dist(rootX, rootY, tx, ty));
    const baseLen = isBald ? 58 : 76;
    const stretchScale = JG.math.clamp(currLen / baseLen, 0.8, 2.35);
    const squashY = JG.math.clamp(1 / Math.sqrt(stretchScale), 0.65, 1.12);

    const strips = 16;
    const stripSrcW = w / strips;
    const rootSpineY = isBald ? 34 : 44;
    const tipSpineY = isBald ? 18 : 12;

    // Rest diagonal angle of the source wing sprite (facing right)
    const restAngleRight = Math.atan2(tipSpineY - rootSpineY, w - 8);

    for (let i = 0; i < strips; i += 1) {
      const u0 = i / strips;
      const u1 = (i + 1) / strips;
      const uMid = (u0 + u1) * 0.5;

      const p0 = curveAt(u0);
      const p1 = curveAt(u1);
      const pm = curveAt(uMid);

      const segLen = Math.max(1.5, JG.math.dist(p0.x, p0.y, p1.x, p1.y));
      const segAngle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      const spineY = JG.math.lerp(rootSpineY, tipSpineY, uMid);

      ctx.save();
      ctx.translate(pm.x, pm.y);

      if (side > 0) {
        ctx.rotate(segAngle - restAngleRight);
      } else {
        // Mirror horizontally for the left wing so feathers face cleanly outward!
        ctx.rotate(segAngle - (Math.PI - restAngleRight));
        ctx.scale(-1, 1);
      }

      const drawW = segLen * 1.38 + 2;
      const drawH = h * squashY;
      ctx.drawImage(
        img,
        u0 * w,
        0,
        stripSrcW + 0.5,
        h,
        -drawW * 0.5,
        -spineY * squashY,
        drawW,
        drawH
      );
      ctx.restore();
    }
  }

  function drawRestSpriteWing(ctx, img, geom, side) {
    const { rootX, rootY, wing, isBald } = geom;
    const rootLocalX = 6;
    const rootLocalY = isBald ? 34 : 44;

    ctx.save();
    ctx.translate(Math.round(rootX), Math.round(rootY));
    ctx.scale(side, 1);
    ctx.rotate(-wing.flapAngle);

    // Subtle golden outline glow when hovered
    if (wing.hovered && !wing.grabbed) {
      ctx.shadowColor = '#ffd447';
      ctx.shadowBlur = 6;
    }

    ctx.drawImage(img, -rootLocalX, -rootLocalY);
    ctx.restore();
  }

  JG.wingsRenderer = {
    getGeometry: computeWingGeometry,

    // Place clenched glove right on the outer wing feathers (~86% along the Bezier curve)
    getGrabPoint(state, side) {
      const g = computeWingGeometry(state, side);
      const midX = JG.math.lerp(g.rootX, g.tipX, 0.48);
      const midY = JG.math.lerp(g.rootY, g.tipY, 0.52) + 8 * (1 - Math.min(1, g.wing.stretchRatio * 0.6));
      const t = 0.86;
      const inv = 1 - t;
      return {
        x: inv * inv * g.rootX + 2 * inv * t * midX + t * t * g.tipX,
        y: inv * inv * g.rootY + 2 * inv * t * midY + t * t * g.tipY
      };
    },

    hitTestWing(state, x, y, side) {
      const g = computeWingGeometry(state, side);
      const midX = (g.rootX + g.tipX) * 0.54;
      const midY = (g.rootY + g.tipY) * 0.5;
      const dMid = JG.math.dist(x, y, midX, midY);
      const dTip = JG.math.dist(x, y, g.tipX, g.tipY);
      return dMid <= 34 || dTip <= 28;
    },

    renderWing(ctx, state, side) {
      const geom = computeWingGeometry(state, side);
      const img = getWingSprite(geom.wing);
      if (!img) return;

      const isDeformed = geom.wing.grabbed || geom.wing.stretchRatio > 0.04;
      if (isDeformed) {
        drawStretchedSpriteWing(ctx, img, geom, side, state.time);
      } else {
        drawRestSpriteWing(ctx, img, geom, side);
      }

      // Sizzling aroma pixel wisps when BBQ seasoned!
      if (geom.wing.seasonedTimer > 0) {
        const mx = (geom.rootX + geom.tipX) * 0.55;
        const my = (geom.rootY + geom.tipY) * 0.5 - 12;
        const st = Math.floor(state.time * 9) % 6;
        JG.px.rect(ctx, mx, my - st, 2, 4, '#fff6df');
        JG.px.rect(ctx, mx + side * 10, my - ((st + 3) % 6), 2, 4, '#ffd86b');
      }

      if (geom.wing.hovered && !geom.wing.grabbed) {
        drawHoverCallout(ctx, state, geom.tipX, geom.tipY, state.time);
      }

      if (geom.wing.grabbed) {
        drawTensionSparks(ctx, geom.rootX, geom.rootY, geom.wing.stretchRatio, state.time);
      }
    }
  };
})();
