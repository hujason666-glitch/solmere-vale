// Player: weighted movement for the lantern-bearer and Cinder the horse —
// acceleration, friction, sprint stamina, mounting, and collision with the
// river, the lake, the sea and the vale's buildings.

import { WORLD, HOUSES, LANDMARKS, RIVER, PLAYER_START, HORSE_START } from './world-data.js';

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}

// Deep water blocks travel, except where the bridge carries the road across.
export function inDeepWater(x, y) {
  if (Math.hypot(x - 1765, y - 985) < 190 && Math.abs(y - 985) < 58) return false;
  for (let i = 0; i < RIVER.length - 1; i++) {
    if (distToSegment(x, y, RIVER[i][0], RIVER[i][1], RIVER[i + 1][0], RIVER[i + 1][1]) < 52) return true;
  }
  const lakeDx = (x - 2300) / 500;
  const lakeDy = (y - 1690) / 275;
  if (lakeDx * lakeDx + lakeDy * lakeDy < 1 && x > 1980) return true;
  if (x > 2505 && y < 1500) return true;
  return false;
}

const SOLID = [
  ...HOUSES.map((h) => ({ x: h.x, y: h.y - 6, r: Math.max(h.w, h.h) * 0.52 })),
  ...LANDMARKS.filter((l) => ['tower', 'windmill', 'lighthouse', 'beacon', 'stable'].includes(l.kind))
    .map((l) => ({ x: l.x, y: l.y + 18, r: 62 })),
  { x: 950, y: 1040, r: 58 },
];

export function collide(body) {
  body.x = Math.max(46, Math.min(WORLD.width - 46, body.x));
  body.y = Math.max(120, Math.min(WORLD.height - 40, body.y));
  for (const solid of SOLID) {
    const dx = body.x - solid.x;
    const dy = (body.y - solid.y) * 1.35;
    const distance = Math.hypot(dx, dy);
    if (distance < solid.r && distance > 0.01) {
      body.x = solid.x + (dx / distance) * solid.r;
      body.y = solid.y + (dy / distance) * solid.r / 1.35;
    }
  }
  if (inDeepWater(body.x, body.y)) {
    body.x = body.prevX;
    body.y = body.prevY;
  }
}

export function createPlayer() {
  return {
    x: PLAYER_START.x, y: PLAYER_START.y, prevX: PLAYER_START.x, prevY: PLAYER_START.y,
    vx: 0, vy: 0, facing: 1, walkPhase: 0, moving: false, stamina: 1, riding: false,
  };
}

export function createHorse() {
  return {
    x: HORSE_START.x, y: HORSE_START.y, prevX: HORSE_START.x, prevY: HORSE_START.y,
    vx: 0, vy: 0, facing: -1, walkPhase: 0, moving: false,
  };
}

// One physics step for whichever body is being ridden or walked.
export function moveBody(body, axis, dt, options) {
  const { topSpeed, acceleration, sprinting } = options;
  body.prevX = body.x;
  body.prevY = body.y;
  const targetVx = axis.x * topSpeed;
  const targetVy = axis.y * topSpeed * 0.82;
  const blend = Math.min(1, acceleration * dt);
  body.vx += (targetVx - body.vx) * blend;
  body.vy += (targetVy - body.vy) * blend;
  if (!axis.x && !axis.y) {
    const friction = Math.pow(0.0018, dt);
    body.vx *= friction;
    body.vy *= friction;
  }
  body.x += body.vx * dt;
  body.y += body.vy * dt;
  collide(body);
  const speed = Math.hypot(body.vx, body.vy);
  body.moving = speed > 26;
  if (Math.abs(body.vx) > 18) body.facing = body.vx > 0 ? 1 : -1;
  if (body.moving) body.walkPhase += dt * (sprinting ? 13.5 : 9.5) * Math.min(1.6, speed / 240 + 0.4);
  return speed;
}
