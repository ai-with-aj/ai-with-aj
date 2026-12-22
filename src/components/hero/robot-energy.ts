/**
 * Energy effects for RobotScene: electricity, fire aura, smoke and dust.
 * Everything is drawn in scene units (the stage is 1280 × 720, the canvases cover
 * its left 800). The aura behind the robot is drawn small on purpose: scaling it up
 * is a free blur.
 */
const VIEW_W = 800, VIEW_H = 720, FLOOR = 638;

type Point = readonly [number, number];
type Kind = "spark" | "ember" | "rock" | "smoke" | "puff";
interface Particle { kind: Kind; x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; spin: number }
interface Bolt { path: Point[]; age: number; life: number; width: number }

export interface EnergyState {
  /** Pose on screen: 0 hello, 1 electricity, 2 fire, 3 burnt out. */
  act: number;
  /** Seconds since that pose appeared. */
  t: number;
  /** Charge, 0–1. */
  power: number;
  x: number; y: number; moving: boolean;
  drift: number;
}

const HANDS: Record<number, Point[]> = { 1: [[238, 372], [516, 334]], 2: [[237, 436], [534, 424]] };
const EYES: Record<number, Point[]> = { 1: [[326, 280], [449, 272]], 2: [[328, 245], [436, 222]], 3: [[375, 279], [484, 335]] };
const OUTLINE: Point[] = [[238, 372], [516, 334], [268, 168], [492, 170], [262, 318], [498, 316], [280, 66], [492, 116], [330, 480], [425, 480], [250, 612], [505, 612]];
const TAU = Math.PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

/** Soft round sprite; far cheaper than building a gradient for every particle. */
function sprite(stops: [number, string][]): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, color] of stops) r.addColorStop(at, color);
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return c;
}

function smokeSprite(): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const blob = sprite([[0, "rgba(176,188,192,.5)"], [.5, "rgba(140,153,158,.22)"], [1, "rgba(120,134,140,0)"]]);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU, d = i % 2 ? 26 : 14, s = i % 3 ? 58 : 74;
    g.drawImage(blob, 64 + Math.cos(a) * d - s / 2, 64 + Math.sin(a) * d - s / 2, s, s);
  }
  return c;
}

function boltPath(from: Point, to: Point, rough = .2): Point[] {
  let path: Point[] = [from, to], reach = Math.hypot(to[0] - from[0], to[1] - from[1]) * rough;
  for (let pass = 0; pass < 5; pass++) {
    const next: Point[] = [path[0]];
    for (let i = 1; i < path.length; i++) {
      const [ax, ay] = path[i - 1], [bx, by] = path[i], len = Math.hypot(bx - ax, by - ay) || 1, off = rnd(-reach, reach);
      next.push([(ax + bx) / 2 - (by - ay) / len * off, (ay + by) / 2 + (bx - ax) / len * off], path[i]);
    }
    path = next; reach *= .52;
  }
  return path;
}

