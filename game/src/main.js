// main.js — SHARED DECK THIEF.
// Every card you play enters your rival's hand next turn — and every
// card they play enters yours. One deck, two thieves, no safe plays.
// 72 cards · 12 rivals · 6 suits · 36 relics · 18 contracts · 3 acts.
import { PAL, FONT, panel, goldText, label, roundRect } from './palette.js';
import {
  SUITS, buildSharedDeck, shuffle, seededRng, makeCard, suitOf, drawSuitGlyph,
} from './cards.js';
import { RIVALS, SCALE } from './rivals.js';
import { sfx, ensureAudio, toggleMute } from './audio.js';
import { Particles } from './particles.js';
import { Feel, clamp, easeInOut, lerp } from './feel.js';
import {
  W, H, drawTable, drawCard, drawDeckStack, drawPortrait, drawBar, drawArrow,
} from './table.js';
import { drawMap, drawCodex, drawFinale, drawDefeatPreview, rivalNodePos } from './codex.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const particles = new Particles();
const feel = new Feel();
const mouse = { x: -99, y: -99 };
let buttons = [];

const state = {
  screen: 'title', // title | duel | map | codex | relic | win | lose
  prevScreen: 'title',
  rivalIndex: 0,
  deck: [],
  playerHand: [],
  rivalHand: [],
  toRival: [], // played by you, entering rival hand next turn
  toPlayer: [], // played by rival, entering your hand next turn
  playerHp: 60,
  playerMaxHp: 60,
  rivalHp: 42,
  rivalMaxHp: 42,
  playerShield: 0,
  rivalShield: 0,
  playerPoison: 0,
  rivalPoison: 0,
  energy: 3,
  maxEnergy: 3,
  chain: 0,
  lastSuit: null,
  bestChain: 0,
  gold: 0,
  relics: [],
  relicChoices: [],
  cardsStolen: 0,
  turns: 1,
  stars: 3,
  busy: false,
  message: 'Click a card to play it — remember, it crosses to your rival!',
  rng: seededRng(seed),
  hoverIndex: -1,
};

function say(text) {
  state.message = text;
  if (statusEl) statusEl.textContent = text;
}

function rival() {
  return RIVALS[Math.min(state.rivalIndex, RIVALS.length - 1)];
}

function drawCards(hand, n) {
  for (let i = 0; i < n; i++) {
    if (state.deck.length === 0) {
      // The shared deck refills from every sealed and spent card.
      state.deck = shuffle(buildSharedDeck(), state.rng);
      feel.announce('DECK RESHUFFLED', 'the shared deck never runs dry', PAL.goldBright, 1.2);
    }
    if (hand.length < 8) hand.push(state.deck.pop());
  }
}

function startRun() {
  state.rivalIndex = 0;
  state.playerHp = state.playerMaxHp = 60;
  state.gold = 0;
  state.relics = [];
  state.bestChain = 0;
  state.cardsStolen = 0;
  state.turns = 1;
  state.rng = seededRng(seed + Date.now() % 100000);
  startDuel();
}

function startDuel() {
  const r = rival();
  state.deck = shuffle(buildSharedDeck(), state.rng);
  state.playerHand = [];
  state.rivalHand = [];
  state.toRival = [];
  state.toPlayer = [];
  state.rivalHp = state.rivalMaxHp = r.hp;
  state.playerShield = 0;
  state.rivalShield = r.name.includes('Vault') ? 30 : 0;
  state.playerPoison = 0;
  state.rivalPoison = 0;
  state.maxEnergy = 3;
  state.energy = 3;
  state.chain = 0;
  state.lastSuit = null;
  state.busy = false;
  drawCards(state.playerHand, 5);
  drawCards(state.rivalHand, 5);
  state.screen = 'duel';
  say(`Duel ${state.rivalIndex + 1}/12: ${r.name}. ${r.trait}. Your move, thief.`);
  feel.announce(r.name.toUpperCase(), r.trait, PAL.goldBright, 1.6);
  sfx.deal();
}

