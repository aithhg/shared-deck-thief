# SHARED DECK THIEF

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/aithhg/shared-deck-thief/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/aithhg/shared-deck-thief/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

**Every card you play enters your rival's hand next turn.**

One shared 72-card deck feeds both duelists. Play a card and it crosses
the table: next turn it sits in your rival's hand, ready to be used
against you. Their plays cross back into yours. So feed them junk,
keep the treasure, seal what must never cross, and steal what they
were saving.

**72 cards · 12 rivals · 6 suits · 36 relics · 18 contracts · 3 acts**

## How to play

Open `game/index.html` in any modern browser — it runs fully offline,
no build step, no libraries, no network.

- **Click a card** or press **1–5** to play it (energy gems refill each turn)
- **E / Enter** — end turn; the rival plays, then the crossing happens
- **S** — sort your hand by cost (cheapest feed first)
- **M** — the road map of 12 rivals · **C** — the codex

## The six suits

| Suit | Verb | Effect |
| --- | --- | --- |
| Ember | Burn | Direct damage |
| Tide | Ward | Shield + draw from the shared deck |
| Thorn | Poison | Poison that ticks every rival turn |
| Coin | Loot | Steal gold, chip damage |
| Moon | Steal | Snatch a card out of the rival's face-up hand |
| Key | Seal | Sealed — this card never crosses to the rival |

Playing 3+ cards in a turn builds a **STEAL CHAIN** for bonus damage.
Beat a rival, steal one of 36 relics, and climb three acts from the
Velvet Foyer to Aurelia, the First Thief, at the Midnight Table.

## Layout

```
game/index.html        the page (1280×800 canvas)
game/src/main.js       state machine, shared-deck rules, rival AI, shot scenes
game/src/palette.js    emerald / ivory / gold palette and text helpers
game/src/cards.js      6 suits × 12 ranks = the 72-card shared deck
game/src/rivals.js     12 rivals, 36 relics, 18 contracts
game/src/table.js      felt table, cards, portraits, bars, buttons
game/src/codex.js      rival road map, codex, trophy, victory/defeat
game/src/feel.js       floaters, flying cards, banners, shake, flash
game/src/particles.js  bursts, coin fountains, gold motes
game/src/audio.js      synthesized WebAudio SFX (no audio files)
main.ts                make.fun hand-in: copies game/ + screenshots/, writes dossier.json
vendor/makefun-game.ts official make.fun kit (unmodified)
screenshots/           cover, STEAL CHAIN duel, rival map, grand finale
shots.json             how each screenshot is rendered (?shot=cover|chain|rivals|finale)
```

Screenshot scenes are deterministic: `game/index.html?shot=cover`,
`?shot=chain`, `?shot=rivals`, `?shot=finale` (plus `?shot=lose`).

## Hand-in

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts
```

Copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` via the kit's `buildDossier` with the bounty's caps.

## Licence

MIT — see `LICENSE`.
