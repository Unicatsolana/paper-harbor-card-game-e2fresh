// rules.js — how a played pair of cards moves boats, and who wins.
// Cards combine three ways, and the preview names the combo before you commit:
//   Surge    two of a suit (compass is wild)  -> Sail +3
//   Tailwind Wind played with Sail            -> the Wind card counts double
//   Chain    values in sequence (4 with 5)     -> Sail +2 and Hull +1

export const FINISH_DISTANCE = 30;
export const MAX_HULL = 12;
export const ENERGY_PER_TURN = 3;
export const HAND_SIZE = 5;

export function comboOf(selected) {
  if (selected.length < 2) return null;
  const [a, b] = selected;
  const wild = a.suit === 'compass' || b.suit === 'compass';
  if (a.suit === b.suit || wild) {
    return { name: 'SURGE', text: 'Same suit: Sail +3', sail: 3, hull: 0, doubleWind: false };
  }
  const suits = [a.suit, b.suit].sort().join('+');
  if (suits === 'sail+wind') {
    return { name: 'TAILWIND', text: 'Wind counts double', sail: 0, hull: 0, doubleWind: true };
  }
  if (Math.abs(a.value - b.value) === 1) {
    return { name: 'CHAIN', text: 'Sequence: Sail +2, Hull +1', sail: 2, hull: 1, doubleWind: false };
  }
  return null;
}

// Total effect of a selection, shown live in the preview strip.
export function previewPlay(selected) {
  const combo = comboOf(selected);
  const total = { sail: 0, push: 0, shield: 0, hull: 0, block: false, combo };
  for (const card of selected) {
    const v = card.value;
    if (card.suit === 'wind') total.sail += combo?.doubleWind ? v * 2 : v;
    if (card.suit === 'compass') total.sail += v;
    if (card.suit === 'wave') total.push += v;
    if (card.suit === 'sail') { total.sail += Math.ceil(v / 2); total.shield += Math.ceil(v / 2); }
    if (card.suit === 'anchor') { total.block = true; total.hull += Math.ceil(v / 2); }
  }
  if (combo) { total.sail += combo.sail; total.hull += combo.hull; }
  return total;
}

// Apply the player's play to the race state; returns log lines for the banner.
export function resolvePlayerPlay(state, selected) {
  const effect = previewPlay(selected);
  const lines = [];
  state.player.distance = Math.min(FINISH_DISTANCE, state.player.distance + effect.sail);
  if (effect.sail) lines.push(`You sail +${effect.sail} → ${state.player.distance}/${FINISH_DISTANCE}`);
  if (effect.push) {
    const before = state.rival.distance;
    state.rival.distance = Math.max(0, before - effect.push);
    // A wave that shoves the rival into the canal wall also cracks her hull.
    if (effect.push >= 5) { state.rival.hull -= 2; lines.push(`Wave slams Mira into the wall: Hull −2`); }
    lines.push(`Mira pushed back to ${state.rival.distance}`);
  }
  state.player.shield = effect.shield;
  state.player.blocking = effect.block;
  if (effect.hull) {
    state.player.hull = Math.min(MAX_HULL, state.player.hull + effect.hull);
    lines.push(`Hull repaired to ${state.player.hull}`);
  }
  if (effect.combo) lines.unshift(`${effect.combo.name}! ${effect.combo.text}`);
  return lines;
}

export function raceWinner(state) {
  if (state.player.distance >= FINISH_DISTANCE || state.rival.hull <= 0) return 'player';
  if (state.rival.distance >= FINISH_DISTANCE || state.player.hull <= 0) return 'rival';
  return null;
}
