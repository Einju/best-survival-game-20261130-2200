// Configuration constants for Emberfall

export const WORLD = {
  width: 2400,
  height: 1800,
  treeCount: 40,
  rockCount: 30,
  bushCount: 35,
};

export const PLAYER = {
  speed: 150,
  radius: 16,
  maxHealth: 100,
  maxHunger: 100,
  dayHungerDrain: 0.6,
  nightHungerDrain: 1.5,
  starveDamage: 3.5,
  regenRate: 2.0,
  shelterRegenBonus: 4.0,
  berryHungerRestore: 35,
  hatchetRange: 55,
  hatchetCooldown: 0.35,
  gatherRange: 60,
};

export const BUILDINGS = {
  campfire: { name: 'Campfire', wood: 5, stone: 3, lightRadius: 240 },
  shelter: { name: 'Shelter', wood: 8, stone: 0, width: 50, height: 50 },
  torch: { name: 'Torch', wood: 1, stone: 0, lightRadius: 110 },
};

export const WOLVES = {
  count: 4,
  speed: 115,
  radius: 18,
  damage: 15,
  biteCooldown: 1.2,
  hitsToKill: 3,
};

export const TIME = {
  dayDuration: 120, // seconds per full day
};

export const COLORS = {
  daySky: '#4a82c9',
  duskSky: '#c97538',
  nightSky: '#0e1628',
  grass: '#3b5c2a',
  grassNight: '#1d2e14',
  pond: '#2d6a87',
  wood: '#8c5b36',
  stone: '#737373',
  berry: '#b83b3b',
  uiBg: '#2c221e',
  uiBorder: '#5c463b',
  uiText: '#f5e6d3',
};
