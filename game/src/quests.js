// Quests: the lantern-bearer's journey across the vale — a five-quest chain
// plus the free-roam discoveries (star shards, lore stones, named regions)
// that reward leaving the road.

import { QUESTS, VILLAGERS, LANTERNS, SHARDS, LORE_STONES, REGIONS } from './world-data.js';

export class QuestLog {
  constructor() {
    this.questIndex = 0;
    this.stageIndex = 0;
    this.litLanterns = new Set();
    this.collectedShards = new Set();
    this.discoveredStones = new Set();
    this.visitedRegions = new Set();
    this.bellRung = false;
    this.beaconLit = false;
    this.finished = false;
    this.banner = null;
    this.toast = null;
  }

  get quest() {
    return this.finished ? null : QUESTS[this.questIndex];
  }

  get stage() {
    return this.quest ? this.quest.stages[this.stageIndex] : null;
  }

  // The world point every navigation aid points at for the current stage.
  target() {
    const stage = this.stage;
    if (!stage) return null;
    if (stage.kind === 'talk') {
      const npc = VILLAGERS.find((v) => v.id === stage.npc);
      return { x: npc.x, y: npc.y, label: npc.name };
    }
    if (stage.kind === 'reach') return { x: stage.x, y: stage.y, label: stage.label };
    if (stage.kind === 'light') {
      const next = LANTERNS.find((_, i) => !this.litLanterns.has(i));
      return next ? { x: next.x, y: next.y, label: 'Road Lantern' } : null;
    }
    if (stage.kind === 'collect') {
      const remaining = SHARDS.filter((s) => !this.collectedShards.has(s.id));
      return remaining.length ? { x: remaining[0].x, y: remaining[0].y, label: 'Star Shard' } : null;
    }
    return null;
  }

  objectiveText() {
    if (this.finished) return 'The vale is lit. Roam free, lantern-bearer.';
    const stage = this.stage;
    if (stage.kind === 'light') return `${stage.text}  (${this.litLanterns.size}/${stage.count})`;
    if (stage.kind === 'collect') return `${stage.text}  (${Math.min(this.collectedShards.size, stage.count)}/${stage.count})`;
    return stage.text;
  }

  showBanner(title, subtitle) {
    this.banner = { title, subtitle, age: 0 };
  }

  showToast(text) {
    this.toast = { text, age: 0 };
  }

  advance(events) {
    this.stageIndex++;
    if (this.stageIndex >= this.quest.stages.length) {
      const done = this.quest;
      this.questIndex++;
      this.stageIndex = 0;
      if (this.questIndex >= QUESTS.length) {
        this.finished = true;
        this.showBanner('The Solmere Beacon Burns', 'Quest complete — the whole vale glows');
        events.push({ type: 'finale' });
      } else {
        this.showBanner('Quest Complete', done.title);
        events.push({ type: 'quest-complete', quest: done });
        const next = this.quest;
        setTimeout(() => this.showBanner(next.title, `New quest — ${next.giver}`), 3400);
      }
    } else {
      events.push({ type: 'stage' });
    }
  }

  // Called when the player presses E near something; returns dialogue or null.
  interact(player, events) {
    const near = (x, y, radius) => Math.hypot(player.x - x, player.y - y) < radius;
    const stage = this.stage;
    // Lighting a road lantern always works; the quest counts the first three.
    for (let i = 0; i < LANTERNS.length; i++) {
      const lantern = LANTERNS[i];
      if (!this.litLanterns.has(i) && near(lantern.x, lantern.y + 10, 78)) {
        this.litLanterns.add(i);
        events.push({ type: 'lantern', x: lantern.x, y: lantern.y - 70 });
        this.showToast(`Road lantern lit (${this.litLanterns.size} of ${LANTERNS.length} in the vale)`);
        if (stage && stage.kind === 'light' && this.litLanterns.size >= stage.count) this.advance(events);
        return null;
      }
    }
    if (stage && stage.kind === 'reach' && near(stage.x, stage.y, 130)) {
      if (this.quest.id === 'bell') {
        this.bellRung = true;
        events.push({ type: 'bell', x: stage.x, y: stage.y - 200 });
        this.showToast('The dusk bell rolls over the vale');
      }
      if (this.quest.id === 'beacon') {
        this.beaconLit = true;
        events.push({ type: 'beacon', x: stage.x, y: stage.y - 140 });
      }
      this.advance(events);
      return null;
    }
    // Villagers talk; the quest's current person moves the story on.
    for (const npc of VILLAGERS) {
      if (!near(npc.x, npc.y, 92)) continue;
      if (stage && stage.kind === 'talk' && stage.npc === npc.id) {
        this.advance(events);
        return { name: npc.name, role: npc.role, lines: npc.lines };
      }
      return { name: npc.name, role: npc.role, lines: npc.lines };
    }
    return null;
  }

  // Proximity discoveries checked every frame: shards, lore stones, regions.
  updateDiscoveries(player, events) {
    for (const shard of SHARDS) {
      if (this.collectedShards.has(shard.id)) continue;
      if (Math.hypot(player.x - shard.x, player.y - shard.y) < 54) {
        this.collectedShards.add(shard.id);
        events.push({ type: 'shard', x: shard.x, y: shard.y - 26 });
        this.showToast(`Star shard gathered (${this.collectedShards.size} of ${SHARDS.length})`);
        const stage = this.stage;
        if (stage && stage.kind === 'collect' && this.collectedShards.size >= stage.count) {
          this.advance(events);
        }
      }
    }
    for (const stone of LORE_STONES) {
      if (this.discoveredStones.has(stone.title)) continue;
      if (Math.hypot(player.x - stone.x, player.y - stone.y) < 96) {
        this.discoveredStones.add(stone.title);
        events.push({ type: 'lore', stone });
        this.showBanner(stone.title, stone.text);
      }
    }
    let nearest = null;
    for (const region of REGIONS) {
      const distance = Math.hypot(player.x - region.x, player.y - region.y);
      if (distance < region.radius && (!nearest || distance < nearest.distance)) {
        nearest = { region, distance };
      }
    }
    if (nearest && !this.visitedRegions.has(nearest.region.id)) {
      this.visitedRegions.add(nearest.region.id);
      if (this.visitedRegions.size > 1) {
        this.showBanner(nearest.region.name, 'New region discovered');
        events.push({ type: 'region', region: nearest.region });
      }
    }
  }

  update(dt) {
    if (this.banner) {
      this.banner.age += dt;
      if (this.banner.age > 4.2) this.banner = null;
    }
    if (this.toast) {
      this.toast.age += dt;
      if (this.toast.age > 3.4) this.toast = null;
    }
  }
}
