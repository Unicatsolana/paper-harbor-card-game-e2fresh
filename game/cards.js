// cards.js — the five canal suits and the deck they are dealt from.
// Every suit is told apart by colour AND shape, never by text alone.

export const SUITS = {
  wind:    { shape: '▲', colour: '#0b8f8c', name: 'WIND',    verb: 'Gust' },
  wave:    { shape: '●', colour: '#2456d6', name: 'WAVE',    verb: 'Wave' },
  sail:    { shape: '◆', colour: '#e86a10', name: 'SAIL',    verb: 'Sail' },
  anchor:  { shape: '■', colour: '#6d3bd1', name: 'ANCHOR',  verb: 'Anchor' },
  compass: { shape: '★', colour: '#d81b4c', name: 'COMPASS', verb: 'Compass' },
};

// One line of rules text per suit, printed on the card face.
export function cardEffectText(card) {
  const v = card.value;
  switch (card.suit) {
    case 'wind':    return `Sail +${v}`;
    case 'wave':    return `Push rival −${v}`;
    case 'sail':    return `Sail +${Math.ceil(v / 2)}, Shield ${Math.ceil(v / 2)}`;
    case 'anchor':  return `Block, Hull +${Math.ceil(v / 2)}`;
    case 'compass': return `Sail +${v}, wild suit`;
    default:        return '';
  }
}

let nextId = 1;
export function makeCard(suit, value) {
  return { id: nextId++, suit, value, cost: value >= 6 ? 3 : value >= 4 ? 2 : 1 };
}

// A 40-card canal deck: values 2–7 in every suit, compasses rarer and dearer.
export function buildDeck(shuffle) {
  const deck = [];
  for (const suit of ['wind', 'wave', 'sail', 'anchor']) {
    for (const value of [2, 3, 4, 5, 6, 7, 3, 5]) deck.push(makeCard(suit, value));
  }
  for (const value of [3, 4, 5, 6]) deck.push(makeCard('compass', value));
  return shuffle(deck);
}

export function shuffleDeck(deck, random = Math.random) {
  const cards = [...deck];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
