// Main game loop, state machine, wiring modules, and screenshot entry

import { WORLD, BUILDINGS } from './config.js';
import { Input } from './input.js';
import { Player } from './player.js';
import { World } from './world.js';
import { GatherSystem } from './gather.js';
import { BuildSystem } from './build.js';
import { WolfManager } from './wolves.js';
import { Renderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_OVER } from './render.js';
import { audio } from './audio.js';
import { stageShot } from './shots.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game');
    this.input = new Input(this.canvas);
    this.renderer = new Renderer(this.canvas);

    this.screen = SCREEN_TITLE;
    this.bestDays = Number(localStorage.getItem('emberfall_best_days') || 0);

    const seed = 1;
    this.world = new World(seed);
    this.player = new Player(WORLD.width / 2, WORLD.height / 2);
    this.gather = new GatherSystem();
    this.build = new BuildSystem();
    this.wolves = new WolfManager();

    this.world.generate();

    // Check query parameters for screenshots (?shot=...)
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    this.screenshotMode = Boolean(shot);
    if (shot) {
      stageShot(shot, this);
      this.screen = SCREEN_PLAY;
    }

    this.lastTime = performance.now();
    this.accumulator = 0;
    this.stepInterval = 1 / 60;
  }

  start() {
    requestAnimationFrame((t) => this.loop(t));
  }

  resetGame() {
    const seed = Math.floor(Math.random() * 1000000);
    this.world = new World(seed);
    this.player = new Player(WORLD.width / 2, WORLD.height / 2);
    this.gather = new GatherSystem();
    this.build = new BuildSystem();
    this.wolves = new WolfManager();
    this.world.generate();
    this.screen = SCREEN_PLAY;
  }

  loop(currentTime) {
    const dt = Math.min(0.1, (currentTime - this.lastTime) / 1000);
    this.lastTime = currentTime;

    if (!this.screenshotMode) {
      this.accumulator += dt;
      while (this.accumulator >= this.stepInterval) {
        this.update(this.stepInterval);
        this.accumulator -= this.stepInterval;
      }
    }

    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    // Update mouse world position
    const cameraX = Math.max(window.innerWidth / 2, Math.min(WORLD.width - window.innerWidth / 2, this.player.x));
    const cameraY = Math.max(window.innerHeight / 2, Math.min(WORLD.height - window.innerHeight / 2, this.player.y));
    this.input.updateWorldMouse(cameraX, cameraY, window.innerWidth, window.innerHeight);

    if (this.screen === SCREEN_TITLE) {
      if (this.input.isPressed('Space')) {
        audio.init();
        this.screen = SCREEN_PLAY;
      }
      return;
    }

    if (this.screen === SCREEN_OVER) {
      if (this.input.isPressed('KeyR')) {
        this.resetGame();
      }
      return;
    }

    // Toggle Pause with P
    if (this.input.isPressed('KeyP')) {
      if (this.screen === SCREEN_PLAY) {
        this.screen = SCREEN_PAUSE;
      } else if (this.screen === SCREEN_PAUSE) {
        this.screen = SCREEN_PLAY;
      }
      return;
    }

    if (this.screen === SCREEN_PAUSE) {
      if (this.input.isPressed('Escape')) {
        this.screen = SCREEN_PLAY;
      }
      return;
    }

    // Toggle Build Menu with B or Escape
    if (this.input.isPressed('KeyB')) {
      this.build.toggleMenu();
    }
    if (this.input.isPressed('Escape')) {
      if (this.build.isOpen) {
        this.build.closeMenu();
      } else {
        this.screen = SCREEN_PAUSE;
      }
    }

    // Handle Build Menu selection via keys (1, 2, 3)
    if (this.build.isOpen) {
      if (this.input.isPressed('Digit1')) this.build.select('campfire', this.player);
      if (this.input.isPressed('Digit2')) this.build.select('shelter', this.player);
      if (this.input.isPressed('Digit3')) this.build.select('torch', this.player);

      // Left click to select or place build item
      if (this.input.consumeClick()) {
        if (this.build.selectedType) {
          this.build.tryBuild(this.player, this.world, this.input.mouse.worldX, this.input.mouse.worldY);
        }
      }
      return; // Do not update world/player while build menu is open
    }

    // Left click swings hatchet or places selected build
    if (this.input.consumeClick()) {
      if (this.build.selectedType) {
        this.build.tryBuild(this.player, this.world, this.input.mouse.worldX, this.input.mouse.worldY);
      } else {
        const swung = this.player.swingHatchet(this.input.mouse.worldX, this.input.mouse.worldY);
        if (swung) {
          this.gather.tryGatherWithHatchet(this.player, this.world, this.input.mouse.worldX, this.input.mouse.worldY);
        }
      }
    }

    // Update game systems
    this.world.update(dt);
    this.player.update(dt, this.input, this.world);
    this.gather.update(dt, this.world, this.player, this.input);
    this.wolves.update(dt, this.world, this.player, this.gather, this.input);

    // Check game over
    if (this.player.health <= 0) {
      this.screen = SCREEN_OVER;
      audio.gameOver();
      if (this.world.dayCount > this.bestDays) {
        this.bestDays = this.world.dayCount;
        localStorage.setItem('emberfall_best_days', this.bestDays);
      }
    }
  }

  render() {
    this.renderer.render({
      world: this.world,
      player: this.player,
      gather: this.gather,
      build: this.build,
      wolves: this.wolves,
      screen: this.screen,
      bestDays: this.bestDays,
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.start();
});
