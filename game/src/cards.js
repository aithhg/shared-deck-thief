// cards.js — the one shared deck: 72 cards, 6 suits, 12 ranks each.
// Both duelists draw from it, and a played card crosses the table into
// the other hand next turn. Suits are told apart by shape AND colour.
export const SUITS = [
  { id: 'ember', name: 'EMBER', colour: '#e85d3a', deep: '#8f2f16', shape: 'flame',
    verb: 'Burn', blurb: 'Direct damage; chains multiply.' },
  { id: 'tide', name: 'TIDE', colour: '#3e7fc7', deep: '#1d4470', shape: 'wave',
    verb: 'Ward', blurb: 'Shield yourself and draw.' },
  { id: 'thorn', name: 'THORN', colour: '#4fae4a', deep: '#245c22', shape: 'leaf',
    verb: 'Bleed', blurb: 'Damage now, poison every turn.' },
  { id: 'coin', name: 'COIN', colour: '#d9a441', deep: '#7d5a14', shape: 'coin',
    verb: 'Plunder', blurb: 'Damage and steal gold.' },
  { id: 'moon', name: 'MOON', colour: '#8b5fc7', deep: '#4a2d73', shape: 'moon',
    verb: 'Snatch', blurb: 'Steal a card from their hand.' },
  { id: 'key', name: 'KEY', colour: '#2fbfa5', deep: '#146354', shape: 'key',
    verb: 'Seal', blurb: 'Damage, then SEALED forever.' },
];

const NAMES = {
  ember: ['Spark', 'Cinder', 'Kindling', 'Ember Kiss', 'Coal Heart', 'Flare',
    'Ash Dancer', 'Bonfire', 'Wildfire', 'Phoenix Tail', 'Dragon Breath', 'Sunfall'],
  tide: ['Droplet', 'Ripple', 'Foam Veil', 'Undertow', 'Shell Guard', 'Tidepool',
    'River Bend', 'Breaker', 'Deep Current', 'Storm Surge', 'Leviathan', 'Moon Tide'],
  thorn: ['Splinter', 'Briar', 'Nettle', 'Rose Thorn', 'Ivy Coil', 'Bramble',
    'Widow Vine', 'Thorn Crown', 'Poison Bloom', 'Elder Root', 'Night Garden', 'World Tree'],
  coin: ['Copper Bit', 'Lucky Penny', 'Purse String', 'Silver Tongue', 'Gilded Lie',
    'Vault Crack', 'Golden Handshake', 'Midas Glove', 'Dragon Hoard', 'Royal Mint',
    'Crown Jewel', 'Whole Treasury'],
  moon: ['Pale Glance', 'Cat Burglar', 'Silk Gloves', 'Pickpocket', 'Mirror Step',
    'Velvet Heist', 'Night Market', 'Stolen Shadow', 'Moonlit Swap', 'Grand Illusion',
    'Eclipse', 'Thief of Hours'],
  key: ['Bent Pin', 'Padlock', 'Wax Seal', 'Iron Bolt', 'Secret Drawer', 'Oath Ring',
    'Vault Door', 'Master Key', 'Sealed Verdict', 'Dragon Lock', 'Gate of Dawn',
    'Key to Everything'],
};

export function suitOf(card) {
  return SUITS.find((s) => s.id === card.suit);
}

// Power grows with rank; cost is the energy to play it. High cards are
// devastating — and then they land in your rival's hand. That is the game.
export function makeCard(suitId, rank) {
  const power = 2 + rank * 2;
  const cost = rank <= 3 ? 1 : rank <= 7 ? 2 : rank <= 10 ? 3 : 4;
  return {
    id: `${suitId}-${rank}`,
    suit: suitId,
    rank,
    name: NAMES[suitId][rank - 1],
    power,
    cost,
    sealed: suitId === 'key',
    stolen: false,
  };
}

export function buildSharedDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 12; rank++) deck.push(makeCard(suit.id, rank));
  }
  return deck; // exactly 72
}

export function effectText(card) {
  const p = card.power;
  switch (card.suit) {
    case 'ember': return `Deal ${p} damage`;
    case 'tide': return `Gain ${p} shield, draw 1`;
    case 'thorn': return `Deal ${Math.ceil(p / 2)}, poison ${Math.ceil(p / 3)}/turn`;
    case 'coin': return `Deal ${Math.ceil(p / 2)}, steal ${card.rank * 3} gold`;
    case 'moon': return `Deal ${Math.ceil(p / 3)}, steal a rival card`;
    case 'key': return `Deal ${Math.ceil(p * 0.75)}, SEALED forever`;
    default: return '';
  }
}

export function shuffle(deck, rng) {
  const a = [...deck];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Deterministic rng so screenshot states and replays are reproducible.
export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Draw the suit glyph: flame, wave, leaf, coin, crescent or key.
export function drawSuitGlyph(ctx, shape, x, y, size, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  const s = size;
  if (shape === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.8, -s * 0.2, s * 0.6, s * 0.7, 0, s);
    ctx.bezierCurveTo(-s * 0.6, s * 0.7, -s * 0.8, -s * 0.2, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.45, s * 0.28, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'wave') {
    ctx.lineWidth = s * 0.34;
    ctx.lineCap = 'round';
    for (const dy of [-0.45, 0.25]) {
      ctx.beginPath();
      ctx.moveTo(-s, s * dy);
      ctx.bezierCurveTo(-s * 0.4, s * (dy - 0.7), s * 0.4, s * (dy + 0.7), s, s * dy);
      ctx.stroke();
    }
  } else if (shape === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s, -s * 0.4, s * 0.7, s * 0.8, 0, s);
    ctx.bezierCurveTo(-s * 0.7, s * 0.8, -s, -s * 0.4, 0, -s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = s * 0.14;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.8);
    ctx.lineTo(0, s * 0.9);
    ctx.stroke();
  } else if (shape === 'coin') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = s * 0.16;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = `bold ${s * 1.05}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('G', 0, s * 0.06);
  } else if (shape === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.95, Math.PI * 0.35, Math.PI * 1.65);
    ctx.bezierCurveTo(-s * 0.15, -s * 0.45, -s * 0.15, s * 0.45, Math.cos(Math.PI * 0.35) * s * 0.95, Math.sin(Math.PI * 0.35) * s * 0.95);
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'key') {
    ctx.lineWidth = s * 0.3;
    ctx.beginPath();
    ctx.arc(-s * 0.35, -s * 0.35, s * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.85, s * 0.85);
    ctx.moveTo(s * 0.5, s * 0.5);
    ctx.lineTo(s * 0.95, s * 0.35);
    ctx.moveTo(s * 0.75, s * 0.75);
    ctx.lineTo(s * 1.05, s * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}
