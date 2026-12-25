// HUD: the lantern-bearer's instruments — compass ribbon, quest tracker,
// circular minimap with a dotted route, counters, dialogue, region banners,
// the title screen and the full parchment map of the vale.

import { WORLD, LANDMARKS, QUESTS, SHARDS, LANTERNS, REGIONS } from './world-data.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", system-ui, sans-serif';

function panel(ctx, x, y, w, h, radius = 14) {
  // Layered dusk-glass panel: soft shadow, gradient body, double gilt edge.
  ctx.save();
  ctx.shadowColor = 'rgba(16,8,36,0.45)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, 'rgba(44,32,72,0.82)');
  body.addColorStop(1, 'rgba(24,16,44,0.78)');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(242,193,78,0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,210,0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, Math.max(4, radius - 4));
  ctx.stroke();
}

function drawCompass(ctx, width, player, target) {
  const cx = width / 2;
  const w = 420;
  panel(ctx, cx - w / 2, 14, w, 40, 20);
  const cardinals = [['N', -Math.PI / 2], ['NE', -Math.PI / 4], ['E', 0], ['SE', Math.PI / 4],
    ['S', Math.PI / 2], ['SW', Math.PI * 0.75], ['W', Math.PI], ['NW', -Math.PI * 0.75]];
  // Fine bearing ticks behind the cardinal letters.
  ctx.strokeStyle = 'rgba(247,234,210,0.35)';
  ctx.lineWidth = 1.4;
  for (let tick = -8; tick <= 8; tick++) {
    const tx = cx + tick * ((w / 2 - 26) / 8);
    ctx.beginPath();
    ctx.moveTo(tx, tick % 4 === 0 ? 20 : 24);
    ctx.lineTo(tx, tick % 4 === 0 ? 30 : 28);
    ctx.stroke();
  }
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(cx - 6, 12);
  ctx.lineTo(cx + 6, 12);
  ctx.lineTo(cx, 21);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [label, angle] of cardinals) {
    // The ribbon is centred on north; bearings wrap around it.
    let offset = angle + Math.PI / 2;
    if (offset > Math.PI) offset -= Math.PI * 2;
    const x = cx + (offset / Math.PI) * (w / 2 - 26);
    ctx.fillStyle = label === 'N' ? '#f2c14e' : 'rgba(247,234,210,0.85)';
    ctx.font = `${label.length === 1 ? 'bold 17px' : '12px'} ${SERIF}`;
    ctx.fillText(label, x, 35);
  }
  if (target) {
    const bearing = Math.atan2(target.y - player.y, target.x - player.x);
    let offset = bearing + Math.PI / 2;
    if (offset > Math.PI) offset -= Math.PI * 2;
    if (offset < -Math.PI) offset += Math.PI * 2;
    const x = cx + (offset / Math.PI) * (w / 2 - 26);
    ctx.save();
    ctx.translate(x, 35);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.strokeStyle = 'rgba(28,20,48,0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-6, -6, 12, 12);
    ctx.restore();
    const distance = Math.round(Math.hypot(target.x - player.x, target.y - player.y) / 10);
    ctx.fillStyle = '#ffd98a';
    ctx.font = `bold 13px ${SANS}`;
    ctx.fillText(`${distance}m`, x, 64);
  }
}

