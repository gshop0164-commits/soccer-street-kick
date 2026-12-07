// Street Kick Alley — rendering: brick walls, asphalt court, chalk, HUD.
import { COURT, REDS, BLUES, TUNE, SCREEN_W, SCREEN_H } from './config.js';

function clockStr(s) {
  const v = Math.max(0, Math.ceil(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
}

export function paintAlley(ctx, t, buzz) {
  // Brick walls and a chain-link crowd around the court.
  ctx.fillStyle = '#2b1d16';
  ctx.fillRect(0, 0, SCREEN_W, COURT.y);
  ctx.fillStyle = '#241811';
  ctx.fillRect(0, COURT.y + COURT.h, SCREEN_W, SCREEN_H - (COURT.y + COURT.h));
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1;
  for (let y = 6; y < COURT.y; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCREEN_W, y);
    ctx.stroke();
  }
  // Streetlamps.
  for (const lx of [120, 840]) {
    const glow = ctx.createRadialGradient(lx, 30, 4, lx, 30, 90);
    glow.addColorStop(0, 'rgba(255,214,120,0.5)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 90, 0, 180, 110);
    ctx.fillStyle = '#ffd678';
    ctx.beginPath();
    ctx.arc(lx, 30, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  const jump = buzz > 0 ? Math.sin(t * 0.4) * 3 * buzz : 0;
  for (let i = 0; i < 150; i++) {
    const top = i < 90;
    const x = 10 + ((i * 61) % 940);
    const y = top ? 48 + ((i * 13) % 24) : COURT.y + COURT.h + 8 + ((i * 11) % 20);
    ctx.fillStyle = ['#ffe66d', '#e5382a', '#eafcff', '#2a6fe3', '#f4f1de'][i % 5];
    ctx.fillRect(x, y + (top && buzz > 0 ? jump * ((i % 3) - 1) : 0), 5, 5);
  }
}

export function paintCourt(ctx) {
  const { x, y, w, h, wall, mouthHalf } = COURT;
  const cy = y + h / 2;
  // Asphalt with painted zones.
  ctx.fillStyle = '#3d4450';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#46505e';
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) ctx.fillRect(x + (i * w) / 8, y, w / 8, h);
  }
  // Chalk lines.
  ctx.strokeStyle = '#ffe66d';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, cy, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffe66d';
  ctx.beginPath();
  ctx.arc(x + w / 2, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  for (const dir of [1, -1]) {
    ctx.strokeRect(dir === 1 ? x : x + w - 110, cy - 110, 110, 220);
    ctx.beginPath();
    ctx.arc(dir === 1 ? x + 110 : x + w - 110, cy, 55, dir === 1 ? -Math.PI / 3 : Math.PI - Math.PI / 3, dir === 1 ? Math.PI / 3 : Math.PI + Math.PI / 3);
    ctx.stroke();
  }
  // Goals: gaps in the brick end walls, with nets.
  for (const dir of [1, -1]) {
    const gx = dir === 1 ? x - wall : x + w;
    ctx.fillStyle = '#191410';
    ctx.fillRect(gx, cy - mouthHalf, wall, mouthHalf * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(gx, cy - mouthHalf, wall, mouthHalf * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.strokeRect(gx, cy - mouthHalf, wall, mouthHalf * 2);
  }
  // Wall caps top and bottom.
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(x, y - 8, w, 8);
  ctx.fillRect(x, y + h, w, 8);
}

export function paintMember(ctx, m, active, t) {
  const r = TUNE.pr;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(m.x + 2, m.y + r * 0.75, r * 0.9, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = m.crew.kit;
  ctx.beginPath();
  ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = m.crew.trim;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(m.x, m.y);
  ctx.lineTo(m.x + m.face * (r + 4), m.y);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(m.num), m.x, m.y + 0.5);
  if (active) {
    const pulse = 3 + Math.sin(t * 0.15) * 1.5;
    ctx.strokeStyle = '#ffe66d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(m.x, m.y, r + pulse, 0, Math.PI * 2);
    ctx.stroke();
    const bw = 34;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(m.x - bw / 2, m.y - r - 14, bw, 6);
    ctx.fillStyle = m.juice > 30 ? '#7CFC98' : '#ff5d5d';
    ctx.fillRect(m.x - bw / 2 + 1, m.y - r - 13, (bw - 2) * (m.juice / 100), 4);
  }
}

export function paintPuck(ctx, ball) {
  const lift = ball.z || 0;
  const sh = Math.max(0.4, 1 - lift / 90);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 6, 9 * sh, 4 * sh, 0, 0, Math.PI * 2);
  ctx.fill();
  const by = ball.y - lift;
  ctx.fillStyle = '#f8f9fa';
  ctx.beginPath();
  ctx.arc(ball.x, by, TUNE.br, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#e5382a';
  ctx.beginPath();
  ctx.arc(ball.x, by, 3.2, 0, Math.PI * 2);
  ctx.fill();
  const a = ball.spin;
  for (let i = 0; i < 3; i++) {
    const ang = a + (i * Math.PI * 2) / 3;
    ctx.fillRect(ball.x + Math.cos(ang) * 6 - 1.5, by + Math.sin(ang) * 6 - 1.5, 3, 3);
  }
}

export function paintMeter(ctx, m, charge) {
  if (charge <= 0.02) return;
  const w = 46;
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(m.x - w / 2, m.y - TUNE.pr - 26, w, 8);
  ctx.fillStyle = charge > 0.66 ? '#ff5d5d' : charge > 0.33 ? '#ffe66d' : '#7CFC98';
  ctx.fillRect(m.x - w / 2 + 1, m.y - TUNE.pr - 25, (w - 2) * charge, 6);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POWER', m.x, m.y - TUNE.pr - 30);
}

export function paintBoard(ctx, g) {
  ctx.fillStyle = 'rgba(20,12,8,0.92)';
  ctx.fillRect(0, 62, SCREEN_W, 20);
  ctx.fillStyle = '#10101c';
  box(ctx, 250, 6, 460, 44, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffe66d';
  ctx.lineWidth = 2;
  box(ctx, 250, 6, 460, 44, 10);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = REDS.kit;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(REDS.short, 300, 29);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`${g.tally.reds}  —  ${g.tally.blues}`, 480, 29);
  ctx.fillStyle = BLUES.kit;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(BLUES.short, 660, 29);
  ctx.fillStyle = '#eafcff';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Clock ${clockStr(g.clock)}`, 24, 30);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8dcc8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('WASD move · Hold Space / mouse to charge a shot · X pass · Shift sprint', 480, 624);
  if (g.stage === 'goal') {
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('GOAL!', 480, 72);
  }
}

export function paintShout(ctx, big, small, color) {
  ctx.fillStyle = 'rgba(12,7,4,0.55)';
  ctx.fillRect(0, 250, SCREEN_W, 130);
  ctx.fillStyle = color || '#ffe66d';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(big, 480, 300);
  if (small) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(small, 480, 348);
  }
}

export function paintCover(ctx) {
  ctx.fillStyle = 'rgba(14,8,5,0.72)';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText('STREET KICK ALLEY', 480, 220);
  ctx.fillStyle = '#fff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Alley Reds vs Blue Block — 3v3 on a walled court, no throw-ins', 480, 268);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#eafcff';
  ctx.fillText('WASD / arrows — move    Hold Space or mouse button — charge a shot', 480, 320);
  ctx.fillText('Release — shoot toward the mouse    X — pass to a teammate', 480, 348);
  ctx.fillText('Shift — sprint (drains juice)    Walls bounce — use them    R — restart', 480, 376);
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Press Enter or click to kick off', 480, 440);
}

export function paintFinal(ctx, g) {
  ctx.fillStyle = 'rgba(14,8,5,0.78)';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.textAlign = 'center';
  const win = g.tally.reds > g.tally.blues ? REDS.name : g.tally.blues > g.tally.reds ? BLUES.name : 'Nobody — it is a draw';
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText('FULL TIME', 480, 220);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(`${REDS.short} ${g.tally.reds} — ${g.tally.blues} ${BLUES.short}`, 480, 290);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(`${win} owns the alley.`, 480, 340);
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Press R to play again', 480, 400);
}

export function box(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
