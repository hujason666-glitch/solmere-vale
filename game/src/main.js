// Solmere Vale — main: boots the vale, runs the game loop, moves the camera,
// sorts every entity by depth, paints the dusk light and routes quest events
// to sound and particles. An original open-world lantern quest.

import { WORLD, LANDMARKS, HOUSES, VILLAGERS, LANTERNS, SHARDS, LORE_STONES, REGIONS } from './world-data.js';
import { createTerrain } from './terrain.js';
import {
  plantForest, drawTree, drawHouse, drawBellTower, drawWindmill, drawLighthouse,
  drawBridge, drawStones, drawBeacon, drawStable, drawDock, drawPlazaWell,
  drawLanternPost, drawShard, drawLoreStone, drawFigure, drawPlayer, drawHorse,
  PROPS, drawProp,
} from './entities.js';
import { Input } from './input.js';
import { QuestLog } from './quests.js';
import { Effects } from './effects.js';
import { ValeAudio } from './audio.js';
import { createPlayer, createHorse, moveBody } from './player.js';
import { drawHud, drawTitleScreen, drawMapOverlay } from './hud.js';
import { applyShotScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const state = {
  terrain: createTerrain(),
  trees: plantForest(),
  player: createPlayer(),
  horse: createHorse(),
  questLog: new QuestLog(),
  effects: new Effects(),
  audio: new ValeAudio(),
  input: new Input(canvas),
  camera: { x: 620, y: 940, zoom: 0.86 },
  time: 0,
  dayPhase: 0.62, // golden hour; drifts toward dusk as you play
  started: false,
  mapOpen: false,
  dialogue: null,
  prompt: null,
  clickTarget: null,
  regionName: 'Emberhill',
  dustTimer: 0,
  stepPhase: 0,
};

let viewWidth = 1280;
let viewHeight = 720;

function resize() {
  const dpr = Math.min(1.6, window.devicePixelRatio || 1);
  viewWidth = window.innerWidth;
  viewHeight = window.innerHeight;
  canvas.width = Math.round(viewWidth * dpr);
  canvas.height = Math.round(viewHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function currentRegionName() {
  let best = null;
  for (const region of REGIONS) {
    const distance = Math.hypot(state.player.x - region.x, state.player.y - region.y);
    if (distance < region.radius && (!best || distance < best.distance)) best = { region, distance };
  }
  return best ? best.region.name : 'Solmere Vale';
}

function nearestPrompt() {
  const { player, horse, questLog } = state;
  if (state.dialogue || state.mapOpen) return null;
  if (!player.riding && Math.hypot(player.x - horse.x, player.y - horse.y) < 110) {
    return 'F — Ride Cinder';
  }
  if (player.riding) return null;
  for (let i = 0; i < LANTERNS.length; i++) {
    if (!questLog.litLanterns.has(i)
      && Math.hypot(player.x - LANTERNS[i].x, player.y - LANTERNS[i].y) < 86) {
      return 'E — Light the road lantern';
    }
  }
  const stage = questLog.stage;
  if (stage && stage.kind === 'reach' && Math.hypot(player.x - stage.x, player.y - stage.y) < 140) {
    return questLog.quest.id === 'bell' ? 'E — Ring the dusk bell' : 'E — Light the beacon';
  }
  for (const npc of VILLAGERS) {
    if (Math.hypot(player.x - npc.x, player.y - npc.y) < 100) return `E — Talk to ${npc.name}`;
  }
  return null;
}

function handleEvents(events) {
  for (const event of events) {
    if (event.type === 'shard') {
      state.effects.burst(event.x, event.y, '#bfe9ff', 26, 150);
      state.audio.pickup();
    } else if (event.type === 'lantern') {
      state.effects.burst(event.x, event.y, '#ffc65c', 24, 120);
      state.audio.pickup();
    } else if (event.type === 'quest-complete') {
      state.audio.questDone();
      state.effects.burst(state.player.x, state.player.y - 90, '#ffd98a', 40, 200);
    } else if (event.type === 'bell') {
      state.audio.bell();
      state.effects.burst(event.x, event.y, '#f2c14e', 34, 170);
    } else if (event.type === 'beacon' || event.type === 'finale') {
      state.audio.questDone();
      state.effects.celebrate(400, 1450);
    } else if (event.type === 'lore' || event.type === 'region') {
      state.audio.pluck(659.25, 0.1, 2);
    }
  }
}

function updatePlayer(dt) {
  const { input, player, horse } = state;
  if (input.wasPressed('m')) state.mapOpen = !state.mapOpen;
  if (input.wasPressed('escape')) state.mapOpen = false;
  if (input.wasPressed('0')) state.audio.toggleMute();
  if (state.mapOpen) return;
  if (state.dialogue) {
    if (input.wasPressed('e', ' ', 'enter') || input.mouse.clicked) state.dialogue = null;
    return;
  }
  // Mount and dismount Cinder.
  if (input.wasPressed('f')) {
    if (player.riding) {
      player.riding = false;
      player.x = horse.x + 54;
      player.y = horse.y + 16;
      horse.vx = 0;
      horse.vy = 0;
    } else if (Math.hypot(player.x - horse.x, player.y - horse.y) < 120) {
      player.riding = true;
      state.questLog.showToast('Cinder is yours — Shift to gallop, F to dismount');
    }
  }
  if (input.wasPressed('e')) {
    const events = [];
    const dialogue = state.questLog.interact(player, events);
    handleEvents(events);
    if (dialogue) state.dialogue = dialogue;
  }
  // Click-to-move: the mouse sets a waypoint the bearer walks to.
  if (input.mouse.clicked) {
    const worldX = state.camera.x + (input.mouse.x - viewWidth / 2) / state.camera.zoom;
    const worldY = state.camera.y + (input.mouse.y - viewHeight / 2) / state.camera.zoom;
    state.clickTarget = { x: worldX, y: worldY };
    state.audio.start();
  }
  let axis = input.moveAxis();
  if (axis.x || axis.y) state.clickTarget = null;
  const body = player.riding ? horse : player;
  if (!axis.x && !axis.y && state.clickTarget) {
    const dx = state.clickTarget.x - body.x;
    const dy = state.clickTarget.y - body.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 26) state.clickTarget = null;
    else axis = { x: dx / distance, y: dy / distance };
  }
  const wantsSprint = input.down('shift') && (axis.x || axis.y);
  const sprinting = wantsSprint && player.stamina > 0.02;
  if (sprinting) player.stamina = Math.max(0, player.stamina - dt * (player.riding ? 0.12 : 0.3));
  else player.stamina = Math.min(1, player.stamina + dt * 0.22);
  const topSpeed = player.riding ? (sprinting ? 560 : 350) : (sprinting ? 340 : 215);
  const speed = moveBody(body, axis, dt, {
    topSpeed, acceleration: player.riding ? 2.6 : 5.2, sprinting,
  });
  if (player.riding) {
    player.x = horse.x;
    player.y = horse.y - 4;
    player.facing = horse.facing;
    player.moving = horse.moving;
    player.vx = horse.vx;
    player.vy = horse.vy;
  }
  if (body.moving) {
    // Hoofbeats and footsteps land on the stride, faster at a gallop.
    const stride = Math.sin(body.walkPhase || 0);
    if (state.stepPhase <= 0 && stride > 0) state.audio.step(player.riding);
    state.stepPhase = stride;
  }
  if (body.moving && speed > 240) {
    state.dustTimer -= dt;
    if (state.dustTimer <= 0) {
      state.dustTimer = 0.09;
      state.effects.dust(body.x, body.y, body.facing);
    }
  }
  // The idle horse grazes near where she was left.
  if (!player.riding) horse.moving = false;
}

function updateCamera(dt) {
  const { camera, player, input } = state;
  if (input.wheelDelta) {
    camera.zoom = Math.max(0.62, Math.min(1.45, camera.zoom - input.wheelDelta * 0.09));
  }
  const lookX = player.x + player.vx * 0.32;
  const lookY = player.y + player.vy * 0.32 - 40;
  const blend = Math.min(1, dt * 3.4);
  camera.x += (lookX - camera.x) * blend;
  camera.y += (lookY - camera.y) * blend;
  const halfW = viewWidth / 2 / camera.zoom;
  const halfH = viewHeight / 2 / camera.zoom;
  camera.x = Math.max(halfW - 260, Math.min(WORLD.width - halfW + 260, camera.x));
  camera.y = Math.max(halfH - 200, Math.min(WORLD.height - halfH + 200, camera.y));
}

function drawSkyBackdrop(view) {
  const sky = ctx.createLinearGradient(0, 0, 0, viewHeight);
  sky.addColorStop(0, '#3a2c63');
  sky.addColorStop(0.45, '#8c5570');
  sky.addColorStop(0.75, '#e08a5c');
  sky.addColorStop(1, '#f2b879');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  // The low sun, west over Emberhill.
  const sunX = viewWidth * 0.16 - (state.camera.x - 700) * 0.02;
  const sunY = viewHeight * 0.3;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 330);
  glow.addColorStop(0, 'rgba(255,224,160,0.95)');
  glow.addColorStop(0.25, 'rgba(255,190,110,0.5)');
  glow.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();
  void view;
}

function drawObjectivePillar(target) {
  if (!target) return;
  const pulse = 0.55 + Math.sin(state.time * 3.2) * 0.2;
  const beam = ctx.createLinearGradient(0, target.y - 340, 0, target.y);
  beam.addColorStop(0, 'rgba(255,217,138,0)');
  beam.addColorStop(1, `rgba(255,217,138,${pulse * 0.55})`);
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(target.x - 17, target.y);
  ctx.lineTo(target.x - 7, target.y - 340);
  ctx.lineTo(target.x + 7, target.y - 340);
  ctx.lineTo(target.x + 17, target.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(255,217,138,${pulse})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(target.x, target.y + 6, 44 + Math.sin(state.time * 3.2) * 7, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  const bobY = target.y - 158 + Math.sin(state.time * 2.6) * 9;
  ctx.fillStyle = '#ffd98a';
  ctx.save();
  ctx.translate(target.x, bobY);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-11, -11, 22, 22);
  ctx.restore();
}

function drawWorld() {
  const { camera, questLog, player, horse } = state;
  drawSkyBackdrop();
  ctx.save();
  ctx.translate(viewWidth / 2, viewHeight / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);
  const view = {
    x: camera.x - viewWidth / 2 / camera.zoom - 220,
    y: camera.y - viewHeight / 2 / camera.zoom - 320,
    w: viewWidth / camera.zoom + 440,
    h: viewHeight / camera.zoom + 560,
  };
  ctx.drawImage(state.terrain, 0, 0);
  state.effects.drawCloudShadows(ctx, view);
  drawObjectivePillar(questLog.target());
  if (state.clickTarget) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(state.clickTarget.x, state.clickTarget.y, 20, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Depth-sorted draw list: everything stands in the world by its feet.
  const drawList = [];
  const add = (y, draw) => drawList.push({ y, draw });
  for (const tree of state.trees) {
    if (tree.x < view.x || tree.x > view.x + view.w || tree.y < view.y || tree.y > view.y + view.h) continue;
    add(tree.y, () => drawTree(ctx, tree, state.time));
  }
  for (const house of HOUSES) add(house.y + house.h / 2, () => drawHouse(ctx, house, state.time));
  for (const landmark of LANDMARKS) {
    const { x, y } = landmark;
    if (landmark.kind === 'tower') add(y + 60, () => drawBellTower(ctx, x, y, state.time, questLog.bellRung));
    else if (landmark.kind === 'windmill') add(y + 66, () => drawWindmill(ctx, x, y, state.time));
    else if (landmark.kind === 'lighthouse') add(y + 66, () => drawLighthouse(ctx, x, y, state.time));
    else if (landmark.kind === 'bridge') add(y - 60, () => drawBridge(ctx, x, y));
    else if (landmark.kind === 'stones') add(y + 40, () => drawStones(ctx, x, y, state.time));
    else if (landmark.kind === 'beacon') add(y + 48, () => drawBeacon(ctx, x, y, state.time, questLog.beaconLit));
    else if (landmark.kind === 'stable') add(y + 54, () => drawStable(ctx, x, y));
    else if (landmark.kind === 'dock') add(y + 30, () => drawDock(ctx, x, y, state.time));
    else if (landmark.kind === 'plaza') add(y + 20, () => drawPlazaWell(ctx, x, y, state.time));
  }
  LANTERNS.forEach((lantern, i) => {
    add(lantern.y, () => drawLanternPost(ctx, lantern.x, lantern.y, state.time, questLog.litLanterns.has(i)));
  });
  for (const prop of PROPS) {
    if (prop.x < view.x || prop.x > view.x + view.w || prop.y < view.y || prop.y > view.y + view.h) continue;
    add(prop.y, () => drawProp(ctx, prop, state.time));
  }
  for (const shard of SHARDS) {
    if (!questLog.collectedShards.has(shard.id)) add(shard.y, () => drawShard(ctx, shard, state.time));
  }
  for (const stone of LORE_STONES) {
    add(stone.y, () => drawLoreStone(ctx, stone, state.time, questLog.discoveredStones.has(stone.title)));
  }
  for (const npc of VILLAGERS) {
    // Villagers stroll a small beat around their post, pausing to look about;
    // in shot mode they hold their pose so screenshots stay composed.
    const phase = npc.x * 0.013 + npc.y * 0.007;
    const stroll = state.shotMode ? 0 : Math.sin(state.time * 0.24 + phase);
    const npcX = npc.x + stroll * 46;
    const npcY = npc.y + Math.cos(state.time * 0.17 + phase) * (state.shotMode ? 0 : 14);
    const walking = !state.shotMode && Math.abs(Math.cos(state.time * 0.24 + phase)) > 0.35;
    add(npcY, () => {
      drawFigure(ctx, {
        x: npcX, y: npcY, cloak: npc.cloak, hat: npc.hat,
        facing: walking ? Math.sign(Math.cos(state.time * 0.24 + phase)) || 1
          : (player.x >= npcX ? 1 : -1),
        walkPhase: state.time * 7 + phase, moving: walking,
      }, state.time);
      ctx.fillStyle = 'rgba(28,20,48,0.72)';
      ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
      const w = ctx.measureText(npc.name).width + 20;
      ctx.beginPath();
      ctx.roundRect(npcX - w / 2, npcY - 128, w, 25, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(242,193,78,0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#fdf6e3';
      ctx.textAlign = 'center';
      ctx.fillText(npc.name, npcX, npcY - 110);
      const stage = questLog.stage;
      if (stage && stage.kind === 'talk' && stage.npc === npc.id) {
        ctx.fillStyle = '#ffd98a';
        ctx.font = 'bold 30px Georgia, serif';
        ctx.fillText('!', npcX, npcY - 140 + Math.sin(state.time * 3.4) * 5);
      }
    });
  }
  add(horse.y, () => drawHorse(ctx, horse, state.time, player.riding));
  if (!player.riding) add(player.y, () => drawPlayer(ctx, player, state.time));
  drawList.sort((a, b) => a.y - b.y);
  for (const item of drawList) item.draw();
  state.effects.drawFireflies(ctx, view, state.time, duskAmount());
  state.effects.drawLeaves(ctx, view, state.time);
  state.effects.drawParticles(ctx);
  state.effects.drawBirds(ctx, state.time);
  ctx.restore();
  drawDuskGrade();
}

function duskAmount() {
  // 0 at golden hour, 1 at deep dusk; the phase drifts slowly as you play.
  return Math.max(0.25, Math.min(1, (state.dayPhase - 0.5) * 2.2));
}

function drawDuskGrade() {
  const dusk = duskAmount();
  const grade = ctx.createLinearGradient(0, 0, 0, viewHeight);
  grade.addColorStop(0, `rgba(58,44,99,${0.16 + dusk * 0.14})`);
  grade.addColorStop(0.55, 'rgba(232,138,92,0.05)');
  grade.addColorStop(1, `rgba(40,24,66,${0.12 + dusk * 0.16})`);
  ctx.fillStyle = grade;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  const vignette = ctx.createRadialGradient(
    viewWidth / 2, viewHeight / 2, Math.min(viewWidth, viewHeight) * 0.42,
    viewWidth / 2, viewHeight / 2, Math.max(viewWidth, viewHeight) * 0.78,
  );
  vignette.addColorStop(0, 'rgba(20,12,40,0)');
  vignette.addColorStop(1, 'rgba(20,12,40,0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
}

let lastTimestamp = performance.now();
let statusTimer = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  state.time += dt;
  state.dayPhase = Math.min(0.98, state.dayPhase + dt * 0.0016);
  const { input } = state;
  if (!state.started) {
    // Title: a slow pan across the village at golden hour.
    state.camera.x = 760 + Math.sin(state.time * 0.07) * 240;
    state.camera.y = 920 + Math.cos(state.time * 0.05) * 90;
    state.camera.zoom = 0.8;
    if (input.mouse.clicked || input.wasPressed('enter', ' ')) {
      state.started = true;
      state.audio.start();
      state.questLog.showBanner('Solmere Vale', 'Speak with Elder Mira in Lantern Plaza');
      state.camera.x = state.player.x;
      state.camera.y = state.player.y;
    }
  } else if (!state.shotMode) {
    updatePlayer(dt);
    updateCamera(dt);
    const events = [];
    state.questLog.updateDiscoveries(state.player, events);
    handleEvents(events);
    state.regionName = currentRegionName();
    state.prompt = nearestPrompt();
  }
  state.effects.update(dt);
  state.questLog.update(dt);
  state.audio.update(state.time);
  drawWorld();
  if (state.started) {
    drawHud(ctx, viewWidth, viewHeight, {
      player: state.player, questLog: state.questLog, terrain: state.terrain,
      time: state.time, dialogue: state.dialogue, prompt: state.prompt,
      stamina: state.player.stamina, riding: state.player.riding,
      regionName: state.regionName,
    });
    if (state.mapOpen) {
      drawMapOverlay(ctx, viewWidth, viewHeight, {
        terrain: state.terrain, player: state.player,
        questLog: state.questLog, time: state.time,
      });
    }
  } else {
    drawTitleScreen(ctx, viewWidth, viewHeight, state.time);
  }
  statusTimer -= dt;
  if (statusTimer <= 0) {
    statusTimer = 2;
    statusLine.textContent = state.questLog.objectiveText();
  }
  input.endFrame();
  requestAnimationFrame(frame);
}

applyShotScene(state, new URLSearchParams(window.location.search));
requestAnimationFrame(frame);
