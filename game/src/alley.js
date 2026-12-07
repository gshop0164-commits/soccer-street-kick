// Street Kick Alley — alley: loop, kickoff, goals, full time, screenshots.
import { COURT, REDS, BLUES, GAME_LEN, TUNE, SCREEN_W, SCREEN_H, shotQuery } from './config.js';
import { Keys } from './keys.js';
import { newBall, roll, blast, dish, span } from './puck.js';
import { makeCrew, nearest, stride, stayIn, streetBrain, nickBall, openMate } from './crew.js';
import { AlleySounds } from './buzz.js';
import { paintAlley, paintCourt, paintMember, paintPuck, paintMeter, paintBoard, paintShout, paintCover, paintFinal } from './street.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const keys = new Keys(canvas);
const buzz = new AlleySounds();

function fit() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = SCREEN_W * dpr;
  canvas.height = SCREEN_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fit);
fit();

const g = {
  stage: 'title', // title | play | goal | done
  clock: GAME_LEN,
  tally: { reds: 0, blues: 0 },
  goalT: 0,
  scorer: null,
  buzz: 0,
  t: 0,
  bits: [],
};

let reds = makeCrew(REDS);
let blues = makeCrew(BLUES);
let ball = newBall();
let star = reds[1];

function kickoff(team) {
  reds = makeCrew(REDS);
  blues = makeCrew(BLUES);
  ball = newBall();
  ball.x = COURT.x + COURT.w / 2;
  ball.y = COURT.y + COURT.h / 2;
  const st = team === 'blues' ? blues[2] : reds[2];
  const rn = team === 'blues' ? blues[1] : reds[1];
  ball.touch = st;
  star = rn;
  if (team === 'blues') {
    blues[2].x = ball.x + 24; blues[2].y = ball.y;
    blues[1].x = ball.x - 40; blues[1].y = ball.y + 30;
  } else {
    reds[2].x = ball.x - 24; reds[2].y = ball.y;
    reds[1].x = ball.x + 40; reds[1].y = ball.y - 30;
  }
}

function start() {
  g.stage = 'play';
  g.clock = GAME_LEN;
  g.tally = { reds: 0, blues: 0 };
  g.buzz = 0;
  g.bits = [];
  kickoff('reds');
  buzz.wake();
  buzz.tweet(false);
  report();
}

function report() {
  statusEl.textContent = `${REDS.name} ${g.tally.reds}, ${BLUES.name} ${g.tally.blues}, ${Math.ceil(g.clock)} seconds left.`;
}

function goal(team) {
  if (team === 'reds') g.tally.reds += 1;
  else g.tally.blues += 1;
  g.stage = 'goal';
  g.goalT = TUNE.party;
  g.scorer = team;
  g.buzz = 1;
  g.bits = Array.from({ length: 90 }, () => ({
    x: 120 + Math.random() * 720, y: 90 + Math.random() * 120,
    vx: (Math.random() - 0.5) * 2.4, vy: 1 + Math.random() * 2.2,
    color: ['#ffe66d', '#e5382a', '#2a6fe3', '#eafcff'][Math.floor(Math.random() * 4)],
    size: 4 + Math.random() * 5,
  }));
  buzz.holler();
  buzz.tweet(false);
  report();
}

function whistle() {
  g.stage = 'done';
  buzz.tweet(true);
  report();
}

function spread(all) {
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const a = all[i];
      const b = all[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.01 && d < 32) {
        const push = (32 - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push; a.y -= ny * push;
        b.x += nx * push; b.y += ny * push;
        stayIn(a);
        stayIn(b);
      }
    }
  }
}

function driveStar(dt) {
  const mv = keys.dir();
  const dashing = keys.dash && star.juice > 5 && (mv.x !== 0 || mv.y !== 0);
  const speed = dashing ? TUNE.dash : TUNE.walk;
  star.juice = Math.max(0, Math.min(100, star.juice + (dashing ? -TUNE.drain : TUNE.regen)));
  if (mv.x !== 0 || mv.y !== 0) {
    star.x += mv.x * speed * dt;
    star.y += mv.y * speed * dt;
    star.face = mv.x !== 0 ? Math.sign(mv.x) : star.face;
  }
  stayIn(star);
  const bd = span(star.x, star.y, ball.x, ball.y);
  const bs = Math.hypot(ball.vx, ball.vy);
  if (bd < TUNE.trap && bs < 7) {
    ball.x = star.x + star.face * 20;
    ball.y = star.y + 2;
    ball.vx = 0;
    ball.vy = 0;
    ball.touch = star;
    star.onBall = true;
  } else {
    star.onBall = false;
  }
  if (!star.onBall) return;
  const shot = keys.shoot();
  if (shot >= 0) {
    const angle = Math.atan2(keys.mouse.y - star.y, keys.mouse.x - star.x);
    const power = TUNE.shotLo + (TUNE.shotHi - TUNE.shotLo) * shot;
    blast(ball, star, angle, power, 1.4 + shot * 1.8);
    buzz.wallop();
    star.onBall = false;
    return;
  }
  if (keys.pass) {
    const mate = openMate(star, reds, keys.mouse.x, keys.mouse.y);
    if (mate) { dish(ball, star, mate); buzz.clip(); }
    star.onBall = false;
  }
}

