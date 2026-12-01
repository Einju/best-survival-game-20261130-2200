// Player state, movement, stats, and inventory

import { PLAYER, WORLD } from './config.js';
import { audio } from './audio.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = PLAYER.radius;
    this.speed = PLAYER.speed;

    this.health = PLAYER.maxHealth;
    this.maxHealth = PLAYER.maxHealth;
    this.hunger = PLAYER.maxHunger;
    this.maxHunger = PLAYER.maxHunger;

    this.inventory = {
      wood: 0,
      stone: 0,
      berries: 0,
      torch: 0,
    };

    this.hatchetTimer = 0;
    this.swingAngle = 0;
    this.swinging = false;
    this.swingDuration = 0.2;
    this.swingTimer = 0;
    this.facingAngle = 0;
    this.hitApplied = false;
  }

  update(dt, input, world) {
    // Movement with WASD / arrows
    let dx = 0;
    let dy = 0;
    if (input.isDown('KeyW') || input.isDown('ArrowUp')) dy -= 1;
    if (input.isDown('KeyS') || input.isDown('ArrowDown')) dy += 1;
    if (input.isDown('KeyA') || input.isDown('ArrowLeft')) dx -= 1;
    if (input.isDown('KeyD') || input.isDown('ArrowRight')) dx += 1;

    if (dx !== 0 && dy !== 0) {
      dx *= 0.7071;
      dy *= 0.7071;
    }

    const moveDist = this.speed * dt;
    this.x += dx * moveDist;
    this.y += dy * moveDist;

    // Clamp inside world bounds with margin
    const margin = this.radius + 10;
    this.x = Math.max(margin, Math.min(WORLD.width - margin, this.x));
    this.y = Math.max(margin, Math.min(WORLD.height - margin, this.y));

    // Shelter collision check / sliding
    for (const b of world.buildings) {
      if (b.type === 'shelter') {
        const bx = b.x;
        const by = b.y;
        const bw = 50;
        const bh = 50;
        // Simple AABB collision with player circle
        const closestX = Math.max(bx, Math.min(bx + bw, this.x));
        const closestY = Math.max(by, Math.min(by + bh, this.y));
        const distX = this.x - closestX;
        const distY = this.y - closestY;
        const dist = Math.hypot(distX, distY);
        if (dist < this.radius) {
          if (dist > 0) {
            this.x += (distX / dist) * (this.radius - dist);
            this.y += (distY / dist) * (this.radius - dist);
          } else {
            this.x += this.radius;
          }
        }
      }
    }

    if (dx !== 0 || dy !== 0) {
      this.facingAngle = Math.atan2(dy, dx);
    }

    // Hatchet cooldown
    if (this.hatchetTimer > 0) {
      this.hatchetTimer -= dt;
    }
    if (this.swinging) {
      this.swingTimer -= dt;
      if (this.swingTimer <= 0) {
        this.swinging = false;
      }
    }

    // Eating berry (Key 1)
    if (input.isPressed('Digit1')) {
      this.eatBerry();
    }

    // Hunger drain
    const isNight = world.isNight();
    let drain = isNight ? PLAYER.nightHungerDrain : PLAYER.dayHungerDrain;
    if (world.isNearCampfire(this.x, this.y)) {
      drain *= 0.5;
    }
    this.hunger = Math.max(0, this.hunger - drain * dt);

    // Health regen or starving
    if (this.hunger <= 0) {
      this.health = Math.max(0, this.health - PLAYER.starveDamage * dt);
    } else if (this.hunger > 50) {
      let regen = PLAYER.regenRate;
      if (world.isInsideShelter(this.x, this.y)) {
        regen = PLAYER.shelterRegenBonus;
      }
      this.health = Math.min(this.maxHealth, this.health + regen * dt);
    }
  }

  eatBerry() {
    if (this.inventory.berries > 0 && this.hunger < this.maxHunger) {
      this.inventory.berries -= 1;
      this.hunger = Math.min(this.maxHunger, this.hunger + PLAYER.berryHungerRestore);
      audio.eat();
    }
  }

  swingHatchet(targetX, targetY) {
    if (this.hatchetTimer > 0) return false;
    this.hatchetTimer = PLAYER.hatchetCooldown;
    this.swinging = true;
    this.swingTimer = this.swingDuration;
    this.swingAngle = Math.atan2(targetY - this.y, targetX - this.x);
    this.facingAngle = this.swingAngle;
    this.hitApplied = false;
    audio.chop();
    return true;
  }
}
