// main.js — SHARED DECK THIEF
// One 72-card deck feeds both duelists. Every card you play crosses
// into your rival's hand next turn; every card they play crosses into
// yours. Key cards are sealed and never cross. Moon cards steal.
// Build a STEAL CHAIN, feed them junk, keep the treasure.

import { C, FONT, clamp, goldText, label, panel, pill, roundRect, wrapText } from './palette.js';
import { SUITS, buildDeck, drawGlyph, findCard, mulberry32, shuffle, suitById } from './cards.js';
import { CONTRACTS, RELICS, RIVALS, SCALE } from './rivals.js';
import { Sfx } from './audio.js';
import { Particles } from './particles.js';
import { Feel } from './feel.js';
import {
  drawArrow, drawButton, drawCard, drawDeck, drawEnergyGems,
  drawHpBar, drawPortrait, drawStar, drawTable,
} from './table.js';
import { drawCodexPanel, drawDefeat, drawRivalsScreen, drawVictory } from './codex.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sfx = new Sfx();
const particles = new Particles();
const feel = new Feel();
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const G = {
  screen: 'title',
  rivalIndex: 0,
  beaten: 0,
  deck: [],
  discard: [],
  hand: [],
  rivalHand: [],
  toRival: [],
  toPlayer: [],
  player: { hp: 62, maxHp: 62, shield: 0, gold: 30, poison: 0 },
  rival: { hp: 34, maxHp: 34, shield: 0, poison: 0 },
  energy: 3,
  maxEnergy: 3,
  turn: 1,
  chain: 0,
  bestChain: 0,
  relics: [],
  relicChoices: [],
  stats: { cardsPlayed: 0, stolen: 0, goldPlundered: 0, turns: 0 },
  log: 'Feed them junk. Keep the treasure.',
  buttons: [],
  mouse: { x: -99, y: -99 },
  returnTo: 'title',
  revived: false,
};

const hasRelic = (name) => G.relics.some((r) => r.name === name);
const rivalDef = () => RIVALS[G.rivalIndex];

// ---------------------------------------------------------------- run setup
function newRun() {
  G.rivalIndex = 0;
  G.beaten = 0;
  G.player = { hp: 62, maxHp: 62, shield: 0, gold: 30, poison: 0 };
  G.relics = [];
  G.bestChain = 0;
  G.stats = { cardsPlayed: 0, stolen: 0, goldPlundered: 0, turns: 0 };
  G.revived = false;
  startDuel(0);
}

function startDuel(idx) {
  G.rivalIndex = idx;
  const def = rivalDef();
  G.deck = shuffle(buildDeck());
  G.discard = [];
  G.hand = [];
  G.rivalHand = [];
  G.toRival = [];
  G.toPlayer = [];
  G.rival = { hp: def.hp, maxHp: def.hp, shield: 0, poison: 0 };
  G.player.shield = hasRelic('Iron Corset') ? 12 : 0;
  G.player.poison = 0;
  G.maxEnergy = 3 + (hasRelic('Velvet Gloves') ? 1 : 0) + (hasRelic('Crown Jewels') ? 2 : 0);
  G.energy = G.maxEnergy;
  G.turn = 1;
  G.chain = 0;
  drawInto(G.hand, 5);
  drawInto(G.rivalHand, 5);
  if (hasRelic('The Ninth Window')) G.hand.push(findCard('moon', 12));
  G.screen = 'duel';
  G.log = `${def.name}: “${def.quote}”`;
  feel.showBanner(def.name.toUpperCase(), `${def.title} · Act ${def.act} of 3 · ${def.trait}`);
}

function drawInto(hand, n) {
  for (let i = 0; i < n; i++) {
    if (G.deck.length === 0) {
      if (G.discard.length === 0) return;
      G.deck = shuffle(G.discard);
      G.discard = [];
      G.log = 'The shared deck reshuffles its sealed and spent cards.';
    }
    if (hand.length >= 8) { G.discard.push(G.deck.pop()); continue; }
    hand.push(G.deck.pop());
  }
}

// ------------------------------------------------------------------- combat
function damageRival(amount, x = 210, y = 274) {
  let dmg = Math.max(0, Math.round(amount));
  const blocked = Math.min(G.rival.shield, dmg);
  G.rival.shield -= blocked;
  dmg -= blocked;
  G.rival.hp -= dmg;
  if (dmg > 0) feel.floater(`-${dmg}`, x, y, '#ffb35c', 40);
  if (blocked > 0) feel.floater(`BLOCKED ${blocked}`, x, y - 36, C.shield, 22);
  return dmg;
}

function damagePlayer(amount, x = 1130, y = 274) {
  let dmg = Math.max(0, Math.round(amount) - (hasRelic('Deadbolt Heart') ? 2 : 0));
  const blocked = Math.min(G.player.shield, dmg);
  G.player.shield -= blocked;
  dmg -= blocked;
  G.player.hp -= dmg;
  if (dmg > 0) {
    feel.floater(`-${dmg}`, x, y, '#ff8a5c', 38);
    feel.shake(7);
    feel.flash('#e4572e', 0.16);
    sfx.play('hurt');
  }
  if (blocked > 0) feel.floater(`BLOCKED ${blocked}`, x, y - 36, C.shield, 21);
  return dmg;
}