export function createEnergy(backCanvas: HTMLCanvasElement, frontCanvas: HTMLCanvasElement) {
  const back = backCanvas.getContext("2d")!, front = frontCanvas.getContext("2d")!;
  const blue = sprite([[0, "rgba(235,250,255,1)"], [.16, "rgba(150,220,255,.85)"], [.42, "rgba(50,140,255,.3)"], [1, "rgba(20,80,220,0)"]]);
  const gold = sprite([[0, "rgba(255,255,235,1)"], [.16, "rgba(255,232,120,.85)"], [.42, "rgba(255,170,30,.3)"], [1, "rgba(255,110,0,0)"]]);
  const smoke = smokeSprite();
  const hollow = sprite([[0, "rgba(0,0,0,1)"], [.55, "rgba(0,0,0,.8)"], [1, "rgba(0,0,0,0)"]]);
  const fade = back.createLinearGradient(0, 330, 0, FLOOR + 14);
  fade.addColorStop(0, "#000"); fade.addColorStop(.7, "rgba(0,0,0,.75)"); fade.addColorStop(1, "rgba(0,0,0,0)");
  const flame = document.createElement("canvas"), fire = flame.getContext("2d")!;
  // Rising licks of light inside the aura: [x offset, speed, phase, size]
  const licks = Array.from({ length: 22 }, (_, i) => [((i * .618) % 1 * 2 - 1) * 200, rnd(.7, 1.3), i * .37, rnd(.7, 1.3)]);
  const motes = Array.from({ length: 30 }, (_, i) => ({ x: rnd(76, 716), y: rnd(0, VIEW_H), z: rnd(.4, 1), p: i * 1.7 }));
  let particles: Particle[] = [], bolts: Bolt[] = [], lit = false, ring = -1, flash = 0, ringColor = "", nextBolt = 0, nextReach = 0, nextFlicker = 0, flickerAt = -9;

  const add = (kind: Kind, x: number, y: number, vx: number, vy: number, life: number, size: number) => {
    if (particles.length < 170) particles.push({ kind, x, y, vx, vy, age: 0, life, size, spin: rnd(-1, 1) });
  };
  /** Runs `make` about `perSecond` times a second whatever the frame rate. */
  const rate = (perSecond: number, dt: number, make: () => void) => { if (Math.random() < perSecond * dt) make(); };
  const glow = (ctx: CanvasRenderingContext2D, img: HTMLCanvasElement, x: number, y: number, w: number, h = w) => ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
  const strike = (from: Point, to: Point, width: number, rough?: number) => bolts.push({ path: boltPath(from, to, rough), age: 0, life: rnd(.09, .2), width });

  /** Flame-shaped outline around the robot: tongues that climb from the floor to a tip. */
  function aura(now: number, w: number, h: number, wild: number, color: string, alpha: number, seed: number) {
    const cx = 386, n = 120;
    fire.beginPath();
    for (let i = 0; i <= n; i++) {
      const u = i / n, up = 1 - Math.abs(u * 2 - 1), side = u < .5 ? -1 : 1;
      const climb = up * 5.5 - now * 2.3 + seed + (side > 0 ? .45 : 0), f = climb - Math.floor(climb);
      const tongue = Math.pow(f, 2.2) * wild * (.35 + up) * (1 + .4 * Math.sin(now * 9 + up * 11 + seed + side));
      const a = up * Math.PI / 2, bulge = Math.pow(Math.cos(a), .62);
      const x = cx + side * (bulge * w * (.82 + .3 * Math.sin(a * 2)) + tongue * .75 * Math.cos(a * .8));
      const y = FLOOR + 10 - Math.pow(Math.sin(a), .92) * h - tongue * (.5 + up);
      if (i) fire.lineTo(x, y); else fire.moveTo(x, y);
    }
    fire.closePath();
    fire.globalAlpha = alpha; fire.fillStyle = color; fire.fill();
  }

  function drawBack(s: EnergyState, now: number) {
    const scale = backCanvas.width / VIEW_W, p = s.power;
    if (p < .02 && !lit) return;
    back.setTransform(scale, 0, 0, scale, 0, 0);
    back.clearRect(0, 0, VIEW_W, VIEW_H);
    lit = p >= .02;
    if (!lit) return;
    back.globalCompositeOperation = "lighter";
    const beat = 1 + .06 * Math.sin(now * 17) + .04 * Math.sin(now * 29);
    const electric = s.act === 1, tone = electric ? blue : gold;
    back.globalAlpha = (electric ? .5 : .62) * p; glow(back, tone, 386, 355, 940 * beat, 880 * beat);
    back.globalAlpha = .8 * p; glow(back, tone, 386, FLOOR + 8, 820, 140);

    fire.setTransform(scale, 0, 0, scale, 0, 0);
    fire.globalCompositeOperation = "source-over"; fire.globalAlpha = 1;
    fire.clearRect(0, 0, VIEW_W, VIEW_H);
    fire.globalCompositeOperation = "lighter";
    if (electric) {
      aura(now, 172 + 16 * p, 520 * (.8 + .2 * p), 40, "rgb(30,100,255)", .42, 0);
      aura(now * 1.3, 150, 490, 30, "rgb(90,190,255)", .34, 2.4);
    } else {
      const h = 545 * (.55 + .45 * p);
      aura(now, 200 * beat, h + 26, 96, "rgb(255,104,0)", .46, 0);
      aura(now * 1.2, 180 * beat, h, 78, "rgb(255,164,10)", .5, 1.7);
      aura(now * 1.45, 156, h - 30, 58, "rgb(255,206,80)", .4, 3.1);
      for (const [dx, speed, phase, big] of licks) {
        const k = (now * speed + phase) % 1, x = 386 + dx * (1 - k * .55) + Math.sin(now * 5 + phase * 9) * 10;
        fire.globalAlpha = Math.sin(k * Math.PI) * .5; glow(fire, gold, x, FLOOR - k * h, 74 * big * (1 - k * .5), 260 * big);
      }
    }
    // Hollow it out behind the robot and melt it into the floor, so only the rim burns.
    fire.globalAlpha = 1;
    fire.globalCompositeOperation = "destination-out";
    fire.globalAlpha = electric ? .8 : .62; glow(fire, hollow, 386, 400, 430, 640);
    fire.globalCompositeOperation = "destination-in"; fire.globalAlpha = 1; fire.fillStyle = fade; fire.fillRect(0, 0, VIEW_W, VIEW_H);
    // Soft copies around a small circle: a blur that also works where canvas filters do not.
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU, r = i % 2 ? 5 : 11;
      back.globalAlpha = p * .125; back.drawImage(flame, Math.cos(a) * r, Math.sin(a) * r, VIEW_W, VIEW_H);
    }
    back.globalAlpha = p * .22; back.drawImage(flame, 0, 0, VIEW_W, VIEW_H);
  }

  function emit(s: EnergyState, dt: number, now: number) {
    const p = s.power;
    if (s.act === 1 && p > .08) {
      const hands = HANDS[1];
      if (now > nextBolt) {
        nextBolt = now + rnd(.03, .12) / (.3 + p);
        for (let i = 0; i < 2; i++) {
          const kind = Math.random();
          if (kind < .25 && p > .45) strike(hands[0], hands[1], 3.4, .16);
          else if (kind < .7) strike(pick(OUTLINE), pick(OUTLINE), 2.3, .24);
          else strike(pick(OUTLINE), [rnd(150, 640), FLOOR + rnd(0, 26)], 2.6, .2);
        }
      }
      // Electricity reaches for a pointer that comes close.
      if (s.moving && now > nextReach && s.x > 20 && s.x < VIEW_W - 20 && s.y > 20 && s.y < VIEW_H) {
        const hand = Math.abs(s.x - hands[0][0]) < Math.abs(s.x - hands[1][0]) ? hands[0] : hands[1];
        if (Math.hypot(s.x - hand[0], s.y - hand[1]) < 300) { nextReach = now + rnd(.07, .16); strike(hand, [s.x, s.y], 2.8); }
      }
      rate(26 * p, dt, () => { const [x, y] = pick(hands); add("spark", x, y, rnd(-190, 190), rnd(-220, 90), rnd(.25, .6), rnd(1, 2)); });
    }
    if (s.act === 2 && p > .08) {
      rate(46 * p, dt, () => add("ember", rnd(190, 585), rnd(430, FLOOR), rnd(-16, 16), rnd(-330, -150), rnd(.7, 1.5), rnd(1.5, 4)));
      rate(7 * p, dt, () => add("rock", rnd(170, 600), FLOOR + rnd(0, 24), rnd(-8, 8), rnd(-90, -45), rnd(1.3, 2.2), rnd(3, 8)));
      rate(4 * p, dt, () => strike(pick(HANDS[2]), [rnd(190, 590), rnd(200, 600)], 1.6, .28));
    }
    if (s.act === 3 && s.t > 0) {
      const heavy = .3 + .7 * Math.exp(-s.t * .22);
      rate(13 * heavy, dt, () => add("smoke", rnd(345, 425), rnd(112, 150), rnd(-10, 22), rnd(-72, -42), rnd(2.4, 3.8), rnd(34, 58)));
      rate(7 * heavy, dt, () => add("smoke", rnd(330, 390), rnd(332, 350), rnd(-34, -8), rnd(-50, -26), rnd(1.6, 2.6), rnd(20, 36)));
      if (now > nextFlicker) {
        // A last hopeful flicker in the eyes, and another little spark from the neck.
        nextFlicker = now + rnd(2.6, 5); flickerAt = now;
        for (let i = 0; i < 9; i++) add("spark", 372, 342, rnd(-130, 130), rnd(-170, 10), rnd(.3, .7), rnd(1, 2));
      }
    }
  }

  function drawParticles(dt: number) {
    particles = particles.filter(p => (p.age += dt) < p.life);
    for (const p of particles) {
      const k = p.age / p.life;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === "smoke" || p.kind === "puff") {
        p.vx *= 1 - dt * .5; p.vy *= 1 - dt * (p.kind === "puff" ? 2 : .25);
        const size = p.size * (1 + k * (p.kind === "puff" ? 2.2 : 3));
        front.globalCompositeOperation = "source-over";
        front.globalAlpha = Math.min(1, k * 7) * (1 - k) * (p.kind === "puff" ? .5 : .72);
        front.save(); front.translate(p.x, p.y); front.rotate(p.spin * (1 + k * 1.5)); glow(front, smoke, 0, 0, size * 2); front.restore();
      } else if (p.kind === "rock") {
        front.globalCompositeOperation = "source-over";
        front.globalAlpha = Math.min(1, k * 8, (1 - k) * 5); front.fillStyle = "#2b2a24";
        front.save(); front.translate(p.x, p.y); front.rotate(p.spin * p.age * 3); front.beginPath();
        for (let i = 0; i < 6; i++) front.lineTo(Math.cos(i / 6 * TAU) * p.size * (i % 2 ? 1 : .72), Math.sin(i / 6 * TAU) * p.size * .8);
        front.closePath(); front.fill(); front.strokeStyle = "rgba(255,196,70,.75)"; front.lineWidth = 1; front.stroke(); front.restore();
      } else {
        front.globalCompositeOperation = "lighter"; front.globalAlpha = 1 - k;
        if (p.kind === "ember") glow(front, gold, p.x + Math.sin(p.age * 9 + p.spin * 6) * 4, p.y, p.size * 4, p.size * 9);
        else {
          p.vy += 420 * dt;
          front.strokeStyle = "#d9f1ff"; front.lineWidth = p.size; front.beginPath();
          front.moveTo(p.x, p.y); front.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); front.stroke();
        }
      }
    }
  }

  function drawBolts(dt: number, act: number) {
    front.globalCompositeOperation = "lighter"; front.lineJoin = "round"; front.lineCap = "round";
    const [halo, mid] = act === 2 ? ["255,170,40", "255,226,130"] : ["40,120,255", "130,210,255"];
    bolts = bolts.filter(b => (b.age += dt) < b.life);
    for (const b of bolts) {
      const fade = 1 - b.age / b.life;
      front.beginPath();
      b.path.forEach(([x, y], i) => (i ? front.lineTo(x, y) : front.moveTo(x, y)));
      front.globalAlpha = fade;
      front.strokeStyle = `rgba(${halo},.2)`; front.lineWidth = b.width * 7; front.stroke();
      front.strokeStyle = `rgba(${mid},.55)`; front.lineWidth = b.width * 2.4; front.stroke();
      front.strokeStyle = "#fff"; front.lineWidth = b.width * .8; front.stroke();
    }
  }

  return {
    resize(stageWidth: number) {
      const w = Math.round(Math.min(stageWidth * .625 * Math.min(devicePixelRatio || 1, 1.5), 1200));
      frontCanvas.width = w; frontCanvas.height = Math.round(w * VIEW_H / VIEW_W);
      backCanvas.width = flame.width = 400; backCanvas.height = flame.height = 360;
    },
    /** The robot changed pose. */
    burst(act: number) {
      bolts = []; flash = act === 3 ? 0 : 1;
      if (act === 2) {
        ring = 0; ringColor = "255,205,80";
        for (let i = 0; i < 26; i++) { const a = rnd(0, TAU); add("ember", 386 + Math.cos(a) * 60, 430 + Math.sin(a) * 60, Math.cos(a) * rnd(180, 460), Math.sin(a) * rnd(120, 340), rnd(.4, .8), rnd(2, 5)); }
      }
      if (act === 3) {
        nextFlicker = 0;
        for (let i = 0; i < 16; i++) add("smoke", rnd(300, 480), rnd(180, 420), rnd(-60, 60), rnd(-70, -10), rnd(1.2, 2.2), rnd(34, 60));
      }
    },
    /** Boots hit the floor after the hop back. */
    land() {
      ring = 0; ringColor = "120,200,255";
      for (let i = 0; i < 18; i++) add("puff", 378 + (i % 2 ? 1 : -1) * rnd(70, 150), FLOOR + rnd(-4, 10), (i % 2 ? 1 : -1) * rnd(30, 170), rnd(-46, -6), rnd(.6, 1.1), rnd(16, 30));
    },
    draw(dt: number, now: number, s: EnergyState) {
      drawBack(s, now);
      emit(s, dt, now);

      const scale = frontCanvas.width / VIEW_W;
      front.setTransform(scale, 0, 0, scale, 0, 0);
      front.globalAlpha = 1; front.globalCompositeOperation = "source-over";
      front.clearRect(0, 0, VIEW_W, VIEW_H);

      // Dust drifting through the lamp light
      front.fillStyle = "#bff2ea";
      for (const m of motes) {
        m.y -= dt * (9 + s.power * 130) * m.z; m.x += Math.sin(now * .3 + m.p) * dt * 5;
        if (m.y < -14) { m.y = 734; m.x = rnd(76, 716); }
        const bright = Math.max(0, 1 - Math.hypot((m.x / 1280 - .27) * 2.4, (m.y / 720 - .1) * 1.05));
        front.globalAlpha = (.08 + .55 * bright) * (.65 + .35 * Math.sin(now * .8 + m.p));
        front.beginPath(); front.arc(m.x - s.drift * 7 * m.z, m.y, m.z * 1.15, 0, TAU); front.fill();
      }

      if (ring >= 0) {
        ring += dt * 1.9;
        const r = 60 + ring * 560, fade = 1 - ring;
        if (fade > 0) {
          front.globalCompositeOperation = "lighter"; front.globalAlpha = fade * .7;
          for (const [w, a] of [[26, .18], [7, .5], [2, .9]]) {
            front.strokeStyle = `rgba(${ringColor},${a})`; front.lineWidth = w * (fade * .7 + .3);
            front.beginPath(); front.ellipse(382, FLOOR, r, r * .17, 0, 0, TAU); front.stroke();
          }
        } else ring = -1;
      }

      if (flash > 0) {
        front.globalCompositeOperation = "lighter"; front.globalAlpha = flash * .8;
        glow(front, s.act === 2 ? gold : blue, 382, 360, 620, 760);
        flash -= dt * 4.5;
      }

      drawParticles(dt);

      front.globalCompositeOperation = "lighter";
      const p = s.power, glare = s.act === 2 ? gold : blue;
      if (s.act < 3 && p > .02) {
        for (const [x, y] of HANDS[s.act] ?? []) {
          front.globalAlpha = Math.min(1, p * 1.1);
          glow(front, glare, x, y, (s.act === 1 ? 175 : 135) * p * (1 + .1 * Math.sin(now * 31 + x)));
        }
        front.globalAlpha = p * .8;
        for (const [x, y] of EYES[s.act] ?? []) { glow(front, glare, x, y, 90 + 14 * Math.sin(now * 19 + x)); glow(front, glare, x, y, 210, 14); }
      }
      if (s.act === 3) {
        const f = now - flickerAt;
        if (f < .7) { front.globalAlpha = (Math.sin(f * 40) > 0 ? .5 : .08) * (1 - f / .7); for (const [x, y] of EYES[3]) glow(front, gold, x, y, 62); }
      }
      drawBolts(dt, s.act);
      front.globalAlpha = 1;
    },
  };
}
