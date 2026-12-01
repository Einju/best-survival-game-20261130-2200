// Resource gathering, floating texts, depletion, and regrowth

import { PLAYER } from './config.js';
import { audio } from './audio.js';
import { randomInt, randomFloat } from './random.js';

export class GatherSystem {
  constructor() {
    this.floatingTexts = []; // { text, x, y, vy, alpha, life }
  }

  addFloatingText(text, x, y) {
    this.floatingTexts.push({
      text,
      x,
      y,
      vy: -35,
      alpha: 1.0,
      life: 1.2,
    });
  }

  update(dt, world, player, input) {
    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.alpha -= dt / ft.life;
      ft.life -= dt;
      if (ft.life <= 0 || ft.alpha <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    // Node regrowth logic
    world.updateRegrowth(dt);

    // Key E to gather nearest resource in range
    if (input.isPressed('KeyE')) {
      this.tryGatherNearest(player, world);
    }
  }

  tryGatherNearest(player, world) {
    let nearest = null;
    let minDist = PLAYER.gatherRange;

    for (const node of world.nodes) {
      if (node.depleted) continue;
      const d = Math.hypot(node.x - player.x, node.y - player.y);
      if (d < minDist) {
        minDist = d;
        nearest = node;
      }
    }

    if (nearest) {
      this.harvestNode(nearest, player, world);
    }
  }

  tryGatherWithHatchet(player, world, targetX, targetY) {
    // Check if hatchet swing hits any node within hatchetRange
    for (const node of world.nodes) {
      if (node.depleted) continue;
      const d = Math.hypot(node.x - player.x, node.y - player.y);
      if (d <= PLAYER.hatchetRange) {
        // Also check if swing direction is somewhat towards node or player is close enough
        this.harvestNode(node, player, world);
        return true;
      }
    }
    return false;
  }

  harvestNode(node, player, world) {
    if (node.type === 'tree') {
      player.inventory.wood += 1;
      this.addFloatingText('+1 Wood', node.x, node.y - 20);
      audio.pickup();
      node.yieldsLeft -= 1;
      if (node.yieldsLeft <= 0) {
        node.depleted = true;
        node.regrowthTimer = 45; // seconds to regrow
      }
    } else if (node.type === 'rock') {
      player.inventory.stone += 1;
      this.addFloatingText('+1 Stone', node.x, node.y - 20);
      audio.pickup();
      node.yieldsLeft -= 1;
      if (node.yieldsLeft <= 0) {
        node.depleted = true;
        node.regrowthTimer = 50;
      }
    } else if (node.type === 'bush') {
      player.inventory.berries += 1;
      this.addFloatingText('+1 Berry', node.x, node.y - 20);
      audio.pickup();
      node.yieldsLeft -= 1;
      if (node.yieldsLeft <= 0) {
        node.depleted = true;
        node.regrowthTimer = 35;
      }
    }
  }
}
