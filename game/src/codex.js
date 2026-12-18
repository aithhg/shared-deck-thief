// codex.js — the road map of 12 rivals, the suit/relic/contract codex,
// and the end-of-run ceremonies (trophy, victory, defeat).

import { C, FONT, goldText, label, panel, pill, roundRect, wrapText } from './palette.js';
import { SUITS, drawGlyph } from './cards.js';
import { ACTS, CONTRACTS, RELICS, RIVALS, SCALE } from './rivals.js';
import { drawPortrait, drawStar, drawTable } from './table.js';

// ---- 12-rival road map (left) + codex (right) ------------------------------
export function drawRivalsScreen(ctx, opts = {}) {
  const current = opts.current ?? 4;
  const beaten = opts.beaten ?? current;
  drawTable(ctx, opts.t || 0);
  goldText(ctx, 'THE ROAD OF TWELVE RIVALS', 640, 52, 44);
  label(ctx, 'One shared deck. Twelve thieves. Three acts. Every card you play comes back wearing their colours.',
    640, 90, 17, C.cream, 'center', 600);

  // Map panel.
  panel(ctx, 36, 116, 772, 596, 20);
  ACTS.forEach((act, ai) => {
    const bandY = 116 + ai * 196;
    const rowY = bandY + 92;
    label(ctx, act.name.toUpperCase(), 64, bandY + 24, 17, C.goldBright, 'left', 900);
    label(ctx, act.note, 780, bandY + 24, 13.5, C.creamDim, 'right', 600);
    // Winding road through this act's four rivals.
    ctx.save();
    ctx.strokeStyle = 'rgba(233,185,73,0.5)';
    ctx.lineWidth = 4;
    ctx.setLineDash([3, 10]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const nx = 140 + i * 188;
      const ny = rowY;
      if (i === 0) ctx.moveTo(nx, ny);
      else {
        const px = 140 + (i - 1) * 188;
        ctx.quadraticCurveTo((px + nx) / 2, rowY + (i % 2 ? 30 : -30), nx, ny);
      }
    }
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < 4; i++) {
      const idx = ai * 4 + i;
      const rival = RIVALS[idx];
      const nx = 140 + i * 188;
      const ny = rowY;
      const isCurrent = idx === current;
      const isBeaten = idx < beaten;
      if (isCurrent) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(nx, ny, 56, 0, Math.PI * 2);
        ctx.strokeStyle = C.goldBright;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 7]);
        ctx.stroke();
        ctx.restore();
      }
      drawPortrait(ctx, rival, nx, ny, 46, { ring: isCurrent ? C.goldBright : isBeaten ? C.poison : C.gold });
      if (isBeaten) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(nx + 36, ny - 36, 15, 0, Math.PI * 2);
        ctx.fillStyle = C.poison;
        ctx.fill();
        ctx.strokeStyle = '#2e5238';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(nx + 29, ny - 36);
        ctx.lineTo(nx + 34, ny - 30);
        ctx.lineTo(nx + 44, ny - 43);
        ctx.stroke();
        ctx.restore();
      }
      if (isCurrent) pill(ctx, 'NEXT', nx + 44, ny - 44, 12);
      label(ctx, `${idx + 1}. ${rival.name}`, nx, ny + 62, 15.5, isCurrent ? C.goldBright : C.cream, 'center', 800);
      label(ctx, `${rival.title} · ${rival.hp} HP`, nx, ny + 82, 12.5, C.creamDim, 'center', 600);
    }
  });

  drawCodexPanel(ctx, 832, 116, 412, 596);
  label(ctx, 'M — map   ·   C — codex   ·   ENTER — next duel', 640, 752, 15, C.creamDim, 'center', 700);
}

