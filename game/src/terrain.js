// Terrain: paints the whole vale once onto an offscreen canvas — meadows,
// wheat fields, the river and lake, the coast, forests, mountains and the
// packed-earth roads — so each frame is a single blit plus living entities.

import { WORLD, ROADS, RIVER, REGIONS } from './world-data.js';

// Small deterministic random source so the vale looks identical every visit.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function blob(ctx, rand, x, y, radius, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const points = 9;
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const r = radius * (0.72 + rand() * 0.5);
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r * 0.72;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function strokePath(ctx, points, width, color, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last[0], last[1]);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function paintMeadows(ctx, rand) {
  const base = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height);
  base.addColorStop(0, '#7fa653');
  base.addColorStop(0.45, '#93b25c');
  base.addColorStop(0.75, '#7aa356');
  base.addColorStop(1, '#6d9a58');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  const greens = ['#86ac55', '#9cbb63', '#749c4e', '#a8c46e', '#8fb45f'];
  for (let i = 0; i < 340; i++) {
    blob(ctx, rand, rand() * WORLD.width, rand() * WORLD.height,
      60 + rand() * 190, greens[(rand() * greens.length) | 0], 0.16 + rand() * 0.2);
  }
  // Region tints warm each district a different colour, like a storybook map.
  for (const region of REGIONS) blob(ctx, rand, region.x, region.y, region.radius, region.tint, 0.1);
  // Flower drifts and grass flecks.
  const petals = ['#f6e7a1', '#f2b8c6', '#ffffff', '#c9a7e8'];
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = petals[(rand() * petals.length) | 0];
    ctx.globalAlpha = 0.35 + rand() * 0.5;
    ctx.beginPath();
    ctx.arc(rand() * WORLD.width, rand() * WORLD.height, 1.6 + rand() * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Hand-inked grass tufts: three bent blades each, denser in the meadows.
  ctx.lineCap = 'round';
  for (let i = 0; i < 2600; i++) {
    const x = rand() * WORLD.width;
    const y = rand() * WORLD.height;
    const h = 7 + rand() * 9;
    ctx.strokeStyle = rand() < 0.5 ? 'rgba(84,128,58,0.55)' : 'rgba(146,184,92,0.6)';
    ctx.lineWidth = 1.7;
    for (let blade = -1; blade <= 1; blade++) {
      ctx.beginPath();
      ctx.moveTo(x + blade * 3, y);
      ctx.quadraticCurveTo(x + blade * 5, y - h * 0.6, x + blade * 7 + 2, y - h);
      ctx.stroke();
    }
  }
  // Flower clusters with golden hearts, gathered in drifts rather than noise.
  for (let drift = 0; drift < 130; drift++) {
    const cx = rand() * WORLD.width;
    const cy = rand() * WORLD.height;
    const color = petals[(rand() * petals.length) | 0];
    for (let i = 0; i < 9; i++) {
      const x = cx + (rand() - 0.5) * 74;
      const y = cy + (rand() - 0.5) * 44;
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.75;
      for (let petal = 0; petal < 5; petal++) {
        const a = (petal / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e8a13c';
      ctx.beginPath();
      ctx.arc(x, y, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Worn earth patches where feet and hooves have thinned the grass.
  for (let i = 0; i < 90; i++) {
    blob(ctx, rand, rand() * WORLD.width, rand() * WORLD.height,
      22 + rand() * 46, '#b9a06b', 0.1 + rand() * 0.12);
  }
}

function paintWheatFields(ctx, rand) {
  // Striped golden fields around the windmill, ploughed in alternating bands.
  const fields = [
    { x: 300, y: 170, w: 430, h: 250, angle: -0.12 },
    { x: 780, y: 210, w: 380, h: 230, angle: 0.08 },
    { x: 420, y: 560, w: 330, h: 190, angle: 0.16 },
    { x: 1080, y: 1180, w: 360, h: 220, angle: -0.06 },
  ];
  for (const field of fields) {
    ctx.save();
    ctx.translate(field.x + field.w / 2, field.y + field.h / 2);
    ctx.rotate(field.angle);
    ctx.beginPath();
    ctx.roundRect(-field.w / 2, -field.h / 2, field.w, field.h, 26);
    ctx.clip();
    for (let stripe = 0; stripe < field.w; stripe += 26) {
      ctx.fillStyle = (stripe / 26) % 2 ? '#e3b954' : '#efc968';
      ctx.fillRect(-field.w / 2 + stripe, -field.h / 2, 26, field.h);
    }
    ctx.strokeStyle = 'rgba(146,104,38,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 130; i++) {
      const x = -field.w / 2 + rand() * field.w;
      const y = -field.h / 2 + rand() * field.h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 3, y - 9 - rand() * 7);
      ctx.stroke();
    }
    // Ripe wheat heads nodding over the furrows.
    for (let i = 0; i < 240; i++) {
      const x = -field.w / 2 + rand() * field.w;
      const y = -field.h / 2 + rand() * field.h;
      ctx.strokeStyle = 'rgba(190,138,44,0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 2, y - 10, x + 5, y - 17);
      ctx.stroke();
      ctx.fillStyle = '#f4d67c';
      ctx.beginPath();
      ctx.ellipse(x + 5, y - 19, 2.6, 5, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Rolled hay bales resting at the field edge.
    for (let i = 0; i < 3; i++) {
      const bx = field.x + 50 + rand() * (field.w - 100);
      const by = field.y + field.h - 24 + rand() * 30;
      ctx.fillStyle = 'rgba(46,32,64,0.25)';
      ctx.beginPath();
      ctx.ellipse(bx + 8, by + 13, 27, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e9c45e';
      ctx.beginPath();
      ctx.arc(bx, by, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,112,36,0.8)';
      ctx.lineWidth = 2.4;
      for (const r of [15, 9, 4]) {
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
}

function paintWater(ctx, rand) {
  // The eastern sea and Lake Miren share one dusk-blue gradient.
  const sea = ctx.createLinearGradient(2350, 0, WORLD.width, 0);
  sea.addColorStop(0, '#5d9db8');
  sea.addColorStop(1, '#2e6b94');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(2520, -40);
  ctx.bezierCurveTo(2440, 420, 2560, 820, 2470, 1180);
  ctx.bezierCurveTo(2420, 1420, 2520, 1700, 2480, 2040);
  ctx.lineTo(2840, 2040);
  ctx.lineTo(2840, -40);
  ctx.closePath();
  ctx.fill();
  // Sandy shore hugging the waterline.
  ctx.strokeStyle = '#ecd9a8';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(2520, -40);
  ctx.bezierCurveTo(2440, 420, 2560, 820, 2470, 1180);
  ctx.bezierCurveTo(2420, 1420, 2520, 1700, 2480, 2040);
  ctx.stroke();
  // Lake Miren.
  const lake = ctx.createRadialGradient(2280, 1640, 60, 2280, 1640, 560);
  lake.addColorStop(0, '#79b8cc');
  lake.addColorStop(1, '#3d7fa3');
  ctx.fillStyle = lake;
  ctx.beginPath();
  ctx.ellipse(2300, 1690, 540, 310, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,217,168,0.85)';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.ellipse(2300, 1690, 540, 310, -0.08, Math.PI * 0.85, Math.PI * 1.75);
  ctx.stroke();
  // The river: pale bank, deep channel, bright centre current.
  strokePath(ctx, RIVER, 118, '#e6d3a3');
  strokePath(ctx, RIVER, 96, '#4d8fb0');
  strokePath(ctx, RIVER, 62, '#63a8c4');
  strokePath(ctx, RIVER, 20, '#9fd3e2', 0.55);
  // Sparkle flecks on all the water.
  ctx.fillStyle = 'rgba(255,246,214,0.5)';
  for (let i = 0; i < 260; i++) {
    const t = rand();
    const seg = Math.min(RIVER.length - 2, (t * (RIVER.length - 1)) | 0);
    const f = t * (RIVER.length - 1) - seg;
    const x = RIVER[seg][0] + (RIVER[seg + 1][0] - RIVER[seg][0]) * f + (rand() - 0.5) * 60;
    const y = RIVER[seg][1] + (RIVER[seg + 1][1] - RIVER[seg][1]) * f + (rand() - 0.5) * 60;
    ctx.fillRect(x, y, 8 + rand() * 16, 2.4);
  }
  // Foam lace along both banks and a sun-glitter lane down the current.
  ctx.strokeStyle = 'rgba(255,252,240,0.65)';
  ctx.lineWidth = 3;
  ctx.setLineDash([16, 22]);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    RIVER.forEach(([x, y], i) => {
      const px = x + side * 47;
      if (i === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
    });
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,226,160,0.5)';
  for (let i = 0; i < 150; i++) {
    const t = rand();
    const seg = Math.min(RIVER.length - 2, (t * (RIVER.length - 1)) | 0);
    const f = t * (RIVER.length - 1) - seg;
    const x = RIVER[seg][0] + (RIVER[seg + 1][0] - RIVER[seg][0]) * f - 14 + (rand() - 0.5) * 26;
    const y = RIVER[seg][1] + (RIVER[seg + 1][1] - RIVER[seg][1]) * f + (rand() - 0.5) * 40;
    ctx.fillRect(x, y, 12 + rand() * 22, 3);
  }
  // Lily pads and reed beds in Lake Miren's quiet corners.
  for (let i = 0; i < 46; i++) {
    const a = rand() * Math.PI * 2;
    const rr = 0.45 + rand() * 0.5;
    const x = 2300 + Math.cos(a) * 500 * rr;
    const y = 1690 + Math.sin(a) * 280 * rr;
    ctx.fillStyle = rand() < 0.5 ? '#4f8f5a' : '#68a854';
    ctx.beginPath();
    ctx.ellipse(x, y, 13 + rand() * 12, 8 + rand() * 6, rand() * 3, 0.4, Math.PI * 2 - 0.4);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    if (rand() < 0.3) {
      ctx.fillStyle = '#f2b8c6';
      ctx.beginPath();
      ctx.arc(x + 4, y - 3, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(70,120,70,0.85)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 160; i++) {
    const seg = (rand() * (RIVER.length - 1)) | 0;
    const f = rand();
    const side = rand() < 0.5 ? -1 : 1;
    const x = RIVER[seg][0] + (RIVER[seg + 1][0] - RIVER[seg][0]) * f + side * (56 + rand() * 16);
    const y = RIVER[seg][1] + (RIVER[seg + 1][1] - RIVER[seg][1]) * f + (rand() - 0.5) * 30;
    const h = 20 + rand() * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 3, y - h * 0.6, x + 7, y - h);
    ctx.stroke();
    ctx.fillStyle = '#8a5f3d';
    ctx.beginPath();
    ctx.ellipse(x + 7, y - h - 4, 3.2, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintMountains(ctx, rand) {
  // Snow-capped storybook peaks frame the west and north edges of the vale.
  const peaks = [];
  for (let x = -40; x < 1500; x += 150) peaks.push([x + rand() * 60, 44 + rand() * 34, 78 + rand() * 52]);
  for (let y = 240; y < 1500; y += 170) peaks.push([26 + rand() * 26, y + rand() * 50, 72 + rand() * 46]);
  peaks.push([300, 1500, 170], [520, 1420, 130], [180, 1720, 190], [620, 1660, 120]);
  for (const [x, y, size] of peaks) {
    ctx.fillStyle = '#6d6a8c';
    ctx.beginPath();
    ctx.moveTo(x - size, y + size * 0.72);
    ctx.lineTo(x, y - size);
    ctx.lineTo(x + size, y + size * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#585472';
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x + size, y + size * 0.72);
    ctx.lineTo(x + size * 0.18, y + size * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4eefc';
    ctx.beginPath();
    ctx.moveTo(x - size * 0.3, y - size * 0.52);
    ctx.lineTo(x, y - size);
    ctx.lineTo(x + size * 0.3, y - size * 0.52);
    ctx.lineTo(x + size * 0.12, y - size * 0.4);
    ctx.lineTo(x, y - size * 0.56);
    ctx.lineTo(x - size * 0.14, y - size * 0.38);
    ctx.closePath();
    ctx.fill();
    // Sunset rim light on the western face, rock strata on the shadow side.
    ctx.strokeStyle = 'rgba(255,190,130,0.85)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x - size, y + size * 0.72);
    ctx.lineTo(x, y - size);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(52,46,84,0.45)';
    ctx.lineWidth = 2.2;
    for (let strata = 1; strata <= 3; strata++) {
      const t = strata / 4;
      ctx.beginPath();
      ctx.moveTo(x + size * 0.14 + size * 0.5 * t, y - size + size * 1.72 * t);
      ctx.lineTo(x + size * (0.3 + 0.62 * t), y - size * 0.55 + size * 1.1 * t);
      ctx.stroke();
    }
    // Pine specks climbing the foothills.
    ctx.fillStyle = 'rgba(47,93,70,0.85)';
    for (let i = 0; i < 7; i++) {
      const fx = x + (rand() - 0.5) * size * 1.5;
      const fy = y + size * (0.5 + rand() * 0.28);
      const fh = 12 + rand() * 12;
      ctx.beginPath();
      ctx.moveTo(fx - fh * 0.42, fy);
      ctx.lineTo(fx, fy - fh);
      ctx.lineTo(fx + fh * 0.42, fy);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function paintRoads(ctx, rand) {
  for (const road of ROADS) {
    strokePath(ctx, road, 46, '#b98d5a');
    strokePath(ctx, road, 36, '#d9b57e');
    strokePath(ctx, road, 24, '#e8c992');
  }
  // Cobble speckle and wheel ruts along every track.
  ctx.fillStyle = 'rgba(122,86,48,0.35)';
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      const [x1, y1] = road[i];
      const [x2, y2] = road[i + 1];
      const steps = Math.hypot(x2 - x1, y2 - y1) / 14;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const x = x1 + (x2 - x1) * t + (rand() - 0.5) * 26;
        const y = y1 + (y2 - y1) * t + (rand() - 0.5) * 26;
        ctx.beginPath();
        ctx.arc(x, y, 1.8 + rand() * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // Lantern Plaza: a ring of warm cobbles around the village well.
  const plaza = ctx.createRadialGradient(950, 1040, 20, 950, 1040, 170);
  plaza.addColorStop(0, '#e9cf9e');
  plaza.addColorStop(0.8, '#d9b57e');
  plaza.addColorStop(1, 'rgba(217,181,126,0)');
  ctx.fillStyle = plaza;
  ctx.beginPath();
  ctx.arc(950, 1040, 170, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(146,104,58,0.4)';
  for (const r of [52, 92, 132]) {
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(950, 1040, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Radial cobble seams and a worn ring where dancers circle the well.
  ctx.strokeStyle = 'rgba(146,104,58,0.3)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(950 + Math.cos(a) * 56, 1040 + Math.sin(a) * 56);
    ctx.lineTo(950 + Math.cos(a) * 150, 1040 + Math.sin(a) * 150);
    ctx.stroke();
  }
  // Edge stones and grass tufts softening every road shoulder.
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      const [x1, y1] = road[i];
      const [x2, y2] = road[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const nx = -(y2 - y1) / (len || 1);
      const ny = (x2 - x1) / (len || 1);
      for (let s = 0; s < len; s += 34) {
        const t = s / len;
        for (const side of [-1, 1]) {
          if (rand() < 0.42) continue;
          const x = x1 + (x2 - x1) * t + nx * side * (24 + rand() * 6);
          const y = y1 + (y2 - y1) * t + ny * side * (24 + rand() * 6);
          ctx.fillStyle = rand() < 0.5 ? '#a8a29a' : '#8f97a3';
          ctx.beginPath();
          ctx.ellipse(x, y, 4.5 + rand() * 3.5, 3.4 + rand() * 2.4, rand() * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,240,210,0.5)';
          ctx.beginPath();
          ctx.ellipse(x - 1.4, y - 1.6, 2.4, 1.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

export function createTerrain() {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(20261225);
  paintMeadows(ctx, rand);
  paintWheatFields(ctx, rand);
  paintWater(ctx, rand);
  paintRoads(ctx, rand);
  paintMountains(ctx, rand);
  return canvas;
}