function damage(target, amount, x, y) {
  amount = Math.round(amount);
  if (amount <= 0) return;
  if (target === 'rival') {
    const blocked = Math.min(state.rivalShield, amount);
    state.rivalShield -= blocked;
    state.rivalHp -= amount - blocked;
    feel.floatText(blocked ? `-${amount - blocked}  (shield ${blocked})` : `-${amount}`,
      x, y, '#ff8a7a', 40);
  } else {
    const blocked = Math.min(state.playerShield, amount);
    state.playerShield -= blocked;
    state.playerHp -= amount - blocked;
    feel.floatText(blocked ? `-${amount - blocked}  (shield ${blocked})` : `-${amount}`,
      x, y, '#ff6b7a', 40);
  }
  feel.kick(Math.min(10, 3 + amount * 0.22));
  particles.burst(x, y, '#ff8a7a', 22, 4.5);
  sfx.hurt();
}

// Resolve one card for `who` ('player' | 'rival'). The twist: unless
// sealed, the card then flies across and joins the other hand.
function resolveCard(card, who) {
  const mine = who === 'player';
  const chainBonus = mine ? Math.max(0, state.chain - 1) * 2 : 0;
  const sameSuit = mine && state.lastSuit === card.suit;
  const suit = suitOf(card);
  const foeX = mine ? 640 : 640;
  const foeY = mine ? 150 : 640;

  switch (card.suit) {
    case 'ember':
      damage(mine ? 'rival' : 'player', card.power + chainBonus + (sameSuit ? 4 : 0), foeX, foeY);
      break;
    case 'tide':
      if (mine) { state.playerShield += card.power; drawCards(state.playerHand, 1); }
      else { state.rivalShield += card.power; drawCards(state.rivalHand, 1); }
      feel.floatText(`+${card.power} SHIELD`, 640, mine ? 620 : 170, '#7ac2ff', 30);
      sfx.shield();
      break;
    case 'thorn':
      damage(mine ? 'rival' : 'player', Math.ceil(card.power / 2) + chainBonus, foeX, foeY);
      if (mine) state.rivalPoison += Math.ceil(card.power / 3);
      else state.playerPoison += Math.ceil(card.power / 3);
      feel.floatText('POISONED!', foeX, foeY - 52, '#7ed957', 30);
      break;
    case 'coin': {
      damage(mine ? 'rival' : 'player', Math.ceil(card.power / 2) + chainBonus, foeX, foeY);
      const loot = card.rank * 3;
      if (mine) state.gold += loot;
      else state.gold = Math.max(0, state.gold - loot);
      particles.coins(640, mine ? 210 : 590, 20);
      feel.floatText(mine ? `+${loot} GOLD` : `-${loot} GOLD`, 640, mine ? 240 : 560, '#f4d67c', 32);
      sfx.coin();
      break;
    }
    case 'moon': {
      damage(mine ? 'rival' : 'player', Math.ceil(card.power / 3) + chainBonus, foeX, foeY);
      const from = mine ? state.rivalHand : state.playerHand;
      const to = mine ? state.playerHand : state.rivalHand;
      if (from.length && to.length < 8) {
        const idx = Math.floor(state.rng() * from.length);
        const [stolen] = from.splice(idx, 1);
        stolen.stolen = true;
        to.push(stolen);
        if (mine) state.cardsStolen++;
        feel.announce('STOLEN!', `${stolen.name} changes hands`, '#c9a6ff', 1.15);
        sfx.steal();
      }
      break;
    }
    case 'key':
      damage(mine ? 'rival' : 'player', Math.ceil(card.power * 0.75) + chainBonus, foeX, foeY);
      feel.announce('SEALED!', `${card.name} will never cross the table`, '#5fe8cf', 1.15);
      sfx.seal();
      break;
    default:
      break;
  }
  particles.burst(640, 392, suit.colour, 24, 4);
  if (mine) state.lastSuit = card.suit;
}

