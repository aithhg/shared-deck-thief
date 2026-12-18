// feel.js — game juice: floating damage, screen shake, cards flying
// across the table into the other hand, and banner announcements.
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export class Feel {
  constructor() {
    this.floaters = [];
    this.flyers = [];
    this.shake = 0;
    this.banner = null;
    this.flash = 0;
    this.flashColour = '#ffffff';
  }

  floatText(text, x, y, colour = '#f4d67c', size = 34) {
    this.floaters.push({ text, x, y, colour, size, life: 1, vy: -1.15 });
  }

  // A played card physically crosses the table — the core mechanic,
  // animated so the player feels what they just handed over.
  flyCard(card, fromX, fromY, toX, toY, dur = 0.85) {
    this.flyers.push({ card, fromX, fromY, toX, toY, t: 0, dur });
  }

  announce(text, sub = '', colour = '#f4d67c', dur = 1.7) {
    this.banner = { text, sub, colour, t: 0, dur };
  }

  kick(amount = 6) {
    this.shake = Math.max(this.shake, amount);
  }

  pulse(colour = '#f4d67c', amount = 0.16) {
    this.flash = amount;
    this.flashColour = colour;
  }

  update(dt) {
    for (const f of this.floaters) {
      f.y += f.vy * dt;
      f.life -= 0.011 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);
    for (const f of this.flyers) f.t += dt / 60 / f.dur;
    this.flyers = this.flyers.filter((f) => f.t < 1);
    if (this.banner) {
      this.banner.t += dt / 60;
      if (this.banner.t > this.banner.dur) this.banner = null;
    }
    this.shake *= Math.pow(0.86, dt);
    if (this.shake < 0.05) this.shake = 0;
    this.flash *= Math.pow(0.9, dt);
  }

  offset() {
    if (!this.shake) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * 2 * this.shake,
      y: (Math.random() - 0.5) * 2 * this.shake,
    };
  }

  drawFloaters(ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of this.floaters) {
      const scale = 1 + (1 - f.life) * 0.12;
      ctx.globalAlpha = clamp(f.life * 1.6, 0, 1);
      ctx.font = `bold ${Math.round(f.size * scale)}px Georgia, serif`;
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(0,0,0,0.72)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.colour;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }

  drawBanner(ctx, w = 1280) {
    if (!this.banner) return;
    const b = this.banner;
    const inT = clamp(b.t / 0.22, 0, 1);
    const outT = clamp((b.dur - b.t) / 0.3, 0, 1);
    const alpha = Math.min(inT, outT);
    const scale = 0.82 + 0.18 * easeOut(inT);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(w / 2, 330);
    ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeText(b.text, 0, 0);
    ctx.fillStyle = b.colour;
    ctx.fillText(b.text, 0, 0);
    if (b.sub) {
      ctx.font = 'bold 24px "Segoe UI", Arial, sans-serif';
      ctx.lineWidth = 7;
      ctx.strokeText(b.sub, 0, 52);
      ctx.fillStyle = '#f7edd3';
      ctx.fillText(b.sub, 0, 52);
    }
    ctx.restore();
  }

  drawFlash(ctx, w = 1280, h = 800) {
    if (this.flash < 0.004) return;
    ctx.save();
    ctx.globalAlpha = this.flash;
    ctx.fillStyle = this.flashColour;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