function applyForPlayer(card) {
  const p = card.power + (hasRelic('Aurelia’s Calling Card') ? 2 : 0);
  const rx = 210, ry = 274;
  switch (card.suit) {
    case 'ember': {
      damageRival(p + (hasRelic('Gilded Knuckles') ? 3 : 0), rx, ry);
      particles.burst(300, 160, '#e4572e', 26, 300);
      if (hasRelic('Ember Signet')) G.player.hp = Math.min(G.player.maxHp, G.player.hp + 1);
      break;
    }
    case 'tide': {
      const gain = p + (hasRelic('Harbour Lantern') ? 4 : 0);
      G.player.shield += gain;
      drawInto(G.hand, 1);
      feel.floater(`+${gain} SHIELD`, 950, 274, C.shield, 30);
      particles.burst(980, 350, C.shield, 18, 200);
      break;
    }
    case 'thorn': {
      const poison = Math.ceil(p / 2) + (hasRelic('Nightshade Vial') ? 2 : 0);
      G.rival.poison += poison;
      damageRival(Math.ceil(p / 3), rx, ry);
      feel.floater(`POISON +${poison}`, 360, 274, C.poison, 27);
      particles.burst(300, 160, C.poison, 20, 220);
      break;
    }
    case 'coin': {
      const gold = p + (hasRelic('Pearl Abacus') ? 4 : 0);
      G.player.gold += gold;
      G.stats.goldPlundered += gold;
      damageRival(Math.ceil(p / 2), rx, ry);
      feel.floater(`+${gold} GOLD`, 950, 274, C.goldBright, 32);
      particles.coins(950, 274, 16);
      break;
    }
    case 'moon': {
      damageRival(Math.ceil(p / 2) + (hasRelic('Moonlit Hook') ? 4 : 0), rx, ry);
      stealFromRival();
      if (hasRelic('Eclipse Lens')) stealFromRival();
      particles.sparks(640, 180, C.violet, 16);
      break;
    }
    case 'key': {
      damageRival(p + (hasRelic('Master Keyring') ? 5 : 0), rx, ry);
      if (hasRelic('Wax & Ribbon')) G.energy = Math.min(G.maxEnergy + 2, G.energy + 1);
      feel.floater('SEALED — NEVER CROSSES', 640, 232, '#ff9db0', 26);
      particles.sparks(640, 330, '#ff9db0', 14);
      break;
    }
    default: break;
  }
}

function stealFromRival() {
  if (G.rivalHand.length === 0) return;
  let best = 0;
  G.rivalHand.forEach((c, i) => { if (c.power > G.rivalHand[best].power) best = i; });
  const [stolen] = G.rivalHand.splice(best, 1);
  if (G.hand.length < 8) G.hand.push(stolen);
  else G.discard.push(stolen);
  G.stats.stolen += 1;
  feel.floater(`STOLEN: ${stolen.name.toUpperCase()}`, 640, 232, C.violet, 27);
  feel.fly(stolen, 640, 170, 640, 620, 0.7);
}

function playCard(index) {
  if (G.screen !== 'duel') return;
  const card = G.hand[index];
  if (!card) return;
  const freeFirst = hasRelic('Cat Burglar Boots') && G.chain === 0;
  const cost = freeFirst ? 0 : card.cost;
  if (cost > G.energy) {
    feel.floater('NOT ENOUGH ENERGY', 640, 500, '#ff8a5c', 26);
    sfx.play('click');
    return;
  }
  G.hand.splice(index, 1);
  G.energy -= cost;
  G.chain += 1;
  G.bestChain = Math.max(G.bestChain, G.chain);
  G.stats.cardsPlayed += 1;
  sfx.play(card.suit);
  const hx = 150 + index * 150 + 69;
  applyForPlayer(card);
  if (G.chain >= 3) {
    const bonus = G.chain + (hasRelic('Loaded Sleeve') ? 2 : 0);
    damageRival(bonus, 640, 150);
    feel.floater(`STEAL CHAIN ×${G.chain}  +${bonus}`, 640, 274, C.goldBright, G.chain >= 5 ? 46 : 34);
    sfx.play('chain');
    particles.sparks(640, 262, C.goldBright, 18);
  }
  if (card.sealed || (hasRelic('Sealed Confession') && G.chain === 1)) {
    G.discard.push(card);
    G.log = `${card.name} is sealed away — the rival never touches it.`;
  } else {
    G.toRival.push(card);
    feel.fly(card, hx, 600, 420 + G.toRival.length * 62, 360, 0.6);
    G.log = `${card.name} crosses — next turn it sits in ${rivalDef().name}’s hand.`;
  }
  if (G.rival.hp <= 0) winDuel();
}