function playCard(index) {
  if (state.screen !== 'duel' || state.busy) return;
  const card = state.playerHand[index];
  if (!card) return;
  if (card.cost > state.energy) {
    say(`Not enough energy for ${card.name} (needs ${card.cost}). End turn with E.`);
    feel.floatText('NO ENERGY', 640, 560, '#ff6b7a', 30);
    return;
  }
  ensureAudio();
  state.energy -= card.cost;
  state.playerHand.splice(index, 1);
  state.chain++;
  state.bestChain = Math.max(state.bestChain, state.chain);
  sfx.play(state.chain);
  if (state.chain >= 3) sfx.chain(state.chain);
  resolveCard(card, 'player');

  const pos = handPos(index, state.playerHand.length + 1);
  if (card.sealed) {
    feel.flyCard(card, pos.x + 58, pos.y + 84, 1120, 392);
    say(`${card.name} sealed away — your rival will never touch it.`);
  } else {
    state.toRival.push(card);
    feel.flyCard(card, pos.x + 58, pos.y + 84, 1010, 150);
    say(`${card.name} played! Next turn it enters ${rival().name}’s hand…`);
  }
  if (state.chain >= 2) {
    feel.announce(`STEAL CHAIN ×${state.chain}`,
      state.chain >= 4 ? 'the table is yours — keep stealing!' : 'every card crosses to your rival',
      PAL.goldBright, 1.25);
  }
  checkDuelEnd();
}

function rivalTurn() {
  // Readable AI: it plays its strongest affordable cards, face up, so
  // you can plan what you are about to receive back.
  let energy = rival().energy;
  const queue = [];
  let guard = 0;
  while (guard++ < 8) {
    const affordable = state.rivalHand
      .map((card, i) => ({ card, i }))
      .filter(({ card }) => card.cost <= energy)
      .sort((a, b) => (b.card.power * rival().skill + state.rng() * 8)
        - (a.card.power * rival().skill + state.rng() * 8));
    if (!affordable.length) break;
    const pick = affordable[0];
    energy -= pick.card.cost;
    queue.push(state.rivalHand.splice(pick.i, 1)[0]);
  }
  if (!queue.length) {
    say(`${rival().name} holds their cards and watches you.`);
    return Promise.resolve();
  }
  state.busy = true;
  return queue.reduce((chainPromise, card, i) => chainPromise.then(() => new Promise((resolve) => {
    setTimeout(() => {
      sfx.play(1);
      resolveCard(card, 'rival');
      if (!card.sealed) {
        state.toPlayer.push(card);
        feel.flyCard(card, 640, 150, 270, 640);
      }
      say(`${rival().name} plays ${card.name} — it enters YOUR hand next turn.`);
      checkDuelEnd();
      resolve();
    }, i === 0 ? 420 : 780);
  })), Promise.resolve()).then(() => { state.busy = false; });
}

async function endTurn() {
  if (state.screen !== 'duel' || state.busy) return;
  ensureAudio();
  state.busy = true;
  // Poison ticks, then played cards cross into the other hand.
  if (state.rivalPoison > 0) damage('rival', state.rivalPoison, 640, 120);
  if (checkDuelEnd()) { state.busy = false; return; }
  state.rivalHand.push(...state.toRival.splice(0));
  say(`Your played cards enter ${rival().name}’s hand. Their move…`);
  sfx.deal();
  await rivalTurn();
  if (checkDuelEnd()) { state.busy = false; return; }
  if (state.playerPoison > 0) damage('player', state.playerPoison, 640, 640);
  state.playerHand.push(...state.toPlayer.splice(0));
  state.chain = 0;
  state.lastSuit = null;
  state.maxEnergy = Math.min(6, state.maxEnergy + (state.turns % 3 === 0 ? 1 : 0));
  state.energy = state.maxEnergy;
  state.playerShield = Math.floor(state.playerShield / 2);
  drawCards(state.playerHand, Math.max(0, 5 - state.playerHand.length));
  drawCards(state.rivalHand, Math.max(0, 5 - state.rivalHand.length));
  state.turns++;
  state.busy = false;
  say('Your turn. Their cards are in your hand now — use them well.');
  checkDuelEnd();
}

