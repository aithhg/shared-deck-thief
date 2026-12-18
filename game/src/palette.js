// palette.js — the emerald-and-gold-foil look of the thief's table.
// One place owns every colour so cover, duel, map and finale match.
export const PAL = {
  feltDeep: '#04231a',
  felt: '#07503a',
  feltLight: '#0b6b4c',
  feltGlow: '#12805c',
  gold: '#d9b45b',
  goldBright: '#f4d67c',
  goldDark: '#8a6d2f',
  ivory: '#f7edd3',
  ivoryShade: '#e8d9b4',
  ink: '#26221a',
  ruby: '#c73e4e',
  rubyBright: '#ff6b7a',
  sapphire: '#3e7fc7',
  violet: '#8b5fc7',
  teal: '#2fbfa5',
  amber: '#e8933a',
  rose: '#d95f8e',
  shadow: 'rgba(0,0,0,0.45)',
  panel: 'rgba(3,32,24,0.88)',
  panelEdge: 'rgba(217,180,91,0.85)',
  text: '#f7edd3',
  textDim: '#cdbd8f',
  good: '#5fe08a',
  bad: '#ff6b7a',
};

export const FONT = {
  display: '"Georgia", "Times New Roman", serif',
  body: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
};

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

export function panel(ctx, x, y, w, h, r = 16) {
  ctx.save();
  ctx.shadowColor = PAL.shadow;
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = PAL.panel;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = PAL.panelEdge;
  ctx.stroke();
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, r - 4);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(217,180,91,0.35)';
  ctx.stroke();
  ctx.restore();
}

export function goldText(ctx, text, x, y, size, align = 'center', weight = 'bold') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT.display}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  const grad = ctx.createLinearGradient(x, y - size / 2, x, y + size / 2);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(0.45, PAL.goldBright);
  grad.addColorStop(0.75, PAL.gold);
  grad.addColorStop(1, PAL.goldDark);
  ctx.fillStyle = grad;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function label(ctx, text, x, y, size = 16, colour = PAL.text, align = 'center', weight = 'bold') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT.body}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, size = 13, colour = PAL.ink) {
  ctx.save();
  ctx.font = `600 ${size}px ${FONT.body}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  ctx.restore();
  return lines.length;
}