function applyForRival(card) {
  const p = card.power;
  switch (card.suit) {
    case 'ember': damagePlayer(p); particles.burst(980, 360, '#e4572e', 18, 240); break;
    case 'tide': G.rival.shield += p; drawInto(G.rivalHand, 1); feel.floater(`RIVAL +${p} SHIELD`, 330, 274, C.shield, 24); break;
    case 'thorn': {
      const poison = Math.ceil(p / 2);
      G.player.poison += poison;
      damagePlayer(Math.ceil(p / 3));
      feel.floater(`YOU ARE POISONED +${poison}`, 860, 274, C.poison, 24);
      break;
    }
    case 'coin': {
      const taken = Math.min(G.player.gold, p);
      G.player.gold -= taken;
      damagePlayer(Math.ceil(p / 2));
      feel.floater(`-${taken} GOLD STOLEN`, 950, 274, C.goldBright, 26);
      break;
    }
    case 'moon': {
      damagePlayer(Math.ceil(p / 2));
      if (G.hand.length) {
        let best = 0;
        G.hand.forEach((c, i) => { if (c.power > G.hand[best].power) best = i; });
        const [stolen] = G.hand.splice(best, 1);
        G.rivalHand.push(stolen);
        feel.floater(`THEY STOLE ${stolen.name.toUpperCase()}`, 640, 232, C.violet, 25);
        feel.fly(stolen, 640, 620, 640, 170, 0.7);
      }
      break;
    }
    case 'key': damagePlayer(p); feel.floater('SEALED AGAINST YOU', 640, 232, '#ff9db0', 24); break;
    default: break;
  }
}

function endTurn() {
  if (G.screen !== 'duel') return;
  sfx.play('draw');
  // Poison ticks on the rival first.
  if (G.rival.poison > 0) {
    const tick = G.rival.poison * (hasRelic('Briar Crown') ? 2 : 1);
    G.rival.hp -= tick;
    feel.floater(`POISON -${tick}`, 210, 274, C.poison, 34);
    G.rival.poison = Math.max(0, G.rival.poison - 1);
    if (G.rival.hp <= 0) { winDuel(); return; }
  }
  // The rival plays from the hand you can see — including your gifts.
  let rivalEnergy = rivalDef().energy;
  let plays = 0;
  while (plays < 3) {
    const affordable = G.rivalHand
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => c.cost <= rivalEnergy)
      .sort((a, b) => b.c.power - a.c.power);
    if (!affordable.length) break;
    const pick = affordable[0];
    const [card] = G.rivalHand.splice(pick.i, 1);
    rivalEnergy -= card.cost;
    plays += 1;
    sfx.play(card.suit);
    applyForRival(card);
    if (card.sealed) G.discard.push(card);
    else {
      G.toPlayer.push(card);
      feel.fly(card, 640, 170, 420 + G.toPlayer.length * 62, 445, 0.6);
    }
    if (G.player.hp <= 0) { loseDuel(); return; }
  }
  // THE CROSSING: trays swap into the other hand.
  const crossedToRival = G.toRival.length;
  const crossedToYou = G.toPlayer.length;
  for (const c of G.toRival) (G.rivalHand.length < 8 ? G.rivalHand : G.discard).push(c);
  for (const c of G.toPlayer) (G.hand.length < 8 ? G.hand : G.discard).push(c);
  G.toRival = [];
  G.toPlayer = [];
  if (crossedToRival || crossedToYou) {
    feel.showBanner('THE CROSSING', `${crossedToRival} of your cards enter their hand · ${crossedToYou} of theirs enter yours`);
  }
  // Poison ticks on you, then a fresh turn.
  if (G.player.poison > 0) {
    G.player.hp -= G.player.poison;
    feel.floater(`POISON -${G.player.poison}`, 1130, 274, C.poison, 30);
    G.player.poison = Math.max(0, G.player.poison - 1);
    if (G.player.hp <= 0) { loseDuel(); return; }
  }
  drawInto(G.hand, Math.max(0, 5 - G.hand.length) + (hasRelic('Second Pocket') ? 1 : 0));
  drawInto(G.rivalHand, Math.max(0, 5 - G.rivalHand.length));
  G.maxEnergy = 3 + (hasRelic('Velvet Gloves') ? 1 : 0) + (hasRelic('Crown Jewels') ? 2 : 0)
    + (hasRelic('Dragon’s Receipt') && G.player.gold >= 50 ? 1 : 0);
  G.energy = G.maxEnergy;
  G.chain = 0;
  G.turn += 1;
  G.stats.turns += 1;
  G.log = `Turn ${G.turn}. Their old cards are in your hand now — spend them wisely.`;
}

