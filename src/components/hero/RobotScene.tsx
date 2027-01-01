"use client";

import { useEffect, useRef } from "react";
import { createEnergy } from "./robot-energy";
import "./RobotScene.css";

/**
 * Robot 330 in the engine hall: the interactive backdrop of the AI Video hero.
 * It scratches its head and thinks on load, then every separate pointer movement plays the next act:
 * kung fu stance with blue electricity, power-up with yellow fire, burnt out and
 * smoking, and round again. Transparent layers moved with CSS transforms; the
 * energy is drawn by robot-energy.ts on two small canvases. No libraries.
 * Purely decorative, so it is hidden from assistive tech.
 * Under prefers-reduced-motion it stays a still picture.
 */
const DIR = "/courses/ai-video/robot";

interface Spring { x: number; v: number; t: number; k: number; d: number }

/* eslint-disable @next/next/no-img-element */
export default function RobotScene() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (root.current ? animate(root.current) : undefined), []);

  return (
    <div className="rh" ref={root} aria-hidden="true">
      <div className="rh-stage">
        <div className="rh-plate">
          <img src={`${DIR}/plate.webp`} alt="" fetchPriority="high" />
          <i className="rh-led" style={{ left: "6.3%", top: "56.1%" }} />
          <i className="rh-led" style={{ left: "10.5%", top: "42.5%", animationDelay: "-1.7s", animationDuration: "6.5s" }} />
          <i className="rh-led" style={{ left: "58.9%", top: "28.1%", animationDelay: "-3s", animationDuration: "5.2s" }} />
        </div>
        <div className="rh-dark" />
        <div className="rh-lamp" />
        <div className="rh-act">
          <canvas className="rh-back" />
          <div className="rh-robot">
            <img className="rh-pose idle" src={`${DIR}/floor.webp`} alt="" />
            <div className="rh-body"><img src={`${DIR}/body.webp`} alt="" /></div>
            <div className="rh-head">
              <img src={`${DIR}/head.webp`} alt="" />
              <div className="rh-iris a"><img src={`${DIR}/iris0.webp`} alt="" /></div>
              <div className="rh-iris b"><img src={`${DIR}/iris1.webp`} alt="" /></div>
            </div>
            <div className="rh-arm">
              {/* One picture cut by CSS into sleeve, hand and index finger, so the wrist and finger can scratch. */}
              <img src={`${DIR}/arm.webp`} alt="" />
              <div className="rh-hand">
                <img src={`${DIR}/arm.webp`} alt="" />
                <img className="rh-finger" src={`${DIR}/arm.webp`} alt="" />
              </div>
              <img className="rh-sleeve" src={`${DIR}/arm.webp`} alt="" />
            </div>
          </div>
          {["kungfu", "power", "tired"].map((name) => (
            <div key={name} className={`rh-pose ${name}`} style={{ opacity: 0 }}>
              <img src={`${DIR}/${name}.webp`} alt="" fetchPriority="low" />
              <i style={{ maskImage: `url(${DIR}/${name}.webp)`, WebkitMaskImage: `url(${DIR}/${name}.webp)` }} />
            </div>
          ))}
          <canvas className="rh-front" />
        </div>
        <div className="rh-dim" />
        <div className="rh-hit" />
      </div>
      <div className="rh-shade" />
    </div>
  );
}
/* eslint-enable @next/next/no-img-element */