function checkDuelEnd() {
  if (state.screen !== 'duel') return false;
  if (state.rivalHp <= 0) {
    state.gold += 40 + state.rivalIndex * 10;
    particles.coins(640, 300, 42);
    if (state.rivalIndex >= RIVALS.length - 1) {
      state.stars = state.playerHp > 40 ? 3 : state.playerHp > 18 ? 2 : 1;
      state.screen = 'win';
      sfx.win();
      say('THE HOUSE IS ROBBED. Grand Finale!');
    } else {
      offerRelics();
      sfx.win();
    }
    return true;
  }
  if (state.playerHp <= 0) {
    state.screen = 'lose';
    sfx.lose();
    say('Caught! The rival keeps your cards.');
    return true;
  }
  return false;
}

function offerRelics() {
  const pool = [];
  const rng = state.rng;
  const names = ['Velvet Gloves', 'Loaded Die', 'Second Sleeve', 'Marked Deck',
    'Iron Purse', 'Thief’s Lantern', 'Silent Shoes', 'Glass Eye', 'Forged Seal',
    'Pocket Mirror', 'Golden Lockpick', 'Smuggler’s Coat'];
  const effects = ['+1 card each turn', 'Chains start at ×2', 'Steal +1 card',
    'Sealed cards heal 4', 'Shield carries over', 'First card costs 0'];
  while (pool.length < 3) {
    const name = names[Math.floor(rng() * names.length)];
    if (!pool.some((r) => r.name === name) && !state.relics.some((r) => r.name === name)) {
      pool.push({ name, effect: effects[Math.floor(rng() * effects.length)] });
    }
  }
  state.relicChoices = pool;
  state.screen = 'relic';
  say(`${rival().name} robbed! Choose a relic, then face the next rival.`);
}

function chooseRelic(i) {
  const relic = state.relicChoices[i];
  if (!relic) return;
  state.relics.push(relic);
  state.playerHp = Math.min(state.playerMaxHp, state.playerHp + 12);
  state.rivalIndex++;
  sfx.coin();
  startDuel();
}

// ---- layout ------------------------------------------------------------
function handPos(i, count) {
  const w = 116;
  const gap = count > 6 ? 96 : 126;
  const total = gap * (count - 1);
  return { x: 640 - total / 2 - w / 2 + i * gap, y: 592, w, h: 168 };
}
function rivalHandPos(i, count) {
  const w = 92;
  const gap = count > 6 ? 80 : 102;
  const total = gap * (count - 1);
  return { x: 640 - total / 2 - w / 2 + i * gap, y: 66, w, h: 134 };
}

function button(id, x, y, w, h, text, sub = '') {
  buttons.push({ id, x, y, w, h });
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = hover ? 20 : 10;
  ctx.shadowOffsetY = 5;
  roundRect(ctx, x, y, w, h, 16);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, hover ? '#f4d67c' : '#d9b45b');
  grad.addColorStop(1, hover ? '#d9b45b' : '#a37f33');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#fff3c4';
  ctx.stroke();
  ctx.restore();
  label(ctx, text, x + w / 2, y + h / 2 - (sub ? 11 : 0), 23, '#33270d');
  if (sub) label(ctx, sub, x + w / 2, y + h / 2 + 17, 13, '#5c4718', 'center', '600');
}

