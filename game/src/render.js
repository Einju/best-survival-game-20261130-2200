// Canvas rendering for Emberfall world, entities, HUD, and overlays

import { WORLD, TIME, COLORS, BUILDINGS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  resize() {
    if (this.canvas.width !== window.innerWidth || this.canvas.height !== window.innerHeight) {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
  }

  render(state) {
    this.resize();
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, width, height);

    // Camera follow player
    const player = state.player;
    const cameraX = Math.max(width / 2, Math.min(WORLD.width - width / 2, player.x));
    const cameraY = Math.max(height / 2, Math.min(WORLD.height - height / 2, player.y));

    // Sky / lighting calculation based on world time
    const timeRatio = state.world.time / TIME.dayDuration;
    let skyColor = COLORS.daySky;
    let darkness = 0.0;

    if (timeRatio >= 0.45 && timeRatio < 0.55) {
      // Dusk
      skyColor = COLORS.duskSky;
      darkness = (timeRatio - 0.45) / 0.1 * 0.6;
    } else if (timeRatio >= 0.55 && timeRatio < 0.95) {
      // Night
      skyColor = COLORS.nightSky;
      darkness = 0.85;
    } else if (timeRatio >= 0.95 && timeRatio <= 1.0) {
      // Dawn
      skyColor = COLORS.duskSky;
      darkness = (1.0 - timeRatio) / 0.05 * 0.6;
    }

    // Background fill
    ctx.fillStyle = skyColor;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(width / 2 - cameraX, height / 2 - cameraY);

    // Draw world ground
    ctx.fillStyle = state.world.isNight() ? COLORS.grassNight : COLORS.grass;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    // Draw pond
    ctx.fillStyle = COLORS.pond;
    ctx.beginPath();
    ctx.arc(state.world.pond.x, state.world.pond.y, state.world.pond.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e485e';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Draw resource nodes (trees, rocks, bushes)
    for (const node of state.world.nodes) {
      if (node.depleted) continue;
      if (node.type === 'tree') {
        // Pine tree
        ctx.fillStyle = '#1c3822';
        ctx.beginPath();
        ctx.moveTo(node.x, node.y - 30);
        ctx.lineTo(node.x - 22, node.y + 20);
        ctx.lineTo(node.x + 22, node.y + 20);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = COLORS.wood;
        ctx.fillRect(node.x - 4, node.y + 20, 8, 12);
      } else if (node.type === 'rock') {
        // Rock
        ctx.fillStyle = COLORS.stone;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#4a4a4a';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (node.type === 'bush') {
        // Berry bush
        ctx.fillStyle = '#2d4a22';
        ctx.beginPath();
        ctx.arc(node.x, node.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = COLORS.berry;
        ctx.beginPath();
        ctx.arc(node.x - 5, node.y - 4, 3, 0, Math.PI * 2);
        ctx.arc(node.x + 4, node.y - 2, 3, 0, Math.PI * 2);
        ctx.arc(node.x, node.y + 5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw buildings (campfires, shelters)
    for (const b of state.world.buildings) {
      if (b.type === 'campfire') {
        // Campfire logs & fire
        ctx.fillStyle = '#523a28';
        ctx.fillRect(b.x - 12, b.y - 4, 24, 8);
        ctx.fillStyle = '#e67300';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.arc(b.x, b.y - 4, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.type === 'shelter') {
        // Shelter wooden cabin
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(b.x, b.y, b.width, b.height);
        ctx.strokeStyle = '#3d2512';
        ctx.lineWidth = 4;
        ctx.strokeRect(b.x, b.y, b.width, b.height);
        // Roof triangle
        ctx.fillStyle = '#4a2e16';
        ctx.beginPath();
        ctx.moveTo(b.x - 5, b.y);
        ctx.lineTo(b.x + b.width / 2, b.y - 20);
        ctx.lineTo(b.x + b.width + 5, b.y);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Draw wolves
    for (const wolf of state.wolves.wolves) {
      if (wolf.dead) continue;
      ctx.fillStyle = wolf.hitFlashTimer > 0 ? '#ff4444' : '#595959';
      ctx.beginPath();
      ctx.arc(wolf.x, wolf.y, wolf.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#333333';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Red eyes
      ctx.fillStyle = '#ff0000';
      ctx.beginPath();
      ctx.arc(wolf.x - 5, wolf.y - 4, 3, 0, Math.PI * 2);
      ctx.arc(wolf.x + 5, wolf.y - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw player
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.facingAngle);

    // Survivor body / hood
    ctx.fillStyle = '#30422b';
    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1d2919';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Hood face opening / lantern glow
    ctx.fillStyle = '#ffbb44';
    ctx.beginPath();
    ctx.arc(6, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    // Hatchet swing arc
    if (player.swinging) {
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 35, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
    }
    ctx.restore();

    // Draw floating gather texts
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    for (const ft of state.gather.floatingTexts) {
      ctx.fillStyle = `rgba(255, 255, 255, ${ft.alpha})`;
      ctx.strokeStyle = `rgba(0, 0, 0, ${ft.alpha})`;
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillText(ft.text, ft.x, ft.y);
    }

    ctx.restore(); // restore camera transform

    // Lighting / darkness overlay
    if (darkness > 0.0) {
      const offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;
      const octx = offscreen.getContext('2d');

      octx.fillStyle = `rgba(5, 10, 25, ${darkness})`;
      octx.fillRect(0, 0, width, height);

      // Cut out light circles for campfires and player torch
      octx.globalCompositeOperation = 'destination-out';

      // Player torch light
      const screenPlayerX = width / 2;
      const screenPlayerY = height / 2;
      const torchGrad = octx.createRadialGradient(screenPlayerX, screenPlayerY, 10, screenPlayerX, screenPlayerY, 110);
      torchGrad.addColorStop(0, 'rgba(0,0,0,1)');
      torchGrad.addColorStop(1, 'rgba(0,0,0,0)');
      octx.fillStyle = torchGrad;
      octx.beginPath();
      octx.arc(screenPlayerX, screenPlayerY, 110, 0, Math.PI * 2);
      octx.fill();

      // Campfire lights
      for (const b of state.world.buildings) {
        if (b.type === 'campfire') {
          const scX = b.x - cameraX + width / 2;
          const scY = b.y - cameraY + height / 2;
          const fireGrad = octx.createRadialGradient(scX, scY, 15, scX, scY, b.lightRadius);
          fireGrad.addColorStop(0, 'rgba(0,0,0,1)');
          fireGrad.addColorStop(1, 'rgba(0,0,0,0)');
          octx.fillStyle = fireGrad;
          octx.beginPath();
          octx.arc(scX, scY, b.lightRadius, 0, Math.PI * 2);
          octx.fill();
        }
      }

      ctx.drawImage(offscreen, 0, 0);
    }

    // Draw rain if active
    if (state.world.rainIntensity > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(180, 210, 240, ${state.world.rainIntensity * 0.6})`;
      ctx.lineWidth = 2;
      for (const drop of state.world.raindrops) {
        const scX = drop.x - cameraX + width / 2;
        const scY = drop.y - cameraY + height / 2;
        ctx.beginPath();
        ctx.moveTo(scX, scY);
        ctx.lineTo(scX - 6, scY + drop.length);
        ctx.stroke();
      }
      ctx.restore();
    }

    // --- HUD ---
    this.renderHUD(ctx, state, width, height);

    // Overlays (Title, Pause, GameOver, Build Menu)
    if (state.screen === SCREEN_TITLE) {
      this.renderTitleScreen(ctx, width, height);
    } else if (state.screen === SCREEN_PAUSE) {
      this.renderPauseScreen(ctx, width, height);
    } else if (state.screen === SCREEN_OVER) {
      this.renderGameOverScreen(ctx, state, width, height);
    }

    if (state.build.isOpen) {
      this.renderBuildMenu(ctx, state, width, height);
    }

    ctx.restore();
  }

  renderHUD(ctx, state, width, height) {
    const player = state.player;
    const world = state.world;

    // Top-left: Hearts, Hunger bar, Day counter & clock
    ctx.save();
    ctx.fillStyle = COLORS.uiBg;
    ctx.strokeStyle = COLORS.uiBorder;
    ctx.lineWidth = 3;
    ctx.fillRect(20, 20, 260, 110);
    ctx.strokeRect(20, 20, 260, 110);

    // Hearts (Health)
    ctx.fillStyle = '#ff3333';
    const hearts = Math.ceil(player.health / 20);
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'left';
    let heartStr = '';
    for (let i = 0; i < 5; i++) {
      heartStr += i < hearts ? '♥ ' : '♡ ';
    }
    ctx.fillText(`Health: ${heartStr}`, 32, 45);

    // Hunger bar
    ctx.fillStyle = '#555';
    ctx.fillRect(32, 55, 236, 12);
    ctx.fillStyle = '#d4882b';
    const hungerPct = Math.max(0, player.hunger / player.maxHunger);
    ctx.fillRect(32, 55, 236 * hungerPct, 12);
    ctx.strokeStyle = '#222';
    ctx.strokeRect(32, 55, 236, 12);

    // Hunger number text below the bar
    ctx.fillStyle = COLORS.uiText;
    ctx.font = '12px sans-serif';
    ctx.fillText(`Hunger: ${Math.round(player.hunger)}/100`, 32, 85);

    // Day & Clock
    const isNight = world.isNight();
    ctx.font = '13px sans-serif';
    ctx.fillText(`Day ${world.dayCount} — ${isNight ? '🌙 Night' : '☀️ Day'}`, 32, 105);

    // Top-right: Inventory Grid
    const invWidth = 210;
    const invHeight = 95;
    const invX = width - invWidth - 20;
    const invY = 20;

    ctx.fillStyle = COLORS.uiBg;
    ctx.strokeStyle = COLORS.uiBorder;
    ctx.fillRect(invX, invY, invWidth, invHeight);
    ctx.strokeRect(invX, invY, invWidth, invHeight);

    ctx.fillStyle = COLORS.uiText;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('INVENTORY', invX + 15, invY + 22);

    ctx.font = '13px sans-serif';
    ctx.fillText(`🪵 Wood: ${player.inventory.wood}`, invX + 15, invY + 45);
    ctx.fillText(`🪨 Stone: ${player.inventory.stone}`, invX + 115, invY + 45);
    ctx.fillText(`🍓 Berries: ${player.inventory.berries}`, invX + 15, invY + 70);
    ctx.fillText(`🔥 Torches: ${player.inventory.torch}`, invX + 115, invY + 70);

    // Bottom: Controls hint bar
    ctx.fillStyle = 'rgba(44, 34, 30, 0.85)';
    ctx.fillRect(0, height - 40, width, 40);
    ctx.fillStyle = COLORS.uiText;
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Controls: WASD/Arrows to Move | Left Click to Swing Hatchet | E to Gather | B to Build | 1 to Eat Berry | P to Pause', width / 2, height - 15);

    ctx.restore();
  }

  renderTitleScreen(ctx, width, height) {
    ctx.fillStyle = 'rgba(14, 22, 40, 0.9)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5e6d3';
    ctx.font = 'bold 56px serif';
    ctx.fillText('EMBERFALL', width / 2, height / 2 - 80);

    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#c97538';
    ctx.fillText('A 2D Wilderness Survival Game', width / 2, height / 2 - 30);

    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#d4c5b3';
    ctx.fillText('Gather resources, build campfires and shelters, and survive the cold night wolves.', width / 2, height / 2 + 20);

    ctx.fillStyle = '#ffbb44';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Press SPACE to Start', width / 2, height / 2 + 90);
  }

  renderPauseScreen(ctx, width, height) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5e6d3';
    ctx.font = 'bold 42px serif';
    ctx.fillText('PAUSED', width / 2, height / 2 - 20);

    ctx.font = '18px sans-serif';
    ctx.fillText('Press P or ESC to Resume', width / 2, height / 2 + 30);
  }

  renderGameOverScreen(ctx, state, width, height) {
    ctx.fillStyle = 'rgba(20, 10, 10, 0.85)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 48px serif';
    ctx.fillText('YOU DIED', width / 2, height / 2 - 70);

    ctx.fillStyle = '#f5e6d3';
    ctx.font = '22px sans-serif';
    ctx.fillText(`Days Survived: ${state.world.dayCount}`, width / 2, height / 2 - 10);
    ctx.fillText(`Best Days: ${state.bestDays}`, width / 2, height / 2 + 30);

    ctx.fillStyle = '#ffbb44';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Press R to Restart', width / 2, height / 2 + 90);
  }

  renderBuildMenu(ctx, state, width, height) {
    const menuW = 420;
    const menuH = 260;
    const menuX = (width - menuW) / 2;
    const menuY = (height - menuH) / 2;

    ctx.save();
    ctx.fillStyle = COLORS.uiBg;
    ctx.strokeStyle = COLORS.uiBorder;
    ctx.lineWidth = 4;
    ctx.fillRect(menuX, menuY, menuW, menuH);
    ctx.strokeRect(menuX, menuY, menuW, menuH);

    ctx.fillStyle = COLORS.uiText;
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px serif';
    ctx.fillText('BUILD MENU (Press ESC to close)', menuX + menuW / 2, menuY + 35);

    const items = [
      { key: '1', type: 'campfire', name: 'Campfire', desc: 'Cost: 5 Wood, 3 Stone (Warms & Repels Wolves)' },
      { key: '2', type: 'shelter', name: 'Shelter', desc: 'Cost: 8 Wood (Blocks Wolves, Heals Inside)' },
      { key: '3', type: 'torch', name: 'Torch', desc: 'Cost: 1 Wood (Carried Light)' },
    ];

    ctx.textAlign = 'left';
    ctx.font = '16px sans-serif';
    let startY = menuY + 75;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const affordable = state.build.canAfford(item.type, state.player);
      const selected = state.build.selectedType === item.type;

      ctx.fillStyle = selected ? '#5a8243' : affordable ? '#3c2d28' : '#221a17';
      ctx.fillRect(menuX + 20, startY, menuW - 40, 48);
      ctx.strokeStyle = selected ? '#7bc650' : affordable ? '#7c5e4f' : '#3c2f28';
      ctx.strokeRect(menuX + 20, startY, menuW - 40, 48);

      ctx.fillStyle = affordable ? COLORS.uiText : '#888888';
      ctx.fillText(`[${item.key}] ${item.name}`, menuX + 35, startY + 20);
      ctx.font = '12px sans-serif';
      ctx.fillText(item.desc, menuX + 35, startY + 38);
      ctx.font = '16px sans-serif';

      startY += 58;
    }

    ctx.restore();
  }
}