function drawQuestTracker(ctx, questLog) {
  const quest = questLog.quest;
  panel(ctx, 18, 18, 348, quest ? 104 : 78);
  // Gilt accent spine and stage pips showing progress through the quest.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.roundRect(18, 30, 5, quest ? 80 : 54, 2.5);
  ctx.fill();
  if (quest) {
    quest.stages.forEach((_, i) => {
      ctx.save();
      ctx.translate(330 - (quest.stages.length - 1 - i) * 18, 38);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = i < questLog.stageIndex ? '#7fd4c1'
        : i === questLog.stageIndex ? '#ffd98a' : 'rgba(247,234,210,0.3)';
      ctx.fillRect(-4.4, -4.4, 8.8, 8.8);
      ctx.restore();
    });
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f2c14e';
  ctx.font = `bold 12px ${SANS}`;
  ctx.fillText(quest ? `◆  QUEST ${questLog.questIndex + 1} OF ${QUESTS.length}` : '◆  FREE ROAM', 36, 44);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = `bold 21px ${SERIF}`;
  ctx.fillText(quest ? quest.title : 'The Vale Is Lit', 36, 72);
  ctx.fillStyle = 'rgba(247,234,210,0.92)';
  ctx.font = `15px ${SANS}`;
  const objective = questLog.objectiveText();
  ctx.fillText(objective.length > 44 ? `${objective.slice(0, 43)}…` : objective, 36, 98);
}

function drawMinimap(ctx, width, state) {
  const { player, questLog, terrain, time } = state;
  const cx = width - 122;
  const cy = 130;
  const radius = 100;
  const view = 980; // world units across the minimap
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(terrain,
    player.x - view / 2, player.y - view / 2, view, view,
    cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.fillStyle = 'rgba(40,26,70,0.18)';
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  const toMap = (x, y) => [
    cx + ((x - player.x) / view) * radius * 2,
    cy + ((y - player.y) / view) * radius * 2,
  ];
  // Dotted golden route to the objective.
  const target = questLog.target();
  if (target) {
    const [tx, ty] = toMap(target.x, target.y);
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 3.4;
    ctx.setLineDash([2, 9]);
    ctx.lineCap = 'round';
    ctx.lineDashOffset = -time * 26;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    const pulse = 6 + Math.sin(time * 4) * 2;
    ctx.fillStyle = '#ffd98a';
    ctx.save();
    ctx.translate(Math.max(cx - radius + 12, Math.min(cx + radius - 12, tx)),
      Math.max(cy - radius + 12, Math.min(cy + radius - 12, ty)));
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-pulse / 1.4, -pulse / 1.4, pulse * 1.4, pulse * 1.4);
    ctx.restore();
  }
  for (const landmark of LANDMARKS) {
    const [mx, my] = toMap(landmark.x, landmark.y);
    if (Math.hypot(mx - cx, my - cy) > radius - 8) continue;
    ctx.fillStyle = '#fdf6e3';
    ctx.strokeStyle = 'rgba(60,40,30,0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(mx, my, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Player arrow.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.atan2(player.vy, player.vx) || -Math.PI / 2);
  if (!player.moving) ctx.rotate(-Math.PI / 2 - (Math.atan2(player.vy, player.vx) || -Math.PI / 2));
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2f6f6a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(-7, -7);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-7, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = 'rgba(28,20,48,0.65)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242,193,78,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,210,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 5, 0, Math.PI * 2);
  ctx.stroke();
  for (let tick = 0; tick < 12; tick++) {
    const a = (tick / 12) * Math.PI * 2;
    ctx.strokeStyle = tick % 3 === 0 ? 'rgba(242,193,78,0.95)' : 'rgba(247,234,210,0.5)';
    ctx.lineWidth = tick % 3 === 0 ? 3 : 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (radius + 1), cy + Math.sin(a) * (radius + 1));
    ctx.lineTo(cx + Math.cos(a) * (radius + 8), cy + Math.sin(a) * (radius + 8));
    ctx.stroke();
  }
  ctx.fillStyle = '#f2c14e';
  ctx.font = `bold 17px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - radius - 14);
  const regionLabel = state.regionName || 'Solmere Vale';
  ctx.font = `bold 13px ${SANS}`;
  const labelW = ctx.measureText(regionLabel).width + 30;
  panel(ctx, cx - labelW / 2, cy + radius + 12, labelW, 26, 13);
  ctx.fillStyle = '#fdf6e3';
  ctx.fillText(regionLabel, cx, cy + radius + 29);
}

function drawCounters(ctx, width, height, questLog) {
  const items = [
    ['✦', `${questLog.collectedShards.size}/${SHARDS.length}`, 'star shards'],
    ['🏮', `${questLog.litLanterns.size}/${LANTERNS.length}`, 'lanterns lit'],
    ['⌖', `${questLog.visitedRegions.size}/${REGIONS.length}`, 'regions found'],
  ];
  panel(ctx, width - 238, height - 66, 220, 48);
  ctx.textAlign = 'center';
  items.forEach(([icon, value, label], i) => {
    const x = width - 238 + 38 + i * 72;
    ctx.fillStyle = '#ffd98a';
    ctx.font = `bold 16px ${SANS}`;
    ctx.fillText(`${icon} ${value}`, x, height - 40);
    ctx.fillStyle = 'rgba(247,234,210,0.75)';
    ctx.font = `10.5px ${SANS}`;
    ctx.fillText(label, x, height - 25);
  });
}

function drawStaminaAndHints(ctx, height, state) {
  panel(ctx, 18, height - 86, 296, 68);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(247,234,210,0.92)';
  ctx.font = `13.5px ${SANS}`;
  ctx.fillText(state.riding ? 'WASD ride · Shift gallop · F dismount' : 'WASD move · Shift sprint · E interact', 34, height - 58);
  ctx.fillText('F ride Cinder · M map · wheel zoom · 0 mute', 34, height - 38);
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.roundRect(34, height - 28, 248, 7, 3.5);
  ctx.fill();
  ctx.fillStyle = '#7fd4c1';
  ctx.beginPath();
  ctx.roundRect(34, height - 28, 248 * Math.max(0, Math.min(1, state.stamina)), 7, 3.5);
  ctx.fill();
}

function drawBanner(ctx, width, banner) {
  if (!banner) return;
  const fade = Math.min(1, banner.age / 0.5, Math.max(0, (4.2 - banner.age) / 0.8));
  ctx.globalAlpha = fade;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(28,20,48,0.45)';
  ctx.fillRect(width / 2 - 360, 92, 720, 96);
  ctx.fillStyle = '#f2c14e';
  ctx.font = `bold 15px ${SANS}`;
  ctx.fillText('✦  ✦  ✦', width / 2, 122);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = `bold 40px ${SERIF}`;
  ctx.fillText(banner.title, width / 2, 162);
  ctx.fillStyle = 'rgba(247,234,210,0.92)';
  ctx.font = `italic 17px ${SERIF}`;
  ctx.fillText(banner.subtitle, width / 2, 186);
  ctx.globalAlpha = 1;
}

function drawToast(ctx, width, height, toast) {
  if (!toast) return;
  const fade = Math.min(1, toast.age / 0.3, Math.max(0, (3.4 - toast.age) / 0.7));
  ctx.globalAlpha = fade;
  ctx.font = `15px ${SANS}`;
  const w = ctx.measureText(toast.text).width + 44;
  panel(ctx, width / 2 - w / 2, height - 176, w, 40, 20);
  ctx.fillStyle = '#fdf6e3';
  ctx.textAlign = 'center';
  ctx.fillText(toast.text, width / 2, height - 150);
  ctx.globalAlpha = 1;
}

function drawDialogue(ctx, width, height, dialogue) {
  if (!dialogue) return;
  const w = Math.min(760, width - 80);
  const x = width / 2 - w / 2;
  const y = height - 196;
  panel(ctx, x, y, w, 128, 16);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2c14e';
  ctx.font = `bold 20px ${SERIF}`;
  ctx.fillText(dialogue.name, x + 28, y + 38);
  const nameWidth = ctx.measureText(dialogue.name).width;
  ctx.fillStyle = 'rgba(247,234,210,0.7)';
  ctx.font = `italic 14px ${SERIF}`;
  ctx.fillText(dialogue.role, x + 44 + nameWidth, y + 38);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = `17px ${SANS}`;
  dialogue.lines.forEach((line, i) => ctx.fillText(`“${line}”`, x + 28, y + 72 + i * 26));
  ctx.fillStyle = 'rgba(255,217,138,0.9)';
  ctx.font = `13px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText('E / click to continue', x + w - 24, y + 112);
}

function drawPrompt(ctx, width, height, prompt) {
  if (!prompt) return;
  ctx.font = `bold 16px ${SANS}`;
  const w = ctx.measureText(prompt).width + 52;
  panel(ctx, width / 2 - w / 2, height - 252, w, 44, 22);
  ctx.fillStyle = '#fdf6e3';
  ctx.textAlign = 'center';
  ctx.fillText(prompt, width / 2, height - 224);
}

export function drawHud(ctx, width, height, state) {
  drawCompass(ctx, width, state.player, state.questLog.target());
  drawQuestTracker(ctx, state.questLog);
  drawMinimap(ctx, width, state);
  drawCounters(ctx, width, height, state.questLog);
  drawStaminaAndHints(ctx, height, state);
  drawBanner(ctx, width, state.questLog.banner);
  drawToast(ctx, width, height, state.questLog.toast);
  drawPrompt(ctx, width, height, state.prompt);
  drawDialogue(ctx, width, height, state.dialogue);
}

export function drawTitleScreen(ctx, width, height, time) {
  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, 'rgba(24,16,52,0.42)');
  shade.addColorStop(0.55, 'rgba(24,16,52,0.08)');
  shade.addColorStop(1, 'rgba(24,16,52,0.62)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `bold 17px ${SANS}`;
  ctx.fillText('✦  A N   O P E N - W O R L D   L A N T E R N   Q U E S T  ✦', width / 2, height * 0.2);
  ctx.fillStyle = '#fdf6e3';
  ctx.shadowColor = 'rgba(20,10,40,0.8)';
  ctx.shadowBlur = 24;
  ctx.font = `bold ${Math.min(104, width * 0.085)}px ${SERIF}`;
  ctx.fillText('Solmere Vale', width / 2, height * 0.2 + 92);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(247,234,210,0.95)';
  ctx.font = `italic 21px ${SERIF}`;
  ctx.fillText('Cross the vale on foot or by horse. Light every lantern before the dark does.', width / 2, height * 0.2 + 134);
  const pulse = 0.82 + Math.sin(time * 2.6) * 0.18;
  ctx.globalAlpha = pulse;
  panel(ctx, width / 2 - 150, height * 0.72, 300, 58, 29);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = `bold 21px ${SANS}`;
  ctx.fillText('▶  Begin the Journey', width / 2, height * 0.72 + 38);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(247,234,210,0.85)';
  ctx.font = `15px ${SANS}`;
  ctx.fillText('WASD move · Shift sprint · E interact · F ride · M map · mouse wheel zoom', width / 2, height * 0.72 + 96);
}

export function drawMapOverlay(ctx, width, height, state) {
  const { terrain, player, questLog, time } = state;
  ctx.fillStyle = 'rgba(18,12,38,0.9)';
  ctx.fillRect(0, 0, width, height);
  const mapW = Math.min(width - 380, (height - 160) * (WORLD.width / WORLD.height));
  const mapH = mapW * (WORLD.height / WORLD.width);
  const x0 = 44;
  const y0 = (height - mapH) / 2;
  // Parchment frame.
  ctx.fillStyle = '#e9d9ae';
  ctx.beginPath();
  ctx.roundRect(x0 - 16, y0 - 16, mapW + 32, mapH + 32, 18);
  ctx.fill();
  ctx.drawImage(terrain, x0, y0, mapW, mapH);
  // Parchment ageing: warm wash, darker edges, faint fold lines.
  ctx.fillStyle = 'rgba(233,201,146,0.16)';
  ctx.fillRect(x0, y0, mapW, mapH);
  const age = ctx.createRadialGradient(
    x0 + mapW / 2, y0 + mapH / 2, mapW * 0.32,
    x0 + mapW / 2, y0 + mapH / 2, mapW * 0.72);
  age.addColorStop(0, 'rgba(120,84,40,0)');
  age.addColorStop(1, 'rgba(120,84,40,0.34)');
  ctx.fillStyle = age;
  ctx.fillRect(x0, y0, mapW, mapH);
  ctx.strokeStyle = 'rgba(138,106,61,0.35)';
  ctx.lineWidth = 1.6;
  for (const fold of [0.33, 0.66]) {
    ctx.beginPath();
    ctx.moveTo(x0 + mapW * fold, y0);
    ctx.lineTo(x0 + mapW * fold, y0 + mapH);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a6a3d';
  ctx.lineWidth = 3;
  ctx.strokeRect(x0, y0, mapW, mapH);
  ctx.strokeStyle = 'rgba(253,246,227,0.55)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x0 + 5, y0 + 5, mapW - 10, mapH - 10);
  const toMap = (x, y) => [x0 + (x / WORLD.width) * mapW, y0 + (y / WORLD.height) * mapH];
  // Region names in storybook lettering.
  ctx.textAlign = 'center';
  // Hand-placed label anchors so names never sit on peaks or each other.
  const labelAt = {
    emberhill: [470, 760], village: [950, 900], wheatstep: [660, 250],
    riverbend: [1620, 880], gullspire: [2260, 470], mosswatch: [2080, 150],
    miren: [2180, 1400], beacon: [640, 1490],
  };
  for (const region of REGIONS) {
    const anchor = labelAt[region.id] || [region.x, region.y - 150];
    const [rx, ry] = toMap(anchor[0], anchor[1]);
    ctx.font = `italic bold 16px ${SERIF}`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(247,234,210,0.75)';
    ctx.strokeText(region.name, rx, ry);
    ctx.fillStyle = 'rgba(62,42,58,0.9)';
    ctx.fillText(region.name, rx, ry);
  }
  // Landmarks with names.
  for (const landmark of LANDMARKS) {
    const [mx, my] = toMap(landmark.x, landmark.y);
    ctx.fillStyle = '#7a3b2e';
    ctx.beginPath();
    ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fdf6e3';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.font = `bold 13px ${SANS}`;
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = 'rgba(247,234,210,0.8)';
    ctx.strokeText(landmark.name, mx, my - 12);
    ctx.fillStyle = 'rgba(50,34,48,0.95)';
    ctx.fillText(landmark.name, mx, my - 12);
  }
  // Route to the objective and the player marker.
  const target = questLog.target();
  const [px, py] = toMap(player.x, player.y);
  if (target) {
    const [tx, ty] = toMap(target.x, target.y);
    ctx.strokeStyle = '#c47b2d';
    ctx.lineWidth = 3.6;
    ctx.setLineDash([2, 10]);
    ctx.lineCap = 'round';
    ctx.lineDashOffset = -time * 30;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    const pulse = 9 + Math.sin(time * 4) * 3;
    ctx.fillStyle = '#e8a13c';
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-pulse / 1.4, -pulse / 1.4, pulse * 1.4, pulse * 1.4);
    ctx.restore();
  }
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2f6f6a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(px, py, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2f6f6a';
  ctx.font = `bold 13px ${SANS}`;
  ctx.fillText('You', px, py - 16);
  // Compass rose and scale bar in the map's quiet south-east water.
  const roseX = x0 + mapW - 58;
  const roseY = y0 + mapH - 62;
  ctx.save();
  ctx.translate(roseX, roseY);
  for (let point = 0; point < 8; point++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = point % 2 ? 'rgba(138,106,61,0.75)' : '#7a3b2e';
    ctx.beginPath();
    ctx.moveTo(0, point % 2 ? -20 : -30);
    ctx.lineTo(5, 0);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(50,34,48,0.95)';
  ctx.font = `bold 15px ${SERIF}`;
  ctx.fillText('N', roseX, roseY - 40);
  const scaleW = mapW * (500 / WORLD.width);
  ctx.fillStyle = 'rgba(50,34,48,0.9)';
  ctx.fillRect(x0 + 24, y0 + mapH - 26, scaleW / 2, 6);
  ctx.fillStyle = 'rgba(253,246,227,0.9)';
  ctx.fillRect(x0 + 24 + scaleW / 2, y0 + mapH - 26, scaleW / 2, 6);
  ctx.strokeStyle = 'rgba(50,34,48,0.9)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x0 + 24, y0 + mapH - 26, scaleW, 6);
  ctx.fillStyle = 'rgba(50,34,48,0.95)';
  ctx.font = `bold 11.5px ${SANS}`;
  ctx.fillText('0', x0 + 24, y0 + mapH - 32);
  ctx.fillText('50m', x0 + 24 + scaleW, y0 + mapH - 32);
  // Quest journal beside the map.
  const jx = x0 + mapW + 44;
  panel(ctx, jx, y0 - 16, width - jx - 36, mapH + 32, 16);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2c14e';
  ctx.font = `bold 15px ${SANS}`;
  ctx.fillText('◆  QUEST JOURNAL', jx + 24, y0 + 26);
  QUESTS.forEach((quest, i) => {
    const y = y0 + 66 + i * 64;
    const done = questLog.finished || i < questLog.questIndex;
    const active = !questLog.finished && i === questLog.questIndex;
    ctx.fillStyle = done ? '#7fd4c1' : active ? '#ffd98a' : 'rgba(247,234,210,0.55)';
    ctx.font = `bold 18px ${SERIF}`;
    ctx.fillText(`${done ? '✓' : active ? '◆' : '○'} ${quest.title}`, jx + 24, y);
    ctx.fillStyle = 'rgba(247,234,210,0.8)';
    ctx.font = `13.5px ${SANS}`;
    const detail = active ? questLog.objectiveText() : `from ${quest.giver}`;
    const words = detail.split(' ');
    let line = '';
    let lineY = y + 24;
    for (const word of words) {
      if (ctx.measureText(`${line} ${word}`).width > width - jx - 110 && line) {
        ctx.fillText(line, jx + 48, lineY);
        line = word;
        lineY += 17;
      } else line = line ? `${line} ${word}` : word;
    }
    ctx.fillText(line, jx + 48, lineY);
  });
  ctx.fillStyle = 'rgba(247,234,210,0.85)';
  ctx.font = `14px ${SANS}`;
  const statsY = y0 + 66 + QUESTS.length * 64 + 16;
  ctx.fillText(`✦ Star shards   ${questLog.collectedShards.size} / ${SHARDS.length}`, jx + 24, statsY);
  ctx.fillText(`🏮 Lanterns lit   ${questLog.litLanterns.size} / ${LANTERNS.length}`, jx + 24, statsY + 28);
  ctx.fillText(`⌖ Regions found   ${questLog.visitedRegions.size} / ${REGIONS.length}`, jx + 24, statsY + 56);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = `bold 24px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('Map of Solmere Vale', x0 + mapW / 2, y0 - 30);
  ctx.font = `14px ${SANS}`;
  ctx.fillStyle = 'rgba(247,234,210,0.85)';
  ctx.fillText('M / Esc to close', width / 2, height - 22);
}