function pickStar() {
  const field = reds.filter((m) => m.pos !== 'GK');
  const { who } = nearest(field, ball);
  if (who) star = who;
}

function tick(dt) {
  g.t += dt / 60;
  if (g.buzz > 0) g.buzz = Math.max(0, g.buzz - 0.004 * dt);
  for (const b of g.bits) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y > 610) b.y = 90;
  }
  if (g.stage === 'title') {
    if (keys.go || keys.tap) start();
    return;
  }
  if (g.stage === 'done') {
    if (keys.again) start();
    return;
  }
  if (g.stage === 'goal') {
    g.goalT -= dt / 60;
    roll(ball, dt);
    if (g.goalT <= 0) {
      g.stage = 'play';
      kickoff(g.scorer === 'reds' ? 'blues' : 'reds');
    }
    return;
  }
  g.clock -= dt / 60;
  if (g.clock <= 0) { g.clock = 0; whistle(); return; }
  keys.step(dt);
  pickStar();
  driveStar(dt);
  for (const m of reds) if (m !== star) streetBrain(m, ball, reds, dt);
  for (const m of blues) streetBrain(m, ball, blues, dt);
  spread([...reds, ...blues]);
  for (const m of [...reds, ...blues]) {
    if (m !== star && Math.hypot(ball.vx, ball.vy) < 6) nickBall(m, ball);
  }
  const scored = roll(ball, dt);
  if (scored) goal(scored);
}

function show() {
  ctx.clearRect(0, 0, SCREEN_W, SCREEN_H);
  paintAlley(ctx, g.t, g.buzz);
  paintCourt(ctx);
  for (const b of g.bits) {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.size, b.size * 0.6);
  }
  for (const m of [...blues, ...reds]) paintMember(ctx, m, m === star && g.stage === 'play', g.t);
  paintPuck(ctx, ball);
  paintMeter(ctx, star, keys.charging && star.onBall ? keys.charge : 0);
  paintBoard(ctx, g);
  if (g.stage === 'title') paintCover(ctx);
  if (g.stage === 'goal') {
    const name = g.scorer === 'reds' ? REDS.name : BLUES.name;
    paintShout(ctx, 'GOAL!', `${name} scores — ${g.tally.reds} : ${g.tally.blues}`, '#ffe66d');
  }
  if (g.stage === 'done') paintFinal(ctx, g);
}

function applyShot() {
  const shot = shotQuery();
  if (shot === 'start') { g.stage = 'title'; return; }
  if (shot === 'play') {
    start();
    g.clock = 67;
    g.tally = { reds: 1, blues: 0 };
    ball.x = 560; ball.y = 300; ball.vx = 3; ball.vy = 1;
    reds[0].x = 80; reds[0].y = 340;
    reds[1].x = 420; reds[1].y = 380;
    reds[2].x = 620; reds[2].y = 330;
    blues[0].x = 880; blues[0].y = 340;
    blues[1].x = 700; blues[1].y = 230;
    blues[2].x = 400; blues[2].y = 280;
    return;
  }
  if (shot === 'goal') {
    start();
    g.tally = { reds: 2, blues: 0 };
    g.stage = 'goal';
    g.goalT = 99;
    g.scorer = 'reds';
    g.buzz = 1;
    ball.x = COURT.x + COURT.w - 6; ball.y = COURT.y + COURT.h / 2;
    reds[2].x = 700; reds[2].y = 300;
    blues[0].x = COURT.x + 60; blues[0].y = COURT.y + COURT.h / 2;
    g.bits = Array.from({ length: 90 }, () => ({
      x: 120 + Math.random() * 720, y: 90 + Math.random() * 120,
      vx: (Math.random() - 0.5) * 2.4, vy: 1 + Math.random() * 2.2,
      color: ['#ffe66d', '#e5382a', '#2a6fe3', '#eafcff'][Math.floor(Math.random() * 4)],
      size: 4 + Math.random() * 5,
    }));
    return;
  }
  if (shot === 'end') {
    start();
    g.clock = 0;
    g.tally = { reds: 2, blues: 1 };
    g.stage = 'done';
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 16.667, 3);
  last = now;
  tick(dt);
  show();
  keys.clear();
  requestAnimationFrame(frame);
}

applyShot();
window.__soccer = { g, get reds() { return reds; }, get blues() { return blues; }, get ball() { return ball; } };
requestAnimationFrame(frame);
