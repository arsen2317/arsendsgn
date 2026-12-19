'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './page.module.css';
import SiteHeader from '../../components/SiteHeader';
import Footer from '../../components/Footer';
import { useLang } from '../../context/LangContext';
import { t } from '../../lib/i18n';

const ST = ({ children }) => (
  <span className="st-wrap">
    <span className="st">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  </span>
);

const CV_URL_EN = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/Arsen.Arakelyan.CV.eng.pdf`;
const CV_URL_RU = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/Arsen.Arakelyan.CV.rus.pdf`;
const downloadCV = (lang) => {
  const a = document.createElement('a');
  a.href = lang === 'ru' ? CV_URL_RU : CV_URL_EN;
  a.target = '_blank';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

const SLIDE_IDS = ['intro', 'problem', 'research', 'home', 'period', 'plan', 'colleagues', 'manager', 'results'];

/* Slide visuals by id; 'results' is rendered as metric cards instead of an image */
const SLIDE_IMAGES = {
  intro:      '/images/vacations-hub.webp',
  problem:    '/images/vacations-asis-docs.webp',
  research:   '/images/vacations-asis-plans.webp',
  home:       '/images/vacations-home.webp',
  period:     '/images/vacations-period.webp',
  plan:       '/images/vacations-plan.webp',
  colleagues: '/images/vacations-colleagues.webp',
  manager:    '/images/vacations-manager.webp',
};

/* Public showcase build of the prototype (vacations repo: `npm run build:showcase`, copied to public/vacations-demo):
   vacation service only, no password, no AI API, no real data */
const demoUrl = (lang) => `${BASE}/vacations-demo/index.html${lang === 'en' ? '?lang=en' : ''}`;

export default function VacationsCase() {
  const { lang } = useLang();
  const tr = t[lang];
  const cv = tr.caseVacations;
  const SLIDES = SLIDE_IDS.map((id) => ({ id, description: cv.slides[id] }));
  const SKILL_TAGS = cv.skills;

  const [activeIdx, setActiveIdx]       = useState(0);
  const [displayedIdx, setDisplayedIdx] = useState(0);
  const [textVisible, setTextVisible]   = useState(true);
  const [menuOpen, setMenuOpen]         = useState(false);
  const [slideH, setSlideH]             = useState(0);
  const [isMobile, setIsMobile]         = useState(false);
  const [demoOpen, setDemoOpen]         = useState(false);

  const rightRef     = useRef(null);
  const trackRef     = useRef(null);
  const activeIdxRef = useRef(0);
  const snapLockRef  = useRef(false);
  const offsetRef    = useRef(0);
  const fxRef        = useRef(null);
  const demoOpenRef  = useRef(false);

  const playFx = () => fxRef.current?.cloneNode().play().catch(() => {});

  /* Desktop opens the prototype over the page; on phones it opens in a new tab */
  const openDemo = () => {
    if (isMobile) { window.open(demoUrl(lang), '_blank', 'noopener'); return; }
    setDemoOpen(true);
  };

  /* Slide visuals — shared between the desktop snap track and the mobile scroll layout */
  const renderSlideMedia = (id) => {
    if (id === 'results') {
      return (
        <div className={styles.dark}>
          <div className={styles.metrics}>
            <p className={styles.metricsTitle}>{cv.metricsTitle}</p>
            <div className={styles.metricsGrid}>
              {cv.metrics.map((m) => (
                <div key={m.label} className={styles.metric}>
                  <span className={styles.metricValue}>{m.value}</span>
                  <span className={styles.metricLabel}>{m.label}</span>
                  <span className={styles.metricNote}>{m.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className={styles.dark}>
        <div className={styles.mediaFrame}>
          <img className={styles.frameMedia} src={`${BASE}${SLIDE_IMAGES[id]}`} alt="" />
        </div>
        {id === 'intro' && (
          <div className={styles.demoCover}>
            <button type="button" className={`badge yellow ${styles.ctaBadge}`} onClick={openDemo} onMouseEnter={playFx}>
              <ST>{cv.cta} ↗</ST>
            </button>
          </div>
        )}
      </div>
    );
  };

  /* ── Snap animation (same easing/lock pattern as main page) ── */
  const go = (nextIdx) => {
    if (snapLockRef.current || demoOpenRef.current) return;
    if (nextIdx < 0 || nextIdx >= SLIDES.length) return;
    const right = rightRef.current;
    const track = trackRef.current;
    if (!right || !track) return;

    snapLockRef.current = true;
    activeIdxRef.current = nextIdx;

    const startY   = offsetRef.current;
    const targetY  = -nextIdx * right.clientHeight;
    const duration = 900;
    const t0       = performance.now();
    const ease     = (t) => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;

    setTextVisible(false);
    setTimeout(() => {
      setActiveIdx(nextIdx);
      setDisplayedIdx(nextIdx);
      setTextVisible(true);
    }, 200);

    const tick = (now) => {
      const t = Math.min((now - t0) / duration, 1);
      const y = startY + (targetY - startY) * ease(t);
      offsetRef.current = y;
      track.style.transform = `translateY(${y}px)`;
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        offsetRef.current = targetY;
        track.style.transform = `translateY(${targetY}px)`;
        setTimeout(() => { snapLockRef.current = false; }, 80);
      }
    };
    requestAnimationFrame(tick);
  };

  /* Mobile breakpoint — switches to a plain scrolling layout, no fixed/snap pagination */
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  /* Slide height = right panel clientHeight, kept in sync via ResizeObserver */
  useEffect(() => {
    if (isMobile) return;
    const right = rightRef.current;
    if (!right) return;
    const sync = () => {
      setSlideH(right.clientHeight);
      // reposition track instantly on resize
      offsetRef.current = -activeIdxRef.current * right.clientHeight;
      if (trackRef.current) {
        trackRef.current.style.transform = `translateY(${offsetRef.current}px)`;
      }
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(right);
    return () => ro.disconnect();
  }, [isMobile]);

  /* Body overflow + padding reset — mobile uses normal page scroll */
  useEffect(() => {
    if (isMobile) return;
    document.body.style.overflow   = 'hidden';
    document.body.style.paddingTop = '0';
    return () => {
      document.body.style.overflow   = '';
      document.body.style.paddingTop = '';
    };
  }, [isMobile]);

  /* Prototype overlay: blocks slide navigation while open, Esc closes it */
  useEffect(() => {
    demoOpenRef.current = demoOpen;
    if (!demoOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setDemoOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [demoOpen]);

  /* Close the overlay if the window shrinks to the mobile layout */
  useEffect(() => { if (isMobile) setDemoOpen(false); }, [isMobile]);

  /* Audio unlock */
  useEffect(() => {
    const base  = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const audio = new Audio(`${base}/fx.mp3`);
    fxRef.current = audio;
    const unlock = () => {
      audio.play().then(() => { audio.pause(); audio.currentTime = 0; }).catch(() => {});
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  /* GSAP entrance */
  useEffect(() => {
    let ctx;
    async function init() {
      const { gsap } = await import('gsap');
      ctx = gsap.context(() => {
        gsap.from('.header',         { y: -80, opacity: 0, duration: 0.7, ease: 'power3.out' });
        gsap.from('[data-case-tag]', { y: 40,  opacity: 0, duration: 0.8, delay: 0.2, stagger: 0.08, ease: 'back.out(2)' });
        gsap.from('[data-subtitle]', { y: 20,  opacity: 0, duration: 0.7, delay: 0.45, ease: 'power3.out' });
        gsap.from('[data-skill]',    { y: 16,  opacity: 0, duration: 0.6, delay: 0.55, stagger: 0.04, ease: 'power2.out' });
        gsap.from('[data-slide]',    { scale: 0.96, opacity: 0, duration: 1, delay: 0.3, ease: 'power3.out' });
      });
    }
    init();
    return () => ctx?.revert();
  }, []);

  /* Wheel snap — identical accumulator/lock pattern to main page (desktop only) */
  useEffect(() => {
    if (isMobile) return;
    const norm = (e) => {
      if (e.deltaMode === 1) return e.deltaY * 16;
      if (e.deltaMode === 2) return e.deltaY * window.innerHeight;
      return e.deltaY;
    };
    let wheelAccum  = 0;
    let resetId     = null;
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (snapLockRef.current || demoOpenRef.current) { wheelAccum = 0; clearTimeout(resetId); return; }
      clearTimeout(resetId);
      wheelAccum += norm(e);
      resetId = setTimeout(() => { wheelAccum = 0; }, 400);
      if (Math.abs(wheelAccum) >= 100) {
        go(activeIdxRef.current + (wheelAccum > 0 ? 1 : -1));
        wheelAccum = 0;
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [isMobile]);

  /* Keyboard (desktop only) */
  useEffect(() => {
    if (isMobile) return;
    const onKey = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') go(activeIdxRef.current + 1);
      if (e.key === 'ArrowUp'   || e.key === 'ArrowLeft')  go(activeIdxRef.current - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobile]);

  /* Touch swipe (desktop only — mobile uses normal scroll) */
  useEffect(() => {
    if (isMobile) return;
    let ty = null;
    const onStart = (e) => { ty = e.touches[0].clientY; };
    const onEnd   = (e) => {
      if (ty === null) return;
      const diff = ty - e.changedTouches[0].clientY;
      if (Math.abs(diff) > 50) go(activeIdxRef.current + (diff > 0 ? 1 : -1));
      ty = null;
    };
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchend',   onEnd,   { passive: true });
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchend',   onEnd);
    };
  }, [isMobile]);

  return (
    <>
      {/* ── MOBILE MENU ── */}
      <div className={`menu-overlay${menuOpen ? ' menu-overlay--open' : ''}`}>
        <nav className="menu-overlay-nav">
          <a href="/"          className="nav-item square menu-item" onMouseEnter={playFx}><ST>{tr.nav.about}</ST></a>
          <a href="/#cases"    className="nav-item pill   menu-item" onMouseEnter={playFx}><ST>{tr.nav.cases}</ST></a>
          <a href="/#contacts" className="nav-item square menu-item" onMouseEnter={playFx}><ST>{tr.nav.contacts}</ST></a>
          <button              className="nav-item pill   menu-item" onMouseEnter={playFx} onClick={() => downloadCV(lang)}><ST>{tr.nav.cv}</ST></button>
        </nav>
        <div className="menu-overlay-footer">
          <div className="nav-item square menu-contact-chip menu-footer-item">{tr.menu.contactMe}</div>
          <div className="menu-social-links menu-footer-item">
            <a href="https://t.me/arsendsgn" target="_blank" className="menu-social-link">Telegram</a>
            <a href="https://www.linkedin.com/in/arsendsgn/" target="_blank" className="menu-social-link">LinkedIn</a>
          </div>
          <div className="menu-letter-chips menu-footer-item">
            <div className="nav-item square">{tr.menu.sendLetter[0]}</div>
            <div className="nav-item pill">{tr.menu.sendLetter[1]}</div>
          </div>
          <a href="mailto:arackelian.arsen@gmail.com" className="menu-email menu-footer-item">
            arackelian.arsen@gmail.com
          </a>
        </div>
        <span className="menu-copy">© 2026 Arsen Arakelyan</span>
      </div>

      {/* ── HEADER ── */}
      <SiteHeader
        backHref="/"
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen(p => !p)}
        playFx={playFx}
        navItems={[
          { label: tr.nav.about, href: '/#about' },
          { label: tr.nav.cases,    href: '/#cases',    pill: true },
          { label: tr.nav.contacts, href: '/#contacts' },
          { label: tr.nav.cv,    onClick: () => downloadCV(lang), pill: true },
        ]}
      />

      {/* ── CASE LAYOUT ── */}
      <div className={styles.layout}>

        {/* LEFT PANEL */}
        <div className={styles.left}>
          <div className={styles.leftTop}>

            <div className={styles.titleRow}>
              {cv.tags.map((tag, i) => (
                <div key={tag} className={`tag ${i % 2 ? 'pill' : 'square'} ${styles.caseTag}`} data-case-tag>
                  <span className={styles.caseTagText}>{tag}</span>
                </div>
              ))}
            </div>

            <div className={styles.subtitleBox} data-subtitle>
              <p className={styles.subtitle}>{cv.subtitle[0]}<br />{cv.subtitle[1]}</p>
            </div>

            <div className={`${styles.skillTags} ${styles.skillTagsDesktop}`}>
              {SKILL_TAGS.map((tag) => (
                <span key={tag} className="badge button" style={{ cursor: 'default' }} data-skill>
                  {tag}
                </span>
              ))}
            </div>

            <div className={styles.demoCta} data-subtitle>
              <div className="badge-wrap">
                <button type="button" className={`badge yellow ${styles.ctaBadge}`} onClick={openDemo} onMouseEnter={playFx}>
                  <ST>{cv.cta} ↗</ST>
                </button>
              </div>
              <p className={styles.demoHint}>{cv.ctaHint}</p>
            </div>
          </div>

          <div className={`${styles.leftDesc} ${!textVisible ? styles.leftDescHidden : ''}`}>
            <p>{SLIDES[displayedIdx].description}</p>
          </div>
        </div>

        {/* RIGHT PANEL — overflow:hidden, JS-driven translateY */}
        <div className={styles.right} ref={rightRef}>

          {/* Slides track */}
          <div className={styles.track} ref={trackRef} data-slide>
            {SLIDES.map((slide) => (
              <div
                key={slide.id}
                className={styles.slideWrapper}
                style={slideH ? { height: slideH } : undefined}
              >
                {renderSlideMedia(slide.id)}
              </div>
            ))}
          </div>

          {/* Counter — stays fixed, outside track */}
          <div className={styles.counter}>
            <span className={styles.counterCurrent}>{String(activeIdx + 1).padStart(2, '0')}</span>
            <span className={styles.counterSep}>/</span>
            <span className={styles.counterTotal}>{String(SLIDES.length).padStart(2, '0')}</span>
          </div>

        </div>

        {/* MOBILE — plain scroll, alternating description / illustration, no fixed pagination */}
        <div className={styles.mobileSlides}>
          {SLIDES.map((slide, i) => (
            <div className={styles.mobileSlide} key={slide.id}>
              <div className={`${styles.mobileMedia} ${slide.id === 'results' ? styles.mobileMediaAuto : ''}`}>{renderSlideMedia(slide.id)}</div>

              {i === 0 && (
                <div className={`${styles.skillTags} ${styles.skillTagsMobile}`}>
                  {SKILL_TAGS.map((tag) => (
                    <span key={tag} className="badge button" style={{ cursor: 'default' }}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {i === 0 && (
                <div className={styles.mobileDemo}>
                  <a href={demoUrl(lang)} target="_blank" rel="noopener" className={`badge yellow ${styles.ctaBadge}`}><ST>{cv.cta} ↗</ST></a>
                  <p>{cv.mobileNote}</p>
                </div>
              )}

              <div className={styles.mobileDesc}>
                <p>{slide.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── PROTOTYPE OVERLAY (desktop) — the iframe is created only while open ── */}
      {demoOpen && (
        <div className={styles.demoOverlay} role="dialog" aria-modal="true" aria-label={cv.cta}>
          <div className={styles.demoBar}>
            <span className={styles.demoTitle}>{cv.subtitle[0]}</span>
            <div className={styles.demoActions}>
              <a href={demoUrl(lang)} target="_blank" rel="noopener" className={`badge primary ${styles.ctaBadge}`} onMouseEnter={playFx}><ST>{cv.openNewTab} ↗</ST></a>
              <button type="button" className={`badge yellow ${styles.ctaBadge}`} onClick={() => setDemoOpen(false)} onMouseEnter={playFx}><ST>{cv.close} ✕</ST></button>
            </div>
          </div>
          <iframe className={styles.demoFrame} src={demoUrl(lang)} title={cv.subtitle[0]} />
        </div>
      )}

      {/* Footer — mobile only, matches the homepage footer */}
      <div className={styles.mobileFooter}>
        <Footer />
      </div>
    </>
  );
}
