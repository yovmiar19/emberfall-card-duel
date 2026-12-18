# EMBERFALL — Duel of the Ashen Court

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/yovmiar19/emberfall-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/yovmiar19/emberfall-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original fantasy card battler that plays offline in a desktop browser from
static files — no build step, no libraries, no network request.

You are **Seraphine, Ember Warden**, duelling **Morvath, the Ashen Tyrant** on a
floating obsidian table above a sea of lava. Both heroes start at **30 HP**;
burn the rival down to zero before your own court turns to ash.

## How to play

- Serve the `game/` folder with any static server and open it in Chrome:
  `python3 -m http.server --directory game 8080` → http://localhost:8080
- Click a glowing card in your fanned hand to play it (blue gem = mana cost,
  orange = attack, red = health). Spells ask you to click a target.
- Click a ready (glowing) minion, then click an enemy minion or the rival hero
  to attack. **Taunt** minions must be answered first.
- Mana grows by one each round (max 10) and refills every turn. Press
  **END TURN** (or `E`) and Morvath plays his own turn — he summons, casts,
  trades minions, guards with taunts and goes for lethal when he smells it.
- Keyboard: `1`–`9` play hand cards, `E` ends the turn, `Esc` cancels a
  selection, `M` mutes the WebAudio synth sounds.

## The court

20-card decks built from a 16-card original roster: Cinder Imps with **Charge**,
Obsidian Knights and Court Sentinels with **Taunt** (and **Aegis**, which eats
one whole blow), a **Lifesteal** Magma Serpent, a Dawn Phoenix, a Pyre Dragon
whose battlecry scorches the enemy court, plus Ember Bolts, a Falling Star,
Court Surge, Warden's Mend, Aegis of Dawn and the Tyrant's Decree. Every card
paints its own art in code — hand-drawn silhouettes over gradient skies — and
the table itself is a layered canvas scene: twin moons, a volcano, a lava sea,
glowing runes and rising embers, with screen shake, impact bursts and floating
damage numbers on every big hit.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `game.js`)
- `screenshots/` — title, mid-duel battle, victory and defeat (real renders)
- `main.ts` — Node 22 program that copies `game/` + `screenshots/` to
  `/output` and writes the judge's `dossier.json` via `vendor/makefun-game.ts`
  (`MAKEFUN_OUTPUT_DIR=out node main.ts` outside the grader)
- `vendor/makefun-game.ts` — the make.fun kit library, copied unchanged

MIT licensed. All names, art, sounds and rules are original to this entry.
