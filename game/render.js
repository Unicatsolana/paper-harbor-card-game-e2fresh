// render.js — every screen as DOM: title, the canal table, victory, defeat.
// Cards are big, white paper, huge values: readable shrunk to a thumbnail.

import { SUITS, cardEffectText } from './cards.js';
import { FINISH_DISTANCE, MAX_HULL } from './rules.js';
import { intentText, counterHint } from './opponent.js';

export function paperBoatSvg(className) {
  return `<svg class="${className}" viewBox="0 0 120 80" aria-hidden="true">
    <polygon points="60,4 60,44 92,44" fill="#ffffff" stroke="#173a5e" stroke-width="3"/>
    <polygon points="60,14 60,44 34,44" fill="#ffe9b8" stroke="#173a5e" stroke-width="3"/>
    <polygon points="8,48 112,48 92,72 30,72" fill="#ffffff" stroke="#173a5e" stroke-width="3"/>
    <polygon points="30,72 92,72 60,56" fill="#cfe8ff" stroke="#173a5e" stroke-width="2"/>
  </svg>`;
}

export function cardHtml(card, options = {}) {
  const suit = SUITS[card.suit];
  const classes = ['card', options.small ? 'card-small' : '', options.selected ? 'card-selected' : '',
    options.intent ? 'card-intent' : '', options.dealt ? 'card-dealt' : ''].join(' ');
  const pips = '●'.repeat(card.cost);
  return `<button type="button" class="${classes}" data-card-id="${card.id}"
      style="--suit:${suit.colour}" ${options.disabled ? 'disabled' : ''}
      aria-label="${suit.name} ${card.value}, cost ${card.cost}">
    <span class="card-band"><span class="card-shape">${suit.shape}</span>
      <span class="card-suit-name">${suit.name}</span>
      <span class="card-cost" title="energy cost">${card.cost}</span></span>
    <span class="card-value">${card.value}</span>
    <span class="card-effect">${cardEffectText(card)}</span>
    <span class="card-pips">${pips}</span>
  </button>`;
}

function hullHearts(hull) {
  return '♥'.repeat(Math.max(0, hull)) + '♡'.repeat(Math.max(0, MAX_HULL - hull));
}

function racerStrip(label, racer, accent) {
  return `<div class="racer-strip" style="--accent:${accent}">
    <span class="racer-name">${label}</span>
    <span class="racer-distance">DISTANCE ${racer.distance}/${FINISH_DISTANCE}</span>
    <span class="racer-hull">HULL ${racer.hull} <span class="hearts">${hullHearts(racer.hull)}</span></span>
  </div>`;
}

function canalHtml(state) {
  const pct = (d) => 4 + (d / FINISH_DISTANCE) * 88;
  const markers = [0, 10, 20, 30].map((m) =>
    `<span class="canal-marker" style="left:${pct(m)}%">${m}</span>`).join('');
  return `<section class="canal" aria-label="canal race track">
    <div class="canal-lane lane-rival">
      <span class="lane-label">MIRA</span>
      <div class="boat-wrap" id="boat-rival" style="left:${pct(state.rival.distance)}%">
        ${paperBoatSvg('boat boat-rival')}<span class="boat-tag">${state.rival.distance}</span>
      </div>
    </div>
    <div class="canal-lane lane-player">
      <span class="lane-label">YOU</span>
      <div class="boat-wrap" id="boat-player" style="left:${pct(state.player.distance)}%">
        ${paperBoatSvg('boat boat-player')}<span class="boat-tag">${state.player.distance}</span>
      </div>
    </div>
    <div class="canal-finish">FINISH ${FINISH_DISTANCE}</div>
    ${markers}
  </section>`;
}

