// rivals.js — 12 rivals across 3 acts, 36 relics, 18 contracts.
// Each rival bends the shared deck a different way, so the card you
// hand them is a decision you can read and counter.
export const RIVALS = [
  { name: 'Pip the Pickpocket', title: 'Act I · Alley Rat', hp: 42, energy: 3,
    trait: 'Steals your cheapest card', hue: '#e8933a', hat: 'cap', skill: 0.35 },
  { name: 'Madame Velvet', title: 'Act I · Card Sharp', hp: 50, energy: 3,
    trait: 'Moon cards hit twice', hue: '#d95f8e', hat: 'veil', skill: 0.45 },
  { name: 'Brother Briar', title: 'Act I · Thorn Monk', hp: 58, energy: 3,
    trait: 'Poison never fades', hue: '#4fae4a', hat: 'hood', skill: 0.5 },
  { name: 'Captain Undertow', title: 'Act I · Tide Pirate', hp: 64, energy: 3,
    trait: 'Shield becomes damage', hue: '#3e7fc7', hat: 'tricorn', skill: 0.55 },
  { name: 'The Gilded Twins', title: 'Act II · Coin Royalty', hp: 74, energy: 4,
    trait: 'Gold heals them', hue: '#d9a441', hat: 'crown', skill: 0.6 },
  { name: 'Sister Cinder', title: 'Act II · Ember Nun', hp: 80, energy: 4,
    trait: 'Ember chains burn hotter', hue: '#e85d3a', hat: 'hood', skill: 0.65 },
  { name: 'Locksmith Ludo', title: 'Act II · Key Keeper', hp: 86, energy: 4,
    trait: 'Seals your best card', hue: '#2fbfa5', hat: 'cap', skill: 0.7 },
  { name: 'The Mirror Dealer', title: 'Act II · Your Reflection', hp: 92, energy: 4,
    trait: 'Copies your last play', hue: '#9ad1ff', hat: 'mask', skill: 0.75 },
  { name: 'Baron von Vault', title: 'Act III · Treasury Lord', hp: 104, energy: 4,
    trait: 'Starts with 30 shield', hue: '#c7b299', hat: 'crown', skill: 0.8 },
  { name: 'Queen of Thorns', title: 'Act III · Night Garden', hp: 112, energy: 5,
    trait: 'Every card poisons', hue: '#7ed957', hat: 'crown', skill: 0.85 },
  { name: 'The Eclipse', title: 'Act III · Moon Thief', hp: 120, energy: 5,
    trait: 'Steals two cards a turn', hue: '#8b5fc7', hat: 'veil', skill: 0.9 },
  { name: 'THE HOUSE', title: 'Act III · It Always Wins?', hp: 140, energy: 5,
    trait: 'Plays your own deck perfectly', hue: '#f4d67c', hat: 'mask', skill: 1 },
];

const RELIC_NAMES = [
  'Velvet Gloves', 'Loaded Die', 'Second Sleeve', 'Marked Deck', 'Iron Purse',
  'Thief\'s Lantern', 'Silent Shoes', 'Glass Eye', 'Forged Seal', 'Pocket Mirror',
  'Golden Lockpick', 'Smuggler\'s Coat', 'Lucky Horseshoe', 'Poison Ring',
  'Tide Pearl', 'Ember Heart', 'Thorn Crown', 'Moon Coin', 'Skeleton Key',
  'Gambler\'s Chip', 'Hidden Pocket', 'Wax Mask', 'Silver Tongue', 'Cursed Ruby',
  'Phoenix Feather', 'Leviathan Scale', 'World Seed', 'Dragon Tooth', 'Star Map',
  'Hourglass', 'Ink of Names', 'Vault Heart', 'Crown of Coins', 'Eclipse Lens',
  'Dealer\'s Chair', 'The House Edge',
];

const RELIC_EFFECTS = [
  '+1 card each turn', 'Chains start at ×2', 'Steal +1 card', 'Sealed cards heal 4',
  'Shield carries over', 'First card costs 0', 'Poison +2', 'Gold heals 1 per 10',
  'Rival hand revealed', 'Draw when hurt', '+10 max health', 'Ember +3 damage',
];

export const RELICS = RELIC_NAMES.map((name, i) => ({
  name,
  effect: RELIC_EFFECTS[i % RELIC_EFFECTS.length],
  tier: i < 12 ? 'Common' : i < 24 ? 'Rare' : 'Legendary',
}));

const CONTRACT_NAMES = [
  'Win without sealing', 'Chain ×5 in one turn', 'Steal 6 cards', 'Win at full health',
  'Play only Ember', 'Never end with cards', 'Win in 5 turns', 'Poison for 40 total',
  'Steal 100 gold', 'Seal 4 cards', 'Win with 1 health', 'Chain ×8 in one turn',
  'Steal a rank-12 card', 'Shield 50 in a duel', 'Win three duels straight',
  'Beat THE HOUSE', 'Collect 12 relics', 'Finish all 3 acts',
];

export const CONTRACTS = CONTRACT_NAMES.map((name, i) => ({
  name,
  reward: 20 + i * 5,
}));

export const SCALE = '72 CARDS · 12 RIVALS · 6 SUITS · 36 RELICS · 18 CONTRACTS · 3 ACTS';
