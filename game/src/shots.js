// Screenshot scenes staging with deterministic simulation

import { WORLD, TIME, PLAYER } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './render.js';

const STEP = 1 / 60;

export function stageShot(name, gameState) {
  const world = gameState.world;
  const player = gameState.player;
  const gather = gameState.gather;
  const build = gameState.build;
  const wolves = gameState.wolves;

  world.generate();

  if (name === 'day') {
    // 30 seconds of day gathering
    world.time = 25;
    player.inventory.wood = 5;
    player.inventory.stone = 2;
    player.inventory.berries = 4;

    // Find tree node nearest world center
    let nearestTree = null;
    let minDist = Infinity;
    const cx = WORLD.width / 2;
    const cy = WORLD.height / 2;
    for (const node of world.nodes) {
      if (node.type === 'tree') {
        const d = Math.hypot(node.x - cx, node.y - cy);
        if (d < minDist) {
          minDist = d;
          nearestTree = node;
        }
      }
    }

    if (nearestTree) {
      player.x = nearestTree.x - 45;
      player.y = nearestTree.y;
      player.facingAngle = 0;
      player.swingHatchet(nearestTree.x, nearestTree.y);
      gather.addFloatingText('+1 Wood', nearestTree.x, nearestTree.y - 35);
    } else {
      player.x = cx + 80;
      player.y = cy + 80;
      gather.addFloatingText('+1 Wood', player.x + 30, player.y);
      player.swingHatchet(player.x + 50, player.y);
    }
  } else if (name === 'night') {
    // Day 3 night, campfire built and lit, wolves at edge
    world.dayCount = 3;
    world.time = TIME.dayDuration * 0.7; // night time
    player.inventory.wood = 2;
    player.inventory.stone = 1;
    player.inventory.berries = 2;
    player.hunger = 45; // lower hunger bar
    // Place campfire offset from player (about 70 units to the left)
    world.buildings.push({
      type: 'campfire',
      x: player.x - 70,
      y: player.y,
      lightRadius: 240,
    });
    // Spawn wolves at edge of firelight
    wolves.wolves = [
      { x: player.x + 180, y: player.y + 120, radius: 18, hits: 0, dead: false, biteCooldown: 0, hitFlashTimer: 0 },
      { x: player.x - 170, y: player.y - 130, radius: 18, hits: 0, dead: false, biteCooldown: 0, hitFlashTimer: 0 },
    ];
    wolves.spawnedThisNight = true;
  } else if (name === 'build') {
    // Build menu open, shelter and campfire placed, inventory spent
    world.time = 40;
    player.inventory.wood = 2;
    player.inventory.stone = 1;
    player.inventory.berries = 3;
    // Place campfire about 350 units to the left, shelter about 300 units to the right
    world.buildings.push({
      type: 'campfire',
      x: player.x - 350,
      y: player.y,
      lightRadius: 240,
    });
    world.buildings.push({
      type: 'shelter',
      x: player.x + 300,
      y: player.y - 25,
      width: 50,
      height: 50,
    });
    build.isOpen = true;
  } else if (name === 'fight') {
    // Night, player mid-swing with hatchet at adjacent wolf, hit flash
    world.dayCount = 2;
    world.time = TIME.dayDuration * 0.65;
    player.health = 60; // hearts showing damage
    player.inventory.wood = 4;
    player.swingHatchet(player.x + 40, player.y);
    wolves.wolves = [
      { x: player.x + 45, y: player.y, radius: 18, hits: 1, dead: false, biteCooldown: 0, hitFlashTimer: 0.2 },
    ];
    wolves.spawnedThisNight = true;
  }

  return { screen: SCREEN_PLAY };
}
