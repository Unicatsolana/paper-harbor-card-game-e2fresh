// effects.js — paper confetti, canal splashes and the win flourish.
// Pure DOM/CSS particles; no assets, no network.

export function splashAt(x, y, count = 14) {
  for (let i = 0; i < count; i++) {
    const drop = document.createElement('div');
    drop.className = 'splash-drop';
    drop.style.left = `${x}px`;
    drop.style.top = `${y}px`;
    drop.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
    drop.style.setProperty('--dy', `${-30 - Math.random() * 90}px`);
    document.body.appendChild(drop);
    setTimeout(() => drop.remove(), 900);
  }
}

export function paperConfetti(count = 90) {
  const colours = ['#0b8f8c', '#2456d6', '#e86a10', '#6d3bd1', '#d81b4c', '#f5c518'];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('div');
    bit.className = 'confetti-bit';
    bit.style.left = `${Math.random() * 100}vw`;
    bit.style.background = colours[i % colours.length];
    bit.style.animationDelay = `${Math.random() * 0.7}s`;
    bit.style.setProperty('--spin', `${Math.random() * 720 - 360}deg`);
    document.body.appendChild(bit);
    setTimeout(() => bit.remove(), 4200);
  }
}

export function shakeBoat(element) {
  if (!element) return;
  element.classList.remove('boat-shake');
  void element.offsetWidth;
  element.classList.add('boat-shake');
}
