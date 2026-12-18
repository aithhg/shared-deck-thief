// codex.js — the rival map (12 rivals, 3 acts), the relic & contract
// codex (36 + 18), and the victory / defeat ceremonies.
import { PAL, FONT, panel, goldText, label, roundRect } from './palette.js';
import { SUITS, drawSuitGlyph } from './cards.js';
import { RIVALS, RELICS, CONTRACTS } from './rivals.js';
import { drawPortrait, drawStar, W, H } from './table.js';

export function rivalNodePos(i) {
  // A winding thief's path across three acts.
  const col = i % 4;
  const row = Math.floor(i / 4);
  const x = 178 + col * 198 + (row % 2 ? 34 : 0);
  const y = 190 + row * 185 + (col % 2 ? 26 : -14);
  return { x, y };
}

export function drawMap(ctx, state, time) {
  goldText(ctx, 'THE THIEF’S ROAD', W / 2, 78, 46);
  label(ctx, '12 RIVALS · 3 ACTS · every card you play enters their hand next turn',
    W / 2, 116, 18, PAL.textDim);

  // Winding path.
  ctx.save();
  ctx.strokeStyle = 'rgba(217,180,91,0.55)';
  ctx.lineWidth = 5;
  ctx.setLineDash([2, 14]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < RIVALS.length; i++) {
    const p = rivalNodePos(i);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else {
      const prev = rivalNodePos(i - 1);
      ctx.quadraticCurveTo((prev.x + p.x) / 2, (prev.y + p.y) / 2 - 46, p.x, p.y);
    }
  }
  ctx.stroke();
  ctx.restore();

  for (let act = 0; act < 3; act++) {
    label(ctx, `ACT ${['I', 'II', 'III'][act]}`, 84, 190 + act * 185, 19, PAL.goldBright);
  }

  RIVALS.forEach((rival, i) => {
    const p = rivalNodePos(i);
    const defeated = i < state.rivalIndex;
    const active = i === state.rivalIndex;
    drawPortrait(ctx, rival, p.x, p.y, active ? 56 : 47, { defeated, active });
    label(ctx, rival.name, p.x, p.y + 74, active ? 17 : 15,
      active ? PAL.goldBright : PAL.text);
    label(ctx, `${rival.hp} HP · ${rival.trait}`, p.x, p.y + 94, 12.5, PAL.textDim);
  });

  // Codex strip: suits, relics, contracts at a glance.
  panel(ctx, 968, 150, 264, 500);
  goldText(ctx, 'CODEX', 1100, 182, 30);
  SUITS.forEach((suit, i) => {
    const y = 222 + i * 44;
    drawSuitGlyph(ctx, suit.shape, 1006, y, 15, suit.colour);
    label(ctx, suit.name, 1032, y - 8, 15, PAL.text, 'left');
    label(ctx, suit.blurb, 1032, y + 11, 11.5, PAL.textDim, 'left', '600');
  });
  label(ctx, `36 RELICS to collect`, 1100, 510, 17, PAL.goldBright);
  label(ctx, `18 CONTRACTS to fulfil`, 1100, 538, 17, PAL.goldBright);
  label(ctx, `You hold ${state.relics.length} relics · ${state.gold} gold`,
    1100, 570, 14, PAL.textDim);
  label(ctx, 'Click a rival or press ENTER to duel', W / 2 - 120, 742, 17, PAL.textDim);
}

export function drawCodex(ctx, state) {
  panel(ctx, 90, 70, 1100, 660);
  goldText(ctx, 'THIEF’S CODEX', W / 2, 116, 42);
  label(ctx, '72 cards · 6 suits · 36 relics · 18 contracts', W / 2, 152, 18, PAL.textDim);

  SUITS.forEach((suit, i) => {
    const x = 150 + (i % 3) * 350;
    const y = 205 + Math.floor(i / 3) * 92;
    drawSuitGlyph(ctx, suit.shape, x, y, 24, suit.colour);
    label(ctx, `${suit.name} — ${suit.verb}`, x + 42, y - 12, 19, PAL.text, 'left');
    label(ctx, suit.blurb, x + 42, y + 14, 14, PAL.textDim, 'left', '600');
  });

  goldText(ctx, '36 RELICS', 330, 420, 28);
  RELICS.forEach((relic, i) => {
    const x = 140 + (i % 3) * 128;
    const y = 458 + Math.floor(i / 3) * 21;
    const owned = state.relics.some((r) => r.name === relic.name);
    label(ctx, owned ? '◆' : '◇', x, y, 13, owned ? PAL.goldBright : PAL.textDim, 'left');
    label(ctx, relic.name, x + 20, y, 12.5, owned ? PAL.text : PAL.textDim, 'left', '600');
  });

  goldText(ctx, '18 CONTRACTS', 920, 420, 28);
  CONTRACTS.forEach((contract, i) => {
    const x = 720 + (i % 2) * 215;
    const y = 458 + Math.floor(i / 2) * 27;
    label(ctx, '✦', x, y, 13, PAL.goldBright, 'left');
    label(ctx, contract.name, x + 20, y, 12.5, PAL.text, 'left', '600');
  });
  label(ctx, 'Press C or click to close', W / 2, 700, 15, PAL.textDim);
}