function winDuel() {
  G.beaten = Math.max(G.beaten, G.rivalIndex + 1);
  const spoils = 18 + G.rivalIndex * 4 + (hasRelic('Thief’s Ledger') ? 25 : 0);
  G.player.gold += spoils;
  G.stats.goldPlundered += spoils;
  if (hasRelic('Cinder Heart')) G.player.hp = Math.min(G.player.maxHp, G.player.hp + 10);
  sfx.play('win');
  particles.coins(640, 300, 30);
  particles.burst(640, 300, C.goldBright, 36, 360);
  if (G.rivalIndex >= RIVALS.length - 1) {
    G.screen = 'win';
    particles.confetti(mulberry32(20261218));
    return;
  }
  const pool = RELICS.filter((r) => !hasRelic(r.name));
  G.relicChoices = shuffle(pool).slice(0, 3);
  G.screen = 'relic';
}

function loseDuel() {
  if (hasRelic('Phoenix Feather') && !G.revived) {
    G.revived = true;
    G.player.hp = 20;
    feel.showBanner('PHOENIX FEATHER', 'You rise at 20 HP. The deck is not done with you.');
    sfx.play('win');
    return;
  }
  G.player.hp = Math.max(0, G.player.hp);
  G.screen = 'lose';
  sfx.play('lose');
}

function chooseRelic(i) {
  const relic = G.relicChoices[i];
  if (!relic) return;
  G.relics.push(relic);
  if (relic.name === 'Vault Map') { G.player.maxHp += 20; G.player.hp += 20; }
  if (relic.name === 'Crown Jewels') { G.player.maxHp = Math.max(20, G.player.maxHp - 10); }
  sfx.play('coin');
  startDuel(G.rivalIndex + 1);
}

// ------------------------------------------------------------------- drawing
function addButton(x, y, w, h, text, action, opts = {}) {
  if (!opts.invisible) drawButton(ctx, x, y, w, h, text, opts);
  G.buttons.push({ x, y, w, h, action });
}

function drawTitle(t) {
  drawTable(ctx, t);
  goldText(ctx, 'SHARED DECK THIEF', 640, 72, 82);
  label(ctx, 'Every card you play enters your rival’s hand next turn.', 640, 130, 28, C.cream, 'center', 700);
  pill(ctx, SCALE, 640, 170, 16);

  label(ctx, 'RIVAL HAND — FACE UP, STEAL FROM IT', 64, 214, 15, C.goldBright, 'left', 900);
  G.rivalHand.slice(0, 5).forEach((card, i) => {
    drawCard(ctx, card, 64 + i * 124, 230, 114, 158, { tag: i === 1 ? 'STEAL THIS' : null });
  });
  drawDeck(ctx, 716, 230, 114, 158, G.deck.length || 72, t);
  label(ctx, 'ONE DECK', 773, 406, 13, C.creamDim, 'center', 800);
  drawPortrait(ctx, RIVALS[11], 1046, 312, 78);
  label(ctx, 'Aurelia, First Thief', 1046, 410, 19, C.cream, 'center', 900);
  label(ctx, 'Final rival · 124 HP · Act III', 1046, 434, 14, C.creamDim, 'center', 600);

  panel(ctx, 64, 414, 596, 108, 16);
  label(ctx, 'HOW THE HEIST WORKS', 88, 440, 15, C.goldBright, 'left', 900);
  const lines = [
    '1 · Play cards — they cross into the rival hand next turn.',
    '2 · Their plays cross into yours. Feed junk, keep treasure.',
    '3 · Key cards seal shut. Moon cards steal. Chain for bonus.',
  ];
  lines.forEach((ln, i) => label(ctx, ln, 88, 468 + i * 24, 16, C.cream, 'left', 600));

  drawArrow(ctx, 688, 512, 688, 402, -38, C.goldBright, 'CROSSES');
  drawArrow(ctx, 806, 402, 806, 512, 18, C.violet, 'CROSSES BACK');

  addButton(892, 452, 324, 64, 'PLAY — STEAL THE DECK', () => { sfx.play('play'); newRun(); }, { size: 20 });
  addButton(892, 530, 156, 44, 'RIVAL MAP', () => { G.screen = 'map'; G.returnTo = 'title'; }, { primary: false, size: 16 });
  addButton(1060, 530, 156, 44, 'CODEX', () => { G.screen = 'codex'; G.returnTo = 'title'; }, { primary: false, size: 16 });

  label(ctx, 'YOUR HAND', 64, 536, 15, C.goldBright, 'left', 900);
  G.hand.slice(0, 5).forEach((card, i) => {
    const lift = G.mouse.x > 64 + i * 150 && G.mouse.x < 64 + i * 150 + 138
      && G.mouse.y > 552 && G.mouse.y < 744 ? -12 : 0;
    drawCard(ctx, card, 64 + i * 150, 552 + lift, 138, 192, {
      tag: card.sealed ? 'SEALED' : card.suit === 'moon' ? 'STEALS' : null,
    });
  });

  panel(ctx, 892, 592, 324, 132, 16);
  label(ctx, 'SIX SUITS, ONE DECK', 1054, 618, 14, C.goldBright, 'center', 900);
  SUITS.forEach((suit, i) => {
    const cx = 932 + i * 49;
    drawGlyph(ctx, suit.id, cx, 656, 16, suit.color);
    label(ctx, suit.name, cx, 690, 11.5, C.cream, 'center', 700);
  });
  label(ctx, 'Click or press ENTER to begin', 1054, 714, 12.5, C.creamDim, 'center', 600);
}

