// main.js — game state, turn flow and input for Paper Harbor.
// Screens: title -> table -> victory/defeat. Debug states for screenshots:
// ?state=table | win | lose opens that screen in a real, playable position.

import { buildDeck, shuffleDeck, makeCard } from './cards.js';
import {
  ENERGY_PER_TURN, HAND_SIZE, MAX_HULL,
  previewPlay, resolvePlayerPlay, raceWinner,
} from './rules.js';
import { chooseIntent, resolveIntent } from './opponent.js';
import { tableHtml, titleHtml, endHtml } from './render.js';
import { splashAt, paperConfetti, shakeBoat } from './effects.js';

const root = document.getElementById('app');
let state = null;

function newRacer() {
  return { distance: 0, hull: MAX_HULL, hand: [], deck: [], shield: 0, blocking: false };
}

function drawUp(racer) {
  while (racer.hand.length < HAND_SIZE) {
    if (!racer.deck.length) racer.deck = buildDeck((d) => shuffleDeck(d));
    racer.hand.push(racer.deck.pop());
  }
}

function freshGame() {
  state = {
    screen: 'table', turn: 1, energy: ENERGY_PER_TURN, selected: [],
    player: newRacer(), rival: newRacer(), intent: null,
    log: 'Mira shows her next card. Pick up to 2 cards and counter it.',
    busy: false, justDealt: true,
  };
  state.player.deck = buildDeck((d) => shuffleDeck(d));
  state.rival.deck = buildDeck((d) => shuffleDeck(d));
  drawUp(state.player);
  drawUp(state.rival);
  state.intent = chooseIntent(state);
  return state;
}

// A fixed mid-race position: the cover shot, and a real playable state.
function demoTable() {
  freshGame();
  state.turn = 6;
  state.player.distance = 14; state.player.hull = 9;
  state.rival.distance = 17; state.rival.hull = 10;
  state.player.hand = [
    makeCard('wind', 4), makeCard('sail', 3), makeCard('wave', 5),
    makeCard('anchor', 3), makeCard('compass', 4),
  ];
  state.rival.hand = [
    makeCard('wind', 6), makeCard('wave', 4), makeCard('sail', 5),
    makeCard('anchor', 2), makeCard('wind', 3),
  ];
  state.intent = state.rival.hand[0];
  state.selected = [state.player.hand[0].id, state.player.hand[1].id];
  state.energy = 0;
  state.log = 'TAILWIND ready: Wind 4 counts double. Mira intends GUST 6 — race her or counter with WAVE 5?';
  state.justDealt = false;
  return state;
}

function selectedCards() {
  return state.player.hand.filter((c) => state.selected.includes(c.id));
}

function render() {
  if (state.screen === 'title') {
    const samples = [makeCard('wind', 6), makeCard('wave', 5), makeCard('compass', 4), makeCard('anchor', 3)];
    root.innerHTML = titleHtml(samples);
    document.getElementById('start-button').addEventListener('click', () => { freshGame(); render(); });
    return;
  }
  if (state.screen === 'win' || state.screen === 'lose') {
    root.innerHTML = endHtml(state, state.screen === 'win');
    document.getElementById('again-button').addEventListener('click', () => { freshGame(); render(); });
    if (state.screen === 'win') paperConfetti();
    return;
  }
  root.innerHTML = tableHtml(state, previewPlay(selectedCards()));
  state.justDealt = false;
  root.querySelectorAll('.hand-player .card').forEach((el) => {
    el.addEventListener('click', () => toggleCard(Number(el.dataset.cardId)));
  });
  document.getElementById('play-button').addEventListener('click', playTurn);
}

function toggleCard(id) {
  if (state.busy) return;
  const card = state.player.hand.find((c) => c.id === id);
  if (state.selected.includes(id)) {
    state.selected = state.selected.filter((s) => s !== id);
    state.energy += card.cost;
  } else if (state.selected.length < 2 && state.energy >= card.cost) {
    state.selected.push(id);
    state.energy -= card.cost;
  } else {
    state.log = state.selected.length >= 2
      ? 'Two cards max — that is the combo. Click one to take it back.'
      : `Not enough energy for cost ${card.cost}.`;
  }
  render();
}

function finishIfWon() {
  const winner = raceWinner(state);
  if (!winner) return false;
  state.screen = winner === 'player' ? 'win' : 'lose';
  render();
  return true;
}

function playTurn() {
  if (state.busy || state.screen !== 'table') return;
  state.busy = true;
  const played = selectedCards();
  const lines = played.length ? resolvePlayerPlay(state, played) : ['You hold your cards and watch the water.'];
  state.player.hand = state.player.hand.filter((c) => !state.selected.includes(c.id));
  state.selected = [];
  state.log = lines.join(' · ');
  render();
  const boat = document.getElementById('boat-player');
  if (boat) {
    const r = boat.getBoundingClientRect();
    splashAt(r.left + r.width / 2, r.top + r.height, 16);
  }
  if (finishIfWon()) return;
  setTimeout(() => {
    const intentLines = resolveIntent(state);
    state.rival.hand = state.rival.hand.filter((c) => !state.intent || c.id !== state.intent.id);
    state.log = intentLines.join(' · ') || state.log;
    render();
    shakeBoat(document.getElementById('boat-player'));
    if (finishIfWon()) return;
    setTimeout(() => {
      drawUp(state.player);
      drawUp(state.rival);
      state.intent = chooseIntent(state);
      state.energy = ENERGY_PER_TURN;
      state.turn += 1;
      state.busy = false;
      state.justDealt = true;
      render();
    }, 650);
  }, 800);
}

document.addEventListener('keydown', (event) => {
  if (!state) return;
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    freshGame(); render(); return;
  }
  if (state.screen !== 'table') return;
  const index = Number(event.key) - 1;
  if (index >= 0 && index < state.player.hand.length) toggleCard(state.player.hand[index].id);
  if (event.key === 'Enter') playTurn();
});

// Boot: title by default; ?state= opens a screen for screenshots and testing.
const boot = new URLSearchParams(location.search).get('state');
if (boot === 'table') { demoTable(); render(); }
else if (boot === 'win' || boot === 'lose') {
  demoTable();
  if (boot === 'win') { state.player.distance = 30; state.rival.distance = 24; state.player.hull = 7; }
  else { state.rival.distance = 30; state.player.distance = 21; state.player.hull = 4; }
  state.turn = 11;
  state.screen = boot;
  render();
} else {
  state = { screen: 'title' };
  render();
}
