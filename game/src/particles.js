// particles.js — bursts, coin fountains and drifting gold motes.

import { C } from './palette.js';

export class Particles {
  constructor() {
    this.list = [];
    this.motes = [];
    for (let i = 0; i < 46; i++) {
      this.motes.push({
        x: Math.random() * 1280,
        y: Math.random() * 800,
        r: 1 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        speed: 4 + Math.random() * 10,
      });
    }
  }

  burst(x, y, color, n = 22, power = 260) {
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = power * (0.25 + Math.random() * 0.95);
      this.list.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        life: 0,
        ttl: 0.45 + Math.random() * 0.55,
        r: 2 + Math.random() * 4,
        color,
        shape: 'dot',
        spin: 0,
      });
    }
  }

  coins(x, y, n = 16) {
    for (let i = 0; i < n; i++) {
      this.list.push({
        x: x + (Math.random() - 0.5) * 60,
        y,
        vx: (Math.random() - 0.5) * 220,
        vy: -240 - Math.random() * 220,
        life: 0,
        ttl: 0.8 + Math.random() * 0.5,
        r: 5 + Math.random() * 5,
        color: C.gold,
        shape: 'coin',
        spin: Math.random() * Math.PI * 2,
      });
    }
  }

  sparks(x, y, color = C.goldBright, n = 12) {
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + Math.random() * 0.3;
      this.list.push({
        x, y,
        vx: Math.cos(ang) * 340,
        vy: Math.sin(ang) * 340,
        life: 0,
        ttl: 0.32,
        r: 2.5,
        color,
        shape: 'spark',
        spin: ang,
      });
    }
  }

  // Deterministic confetti for the finale screenshot / victory screen.
  confetti(seedFn) {
    const colors = [C.gold, C.goldBright, '#e4572e', '#4fb3d9', '#9bc53d', '#9b7ede'];
    for (let i = 0; i < 92; i++) {
      this.list.push({
        x: seedFn() * 1280,
        y: seedFn() * 560,
        vx: (seedFn() - 0.5) * 40,
        vy: 30 + seedFn() * 60,
        life: 0,
        ttl: 2.4,
        r: 3 + seedFn() * 4,
        color: colors[i % colors.length],
        shape: 'rect',
        spin: seedFn() * Math.PI * 2,
      });
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.shape === 'rect' ? 60 : 620) * dt;
      p.vx *= 0.985;
      p.spin += dt * 6;
    }
    this.list = this.list.filter((p) => p.life < p.ttl);
  }

  draw(ctx, t) {
    // Ambient motes always drift above the felt.
    ctx.save();
    for (const m of this.motes) {
      const x = m.x + Math.sin(t * 0.4 + m.phase) * 14;
      const y = ((m.y - t * m.speed) % 800 + 800) % 800;
      ctx.globalAlpha = 0.16 + 0.14 * Math.sin(t * 1.3 + m.phase);
      ctx.fillStyle = C.goldBright;
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    for (const p of this.list) {
      const fade = 1 - p.life / p.ttl;
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.fillStyle = p.color;
      if (p.shape === 'coin') {
        ctx.translate(p.x, p.y);
        ctx.scale(Math.max(0.15, Math.abs(Math.cos(p.spin))), 1);
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = C.goldDeep;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else if (p.shape === 'spark') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
        ctx.stroke();
      } else if (p.shape === 'rect') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * fade + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
