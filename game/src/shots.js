// Shots: deterministic scenes for the maker's screenshots (?shot=cover and
// friends). Each one poses the real game — same world, same rendering — at a
// moment that shows the vale at its best.

export function applyShotScene(state, params) {
  const shot = params.get('shot');
  if (!shot) return;
  state.started = true;
  state.shotMode = true;
  state.time = 14.25;
  state.dayPhase = 0.66;
  const { player, horse, questLog, camera } = state;

  if (shot === 'cover') {
    // Emberhill at golden hour: bearer and horse above Lantern Village,
    // bell tower and windmill beyond, quest pillar over the plaza.
    player.x = 662;
    player.y = 992;
    player.facing = 1;
    horse.x = 516;
    horse.y = 1048;
    horse.facing = 1;
    camera.x = 918;
    camera.y = 852;
    camera.zoom = 0.7;
    questLog.litLanterns.add(0);
    questLog.litLanterns.add(2);
    questLog.collectedShards.add(19);
    questLog.visitedRegions.add('emberhill');
    questLog.visitedRegions.add('village');
    state.regionName = 'Lantern Village';
  } else if (shot === 'village') {
    // Lantern Plaza in conversation with Elder Mira, bunting overhead.
    player.x = 905;
    player.y = 1085;
    player.facing = 1;
    horse.x = 800;
    horse.y = 1360;
    camera.x = 955;
    camera.y = 1005;
    camera.zoom = 0.98;
    questLog.stageIndex = 1;
    questLog.litLanterns.add(0);
    questLog.visitedRegions.add('emberhill');
    questLog.visitedRegions.add('village');
    state.regionName = 'Lantern Village';
    state.dialogue = {
      name: 'Elder Mira',
      role: 'Keeper of the Lanterns',
      lines: [
        'The vale dims a little earlier every year, traveller.',
        'Light the road lanterns for me, and the way home stays kind.',
      ],
    };
  } else if (shot === 'ride') {
    // Galloping the Riverbend road toward the bridge and Gullspire beyond.
    player.riding = true;
    horse.x = 1470;
    horse.y = 990;
    horse.facing = 1;
    horse.moving = true;
    horse.vx = 520;
    horse.walkPhase = 2.4;
    player.x = horse.x;
    player.y = horse.y - 4;
    player.facing = 1;
    player.moving = true;
    camera.x = 1630;
    camera.y = 920;
    camera.zoom = 0.8;
    for (let i = 0; i < 16; i++) {
      state.effects.dust(horse.x - 40 - i * 22, horse.y + 6 + (i % 3) * 5, 1);
    }
    questLog.questIndex = 1;
    questLog.stageIndex = 1;
    questLog.litLanterns.add(0);
    questLog.litLanterns.add(1);
    questLog.litLanterns.add(2);
    questLog.collectedShards.add(3);
    questLog.collectedShards.add(20);
    for (const region of ['emberhill', 'village', 'wheatstep', 'riverbend']) {
      questLog.visitedRegions.add(region);
    }
    state.regionName = 'Riverbend Crossing';
  } else if (shot === 'map') {
    // The parchment map mid-journey: route drawn to the dusk bell.
    player.x = 1765;
    player.y = 985;
    horse.x = 1700;
    horse.y = 1030;
    camera.x = 1765;
    camera.y = 950;
    camera.zoom = 0.8;
    questLog.questIndex = 3;
    questLog.stageIndex = 0;
    questLog.litLanterns.add(0);
    questLog.litLanterns.add(1);
    questLog.litLanterns.add(2);
    questLog.litLanterns.add(3);
    for (const id of [0, 1, 2, 3, 4, 5, 6]) questLog.collectedShards.add(id);
    for (const region of ['emberhill', 'village', 'wheatstep', 'riverbend', 'gullspire', 'miren']) {
      questLog.visitedRegions.add(region);
    }
    state.regionName = 'Riverbend Crossing';
    state.mapOpen = true;
  } else if (shot === 'cover2') {
    // V2 cover: deep dusk, every road lantern lit, rider in the foreground
    // with village, bell tower, wheat, river and bridge in one frame.
    state.dayPhase = 0.9;
    player.riding = true;
    horse.x = 1340;
    horse.y = 1020;
    horse.facing = 1;
    horse.moving = true;
    horse.vx = 380;
    horse.walkPhase = 1.2;
    player.x = horse.x;
    player.y = horse.y - 4;
    player.facing = 1;
    player.moving = true;
    camera.x = 1180;
    camera.y = 880;
    camera.zoom = 0.6;
    for (let i = 0; i < 10; i++) {
      state.effects.dust(horse.x - 40 - i * 20, horse.y + 6 + (i % 3) * 5, 1);
    }
    questLog.questIndex = 1;
    questLog.stageIndex = 1;
    for (let i = 0; i < 6; i++) questLog.litLanterns.add(i);
    for (let i = 0; i < 11; i++) questLog.collectedShards.add(i);
    for (const region of ['emberhill', 'village', 'wheatstep', 'riverbend', 'gullspire', 'miren']) {
      questLog.visitedRegions.add(region);
    }
    state.regionName = 'Lantern Village';
  } else if (shot === 'village2') {
    // V2 village: same conversation, deeper dusk so windows and lanterns glow.
    state.dayPhase = 0.88;
    player.x = 905;
    player.y = 1085;
    player.facing = 1;
    horse.x = 800;
    horse.y = 1360;
    camera.x = 955;
    camera.y = 1005;
    camera.zoom = 0.98;
    questLog.stageIndex = 1;
    for (let i = 0; i < 2; i++) questLog.litLanterns.add(i);
    for (let i = 0; i < 5; i++) questLog.collectedShards.add(i);
    questLog.visitedRegions.add('emberhill');
    questLog.visitedRegions.add('village');
    questLog.visitedRegions.add('wheatstep');
    state.regionName = 'Lantern Village';
    state.dialogue = {
      name: 'Elder Mira',
      role: 'Keeper of the Lanterns',
      lines: [
        'The vale dims a little earlier every year, traveller.',
        'Light the road lanterns for me, and the way home stays kind.',
      ],
    };
  } else if (shot === 'ride2') {
    // V2 ride: galloping ON the Riverbend bridge at dusk, river both sides,
    // Gullspire road and coast houses ahead, route dots on the minimap.
    state.dayPhase = 0.86;
    player.riding = true;
    horse.x = 1720;
    horse.y = 1005;
    horse.facing = 1;
    horse.moving = true;
    horse.vx = 560;
    horse.walkPhase = 2.4;
    player.x = horse.x;
    player.y = horse.y - 4;
    player.facing = 1;
    player.moving = true;
    camera.x = 1820;
    camera.y = 900;
    camera.zoom = 0.78;
    for (let i = 0; i < 16; i++) {
      state.effects.dust(horse.x - 40 - i * 22, horse.y + 6 + (i % 3) * 5, 1);
    }
    questLog.questIndex = 1;
    questLog.stageIndex = 1;
    for (let i = 0; i < 5; i++) questLog.litLanterns.add(i);
    for (let i = 0; i < 8; i++) questLog.collectedShards.add(i);
    for (const region of ['emberhill', 'village', 'wheatstep', 'riverbend', 'gullspire']) {
      questLog.visitedRegions.add(region);
    }
    state.regionName = 'Riverbend Crossing';
  } else if (shot === 'map2') {
    // V2 map: later in the journey — four quests done, beacon objective,
    // counters nearly full so the world's scope reads at a glance.
    state.dayPhase = 0.9;
    player.x = 1765;
    player.y = 985;
    horse.x = 1700;
    horse.y = 1030;
    camera.x = 1765;
    camera.y = 950;
    camera.zoom = 0.8;
    questLog.questIndex = 4;
    questLog.stageIndex = 0;
    questLog.bellRung = true;
    for (let i = 0; i < 6; i++) questLog.litLanterns.add(i);
    for (let i = 0; i < 17; i++) questLog.collectedShards.add(i);
    for (const region of ['emberhill', 'village', 'wheatstep', 'riverbend', 'gullspire', 'mosswatch', 'miren']) {
      questLog.visitedRegions.add(region);
    }
    state.regionName = 'Riverbend Crossing';
    state.mapOpen = true;
  }
}