// ---- screens -----------------------------------------------------------
function drawTitle(time) {
  // A live table behind the title: both hands fanned, deck glowing.
  const demoPlayer = [makeCard('ember', 11), makeCard('moon', 9), makeCard('key', 12),
    makeCard('coin', 8), makeCard('thorn', 10)];
  const demoRival = [makeCard('tide', 9), makeCard('ember', 8), makeCard('moon', 11),
    makeCard('key', 7), makeCard('coin', 12)];
  demoRival.forEach((card, i) => {
    const p = rivalHandPos(i, demoRival.length);
    drawCard(ctx, card, p.x, p.y - 26, p.w, p.h, { angle: (i - 2) * 0.045 });
  });
  label(ctx, 'RIVAL HAND', 640, 186, 14, PAL.textDim);
  // Side vignettes: the shared deck and THE HOUSE, with crossing arrows.
  drawDeckStack(ctx, 148, 392, 62, time);
  drawPortrait(ctx, RIVALS[11], 1132, 372, 62, { active: true });
  label(ctx, 'THE HOUSE', 1132, 452, 17, PAL.goldBright);
  label(ctx, 'final rival · 140 HP', 1132, 476, 13, PAL.textDim);
  drawArrow(ctx, 238, 548, 238, 262, '#ff8a7a', 6);
  label(ctx, 'YOURS → RIVAL', 238, 578, 15, '#ff8a7a');
  drawArrow(ctx, 1042, 262, 1042, 548, '#7ac2ff', 6);
  label(ctx, 'THEIRS → YOU', 1042, 578, 15, '#7ac2ff');
  demoPlayer.forEach((card, i) => {
    const p = handPos(i, demoPlayer.length);
    drawCard(ctx, card, p.x, p.y + 4, p.w, p.h, { angle: (i - 2) * 0.04 });
  });

  panel(ctx, 272, 204, 736, 238, 22);
  goldText(ctx, 'SHARED DECK THIEF', 640, 264, 60);
  label(ctx, 'EVERY CARD YOU PLAY ENTERS',
    640, 318, 26, PAL.text);
  label(ctx, 'YOUR RIVAL’S HAND NEXT TURN',
    640, 350, 26, PAL.text);
  label(ctx, '— and every card they play enters yours. Seal it, steal it back, or suffer it. —',
    640, 384, 16.5, PAL.textDim, 'center', '600');
  label(ctx, SCALE, 640, 418, 18.5, PAL.goldBright);
  button('start', 490, 462, 300, 64, '▶  START THE HEIST', 'click or press ENTER');
  label(ctx, 'Click cards or 1–5 · E end turn · M map · C codex · S sound',
    640, 556, 15, PAL.textDim);
}

