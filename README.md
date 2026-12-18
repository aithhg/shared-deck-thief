# SHARED DECK THIEF — Card Game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/aithhg/shared-deck-thief/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/aithhg/shared-deck-thief/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Every card you play enters your rival's hand next turn.**
A card duel for the make.fun
[best card game](https://make.fun/bounty/best-card-game-20261218-0000)
bounty. Both thieves draw from ONE shared deck — so your devastating
rank-12 Ember is a gift you hand your rival, unless you seal it with a
Key card or steal it back with a Moon card.

## The scale

- **72 cards · 12 rivals · 6 suits · 36 relics · 18 contracts · 3 acts**
- 6 suits, each a shape and a colour: Ember burns, Tide shields and
  draws, Thorn poisons, Coin plunders gold, Moon steals a card from
  the rival hand, Key seals a card so it never crosses the table
- STEAL CHAIN combos: every card played in a turn raises the chain
  and its damage — but every one of them crosses over
- Face-up rival hands with readable intent, crossing trays that show
  exactly which cards enter each hand next turn
- 12 rivals who bend the deck differently, relic choices between
  duels, a rival map and codex, synthesized WebAudio, gold-foil
  Canvas art — no emoji, no libraries, no network

## Play

Open `game/index.html` in a desktop browser. No build step, no
network requests, everything offline.

- **Click a card** (or press **1–5**) to play it. Watch it fly into
  your rival's hand.
- **E / END TURN** — your rival plays, and their cards enter YOUR hand.
- **M** rival map · **C** codex · **S** sound on/off

## Layout

- `game/index.html` + `game/src/` — palette, cards, rivals, table,
  codex, particles, feel, audio, main (one module per concern).
- `screenshots/` — cover, STEAL CHAIN ×5 duel, 12-rival road, Grand Finale.
- `main.ts` — hand-in program writing `dossier.json` via the kit's
  `vendor/makefun-game.ts`.
- `LICENSE` — MIT.
