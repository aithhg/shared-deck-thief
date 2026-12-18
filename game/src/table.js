// table.js — drawing the emerald table, ivory cards, rival portraits,
// health bars and the shared deck. Pure rendering; rules live in main.
import { PAL, FONT, roundRect, label } from './palette.js';
import { suitOf, effectText, drawSuitGlyph } from './cards.js';

export const W = 1280;
export const H = 800;

export function drawTable(ctx, time = 0) {
  const grad = ctx.createRadialGradient(W / 2, H / 2 - 60, 120, W / 2, H / 2, 820);
  grad.addColorStop(0, PAL.feltGlow);
  grad.addColorStop(0.45, PAL.feltLight);
  grad.addColorStop(0.8, PAL.felt);
  grad.addColorStop(1, PAL.feltDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Wooden rail with gold inlay.
  ctx.save();
  roundRect(ctx, 14, 14, W - 28, H - 28, 42);
  ctx.lineWidth = 26;
  ctx.strokeStyle = '#4a2c14';
  ctx.stroke();
  roundRect(ctx, 28, 28, W - 56, H - 56, 34);
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.gold;
  ctx.stroke();
  roundRect(ctx, 40, 40, W - 80, H - 80, 28);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(217,180,91,0.4)';
  ctx.stroke();
  ctx.restore();

  // Felt pattern: faint suit glyphs in a diamond lattice.
  ctx.save();
  ctx.globalAlpha = 0.07;
  const shapes = ['flame', 'wave', 'leaf', 'coin', 'moon', 'key'];
  let n = 0;
  for (let y = 110; y < H - 70; y += 92) {
    for (let x = 110; x < W - 70; x += 92) {
      drawSuitGlyph(ctx, shapes[n++ % shapes.length], x + ((y / 92) % 2) * 46, y, 17, '#f4d67c');
    }
  }
  ctx.restore();

  // Centre medallion under the shared deck.
  ctx.save();
  ctx.translate(W / 2, 392);
  ctx.rotate(Math.sin(time * 0.0002) * 0.04);
  for (const [r, alpha, width] of [[168, 0.5, 3], [146, 0.3, 1.5], [196, 0.22, 1.5]]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(217,180,91,${alpha})`;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 168, Math.sin(a) * 168, i % 6 === 0 ? 5 : 2.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244,214,124,0.75)';
    ctx.fill();
  }
  ctx.restore();
}

// One ivory card with gold-foil border. Readable at thumbnail size:
// big rank, big suit glyph, name, cost gem and effect line.
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = suitOf(card);
  const { hover = 0, dim = false, faceDown = false, glow = null, angle = 0, tag = null } = opts;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(angle);
  ctx.translate(-w / 2, -h / 2 - hover);

  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 14 + hover * 0.7;
  ctx.shadowOffsetY = 7 + hover * 0.5;
  roundRect(ctx, 0, 0, w, h, 14);
  const face = ctx.createLinearGradient(0, 0, 0, h);
  if (faceDown) {
    face.addColorStop(0, '#123f31');
    face.addColorStop(1, '#06231a');
  } else {
    face.addColorStop(0, '#fff8e2');
    face.addColorStop(0.6, PAL.ivory);
    face.addColorStop(1, PAL.ivoryShade);
  }
  ctx.fillStyle = face;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.lineWidth = glow ? 4 : 2.6;
  ctx.strokeStyle = glow || PAL.gold;
  ctx.stroke();
  roundRect(ctx, 5, 5, w - 10, h - 10, 10);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = faceDown ? 'rgba(217,180,91,0.8)' : suit.colour;
  ctx.stroke();

  if (faceDown) {
    drawSuitGlyph(ctx, 'key', w / 2, h / 2 - 8, w * 0.26, PAL.goldBright);
    label(ctx, 'SHARED', w / 2, h - 30, 13, PAL.goldBright);
    label(ctx, 'DECK', w / 2, h - 13, 13, PAL.goldBright);
    ctx.restore();
    return;
  }

  // Suit banner across the top.
  ctx.save();
  roundRect(ctx, 5, 5, w - 10, h * 0.3, 10);
  ctx.clip();
  const banner = ctx.createLinearGradient(0, 0, w, h * 0.3);
  banner.addColorStop(0, suit.deep);
  banner.addColorStop(1, suit.colour);
  ctx.fillStyle = banner;
  ctx.fillRect(0, 0, w, h * 0.32);
  ctx.restore();

  drawSuitGlyph(ctx, suit.shape, w / 2, h * 0.17, w * 0.17, '#fff8e2');

  // Rank + suit in both corners, like a real playing card.
  ctx.fillStyle = '#fff8e2';
  ctx.font = `bold ${Math.round(w * 0.21)}px ${FONT.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.rank), w * 0.16, h * 0.13);
  drawSuitGlyph(ctx, suit.shape, w * 0.16, h * 0.25, w * 0.075, '#fff8e2');

  // Cost gem, top right.
  ctx.beginPath();
  ctx.arc(w - w * 0.16, h * 0.14, w * 0.125, 0, Math.PI * 2);
  ctx.fillStyle = '#1d6fb8';
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#bfe3ff';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(w * 0.19)}px ${FONT.body}`;
  ctx.fillText(String(card.cost), w - w * 0.16, h * 0.145);

  // Name, power, effect. Long names shrink to fit the card.
  let nameSize = Math.max(11, w * 0.105);
  ctx.font = `bold ${nameSize}px ${FONT.body}`;
  while (ctx.measureText(card.name.toUpperCase()).width > w - 12 && nameSize > 8) {
    nameSize -= 0.7;
    ctx.font = `bold ${nameSize}px ${FONT.body}`;
  }
  label(ctx, card.name.toUpperCase(), w / 2, h * 0.42, nameSize, PAL.ink);
  label(ctx, suit.name, w / 2, h * 0.505, Math.max(9, w * 0.082), suit.deep);
  ctx.font = `bold ${Math.round(w * 0.34)}px ${FONT.display}`;
  ctx.fillStyle = suit.deep;
  ctx.textAlign = 'center';
  ctx.fillText(String(card.power), w / 2, h * 0.665);
  label(ctx, 'POWER', w / 2, h * 0.765, Math.max(8, w * 0.07), '#7a6a45');

  ctx.save();
  ctx.font = `600 ${Math.max(9, w * 0.082)}px ${FONT.body}`;
  ctx.fillStyle = '#4a4030';
  ctx.textAlign = 'center';
  const words = effectText(card).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 16 && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, w / 2, h * 0.84 + i * (w * 0.095)));
  ctx.restore();

  if (card.sealed) {
    ctx.save();
    ctx.translate(w - 16, h - 16);
    ctx.rotate(-0.3);
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fillStyle = PAL.ruby;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffd9de';
    ctx.stroke();
    drawSuitGlyph(ctx, 'key', 0, 0, 7, '#ffffff');
    ctx.restore();
  }
  if (tag) {
    roundRect(ctx, 8, h - 30, w - 16, 22, 11);
    ctx.fillStyle = 'rgba(38,34,26,0.88)';
    ctx.fill();
    label(ctx, tag, w / 2, h - 19, 11, PAL.goldBright);
  }
  if (dim) {
    roundRect(ctx, 0, 0, w, h, 14);
    ctx.fillStyle = 'rgba(4,21,15,0.52)';
    ctx.fill();
  }
  ctx.restore();
}

