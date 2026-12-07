// Street Kick Alley — input: keys, mouse aim, hold-to-charge shooting.
export class Keys {
  constructor(canvas) {
    this.held = new Set();
    this.hit = new Set();
    this.mouse = { x: 480, y: 320, down: false, pressed: false };
    this.charge = 0; // 0..1 while Space or mouse button is held
    this.charging = false;
    this.fired = -1; // charge at release, -1 when none
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      const k = e.key.toLowerCase();
      if (!e.repeat) {
        this.hit.add(k);
        if (k === ' ') { this.charging = true; this.charge = 0; }
      }
      this.held.add(k);
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this.held.delete(k);
      if (k === ' ') { this.charging = false; this.fired = this.charge; }
    });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * 960;
      this.mouse.y = ((e.clientY - r.top) / r.height) * 640;
    });
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) { this.mouse.down = true; this.mouse.pressed = true; this.charging = true; this.charge = 0; }
    });
    window.addEventListener('mouseup', () => {
      if (this.mouse.down) { this.mouse.down = false; this.charging = false; this.fired = this.charge; }
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  step(dt) {
    if (this.charging) this.charge = Math.min(1, this.charge + 0.024 * dt);
  }

  dir() {
    let x = 0;
    let y = 0;
    if (this.held.has('a') || this.held.has('arrowleft')) x -= 1;
    if (this.held.has('d') || this.held.has('arrowright')) x += 1;
    if (this.held.has('w') || this.held.has('arrowup')) y -= 1;
    if (this.held.has('s') || this.held.has('arrowdown')) y += 1;
    if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    return { x, y };
  }

  get dash() { return this.held.has('shift'); }
  get pass() { return this.pop('x') || this.pop('k'); }
  get again() { return this.pop('r'); }
  get go() { return this.pop('enter'); }
  get tap() { const c = this.mouse.pressed; this.mouse.pressed = false; return c; }

  // Charge released this frame, or -1.
  shoot() {
    const v = this.fired;
    this.fired = -1;
    return v;
  }

  pop(k) {
    if (this.hit.has(k)) { this.hit.delete(k); return true; }
    return false;
  }

  clear() { this.hit.clear(); }
}
