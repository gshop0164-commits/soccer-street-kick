// Street Kick Alley — ball: rolls, bounces off the walls, drops into the goals.
import { COURT, TUNE } from './config.js';

export function newBall() {
  return { x: 480, y: 337, vx: 0, vy: 0, z: 0, vz: 0, spin: 0, touch: null };
}

export function blast(ball, from, angle, power, lift) {
  ball.vx = Math.cos(angle) * power;
  ball.vy = Math.sin(angle) * power;
  ball.vz = lift;
  ball.x = from.x + Math.cos(angle) * (TUNE.pr + TUNE.br + 1);
  ball.y = from.y + Math.sin(angle) * (TUNE.pr + TUNE.br + 1);
}

export function dish(ball, from, mate) {
  const a = Math.atan2(mate.y - from.y, mate.x - from.x);
  blast(ball, from, a, TUNE.passSpd, 0);
}

// Returns 'reds' | 'blues' | null. `reds` means the Reds scored (right goal).
export function roll(ball, dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= Math.pow(TUNE.drag, dt);
  ball.vy *= Math.pow(TUNE.drag, dt);
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > TUNE.maxSpd) {
    ball.vx = (ball.vx / sp) * TUNE.maxSpd;
    ball.vy = (ball.vy / sp) * TUNE.maxSpd;
  }
  if (ball.z > 0 || ball.vz !== 0) {
    ball.z += ball.vz * dt;
    ball.vz -= 0.22 * dt;
    if (ball.z <= 0) { ball.z = 0; ball.vz = 0; }
  }
  ball.spin += sp * 0.02 * dt;

  const { x, y, w, h, wall, mouthHalf } = COURT;
  const cy = y + h / 2;
  const mouth = Math.abs(ball.y - cy) < mouthHalf - 4;
  // Goals are gaps in the end walls.
  if (ball.x < x - wall && mouth && ball.vx < 0) return 'blues';
  if (ball.x > x + w + wall && mouth && ball.vx > 0) return 'reds';
  // End walls outside the mouth bounce the ball back.
  if (ball.x < x + TUNE.br) {
    if (!mouth || ball.x < x - wall) { ball.x = x + TUNE.br; ball.vx = Math.abs(ball.vx) * TUNE.wallBounce; }
  }
  if (ball.x > x + w - TUNE.br) {
    if (!mouth || ball.x > x + w + wall) { ball.x = x + w - TUNE.br; ball.vx = -Math.abs(ball.vx) * TUNE.wallBounce; }
  }
  // Side walls always bounce: no throw-ins on the street.
  if (ball.y < y + TUNE.br) { ball.y = y + TUNE.br; ball.vy = Math.abs(ball.vy) * TUNE.wallBounce; }
  if (ball.y > y + h - TUNE.br) { ball.y = y + h - TUNE.br; ball.vy = -Math.abs(ball.vy) * TUNE.wallBounce; }
  if (ball.x < x - wall + 4 && mouth) { ball.x = x - wall + 4; ball.vx = Math.abs(ball.vx) * 0.2; }
  if (ball.x > x + w + wall - 4 && mouth) { ball.x = x + w + wall - 4; ball.vx = -Math.abs(ball.vx) * 0.2; }
  return null;
}

export function span(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