// Tray mini-cards: suit band, big rank, glyph — legible at a glance,
// unlike a full card shrunk to postage-stamp size.
function drawMiniCard(card, x, y, w, h) {
  const suit = suitById(card.suit);
  ctx.save();
  ctx.shadowColor = C.shadow;
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 9);
  ctx.fillStyle = C.ivory;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, 9);
  ctx.strokeStyle = suit.dark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, x + 3, y + 3, w - 6, h * 0.34, 7);
  ctx.clip();
  ctx.fillStyle = suit.color;
  ctx.fillRect(x, y, w, h * 0.36);
  ctx.restore();
  label(ctx, String(card.rank), x + w / 2, y + h * 0.19, 21, '#fff8e6', 'center', 900);
  drawGlyph(ctx, card.suit, x + w / 2, y + h * 0.62, 15, suit.color);
  label(ctx, suit.name.toUpperCase(), x + w / 2, y + h * 0.88, 10, suit.dark, 'center', 900);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 3, y + 2, 11, 0, Math.PI * 2);
  ctx.fillStyle = card.cost === 0 ? '#5a9367' : '#274b73';
  ctx.fill();
  ctx.strokeStyle = C.goldBright;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
  label(ctx, String(card.cost), x + 3, y + 3, 13, '#ffffff', 'center', 900);
}

function trayRow(cards, x, y, emptyText) {
  if (!cards.length) {
    label(ctx, emptyText, x + 250, y + 38, 14.5, 'rgba(253,246,227,0.5)', 'center', 600);
    return;
  }
  cards.slice(0, 6).forEach((card, i) => {
    drawMiniCard(card, x + i * 68, y, 58, 76);
  });
  if (cards.length > 6) label(ctx, `+${cards.length - 6}`, x + 6 * 68 + 10, y + 38, 17, C.goldBright, 'left', 900);
}

