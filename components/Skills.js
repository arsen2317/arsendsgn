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
];

const SOFT = [
  'Empathy', 'Curiosity', ['Critical', 'Thinking'],
  ['Attention', 'to Detail'], 'Proactivity', 'Teamwork',
];

export default function Skills() {
  const { lang } = useLang();
  const tr = t[lang];
  const sectionRef = useRef(null);
  const startedRef = useRef(false);
  const cleanupRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const startPhysics = async () => {
      if (startedRef.current) return;
      startedRef.current = true;

      const Matter = await import('matter-js');
      const { Engine, Bodies, Body, Composite } = Matter;

      const W = section.offsetWidth;
      const H = section.offsetHeight;
      // Distance from viewport top to section top — tags spawn above the screen, not above the container
      const sectionTopFromViewport = section.getBoundingClientRect().top;

      // More solver iterations = calmer stacks (less jitter where tags rest on each other)
      const engine = Engine.create({ gravity: { y: 0.7 }, positionIterations: 10, velocityIterations: 8 });
      const bodies = [];

      const elements = section.querySelectorAll('[data-skill]');

      elements.forEach((el) => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const isSoft = el.dataset.type === 'soft';
        const chamfer = isSoft ? h / 2 : 6;

        const x = W / 2 + (Math.random() - 0.5) * W * 0.6;
        // Spawn above the visible viewport top, not above the section top
        const y = -sectionTopFromViewport - h - Math.random() * window.innerHeight * 0.6;

        const body = Bodies.rectangle(x, y, w, h, {
          chamfer: { radius: chamfer },
          restitution: 0.25,
          friction: 0.8,
          frictionAir: 0.015,
          angle: (Math.random() - 0.5) * 0.8,
        });

        // Varied horizontal velocity to prevent lockstep falling
        Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 8,
          y: Math.random() * 2,
        });

        Composite.add(engine.world, body);
        bodies.push({ body, el, w, h });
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
      const pointer = { x: 0, y: 0, vx: 0, vy: 0, active: false, last: 0 };
      const onMove = (e) => {
        const r = section.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const now = performance.now();
        if (pointer.active) {
          const dt = Math.max(now - pointer.last, 1);
          // px per physics step (≈16.7 ms), low-pass filtered so jerky mice still feel smooth
          const k = 0.35;
          pointer.vx += ((x - pointer.x) / dt * 16.67 - pointer.vx) * k;
          pointer.vy += ((y - pointer.y) / dt * 16.67 - pointer.vy) * k;
        }
        pointer.x = x; pointer.y = y; pointer.last = now; pointer.active = true;
      };
      const onLeave = () => { pointer.active = false; };
      // Mouse and pen only: touch is handled by the touch listeners below
      const onPointerMove = (e) => { if (e.pointerType !== 'touch') onMove(e); };
      const onPointerLeave = (e) => { if (e.pointerType !== 'touch') onLeave(); };
      section.addEventListener('pointermove', onPointerMove, { passive: true });
      section.addEventListener('pointerleave', onPointerLeave);

      /* ── Touch: a tap scatters the tags around the finger; a finger that starts on a tag
         drags and throws them (the page does not scroll then); from empty space the page
         scrolls as usual. Touch events keep coming during a scroll, unlike pointer events. ── */
      let grabbing = false;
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
      const onTouchStart = (e) => {
        const t = e.touches[0];
        if (!t) return;
        const r = section.getBoundingClientRect();
        pointer.active = false; // fresh start, no velocity jump from the last touch
        onMove(t);
        pointer.vx = 0; pointer.vy = 0;
        grabbing = !!(e.target instanceof Element && e.target.closest('[data-skill]'));
        scatter(t.clientX - r.left, t.clientY - r.top);
      };
      const onTouchMove = (e) => {
        const t = e.touches[0];
        if (!t) return;
        if (grabbing && e.cancelable) e.preventDefault();
        onMove(t);
      };
      const onTouchEnd = () => { grabbing = false; onLeave(); };
      section.addEventListener('touchstart', onTouchStart, { passive: true });
      section.addEventListener('touchmove', onTouchMove, { passive: false });
      section.addEventListener('touchend', onTouchEnd);
      section.addEventListener('touchcancel', onTouchEnd);

      const MAX_V = 28;
      const stir = () => {
        // Pointer velocity fades when the mouse stops, so resting tags settle instead of being pushed forever
        pointer.vx *= 0.94;
        pointer.vy *= 0.94;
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
          const blend = 0.2 * fall;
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
          const v = Math.hypot(vx, vy);
          if (v > MAX_V) { vx *= MAX_V / v; vy *= MAX_V / v; }
          Body.setVelocity(body, { x: vx, y: vy });
          // Spin: cross product of offset and pointer velocity
          const spin = ((dx * pointer.vy - dy * pointer.vx) / (RADIUS * RADIUS)) * 0.5 * fall;
          Body.setAngularVelocity(body, Math.max(-0.3, Math.min(0.3, Body.getAngularVelocity(body) * 0.95 + spin)));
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
          stir();
          Engine.update(engine, STEP);
          acc -= STEP;
          steps++;
        }
        bodies.forEach(({ body, el, w, h }) => {
          const { x, y } = body.position;
          el.style.transform = `translate3d(${x - w / 2}px, ${y - h / 2}px, 0) rotate(${body.angle}rad)`;
        });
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

      cleanupRef.current = () => {
        running = false;
        cancelAnimationFrame(rafId);
        visObserver.disconnect();
        section.removeEventListener('pointermove', onPointerMove);
        section.removeEventListener('pointerleave', onPointerLeave);
        section.removeEventListener('touchstart', onTouchStart);
        section.removeEventListener('touchmove', onTouchMove);
        section.removeEventListener('touchend', onTouchEnd);
        section.removeEventListener('touchcancel', onTouchEnd);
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
        return (
          <span key={key} className={`${styles.hard} ${Array.isArray(s) ? styles.multiline : ''}`} data-skill={key} data-type="hard">
            {Array.isArray(s) ? <>{s[0]}<br />{s[1]}</> : s}
          </span>
        );
      })}
      {SOFT.map(s => {
        const key = Array.isArray(s) ? s.join(' ') : s;
        return (
          <span key={key} className={`${styles.soft} ${Array.isArray(s) ? styles.multiline : ''}`} data-skill={key} data-type="soft">
            {Array.isArray(s) ? <>{s[0]}<br />{s[1]}</> : s}
          </span>
        );
      })}
    </section>
  );
}
