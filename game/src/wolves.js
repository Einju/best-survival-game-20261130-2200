// Wolf AI, spawning, combat, and movement

import { WOLVES, WORLD } from './config.js';
import { audio } from './audio.js';
import { randomFloat, randomInt } from './random.js';

export class WolfManager {
  constructor() {
    this.wolves = [];
    this.spawnedThisNight = false;
  }

  reset() {
    this.wolves = [];
    this.spawnedThisNight = false;
  }

  update(dt, world, player, gatherSystem, input) {
    const isNight = world.isNight();

    if (!isNight) {
      this.spawnedThisNight = false;
      // Clear wolves during day
      this.wolves = [];
      return;
    }

    // Night has fallen - spawn wolves if not already spawned
    if (isNight && !this.spawnedThisNight) {
      this.spawnedThisNight = true;
      audio.howl();
      this.spawnWolves(player, world);
    }

    // Update wolves
    for (let i = this.wolves.length - 1; i >= 0; i--) {
      const wolf = this.wolves[i];
      if (wolf.dead) {
        this.wolves.splice(i, 1);
        continue;
      }

      if (wolf.biteCooldown > 0) {
        wolf.biteCooldown -= dt;
      }
      if (wolf.hitFlashTimer > 0) {
        wolf.hitFlashTimer -= dt;
      }

      // AI movement toward player
      let targetX = player.x;
      let targetY = player.y;

      const dx = targetX - wolf.x;
      const dy = targetY - wolf.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 1) {
        let vx = (dx / dist) * WOLVES.speed;
        let vy = (dy / dist) * WOLVES.speed;

        // Campfire repulsion: check if target position or wolf position enters campfire light radius
        for (const b of world.buildings) {
          if (b.type === 'campfire') {
            const bDist = Math.hypot(wolf.x - b.x, wolf.y - b.y);
            if (bDist < b.lightRadius + 20) {
              // Push away from campfire
              const repelAngle = Math.atan2(wolf.y - b.y, wolf.x - b.x);
              vx += Math.cos(repelAngle) * WOLVES.speed * 1.5;
              vy += Math.sin(repelAngle) * WOLVES.speed * 1.5;
            }
          }
        }

        const nextX = wolf.x + vx * dt;
        const nextY = wolf.y + vy * dt;

        // Shelter blocking check
        let blocked = false;
        for (const b of world.buildings) {
          if (b.type === 'shelter') {
            if (nextX >= b.x && nextX <= b.x + b.width && nextY >= b.y && nextY <= b.y + b.height) {
              blocked = true;
              break;
            }
          }
        }

        if (!blocked) {
          wolf.x = nextX;
          wolf.y = nextY;
        }
      }

      // Check bite player
      const pDist = Math.hypot(player.x - wolf.x, player.y - wolf.y);
      if (pDist < player.radius + wolf.radius + 5) {
        if (wolf.biteCooldown <= 0) {
          player.health = Math.max(0, player.health - WOLVES.damage);
          wolf.biteCooldown = WOLVES.biteCooldown;
          audio.bite();
        }
      }
    }

    // Handle hatchet swings hitting wolves
    if (player.swinging && !player.hitApplied) {
      // Check hatchet hits against wolves (never exclude point-blank wolves)
      for (const wolf of this.wolves) {
        if (wolf.dead) continue;
        const d = Math.hypot(wolf.x - player.x, wolf.y - player.y);
        const isTouching = d <= player.radius + wolf.radius + 5;
        // Hatchet range check + angle check or point-blank check
        if (d <= 65 || isTouching) {
          player.hitApplied = true;
          wolf.hits += 1;
          wolf.hitFlashTimer = 0.2;
          gatherSystem.addFloatingText('Hit!', wolf.x, wolf.y - 25);
          audio.chop();
          if (wolf.hits >= WOLVES.hitsToKill) {
            wolf.dead = true;
            gatherSystem.addFloatingText('Wolf Down', wolf.x, wolf.y - 35);
          }
          break; // Hit one wolf per swing
        }
      }
    }
  }

  spawnWolves(player, world) {
    this.wolves = [];
    for (let i = 0; i < WOLVES.count; i++) {
      // Spawn at a distance around the player in the dark
      const angle = (i / WOLVES.count) * Math.PI * 2 + randomFloat(world.rng, 0, 0.5);
      const spawnDist = randomFloat(world.rng, 450, 700);
      let sx = player.x + Math.cos(angle) * spawnDist;
      let sy = player.y + Math.sin(angle) * spawnDist;

      // Clamp to world bounds
      sx = Math.max(50, Math.min(WORLD.width - 50, sx));
      sy = Math.max(50, Math.min(WORLD.height - 50, sy));

      this.wolves.push({
        x: sx,
        y: sy,
        radius: WOLVES.radius,
        hits: 0,
        dead: false,
        biteCooldown: 0,
        hitFlashTimer: 0,
      });
    }
  }
}
