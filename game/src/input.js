// Input handling for keyboard and mouse

export class Input {
  constructor(canvas) {
    this.keys = {};
    this.keysPressed = {};
    this.mouse = { x: 0, y: 0, worldX: 0, worldY: 0, clicked: false, down: false };
    this.canvas = canvas;

    window.addEventListener('keydown', (e) => {
      if (!this.keys[e.code]) {
        this.keysPressed[e.code] = true;
      }
      this.keys[e.code] = true;
      // Prevent scrolling on arrow keys / space / b / p / 1
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyP', 'KeyE', 'Key1', 'KeyR'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });

    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        this.mouse.down = true;
        this.mouse.clicked = true;
      }
    });

    canvas.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        this.mouse.down = false;
      }
    });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  isDown(code) {
    return !!this.keys[code];
  }

  isPressed(code) {
    const val = !!this.keysPressed[code];
    this.keysPressed[code] = false;
    return val;
  }

  consumeClick() {
    const val = this.mouse.clicked;
    this.mouse.clicked = false;
    return val;
  }

  updateWorldMouse(cameraX, cameraY, canvasWidth, canvasHeight) {
    // Map screen mouse (this.mouse.x, this.mouse.y) to world coordinates
    const screenCenterX = canvasWidth / 2;
    const screencenterY = canvasHeight / 2;
    this.mouse.worldX = this.mouse.x - screenCenterX + cameraX;
    this.mouse.worldY = this.mouse.y - screencenterY + cameraY;
  }
}