function drawDuel(time) {
  const r = rival();
  // Rival banner.
  drawPortrait(ctx, r, 150, 128, 62, { active: true });
  label(ctx, r.name.toUpperCase(), 150, 212, 19, PAL.goldBright);
  label(ctx, r.title, 150, 234, 13, PAL.textDim);
  label(ctx, r.trait, 150, 254, 13, '#ff8a7a');
  drawBar(ctx, 330, 44, 620, 26, state.rivalHp / state.rivalMaxHp, PAL.ruby,
    `RIVAL  ${Math.max(0, state.rivalHp)} / ${state.rivalMaxHp} HP`
    + (state.rivalShield ? `   shield ${state.rivalShield}` : '')
    + (state.rivalPoison ? `   poison ${state.rivalPoison}` : ''));

  state.rivalHand.forEach((card, i) => {
    const p = rivalHandPos(i, state.rivalHand.length);
    drawCard(ctx, card, p.x, p.y + 34, p.w, p.h, { angle: (i - (state.rivalHand.length - 1) / 2) * 0.04 });
  });
  label(ctx, 'RIVAL HAND — face up, read their intent', 640, 246, 14, PAL.textDim);

  drawDeckStack(ctx, 640, 400, state.deck.length, time);

  // Crossing trays: the heart of the game, always visible.
  panel(ctx, 66, 330, 300, 168, 16);
  label(ctx, '→ ENTERS YOUR HAND', 216, 356, 16, '#7ac2ff');
  state.toPlayer.slice(0, 3).forEach((card, i) => {
    drawCard(ctx, card, 96 + i * 88, 376, 76, 110, { angle: (i - 1) * 0.05 });
  });
  if (!state.toPlayer.length) label(ctx, 'nothing yet —\ntheir plays land here', 216, 428, 15, PAL.textDim, 'center', '600');

  panel(ctx, 914, 330, 300, 168, 16);
  label(ctx, 'YOUR PLAYS → RIVAL HAND', 1064, 356, 16, '#ff8a7a');
  state.toRival.slice(0, 3).forEach((card, i) => {
    drawCard(ctx, card, 944 + i * 88, 376, 76, 110, { angle: (i - 1) * 0.05 });
  });
  if (!state.toRival.length) label(ctx, 'play a card and\nwatch it cross over', 1064, 428, 15, PAL.textDim, 'center', '600');

  if (state.chain >= 2) {
    goldText(ctx, `STEAL CHAIN ×${state.chain}`, 640, 286, 44);
  }

  // Player banner.
  drawBar(ctx, 330, 548, 620, 26, state.playerHp / state.playerMaxHp, '#3fae5a',
    `YOU  ${Math.max(0, state.playerHp)} / ${state.playerMaxHp} HP`
    + (state.playerShield ? `   shield ${state.playerShield}` : '')
    + (state.playerPoison ? `   poison ${state.playerPoison}` : ''));
  label(ctx, `⚡ ${state.energy}/${state.maxEnergy}`, 150, 560, 26, '#7ac2ff');
  label(ctx, `◆ ${state.gold} gold`, 150, 596, 18, PAL.goldBright);
  label(ctx, `Relics ${state.relics.length} · Duel ${state.rivalIndex + 1}/12`, 150, 624, 14, PAL.textDim);
  label(ctx, state.message, 640, 528, 15.5, PAL.text, 'center', '600');

  state.hoverIndex = -1;
  state.playerHand.forEach((card, i) => {
    const p = handPos(i, state.playerHand.length);
    const hover = mouse.x >= p.x && mouse.x <= p.x + p.w
      && mouse.y >= p.y && mouse.y <= p.y + p.h;
    if (hover) state.hoverIndex = i;
    drawCard(ctx, card, p.x, p.y, p.w, p.h, {
      hover: hover ? 26 : 0,
      dim: card.cost > state.energy,
      glow: hover ? PAL.goldBright : null,
      angle: (i - (state.playerHand.length - 1) / 2) * 0.035,
      tag: card.sealed ? 'SEALED' : '→ RIVAL HAND',
    });
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x + 13, p.y - 4, 12, 0, Math.PI * 2);
    ctx.fillStyle = PAL.gold;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff3c4';
    ctx.stroke();
    ctx.restore();
    label(ctx, String(i + 1), p.x + 13, p.y - 3, 14, '#33270d');
  });
  button('end', 1036, 596, 188, 62, 'END TURN  ⏎', 'rival plays next');
  button('map', 1036, 668, 88, 44, 'MAP');
  button('codex', 1136, 668, 88, 44, 'CODEX');
}

function drawRelicChoice() {
  goldText(ctx, 'ROBBED!', 640, 120, 64);
  label(ctx, `${rival().name} is cleaned out. Choose one relic for the road ahead.`,
    640, 172, 21, PAL.text);
  label(ctx, '36 RELICS · 18 CONTRACTS · 12 RIVALS', 640, 206, 17, PAL.goldBright);
  state.relicChoices.forEach((relic, i) => {
    const x = 190 + i * 310;
    panel(ctx, x, 260, 280, 300, 20);
    drawSuitGlyph(ctx, SUITS[i * 2].shape, x + 140, 348, 44, SUITS[i * 2].colour);
    label(ctx, relic.name.toUpperCase(), x + 140, 432, 21, PAL.goldBright);
    label(ctx, relic.effect, x + 140, 468, 17, PAL.text, 'center', '600');
    button(`relic-${i}`, x + 45, 496, 190, 50, 'TAKE IT');
  });
  label(ctx, '+12 health restored · next rival awaits', 640, 640, 17, PAL.textDim);
}

