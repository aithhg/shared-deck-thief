// table.js — the emerald table and everything drawn on it:
// cards, the shared deck, rival portraits, bars, arrows, buttons.

import { C, FONT, clamp, goldText, label, panel, roundRect, wrapText } from './palette.js';
import { drawGlyph, suitById } from './cards.js';

export const W = 1280;
export const H = 800;

export function drawTable(ctx, t = 0) {
  const bg = ctx.createRadialGradient(640, 380, 120, 640, 420, 900);
  bg.addColorStop(0, C.feltGlow);
  bg.addColorStop(0.45, C.feltLight);
  bg.addColorStop(0.8, C.felt);
  bg.addColorStop(1, C.feltDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Felt noise speckle, deterministic so frames do not shimmer.
  ctx.save();
  for (let i = 0; i < 420; i++) {
    const x = ((i * 379) % 1280) + Math.sin(i * 12.9898) * 6;
    const y = ((i * 613) % 800) + Math.cos(i * 78.233) * 6;
    ctx.globalAlpha = 0.05 + ((i * 7) % 10) / 160;
    ctx.fillStyle = i % 3 === 0 ? '#000000' : '#bff0d8';
    ctx.fillRect(x, y, 2.2, 2.2);
  }
  ctx.restore();

  // Gold-foil table rings and corner flourishes.
  ctx.save();
  ctx.strokeStyle = 'rgba(233,185,73,0.34)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(640, 408, 560, 322, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(233,185,73,0.16)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(640, 408, 520, 292, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Centre medallion: a keyhole in a laurel ring.
  ctx.strokeStyle = 'rgba(233,185,73,0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 408, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(233,185,73,0.30)';
  ctx.beginPath();
  ctx.arc(640, 386, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(628, 398);
  ctx.lineTo(652, 398);
  ctx.lineTo(660, 452);
  ctx.lineTo(620, 452);
  ctx.closePath();
  ctx.fill();
  for (const [cx, cy, sx, sy] of [[36, 36, 1, 1], [1244, 36, -1, 1], [36, 764, 1, -1], [1244, 764, -1, -1]]) {
    ctx.strokeStyle = 'rgba(233,185,73,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 64 * sx, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + 64 * sy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 14 * sx, cy + 14 * sy, 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(233,185,73,0.7)';
    ctx.fill();
  }
  ctx.restore();

  // Vignette.
  const vg = ctx.createRadialGradient(640, 400, 420, 640, 400, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

// One ivory card. opts: {dim, glow, selected, playable, mini, faceDown, tag}
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = suitById(card.suit);
  ctx.save();
  ctx.shadowColor = C.shadow;
  ctx.shadowBlur = opts.glow ? 26 : 12;
  ctx.shadowOffsetY = 6;
  if (opts.glow) ctx.shadowColor = suit.color;
  roundRect(ctx, x, y, w, h, Math.min(14, w * 0.11));
  const face = ctx.createLinearGradient(x, y, x, y + h);
  face.addColorStop(0, '#fffaf0');
  face.addColorStop(0.55, C.ivory);
  face.addColorStop(1, C.ivoryShade);
  ctx.fillStyle = face;
  ctx.fill();
  ctx.restore();

  roundRect(ctx, x, y, w, h, Math.min(14, w * 0.11));
  ctx.strokeStyle = opts.selected ? C.goldBright : suit.dark;
  ctx.lineWidth = opts.selected ? 4 : 2.2;
  ctx.stroke();
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, Math.min(10, w * 0.08));
  ctx.strokeStyle = 'rgba(169,120,31,0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Suit-coloured header band.
  ctx.save();
  roundRect(ctx, x + 5, y + 5, w - 10, h * 0.30, 9);
  ctx.clip();
  const band = ctx.createLinearGradient(x, y, x + w, y + h * 0.3);
  band.addColorStop(0, suit.color);
  band.addColorStop(1, suit.dark);
  ctx.fillStyle = band;
  ctx.fillRect(x, y, w, h * 0.32);
  ctx.restore();

  const u = w / 140; // unit scale; cards are designed at 140 wide
  // Rank, big in the band; glyph beside it.
  ctx.save();
  ctx.font = `900 ${Math.round(34 * u)}px ${FONT.display}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff8e6';
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 3;
  ctx.fillText(String(card.rank), x + 32 * u, y + h * 0.165);
  ctx.restore();
  drawGlyph(ctx, card.suit, x + w - 26 * u, y + h * 0.165, 17 * u, '#fff8e6');

  // Cost gem, top-left corner overlapping the band.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 17 * u, y + 2, 16 * u, 0, Math.PI * 2);
  ctx.fillStyle = card.cost === 0 ? '#5a9367' : '#274b73';
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.font = `900 ${Math.round(19 * u)}px ${FONT.body}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(card.cost), x + 17 * u, y + 3);
  ctx.restore();

  // Name (wraps to two lines max).
  wrapText(ctx, card.name, x + w / 2, y + h * 0.375, w - 18 * u, 17 * u, Math.max(11, 14.5 * u), C.ink, 'center', 800);

  // Big centre glyph on a soft disc.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.575, 27 * u, 0, Math.PI * 2);
  ctx.fillStyle = suit.color + '2e';
  ctx.fill();
  ctx.strokeStyle = suit.color + '88';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
  drawGlyph(ctx, card.suit, x + w / 2, y + h * 0.575, 21 * u, suit.color);

  // Power badge + suit verb.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + w - 24 * u, y + h * 0.575, 17 * u, 0, Math.PI * 2);
  ctx.fillStyle = suit.dark;
  ctx.fill();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.font = `900 ${Math.round(17 * u)}px ${FONT.body}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff8e6';
  ctx.fillText(String(card.power), x + w - 24 * u, y + h * 0.575 + 1);
  ctx.restore();
  label(ctx, suit.verb.toUpperCase(), x + 9 * u, y + h * 0.575, Math.max(9.5, 11.5 * u), suit.dark, 'left', 900);

  // Effect text at the foot.
  wrapText(ctx, card.effect, x + w / 2, y + h * 0.79, w - 16 * u, 15.5 * u, Math.max(10, 12.5 * u), C.inkSoft, 'center', 700);

  if (card.sealed) {
    ctx.save();
    roundRect(ctx, x + w / 2 - 38 * u, y + h - 11 * u, 76 * u, 18 * u, 9 * u);
    ctx.fillStyle = suit.dark;
    ctx.fill();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
    label(ctx, 'SEALED', x + w / 2, y + h - 1.5 * u, Math.max(9, 11 * u), '#ffe9ef', 'center', 900);
  }

  if (opts.tag) {
    ctx.save();
    ctx.font = `900 ${Math.round(13 * u)}px ${FONT.body}`;
    const tw = ctx.measureText(opts.tag).width + 18 * u;
    roundRect(ctx, x + w / 2 - tw / 2, y - 13 * u, tw, 24 * u, 12 * u);
    ctx.fillStyle = C.gold;
    ctx.fill();
    ctx.strokeStyle = C.goldDeep;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
    label(ctx, opts.tag, x + w / 2, y - 1, Math.max(10, 13 * u), '#3a2a08', 'center', 900);
  }

  if (opts.dim) {
    roundRect(ctx, x, y, w, h, Math.min(14, w * 0.11));
    ctx.fillStyle = 'rgba(6, 26, 20, 0.52)';
    ctx.fill();
  }
}

// The shared deck stack with a count — the heart of the table.
export function drawDeck(ctx, x, y, w, h, count, t = 0) {
  for (let i = 4; i >= 1; i--) {
    roundRect(ctx, x + i * 2.4, y - i * 2.4, w, h, 13);
    ctx.fillStyle = i % 2 ? '#0d4a36' : '#0a3d2c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(233,185,73,0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  roundRect(ctx, x, y, w, h, 13);
  const back = ctx.createLinearGradient(x, y, x + w, y + h);
  back.addColorStop(0, '#125c43');
  back.addColorStop(1, '#072a1e');
  ctx.fillStyle = back;
  ctx.fill();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 9);
  ctx.strokeStyle = 'rgba(233,185,73,0.65)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Diamond lattice on the back.
  ctx.save();
  roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 9);
  ctx.clip();
  ctx.strokeStyle = 'rgba(233,185,73,0.22)';
  ctx.lineWidth = 1;
  for (let d = -h; d < w + h; d += 18) {
    ctx.beginPath();
    ctx.moveTo(x + d, y);
    ctx.lineTo(x + d + h, y + h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + d + h, y);
    ctx.lineTo(x + d, y + h);
    ctx.stroke();
  }
  ctx.restore();
  drawGlyph(ctx, 'key', x + w / 2, y + h * 0.40, w * 0.20, C.goldBright);
  label(ctx, 'SHARED', x + w / 2, y + h * 0.66, Math.max(11, w * 0.115), C.goldBright, 'center', 900);
  label(ctx, 'DECK', x + w / 2, y + h * 0.66 + Math.max(14, w * 0.14), Math.max(11, w * 0.115), C.goldBright, 'center', 900);
  // Count badge.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + w - 4, y + 4, 21, 0, Math.PI * 2);
  ctx.fillStyle = C.gold;
  ctx.fill();
  ctx.strokeStyle = C.goldDeep;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  label(ctx, String(count), x + w - 4, y + 5, 19, '#3a2a08', 'center', 900);
}

// Stylised rival portrait: face, hair, signature hat, hue scarf.
export function drawPortrait(ctx, rival, cx, cy, r, opts = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const halo = ctx.createRadialGradient(cx, cy - r * 0.3, r * 0.2, cx, cy, r);
  halo.addColorStop(0, '#175c44');
  halo.addColorStop(1, '#06231a');
  ctx.fillStyle = halo;
  ctx.fill();
  ctx.clip();

  // Shoulders / coat in the rival hue.
  ctx.fillStyle = rival.hue;
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 1.05, r * 0.82, r * 0.62, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 1.12, r * 0.82, r * 0.62, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Scarf / cravat.
  ctx.fillStyle = C.ivory;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.2, cy + r * 0.52);
  ctx.lineTo(cx + r * 0.2, cy + r * 0.52);
  ctx.lineTo(cx, cy + r * 0.95);
  ctx.closePath();
  ctx.fill();

  // Face.
  const skin = opts.skin || '#f2c99a';
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.08, r * 0.46, r * 0.54, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.arc(cx - r * 0.46, cy + r * 0.12, r * 0.11, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.46, cy + r * 0.12, r * 0.11, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: sly half-lidded.
  ctx.strokeStyle = '#33241a';
  ctx.lineWidth = Math.max(2, r * 0.045);
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + s * r * 0.2, cy + r * 0.02, r * 0.09, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.fillStyle = '#33241a';
    ctx.beginPath();
    ctx.arc(cx + s * r * 0.2, cy + r * 0.045, r * 0.035, 0, Math.PI * 2);
    ctx.fill();
    // Brow.
    ctx.beginPath();
    ctx.moveTo(cx + s * r * 0.08, cy - r * 0.16);
    ctx.quadraticCurveTo(cx + s * r * 0.2, cy - r * 0.22, cx + s * r * 0.32, cy - r * 0.15);
    ctx.stroke();
  }
  // Nose + smirk.
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.08);
  ctx.quadraticCurveTo(cx + r * 0.06, cy + r * 0.22, cx - r * 0.02, cy + r * 0.27);
  ctx.stroke();
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = Math.max(2, r * 0.05);
  ctx.beginPath();
  ctx.arc(cx + r * 0.04, cy + r * 0.34, r * 0.17, Math.PI * 0.15, Math.PI * 0.75);
  ctx.stroke();
  // Blush.
  ctx.fillStyle = 'rgba(228,87,46,0.28)';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * r * 0.32, cy + r * 0.24, r * 0.1, r * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHat(ctx, rival.hat, cx, cy, r, rival.hue);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = opts.ring || C.gold;
  ctx.lineWidth = Math.max(2.5, r * 0.06);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r - Math.max(5, r * 0.12), 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(233,185,73,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawHat(ctx, hat, cx, cy, r, hue) {
  ctx.save();
  const top = cy - r * 0.42;
  if (hat === 'top') {
    ctx.fillStyle = '#241a2e';
    ctx.fillRect(cx - r * 0.42, top - r * 0.62, r * 0.84, r * 0.66);
    ctx.fillStyle = hue;
    ctx.fillRect(cx - r * 0.42, top - r * 0.16, r * 0.84, r * 0.14);
    ctx.fillStyle = '#241a2e';
    ctx.beginPath();
    ctx.ellipse(cx, top + r * 0.04, r * 0.72, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'crown') {
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.48, top + r * 0.08);
    ctx.lineTo(cx - r * 0.52, top - r * 0.42);
    ctx.lineTo(cx - r * 0.24, top - r * 0.14);
    ctx.lineTo(cx, top - r * 0.55);
    ctx.lineTo(cx + r * 0.24, top - r * 0.14);
    ctx.lineTo(cx + r * 0.52, top - r * 0.42);
    ctx.lineTo(cx + r * 0.48, top + r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.goldDeep;
    ctx.lineWidth = 2;
    ctx.stroke();
    for (const [dx, col] of [[-0.3, '#e4572e'], [0, '#2e86ab'], [0.3, '#9b7ede']]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx + dx * r, top - r * 0.02, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (hat === 'hood') {
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.02, r * 0.66, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(cx + r * 0.62, cy + r * 0.55, cx + r * 0.5, cy + r * 0.62);
    ctx.lineTo(cx + r * 0.44, cy - r * 0.1);
    ctx.arc(cx, cy + r * 0.05, r * 0.5, 0, Math.PI, true);
    ctx.lineTo(cx - r * 0.5, cy + r * 0.62);
    ctx.quadraticCurveTo(cx - r * 0.62, cy + r * 0.55, cx - r * 0.66, cy + r * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, top - r * 0.18, r * 0.3, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'veil') {
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.ellipse(cx, top - r * 0.05, r * 0.58, r * 0.34, -0.12, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(30,20,50,0.20)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.1, cy + r * 0.16, r * 0.44, r * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.arc(cx - r * 0.42, top - r * 0.3, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
    drawGlyph(ctx, 'moon', cx - r * 0.42, top - r * 0.3, r * 0.1, C.goldDeep);
  } else if (hat === 'tricorn') {
    ctx.fillStyle = '#2b2135';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.78, top + r * 0.1);
    ctx.quadraticCurveTo(cx - r * 0.4, top - r * 0.55, cx, top - r * 0.5);
    ctx.quadraticCurveTo(cx + r * 0.4, top - r * 0.55, cx + r * 0.78, top + r * 0.1);
    ctx.quadraticCurveTo(cx, top + r * 0.32, cx - r * 0.78, top + r * 0.1);
    ctx.fill();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = Math.max(2, r * 0.05);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.78, top + r * 0.1);
    ctx.quadraticCurveTo(cx, top + r * 0.32, cx + r * 0.78, top + r * 0.1);
    ctx.stroke();
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.arc(cx, top - r * 0.28, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else { // cap
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.ellipse(cx, top + r * 0.02, r * 0.55, r * 0.4, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.42, top + r * 0.06, r * 0.42, r * 0.1, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.goldBright;
    ctx.beginPath();
    ctx.arc(cx, top - r * 0.36, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHpBar(ctx, x, y, w, h, hp, maxHp, color = '#e4572e') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(233,185,73,0.6)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  const frac = clamp(maxHp > 0 ? hp / maxHp : 0, 0, 1);
  if (frac > 0) {
    ctx.save();
    roundRect(ctx, x + 2, y + 2, (w - 4) * frac, h - 4, (h - 4) / 2);
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, color);
    g.addColorStop(1, '#ffb35c');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
  label(ctx, `${Math.max(0, Math.ceil(hp))} / ${maxHp}`, x + w / 2, y + h / 2 + 1, Math.max(12, h * 0.62), '#ffffff', 'center', 900);
}

// Curved crossing arrow with a label chip midway.
export function drawArrow(ctx, x0, y0, x1, y1, bend, color, text) {
  const mx = (x0 + x1) / 2 + bend;
  const my = (y0 + y1) / 2;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.setLineDash([2, 11]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);
  const ang = Math.atan2(y1 - my, x1 - mx);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - Math.cos(ang - 0.42) * 22, y1 - Math.sin(ang - 0.42) * 22);
  ctx.lineTo(x1 - Math.cos(ang + 0.42) * 22, y1 - Math.sin(ang + 0.42) * 22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (text) {
    const lx = (x0 + 2 * mx + x1) / 4;
    const ly = (y0 + 2 * my + y1) / 4;
    ctx.save();
    ctx.font = `900 14px ${FONT.body}`;
    const tw = ctx.measureText(text).width + 22;
    roundRect(ctx, lx - tw / 2, ly - 14, tw, 28, 14);
    ctx.fillStyle = 'rgba(4,26,19,0.9)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    label(ctx, text, lx, ly + 1, 14, '#ffffff', 'center', 900);
  }
}

export function drawStar(ctx, cx, cy, r, filled = true, rot = -Math.PI / 2) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = rot + (i / 10) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.46;
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (filled) {
    const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    g.addColorStop(0, '#fff3c4');
    g.addColorStop(0.6, C.gold);
    g.addColorStop(1, C.goldDeep);
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(233,185,73,0.7)';
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.strokeStyle = C.goldDeep;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(233,185,73,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawButton(ctx, x, y, w, h, text, opts = {}) {
  const primary = opts.primary !== false;
  ctx.save();
  ctx.shadowColor = C.shadow;
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  roundRect(ctx, x, y, w, h, h / 2.6);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (primary) {
    g.addColorStop(0, '#ffd977');
    g.addColorStop(0.55, C.gold);
    g.addColorStop(1, '#c08a1e');
  } else {
    g.addColorStop(0, '#175c44');
    g.addColorStop(1, '#0a3d2c');
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, h / 2.6);
  ctx.strokeStyle = primary ? '#7a5a12' : C.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 1, opts.size || 21, primary ? '#3a2a08' : C.cream, 'center', 900);
  if (opts.sub) label(ctx, opts.sub, x + w / 2, y + h + 16, 13.5, C.creamDim, 'center', 700);
}

export function drawEnergyGems(ctx, x, y, energy, maxEnergy) {
  for (let i = 0; i < maxEnergy; i++) {
    const cx = x + i * 34;
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(Math.PI / 4);
    const s = 11;
    roundRect(ctx, -s, -s, s * 2, s * 2, 4);
    if (i < energy) {
      const g = ctx.createLinearGradient(-s, -s, s, s);
      g.addColorStop(0, '#bfe9ff');
      g.addColorStop(1, '#2e86ab');
      ctx.fillStyle = g;
      ctx.shadowColor = 'rgba(79,179,217,0.8)';
      ctx.shadowBlur = 10;
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }
}

export { panel, goldText, label, wrapText };