export function drawTrophy(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const grad = ctx.createLinearGradient(-70, -90, 70, 90);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(0.5, PAL.goldBright);
  grad.addColorStop(1, PAL.goldDark);
  ctx.fillStyle = grad;
  ctx.shadowColor = 'rgba(244,214,124,0.75)';
  ctx.shadowBlur = 34;
  ctx.beginPath();
  ctx.moveTo(-62, -86);
  ctx.lineTo(62, -86);
  ctx.bezierCurveTo(58, -18, 34, 22, 0, 30);
  ctx.bezierCurveTo(-34, 22, -58, -18, -62, -86);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 11;
  ctx.strokeStyle = PAL.gold;
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sx * 80, -46, 26, 36, sx * 0.18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = grad;
  ctx.fillRect(-13, 28, 26, 40);
  roundRect(ctx, -52, 66, 104, 20, 6);
  ctx.fill();
  drawSuitGlyph(ctx, 'key', 0, -42, 30, '#7d5a14');
  ctx.fillStyle = PAL.ruby;
  ctx.beginPath();
  ctx.arc(0, -42, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFinale(ctx, state, victory) {
  if (victory) {
    goldText(ctx, 'GRAND FINALE', W / 2, 104, 64);
    label(ctx, 'THE HOUSE IS ROBBED — every card came home to you',
      W / 2, 152, 22, PAL.text);
    drawTrophy(ctx, W / 2, 320, 1.25);
    for (let i = 0; i < 3; i++) {
      drawStar(ctx, W / 2 - 92 + i * 92, 486, 40, i < state.stars);
    }
    panel(ctx, 320, 540, 640, 140);
    label(ctx, `12 rivals robbed · best STEAL CHAIN ×${state.bestChain}`,
      W / 2, 576, 21, PAL.goldBright);
    label(ctx, `${state.gold} gold plundered · ${state.relics.length} relics · ${state.cardsStolen} cards stolen`,
      W / 2, 610, 18, PAL.text);
    label(ctx, `finished in ${state.turns} turns`, W / 2, 642, 16, PAL.textDim);
    label(ctx, 'Press ENTER to rob them all again', W / 2, 720, 18, PAL.textDim);
  } else {
    goldText(ctx, 'CAUGHT!', W / 2, 150, 72);
    label(ctx, 'The rival keeps your cards… this time.', W / 2, 212, 24, PAL.text);
    const rival = RIVALS[Math.min(state.rivalIndex, RIVALS.length - 1)];
    drawPortrait(ctx, rival, W / 2, 370, 96, { active: true });
    label(ctx, `${rival.name} wins the duel`, W / 2, 512, 26, PAL.goldBright);
    panel(ctx, 380, 552, 520, 104);
    label(ctx, `Rivals robbed: ${state.rivalIndex} / 12 · best chain ×${state.bestChain}`,
      W / 2, 588, 19, PAL.text);
    label(ctx, 'Tip: seal your strongest cards, or steal them back.',
      W / 2, 622, 16, PAL.textDim);
    label(ctx, 'Press ENTER to try the road again', W / 2, 712, 18, PAL.textDim);
  }
}

// Small defeat preview shown beside victory, so both endings are visible.
export function drawDefeatPreview(ctx, x, y) {
  panel(ctx, x, y, 230, 150, 14);
  label(ctx, 'DEFEAT', x + 115, y + 30, 22, PAL.rubyBright);
  label(ctx, 'CAUGHT!', x + 115, y + 62, 17, PAL.text);
  label(ctx, 'the rival keeps', x + 115, y + 90, 13, PAL.textDim, 'center', '600');
  label(ctx, 'your cards…', x + 115, y + 110, 13, PAL.textDim, 'center', '600');
  label(ctx, 'ENTER to retry', x + 115, y + 134, 12, PAL.goldBright);
}