function drawDuel(t) {
  drawTable(ctx, t);
  const def = rivalDef();

  // Top bar: rival identity + HP, act, your purse.
  panel(ctx, 36, 12, 1208, 76, 18);
  drawPortrait(ctx, def, 82, 50, 33);
  label(ctx, `${def.name} — ${def.title}`, 128, 36, 20, C.cream, 'left', 900);
  drawHpBar(ctx, 128, 52, 360, 22, G.rival.hp, G.rival.maxHp, '#e4572e');
  label(ctx, `ACT ${def.act} · RIVAL ${G.rivalIndex + 1} OF 12 · TURN ${G.turn}`, 640, 36, 15, C.goldBright, 'center', 900);
  label(ctx, def.trait, 640, 62, 14, C.creamDim, 'center', 600);
  drawGlyph(ctx, 'coin', 1010, 50, 17, C.goldBright);
  label(ctx, `${G.player.gold} GOLD`, 1038, 50, 21, C.goldBright, 'left', 900);
  label(ctx, `${G.relics.length} RELICS`, 1216, 50, 15, C.creamDim, 'right', 800);

  // Rival hand, face up.
  panel(ctx, 36, 100, 196, 150, 16);
  label(ctx, 'RIVAL STATUS', 134, 124, 13, C.goldBright, 'center', 900);
  label(ctx, `Shield ${G.rival.shield}`, 134, 152, 16, C.shield, 'center', 800);
  label(ctx, `Poison ${G.rival.poison}`, 134, 178, 16, C.poison, 'center', 800);
  const intent = G.rivalHand.slice().sort((a, b) => b.power - a.power)
    .slice(0, 2).reduce((sum, c) => sum + Math.ceil(c.power / 2), 0);
  label(ctx, `Intent ≈ ${intent} dmg`, 134, 206, 14, '#ff8a5c', 'center', 700);
  label(ctx, 'RIVAL HAND — FACE UP', 640, 108, 14, C.goldBright, 'center', 900);
  G.rivalHand.slice(0, 7).forEach((card, i) => {
    const total = Math.min(G.rivalHand.length, 7);
    const x = 640 - (total * 112 - 12) / 2 + i * 112;
    drawCard(ctx, card, x, 126, 100, 132, { tag: card.power >= 11 ? 'STEAL?' : null });
  });
  panel(ctx, 1048, 100, 196, 150, 16);
  label(ctx, 'THE RULE', 1146, 124, 13, C.goldBright, 'center', 900);
  wrapText(ctx, 'What you play becomes theirs. What they play becomes yours.',
    1146, 158, 168, 21, 14.5, C.cream, 'center', 600);
  label(ctx, 'Key = sealed', 1146, 222, 13.5, '#ff9db0', 'center', 800);

  // Chain strip.
  if (G.chain >= 2) {
    goldText(ctx, `STEAL CHAIN ×${G.chain}`, 640, 274, G.chain >= 5 ? 44 : 34);
  } else {
    label(ctx, G.log, 640, 274, 16, C.cream, 'center', 600);
  }

  // Middle: shared deck, crossing trays, your status.
  drawDeck(ctx, 56, 308, 108, 150, G.deck.length, t);
  label(ctx, 'SHARED DECK', 110, 476, 13, C.goldBright, 'center', 900);
  label(ctx, `${G.discard.length} sealed/spent`, 110, 496, 12, C.creamDim, 'center', 600);

  panel(ctx, 196, 292, 556, 232, 18);
  label(ctx, 'CROSSING TO RIVAL → their hand next turn', 224, 318, 15, C.goldBright, 'left', 900);
  trayRow(G.toRival, 224, 332, 'Nothing crossing yet — play a card and it becomes theirs.');
  if (G.toRival.length && G.toRival.length <= 3) drawArrow(ctx, 452, 370, 712, 370, 0, C.goldBright, 'FEED THEM JUNK');
  label(ctx, 'CROSSING TO YOU ← your hand next turn', 224, 428, 15, '#c4b2f2', 'left', 900);
  trayRow(G.toPlayer, 224, 442, 'Their plays will land here, then join your hand.');
  if (G.toPlayer.length && G.toPlayer.length <= 3) drawArrow(ctx, 712, 480, 452, 480, 0, C.violet, 'SPEND THEIRS');

  panel(ctx, 784, 292, 460, 232, 18);
  label(ctx, 'YOU — THE SHARED DECK THIEF', 1014, 318, 15, C.goldBright, 'center', 900);
  drawHpBar(ctx, 816, 336, 396, 24, G.player.hp, G.player.maxHp, '#5a9367');
  label(ctx, `Shield ${G.player.shield}`, 880, 386, 16, C.shield, 'center', 800);
  label(ctx, `Poison ${G.player.poison}`, 1014, 386, 16, C.poison, 'center', 800);
  label(ctx, `Chain ×${G.chain}`, 1148, 386, 16, C.goldBright, 'center', 900);
  label(ctx, 'ENERGY', 816, 424, 13, C.creamDim, 'left', 900);
  drawEnergyGems(ctx, 916, 424, G.energy, Math.max(G.maxEnergy, G.energy));
  addButton(816, 452, 396, 52, 'END TURN  (E) — LET THEM PLAY', endTurn, { size: 18 });

  // Your hand — big cards while it fits, compact when it swells.
  label(ctx, 'YOUR HAND — click a card or press 1–5', 110, 540, 14, C.goldBright, 'left', 900);
  label(ctx, 'S sort · M map · C codex', 1010, 540, 13.5, C.creamDim, 'right', 700);
  const big = G.hand.length <= 5;
  const cw = big ? 132 : 104;
  const ch = big ? 184 : 146;
  const spacing = big ? 144 : 112;
  G.hand.slice(0, 8).forEach((card, i) => {
    const x = 110 + i * spacing;
    const playable = card.cost <= G.energy;
    const hover = G.mouse.x > x && G.mouse.x < x + cw && G.mouse.y > 552 && G.mouse.y < 552 + ch;
    const lift = hover && playable ? -14 : 0;
    drawCard(ctx, card, x, 552 + lift, cw, ch, {
      dim: !playable,
      glow: playable && hover,
    });
    // Key-number badge in the card's bottom-left corner.
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 17, 552 + lift + ch - 17, 13, 0, Math.PI * 2);
    ctx.fillStyle = C.gold;
    ctx.fill();
    ctx.strokeStyle = C.goldDeep;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    label(ctx, String(i + 1), x + 17, 552 + lift + ch - 16, 14, '#3a2a08', 'center', 900);
    addButton(x, 552, cw, ch, '', () => playCard(i), { invisible: true });
  });
  label(ctx, 'Feed them junk. Keep the treasure. Seal what must never cross.',
    560, 762, 14.5, C.creamDim, 'center', 600);

  panel(ctx, 1050, 552, 194, 184, 16);
  label(ctx, 'BEST CHAIN', 1147, 592, 13, C.goldBright, 'center', 900);
  goldText(ctx, `×${Math.max(G.bestChain, G.chain)}`, 1147, 642, 52);
  label(ctx, `${G.stats.stolen} cards stolen`, 1147, 692, 14, C.cream, 'center', 700);
  label(ctx, `${G.relics.length} relics carried`, 1147, 716, 13, C.creamDim, 'center', 600);
}