export function drawCodexPanel(ctx, x, y, w, h) {
  panel(ctx, x, y, w, h, 20);
  goldText(ctx, 'CODEX', x + w / 2, y + 34, 32);
  label(ctx, '72 CARDS · 12 RIVALS · 6 SUITS', x + w / 2, y + 62, 13, C.goldBright, 'center', 800);
  label(ctx, '36 RELICS · 18 CONTRACTS · 3 ACTS', x + w / 2, y + 82, 13, C.goldBright, 'center', 800);

  label(ctx, 'THE SIX SUITS', x + 26, y + 112, 15, C.goldBright, 'left', 900);
  SUITS.forEach((suit, i) => {
    const ry = y + 140 + i * 37;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 48, ry, 17, 0, Math.PI * 2);
    ctx.fillStyle = suit.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
    drawGlyph(ctx, suit.id, x + 48, ry, 11, '#ffffff');
    label(ctx, suit.name, x + 78, ry - 8, 16.5, C.cream, 'left', 900);
    label(ctx, suit.blurb, x + 78, ry + 11, 12.5, C.creamDim, 'left', 600);
  });

  const relicY = y + 376;
  label(ctx, '36 RELICS — steal one after every win', x + 26, relicY, 15, C.goldBright, 'left', 900);
  RELICS.slice(0, 4).forEach((relic, i) => {
    const ry = relicY + 28 + i * 26;
    drawStar(ctx, x + 40, ry, 9, true);
    label(ctx, relic.name, x + 60, ry, 14.5, C.cream, 'left', 800);
    label(ctx, relic.desc, x + w - 24, ry, 12.5, C.creamDim, 'right', 600);
  });

  const contractY = y + 516;
  label(ctx, '18 CONTRACTS — optional heists', x + 26, contractY, 15, C.goldBright, 'left', 900);
  CONTRACTS.slice(0, 2).forEach((contract, i) => {
    const ry = contractY + 27 + i * 24;
    drawGlyph(ctx, 'key', x + 40, ry, 9, C.goldBright);
    label(ctx, contract.name, x + 60, ry, 14.5, C.cream, 'left', 800);
    label(ctx, contract.reward, x + w - 24, ry, 12.5, C.goldBright, 'right', 700);
  });
}

