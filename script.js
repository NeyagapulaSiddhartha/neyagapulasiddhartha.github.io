(function () {
  'use strict';

  // 1. Light / Dark Theme Toggle
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('site-theme', next);
    });
  }

  // 2. Mobile Navigation Menu
  const menuToggle = document.getElementById('menu-toggle');
  const siteNav = document.getElementById('site-nav');

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('is-open');
      });
    });
  }

  // 3. Copy Email Button
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }

  document.querySelectorAll('.copy-email-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.querySelector('.copy-label');
      if (!value || !label) return;
      try {
        await copyText(value);
        const original = label.textContent;
        label.textContent = 'Copied!';
        setTimeout(() => {
          label.textContent = original;
        }, 1800);
      } catch (_) {
        label.textContent = value;
      }
    });
  });

  // 4. Publication Abstract / BibTeX Drawers
  document.querySelectorAll('.toggle-drawer').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const drawer = targetId ? document.getElementById(targetId) : null;
      if (!drawer) return;

      const isOpen = !drawer.hidden;
      const parentItem = btn.closest('.pub-item');

      if (parentItem && !isOpen) {
        parentItem.querySelectorAll('.pub-drawer').forEach((d) => {
          d.hidden = true;
        });
        parentItem.querySelectorAll('.toggle-drawer').forEach((b) => {
          b.setAttribute('aria-expanded', 'false');
        });
      }

      drawer.hidden = isOpen;
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // 5. Copy BibTeX Button
  document.querySelectorAll('.copy-inline-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy-target');
      const codeEl = targetId ? document.getElementById(targetId) : null;
      if (!codeEl) return;
      try {
        await copyText(codeEl.textContent.trim());
        const original = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      } catch (_) {
        btn.textContent = 'Failed';
      }
    });
  });

  // 6. Active Navigation Link on Scroll
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const match = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', match);
          });
        });
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 }
    );

    observedSections.forEach((sec) => observer.observe(sec));
  }

  // 7. Footer Year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 8. Living Starry Peach Tree Overlay:
  //    Blowing petals (left-to-right from the painted peach canopy),
  //    twinkling stars, flickering stone lantern glow, and valley mist.
  const canvas = document.getElementById('wind-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const IMG_RATIO = 16 / 9;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let coverRect = { x: 0, y: 0, w: 0, h: 0 };
    let petals = [];
    let stars = [];
    let mistPuffs = [];
    let windRibbons = [];
    let shootingStar = null;
    let nextShootAt = 6;
    let rafId = null;
    let lastTimestamp = 0;
    let elapsed = 0;

    function computeCoverRect() {
      const vpRatio = width / Math.max(1, height);
      if (vpRatio > IMG_RATIO) {
        const w = width;
        const h = width / IMG_RATIO;
        coverRect = { x: 0, y: (height - h) * 0.5, w, h };
      } else {
        const h = height;
        const w = height * IMG_RATIO;
        coverRect = { x: (width - w) * 0.5, y: 0, w, h };
      }
    }

    // Map normalized (0..1, 0..1) artwork coordinates into live viewport pixels
    function mapArtwork(nx, ny) {
      return {
        x: coverRect.x + nx * coverRect.w,
        y: coverRect.y + ny * coverRect.h,
      };
    }

    function getPalette() {
      const isDark = root.getAttribute('data-theme') === 'dark';
      if (isDark) {
        return {
          isDark: true,
          petals: [
            [247, 184, 224], // luminous sakura pink
            [233, 152, 214], // lavender-rose blossom
            [255, 218, 238], // pale moonlit blush
            [208, 138, 222], // twilight violet-pink
            [255, 198, 178], // warm lantern-lit peach
          ],
          glow: [255, 196, 228],
          ribbon: [232, 190, 240],
          mist: [158, 192, 238],
        };
      }
      return {
        isDark: false,
        petals: [
          [222, 114, 156],
          [238, 146, 182],
          [198, 108, 166],
          [244, 176, 200],
          [232, 142, 136],
        ],
        glow: [244, 184, 210],
        ribbon: [212, 126, 168],
        mist: [226, 212, 232],
      };
    }

    function createPetal(spawnFromCanopy) {
      let x;
      let y;

      if (spawnFromCanopy) {
        // Spawn right along the painted pink peach branches in the upper-left/mid-left
        const pick = Math.random();
        let nx;
        let ny;
        if (pick < 0.55) {
          // Sweeping main blossom boughs reaching rightward
          nx = 0.12 + Math.random() * 0.44;
          ny = 0.04 + Math.random() * 0.36;
        } else if (pick < 0.85) {
          // Upper-left crown canopy
          nx = 0.0 + Math.random() * 0.34;
          ny = 0.0 + Math.random() * 0.28;
        } else {
          // Entering from far left breeze
          nx = -0.02;
          ny = 0.05 + Math.random() * 0.55;
        }
        const pt = mapArtwork(nx, ny);
        x = pt.x;
        y = pt.y;
      } else {
        x = Math.random() * width;
        y = Math.random() * height;
      }

      const depthScale = 0.62 + Math.random() * 0.72;
      // Gentle mix of ascending wind-carried petals and softly drifting petals
      const ascending = Math.random() < 0.42;

      return {
        x,
        y,
        size: (4.2 + Math.random() * 5.0) * depthScale,
        depthScale,
        ascending,
        luminous: Math.random() < 0.32,
        speedX: 28 + Math.random() * 44, // blowing left -> right
        driftY: ascending ? -(6 + Math.random() * 14) : 7 + Math.random() * 16,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2.5,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 1.5 + Math.random() * 2.4,
        wavePhase: Math.random() * Math.PI * 2,
        waveFreq: 0.9 + Math.random() * 1.4,
        waveAmp: 12 + Math.random() * 20,
        colorIdx: Math.floor(Math.random() * 5),
        baseAlpha: (0.42 + Math.random() * 0.42) * (0.72 + depthScale * 0.28),
        age: spawnFromCanopy ? 0 : 1.5,
      };
    }

    function initStars() {
      stars = [];
      const count = width < 760 ? 28 : 56;
      for (let i = 0; i < count; i++) {
        stars.push({
          nx: 0.34 + Math.random() * 0.65,
          ny: 0.02 + Math.random() * 0.52,
          r: 0.8 + Math.random() * 1.55,
          phase: Math.random() * Math.PI * 2,
          speed: 0.9 + Math.random() * 2.2,
          tint: Math.random() < 0.25 ? [255, 224, 242] : [224, 238, 255],
        });
      }
    }

    function initMist() {
      mistPuffs = [];
      const count = width < 760 ? 4 : 7;
      for (let i = 0; i < count; i++) {
        mistPuffs.push({
          x: width * (0.38 + Math.random() * 0.7),
          y: height * (0.78 + Math.random() * 0.22),
          rx: 150 + Math.random() * 180,
          ry: 38 + Math.random() * 34,
          speed: 7 + Math.random() * 10,
          alpha: 0.045 + Math.random() * 0.055,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    function initWindRibbons() {
      windRibbons = [];
      const count = width < 760 ? 2 : 3;
      for (let i = 0; i < count; i++) {
        windRibbons.push({
          x: Math.random() * width,
          y: height * (0.18 + i * 0.22),
          length: 150 + Math.random() * 160,
          speed: 72 + Math.random() * 42,
          amp: 10 + Math.random() * 12,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    function drawPeachPetal(x, y, size, angle, scaleY, fillStyle, glowStyle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      if (glowStyle) {
        ctx.beginPath();
        ctx.arc(0, 0, size * 2.1, 0, Math.PI * 2);
        ctx.fillStyle = glowStyle;
        ctx.fill();
      }

      ctx.scale(1, scaleY);
      ctx.beginPath();
      ctx.moveTo(-size * 0.85, 0);
      ctx.bezierCurveTo(-size * 0.38, -size * 0.78, size * 0.56, -size * 0.66, size * 0.92, -size * 0.14);
      ctx.quadraticCurveTo(size * 0.66, 0, size * 0.92, size * 0.14);
      ctx.bezierCurveTo(size * 0.56, size * 0.66, -size * 0.38, size * 0.78, -size * 0.85, 0);
      ctx.closePath();

      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.restore();
    }

    function drawLanternGlow(time, palette) {
      if (!palette.isDark) return;
      // Stone lantern sits at (0.345, 0.635) in assets/peach-tree-bg.jpg
      const pt = mapArtwork(0.345, 0.635);
      const flicker =
        0.86 +
        0.09 * Math.sin(time * 5.7) +
        0.05 * Math.sin(time * 13.3 + 1.1);
      const r = Math.min(coverRect.w, coverRect.h) * 0.15 * (0.96 + flicker * 0.06);

      const grad = ctx.createRadialGradient(pt.x, pt.y, r * 0.04, pt.x, pt.y, r);
      grad.addColorStop(0, `rgba(255, 224, 130, ${(0.36 * flicker).toFixed(3)})`);
      grad.addColorStop(0.32, `rgba(255, 148, 42, ${(0.18 * flicker).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 120, 20, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawStars(dt, time, palette) {
      if (!palette.isDark) return;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const pt = mapArtwork(s.nx, s.ny);
        if (pt.x < -10 || pt.x > width + 10 || pt.y < -10 || pt.y > height + 10) continue;

        const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        const rgb = s.tint;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(twinkle * 0.78).toFixed(3)})`;
        ctx.fill();

        // Occasional delicate 4-point star glint on brighter stars
        if (s.r > 1.85 && twinkle > 0.72) {
          const arm = s.r * 3.2 * twinkle;
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${((twinkle - 0.6) * 0.9).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(pt.x - arm, pt.y);
          ctx.lineTo(pt.x + arm, pt.y);
          ctx.moveTo(pt.x, pt.y - arm);
          ctx.lineTo(pt.x, pt.y + arm);
          ctx.stroke();
        }
      }

      // Rare peaceful shooting star drifting across the upper-right sky
      if (!shootingStar && time >= nextShootAt) {
        shootingStar = {
          x: width * (0.52 + Math.random() * 0.28),
          y: height * (0.06 + Math.random() * 0.16),
          vx: 310 + Math.random() * 120,
          vy: 110 + Math.random() * 60,
          life: 0,
          maxLife: 0.75,
        };
        nextShootAt = time + 12 + Math.random() * 14;
      }

      if (shootingStar) {
        shootingStar.life += dt;
        shootingStar.x += shootingStar.vx * dt;
        shootingStar.y += shootingStar.vy * dt;
        const progress = shootingStar.life / shootingStar.maxLife;
        if (progress >= 1) {
          shootingStar = null;
        } else {
          const alpha = Math.sin(progress * Math.PI) * 0.75;
          const tailX = shootingStar.x - shootingStar.vx * 0.16;
          const tailY = shootingStar.y - shootingStar.vy * 0.16;
          const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 244, 252, ${alpha.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(200, 224, 255, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
      }
    }

    function updateAndDrawMist(dt, time, palette) {
      if (!palette.isDark) return;
      for (let i = 0; i < mistPuffs.length; i++) {
        const m = mistPuffs[i];
        m.x += m.speed * dt;
        if (m.x - m.rx > width + 40) {
          m.x = width * 0.35 - m.rx;
        }
        const y = m.y + Math.sin(time * 0.4 + m.phase) * 6;
        const grad = ctx.createRadialGradient(m.x, y, m.ry * 0.1, m.x, y, m.rx);
        grad.addColorStop(0, `rgba(${palette.mist[0]}, ${palette.mist[1]}, ${palette.mist[2]}, ${m.alpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(158, 192, 238, 0)');

        ctx.save();
        ctx.translate(m.x, y);
        ctx.scale(1, m.ry / m.rx);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, m.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function updateAndDrawRibbons(dt, time, gustNow, palette) {
      const alpha = (palette.isDark ? 0.05 : 0.045) + gustNow * 0.055;
      ctx.strokeStyle = `rgba(${palette.ribbon[0]}, ${palette.ribbon[1]}, ${palette.ribbon[2]}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';

      for (let i = 0; i < windRibbons.length; i++) {
        const r = windRibbons[i];
        r.x += (r.speed + gustNow * 95) * dt;
        if (r.x - r.length > width + 60) {
          r.x = -r.length - Math.random() * 140;
          r.y = height * (0.14 + Math.random() * 0.56);
        }

        ctx.beginPath();
        const steps = 14;
        for (let k = 0; k <= steps; k++) {
          const frac = k / steps;
          const px = r.x + frac * r.length;
          const py = r.y + Math.sin(frac * Math.PI * 2 - time * 1.9 + r.phase) * r.amp;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    function updateAndDrawPetals(dt, time, windNow, gustNow, palette) {
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.age += dt;

        // Blowing left-to-right from the painted peach tree across the night sky
        const vx = (p.speedX + windNow * 38 + gustNow * 82) * p.depthScale;
        const waveY = Math.sin(time * p.waveFreq + p.wavePhase) * p.waveAmp;
        const gustLift = p.ascending ? -gustNow * 28 : -gustNow * 8;
        const vy = (p.driftY + waveY + gustLift) * p.depthScale;

        p.x += vx * dt;
        p.y += vy * dt;
        p.rot += (p.rotSpeed + gustNow * 1.4) * dt;
        p.flip += (p.flipSpeed + gustNow * 1.8) * dt;

        if (p.x > width + 40 || p.y < -50 || p.y > height + 40) {
          petals[i] = createPetal(true);
          continue;
        }

        const fadeIn = Math.min(1, p.age / 0.75);
        const rightFade = p.x > width - 110 ? Math.max(0, (width + 30 - p.x) / 140) : 1;
        const topFade = p.y < 60 ? Math.max(0, (p.y + 30) / 90) : 1;
        const alpha =
          p.baseAlpha *
          fadeIn *
          rightFade *
          topFade *
          (palette.isDark ? 1 : 0.72);

        const rgb = palette.petals[p.colorIdx];
        const scaleY = 0.32 + 0.68 * Math.abs(Math.cos(p.flip));
        const glowStyle =
          p.luminous && palette.isDark
            ? `rgba(${palette.glow[0]}, ${palette.glow[1]}, ${palette.glow[2]}, ${(alpha * 0.25).toFixed(3)})`
            : null;

        drawPeachPetal(
          p.x,
          p.y,
          p.size,
          p.rot,
          scaleY,
          `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`,
          glowStyle
        );
      }
    }

    function renderFrame(dt) {
      ctx.clearRect(0, 0, width, height);

      const palette = getPalette();
      const windNow =
        0.55 +
        0.3 * Math.sin(elapsed * 0.5) +
        0.2 * Math.sin(elapsed * 1.27 + 0.6);
      const gustNow = Math.pow(Math.max(0, Math.sin(elapsed * 0.24 + 0.4)), 3) * 0.9;

      drawStars(dt, elapsed, palette);
      drawLanternGlow(elapsed, palette);
      updateAndDrawMist(dt, elapsed, palette);
      updateAndDrawRibbons(dt, elapsed, gustNow, palette);
      updateAndDrawPetals(dt, elapsed, windNow, gustNow, palette);
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      computeCoverRect();
      initStars();
      initMist();
      initWindRibbons();

      const targetPetals = width < 760 ? 30 : 62;
      if (petals.length === 0) {
        for (let i = 0; i < targetPetals; i++) {
          petals.push(createPetal(false));
        }
      } else if (petals.length < targetPetals) {
        while (petals.length < targetPetals) {
          petals.push(createPetal(false));
        }
      } else if (petals.length > targetPetals) {
        petals.length = targetPetals;
      }

      if (reducedMotion) {
        renderFrame(0);
      }
    }

    function tick(timestamp) {
      if (!lastTimestamp) lastTimestamp = timestamp;
      const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      lastTimestamp = timestamp;
      elapsed += dt;

      renderFrame(dt);
      rafId = window.requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (themeToggle && reducedMotion) {
      themeToggle.addEventListener('click', () => {
        window.requestAnimationFrame(() => renderFrame(0));
      });
    }

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
          lastTimestamp = 0;
        } else if (!rafId) {
          lastTimestamp = 0;
          rafId = window.requestAnimationFrame(tick);
        }
      });
    }
  }
})();