function animate(root: HTMLElement): () => void {
  const events = new AbortController();
  const { signal } = events;
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const stage = $('.rh-stage'), plate = $('.rh-plate'), robot = $('.rh-robot'), body = $('.rh-body'),
    head = $('.rh-head'), arm = $('.rh-arm'), hand = $('.rh-hand'), finger = $('.rh-finger'), irises = [...root.querySelectorAll<HTMLElement>('.rh-iris')],
    act = $('.rh-act'), hit = $('.rh-hit'),
    poses = [robot, $('.rh-pose.kungfu'), $('.rh-pose.power'), $('.rh-pose.tired')];
  const dark = $('.rh-dark'), tint = poses.map(p => p.querySelector<HTMLElement>(':scope > i')!);
  const energy = createEnergy($<HTMLCanvasElement>('.rh-back'), $<HTMLCanvasElement>('.rh-front'));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

  // Springs: x = value, v = velocity, t = target
  const spring = (k: number, d: number): Spring => ({ x: 0, v: 0, t: 0, k, d });
  const S = { hx: spring(42, 9), hy: spring(42, 9), ex: spring(190, 22), ey: spring(190, 22), think: spring(38, 11), scratch: spring(90, 17), hop: spring(150, 11), squash: spring(210, 13), back: spring(70, 13) };
  const step = (s: Spring, dt: number) => { s.v += ((s.t - s.x) * s.k - s.v * s.d) * dt; s.x += s.v * dt; };

  let lastPointer = -1e9, nextLook = 0, nextBlink = 2.5, blinkAt = -9, thinkAt = 0, thinkUntil = 0, travel = 0, movedAt = 0, px = 0, py = 0, shockAt = -9, now = 0;

  // Acts: 0 thinking, 1 kung fu + electricity, 2 power-up + fire, 3 burnt out.
  const SWAP = [0, .26, .3, .85];   // seconds into the act when the new pose appears
  const LOCK = [2.2, 2.2, 2.4, 2.6];  // an act always gets this long before the next one
  let actNo = 0, shown = 0, actAt = 0, landed = true, queued = false, counted = false, power = 0, ready = false;
  Promise.all(poses.slice(1).map(p => p.querySelector('img')!.decode())).then(() => { ready = true; }, () => {});

  function nextAct() {
    actNo = actNo % 3 + 1; actAt = now; landed = false; queued = false;
    S.squash.v = actNo === 3 ? 0 : 3.2; // crouch before the move
  }
  function gesture() {
    if (!ready) { think(); return; }
    if (now - actAt > LOCK[actNo]) nextAct(); else queued = true;
  }


  function lookAt(x: number, y: number) {
    const r = stage.getBoundingClientRect();
    const dx = x - (r.left + r.width * .28), dy = y - (r.top + r.height * .32);
    const tx = clamp(dx / (r.width * .38), -1, 1), ty = clamp(dy / (r.height * .55), -1, 1);
    S.hx.t = S.ex.t = tx; S.hy.t = S.ey.t = ty;
  }
  // Scratch, stop to ponder, scratch again (seconds after it starts thinking).
  const THINK = 5.2;
  const think = () => { if (now >= thinkUntil) { thinkAt = now; thinkUntil = now + THINK; } };
  // One continuous movement is one gesture; it has to rest before the next one counts.
  const onMove = (e: PointerEvent) => {
    lookAt(e.clientX, e.clientY);
    if (e.timeStamp - movedAt > 300) { travel = 0; counted = false; }
    else travel += Math.hypot(e.clientX - px, e.clientY - py);
    movedAt = e.timeStamp;
    px = e.clientX; py = e.clientY; lastPointer = now;
    if (!counted && travel > (e.pointerType === 'mouse' ? 24 : 6)) { counted = true; gesture(); }
  };
  addEventListener('pointermove', onMove, { passive: true, signal });
  addEventListener('pointerdown', onMove, { passive: true, signal });
  // Keyboard users get the same attention: the robot looks at whatever is focused.
  addEventListener('focusin', e => {
    if (!(e.target instanceof Element)) return;
    const r = e.target.getBoundingClientRect(); lastPointer = now; lookAt(r.left + r.width / 2, r.top + r.height / 2);
  }, { signal });

  hit.addEventListener('click', () => { if (still.matches || counted) return; counted = true; gesture(); }, { signal });

  const size = () => energy.resize(stage.clientWidth);
  const resize = new ResizeObserver(size);
  resize.observe(stage); size();

  function draw(dt: number) {
    const thinking = now < thinkUntil && !actNo, th = now - thinkAt;
    const ponder = thinking && th > 2.1 && th < 3.1;
    if (thinking) {
      // Eyes up to one side while scratching, then up to the other side for the pause.
      S.hx.t = ponder ? -.25 : .35; S.hy.t = -.45;
      S.ex.t = ponder ? -.8 : .85; S.ey.t = -1;
      nextLook = now + .9;
    }
    // Nobody is pointing at anything (or it is a phone): look around on its own.
    if (!thinking && now - lastPointer > 3.5 && now > nextLook) {
      const r = Math.random();
      S.hx.t = S.ex.t = r < .45 ? .55 + Math.random() * .4 : (Math.random() - .5) * 1.4;
      S.hy.t = S.ey.t = (Math.random() - .35) * .9;
      nextLook = now + 1.8 + Math.random() * 2.6;
    }
    if (now > nextBlink) { blinkAt = now; nextBlink = now + 2.6 + Math.random() * 4; if (Math.random() < .2) nextBlink = now + .32; }

    S.think.t = thinking ? 1 : 0;
    S.scratch.t = thinking && !ponder && th > .45 && th < THINK - .5 ? 1 : 0;
    for (const s of Object.values(S)) step(s, dt);

    if (queued && now - actAt > LOCK[actNo]) nextAct();
    const t = now - actAt;
    if (actNo && shown !== actNo && t > SWAP[actNo]) {
      shown = actNo;
      energy.burst(actNo);
      if (actNo === 1) { S.hop.v = 11; S.back.t = 1; }
      if (actNo === 2) { S.back.t = .15; S.squash.v = -4; shockAt = now; }
      if (actNo === 3) { S.back.t = 0; S.squash.v = 5.5; }
    }
    if (actNo === 1 && !landed && t > SWAP[1] + .3) { landed = true; S.squash.v = 3.4; energy.land(); }

    // Charge builds up, answers to the pointer, and calms down when it rests.
    const rest = clamp((now - lastPointer - 2.5) / 3, 0, 1);
    const goal = actNo === 1 && landed ? 1 - rest * .55 : actNo === 2 && shown === 2 ? 1 - rest * .5 : actNo === 3 && shown === 2 ? (Math.sin(t * 38) > -.1 ? .75 - t * .6 : .1) : 0;
    power += (goal - power) * Math.min(1, dt * (actNo === 3 ? 22 : actNo === 1 ? 1.7 : 3.2));

    const mull = S.think.x, scr = S.scratch.x, rub = Math.sin(now * 21) * scr, hx = S.hx.x, hy = S.hy.x, breath = Math.sin(now * 1.5), hop = shown ? 0 : S.hop.x;
    const shake = power * (shown === 2 ? 1 : .45), sx = Math.sin(now * 71) * shake, sy = Math.sin(now * 83 + 1) * shake;
    plate.style.transform = `translate3d(${-hx * .45 + sx * .07}%,${-hy * .3 + sy * .1}%,0)`;
    // Whole-robot motion around its boots: hop, step back, crouch, tremble, sway.
    const lean = shown === 3 ? Math.sin(now * .9) * 1.1 : shown ? hx * .7 : 0;
    const pant = shown === 3 ? Math.sin(now * 5.2) * .011 * Math.exp(-(t - SWAP[3]) * .16) : shown ? breath * .004 : 0;
    const sq = S.squash.x, far = 1 - S.back.x * .07, air = shown === 1 ? Math.max(0, S.hop.x) * 9 : 0;
    const quiet = !shown && Math.abs(sq) < .001;
    act.style.transform = quiet ? 'none' : `translate3d(${sx * .16}%,${sy * .1 - air - S.back.x * 1.3}%,0) rotate(${lean}deg) scale(${far * (1 + sq * .45 - pant * .5)},${far * (1 - sq * .7 + pant)})`;
    poses.forEach((p, i) => {
      // The new pose is there at once and the old one fades from behind it, under a flash.
      const o = Number(p.style.opacity || 1), v = i === shown ? 1 : Math.max(0, o - dt * 20);
      if (v !== o) { p.style.opacity = String(v); p.style.visibility = v ? 'visible' : 'hidden'; }
    });
    if (tint[shown]) tint[shown].style.opacity = String(power * (.75 + .25 * Math.sin(now * 23)));
    dark.style.opacity = String(power * (shown === 2 ? .66 : .5));
    dark.style.visibility = power > .01 ? 'visible' : 'hidden';

    if (!shown) {
      robot.style.transform = `rotate(${hx * .5}deg)`;
      body.style.transform = `scale(${1 - breath * .0015},${1 + breath * .0035 + hop * .02})`;
      const lift = breath * -.45 - hop * 3.2;
      head.style.transform = `perspective(1400px) translate3d(${hx * 1.9}%,${hy * 1.1 + lift}%,0) rotateY(${hx * 9}deg) rotateX(${-hy * 7}deg) rotate(${hx * 4 - mull * 3.5 + rub * .45}deg)`;
      arm.style.transform = `translate3d(0,${breath * -.35 - hop * 2}%,0) rotate(${hx * 2.2 * (1 - mull) + mull * 2.5 + rub * 1.4}deg)`;
      // The hand slides a little out of its sleeve to reach up, then wrist and finger do the scratching.
      hand.style.transform = `translate3d(0,${mull * -4.5 + rub * 1.5}%,0) rotate(${mull * 1.5 + rub * 6}deg)`;
      finger.style.transform = `rotate(${Math.sin(now * 21 - .9) * scr * 11}deg)`;
    }

    const b = now - blinkAt, lid = b >= 0 && b < .2 ? Math.abs(b - .1) / .1 : 1;
    const sh = now - shockAt, shock = sh < 1.1 ? 1 - sh / 1.1 : 0;
    irises.forEach((i, n) => {
      const squint = n ? 1 : 1 - clamp(mull, 0, 1) * .38; // one eye narrows in thought
      i.style.transform = `translate3d(${S.ex.x * 13}%,${S.ey.x * 11}%,0) scale(${1 + shock * .22},${Math.max(.04, lid * squint) * (1 + shock * .22)})`;
      i.style.setProperty('--glow', String((.42 + .08 * Math.sin(now * 2.1) + shock * .55) * lid));
    });
    // Lamp: a rare flutter by itself, a real flicker when the robot is poked.
    const idle = Math.sin(now * .37) > .985 && Math.sin(now * 47) > 0 ? .5 : 1;
    const f = shock > .3 && Math.sin(sh * 60) > 0 ? .15 : idle;
    stage.style.setProperty('--lamp', String((.55 + .07 * Math.sin(now * 1.1)) * f));
    stage.style.setProperty('--dim', String((1 - f) * .3));
    // Pointer in scene units (1280 × 720), so electricity can reach for it.
    const box = act.getBoundingClientRect(), k = 1280 / box.width;
    energy.draw(dt, now, { act: shown, t: now - actAt - SWAP[actNo], power, x: (px - box.left) * k, y: (py - box.top) * k, moving: now - lastPointer < .25, drift: hx });
  }

  let raf = 0, prev = 0, visible = true;
  function loop(t: number) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (t - prev) / 1000 || 0); prev = t; now += dt; draw(dt);
  }
  const run = () => {
    const on = visible && !document.hidden && !still.matches;
    if (on && !raf) { prev = performance.now(); raf = requestAnimationFrame(loop); }
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  const seen = new IntersectionObserver(e => { visible = e[0].isIntersecting; run(); });
  seen.observe(root);
  document.addEventListener('visibilitychange', run, { signal });
  still.addEventListener('change', run, { signal });
  think(); // on load
  run();

  return () => { events.abort(); resize.disconnect(); seen.disconnect(); cancelAnimationFrame(raf); };
}
