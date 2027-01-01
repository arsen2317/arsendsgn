'use client';

import { useEffect, useRef } from 'react';
import styles from './Skills.module.css';
import { useLang } from '../context/LangContext';
import { t } from '../lib/i18n';

const base = process.env.NEXT_PUBLIC_BASE_PATH || '';

const HARD = [
  'Prototyping',
  { icon: true, key: 'Figma', src: `${base}/images/figma.svg`, alt: 'Figma' },
  'UI Design', ['Design', 'Systems'],
  ['User', 'Research'],
  { icon: true, key: 'After Effects', src: `${base}/images/ae.svg`, alt: 'After Effects' },
  'Usability', 'User Flow',
  'CJM', 'JTBD',
  { icon: true, key: 'Claude Code', src: `${base}/images/claude.svg`, alt: 'Claude Code' },
  'A/B Testing', 'Accessibility',
  { icon: true, key: 'Photoshop', src: `${base}/images/photoshop.svg`, alt: 'Photoshop' },
  { icon: true, key: 'Blender', src: `${base}/images/blender.svg`, alt: 'Blender' },
];

const SOFT = [
  'Empathy', 'Curiosity', ['Critical', 'Thinking'],
  ['Attention', 'to Detail'], 'Proactivity', 'Teamwork',
];

