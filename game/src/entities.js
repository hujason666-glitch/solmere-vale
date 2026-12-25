// Entities: every living and built thing in the vale, drawn as layered
// storybook shapes with warm dusk light — trees, houses, the great landmarks,
// villagers, the player's lantern-bearer and Cinder the horse.

import { HOUSES, ROADS, RIVER, WORLD } from './world-data.js';
import { seededRandom } from './terrain.js';

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}

function clearOfPaths(x, y) {
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      if (distToSegment(x, y, road[i][0], road[i][1], road[i + 1][0], road[i + 1][1]) < 62) return false;
    }
  }
  for (let i = 0; i < RIVER.length - 1; i++) {
    if (distToSegment(x, y, RIVER[i][0], RIVER[i][1], RIVER[i + 1][0], RIVER[i + 1][1]) < 105) return false;
  }
  for (const house of HOUSES) if (Math.hypot(x - house.x, y - house.y) < 120) return false;
  if (Math.hypot(x - 950, y - 1040) < 210) return false;
  if (x > 2400 || Math.hypot(x - 2300, y - 1690) < 560) return false;
  return true;
}

// Forest stands: clustered round-canopy trees and pines, kept off roads and water.
export function plantForest() {
  const rand = seededRandom(777001);
  const trees = [];
  const groves = [
    [260, 520], [1250, 420], [1450, 1450], [1150, 1650], [2050, 700],
    [2350, 1120], [500, 1750], [1600, 250], [900, 180], [1900, 1300],
  ];
  for (const [gx, gy] of groves) {
    for (let i = 0; i < 26; i++) {
      const x = gx + (rand() - 0.5) * 430;
      const y = gy + (rand() - 0.5) * 330;
      if (x < 60 || y < 90 || x > WORLD.width - 60 || y > WORLD.height - 60) continue;
      if (!clearOfPaths(x, y)) continue;
      trees.push({ x, y, size: 0.75 + rand() * 0.75, pine: rand() < 0.34, hue: rand() });
    }
  }
  for (let i = 0; i < 130; i++) {
    const x = 80 + rand() * (WORLD.width - 160);
    const y = 110 + rand() * (WORLD.height - 200);
    if (!clearOfPaths(x, y)) continue;
    trees.push({ x, y, size: 0.65 + rand() * 0.7, pine: rand() < 0.3, hue: rand() });
  }
  return trees.sort((a, b) => a.y - b.y);
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(46,32,64,0.28)';
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.45, y + ry * 0.4, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTree(ctx, tree, time) {
  const s = tree.size;
  const sway = Math.sin(time * 0.9 + tree.x * 0.01) * 2.2 * s;
  shadow(ctx, tree.x, tree.y, 38 * s, 13 * s);
  // Tapered trunk with roots and two reaching branches.
  ctx.fillStyle = '#6b4630';
  ctx.beginPath();
  ctx.moveTo(tree.x - 6 * s, tree.y + 2 * s);
  ctx.quadraticCurveTo(tree.x - 3.4 * s, tree.y - 20 * s, tree.x - 2.6 * s, tree.y - 40 * s);
  ctx.lineTo(tree.x + 2.6 * s, tree.y - 40 * s);
  ctx.quadraticCurveTo(tree.x + 3.4 * s, tree.y - 20 * s, tree.x + 6 * s, tree.y + 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d3d28';
  ctx.lineWidth = 4.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tree.x, tree.y - 32 * s);
  ctx.quadraticCurveTo(tree.x - 14 * s, tree.y - 46 * s, tree.x - 24 * s + sway * 0.5, tree.y - 58 * s);
  ctx.moveTo(tree.x, tree.y - 36 * s);
  ctx.quadraticCurveTo(tree.x + 13 * s, tree.y - 50 * s, tree.x + 23 * s + sway * 0.5, tree.y - 62 * s);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,205,150,0.35)';
  ctx.fillRect(tree.x - 4.6 * s, tree.y - 34 * s, 2.4 * s, 34 * s);
  if (tree.pine) {
    const greens = ['#2f5d46', '#38684d', '#427552'];
    for (let tier = 0; tier < 3; tier++) {
      const w = (52 - tier * 13) * s;
      const top = tree.y - (58 + tier * 34) * s;
      ctx.fillStyle = greens[tier];
      ctx.beginPath();
      ctx.moveTo(tree.x - w + sway * tier * 0.4, top + 52 * s);
      // Scalloped needle edge instead of a straight triangle side.
      for (let scallop = 1; scallop <= 4; scallop++) {
        const t = scallop / 4;
        ctx.quadraticCurveTo(
          tree.x - w + w * t + sway * tier * 0.4 - 4 * s,
          top + 52 * s - 52 * s * t + 7 * s,
          tree.x - w + w * t + sway * (tier + t) * 0.4,
          top + 52 * s - 52 * s * t,
        );
      }
      for (let scallop = 1; scallop <= 4; scallop++) {
        const t = scallop / 4;
        ctx.quadraticCurveTo(
          tree.x + w * t + sway * tier * 0.4 + 4 * s,
          top + 52 * s * t + 7 * s,
          tree.x + w * t + sway * tier * 0.4,
          top + 52 * s * t,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,214,150,0.4)';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(tree.x - w * 0.92 + sway * tier * 0.4, top + 48 * s);
      ctx.lineTo(tree.x + sway * (tier + 1) * 0.4, top + 4 * s);
      ctx.stroke();
    }
    // Pinecones tucked in the lower boughs.
    ctx.fillStyle = '#7a4a30';
    for (const [ox, oy] of [[-26, -52], [18, -66], [30, -44]]) {
      ctx.beginPath();
      ctx.ellipse(tree.x + (ox + sway * 0.4) * s, tree.y + oy * s, 3.6 * s, 5.4 * s, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const warm = tree.hue > 0.78;
  const layers = warm
    ? ['#b85f2e', '#c96f35', '#e08a3e', '#eda54f']
    : ['#356b3c', '#3f7a44', '#4f8f4c', '#68a854'];
  const puffs = [[0, -78, 40], [-30, -58, 30], [30, -58, 31], [-12, -96, 30], [16, -98, 27]];
  layers.forEach((color, layer) => {
    ctx.fillStyle = color;
    for (const [ox, oy, r] of puffs) {
      ctx.beginPath();
      ctx.arc(tree.x + (ox + sway - layer * 2.4) * s, tree.y + (oy + layer * 4.4 - layer * 2) * s,
        r * s * (1 - layer * 0.11), 0, Math.PI * 2);
      ctx.fill();
    }
  });
  // Leaf-cluster stipple and a warm sunlit crown.
  const stipple = seededRandom((tree.x * 7 + tree.y) | 0);
  ctx.fillStyle = warm ? 'rgba(255,196,110,0.55)' : 'rgba(190,230,150,0.5)';
  for (let i = 0; i < 16; i++) {
    const a = stipple() * Math.PI * 2;
    const rr = stipple() * 42;
    ctx.beginPath();
    ctx.arc(tree.x + (Math.cos(a) * rr + sway - 8) * s,
      tree.y + (-80 + Math.sin(a) * rr * 0.72) * s, (2 + stipple() * 2.6) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,214,140,0.4)';
  ctx.beginPath();
  ctx.arc(tree.x - 18 * s + sway, tree.y - 94 * s, 18 * s, 0, Math.PI * 2);
  ctx.fill();
  if (warm) {
    // Amber fruit glowing in the autumn canopy.
    ctx.fillStyle = '#e85d2a';
    for (const [ox, oy] of [[-28, -70], [8, -104], [30, -62], [-6, -52], [22, -88]]) {
      ctx.beginPath();
      ctx.arc(tree.x + (ox + sway) * s, tree.y + oy * s, 3.8 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // A low bush and toadstools at the roots.
  ctx.fillStyle = warm ? '#a85b32' : '#3f7a44';
  ctx.beginPath();
  ctx.arc(tree.x - 24 * s, tree.y - 4 * s, 13 * s, 0, Math.PI * 2);
  ctx.arc(tree.x + 25 * s, tree.y - 3 * s, 11 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawHouse(ctx, house, time) {
  const { x, y, w, h } = house;
  shadow(ctx, x, y + h * 0.42, w * 0.62, 18);
  ctx.fillStyle = house.wall;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = 'rgba(120,80,50,0.18)';
  ctx.fillRect(x + w * 0.18, y - h / 2, w * 0.32, h);
  // Timber framing.
  ctx.strokeStyle = '#7a5236';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.moveTo(x, y - h / 2);
  ctx.lineTo(x, y + h / 2);
  ctx.stroke();
  // Steep dyed-tile roof with a lit ridge.
  ctx.fillStyle = house.roof;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - h * 0.42);
  ctx.lineTo(x, y - h * 1.18);
  ctx.lineTo(x + w * 0.62, y - h * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,205,130,0.4)';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - h * 0.42);
  ctx.lineTo(x, y - h * 1.18);
  ctx.lineTo(x + w * 0.1, y - h * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,40,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const t = i / 4;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.62 * (1 - t), y - h * (0.42 + 0.76 * t));
    ctx.lineTo(x + w * 0.62 * (1 - t), y - h * (0.42 + 0.76 * t));
    ctx.stroke();
  }
  // Chimney with drifting smoke puffs.
  ctx.fillStyle = '#8a6a58';
  ctx.fillRect(x + w * 0.26, y - h * 1.06, 14, 30);
  for (let i = 0; i < 3; i++) {
    const phase = (time * 0.24 + i / 3 + x * 0.001) % 1;
    ctx.fillStyle = `rgba(250,244,255,${0.34 * (1 - phase)})`;
    ctx.beginPath();
    ctx.arc(x + w * 0.26 + 7 + phase * 26, y - h * 1.06 - 8 - phase * 44, 6 + phase * 13, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door and glowing windows.
  ctx.fillStyle = '#5d3d28';
  ctx.beginPath();
  ctx.roundRect(x - 13, y + h * 0.08, 26, h * 0.42, 12);
  ctx.fill();
  for (const ox of [-w * 0.3, w * 0.3]) {
    const glow = ctx.createRadialGradient(x + ox, y - h * 0.08, 2, x + ox, y - h * 0.08, 30);
    glow.addColorStop(0, 'rgba(255,196,92,0.75)');
    glow.addColorStop(1, 'rgba(255,196,92,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + ox, y - h * 0.08, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(x + ox - 9, y - h * 0.08 - 11, 18, 22);
    ctx.strokeStyle = '#7a5236';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(x + ox - 9, y - h * 0.08 - 11, 18, 22);
    ctx.beginPath();
    ctx.moveTo(x + ox, y - h * 0.08 - 11);
    ctx.lineTo(x + ox, y - h * 0.08 + 11);
    ctx.stroke();
    // Flower box under each window, geraniums in full bloom.
    ctx.fillStyle = '#7a5236';
    ctx.fillRect(x + ox - 13, y - h * 0.08 + 13, 26, 7);
    const blooms = ['#e85d6b', '#f2b8c6', '#e8836b', '#f6e7a1'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = blooms[(i + ((x / 10) | 0)) % blooms.length];
      ctx.beginPath();
      ctx.arc(x + ox - 10 + i * 5, y - h * 0.08 + 11, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#4f8f4c';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x + ox - 8 + i * 6, y - h * 0.08 + 16, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Stone foundation, doorstep, wreath and a lantern by the door.
  ctx.fillStyle = '#9aa0ad';
  ctx.fillRect(x - w / 2 - 3, y + h / 2 - 9, w + 6, 11);
  ctx.strokeStyle = 'rgba(70,70,90,0.5)';
  ctx.lineWidth = 1.8;
  for (let sx = -w / 2 + 12; sx < w / 2; sx += 22) {
    ctx.beginPath();
    ctx.moveTo(x + sx, y + h / 2 - 9);
    ctx.lineTo(x + sx, y + h / 2 + 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#b8b0a2';
  ctx.beginPath();
  ctx.roundRect(x - 20, y + h / 2 + 1, 40, 8, 3);
  ctx.fill();
  ctx.strokeStyle = '#4f8f4c';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.arc(x, y + h * 0.24, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e85d6b';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 8, y + h * 0.24 + Math.sin(a) * 8, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const doorGlow = ctx.createRadialGradient(x + 30, y + h * 0.16, 2, x + 30, y + h * 0.16, 34);
  doorGlow.addColorStop(0, 'rgba(255,206,110,0.8)');
  doorGlow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = doorGlow;
  ctx.beginPath();
  ctx.arc(x + 30, y + h * 0.16, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x + 24, y + h * 0.16 - 8, 12, 16);
  ctx.strokeStyle = '#4a3a30';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x + 24, y + h * 0.16 - 8, 12, 16);
  // Roof ridge beam, finial and scalloped eaves shadow.
  ctx.strokeStyle = 'rgba(60,30,40,0.55)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - h * 0.42);
  ctx.lineTo(x, y - h * 1.18);
  ctx.lineTo(x + w * 0.62, y - h * 0.42);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(x, y - h * 1.2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(90,50,40,0.28)';
  ctx.fillRect(x - w / 2, y - h * 0.42, w, 9);
  // Garden path stones and a picket fence corner.
  ctx.fillStyle = '#cfc4ae';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x + (i % 2 ? 7 : -7), y + h / 2 + 16 + i * 13, 11, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e9dcc2';
  for (let i = 0; i < 4; i++) {
    const fx = x - w / 2 - 26 + i * 13;
    ctx.beginPath();
    ctx.moveTo(fx, y + h / 2 + 8);
    ctx.lineTo(fx + 3.4, y + h / 2 - 14);
    ctx.lineTo(fx + 7, y + h / 2 + 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - w / 2 - 28, y + h / 2 - 6, 52, 4.4);
}

export function drawBellTower(ctx, x, y, time, ringing) {
  shadow(ctx, x, y + 58, 74, 20);
  const sway = ringing ? Math.sin(time * 5.2) * 0.32 : Math.sin(time * 0.7) * 0.04;
  ctx.fillStyle = '#cbb59a';
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 60);
  ctx.lineTo(x - 30, y - 150);
  ctx.lineTo(x + 30, y - 150);
  ctx.lineTo(x + 42, y + 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(110,80,60,0.22)';
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 150);
  ctx.lineTo(x + 30, y - 150);
  ctx.lineTo(x + 42, y + 60);
  ctx.lineTo(x + 16, y + 60);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,80,60,0.4)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 6; row++) {
    ctx.beginPath();
    ctx.moveTo(x - 40 + row * 1.6, y + 30 - row * 32);
    ctx.lineTo(x + 40 - row * 1.6, y + 30 - row * 32);
    ctx.stroke();
  }
  // Arched belfry and the great dusk bell.
  ctx.fillStyle = '#4a3550';
  ctx.beginPath();
  ctx.roundRect(x - 27, y - 212, 54, 66, 26);
  ctx.fill();
  ctx.save();
  ctx.translate(x, y - 206);
  ctx.rotate(sway);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(-17, 34);
  ctx.quadraticCurveTo(-15, 2, -6, -6);
  ctx.lineTo(6, -6);
  ctx.quadraticCurveTo(15, 2, 17, 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c98f2e';
  ctx.fillRect(-19, 32, 38, 7);
  ctx.beginPath();
  ctx.arc(0, 46, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#7a4a8c';
  ctx.beginPath();
  ctx.moveTo(x - 46, y - 208);
  ctx.lineTo(x, y - 292);
  ctx.lineTo(x + 46, y - 208);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(x, y - 296, 7, 0, Math.PI * 2);
  ctx.fill();
  // Pennant streaming in the evening wind.
  ctx.fillStyle = '#e8836b';
  ctx.beginPath();
  ctx.moveTo(x, y - 296);
  ctx.quadraticCurveTo(x + 30, y - 306 + Math.sin(time * 3.4) * 5, x + 52, y - 292 + Math.sin(time * 3.4 + 1) * 7);
  ctx.quadraticCurveTo(x + 28, y - 288, x, y - 284);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3d28';
  ctx.beginPath();
  ctx.roundRect(x - 15, y + 8, 30, 52, 14);
  ctx.fill();
}

export function drawWindmill(ctx, x, y, time) {
  shadow(ctx, x, y + 62, 86, 22);
  ctx.fillStyle = '#e9dcc2';
  ctx.beginPath();
  ctx.moveTo(x - 52, y + 66);
  ctx.lineTo(x - 30, y - 118);
  ctx.lineTo(x + 30, y - 118);
  ctx.lineTo(x + 52, y + 66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(140,100,60,0.2)';
  ctx.beginPath();
  ctx.moveTo(x + 6, y - 118);
  ctx.lineTo(x + 30, y - 118);
  ctx.lineTo(x + 52, y + 66);
  ctx.lineTo(x + 20, y + 66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b5502f';
  ctx.beginPath();
  ctx.moveTo(x - 44, y - 112);
  ctx.lineTo(x, y - 178);
  ctx.lineTo(x + 44, y - 112);
  ctx.closePath();
  ctx.fill();
  // Four lattice sails turning slowly over the wheat.
  ctx.save();
  ctx.translate(x, y - 128);
  ctx.rotate(time * 0.32);
  for (let blade = 0; blade < 4; blade++) {
    ctx.rotate(Math.PI / 2);
    ctx.strokeStyle = '#7a5236';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -148);
    ctx.stroke();
    ctx.fillStyle = 'rgba(250,240,218,0.92)';
    ctx.beginPath();
    ctx.moveTo(4, -34);
    ctx.lineTo(40, -48);
    ctx.lineTo(40, -142);
    ctx.lineTo(4, -148);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(122,82,54,0.55)';
    ctx.lineWidth = 2;
    for (let rung = 0; rung < 4; rung++) {
      ctx.beginPath();
      ctx.moveTo(4, -52 - rung * 24);
      ctx.lineTo(40, -64 - rung * 24);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#5d3d28';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#5d3d28';
  ctx.beginPath();
  ctx.roundRect(x - 15, y + 14, 30, 52, 14);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x - 9, y - 66, 18, 22);
  ctx.strokeStyle = '#7a5236';
  ctx.strokeRect(x - 9, y - 66, 18, 22);
  // Sacks and barrels waiting by the door.
  ctx.fillStyle = '#c9a86a';
  for (const [ox, oy] of [[-64, 52], [-42, 58], [52, 56]]) {
    ctx.beginPath();
    ctx.ellipse(x + ox, y + oy, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8a5f3d';
  ctx.fillRect(x + 66, y + 22, 26, 38);
  ctx.strokeStyle = '#5d3d28';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 66, y + 34);
  ctx.lineTo(x + 92, y + 34);
  ctx.moveTo(x + 66, y + 50);
  ctx.lineTo(x + 92, y + 50);
  ctx.stroke();
}

export function drawLighthouse(ctx, x, y, time) {
  shadow(ctx, x, y + 66, 80, 20);
  ctx.fillStyle = '#8a8fa8';
  ctx.beginPath();
  ctx.ellipse(x, y + 58, 92, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let band = 0; band < 5; band++) {
    const topY = y + 58 - band * 52;
    const halfTop = 40 - band * 4;
    const halfBase = 44 - band * 4;
    ctx.fillStyle = band % 2 ? '#e8e2d4' : '#c24b3f';
    ctx.beginPath();
    ctx.moveTo(x - halfBase, topY);
    ctx.lineTo(x - halfTop, topY - 52);
    ctx.lineTo(x + halfTop, topY - 52);
    ctx.lineTo(x + halfBase, topY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#4a3550';
  ctx.fillRect(x - 34, y - 224, 68, 24);
  const lampGlow = ctx.createRadialGradient(x, y - 240, 4, x, y - 240, 90);
  lampGlow.addColorStop(0, 'rgba(255,224,150,0.95)');
  lampGlow.addColorStop(1, 'rgba(255,224,150,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(x, y - 240, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - 20, y - 258, 40, 36);
  ctx.strokeStyle = '#4a3550';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 20, y - 258, 40, 36);
  ctx.fillStyle = '#33304f';
  ctx.beginPath();
  ctx.moveTo(x - 32, y - 258);
  ctx.lineTo(x, y - 300);
  ctx.lineTo(x + 32, y - 258);
  ctx.closePath();
  ctx.fill();
  // The rotating beam sweeping the coast.
  const angle = time * 0.45;
  ctx.save();
  ctx.translate(x, y - 240);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 560, 0);
  beam.addColorStop(0, 'rgba(255,233,168,0.4)');
  beam.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(560, -64);
  ctx.lineTo(560, 64);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#5d3d28';
  ctx.beginPath();
  ctx.roundRect(x - 14, y + 8, 28, 50, 13);
  ctx.fill();
}

export function drawBridge(ctx, x, y) {
  // A plank-and-rope bridge carrying the road over the river.
  shadow(ctx, x, y + 46, 150, 26);
  ctx.fillStyle = '#8a5f3d';
  ctx.beginPath();
  ctx.roundRect(x - 150, y - 34, 300, 68, 18);
  ctx.fill();
  ctx.fillStyle = '#a97a4e';
  for (let plank = -140; plank < 150; plank += 24) {
    ctx.fillRect(x + plank, y - 30, 18, 60);
  }
  ctx.strokeStyle = 'rgba(70,44,26,0.5)';
  ctx.lineWidth = 2;
  for (let plank = -140; plank < 150; plank += 24) {
    ctx.strokeRect(x + plank, y - 30, 18, 60);
  }
  // Plank grain, iron studs and a worn centre track.
  ctx.strokeStyle = 'rgba(90,58,34,0.45)';
  ctx.lineWidth = 1.8;
  for (let plank = -140; plank < 150; plank += 24) {
    ctx.beginPath();
    ctx.moveTo(x + plank + 4, y - 24);
    ctx.quadraticCurveTo(x + plank + 8, y, x + plank + 5, y + 24);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3a30';
  for (let plank = -132; plank < 150; plank += 48) {
    for (const oy of [-22, 22]) {
      ctx.beginPath();
      ctx.arc(x + plank, y + oy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(232,201,146,0.35)';
  ctx.fillRect(x - 148, y - 9, 296, 18);
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#6b4630';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 150, y + side * 40);
    ctx.quadraticCurveTo(x, y + side * 52, x + 150, y + side * 40);
    ctx.stroke();
    // Sagging rope handrail between the posts.
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3.4;
    for (let post = -140; post < 140; post += 47) {
      ctx.beginPath();
      ctx.moveTo(x + post, y + side * 40 - 20);
      ctx.quadraticCurveTo(x + post + 23, y + side * 40 - 6, x + post + 47, y + side * 40 - 20);
      ctx.stroke();
    }
    ctx.fillStyle = '#5d3d28';
    for (let post = -140; post <= 140; post += 47) {
      ctx.fillRect(x + post - 4, y + side * 40 - 22, 8, 30);
      ctx.beginPath();
      ctx.arc(x + post, y + side * 40 - 24, 5.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lanterns burning at both bridge ends.
  for (const end of [-152, 152]) {
    const glow = ctx.createRadialGradient(x + end, y - 58, 3, x + end, y - 58, 52);
    glow.addColorStop(0, 'rgba(255,206,110,0.85)');
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + end, y - 58, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a3a30';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + end, y + 6);
    ctx.lineTo(x + end, y - 62);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(x + end - 9, y - 74, 18, 24);
    ctx.strokeStyle = '#4a3a30';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + end - 9, y - 74, 18, 24);
    ctx.fillStyle = '#4a3a30';
    ctx.beginPath();
    ctx.moveTo(x + end - 13, y - 74);
    ctx.lineTo(x + end, y - 88);
    ctx.lineTo(x + end + 13, y - 74);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawStones(ctx, x, y, time) {
  const stones = [[-86, 26, 34, 96], [-40, 4, 40, 132], [16, -6, 44, 150], [70, 14, 36, 112], [108, 38, 28, 76]];
  for (const [ox, oy, w, h] of stones) {
    shadow(ctx, x + ox, y + oy + 8, w * 0.8, 12);
    ctx.fillStyle = '#8f97a3';
    ctx.beginPath();
    ctx.moveTo(x + ox - w / 2, y + oy + 10);
    ctx.lineTo(x + ox - w * 0.34, y + oy - h);
    ctx.lineTo(x + ox + w * 0.3, y + oy - h - 12);
    ctx.lineTo(x + ox + w / 2, y + oy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,170,0.35)';
    ctx.beginPath();
    ctx.moveTo(x + ox - w / 2, y + oy + 10);
    ctx.lineTo(x + ox - w * 0.34, y + oy - h);
    ctx.lineTo(x + ox - w * 0.05, y + oy - h * 0.4);
    ctx.lineTo(x + ox - w * 0.1, y + oy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(96,128,74,0.7)';
    ctx.beginPath();
    ctx.ellipse(x + ox + w * 0.16, y + oy - h * 0.55, w * 0.24, h * 0.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Runes breathing faint light in the dusk.
  const pulse = 0.45 + Math.sin(time * 1.7) * 0.3;
  ctx.fillStyle = `rgba(159,211,226,${pulse})`;
  for (const [ox, oy] of [[-40, -70], [16, -88], [70, -52]]) {
    ctx.beginPath();
    ctx.arc(x + ox, y + oy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawBeacon(ctx, x, y, time, lit) {
  shadow(ctx, x, y + 44, 96, 22);
  ctx.fillStyle = '#7d7a94';
  ctx.beginPath();
  ctx.moveTo(x - 78, y + 48);
  ctx.lineTo(x - 34, y - 62);
  ctx.lineTo(x + 34, y - 62);
  ctx.lineTo(x + 78, y + 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d5a78';
  for (let row = 0; row < 3; row++) {
    ctx.fillRect(x - 62 + row * 12, y + 22 - row * 30, 124 - row * 24, 7);
  }
  // The great iron brazier.
  ctx.strokeStyle = '#3c3448';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 62);
  ctx.lineTo(x - 20, y - 104);
  ctx.moveTo(x + 34, y - 62);
  ctx.lineTo(x + 20, y - 104);
  ctx.stroke();
  ctx.fillStyle = '#4a3f55';
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 104);
  ctx.quadraticCurveTo(x, y - 66, x + 52, y - 104);
  ctx.lineTo(x + 42, y - 122);
  ctx.lineTo(x - 42, y - 122);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const flicker = Math.sin(time * 9) * 6 + Math.sin(time * 23) * 3;
    const glow = ctx.createRadialGradient(x, y - 150, 6, x, y - 150, 190);
    glow.addColorStop(0, 'rgba(255,190,90,0.85)');
    glow.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 150, 190, 0, Math.PI * 2);
    ctx.fill();
    const flames = [['#e85d2a', 62, 0], ['#f28c33', 46, -14], ['#ffc65c', 32, 10], ['#fff0b0', 18, 0]];
    for (const [color, height, ox] of flames) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + ox - height * 0.42, y - 112);
      ctx.quadraticCurveTo(x + ox - height * 0.3, y - 112 - height * 0.7, x + ox + flicker * 0.4, y - 112 - height * 1.7);
      ctx.quadraticCurveTo(x + ox + height * 0.3, y - 112 - height * 0.7, x + ox + height * 0.42, y - 112);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#3a2c26';
    ctx.beginPath();
    ctx.ellipse(x, y - 112, 38, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4630';
    ctx.save();
    ctx.translate(x, y - 114);
    ctx.rotate(0.5);
    ctx.fillRect(-30, -5, 60, 10);
    ctx.rotate(-1.1);
    ctx.fillRect(-28, -5, 56, 10);
    ctx.restore();
  }
}

export function drawStable(ctx, x, y) {
  shadow(ctx, x, y + 52, 110, 20);
  ctx.fillStyle = '#a97a4e';
  ctx.fillRect(x - 92, y - 42, 184, 96);
  ctx.strokeStyle = '#7a5236';
  ctx.lineWidth = 3;
  for (let plank = -80; plank < 92; plank += 24) {
    ctx.beginPath();
    ctx.moveTo(x + plank, y - 42);
    ctx.lineTo(x + plank, y + 54);
    ctx.stroke();
  }
  ctx.fillStyle = '#8c4a2d';
  ctx.beginPath();
  ctx.moveTo(x - 108, y - 38);
  ctx.lineTo(x, y - 112);
  ctx.lineTo(x + 108, y - 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,205,130,0.35)';
  ctx.beginPath();
  ctx.moveTo(x - 108, y - 38);
  ctx.lineTo(x, y - 112);
  ctx.lineTo(x + 16, y - 38);
  ctx.closePath();
  ctx.fill();
  // Open stall doors with hay inside.
  for (const ox of [-52, 8]) {
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(x + ox, y - 18, 46, 72);
    ctx.fillStyle = '#e3b954';
    ctx.beginPath();
    ctx.ellipse(x + ox + 23, y + 44, 24, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#7a5236';
  ctx.lineWidth = 5;
  for (let post = 0; post < 5; post++) ctx.fillRect(x + 104 + post * 34, y + 6, 7, 44);
  ctx.beginPath();
  ctx.moveTo(x + 100, y + 20);
  ctx.lineTo(x + 246, y + 20);
  ctx.moveTo(x + 100, y + 38);
  ctx.lineTo(x + 246, y + 38);
  ctx.stroke();
}

export function drawDock(ctx, x, y, time) {
  // Plank pier reaching into Lake Miren, boats bobbing alongside.
  ctx.fillStyle = '#8a5f3d';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.5);
  ctx.fillRect(-16, -10, 190, 34);
  ctx.fillStyle = '#a97a4e';
  for (let plank = 0; plank < 190; plank += 22) ctx.fillRect(plank - 14, -6, 17, 26);
  ctx.restore();
  for (const [ox, oy, hull] of [[120, 92, '#b5502f'], [196, 40, '#2f6f6a']]) {
    const bob = Math.sin(time * 1.6 + ox) * 3;
    ctx.save();
    ctx.translate(x + ox, y + oy + bob);
    ctx.rotate(Math.sin(time * 1.2 + ox) * 0.05);
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(-44, 0);
    ctx.quadraticCurveTo(0, 26, 48, -2);
    ctx.lineTo(36, -16);
    ctx.lineTo(-34, -14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5d3d28';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, -66);
    ctx.stroke();
    ctx.fillStyle = '#f7ead2';
    ctx.beginPath();
    ctx.moveTo(2, -64);
    ctx.quadraticCurveTo(30, -40, 4, -16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Crates, barrels and a market awning on the shore.
  ctx.fillStyle = '#b98d5a';
  ctx.fillRect(x - 86, y - 6, 40, 40);
  ctx.fillRect(x - 58, y - 34, 34, 34);
  ctx.strokeStyle = '#7a5236';
  ctx.strokeRect(x - 86, y - 6, 40, 40);
  ctx.strokeRect(x - 58, y - 34, 34, 34);
  ctx.fillStyle = '#93405e';
  ctx.beginPath();
  ctx.moveTo(x - 104, y - 52);
  ctx.lineTo(x - 24, y - 52);
  ctx.lineTo(x - 40, y - 86);
  ctx.lineTo(x - 88, y - 86);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7ead2';
  for (let stripe = 0; stripe < 4; stripe++) {
    ctx.beginPath();
    ctx.moveTo(x - 104 + stripe * 20, y - 52);
    ctx.lineTo(x - 94 + stripe * 20, y - 52);
    ctx.lineTo(x - 82 + stripe * 13, y - 86);
    ctx.lineTo(x - 88 + stripe * 13, y - 86);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawPlazaWell(ctx, x, y, time) {
  shadow(ctx, x, y + 26, 62, 16);
  ctx.fillStyle = '#9aa0ad';
  ctx.beginPath();
  ctx.ellipse(x, y + 10, 54, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4d8fb0';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 42, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,246,214,0.55)';
  ctx.beginPath();
  ctx.ellipse(x - 10 + Math.sin(time * 2) * 4, y, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4630';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 44, y + 8);
  ctx.lineTo(x - 44, y - 66);
  ctx.moveTo(x + 44, y + 8);
  ctx.lineTo(x + 44, y - 66);
  ctx.stroke();
  ctx.fillStyle = '#b5502f';
  ctx.beginPath();
  ctx.moveTo(x - 62, y - 60);
  ctx.lineTo(x, y - 104);
  ctx.lineTo(x + 62, y - 60);
  ctx.closePath();
  ctx.fill();
  // Bunting strung across the plaza.
  const flagColors = ['#e8836b', '#f2c14e', '#7fd4c1', '#c9a7e8', '#f2b8c6'];
  for (const [tx, ty] of [[-190, -120], [190, -120], [-170, 90], [170, 90]]) {
    ctx.strokeStyle = 'rgba(90,60,40,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 96);
    ctx.quadraticCurveTo(x + tx / 2, y - 96 + (ty + 96) / 2 + 34, x + tx, y + ty);
    ctx.stroke();
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      const fx = x + tx * t;
      const fy = (1 - t) * (1 - t) * (y - 96) + 2 * (1 - t) * t * (y - 96 + (ty + 96) / 2 + 34) + t * t * (y + ty);
      ctx.fillStyle = flagColors[i % flagColors.length];
      ctx.beginPath();
      ctx.moveTo(fx - 8, fy);
      ctx.lineTo(fx + 8, fy);
      ctx.lineTo(fx, fy + 17);
      ctx.closePath();
      ctx.fill();
    }
  }
}

// Roadside dressing: signposts, barrels, crates, fences and market stalls
// scattered where travellers actually pass, so no stretch of road feels bare.
export const PROPS = [
  { kind: 'signpost', x: 742, y: 918, label: 'Lantern Village' },
  { kind: 'signpost', x: 1420, y: 940, label: 'Riverbend' },
  { kind: 'signpost', x: 830, y: 700, label: 'Dusk Bell' },
  { kind: 'signpost', x: 1950, y: 1080, label: 'Lake Miren' },
  { kind: 'barrels', x: 760, y: 1110 },
  { kind: 'crates', x: 1140, y: 1090 },
  { kind: 'barrels', x: 2030, y: 1520 },
  { kind: 'crates', x: 620, y: 560 },
  { kind: 'fence', x: 520, y: 1080 },
  { kind: 'fence', x: 1260, y: 1080 },
  { kind: 'fence', x: 1560, y: 900 },
  { kind: 'stall', x: 1092, y: 1012 },
  { kind: 'stall', x: 872, y: 1218 },
  { kind: 'cart', x: 598, y: 868 },
  { kind: 'cart', x: 1880, y: 1060 },
  { kind: 'well-bucket', x: 1010, y: 1100 },
];

export function drawProp(ctx, prop, time) {
  const { x, y } = prop;
  shadow(ctx, x, y + 4, 34, 10);
  if (prop.kind === 'signpost') {
    ctx.fillStyle = '#6b4630';
    ctx.fillRect(x - 4, y - 78, 8, 82);
    ctx.fillStyle = '#a97a4e';
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 78);
    ctx.lineTo(x + 64, y - 78);
    ctx.lineTo(x + 78, y - 66);
    ctx.lineTo(x + 64, y - 54);
    ctx.lineTo(x - 6, y - 54);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a5236';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = '#4a3220';
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(prop.label, x + 2, y - 62);
    ctx.fillStyle = '#8a5f3d';
    ctx.beginPath();
    ctx.moveTo(x + 4, y - 48);
    ctx.lineTo(x - 52, y - 48);
    ctx.lineTo(x - 64, y - 38);
    ctx.lineTo(x - 52, y - 28);
    ctx.lineTo(x + 4, y - 28);
    ctx.closePath();
    ctx.fill();
  } else if (prop.kind === 'barrels') {
    for (const [ox, oy, s] of [[-20, 0, 1], [14, 4, 0.9], [-2, -26, 0.82]]) {
      ctx.fillStyle = '#8a5f3d';
      ctx.beginPath();
      ctx.ellipse(x + ox, y + oy - 18 * s, 17 * s, 21 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath();
      ctx.ellipse(x + ox, y + oy - 38 * s, 14 * s, 5.4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5d3d28';
      ctx.lineWidth = 3;
      for (const band of [-30, -16, -4]) {
        ctx.beginPath();
        ctx.ellipse(x + ox, y + oy + band * s, 16.4 * s, 5 * s, 0, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }
  } else if (prop.kind === 'crates') {
    for (const [ox, oy, s] of [[-24, -34, 40], [18, -28, 34], [-4, -66, 32]]) {
      ctx.fillStyle = '#b98d5a';
      ctx.fillRect(x + ox, y + oy, s, s);
      ctx.strokeStyle = '#7a5236';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + ox, y + oy, s, s);
      ctx.beginPath();
      ctx.moveTo(x + ox, y + oy);
      ctx.lineTo(x + ox + s, y + oy + s);
      ctx.moveTo(x + ox + s, y + oy);
      ctx.lineTo(x + ox, y + oy + s);
      ctx.stroke();
    }
    // Apples spilling from the top crate.
    ctx.fillStyle = '#c24b3f';
    for (const [ox, oy] of [[2, -72], [14, -76], [24, -70]]) {
      ctx.beginPath();
      ctx.arc(x + ox, y + oy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (prop.kind === 'fence') {
    ctx.fillStyle = '#8a5f3d';
    for (let i = 0; i < 6; i++) {
      const fx = x - 75 + i * 30;
      ctx.beginPath();
      ctx.moveTo(fx, y + 6);
      ctx.lineTo(fx + 4, y - 34);
      ctx.lineTo(fx + 9, y + 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillRect(x - 80, y - 26, 168, 6);
    ctx.fillRect(x - 80, y - 10, 168, 6);
    ctx.fillStyle = '#4f8f4c';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(x - 66 + i * 19, y + 8, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (prop.kind === 'stall') {
    ctx.fillStyle = '#7a5236';
    ctx.fillRect(x - 52, y - 34, 104, 12);
    ctx.fillRect(x - 48, y - 22, 8, 30);
    ctx.fillRect(x + 40, y - 22, 8, 30);
    const goods = ['#e85d6b', '#f2c14e', '#7fd4c1', '#e8836b', '#c9a7e8'];
    goods.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x - 36 + i * 18, y - 42, 8.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = '#6b4630';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 52, y - 34);
    ctx.lineTo(x - 52, y - 92);
    ctx.moveTo(x + 52, y - 34);
    ctx.lineTo(x + 52, y - 92);
    ctx.stroke();
    const sway = Math.sin(time * 2.2 + x * 0.01) * 3;
    for (let stripe = 0; stripe < 6; stripe++) {
      ctx.fillStyle = stripe % 2 ? '#f7ead2' : '#93405e';
      ctx.beginPath();
      ctx.moveTo(x - 64 + stripe * 21, y - 88 + sway * 0.3);
      ctx.lineTo(x - 43 + stripe * 21, y - 88 + sway * 0.3);
      ctx.lineTo(x - 34 + stripe * 17, y - 118);
      ctx.lineTo(x - 52 + stripe * 17, y - 118);
      ctx.closePath();
      ctx.fill();
    }
  } else if (prop.kind === 'cart') {
    ctx.fillStyle = '#a97a4e';
    ctx.beginPath();
    ctx.roundRect(x - 52, y - 44, 104, 34, 8);
    ctx.fill();
    ctx.strokeStyle = '#7a5236';
    ctx.lineWidth = 3;
    for (let plank = -36; plank < 52; plank += 18) {
      ctx.beginPath();
      ctx.moveTo(x + plank, y - 44);
      ctx.lineTo(x + plank, y - 10);
      ctx.stroke();
    }
    ctx.fillStyle = '#e9c45e';
    ctx.beginPath();
    ctx.ellipse(x - 6, y - 52, 46, 20, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,112,36,0.8)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 42 + i * 13, y - 46);
      ctx.quadraticCurveTo(x - 36 + i * 13, y - 66, x - 28 + i * 13, y - 70);
      ctx.stroke();
    }
    for (const ox of [-34, 36]) {
      ctx.strokeStyle = '#5d3d28';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(x + ox, y - 2, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 3.4;
      for (let spoke = 0; spoke < 4; spoke++) {
        const a = (spoke / 4) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(x + ox - Math.cos(a) * 15, y - 2 - Math.sin(a) * 15);
        ctx.lineTo(x + ox + Math.cos(a) * 15, y - 2 + Math.sin(a) * 15);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#6b4630';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 50, y - 30);
    ctx.lineTo(x + 92, y - 12);
    ctx.stroke();
  } else if (prop.kind === 'well-bucket') {
    ctx.fillStyle = '#8a5f3d';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 26);
    ctx.lineTo(x + 15, y - 26);
    ctx.lineTo(x + 11, y + 4);
    ctx.lineTo(x - 11, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#63a8c4';
    ctx.beginPath();
    ctx.ellipse(x, y - 26, 15, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d3d28';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y - 26, 15, Math.PI, 0);
    ctx.stroke();
  }
}

export function drawLanternPost(ctx, x, y, time, lit) {
  shadow(ctx, x, y + 4, 20, 7);
  ctx.strokeStyle = '#4a3a30';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 74);
  ctx.quadraticCurveTo(x, y - 88, x + 20, y - 88);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x + 20, y - 72, 3, x + 20, y - 72, 74);
    glow.addColorStop(0, 'rgba(255,204,110,0.9)');
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + 20, y - 72, 74, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffd98a' : '#8d99a6';
  ctx.beginPath();
  ctx.roundRect(x + 9, y - 86, 22, 28, 6);
  ctx.fill();
  ctx.strokeStyle = '#4a3a30';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 9, y - 86, 22, 28);
  ctx.fillStyle = '#4a3a30';
  ctx.beginPath();
  ctx.moveTo(x + 5, y - 86);
  ctx.lineTo(x + 20, y - 99);
  ctx.lineTo(x + 35, y - 86);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = `rgba(255,150,60,${0.75 + Math.sin(time * 11 + x) * 0.2})`;
    ctx.beginPath();
    ctx.ellipse(x + 20, y - 70, 4.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawShard(ctx, shard, time) {
  const bob = Math.sin(time * 2.2 + shard.id * 1.7) * 6;
  const glow = ctx.createRadialGradient(shard.x, shard.y - 26 + bob, 2, shard.x, shard.y - 26 + bob, 46);
  glow.addColorStop(0, 'rgba(168,230,255,0.85)');
  glow.addColorStop(1, 'rgba(120,190,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(shard.x, shard.y - 26 + bob, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(shard.x, shard.y - 26 + bob);
  ctx.rotate(Math.sin(time * 1.4 + shard.id) * 0.35);
  ctx.fillStyle = '#bfe9ff';
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(11, 0);
  ctx.lineTo(0, 24);
  ctx.lineTo(-11, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(11, 0);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawLoreStone(ctx, stone, time, discovered) {
  shadow(ctx, stone.x, stone.y + 6, 30, 10);
  ctx.fillStyle = '#8f97a3';
  ctx.beginPath();
  ctx.moveTo(stone.x - 20, stone.y + 8);
  ctx.lineTo(stone.x - 13, stone.y - 52);
  ctx.lineTo(stone.x + 14, stone.y - 60);
  ctx.lineTo(stone.x + 21, stone.y + 8);
  ctx.closePath();
  ctx.fill();
  const pulse = discovered ? 0.9 : 0.4 + Math.sin(time * 2) * 0.25;
  ctx.fillStyle = `rgba(159,211,226,${pulse})`;
  ctx.beginPath();
  ctx.arc(stone.x, stone.y - 34, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(159,211,226,${pulse * 0.7})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(stone.x, stone.y - 34, 12, 0, Math.PI * 2);
  ctx.stroke();
}

// A cloaked figure with a hood or cap; villagers idle-sway, the player strides.
export function drawFigure(ctx, figure, time) {
  const { x, y, cloak, facing, walkPhase, moving } = figure;
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(time * 1.8 + x * 0.01) * 1.6;
  shadow(ctx, x, y + 4, 24, 9);
  // Legs stepping beneath the cloak hem.
  ctx.strokeStyle = '#4a3a4a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  const stride = moving ? Math.sin(walkPhase) * 13 : 0;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 16 - bob * 0.4);
  ctx.lineTo(x - 6 + stride * facing, y + 2);
  ctx.moveTo(x + 6, y - 16 - bob * 0.4);
  ctx.lineTo(x + 6 - stride * facing, y + 2);
  ctx.stroke();
  // Cloak body with a sunlit edge.
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 8 - bob);
  ctx.quadraticCurveTo(x - 22, y - 52 - bob, x - 11, y - 66 - bob);
  ctx.lineTo(x + 11, y - 66 - bob);
  ctx.quadraticCurveTo(x + 22, y - 52 - bob, x + 20, y - 8 - bob);
  ctx.quadraticCurveTo(x, y - 1 - bob, x - 20, y - 8 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,0.32)';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 8 - bob);
  ctx.quadraticCurveTo(x - 22, y - 52 - bob, x - 11, y - 66 - bob);
  ctx.lineTo(x - 2, y - 66 - bob);
  ctx.quadraticCurveTo(x - 8, y - 36 - bob, x - 6, y - 6 - bob);
  ctx.closePath();
  ctx.fill();
  // Belt and satchel.
  ctx.fillStyle = '#5d3d28';
  ctx.fillRect(x - 16, y - 34 - bob, 32, 7);
  ctx.fillStyle = '#a97a4e';
  ctx.beginPath();
  ctx.roundRect(x + 8, y - 30 - bob, 15, 17, 4);
  ctx.fill();
  // Head, hair and hood or cap.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(x, y - 78 - bob, 13, 0, Math.PI * 2);
  ctx.fill();
  if (figure.hat === 'cap') {
    ctx.fillStyle = '#7a5236';
    ctx.beginPath();
    ctx.arc(x, y - 82 - bob, 14, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 16, y - 84 - bob, 32, 5);
  } else {
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.arc(x, y - 80 - bob, 16.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(x + 15, y - 58 - bob, x + 8, y - 62 - bob);
    ctx.lineTo(x - 8, y - 62 - bob);
    ctx.quadraticCurveTo(x - 15, y - 58 - bob, x - 16.5, y - 80 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath();
    ctx.arc(x + facing * 2, y - 76 - bob, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // Eyes look toward travel, cheeks flushed by the evening air.
  ctx.fillStyle = '#33304f';
  ctx.beginPath();
  ctx.arc(x + facing * 5 - 3.4, y - 77 - bob, 1.7, 0, Math.PI * 2);
  ctx.arc(x + facing * 5 + 3.4, y - 77 - bob, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240,150,130,0.55)';
  ctx.beginPath();
  ctx.arc(x + facing * 5 - 6.4, y - 72 - bob, 3, 0, Math.PI * 2);
  ctx.arc(x + facing * 5 + 6.4, y - 72 - bob, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,60,0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x + facing * 5, y - 71 - bob, 3.4, 0.25, Math.PI - 0.25);
  ctx.stroke();
  // Cloak hem trim, stitched satchel flap and swinging arm.
  ctx.strokeStyle = 'rgba(255,217,138,0.75)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 12 - bob);
  ctx.quadraticCurveTo(x, y - 4 - bob, x + 18, y - 12 - bob);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,58,34,0.7)';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(x + 10, y - 28 - bob, 11, 8);
  const armSwing = moving ? Math.sin(walkPhase) * 8 : Math.sin(time * 1.8 + x * 0.01) * 2;
  ctx.strokeStyle = cloak;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - facing * 12, y - 54 - bob);
  ctx.lineTo(x - facing * 18 + armSwing * facing, y - 30 - bob);
  ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(x - facing * 18 + armSwing * facing, y - 28 - bob, 4.4, 0, Math.PI * 2);
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.ellipse(x - 6 + stride * facing + facing * 3, y + 3, 7, 3.6, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 6 - stride * facing + facing * 3, y + 3, 7, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPlayer(ctx, player, time) {
  const swing = player.moving ? Math.sin(player.walkPhase) * 10 : Math.sin(time * 1.8) * 2;
  // The carried lantern throws a warm pool of light around the bearer.
  const lx = player.x + player.facing * 30;
  const ly = player.y - 34 + swing * 0.3;
  const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 120);
  glow.addColorStop(0, 'rgba(255,206,110,0.5)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 120, 0, Math.PI * 2);
  ctx.fill();
  drawFigure(ctx, {
    x: player.x, y: player.y, cloak: '#2f6f6a', hat: 'hood',
    facing: player.facing, walkPhase: player.walkPhase, moving: player.moving,
  }, time);
  // Ember-orange scarf fluttering behind.
  ctx.fillStyle = '#e8836b';
  ctx.beginPath();
  const flutter = Math.sin(time * 6 + player.walkPhase) * 5;
  ctx.moveTo(player.x - player.facing * 6, player.y - 66);
  ctx.quadraticCurveTo(
    player.x - player.facing * (34 + (player.moving ? 14 : 0)),
    player.y - 58 + flutter,
    player.x - player.facing * (36 + (player.moving ? 12 : 0)),
    player.y - 44 + flutter * 1.6,
  );
  ctx.quadraticCurveTo(player.x - player.facing * 26, player.y - 46, player.x - player.facing * 4, player.y - 56);
  ctx.closePath();
  ctx.fill();
  // Arm and lantern.
  ctx.strokeStyle = '#2f6f6a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(player.x + player.facing * 10, player.y - 52);
  ctx.lineTo(lx, ly - 12);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.roundRect(lx - 9, ly - 12, 18, 24, 5);
  ctx.fill();
  ctx.strokeStyle = '#4a3a30';
  ctx.lineWidth = 3;
  ctx.strokeRect(lx - 9, ly - 12, 18, 24);
  ctx.fillStyle = '#4a3a30';
  ctx.beginPath();
  ctx.moveTo(lx - 12, ly - 12);
  ctx.lineTo(lx, ly - 23);
  ctx.lineTo(lx + 12, ly - 12);
  ctx.closePath();
  ctx.fill();
}

export function drawHorse(ctx, horse, time, ridden) {
  const { x, y, facing } = horse;
  const gallop = horse.moving ? Math.sin(horse.walkPhase) : 0;
  const bob = horse.moving ? Math.abs(gallop) * 7 : Math.sin(time * 1.4) * 1.5;
  shadow(ctx, x, y + 6, 62, 16);
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Legs.
  ctx.strokeStyle = '#7a4a30';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  const legs = horse.moving
    ? [[-38, gallop * 26], [-26, -gallop * 22], [34, -gallop * 26], [46, gallop * 22]]
    : [[-38, 0], [-26, 4], [34, 2], [46, -2]];
  for (const [lx, swing] of legs) {
    ctx.beginPath();
    ctx.moveTo(lx, -34);
    ctx.lineTo(lx + swing * 0.5, -12);
    ctx.lineTo(lx + swing, 4);
    ctx.stroke();
  }
  // Tail streaming.
  ctx.strokeStyle = '#4a2e20';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-56, -66);
  ctx.quadraticCurveTo(-84, -44 + gallop * 6, -78 - (horse.moving ? 22 : 0), -6 + gallop * 8);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#9c5f38';
  ctx.beginPath();
  ctx.ellipse(0, -52, 60, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,205,150,0.35)';
  ctx.beginPath();
  ctx.ellipse(-8, -66, 44, 16, -0.12, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.fillStyle = '#9c5f38';
  ctx.beginPath();
  ctx.moveTo(34, -70);
  ctx.quadraticCurveTo(58, -104, 78, -108);
  ctx.lineTo(96, -88);
  ctx.quadraticCurveTo(76, -72, 58, -48);
  ctx.quadraticCurveTo(42, -40, 34, -70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a30';
  ctx.beginPath();
  ctx.ellipse(94, -90, 17, 11, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Mane and ears.
  ctx.strokeStyle = '#4a2e20';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(76, -112);
  ctx.quadraticCurveTo(50, -96, 38, -64);
  ctx.stroke();
  ctx.fillStyle = '#7a4a30';
  ctx.beginPath();
  ctx.moveTo(70, -110);
  ctx.lineTo(66, -128);
  ctx.lineTo(80, -114);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2130';
  ctx.beginPath();
  ctx.arc(82, -98, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(83.2, -99.4, 1.2, 0, Math.PI * 2);
  ctx.fill();
  // Cream blaze, flared nostril and a braided forelock.
  ctx.fillStyle = 'rgba(250,240,218,0.9)';
  ctx.beginPath();
  ctx.moveTo(80, -110);
  ctx.quadraticCurveTo(94, -100, 102, -86);
  ctx.quadraticCurveTo(94, -84, 86, -92);
  ctx.quadraticCurveTo(78, -100, 80, -110);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a2e20';
  ctx.beginPath();
  ctx.ellipse(101, -84, 3.6, 2.4, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a2e20';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(72, -114);
  ctx.quadraticCurveTo(80, -104, 78, -94);
  ctx.stroke();
  // Mane strands and shoulder muscle shading.
  ctx.strokeStyle = 'rgba(58,36,24,0.8)';
  ctx.lineWidth = 3.4;
  for (let strand = 0; strand < 4; strand++) {
    ctx.beginPath();
    ctx.moveTo(70 - strand * 8, -108 + strand * 6);
    ctx.quadraticCurveTo(52 - strand * 7, -92 + strand * 5, 40 - strand * 5, -66 + strand * 4);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(122,74,48,0.45)';
  ctx.beginPath();
  ctx.ellipse(38, -48, 17, 23, 0.25, 0, Math.PI * 2);
  ctx.ellipse(-42, -50, 16, 22, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Hooves with pale coronets.
  ctx.fillStyle = '#3c2a20';
  for (const [lx, swing] of legs) {
    ctx.beginPath();
    ctx.ellipse(lx + swing + 3, 6, 7.4, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Saddle blanket with woven diamonds, stitched saddle and girth strap.
  ctx.fillStyle = '#93405e';
  ctx.beginPath();
  ctx.roundRect(-26, -82, 52, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(-17 + i * 12, -64);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-3.6, -3.6, 7.2, 7.2);
    ctx.restore();
  }
  ctx.fillRect(-26, -56, 52, 6);
  ctx.strokeStyle = 'rgba(242,193,78,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    ctx.moveTo(-24 + i * 8, -50);
    ctx.lineTo(-20 + i * 8, -42);
  }
  ctx.stroke();
  ctx.fillStyle = '#5d3d28';
  ctx.beginPath();
  ctx.roundRect(-18, -92, 38, 18, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(250,230,190,0.75)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.roundRect(-15, -89, 32, 12, 6);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(2, -76);
  ctx.quadraticCurveTo(8, -46, 4, -26);
  ctx.stroke();
  // Bridle with brass rings and a loose rein to the saddle.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(76, -108);
  ctx.quadraticCurveTo(92, -96, 100, -84);
  ctx.moveTo(84, -112);
  ctx.quadraticCurveTo(78, -94, 70, -82);
  ctx.stroke();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(96, -82, 4.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(74,50,32,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(96, -82);
  ctx.quadraticCurveTo(52, -58 + gallop * 4, 14, -84);
  ctx.stroke();
  ctx.restore();
  if (ridden) {
    drawFigure(ctx, {
      x, y: y - 62 - bob, cloak: '#2f6f6a', hat: 'hood',
      facing, walkPhase: horse.walkPhase, moving: false,
    }, time);
    ctx.fillStyle = '#e8836b';
    ctx.beginPath();
    const flutter = Math.sin(time * 7) * 6;
    ctx.moveTo(x - facing * 6, y - 128 - bob);
    ctx.quadraticCurveTo(x - facing * 40, y - 120 + flutter - bob, x - facing * 54, y - 104 + flutter * 1.5 - bob);
    ctx.quadraticCurveTo(x - facing * 34, y - 106 - bob, x - facing * 4, y - 118 - bob);
    ctx.closePath();
    ctx.fill();
  }
}