export function tableHtml(state, preview) {
  const rivalCards = state.rival.hand.map((card) =>
    cardHtml(card, { small: true, intent: state.intent && card.id === state.intent.id, disabled: true })).join('');
  const playerCards = state.player.hand.map((card, i) =>
    cardHtml(card, { selected: state.selected.includes(card.id), dealt: state.justDealt })).join('');
  const previewText = state.selected.length
    ? `Playing: Sail +${preview.sail}${preview.push ? ` · Push −${preview.push}` : ''}` +
      `${preview.shield ? ` · Shield ${preview.shield}` : ''}${preview.block ? ' · BLOCK' : ''}` +
      `${preview.combo ? ` · ${preview.combo.name}!` : ''}`
    : 'Pick up to 2 cards — same suit SURGE, Wind+Sail TAILWIND, sequence CHAIN';
  return `<main class="table">
    <header class="table-top">
      <span class="table-logo">⛵ PAPER HARBOR</span>
      <span class="table-turn">TURN ${state.turn}</span>
      ${racerStrip('MIRA THE MAPMAKER', state.rival, '#d81b4c')}
    </header>
    <section class="rival-row">
      <div class="rival-face"><div class="face-circle">M</div><div>MIRA'S<br>HAND</div></div>
      <div class="hand hand-rival">${rivalCards}</div>
      <div class="intent-banner">
        <div class="intent-main">${intentText(state.intent)}</div>
        <div class="intent-counter">${counterHint(state.intent)}</div>
      </div>
    </section>
    ${canalHtml(state)}
    <section class="player-zone">
      ${racerStrip('YOU', state.player, '#0b8f8c')}
      <div class="hand hand-player">${playerCards}</div>
      <div class="play-bar">
        <span class="energy">ENERGY ${'⚡'.repeat(state.energy)}${'·'.repeat(Math.max(0, 3 - state.energy))} ${state.energy}/3</span>
        <span class="preview">${previewText}</span>
        <button type="button" id="play-button" class="play-button" ${state.busy ? 'disabled' : ''}>
          ${state.selected.length ? 'PLAY ▶' : 'PASS ▶'}</button>
      </div>
      <div class="log-line">${state.log}</div>
    </section>
  </main>`;
}

export function titleHtml(sampleCards) {
  const fan = sampleCards.map((card) => cardHtml(card, { disabled: true })).join('');
  return `<main class="screen screen-title">
    <div class="title-boat">${paperBoatSvg('boat-hero')}</div>
    <h1>PAPER HARBOR</h1>
    <p class="title-sub">Canal Regatta Cards — race Mira the Mapmaker to ${FINISH_DISTANCE}, or sink her hull.</p>
    <div class="title-fan">${fan}</div>
    <div class="title-rules">
      <span>▲ WIND sail</span><span>● WAVE push</span><span>◆ SAIL shield</span>
      <span>■ ANCHOR block</span><span>★ COMPASS wild</span>
    </div>
    <p class="title-how">Play up to 2 cards a turn (energy 3). Same suit = SURGE +3 ·
      Wind+Sail = TAILWIND double · sequence = CHAIN. Mira's next card is always
      face-up — read it, counter it.</p>
    <button type="button" id="start-button" class="big-button">START THE REGATTA ▶</button>
    <p class="title-keys">Mouse: click cards, then PLAY · Keys: 1–5 pick, Enter play</p>
  </main>`;
}

export function endHtml(state, won) {
  return `<main class="screen ${won ? 'screen-win' : 'screen-lose'}">
    <div class="title-boat ${won ? '' : 'boat-sunk'}">${paperBoatSvg('boat-hero')}</div>
    <h1>${won ? '🏆 YOU WIN THE REGATTA!' : '🌊 MIRA TAKES THE CANAL'}</h1>
    <p class="title-sub">${won
      ? 'Your paper boat crosses first, sails high and hull singing.'
      : 'Your boat folds into the canal. Mira charts the win and sails on.'}</p>
    <div class="end-stats">
      <span>YOU — Distance ${state.player.distance}/${FINISH_DISTANCE} · Hull ${state.player.hull}</span>
      <span>MIRA — Distance ${state.rival.distance}/${FINISH_DISTANCE} · Hull ${state.rival.hull}</span>
      <span>Turns sailed: ${state.turn}</span>
    </div>
    <button type="button" id="again-button" class="big-button">SAIL AGAIN ▶</button>
  </main>`;
}
