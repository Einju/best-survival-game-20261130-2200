// World generation, day/night cycle, rain, and spatial checks

import { WORLD, TIME, COLORS } from './config.js';
import { createRNG, randomFloat, randomInt } from './random.js';

export class World {
  constructor(seed) {
    this.seed = seed;
    this.rng = createRNG(seed);
    this.nodes = []; // trees, rocks, bushes
    this.buildings = []; // campfires, shelters, torches
    this.pond = { x: 1800, y: 1200, radius: 140 };
    this.time = 30; // start during daytime (e.g. 30s into day)
    this.dayCount = 1;
    this.rainTimer = 0;
    this.rainIntensity = 0;
    this.raindrops = [];
    this.initRain();
  }

  generate() {
    this.nodes = [];
    const spawnX = WORLD.width / 2;
    const spawnY = WORLD.height / 2;
    const clearRadius = 220;

    // Generate trees
    let placedTrees = 0;
    let attempts = 0;
    while (placedTrees < WORLD.treeCount && attempts < 1000) {
      attempts++;
      const x = randomFloat(this.rng, 80, WORLD.width - 80);
      const y = randomFloat(this.rng, 80, WORLD.height - 80);
      const dSpawn = Math.hypot(x - spawnX, y - spawnY);
      const dPond = Math.hypot(x - this.pond.x, y - this.pond.y);
      if (dSpawn > clearRadius && dPond > this.pond.radius + 30) {
        // check overlap with other nodes
        let overlap = false;
        for (const n of this.nodes) {
          if (Math.hypot(n.x - x, n.y - y) < 40) {
            overlap = true;
            break;
          }
        }
        if (!overlap) {
          this.nodes.push({
            type: 'tree',
            x,
            y,
            yieldsLeft: 3,
            depleted: false,
            regrowthTimer: 0,
          });
          placedTrees++;
        }
      }
    }

    // Generate rocks
    let placedRocks = 0;
    attempts = 0;
    while (placedRocks < WORLD.rockCount && attempts < 1000) {
      attempts++;
      const x = randomFloat(this.rng, 80, WORLD.width - 80);
      const y = randomFloat(this.rng, 80, WORLD.height - 80);
      const dSpawn = Math.hypot(x - spawnX, y - spawnY);
      const dPond = Math.hypot(x - this.pond.x, y - this.pond.y);
      if (dSpawn > clearRadius && dPond > this.pond.radius + 30) {
        let overlap = false;
        for (const n of this.nodes) {
          if (Math.hypot(n.x - x, n.y - y) < 45) {
            overlap = true;
            break;
          }
        }
        if (!overlap) {
          this.nodes.push({
            type: 'rock',
            x,
            y,
            yieldsLeft: 3,
            depleted: false,
            regrowthTimer: 0,
          });
          placedRocks++;
        }
      }
    }

    // Generate berry bushes
    let placedBushes = 0;
    attempts = 0;
    while (placedBushes < WORLD.bushCount && attempts < 1000) {
      attempts++;
      const x = randomFloat(this.rng, 80, WORLD.width - 80);
      const y = randomFloat(this.rng, 80, WORLD.height - 80);
      const dSpawn = Math.hypot(x - spawnX, y - spawnY);
      const dPond = Math.hypot(x - this.pond.x, y - this.pond.y);
      if (dSpawn > clearRadius && dPond > this.pond.radius + 30) {
        let overlap = false;
        for (const n of this.nodes) {
          if (Math.hypot(n.x - x, n.y - y) < 35) {
            overlap = true;
            break;
          }
        }
        if (!overlap) {
          this.nodes.push({
            type: 'bush',
            x,
            y,
            yieldsLeft: 3,
            depleted: false,
            regrowthTimer: 0,
          });
          placedBushes++;
        }
      }
    }
  }

  initRain() {
    this.raindrops = [];
    for (let i = 0; i < 150; i++) {
      this.raindrops.push({
        x: randomFloat(this.rng, 0, WORLD.width),
        y: randomFloat(this.rng, 0, WORLD.height),
        speed: randomFloat(this.rng, 400, 700),
        length: randomFloat(this.rng, 15, 30),
      });
    }
  }

  update(dt) {
    const prevTime = this.time;
    this.time += dt;
    if (this.time >= TIME.dayDuration) {
      this.time -= TIME.dayDuration;
      this.dayCount += 1;
    }

    // Rain intensity fluctuation
    this.rainTimer += dt;
    if (this.rainTimer > 25) {
      this.rainTimer = 0;
      this.rainIntensity = this.rng() > 0.4 ? randomFloat(this.rng, 0.3, 1.0) : 0;
    }

    // Update raindrops
    if (this.rainIntensity > 0) {
      for (const drop of this.raindrops) {
        drop.y += drop.speed * dt;
        drop.x -= drop.speed * 0.3 * dt;
        if (drop.y > WORLD.height) {
          drop.y = 0;
          drop.x = randomFloat(this.rng, 0, WORLD.width);
        }
      }
    }
  }

  updateRegrowth(dt) {
    for (const node of this.nodes) {
      if (node.depleted) {
        node.regrowthTimer -= dt;
        if (node.regrowthTimer <= 0) {
          node.depleted = false;
          node.yieldsLeft = 3;
          // Respawn elsewhere or reset position randomly
          node.x = randomFloat(this.rng, 80, WORLD.width - 80);
          node.y = randomFloat(this.rng, 80, WORLD.height - 80);
        }
      }
    }
  }

  isNight() {
    const p = this.time / TIME.dayDuration;
    // Night is from p = 0.55 to 0.95
    return p >= 0.55 && p < 0.95;
  }

  isNearCampfire(x, y) {
    for (const b of this.buildings) {
      if (b.type === 'campfire') {
        if (Math.hypot(x - b.x, y - b.y) <= b.lightRadius) {
          return true;
        }
      }
    }
    return false;
  }

  isInsideShelter(x, y) {
    for (const b of this.buildings) {
      if (b.type === 'shelter') {
        if (x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height) {
          return true;
        }
      }
    }
    return false;
  }
}