function drawRelicChoice(t) {
  drawTable(ctx, t);
  const def = rivalDef();
  goldText(ctx, 'RIVAL OUT-THIEVED', 640, 84, 58);
  label(ctx, `${def.name} surrenders a relic. Choose one — ${11 - G.rivalIndex} rivals remain.`,
    640, 134, 19, C.cream, 'center', 600);
  drawPortrait(ctx, def, 640, 214, 52, { ring: C.poison });
  G.relicChoices.forEach((relic, i) => {
    const x = 170 + i * 330;
    panel(ctx, x, 292, 300, 330, 20);
    drawStar(ctx, x + 150, 356, 34, true);
    wrapText(ctx, relic.name, x + 150, 424, 260, 28, 24, C.goldBright, 'center', 900);
    wrapText(ctx, relic.desc, x + 150, 492, 248, 25, 18, C.cream, 'center', 600);
    pill(ctx, relic.tag.toUpperCase(), x + 150, 556, 13);
    addButton(x, 292, 300, 330, '', () => chooseRelic(i), { invisible: true });
    label(ctx, `Press ${i + 1} or click`, x + 150, 600, 14, C.creamDim, 'center', 700);
  });
  label(ctx, `HP ${Math.ceil(G.player.hp)}/${G.player.maxHp} · ${G.player.gold} gold · ${G.relics.length} relics carried`,
    640, 684, 16, C.creamDim, 'center', 700);
}

function drawCodexScreen(t) {
  drawTable(ctx, t);
  goldText(ctx, 'CODEX OF THIEVES', 640, 52, 44);
  panel(ctx, 48, 96, 340, 620, 18);
  label(ctx, '18 CONTRACTS', 218, 130, 17, C.goldBright, 'center', 900);
  CONTRACTS.slice(0, 9).forEach((contract, i) => {
    const y = 168 + i * 58;
    label(ctx, contract.name, 76, y, 16, C.cream, 'left', 800);
    label(ctx, contract.desc, 76, y + 22, 13, C.creamDim, 'left', 600);
    label(ctx, contract.reward, 360, y, 13, C.goldBright, 'right', 800);
  });
  drawCodexPanel(ctx, 434, 96, 412, 620);
  panel(ctx, 892, 96, 340, 620, 18);
  label(ctx, '36 RELICS', 1062, 130, 17, C.goldBright, 'center', 900);
  RELICS.slice(0, 12).forEach((relic, i) => {
    const y = 168 + i * 44;
    drawStar(ctx, 924, y, 10, true);
    label(ctx, relic.name, 946, y - 8, 15, C.cream, 'left', 800);
    label(ctx, relic.desc, 946, y + 12, 12.5, C.creamDim, 'left', 600);
  });
  label(ctx, '…and 24 more waiting in rival vaults', 1062, 690, 13, C.creamDim, 'center', 600);
  addButton(540, 736, 200, 48, 'BACK', () => { G.screen = G.returnTo; }, { primary: false, size: 17 });
}

function draw() {
  G.buttons = [];
  const off = SHOT ? { x: 0, y: 0 } : feel.offset();
  ctx.save();
  ctx.translate(off.x, off.y);
  const t = SHOT ? 1.25 : performance.now() / 1000;
  if (G.screen === 'title') drawTitle(t);
  else if (G.screen === 'duel') drawDuel(t);
  else if (G.screen === 'map') {
    drawRivalsScreen(ctx, { current: G.rivalIndex, beaten: G.beaten, t });
    addButton(1012, 724, 228, 50, G.returnTo === 'duel' ? 'BACK TO DUEL' : 'NEXT DUEL',
      () => { if (G.returnTo === 'duel') G.screen = 'duel'; else newRun(); }, { size: 17 });
  } else if (G.screen === 'codex') drawCodexScreen(t);
  else if (G.screen === 'relic') drawRelicChoice(t);
  else if (G.screen === 'win') {
    drawVictory(ctx, {
      rivalsBeaten: 12,
      gold: G.stats.goldPlundered,
      cardsPlayed: G.stats.cardsPlayed,
      stolen: G.stats.stolen,
      bestChain: G.bestChain,
      relics: G.relics.map((r) => r.name),
      turns: G.stats.turns,
      stars: G.player.hp > G.player.maxHp * 0.5 ? 3 : G.player.hp > G.player.maxHp * 0.25 ? 2 : 1,
    }, t);
    addButton(196, 720, 268, 52, 'PLAY AGAIN', newRun, { size: 19 });
  } else if (G.screen === 'lose') {
    drawDefeat(ctx, {
      rival: rivalDef(),
      rivalIndex: G.rivalIndex,
      rivalsBeaten: G.beaten,
      gold: G.stats.goldPlundered,
      bestChain: G.bestChain,
    }, t);
    addButton(506, 736, 268, 50, 'STEAL IT BACK', newRun, { size: 19 });
  }
  particles.draw(ctx, t);
  feel.draw(ctx);
  ctx.restore();
}

// ------------------------------------------------------------- shot scenes
function presetTitle() {
  G.screen = 'title';
  G.deck = buildDeck();
  G.rivalHand = [findCard('ember', 9), findCard('moon', 11), findCard('coin', 7), findCard('thorn', 8), findCard('key', 10)];
  G.hand = [findCard('ember', 12), findCard('moon', 9), findCard('tide', 8), findCard('coin', 11), findCard('key', 7)];
}