// ---- screenshot states (real renders of this same code) ---------------
function setupShot(name) {
  state.rng = seededRng(42);
  if (name === 'cover') {
    state.screen = 'title';
  } else if (name === 'chain') {
    state.rivalIndex = 7;
    state.playerHp = 47;
    state.rivalHp = 38;
    state.rivalMaxHp = 92;
    state.playerShield = 14;
    state.rivalShield = 9;
    state.rivalPoison = 6;
    state.energy = 4;
    state.maxEnergy = 4;
    state.chain = 5;
    state.bestChain = 5;
    state.gold = 186;
    state.relics = [{ name: 'Velvet Gloves' }, { name: 'Loaded Die' }, { name: 'Second Sleeve' }];
    state.deck = shuffle(buildSharedDeck(), state.rng).slice(0, 41);
    state.playerHand = [makeCard('ember', 12), makeCard('moon', 10), makeCard('key', 11),
      makeCard('coin', 9), makeCard('thorn', 8)];
    state.rivalHand = [makeCard('ember', 11), makeCard('tide', 10), makeCard('moon', 12),
      makeCard('coin', 7), makeCard('key', 9)];
    state.toRival = [makeCard('ember', 10), makeCard('thorn', 11), makeCard('coin', 12)];
    state.toPlayer = [makeCard('tide', 8), makeCard('moon', 9)];
    state.screen = 'duel';
    say('STEAL CHAIN ×5 — Sunfall crosses to the Mirror Dealer next turn!');
    feel.flyCard(makeCard('ember', 12), 760, 470, 1000, 150, 2.2);
    feel.floaters.push(
      { text: '-26', x: 1010, y: 118, colour: '#ff8a7a', size: 54, life: 1, vy: 0 },
      { text: 'POISONED!', x: 150, y: 300, colour: '#7ed957', size: 30, life: 1, vy: 0 },
      { text: '+36 GOLD', x: 1064, y: 306, colour: '#f4d67c', size: 32, life: 1, vy: 0 },
    );
    particles.coins(900, 330, 16);
    particles.burst(640, 392, '#e85d3a', 30, 5);
  } else if (name === 'rivals') {
    state.rivalIndex = 7;
    state.gold = 412;
    state.relics = [{ name: 'Velvet Gloves' }, { name: 'Loaded Die' },
      { name: 'Second Sleeve' }, { name: 'Marked Deck' }, { name: 'Iron Purse' }];
    state.screen = 'map';
  } else if (name === 'finale') {
    state.rivalIndex = 11;
    state.bestChain = 8;
    state.gold = 1284;
    state.cardsStolen = 47;
    state.turns = 63;
    state.stars = 3;
    state.relics = Array.from({ length: 11 }, (_, i) => ({ name: `Relic ${i}` }));
    state.screen = 'win';
  } else if (name === 'lose') {
    state.rivalIndex = 5;
    state.bestChain = 4;
    state.screen = 'lose';
  }
  // Freeze particles mid-burst for a rich still frame.
  particles.update(6);
}

