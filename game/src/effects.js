// Effects: the vale's living air — drifting cloud shadows, birds crossing the
// dusk, fireflies over the meadows, dust underfoot and celebration fireworks.

import { WORLD } from './world-data.js';
import { seededRandom } from './terrain.js';

export class Effects {
  constructor() {
    const rand = seededRandom(424242);
    this.clouds = Array.from({ length: 16 }, () => ({
      x: rand() * WORLD.width, y: rand() * WORLD.height,
      radius: 190 + rand() * 320, speed: 7 + rand() * 10,
    }));
    this.birds = Array.from({ length: 5 }, (_, i) => ({
      x: rand() * WORLD.width, y: 160 + rand() * 700,
      speed: 46 + rand() * 30, phase: i * 1.7, count: 3 + ((rand() * 4) | 0),
    }));
    this.fireflies = Array.from({ length: 90 }, () => ({
      x: rand() * WORLD.width, y: rand() * WORLD.height, phase: rand() * Math.PI * 2,
    }));
    this.particles = [];
    this.fireworks = [];
    this.leaves = Array.from({ length: 70 }, () => ({
      x: rand() * WORLD.width, y: rand() * WORLD.height,
      phase: rand() * Math.PI * 2, size: 3 + rand() * 4,
      color: ['#e8a15c', '#eda54f', '#c96f35', '#f2c14e'][(rand() * 4) | 0],
    }));
  }

  burst(x, y, color, count = 22, speed = 130) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = speed * (0.3 + Math.random() * 0.9);
      this.particles.push({
        x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity - 60,
        life: 0, maxLife: 0.7 + Math.random() * 0.8, color, size: 2.4 + Math.random() * 3.4,
      });
    }
  }

  dust(x, y, facing) {
    this.particles.push({
      x: x - facing * 18, y: y + 2,
      vx: -facing * (24 + Math.random() * 30), vy: -14 - Math.random() * 22,
      life: 0, maxLife: 0.55 + Math.random() * 0.4,
      color: 'rgba(232,201,146,0.8)', size: 3 + Math.random() * 5,
    });
  }

  celebrate(x, y) {
    const colors = ['#f2c14e', '#e8836b', '#7fd4c1', '#c9a7e8', '#f2b8c6'];
    for (let i = 0; i < 7; i++) {
      this.fireworks.push({
        x: x + (Math.random() - 0.5) * 560, y: y - 260 - Math.random() * 220,
        delay: i * 0.45, color: colors[i % colors.length], fired: false,
      });
    }
  }

  update(dt) {
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x - cloud.radius > WORLD.width) cloud.x = -cloud.radius;
    }
    for (const flock of this.birds) {
      flock.x += flock.speed * dt;
      flock.y += Math.sin(flock.phase) * 4 * dt;
      if (flock.x > WORLD.width + 200) {
        flock.x = -200;
        flock.y = 140 + Math.random() * 760;
      }
    }
    for (const particle of this.particles) {
      particle.life += dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 190 * dt;
      particle.vx *= 0.985;
    }
    this.particles = this.particles.filter((p) => p.life < p.maxLife);
    for (const shell of this.fireworks) {
      shell.delay -= dt;
      if (shell.delay <= 0 && !shell.fired) {
        shell.fired = true;
        this.burst(shell.x, shell.y, shell.color, 46, 240);
      }
    }
    this.fireworks = this.fireworks.filter((s) => !s.fired || s.delay > -2);
  }

  drawCloudShadows(ctx, view) {
    for (const cloud of this.clouds) {
      if (cloud.x + cloud.radius < view.x || cloud.x - cloud.radius > view.x + view.w) continue;
      if (cloud.y + cloud.radius < view.y || cloud.y - cloud.radius > view.y + view.h) continue;
      const shade = ctx.createRadialGradient(cloud.x, cloud.y, 10, cloud.x, cloud.y, cloud.radius);
      shade.addColorStop(0, 'rgba(52,40,86,0.16)');
      shade.addColorStop(1, 'rgba(52,40,86,0)');
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, cloud.radius, cloud.radius * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawBirds(ctx, time) {
    ctx.strokeStyle = 'rgba(44,34,64,0.75)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (const flock of this.birds) {
      for (let i = 0; i < flock.count; i++) {
        const x = flock.x - i * 34;
        const y = flock.y + (i % 2 ? 16 : -8) + Math.sin(time * 2 + flock.phase + i) * 4;
        const flap = Math.sin(time * 9 + flock.phase + i * 0.9) * 7;
        ctx.beginPath();
        ctx.moveTo(x - 13, y + flap);
        ctx.quadraticCurveTo(x - 4, y - 5, x, y);
        ctx.quadraticCurveTo(x + 4, y - 5, x + 13, y + flap);
        ctx.stroke();
      }
    }
  }

  drawFireflies(ctx, view, time, duskAmount) {
    if (duskAmount < 0.25) return;
    for (const fly of this.fireflies) {
      if (fly.x < view.x - 40 || fly.x > view.x + view.w + 40) continue;
      if (fly.y < view.y - 40 || fly.y > view.y + view.h + 40) continue;
      const glow = Math.max(0, Math.sin(time * 1.9 + fly.phase)) * duskAmount;
      if (glow < 0.08) continue;
      const x = fly.x + Math.sin(time * 0.7 + fly.phase) * 26;
      const y = fly.y + Math.cos(time * 0.55 + fly.phase * 1.3) * 18 - 14;
      ctx.fillStyle = `rgba(255,226,140,${glow * 0.9})`;
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255,205,110,${glow * 0.22})`;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Autumn leaves and pollen motes drifting on the evening breeze.
  drawLeaves(ctx, view, time) {
    for (const leaf of this.leaves) {
      const x = leaf.x + Math.sin(time * 0.32 + leaf.phase) * 90 + time * 14 % 180;
      const y = leaf.y + Math.cos(time * 0.45 + leaf.phase * 1.4) * 42;
      if (x < view.x - 30 || x > view.x + view.w + 30) continue;
      if (y < view.y - 30 || y > view.y + view.h + 30) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 1.6 + leaf.phase);
      ctx.globalAlpha = 0.55 + Math.sin(time * 2 + leaf.phase) * 0.25;
      ctx.fillStyle = leaf.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  drawParticles(ctx) {
    for (const particle of this.particles) {
      const fade = 1 - particle.life / particle.maxLife;
      ctx.globalAlpha = fade;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * (0.6 + fade * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
