// particles.js — gold dust, suit-coloured bursts and drifting motes.
// The table always sparkles a little; big plays erupt.
export class Particles {
  constructor() {
    this.list = [];
    this.motes = Array.from({ length: 70 }, () => ({
      x: Math.random() * 1280,
      y: Math.random() * 800,
      r: 1 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.12 + Math.random() * 0.3,
    }));
  }

  burst(x, y, colour, count = 26, power = 4) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.4 + Math.random()) * power;
      this.list.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        r: 1.6 + Math.random() * 3.4,
        life: 1,
        decay: 0.012 + Math.random() * 0.02,
        colour,
      });
    }
  }

  coins(x, y, count = 18) {
    for (let i = 0; i < count; i++) {
      this.list.push({
        x: x + (Math.random() - 0.5) * 90,
        y,
        vx: (Math.random() - 0.5) * 3,
        vy: -3.4 - Math.random() * 3.4,
        r: 4 + Math.random() * 4,
        life: 1,
        decay: 0.01 + Math.random() * 0.012,
        colour: '#f4d67c',
        coin: true,
        spin: Math.random() * Math.PI,
      });
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.coin ? 0.16 : 0.05) * dt;
      p.life -= p.decay * dt;
      if (p.spin !== undefined) p.spin += 0.22 * dt;
    }
    this.list = this.list.filter((p) => p.life > 0);
    for (const m of this.motes) {
      m.phase += 0.008 * dt;
      m.y -= m.speed * dt;
      m.x += Math.sin(m.phase) * 0.25 * dt;
      if (m.y < -6) { m.y = 806; m.x = Math.random() * 1280; }
    }
  }

  draw(ctx, time) {
    ctx.save();
    for (const m of this.motes) {
      ctx.globalAlpha = 0.16 + 0.14 * Math.sin(time * 0.001 + m.phase);
      ctx.fillStyle = '#f4d67c';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const p of this.list) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.colour;
      if (p.coin) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(Math.abs(Math.cos(p.spin)) * 0.9 + 0.1, 1);
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8a6d2f';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
