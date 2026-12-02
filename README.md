# Wordfall — Catch Letters, Spell Words

[![Wordfall](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/haidildariell/word-game-v1/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/haidildariell/word-game-v1/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

## How to play

Letters rain down from the top of the screen. Click a falling tile to catch
it into your word tray (max 8 letters). When your tray spells a real English
word, click SUBMIT WORD. A valid word scores points — word length times
letter rarity — the tiles vanish, and valid words in a row build a combo
multiplier up to x4. A wrong word costs a life, and so does any tile that
hits the floor. You have 3 lives. Every 120 points the rain falls faster.

## Controls

- Mouse: click a tile to catch it, click a tray letter to throw it back out,
  click SUBMIT WORD to score.
- Keyboard: Left/Right pick a column, Enter catches the lowest tile in that
  column, S submits the word, Backspace drops the last tray letter,
  R restarts.

## The twist

Wordfall is a word game played like a catch game: the letters you need are
falling right now, and so are the ones you do not need. Rare letters
(Q, Z, J, X) pay 8–10 points each but fall just as fast as common ones, so
every catch is a choice between a safe short word and a risky big one.

## Run it

Serve `game/` with any static server and open `index.html` — fully offline,
no network requests. Screenshot states: `?shot=start|play|end&seed=1`.

SPDX-License-Identifier: MIT
