// cards.js — the one shared deck: 6 suits x 12 ranks = 72 cards.
// Both duelists draw from, and feed cards back into, this single deck.

export const SUITS = [
  { id: 'ember', name: 'Ember', color: '#e4572e', dark: '#8f2f14', shape: 'flame',
    verb: 'Burn', blurb: 'Direct damage. Simple, rude, effective.' },
  { id: 'tide', name: 'Tide', color: '#2e86ab', dark: '#174a61', shape: 'drop',
    verb: 'Ward', blurb: 'Gain shield and draw from the shared deck.' },
  { id: 'thorn', name: 'Thorn', color: '#5a9367', dark: '#2e5238', shape: 'leaf',
    verb: 'Poison', blurb: 'Poison that ticks every rival turn.' },
  { id: 'coin', name: 'Coin', color: '#c99327', dark: '#7a5a12', shape: 'coin',
    verb: 'Loot', blurb: 'Steal gold and chip damage on the side.' },
  { id: 'moon', name: 'Moon', color: '#7b6bb5', dark: '#463a73', shape: 'moon',
    verb: 'Steal', blurb: 'Snatch a card straight out of the rival hand.' },
  { id: 'key', name: 'Key', color: '#b5546d', dark: '#6e2f42', shape: 'key',
    verb: 'Seal', blurb: 'Sealed: this card never crosses to the rival.' },
];

export const suitById = (id) => SUITS.find((s) => s.id === id) || SUITS[0];

// Twelve flavour names per suit, weakest to strongest.
const NAMES = {
  ember: ['Cinder Pip', 'Match Strike', 'Kindled Oath', 'Hearthbrand', 'Ash Dancer',
    'Coalheart', 'Bonfire Vow', 'Ember Knight', 'Wildfire Waltz', 'Phoenix Tithe',
    'Sunforge Edict', 'The Last Furnace'],
  tide: ['Dewdrop', 'Puddle Charm', 'Mist Veil', 'Harbour Bell', 'Undertow',
    'Moonlit Current', 'Coral Bastion', 'Storm Lantern', 'Abyssal Hymn', 'Tidal Crown',
    'Leviathan Wake', 'The Drowning Bell'],
  thorn: ['Bramble Scratch', 'Nettle Kiss', 'Ivy Snare', 'Briar Promise', 'Widow Vine',
    'Thorn Confession', 'Nightshade Tea', 'Gallows Rose', 'Venom Orchard', 'Queen of Briars',
    'Heartroot Hex', 'The Sleeping Garden'],
  coin: ['Copper Whisper', 'Toll Dodger', 'Pawnshop Crown', 'Gilded IOU', 'Vault Rumour',
    'Miser’s Waltz', 'Golden Handshake', 'Tax Collector', 'Dragon’s Receipt', 'Mint Master',
    'Sunken Treasury', 'The Final Ledger'],
  moon: ['Pocket Eclipse', 'Borrowed Shadow', 'Cat Burglar', 'Dream Pickpocket', 'Silent Heist',
    'Velvet Alibi', 'Moonlight Fence', 'The Ninth Window', 'Starless Contract', 'Phantom Usher',
    'Midnight Inheritance', 'The Stolen Sky'],
  key: ['Rusty Tumbler', 'Spare Key', 'Wax Seal', 'Locksmith’s Secret', 'Iron Vow',
    'Vaultkeeper', 'Sealed Confession', 'The Seventh Door', 'Oathbound Chain', 'Crown Lock',
    'Eternal Deadbolt', 'The Key With No Door'],
};

export function makeCard(suit, rank) {
  const cost = rank <= 3 ? 0 : rank <= 6 ? 1 : rank <= 9 ? 2 : 3;
  const power = rank + (suit.id === 'ember' ? 2 : suit.id === 'key' ? 1 : 0);
  return {
    uid: `${suit.id}-${rank}`,
    suit: suit.id,
    rank,
    name: NAMES[suit.id][rank - 1],
    cost,
    power,
    sealed: suit.id === 'key',
    effect: effectText(suit.id, power),
  };
}

export function effectText(suitId, power) {
  switch (suitId) {
    case 'ember': return `Deal ${power} damage`;
    case 'tide': return `+${power} shield, draw 1`;
    case 'thorn': return `Poison ${Math.ceil(power / 2)}, deal ${Math.ceil(power / 3)}`;
    case 'coin': return `Steal ${power} gold, deal ${Math.ceil(power / 2)}`;
    case 'moon': return `Steal a rival card, deal ${Math.ceil(power / 2)}`;
    case 'key': return `Deal ${power}. SEALED — never crosses`;
    default: return '';
  }
}

export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 12; rank++) deck.push(makeCard(suit, rank));
  }
  return deck;
}

export const findCard = (suitId, rank) => makeCard(suitById(suitId), rank);

// Deterministic RNG so screenshot scenes and seeded runs stay stable.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng = Math.random) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Hand-drawn suit glyphs — shape + colour, readable at thumbnail size.
export function drawGlyph(ctx, suitId, x, y, size, color) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.14);
  ctx.lineCap = 'round';
  if (suitId === 'ember') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.75, -s * 0.25, s * 0.6, s * 0.55, 0, s * 0.9);
    ctx.bezierCurveTo(-s * 0.6, s * 0.55, -s * 0.75, -s * 0.25, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.9)';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.45, s * 0.26, s * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (suitId === 'tide') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.8, -s * 0.05, s * 0.62, s * 0.9, 0, s * 0.9);
    ctx.bezierCurveTo(-s * 0.62, s * 0.9, -s * 0.8, -s * 0.05, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.22, s * 0.25, s * 0.16, s * 0.34, 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (suitId === 'thorn') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.95, -s * 0.4, s * 0.7, s * 0.75, -s * 0.55, s * 0.85);
    ctx.bezierCurveTo(-s * 0.5, s * 0.1, -s * 0.35, -s * 0.6, 0, -s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = Math.max(1.5, s * 0.1);
    ctx.beginPath();
    ctx.moveTo(-s * 0.45, s * 0.75);
    ctx.quadraticCurveTo(0, 0, s * 0.05, -s * 0.85);
    ctx.stroke();
  } else if (suitId === 'coin') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,210,0.95)';
    ctx.lineWidth = Math.max(1.5, s * 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,246,210,0.95)';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (suitId === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.88, Math.PI * 0.32, Math.PI * 1.68);
    ctx.bezierCurveTo(s * 0.15, -s * 0.45, s * 0.15, s * 0.45, Math.cos(Math.PI * 0.32) * s * 0.88, Math.sin(Math.PI * 0.32) * s * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    const sx = s * 0.62, sy = -s * 0.55, r = s * 0.26;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.38;
      const px = sx + Math.cos(ang) * rad, py = sy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (suitId === 'key') {
    ctx.lineWidth = Math.max(2.5, s * 0.22);
    ctx.beginPath();
    ctx.arc(-s * 0.32, -s * 0.32, s * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.02, -s * 0.02);
    ctx.lineTo(s * 0.78, s * 0.78);
    ctx.stroke();
    ctx.lineWidth = Math.max(2, s * 0.18);
    ctx.beginPath();
    ctx.moveTo(s * 0.45, s * 0.45);
    ctx.lineTo(s * 0.45, s * 0.85);
    ctx.moveTo(s * 0.78, s * 0.78);
    ctx.lineTo(s * 0.78, s * 0.35);
    ctx.stroke();
  }
  ctx.restore();
}