// ---- Trophy -----------------------------------------------------------------
export function drawTrophy(ctx, cx, cy, s = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  // Glow.
  const glow = ctx.createRadialGradient(0, -10, 10, 0, -10, 190);
  glow.addColorStop(0, 'rgba(255,217,119,0.5)');
  glow.addColorStop(1, 'rgba(255,217,119,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -10, 190, 0, Math.PI * 2);
  ctx.fill();
  // Handles: full rings behind the cup, so both ears read clearly.
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 13;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 98, -58, 40, 54, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Cup body.
  const cup = ctx.createLinearGradient(-90, -130, 90, 60);
  cup.addColorStop(0, '#fff3c4');
  cup.addColorStop(0.45, C.goldBright);
  cup.addColorStop(0.8, C.gold);
  cup.addColorStop(1, C.goldDeep);
  ctx.fillStyle = cup;
  ctx.beginPath();
  ctx.moveTo(-92, -132);
  ctx.lineTo(92, -132);
  ctx.bezierCurveTo(92, -30, 58, 34, 0, 44);
  ctx.bezierCurveTo(-58, 34, -92, -30, -92, -132);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.goldDeep;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Rim + engraved key.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(0, -132, 96, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.goldDeep;
  ctx.stroke();
  drawGlyph(ctx, 'key', 0, -62, 34, C.goldDeep);
  label(ctx, 'FIRST THIEF', 0, 8, 17, '#6e4d0e', 'center', 900);
  // Stem + base.
  ctx.fillStyle = C.gold;
  ctx.fillRect(-15, 44, 30, 42);
  ctx.beginPath();
  ctx.ellipse(0, 92, 58, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  roundRect(ctx, -98, 100, 196, 30, 8);
  ctx.fillStyle = '#3a2a3f';
  ctx.fill();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  label(ctx, 'SHARED DECK THIEF', 0, 116, 15, C.goldBright, 'center', 900);
  ctx.restore();
}

// ---- Victory / finale ---------------------------------------------------------
export function drawVictory(ctx, stats, t = 0) {
  drawTable(ctx, t);
  goldText(ctx, 'GRAND FINALE', 640, 74, 76);
  label(ctx, 'Aurelia bows. The one shared deck is yours — all 72 cards, every last stolen one.',
    640, 126, 19, C.cream, 'center', 600);
  pill(ctx, SCALE, 640, 160, 14.5);

  drawTrophy(ctx, 330, 420, 1.06);
  // Three stars above the trophy.
  drawStar(ctx, 238, 238, 30, stats.stars >= 1);
  drawStar(ctx, 330, 212, 40, stats.stars >= 2);
  drawStar(ctx, 422, 238, 30, stats.stars >= 3);
  label(ctx, 'CHAMPION OF THE MIDNIGHT TABLE', 330, 612, 16, C.goldBright, 'center', 900);

  // Stats panel.
  panel(ctx, 620, 196, 600, 330, 20);
  goldText(ctx, 'THE HEIST, BY THE NUMBERS', 920, 234, 27);
  const rows = [
    ['Rivals out-thieved', `${stats.rivalsBeaten} / 12`],
    ['Gold plundered', `${stats.gold}`],
    ['Cards played into rival hands', `${stats.cardsPlayed}`],
    ['Cards stolen back', `${stats.stolen}`],
    ['Best STEAL CHAIN', `×${stats.bestChain}`],
    ['Relics claimed', `${stats.relics.length} / 36`],
    ['Total turns', `${stats.turns}`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = 282 + i * 34;
    label(ctx, k, 656, ry, 17, C.creamDim, 'left', 600);
    label(ctx, v, 1184, ry, 19, C.goldBright, 'right', 900);
    if (i < rows.length - 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(233,185,73,0.18)';
      ctx.beginPath();
      ctx.moveTo(656, ry + 17);
      ctx.lineTo(1184, ry + 17);
      ctx.stroke();
      ctx.restore();
    }
  });

  // Relic ribbon.
  if (stats.relics.length) {
    label(ctx, 'YOUR RELICS', 920, 552, 14, C.goldBright, 'center', 900);
    const names = stats.relics.slice(0, 6);
    names.forEach((name, i) => {
      const cx = 920 + (i - (names.length - 1) / 2) * 108;
      drawStar(ctx, cx, 584, 13, true);
      wrapText(ctx, name, cx, 612, 102, 15, 12, C.cream, 'center', 700);
    });
  }

  drawDefeatPreview(ctx, 866, 648, 354, 118, RIVALS[11]);
  label(ctx, 'ENTER — play again', 330, 700, 16, C.creamDim, 'center', 700);
}

// Small "the road not taken" card shown on the finale screen.
export function drawDefeatPreview(ctx, x, y, w, h, rival) {
  panel(ctx, x, y, w, h, 16, 'rgba(30, 10, 14, 0.85)');
  drawPortrait(ctx, rival, x + 52, y + h / 2, 38, { ring: '#8a4a5a' });
  label(ctx, 'IF YOU HAD FALLEN…', x + 104, y + 30, 13, '#ff9db0', 'left', 900);
  label(ctx, 'Aurelia keeps the deck.', x + 104, y + 56, 16, C.cream, 'left', 800);
  wrapText(ctx, '“' + rival.quote + '”', x + 104, y + 84, w - 124, 17, 13, C.creamDim, 'left', 600);
}

// ---- Defeat -------------------------------------------------------------------
export function drawDefeat(ctx, info, t = 0) {
  drawTable(ctx, t);
  ctx.save();
  ctx.fillStyle = 'rgba(20, 4, 10, 0.45)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.restore();
  goldText(ctx, 'THE DECK REMEMBERS', 640, 110, 62);
  label(ctx, `Out-thieved by ${info.rival.name}, ${info.rival.title} — rival ${info.rivalIndex + 1} of 12.`,
    640, 162, 20, C.cream, 'center', 600);
  drawPortrait(ctx, info.rival, 640, 330, 104, { ring: '#ff9db0' });
  wrapText(ctx, '“' + info.rival.quote + '”', 640, 486, 760, 28, 21, C.goldBright, 'center', 700);
  panel(ctx, 390, 536, 500, 118, 18);
  const rows = [
    ['Rivals beaten', `${info.rivalsBeaten} / 12`],
    ['Gold plundered', `${info.gold}`],
    ['Best STEAL CHAIN', `×${info.bestChain}`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = 568 + i * 32;
    label(ctx, k, 426, ry, 16, C.creamDim, 'left', 600);
    label(ctx, v, 854, ry, 18, C.goldBright, 'right', 900);
  });
  label(ctx, 'Every card you played is in their hand now. ENTER — steal it all back', 640, 716, 17, C.cream, 'center', 700);
}

export { FONT };
