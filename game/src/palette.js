// palette.js — shared colours, type and tiny drawing helpers.
// Everything visual in the game funnels through here so the emerald
// felt / ivory card / gold foil look stays consistent on every screen.

export const C = {
  feltDeep: '#06231a',
  felt: '#0a3d2c',
  feltLight: '#11604a',
  feltGlow: '#1a7d5e',
  ivory: '#f7efdb',
  ivoryShade: '#e8dcc0',
  ink: '#2a2118',
  inkSoft: '#5a4a36',
  gold: '#e9b949',
  goldBright: '#ffd977',
  goldDeep: '#a9781f',
  cream: '#fdf6e3',
  creamDim: '#cfd8c9',
  danger: '#e4572e',
  dangerSoft: '#ff8a5c',
  poison: '#9bc53d',
  shield: '#4fb3d9',
  violet: '#9b7ede',
  panel: 'rgba(4, 32, 24, 0.82)',
  panelEdge: 'rgba(233, 185, 73, 0.55)',
  shadow: 'rgba(0, 0, 0, 0.45)',
};

export const FONT = {
  display: '"Georgia", "Times New Roman", serif',
  body: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
};

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

// Dark translucent panel with a thin gold rim — the workhorse container.
export function panel(ctx, x, y, w, h, r = 16, fill = C.panel) {
  ctx.save();
  ctx.shadowColor = C.shadow;
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = C.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, Math.max(4, r - 4));
  ctx.strokeStyle = 'rgba(233, 185, 73, 0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

// Gold gradient display text with a soft drop shadow.
export function goldText(ctx, text, x, y, size, align = 'center', weight = 900) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT.display}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const grad = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(0.45, C.goldBright);
  grad.addColorStop(0.75, C.gold);
  grad.addColorStop(1, C.goldDeep);
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = grad;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function label(ctx, text, x, y, size = 16, color = C.cream, align = 'center', weight = 700) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT.body}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

// Greedy word wrap; returns the y just below the last line.
export function wrapText(ctx, text, x, y, maxWidth, lineHeight, size = 16, color = C.cream, align = 'center', weight = 600) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT.body}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  lines.forEach((ln, i) => ctx.fillText(ln, x, y + i * lineHeight));
  ctx.restore();
  return y + lines.length * lineHeight;
}

// Small pill badge with centred text; width auto-fits the text.
export function pill(ctx, text, cx, cy, size = 15, fill = 'rgba(233,185,73,0.16)', color = C.goldBright) {
  ctx.save();
  ctx.font = `800 ${size}px ${FONT.body}`;
  const w = ctx.measureText(text).width + 34;
  const h = size + 16;
  roundRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = C.panelEdge;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
  label(ctx, text, cx, cy + 1, size, color, 'center', 800);
  return w;
}