// ---- input -------------------------------------------------------------
function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGameCoords(event);
  mouse.x = p.x;
  mouse.y = p.y;
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = toGameCoords(event);
  mouse.x = p.x;
  mouse.y = p.y;
  const hit = buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) {
    sfx.click();
    if (hit.id === 'start') startRun();
    else if (hit.id === 'end') endTurn();
    else if (hit.id === 'map') { state.prevScreen = state.screen; state.screen = 'map'; }
    else if (hit.id === 'codex') { state.prevScreen = state.screen; state.screen = 'codex'; }
    else if (hit.id.startsWith('relic-')) chooseRelic(Number(hit.id.split('-')[1]));
    return;
  }
  if (state.screen === 'duel') {
    for (let i = state.playerHand.length - 1; i >= 0; i--) {
      const pos = handPos(i, state.playerHand.length);
      if (p.x >= pos.x && p.x <= pos.x + pos.w && p.y >= pos.y - 26 && p.y <= pos.y + pos.h) {
        playCard(i);
        return;
      }
    }
  } else if (state.screen === 'map') {
    for (let i = 0; i < RIVALS.length; i++) {
      const node = rivalNodePos(i);
      if (Math.hypot(p.x - node.x, p.y - node.y) < 58 && i === state.rivalIndex) {
        startDuel();
        return;
      }
    }
    state.screen = state.prevScreen === 'map' ? 'duel' : state.prevScreen;
  } else if (state.screen === 'codex') {
    state.screen = state.prevScreen === 'codex' ? 'duel' : state.prevScreen;
  } else if (state.screen === 'title') {
    startRun();
  } else if (state.screen === 'win' || state.screen === 'lose') {
    startRun();
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  ensureAudio();
  if (key >= '1' && key <= '8') playCard(Number(key) - 1);
  else if (key === 'e' || key === ' ') { event.preventDefault(); endTurn(); }
  else if (key === 'enter') {
    if (state.screen === 'title' || state.screen === 'win' || state.screen === 'lose') startRun();
    else if (state.screen === 'map') startDuel();
    else if (state.screen === 'duel') endTurn();
  } else if (key === 'm') {
    if (state.screen === 'map') state.screen = state.prevScreen;
    else { state.prevScreen = state.screen; state.screen = 'map'; }
  } else if (key === 'c') {
    if (state.screen === 'codex') state.screen = state.prevScreen;
    else { state.prevScreen = state.screen; state.screen = 'codex'; }
  } else if (key === 's') {
    say(toggleMute() ? 'Sound off.' : 'Sound on.');
  } else if (key === 'r' && (state.screen === 'win' || state.screen === 'lose')) {
    startRun();
  }
});

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

if (shot) setupShot(shot);

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 16.667, 0, 3);
  last = now;
  if (!shot) {
    particles.update(dt);
    feel.update(dt);
  }

  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#04150f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const off = feel.offset();
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - W * scale) / 2 + off.x * scale,
    (canvas.height - H * scale) / 2 + off.y * scale);

  buttons = [];
  drawTable(ctx, now);
  if (state.screen === 'title') drawTitle(now);
  else if (state.screen === 'duel') drawDuel(now);
  else if (state.screen === 'map') drawMap(ctx, state, now);
  else if (state.screen === 'codex') drawCodex(ctx, state);
  else if (state.screen === 'relic') drawRelicChoice();
  else if (state.screen === 'win') {
    drawFinale(ctx, state, true);
    drawDefeatPreview(ctx, 986, 560);
    if (shot === 'finale' && !frame.burstDone) {
      particles.coins(300, 420, 22);
      particles.coins(980, 420, 22);
      particles.burst(330, 260, '#f4d67c', 34, 5.5);
      particles.burst(950, 260, '#5fe8cf', 34, 5.5);
      particles.update(5);
      frame.burstDone = true;
    }
  } else if (state.screen === 'lose') drawFinale(ctx, state, false);

  // Cards in flight across the table.
  for (const flyer of feel.flyers) {
    const t = shot ? 0.55 : easeInOut(clamp(flyer.t, 0, 1));
    const x = lerp(flyer.fromX, flyer.toX, t);
    const y = lerp(flyer.fromY, flyer.toY, t) - Math.sin(t * Math.PI) * 90;
    const w = lerp(116, 92, t);
    drawCard(ctx, flyer.card, x - w / 2, y - w * 0.72, w, w * 1.45,
      { angle: Math.sin(t * Math.PI) * 0.35, glow: PAL.goldBright });
  }
  particles.draw(ctx, now);
  feel.drawFloaters(ctx);
  feel.drawBanner(ctx, W);
  feel.drawFlash(ctx, W, H);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
