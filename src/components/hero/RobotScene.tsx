"use client";

import { useEffect, useRef } from "react";
import "./RobotScene.css";

/**
 * Robot 330 in the engine hall: the interactive backdrop of the AI Video hero.
 * Seven transparent layers moved with CSS transforms plus a small 2D canvas for
 * dust. No libraries. Purely decorative, so it is hidden from assistive tech.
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
        <div className="rh-lamp" />
        <div className="rh-robot">
          <div className="rh-body"><img src={`${DIR}/body.webp`} alt="" /></div>
          <div className="rh-head">
            <img src={`${DIR}/head.webp`} alt="" />
            <div className="rh-iris a"><img src={`${DIR}/iris0.webp`} alt="" /></div>
            <div className="rh-iris b"><img src={`${DIR}/iris1.webp`} alt="" /></div>
          </div>
          <div className="rh-arm">
            <img className="rh-palm" src={`${DIR}/palm.webp`} alt="" style={{ opacity: 0 }} />
            <img className="rh-fist" src={`${DIR}/arm.webp`} alt="" />
          </div>
        </div>
        <canvas />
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
    head = $('.rh-head'), arm = $('.rh-arm'), fist = $('.rh-fist'), palm = $('.rh-palm'), irises = [...root.querySelectorAll<HTMLElement>('.rh-iris')],
    canvas = $<HTMLCanvasElement>('canvas'), ctx = canvas.getContext('2d')!, hit = $('.rh-hit');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

  // Springs: x = value, v = velocity, t = target
  const spring = (k: number, d: number): Spring => ({ x: 0, v: 0, t: 0, k, d });
  const S = { hx: spring(42, 9), hy: spring(42, 9), ex: spring(190, 22), ey: spring(190, 22), out: spring(60, 13), hop: spring(150, 11) };
  const step = (s: Spring, dt: number) => { s.v += ((s.t - s.x) * s.k - s.v * s.d) * dt; s.x += s.v * dt; };

  let lastPointer = -1e9, nextLook = 0, nextBlink = 2.5, blinkAt = -9, waveUntil = 0, phase = 0, travel = 0, px = 0, py = 0, shockAt = -9, now = 0;

  function lookAt(x: number, y: number) {
    const r = stage.getBoundingClientRect();
    const dx = x - (r.left + r.width * .28), dy = y - (r.top + r.height * .32);
    const tx = clamp(dx / (r.width * .38), -1, 1), ty = clamp(dy / (r.height * .55), -1, 1);
    S.hx.t = S.ex.t = tx; S.hy.t = S.ey.t = ty;
  }
  // Any real pointer movement makes the robot wave; it stops shortly after the pointer rests.
  const wave = (s: number) => { waveUntil = Math.max(waveUntil, now + s); };
  const onMove = (e: PointerEvent) => {
    lookAt(e.clientX, e.clientY);
    travel = (now - lastPointer > .4 ? 0 : travel) + Math.hypot(e.clientX - px, e.clientY - py);
    px = e.clientX; py = e.clientY; lastPointer = now;
    if (travel > 24) wave(1.1);
  };
  addEventListener('pointermove', onMove, { passive: true, signal });
  addEventListener('pointerdown', onMove, { passive: true, signal });
  // Keyboard users get the same attention: the robot looks at whatever is focused.
  addEventListener('focusin', e => {
    if (!(e.target instanceof Element)) return;
    const r = e.target.getBoundingClientRect(); lastPointer = now; lookAt(r.left + r.width / 2, r.top + r.height / 2);
  }, { signal });

  hit.addEventListener('click', () => { if (still.matches) return; wave(2.2); shockAt = now; S.hop.v = 9; blinkAt = now + .32; }, { signal });

  // Dust drifting through the lamp light
  const motes = Array.from({ length: 30 }, (_, i) => ({ x: .06 + Math.random() * .5, y: Math.random(), z: .4 + Math.random() * .6, p: i * 1.7 }));
  let W = 0, H = 0;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = canvas.width = Math.round(stage.clientWidth * d); H = canvas.height = Math.round(stage.clientHeight * d);
  };
  const resize = new ResizeObserver(size);
  resize.observe(stage); size();
  function dust(dt: number) {
    ctx.clearRect(0, 0, W, H);
    for (const m of motes) {
      m.y -= dt * .012 * m.z; m.x += Math.sin(now * .3 + m.p) * dt * .004;
      if (m.y < -.02) { m.y = 1.02; m.x = .06 + Math.random() * .5; }
      const lit = Math.max(0, 1 - Math.hypot((m.x - .27) * 2.4, (m.y - .1) * 1.05));
      ctx.globalAlpha = (.08 + .55 * lit) * (.65 + .35 * Math.sin(now * .8 + m.p));
      ctx.fillStyle = '#bff2ea';
      ctx.beginPath(); ctx.arc((m.x - S.hx.x * .006 * m.z) * W, m.y * H, m.z * W * .0009, 0, 7); ctx.fill();
    }
  }

  function draw(dt: number) {
    // Nobody is pointing at anything (or it is a phone): look around on its own.
    if (now - lastPointer > 3.5 && now > nextLook) {
      const r = Math.random();
      S.hx.t = S.ex.t = r < .45 ? .55 + Math.random() * .4 : (Math.random() - .5) * 1.4;
      S.hy.t = S.ey.t = (Math.random() - .35) * .9;
      nextLook = now + 1.8 + Math.random() * 2.6;
    }
    if (now > nextBlink) { blinkAt = now; nextBlink = now + 2.6 + Math.random() * 4; if (Math.random() < .2) nextBlink = now + .32; }

    const waving = now < waveUntil;
    S.out.t = waving ? 1 : 0;
    if (S.out.x < .05) phase = 0; else phase += dt * 9.5;
    for (const s of Object.values(S)) step(s, dt);

    const out = clamp(S.out.x, 0, 1.1), hx = S.hx.x, hy = S.hy.x, breath = Math.sin(now * 1.5), hop = S.hop.x;
    plate.style.transform = `translate3d(${-hx * .45}%,${-hy * .3}%,0)`;
    robot.style.transform = `rotate(${hx * .5}deg)`;
    body.style.transform = `scale(${1 - breath * .0015},${1 + breath * .0035 + hop * .02})`;
    const lift = breath * -.45 - hop * 3.2;
    head.style.transform = `perspective(1400px) translate3d(${hx * 1.9}%,${hy * 1.1 + lift}%,0) rotateY(${hx * 9}deg) rotateX(${-hy * 7}deg) rotate(${hx * 4 + out * 2.5}deg)`;
    arm.style.transform = `translate3d(0,${breath * -.35 - hop * 2}%,0) rotate(${out * (-23 + Math.sin(phase) * 13) + hx * 2.2 * (1 - out)}deg)`;
    // Curled hand near the head, open palm once it swings out to wave at the camera.
    const open = clamp((out - .18) / .4, 0, 1);
    palm.style.opacity = String(Math.min(1, open * 2)); fist.style.opacity = String(Math.min(1, 2 - open * 2));

    const b = now - blinkAt, lid = b >= 0 && b < .2 ? Math.abs(b - .1) / .1 : 1;
    const sh = now - shockAt, shock = sh < 1.1 ? 1 - sh / 1.1 : 0;
    for (const i of irises) {
      i.style.transform = `translate3d(${S.ex.x * 13}%,${S.ey.x * 11}%,0) scale(${1 + shock * .22},${Math.max(.04, lid) * (1 + shock * .22)})`;
      i.style.setProperty('--glow', String((.42 + .08 * Math.sin(now * 2.1) + shock * .55) * lid));
    }
    // Lamp: a rare flutter by itself, a real flicker when the robot is poked.
    const idle = Math.sin(now * .37) > .985 && Math.sin(now * 47) > 0 ? .5 : 1;
    const f = shock > .3 && Math.sin(sh * 60) > 0 ? .15 : idle;
    stage.style.setProperty('--lamp', String((.55 + .07 * Math.sin(now * 1.1)) * f));
    stage.style.setProperty('--dim', String((1 - f) * .3));
    dust(dt);
  }

  let raf = 0, prev = 0, visible = true;
  function loop(t: number) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.034, (t - prev) / 1000 || 0); prev = t; now += dt; draw(dt);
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
  wave(2.4); // hello on load
  run();

  return () => { events.abort(); resize.disconnect(); seen.disconnect(); cancelAnimationFrame(raf); };
}
