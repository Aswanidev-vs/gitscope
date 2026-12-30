/* ════════════════════════════════════════════════════════════════
   GitScope landing — motion + interaction
   GSAP drives entrance, scroll, and ambient motion. Everything
   degrades to a static, readable page when reduced motion is on.
   ════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasST = typeof window.ScrollTrigger !== 'undefined';

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  }

  function init() {
    const g = hasGSAP ? window.gsap : null;
    if (g && hasST) g.registerPlugin(window.ScrollTrigger);

    setupCursorGlow(g);
    setupCopy();
    setupMagnetic(g);
    setupTilt(g);

    if (!g) {
      document.querySelectorAll('.reveal').forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    if (reduced) {
      g.set('.reveal', { opacity: 1, y: 0 });
      return;
    }

    heroIntro(g);
    sectionReveals(g);
    traceDraw(g);
    ambientOrbit(g);
  }

  /* ─── HERO INTRO ─────────────────────────────────── */
  function heroIntro(g) {
    const tl = g.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.eyebrow', { y: 16, opacity: 0, duration: 0.6 })
      .from('.hero-title .word', {
        y: 48,
        opacity: 0,
        rotateX: -35,
        transformOrigin: '50% 100%',
        stagger: 0.07,
        duration: 0.9,
      }, '-=0.3')
      .from('.hero-lede', { y: 20, opacity: 0, duration: 0.7 }, '-=0.5')
      .from('.hero-actions .btn', { y: 16, opacity: 0, stagger: 0.1, duration: 0.6 }, '-=0.45')
      .from('.hero-facts > div', { y: 12, opacity: 0, stagger: 0.08, duration: 0.5 }, '-=0.4')
      .from('.scope-frame', { y: 40, opacity: 0, rotateY: -8, duration: 1.0, ease: 'power2.out' }, '-=0.9')
      .from('.signal-orbit', { scale: 0.8, opacity: 0, duration: 1.1, ease: 'power2.out' }, '-=1.0');

    g.to('.scroll-line', {
      scaleY: 0.4,
      transformOrigin: 'top',
      repeat: -1,
      yoyo: true,
      duration: 1.1,
      ease: 'sine.inOut',
    });
  }

  /* ─── SECTION REVEALS ───────────────────────────── */
  function sectionReveals(g) {
    if (!hasST) {
      g.set('.reveal', { opacity: 1, y: 0 });
      return;
    }
    const ST = window.ScrollTrigger;
    g.utils.toArray('.reveal').forEach((el) => {
      // skip hero children already animated
      if (el.closest('.hero-copy') || el.classList.contains('hero-stage')) return;
      g.fromTo(el,
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });

    // manifesto head line draw
    ST.create({
      trigger: '#manifesto',
      start: 'top 70%',
      onEnter: () => g.fromTo('#manifesto .display',
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 1.0, ease: 'power3.out' }
      ),
    });
  }

  /* ─── TRACE DRAW ────────────────────────────────── */
  function traceDraw(g) {
    if (!hasST) return;
    const ST = window.ScrollTrigger;
    const paths = document.querySelectorAll('.trace-main, .trace-branch');
    paths.forEach((p) => {
      let len;
      try { len = p.getTotalLength(); } catch (e) { len = 800; }
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });

    ST.create({
      trigger: '.workflow-visual',
      start: 'top 75%',
      end: 'bottom 40%',
      scrub: 1,
      onUpdate: (self) => {
        paths.forEach((p) => {
          const len = parseFloat(p.style.strokeDasharray) || 800;
          p.style.strokeDashoffset = len * (1 - self.progress);
        });
      },
    });

    // nodes pop in
    g.from('.trace-nodes circle', {
      scale: 0,
      opacity: 0,
      transformOrigin: 'center',
      stagger: 0.08,
      duration: 0.4,
      ease: 'back.out(2)',
      scrollTrigger: {
        trigger: '.workflow-visual',
        start: 'top 70%',
      },
    });
  }

  /* ─── AMBIENT ORBIT ────────────────────────────── */
  function ambientOrbit(g) {
    g.to('.signal-orbit', {
      rotation: 360,
      duration: 48,
      repeat: -1,
      ease: 'none',
      transformOrigin: '50% 50%',
    });
    g.to('.orbit-nodes circle', {
      scale: 1.35,
      opacity: 0.7,
      stagger: { each: 0.3, repeat: -1, yoyo: true },
      duration: 1.2,
      ease: 'sine.inOut',
      transformOrigin: 'center',
    });
  }

  /* ─── CURSOR GLOW + SCOPE TILT ──────────────────── */
  function setupCursorGlow(g) {
    const glow = document.querySelector('.cursor-glow');
    if (!glow || reduced) return;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x, ty = y;
    window.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
    }, { passive: true });
    function loop() {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      glow.style.transform = `translate(${x - 210}px, ${y - 210}px)`;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function setupTilt(g) {
    const frame = document.getElementById('scopeFrame');
    if (!frame || reduced || !g) return;
    const max = 6;
    frame.addEventListener('mousemove', (e) => {
      const r = frame.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      g.to(frame, {
        rotateY: px * max,
        rotateX: -py * max,
        duration: 0.4,
        ease: 'power2.out',
        transformPerspective: 1200,
      });
    });
    frame.addEventListener('mouseleave', () => {
      g.to(frame, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'power2.out' });
    });
  }

  /* ─── MAGNETIC BUTTONS ──────────────────────────── */
  function setupMagnetic(g) {
    if (reduced || !g) return;
    document.querySelectorAll('.magnetic').forEach((btn) => {
      const strength = 12;
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        g.to(btn, {
          x: (x / r.width) * strength,
          y: (y / r.height) * strength,
          duration: 0.3,
          ease: 'power2.out',
        });
      });
      btn.addEventListener('mouseleave', () => {
        g.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
      });
    });
  }

  /* ─── COPY BUTTON ───────────────────────────────── */
  function setupCopy() {
    const btn = document.querySelector('[data-copy]');
    const code = document.getElementById('buildCode');
    if (!btn || !code) return;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        const original = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = original; }, 1400);
      } catch (e) {
        btn.textContent = 'Failed';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1400);
      }
    });
  }

  ready(init);
})();
