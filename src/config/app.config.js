export const APP_CONFIG = {
  name: 'NEON SNAKE',
  subtitle: 'PLAY. SURVIVE. DOMINATE.',
  version: '1.0.0',
  storagePrefix: 'neon-snake-'
};

export const SKINS = [
  { id: 'matrix', name: 'Matrix', color: '#39ff78', glow: '#39ff78', unlocked: true },
  { id: 'cyber', name: 'Cyber Blue', color: '#00e5ff', glow: '#00e5ff', unlocked: true },
  { id: 'plasma', name: 'Plasma', color: '#c084fc', glow: '#c084fc', unlocked: true }
];

export const LEVELS = [
  { level: 1, target: 5, speed: 145 },
  { level: 2, target: 10, speed: 125 },
  { level: 3, target: 16, speed: 108 },
  { level: 4, target: 23, speed: 92 },
  { level: 5, target: 31, speed: 78 }
];
