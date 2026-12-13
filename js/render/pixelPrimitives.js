(function () {
  'use strict';

  const JG = window.JingyanGame;

  // Integer-snapped pixel primitives so the low-res canvas never blurs or anti-aliases
  JG.px = {
    rect(ctx, x, y, w, h, color) {
      if (color) ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    },

    dot(ctx, x, y, size, color) {
      if (color) ctx.fillStyle = color;
      const s = Math.max(1, Math.round(size || 1));
      const half = Math.floor(s / 2);
      ctx.fillRect(Math.round(x) - half, Math.round(y) - half, s, s);
    },

    ellipse(ctx, cx, cy, rx, ry, fillColor, outlineColor) {
      const icx = Math.round(cx);
      const icy = Math.round(cy);
      const irx = Math.max(1, Math.round(rx));
      const iry = Math.max(1, Math.round(ry));

      if (outlineColor) {
        ctx.fillStyle = outlineColor;
        const orx = irx + 1;
        const ory = iry + 1;
        for (let dy = -ory; dy <= ory; dy += 1) {
          const ratio = dy / ory;
          const span = Math.round(orx * Math.sqrt(Math.max(0, 1 - ratio * ratio)));
          ctx.fillRect(icx - span, icy + dy, span * 2 + 1, 1);
        }
      }

      if (fillColor) {
        ctx.fillStyle = fillColor;
        for (let dy = -iry; dy <= iry; dy += 1) {
          const ratio = dy / iry;
          const span = Math.round(irx * Math.sqrt(Math.max(0, 1 - ratio * ratio)));
          ctx.fillRect(icx - span, icy + dy, span * 2 + 1, 1);
        }
      }
    },

    line(ctx, x0, y0, x1, y1, color, thickness) {
      ctx.fillStyle = color;
      let ix0 = Math.round(x0);
      let iy0 = Math.round(y0);
      const ix1 = Math.round(x1);
      const iy1 = Math.round(y1);
      const dx = Math.abs(ix1 - ix0);
      const dy = Math.abs(iy1 - iy0);
      const sx = ix0 < ix1 ? 1 : -1;
      const sy = iy0 < iy1 ? 1 : -1;
      let err = dx - dy;
      const t = Math.max(1, Math.round(thickness || 1));
      const half = Math.floor(t / 2);

      while (true) {
        ctx.fillRect(ix0 - half, iy0 - half, t, t);
        if (ix0 === ix1 && iy0 === iy1) break;
        const e2 = 2 * err;
        if (e2 > -dy) {
          err -= dy;
          ix0 += sx;
        }
        if (e2 < dx) {
          err += dx;
          iy0 += sy;
        }
      }
    },

    // Crisp integer scanline triangle (for cat ears, fur spikes, wings)
    triangle(ctx, x0, y0, x1, y1, x2, y2, fillColor, outlineColor) {
      const pts = [
        { x: Math.round(x0), y: Math.round(y0) },
        { x: Math.round(x1), y: Math.round(y1) },
        { x: Math.round(x2), y: Math.round(y2) }
      ].sort((a, b) => a.y - b.y);

      const [p0, p1, p2] = pts;
      const totalH = p2.y - p0.y;
      if (totalH > 0 && fillColor) {
        ctx.fillStyle = fillColor;
        for (let y = p0.y; y <= p2.y; y += 1) {
          const secondHalf = y > p1.y || p1.y === p0.y;
          const segH = secondHalf ? p2.y - p1.y : p1.y - p0.y;
          const alpha = (y - p0.y) / totalH;
          const beta = segH === 0 ? 0 : (y - (secondHalf ? p1.y : p0.y)) / segH;
          let ax = Math.round(p0.x + (p2.x - p0.x) * alpha);
          let bx = secondHalf
            ? Math.round(p1.x + (p2.x - p1.x) * beta)
            : Math.round(p0.x + (p1.x - p0.x) * beta);
          if (ax > bx) {
            const tmp = ax;
            ax = bx;
            bx = tmp;
          }
          ctx.fillRect(ax, y, bx - ax + 1, 1);
        }
      }

      if (outlineColor) {
        this.line(ctx, x0, y0, x1, y1, outlineColor, 1);
        this.line(ctx, x1, y1, x2, y2, outlineColor, 1);
        this.line(ctx, x2, y2, x0, y0, outlineColor, 1);
      }
    },

    // Thick curved ribbon made of pixel discs (great for horns, tails, stretched wings)
    ribbon(ctx, points, radii, fillColor, outlineColor) {
      if (outlineColor) {
        for (let i = 0; i < points.length - 1; i += 1) {
          const a = points[i];
          const b = points[i + 1];
          const ra = radii[i];
          const rb = radii[i + 1];
          const steps = Math.max(4, Math.ceil(JG.math.dist(a.x, a.y, b.x, b.y)));
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const x = JG.math.lerp(a.x, b.x, t);
            const y = JG.math.lerp(a.y, b.y, t);
            const r = JG.math.lerp(ra, rb, t) + 1;
            this.ellipse(ctx, x, y, r, r, outlineColor);
          }
        }
      }

      for (let i = 0; i < points.length - 1; i += 1) {
        const a = points[i];
        const b = points[i + 1];
        const ra = radii[i];
        const rb = radii[i + 1];
        const steps = Math.max(4, Math.ceil(JG.math.dist(a.x, a.y, b.x, b.y)));
        for (let s = 0; s <= steps; s += 1) {
          const t = s / steps;
          const x = JG.math.lerp(a.x, b.x, t);
          const y = JG.math.lerp(a.y, b.y, t);
          const r = JG.math.lerp(ra, rb, t);
          this.ellipse(ctx, x, y, r, r, fillColor);
        }
      }
    }
  };
})();
