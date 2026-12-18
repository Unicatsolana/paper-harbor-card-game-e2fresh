// opponent.js — Mira the Mapmaker: her next card is always face-up as an
// intent, so every turn is read-and-counter, never a surprise.

import { FINISH_DISTANCE } from './rules.js';

// Mira picks the intent that hurts most from where the race stands:
// behind -> she sails; ahead -> she waves you back; hurt -> she anchors.
export function chooseIntent(state) {
  const hand = state.rival.hand;
  if (!hand.length) return null;
  const gap = state.rival.distance - state.player.distance;
  const score = (card) => {
    let s = card.value;
    if (gap < 0 && (card.suit === 'wind' || card.suit === 'compass')) s += 6;
    if (gap >= 0 && card.suit === 'wave') s += 6;
    if (state.rival.hull <= 5 && card.suit === 'anchor') s += 7;
    if (state.rival.distance + card.value >= FINISH_DISTANCE && card.suit !== 'wave') s += 20;
    return s;
  };
  return [...hand].sort((a, b) => score(b) - score(a))[0];
}

// The counter printed under the intent banner, in plain words.
export function counterHint(intent) {
  if (!intent) return '';
  switch (intent.suit) {
    case 'wave':   return 'Counter: play ANCHOR ■ to block, or SAIL ◆ for shield';
    case 'wind':
    case 'compass': return 'Counter: play WAVE ● to push her back';
    case 'sail':   return 'Counter: WAVE ● now, before her shield sets';
    case 'anchor': return 'Counter: race — play WIND ▲ while she repairs';
    default:       return '';
  }
}

export function intentText(intent) {
  if (!intent) return 'Mira is drawing…';
  const v = intent.value;
  switch (intent.suit) {
    case 'wind':    return `MIRA INTENDS: GUST ${v} — she sails +${v}`;
    case 'compass': return `MIRA INTENDS: COMPASS ${v} — she sails +${v}`;
    case 'wave':    return `MIRA INTENDS: WAVE ${v} — you are pushed −${v}`;
    case 'sail':    return `MIRA INTENDS: SAIL ${v} — she sails +${Math.ceil(v / 2)}, shield up`;
    case 'anchor':  return `MIRA INTENDS: ANCHOR ${v} — she repairs hull`;
    default:        return '';
  }
}

// Resolve Mira's intent after the player's play; shield and block soak it.
export function resolveIntent(state) {
  const intent = state.intent;
  const lines = [];
  if (!intent) return lines;
  const v = intent.value;
  if (intent.suit === 'wind' || intent.suit === 'compass') {
    state.rival.distance = Math.min(FINISH_DISTANCE, state.rival.distance + v);
    lines.push(`Mira gusts to ${state.rival.distance}/${FINISH_DISTANCE}`);
  } else if (intent.suit === 'wave') {
    if (state.player.blocking) {
      lines.push('Your anchor holds — the wave breaks harmlessly');
    } else {
      const soaked = Math.min(state.player.shield, v);
      const push = v - soaked;
      state.player.distance = Math.max(0, state.player.distance - push);
      if (v >= 5 && soaked === 0) { state.player.hull -= 2; lines.push('The wave cracks your hull: −2'); }
      lines.push(soaked ? `Shield soaks ${soaked}, you slip back ${push}` : `You are pushed back to ${state.player.distance}`);
    }
  } else if (intent.suit === 'sail') {
    state.rival.distance = Math.min(FINISH_DISTANCE, state.rival.distance + Math.ceil(v / 2));
    lines.push(`Mira sails to ${state.rival.distance}/${FINISH_DISTANCE}`);
  } else if (intent.suit === 'anchor') {
    state.rival.hull = Math.min(12, state.rival.hull + Math.ceil(v / 2));
    lines.push(`Mira repairs to Hull ${state.rival.hull}`);
  }
  state.player.shield = 0;
  state.player.blocking = false;
  return lines;
}
