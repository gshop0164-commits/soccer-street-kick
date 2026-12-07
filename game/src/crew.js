// Street Kick Alley — crews: lineups, street smarts, steals, passing.
import { LINEUP, COURT, TUNE } from './config.js';
import { span } from './puck.js';

export function makeCrewMember(crew, slot, i) {
  const l = LINEUP[i];
  const px = crew.dir === 1 ? COURT.x + l.fx * COURT.w : COURT.x + COURT.w - l.fx * COURT.w;
  const py = COURT.y + l.fy * COURT.h;
  return {
    crew, slot, i, pos: l.pos, num: i + 1,
    x: px, y: py, hx: px, hy: py,
    pace: l.pace, juice: 100, face: crew.dir,
    onBall: false,
  };
}

export function makeCrew(crew) {
  return LINEUP.map((l, i) => makeCrewMember(crew, l.pos, i));
}

export function nearest(members, ball) {
  let best = null;
  let bd = Infinity;
  for (const m of members) {
    const d = span(m.x, m.y, ball.x, ball.y);
    if (d < bd) { bd = d; best = m; }
  }
  return { who: best, far: bd };
}

export function stride(m, tx, ty, speed, dt) {
  const dx = tx - m.x;
  const dy = ty - m.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) return;
  const s = Math.min(speed, d / Math.max(dt, 0.001));
  m.x += (dx / d) * s * dt;
  m.y += (dy / d) * s * dt;
  if (Math.abs(dx) > 0.5) m.face = Math.sign(dx);
}

export function stayIn(m) {
  m.x = Math.max(COURT.x + TUNE.pr, Math.min(COURT.x + COURT.w - TUNE.pr, m.x));
  m.y = Math.max(COURT.y + TUNE.pr, Math.min(COURT.y + COURT.h - TUNE.pr, m.y));
}

export function streetBrain(m, ball, mine, dt) {
  const { who: hunter, far } = nearest(mine, ball);
  const fast = Math.hypot(ball.vx, ball.vy);
  if (m.pos === 'GK') {
    const cy = COURT.y + COURT.h / 2;
    if (fast < 3 && span(m.x, m.y, ball.x, ball.y) < 130) stride(m, ball.x, ball.y, m.pace * 1.2, dt);
    else stride(m, m.hx, cy + (ball.y - cy) * 0.4, m.pace, dt);
    stayIn(m);
    return;
  }
  if (hunter === m && far < TUNE.hunt) {
    stride(m, ball.x, ball.y, m.pace * 1.05, dt);
  } else {
    const pull = 0.34;
    let ax = m.hx + (ball.x - m.hx) * pull;
    let ay = m.hy + (ball.y - m.hy) * pull;
    // On a walled court the striker camps high when their crew has it.
    if (m.pos === 'ST' && ball.touch && ball.touch.crew === m.crew) ax += m.crew.dir * 50;
    if (m.pos === 'RN' && ball.touch && ball.touch.crew !== m.crew) ax -= m.crew.dir * 20;
    stride(m, ax, ay, m.pace * 0.9, dt);
  }
  stayIn(m);
}

export function nickBall(m, ball) {
  if (span(m.x, m.y, ball.x, ball.y) > TUNE.nick) return false;
  if (Math.hypot(ball.vx, ball.vy) > 6) return false;
  const a = Math.atan2(ball.y - m.y, ball.x - m.x);
  ball.vx = Math.cos(a) * 5;
  ball.vy = Math.sin(a) * 5;
  ball.touch = m;
  return true;
}

export function openMate(m, mates, ax, ay) {
  let best = null;
  let top = -Infinity;
  for (const o of mates) {
    if (o === m) continue;
    const dx = o.x - m.x;
    const dy = o.y - m.y;
    const d = Math.hypot(dx, dy);
    if (d < 30) continue;
    const gx = ax - m.x;
    const gy = ay - m.y;
    const gl = Math.hypot(gx, gy) || 1;
    const align = (dx * gx + dy * gy) / (d * gl);
    const fwd = m.crew.dir === 1 ? dx : -dx;
    const score = align * 2 + Math.min(fwd, 200) / 200 + (o.pos === 'ST' ? 0.4 : 0);
    if (score > top) { top = score; best = o; }
  }
  return best;
}
