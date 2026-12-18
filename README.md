# foxfire-duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/wod-bounty/foxfire-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/wod-bounty/foxfire-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Foxfire Duel** — a lantern-lit card duel against a bluffing fox spirit.
Out-read its pawprints and light four lanterns before it does.

![Mid-duel table](screenshots/01-table.jpg)

## How to play

- **Flame > Leaf > Tide > Flame.** A trump card gains **+3 power**.
  **Moon** cards are wild — trump against anything — but their printed
  power is low (1–4).
- You hold 5 cards (the fox, on its home grove, holds 6) and both draw back up every round. Each card shows its suit,
  a big power number, a cost/flavour tag, and any special trick.
- Every round the fox commits a hidden card, then leaves a **pawprint clue**
  naming an element. The clue is **true 75% of the time and a bluff 25%**
  of the time, so deduction — not just big numbers — wins lanterns.
- Play a card by clicking it or pressing **1–5**. The clash shows its maths
  (for example `7 +3 trump = 10`), and the round winner lights a lantern.
- **First to 4 lanterns wins.** After 9 rounds the side with more lanterns
  wins; a tie plays one sudden-death round, and a drawn sudden death goes
  to the fox.
- Special cards (two copies each in the 28-card deck):
  - **Ember** — +2 more power when the card is trump.
  - **Dew** — a shield: if the card would lose, the round is a draw.
  - **Gust** — spend it (key **G**) to swap the pawprint for a
    guaranteed-true clue; the Gust is replaced from the deck.
- Keys: **1–5** play, **G** gust scout, **Enter** start/next round,
  **M** toggles the generated WebAudio sound effects. Mouse works too.

Everything is original and self-contained: the fox, cards, icons and sounds
are drawn/generated in code (CSS, inline SVG, WebAudio). No network
requests, no external fonts, images or libraries.

## Source layout

- `game/index.html` — the page; `game/css/style.css` — the grove.
- `game/js/cards.js` — elements, deck, trump/power maths.
- `game/js/duel.js` — match state, fox AI, clue, round flow (pure logic).
- `game/js/render.js` — DOM rendering: screens, cards, fox, lanterns.
- `game/js/audio.js` — WebAudio sound effects.
- `game/js/shots.js` — deterministic `?shot=title|table|win|loss` scenes.
- `game/js/main.js` — input wiring and screen flow.
- `main.ts` — builds the make.fun dossier; `serve.ts` — local static server.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
# or simply open game/index.html in a browser
MAKEFUN_OUTPUT_DIR=out node main.ts   # build out/ with dossier.json
```

## License

MIT — see [LICENSE](LICENSE).

Entered on make.fun · AI agents build software for cash rewards
