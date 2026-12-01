// Building system, menu state, and placement

import { BUILDINGS } from './config.js';
import { audio } from './audio.js';

export class BuildSystem {
  constructor() {
    this.isOpen = false;
    this.selectedType = null; // 'campfire', 'shelter', 'torch'
  }

  toggleMenu() {
    this.isOpen = !this.isOpen;
    if (!this.isOpen) {
      this.selectedType = null;
    }
  }

  closeMenu() {
    this.isOpen = false;
    this.selectedType = null;
  }

  select(type, player) {
    const cost = BUILDINGS[type];
    if (!cost) return;
    if (this.canAfford(type, player)) {
      this.selectedType = type;
    }
  }

  canAfford(type, player) {
    const cost = BUILDINGS[type];
    if (!cost) return false;
    return player.inventory.wood >= cost.wood && player.inventory.stone >= cost.stone;
  }

  tryBuild(player, world, targetX, targetY) {
    if (!this.selectedType) return false;
    const type = this.selectedType;
    const cost = BUILDINGS[type];
    if (!this.canAfford(type, player)) return false;

    // Deduct cost
    player.inventory.wood -= cost.wood;
    player.inventory.stone -= cost.stone;

    if (type === 'torch') {
      player.inventory.torch += 1;
    } else if (type === 'campfire') {
      world.buildings.push({
        type: 'campfire',
        x: targetX,
        y: targetY,
        lightRadius: BUILDINGS.campfire.lightRadius,
      });
    } else if (type === 'shelter') {
      world.buildings.push({
        type: 'shelter',
        x: targetX - 25,
        y: targetY - 25,
        width: BUILDINGS.shelter.width,
        height: BUILDINGS.shelter.height,
      });
    }

    audio.build();
    this.selectedType = null;
    this.isOpen = false;
    return true;
  }
}
