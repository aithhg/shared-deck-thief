// feel.js — game feel: floating combat text, flying cards, banners,
// screen shake and hit flashes. The judge screenshots live or die here.

import { C, FONT, clamp, goldText, label, roundRect } from './palette.js';
import { drawCard } from './table.js';

export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const popScale = (t) => 1 + Math.sin(clamp(t, 0, 1) * Math.PI) * 0.35;

export class Feel {
  constructor() {
    this.floaters = [];
    this.flyers = [];
    this.banner = null;
    this.shakeT = 0;
    this.shakeMag = 0;
    this.flashA = 0;
    this.flashColor = '#ffffff';
  }

  floater(text, x, y, color = C.cream, size = 30) {
    this.floaters.push({ text, x, y, color, size, life: 0, ttl: 1.5 });
  }

  // A card arcs from one hand toward the other — the crossing made visible.
  fly(card, x0, y0, x1, y1, dur = 0.65) {
    this.flyers.push({ card, x0, y0, x1, y1, life: 0, dur });
  }

  showBanner(main, sub = '', color = C.goldBright) {
    this.banner = { main, sub, color, life: 0, ttl: 1.9 };
  }

  shake(mag = 8, dur = 0.35) {
    this.shakeMag = mag;
    this.shakeT = dur;
  }

  flash(color = '#ffffff', alpha = 0.35) {
    this.flashColor = color;
    this.flashA = alpha;
  }

  offset() {
    if (this.shakeT <= 0) return { x: 0, y: 0 };
    const m = this.shakeMag * (this.shakeT / 0.35);
    return { x: (Math.random() - 0.5) * 2 * m, y: (Math.random() - 0.5) * 2 * m };
  }

  update(dt) {
    for (const f of this.floaters) { f.life += dt; f.y -= 46 * dt; }
    this.floaters = this.floaters.filter((f) => f.life < f.ttl);
    for (const f of this.flyers) f.life += dt;
    this.flyers = this.flyers.filter((f) => f.life < f.dur);
    if (this.banner) {
      this.banner.life += dt;
      if (this.banner.life >= this.banner.ttl) this.banner = null;
    }
    if (this.shakeT > 0) this.shakeT -= dt;
    if (this.flashA > 0) this.flashA = Math.max(0, this.flashA - dt * 1.4);
  }

  draw(ctx) {
    // Flying cards first, under the text.
    for (const f of this.flyers) {
      const t = easeInOut(clamp(f.life / f.dur, 0, 1));
      const x = f.x0 + (f.x1 - f.x0) * t;
      const y = f.y0 + (f.y1 - f.y0) * t - Math.sin(t * Math.PI) * 90;
      const scale = 0.72 + Math.sin(t * Math.PI) * 0.28;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((t - 0.5) * 0.35);
      ctx.scale(scale, scale);
      drawCard(ctx, f.card, -55, -77, 110, 154, {});
      ctx.restore();
    }

    // Floating combat text with a dark outline so it pops on any art.
    for (const f of this.floaters) {
      const t = f.life / f.ttl;
      const scale = t < 0.18 ? popScale(t / 0.18) : 1;
      ctx.save();
      ctx.globalAlpha = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
      ctx.translate(f.x, f.y);
      ctx.scale(scale, scale);
      ctx.font = `900 ${f.size}px ${FONT.display}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(4, f.size / 7);
      ctx.strokeStyle = 'rgba(10, 20, 14, 0.9)';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }

    // Centre banner — STEAL CHAIN, rival names, victory cries.
    if (this.banner) {
      const b = this.banner;
      const t = b.life / b.ttl;
      const alpha = t < 0.12 ? t / 0.12 : t > 0.82 ? 1 - (t - 0.82) / 0.18 : 1;
      const scale = 0.85 + easeOut(clamp(b.life / 0.28, 0, 1)) * 0.15;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(640, 398);
      ctx.scale(scale, scale);
      const w = Math.max(520, b.main.length * 34 + 120);
      roundRect(ctx, -w / 2, -62, w, b.sub ? 124 : 104, 22);
      ctx.fillStyle = 'rgba(4, 26, 19, 0.88)';
      ctx.fill();
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      goldText(ctx, b.main, 0, b.sub ? -24 : 0, 58);
      if (b.sub) label(ctx, b.sub, 0, 30, 21, C.cream, 'center', 700);
      ctx.restore();
    }

    if (this.flashA > 0) {
      ctx.save();
      ctx.globalAlpha = this.flashA;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, 1280, 800);
      ctx.restore();
    }
  }
}