export default function Skills() {
  const { lang } = useLang();
  const tr = t[lang];
  const tags = tr.skills.tags || {};
  const sectionRef = useRef(null);
  const startedRef = useRef(false);
  const cleanupRef = useRef(null);
  const relayoutRef = useRef(null);

  // After the texts are re-rendered in the new language, resize the physics bodies
  useEffect(() => {
    const id = requestAnimationFrame(() => relayoutRef.current?.());
    return () => cancelAnimationFrame(id);
  }, [lang]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    // Load the physics library in advance, so the tags start falling as soon as the section shows up
    const matterPromise = import('matter-js');

    const startPhysics = async () => {
      if (startedRef.current) return;
      startedRef.current = true;

      const Matter = await matterPromise;
      const { Engine, Bodies, Body, Composite } = Matter;

      const W = section.offsetWidth;
      const H = section.offsetHeight;
      // Distance from viewport top to section top — tags spawn above the screen, not above the container
      const sectionTopFromViewport = section.getBoundingClientRect().top;

      // More solver iterations = calmer stacks (less jitter where tags rest on each other)
      const engine = Engine.create({ gravity: { y: 0.7 }, positionIterations: 10, velocityIterations: 8 });
      const bodies = [];

      const elements = section.querySelectorAll('[data-skill]');
      const makeBody = (x, y, w, h, isSoft, angle) => Bodies.rectangle(x, y, w, h, {
        chamfer: { radius: isSoft ? h / 2 : 6 },
        restitution: 0.25,
        friction: 0.8,
        frictionAir: 0.015,
        angle,
      });

      elements.forEach((el) => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const isSoft = el.dataset.type === 'soft';

        const x = W / 2 + (Math.random() - 0.5) * W * 0.6;
        // Spawn above the visible viewport top, not above the section top
        const y = -sectionTopFromViewport - h - Math.random() * window.innerHeight * 0.6;

        const body = makeBody(x, y, w, h, isSoft, (Math.random() - 0.5) * 0.8);

        // Varied horizontal velocity to prevent lockstep falling
        Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 8,
          y: Math.random() * 2,
        });

        Composite.add(engine.world, body);
        bodies.push({ body, el, w, h, px: x, py: y, pa: body.angle });
        // Position only through transform (GPU compositing, no layout per frame)
        el.style.left = '0px';
        el.style.top = '0px';
        el.style.visibility = 'visible';
      });

      // Floor = footer top border (section bottom)
      const floor = Bodies.rectangle(W / 2, H + 25, W * 2, 50, { isStatic: true });
      const wallL = Bodies.rectangle(-25, H / 2, 50, H * 3, { isStatic: true });
      const wallR = Bodies.rectangle(W + 25, H / 2, 50, H * 3, { isStatic: true });
      Composite.add(engine.world, [floor, wallL, wallR]);

      /* ── Cursor "stirring" — tags near the pointer pick up its (smoothed) velocity,
         like a fluid being stirred, and spin a little depending on which side they are hit ── */
      const RADIUS = Math.max(160, Math.min(W, H) * 0.22); // influence radius, px
      /* Mouse events only store the position. Its velocity is measured once per physics step and
         smoothed over time (not per event): mice send events at uneven rates (60…1000 Hz, in bursts),
         which made the push jerky. */
      const pointer = { x: 0, y: 0, sx: 0, sy: 0, vx: 0, vy: 0, active: false };
      const onMove = (e) => {
        const r = section.getBoundingClientRect();
        pointer.x = e.clientX - r.left;
        pointer.y = e.clientY - r.top;
        if (!pointer.active) { pointer.sx = pointer.x; pointer.sy = pointer.y; }
        pointer.active = true;
      };
      const onLeave = () => { pointer.active = false; };
      // Mouse and pen only: touch is handled by the touch listeners below
      const onPointerMove = (e) => { if (e.pointerType !== 'touch') onMove(e); };
      const onPointerLeave = (e) => { if (e.pointerType !== 'touch') onLeave(); };
      section.addEventListener('pointermove', onPointerMove, { passive: true });
      section.addEventListener('pointerleave', onPointerLeave);

      /* ── Touch: only a tap scatters the tags around the finger. Swipes are left alone,
         so the page always scrolls normally through this section. ── */
      const scatter = (x, y) => {
        bodies.forEach(({ body }) => {
          const dx = body.position.x - x;
          const dy = body.position.y - y;
          const d = Math.hypot(dx, dy);
          if (d > RADIUS) return;
          const f = 1 - d / RADIUS;
          const kick = 14 * f * f * (3 - 2 * f);
          const nx = d > 0.001 ? dx / d : 0;
          const ny = d > 0.001 ? dy / d : -1;
          const cur = Body.getVelocity(body);
          Body.setVelocity(body, { x: cur.x + nx * kick, y: cur.y + ny * kick - kick * 0.5 });
          Body.setAngularVelocity(body, Body.getAngularVelocity(body) + (Math.random() - 0.5) * 0.2 * f);
        });
      };
      let tap = null;
      const onTouchStart = (e) => {
        const t = e.touches[0];
        tap = e.touches.length === 1 && t ? { x: t.clientX, y: t.clientY, time: performance.now() } : null;
      };
      const onTouchMove = (e) => {
        const t = e.touches[0];
        if (tap && t && Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 10) tap = null;
      };
      const onTouchEnd = () => {
        if (tap && performance.now() - tap.time < 500) {
          const r = section.getBoundingClientRect();
          scatter(tap.x - r.left, tap.y - r.top);
        }
        tap = null;
      };
      const onTouchCancel = () => { tap = null; };
      section.addEventListener('touchstart', onTouchStart, { passive: true });
      section.addEventListener('touchmove', onTouchMove, { passive: true });
      section.addEventListener('touchend', onTouchEnd, { passive: true });
      section.addEventListener('touchcancel', onTouchCancel, { passive: true });

      /* Calmer flight: a hit tag speeds up over a few frames instead of in one, and flies and spins
         slower. Fast spins and one-frame jumps in speed read as judder and leave a trail. */
      const MAX_V = 18;         // px per 16.7 ms
      const MAX_DV = 1.6;       // max velocity change from the cursor per physics step
      const MAX_SPIN = 0.09;    // rad per 16.7 ms
      const POINTER_SMOOTH = 1 - Math.exp(-(1000 / 120) / 45); // ~45 ms time constant
      const stir = () => {
        // Pointer velocity (px per 16.7 ms) from its movement during this step; fades to 0 when it stops
        const rawVx = pointer.active ? (pointer.x - pointer.sx) * (16.67 / (1000 / 120)) : 0;
        const rawVy = pointer.active ? (pointer.y - pointer.sy) * (16.67 / (1000 / 120)) : 0;
        pointer.sx = pointer.x; pointer.sy = pointer.y;
        pointer.vx += (rawVx - pointer.vx) * POINTER_SMOOTH;
        pointer.vy += (rawVy - pointer.vy) * POINTER_SMOOTH;
        if (!pointer.active) return;
        const speed = Math.hypot(pointer.vx, pointer.vy);
        if (speed < 0.05) return;
        bodies.forEach(({ body }) => {
          const dx = body.position.x - pointer.x;
          const dy = body.position.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d > RADIUS) return;
          const f = 1 - d / RADIUS;
          const fall = f * f * (3 - 2 * f); // smoothstep falloff
          const blend = 0.08 * fall;
          // Advect: pull the tag's velocity toward the pointer's velocity.
          // getVelocity/setVelocity work in px per 16.7 ms whatever the step size (body.velocity is per step)
          const cur = Body.getVelocity(body);
          let vx = cur.x + (pointer.vx - cur.x) * blend;
          let vy = cur.y + (pointer.vy - cur.y) * blend;
          // Small outward push so the cursor parts the pile instead of only dragging it
          if (d > 0.001) {
            const push = Math.min(speed, 12) * 0.06 * fall;
            vx += (dx / d) * push;
            vy += (dy / d) * push;
          }
          // Limit how much the cursor changes the velocity in one step, then the top speed
          let ddx = vx - cur.x, ddy = vy - cur.y;
          const dv = Math.hypot(ddx, ddy);
          if (dv > MAX_DV) { ddx *= MAX_DV / dv; ddy *= MAX_DV / dv; }
          vx = cur.x + ddx; vy = cur.y + ddy;
          const v = Math.hypot(vx, vy);
          if (v > MAX_V) { vx *= MAX_V / v; vy *= MAX_V / v; }
          Body.setVelocity(body, { x: vx, y: vy });
          // Spin: cross product of offset and pointer velocity
          const spin = ((dx * pointer.vy - dy * pointer.vx) / (RADIUS * RADIUS)) * 0.15 * fall;
          Body.setAngularVelocity(body, Math.max(-MAX_SPIN, Math.min(MAX_SPIN, Body.getAngularVelocity(body) * 0.97 + spin)));
        });
      };

      /* ── One loop for physics and rendering: fixed 120 Hz physics steps inside rAF.
         Separate Runner + rAF loops drift apart (esp. on 120 Hz screens) and stutter. ── */
      const STEP = 1000 / 120;
      let acc = 0;
      let lastT = performance.now();
      let rafId;
      let running = true;
      const frame = (now) => {
        acc += Math.min(now - lastT, 50); // cap after tab switches
        lastT = now;
        let steps = 0;
        while (acc >= STEP && steps < 8) {
          // Remember the state before the step, to draw between the last two steps
          for (const b of bodies) { b.px = b.body.position.x; b.py = b.body.position.y; b.pa = b.body.angle; }
          stir();
          Engine.update(engine, STEP);
          acc -= STEP;
          steps++;
        }
        /* Interpolate between the previous and the current physics step. Without it a display whose
           rate isn't a multiple of the step (75/90/100/144 Hz) gets 0 steps on some frames and 2 on
           others, and the falling tags judder although the CPU is idle. */
        const a = acc / STEP;
        for (const b of bodies) {
          const { body, el, w, h } = b;
          const x = b.px + (body.position.x - b.px) * a;
          const y = b.py + (body.position.y - b.py) * a;
          const ang = b.pa + (body.angle - b.pa) * a;
          el.style.transform = `translate3d(${(x - w / 2).toFixed(2)}px, ${(y - h / 2).toFixed(2)}px, 0) rotate(${ang.toFixed(4)}rad)`;
        }
        if (running) rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);

      // Pause the loop while the section is off screen
      const visObserver = new IntersectionObserver((entries) => {
        const visible = entries[0].isIntersecting;
        if (visible && !running) { running = true; lastT = performance.now(); acc = 0; rafId = requestAnimationFrame(frame); }
        if (!visible && running) { running = false; cancelAnimationFrame(rafId); }
      });
      visObserver.observe(section);

      /* Language switch: the tag texts change width, so each body is rebuilt with the new size
         at the same place, angle and speed — the pile stays where it is */
      relayoutRef.current = () => {
        for (const b of bodies) {
          const w = b.el.offsetWidth;
          const h = b.el.offsetHeight;
          if (w === b.w && h === b.h) continue;
          const old = b.body;
          const nb = makeBody(old.position.x, old.position.y, w, h, b.el.dataset.type === 'soft', old.angle);
          Body.setVelocity(nb, Body.getVelocity(old));
          Body.setAngularVelocity(nb, Body.getAngularVelocity(old));
          Composite.remove(engine.world, old);
          Composite.add(engine.world, nb);
          b.body = nb; b.w = w; b.h = h;
        }
      };

      cleanupRef.current = () => {
        relayoutRef.current = null;
        running = false;
        cancelAnimationFrame(rafId);
        visObserver.disconnect();
        section.removeEventListener('pointermove', onPointerMove);
        section.removeEventListener('pointerleave', onPointerLeave);
        section.removeEventListener('touchstart', onTouchStart);
        section.removeEventListener('touchmove', onTouchMove);
        section.removeEventListener('touchend', onTouchEnd);
        section.removeEventListener('touchcancel', onTouchCancel);
        Engine.clear(engine);
      };
    };

    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) startPhysics(); },
      { threshold: 0.1 }
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      cleanupRef.current?.();
    };
  }, []);

  return (
    <section ref={sectionRef} className={styles.skills}>
      <p className={styles.title}>{tr.skills.title[0]}<br />{tr.skills.title[1]}</p>
      {HARD.map(s => {
        if (s.icon) {
          return (
            <span key={s.key} className={styles.icon} data-skill={s.key} data-type="hard">
              <img src={s.src} alt={s.alt} className={`${styles.iconImg}${s.key === 'After Effects' ? ' ' + styles.ae : ''}`} />
            </span>
          );
        }
        const key = Array.isArray(s) ? s.join(' ') : s;
        const label = tags[key] ?? s;
        return (
          <span key={key} className={`${styles.hard} ${Array.isArray(label) ? styles.multiline : ''}`} data-skill={key} data-type="hard">
            {Array.isArray(label) ? <>{label[0]}<br />{label[1]}</> : label}
          </span>
        );
      })}
      {SOFT.map(s => {
        const key = Array.isArray(s) ? s.join(' ') : s;
        const label = tags[key] ?? s;
        return (
          <span key={key} className={`${styles.soft} ${Array.isArray(label) ? styles.multiline : ''}`} data-skill={key} data-type="soft">
            {Array.isArray(label) ? <>{label[0]}<br />{label[1]}</> : label}
          </span>
        );
      })}
    </section>
  );
}