function presetChain() {
  G.screen = 'duel';
  G.rivalIndex = 7;
  G.beaten = 7;
  G.deck = buildDeck().slice(0, 31);
  G.discard = buildDeck().slice(0, 9);
  G.rival = { hp: 23, maxHp: 78, shield: 6, poison: 6 };
  G.player = { hp: 44, maxHp: 62, shield: 9, gold: 86, poison: 0 };
  G.energy = 3;
  G.maxEnergy = 4;
  G.turn = 6;
  G.chain = 5;
  G.bestChain = 5;
  G.relics = RELICS.slice(0, 7);
  G.stats = { cardsPlayed: 23, stolen: 6, goldPlundered: 142, turns: 31 };
  G.rivalHand = [findCard('ember', 8), findCard('tide', 10), findCard('moon', 6), findCard('coin', 9), findCard('thorn', 11)];
  G.hand = [findCard('ember', 12), findCard('moon', 10), findCard('key', 8), findCard('coin', 6), findCard('tide', 7)];
  G.toRival = [findCard('thorn', 4), findCard('ember', 3), findCard('coin', 5)];
  G.toPlayer = [findCard('tide', 6), findCard('ember', 7)];
  G.log = 'Chain bonus burning Duchess Downpour down.';
  feel.floater('-18', 170, 274, '#ffb35c', 42);
  feel.floater('POISON 6', 330, 274, C.poison, 26);
  feel.floater('+24 GOLD', 950, 274, C.goldBright, 30);
  feel.floater('STOLEN!', 1130, 274, C.violet, 28);
  particles.burst(640, 274, C.goldBright, 30, 320);
  particles.coins(950, 274, 14);
  particles.burst(210, 274, '#e4572e', 20, 240);
}

function presetFinale() {
  G.screen = 'win';
  G.player = { hp: 41, maxHp: 62, shield: 0, gold: 268, poison: 0 };
  G.bestChain = 7;
  G.relics = [RELICS[0], RELICS[3], RELICS[5], RELICS[11], RELICS[18], RELICS[35]];
  G.stats = { cardsPlayed: 148, stolen: 31, goldPlundered: 486, turns: 74 };
  particles.confetti(mulberry32(20261218));
}

function presetLose() {
  G.screen = 'lose';
  G.rivalIndex = 10;
  G.beaten = 10;
  G.bestChain = 6;
  G.stats = { cardsPlayed: 121, stolen: 24, goldPlundered: 372, turns: 63 };
}

if (SHOT === 'cover') presetTitle();
else if (SHOT === 'chain') presetChain();
else if (SHOT === 'rivals') { G.screen = 'map'; G.rivalIndex = 4; G.beaten = 4; G.returnTo = 'title'; }
else if (SHOT === 'finale') presetFinale();
else if (SHOT === 'lose') presetLose();
else presetTitle();

// -------------------------------------------------------------------- input
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  G.mouse.x = (e.clientX - rect.left) * (1280 / rect.width);
  G.mouse.y = (e.clientY - rect.top) * (800 / rect.height);
});

canvas.addEventListener('click', (e) => {
  sfx.ensure();
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (1280 / rect.width);
  const y = (e.clientY - rect.top) * (800 / rect.height);
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const b = G.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      b.action();
      return;
    }
  }
});

window.addEventListener('keydown', (e) => {
  sfx.ensure();
  const key = e.key.toLowerCase();
  if (key >= '1' && key <= '8') {
    const idx = Number(key) - 1;
    if (G.screen === 'duel') playCard(idx);
    else if (G.screen === 'relic' && idx < 3) chooseRelic(idx);
  } else if (key === 'e' && G.screen === 'duel') endTurn();
  else if (key === 's' && G.screen === 'duel') {
    G.hand.sort((a, b) => a.cost - b.cost || b.power - a.power);
    G.log = 'Hand sorted by cost — cheapest feed first.';
    sfx.play('draw');
  } else if (key === 'm') {
    if (G.screen === 'map') G.screen = G.returnTo;
    else if (G.screen === 'duel' || G.screen === 'title') { G.returnTo = G.screen; G.screen = 'map'; }
  } else if (key === 'c') {
    if (G.screen === 'codex') G.screen = G.returnTo;
    else if (G.screen === 'duel' || G.screen === 'title') { G.returnTo = G.screen; G.screen = 'codex'; }
  } else if (key === 'enter') {
    if (G.screen === 'title') newRun();
    else if (G.screen === 'duel') endTurn();
    else if (G.screen === 'win' || G.screen === 'lose') newRun();
    else if (G.screen === 'map' || G.screen === 'codex') G.screen = G.returnTo === 'duel' ? 'duel' : G.returnTo;
  }
});

// --------------------------------------------------------------------- loop
if (SHOT) {
  // Deterministic single frame for screenshots.
  draw();
  draw();
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    particles.update(dt);
    feel.update(dt);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export { G };