export function drawDeckStack(ctx, x, y, count, time = 0) {
  const bob = Math.sin(time * 0.0022) * 3;
  for (let i = 4; i >= 0; i--) {
    drawCard(ctx, { suit: 'key', rank: 12, name: '', power: 0, cost: 0 },
      x - 52 + i * 2.2, y - 76 + bob - i * 2.2, 104, 152, { faceDown: true });
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 58, y - 84 + bob, 24, 0, Math.PI * 2);
  ctx.fillStyle = PAL.ruby;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.goldBright;
  ctx.stroke();
  label(ctx, String(count), x + 58, y - 84 + bob, 21, '#ffffff');
  ctx.restore();
  label(ctx, 'ONE SHARED DECK', x, y + 96, 15, PAL.goldBright);
  label(ctx, 'both hands draw from it', x, y + 116, 12, PAL.textDim);
}

// A rival portrait: painted face, hat by archetype, suit-colour aura.
export function drawPortrait(ctx, rival, x, y, r, opts = {}) {
  const { defeated = false, active = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (active) {
    ctx.beginPath();
    ctx.arc(0, 0, r + 9 + Math.sin(performance.now() * 0.005) * 2.5, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.goldBright;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
  aura.addColorStop(0, rival.hue);
  aura.addColorStop(1, '#123f31');
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = aura;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = PAL.gold;
  ctx.stroke();
  ctx.clip();

  // Shoulders and coat.
  ctx.fillStyle = '#26221a';
  ctx.beginPath();
  ctx.ellipse(0, r * 1.05, r * 0.78, r * 0.62, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rival.hue;
  ctx.beginPath();
  ctx.moveTo(-r * 0.2, r * 0.62);
  ctx.lineTo(0, r * 1.0);
  ctx.lineTo(r * 0.2, r * 0.62);
  ctx.closePath();
  ctx.fill();

  // Hood / veil behind the face.
  if (rival.hat === 'hood' || rival.hat === 'veil') {
    ctx.fillStyle = rival.hue;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.14, r * 0.62, r * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.1, r * 0.5, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Face.
  ctx.fillStyle = defeated ? '#b8a88e' : '#f0c8a0';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.08, r * 0.44, r * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: sly, half-lidded.
  ctx.strokeStyle = '#26221a';
  ctx.lineWidth = Math.max(2, r * 0.045);
  ctx.lineCap = 'round';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(sx * r * 0.18, -r * 0.14, r * 0.09, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.fillStyle = '#26221a';
    ctx.beginPath();
    ctx.arc(sx * r * 0.18, -r * 0.1, r * 0.035, 0, Math.PI * 2);
    ctx.fill();
    // Raised brow.
    ctx.beginPath();
    ctx.moveTo(sx * r * 0.07, -r * 0.3);
    ctx.quadraticCurveTo(sx * r * 0.18, -r * 0.38, sx * r * 0.3, -r * 0.3);
    ctx.stroke();
  }
  // Smirk.
  ctx.beginPath();
  ctx.arc(r * 0.05, r * 0.14, r * 0.18, Math.PI * 0.15, Math.PI * 0.75);
  ctx.stroke();

  // Hat by archetype.
  ctx.fillStyle = '#1c1a16';
  if (rival.hat === 'crown') {
    ctx.fillStyle = PAL.gold;
    ctx.beginPath();
    ctx.moveTo(-r * 0.46, -r * 0.48);
    ctx.lineTo(-r * 0.46, -r * 0.82);
    ctx.lineTo(-r * 0.22, -r * 0.6);
    ctx.lineTo(0, -r * 0.92);
    ctx.lineTo(r * 0.22, -r * 0.6);
    ctx.lineTo(r * 0.46, -r * 0.82);
    ctx.lineTo(r * 0.46, -r * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PAL.ruby;
    ctx.beginPath();
    ctx.arc(0, -r * 0.58, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (rival.hat === 'tricorn' || rival.hat === 'cap') {
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.46, r * 0.72, r * 0.2, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.52, r * 0.44, r * 0.3, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(-r * 0.44, -r * 0.52, r * 0.88, r * 0.07);
  } else if (rival.hat === 'mask') {
    ctx.fillStyle = PAL.ivory;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.14, r * 0.46, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#26221a';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(sx * r * 0.18, -r * 0.14, r * 0.09, r * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  if (defeated) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.32);
    roundRect(ctx, -r * 0.95, -15, r * 1.9, 30, 6);
    ctx.fillStyle = 'rgba(199,62,78,0.92)';
    ctx.fill();
    label(ctx, 'ROBBED', 0, 0, 17, '#ffffff');
    ctx.restore();
  }
}

export function drawBar(ctx, x, y, w, h, frac, colour, text) {
  ctx.save();
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,180,91,0.7)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  const fw = Math.max(0, Math.min(1, frac)) * (w - 4);
  if (fw > 2) {
    roundRect(ctx, x + 2, y + 2, fw, h - 4, (h - 4) / 2);
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, colour);
    grad.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    roundRect(ctx, x + 2, y + 2, fw, (h - 4) / 2, (h - 4) / 2);
    ctx.fill();
  }
  label(ctx, text, x + w / 2, y + h / 2 + 1, Math.min(17, h - 4), '#ffffff');
  ctx.restore();
}

export function drawArrow(ctx, x1, y1, x2, y2, colour = PAL.goldBright, width = 5) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 34, x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(angle - 0.42) * 24, y2 - Math.sin(angle - 0.42) * 24);
  ctx.lineTo(x2 - Math.cos(angle + 0.42) * 24, y2 - Math.sin(angle + 0.42) * 24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawStar(ctx, x, y, r, filled = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? PAL.goldBright : 'rgba(247,237,211,0.25)';
  ctx.shadowColor = filled ? 'rgba(244,214,124,0.8)' : 'transparent';
  ctx.shadowBlur = filled ? 16 : 0;
  ctx.fill();
  ctx.strokeStyle = PAL.goldDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}
