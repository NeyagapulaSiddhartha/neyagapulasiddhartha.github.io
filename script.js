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
      localStorage.setItem('theme', next);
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

      // Close sibling drawers within the same publication for clean UX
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

  // 6. Project Category Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const show = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // 7. Active Navigation Link on Scroll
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

  // 8. Footer Year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 9. Animated Wind-Swept Tree & Blowing Leaves Background
  const canvas = document.getElementById('wind-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let treeRoot = null;
    let emitterTips = [];
    let driftingLeaves = [];
    let windStreams = [];
    let rafId = null;
    let lastTimestamp = 0;
    let elapsed = 0;

    // Deterministic PRNG for a graceful, consistent tree silhouette
    function mulberry32(seed) {
      let a = seed >>> 0;
      return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function getPalette() {
      const isDark = root.getAttribute('data-theme') === 'dark';
      if (isDark) {
        return {
          trunk: [148, 194, 206],
          trunkAlpha: 0.22,
          leaves: [
            [88, 184, 206],   // muted cyan-teal
            [92, 174, 148],   // moonlit sage
            [132, 182, 152],  // soft eucalyptus
            [196, 168, 114],  // warm pale gold
          ],
          vein: 'rgba(17, 19, 23, 0.25)',
          wind: [148, 194, 206],
          mobileDim: width < 760 ? 0.62 : 1,
        };
      }
      return {
        trunk: [44, 62, 66],
        trunkAlpha: 0.22,
        leaves: [
          [15, 92, 110],    // academic teal
          [46, 114, 92],    // eucalyptus green
          [86, 128, 86],    // olive sage
          [176, 130, 68],   // warm autumn ochre
        ],
        vein: 'rgba(255, 255, 255, 0.35)',
        wind: [44, 96, 108],
        mobileDim: width < 760 ? 0.58 : 1,
      };
    }

    function buildBranch(rand, depth, maxDepth, length, thickness, angleOffset) {
      const bend = (rand() - 0.52) * length * 0.28;
      const node = {
        depth,
        maxDepth,
        length,
        thickness,
        angleOffset,
        bend,
        phase: rand() * Math.PI * 2,
        children: [],
        canopyLeaves: [],
      };

      // Attach delicate canopy leaves to outer branches and twigs
      if (depth >= maxDepth - 2) {
        const leafCount = depth === maxDepth ? 4 + Math.floor(rand() * 3) : 2 + Math.floor(rand() * 2);
        for (let i = 0; i < leafCount; i++) {
          node.canopyLeaves.push({
            t: 0.32 + rand() * 0.68,
            side: rand() > 0.5 ? 1 : -1,
            angleOffset: (rand() - 0.5) * 1.15,
            size: (depth === maxDepth ? 6.5 : 5.5) + rand() * 4.5,
            colorIdx: Math.floor(rand() * 4),
            alpha: 0.28 + rand() * 0.22,
            phase: rand() * Math.PI * 2,
          });
        }
      }

      if (depth >= maxDepth) {
        return node;
      }

      const branchCount = depth === 0 ? 3 : depth < 3 ? 2 + (rand() > 0.62 ? 1 : 0) : 2;
      const spreadBase = depth === 0 ? 0.42 : depth === 1 ? 0.48 : 0.54;

      for (let i = 0; i < branchCount; i++) {
        let childAngle;
        if (branchCount === 2) {
          // Slight natural bias leftward with prevailing wind
          childAngle = (i === 0 ? -1 : 1) * (spreadBase * (0.65 + rand() * 0.45)) - 0.08;
        } else {
          const slot = i - (branchCount - 1) / 2;
          childAngle = slot * spreadBase * (0.8 + rand() * 0.3) - 0.09;
        }

        const lenFactor = 0.68 + rand() * 0.14;
        const thickFactor = 0.64 + rand() * 0.08;
        node.children.push(
          buildBranch(
            rand,
            depth + 1,
            maxDepth,
            length * lenFactor,
            Math.max(1.1, thickness * thickFactor),
            childAngle
          )
        );
      }

      return node;
    }

    function createDriftingLeaf(spawnAtTip) {
      const fromTip = spawnAtTip && emitterTips.length > 0 && Math.random() < 0.82;
      let x;
      let y;

      if (fromTip) {
        const tip = emitterTips[Math.floor(Math.random() * emitterTips.length)];
        x = tip.x + (Math.random() - 0.5) * 18;
        y = tip.y + (Math.random() - 0.5) * 14;
      } else if (spawnAtTip) {
        x = width + 15 + Math.random() * 60;
        y = Math.random() * height * 0.82;
      } else {
        // Initial spread across the viewport so wind feels alive immediately
        x = Math.random() * width;
        y = Math.random() * height * 0.92;
      }

      const depthScale = 0.65 + Math.random() * 0.65;
      return {
        x,
        y,
        size: (6.5 + Math.random() * 6.5) * depthScale,
        depthScale,
        speedX: 24 + Math.random() * 28,
        speedY: 11 + Math.random() * 14,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.9,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 1.4 + Math.random() * 1.8,
        flutterPhase: Math.random() * Math.PI * 2,
        flutterFreq: 1.1 + Math.random() * 1.2,
        colorIdx: Math.floor(Math.random() * 4),
        baseAlpha: (0.28 + Math.random() * 0.28) * (0.75 + depthScale * 0.25),
        age: spawnAtTip ? 0 : 1.5,
      };
    }

    function initWindStreams() {
      windStreams = [];
      const count = width < 760 ? 2 : 3;
      for (let i = 0; i < count; i++) {
        windStreams.push({
          x: Math.random() * width,
          y: height * (0.16 + i * 0.24) + (Math.random() - 0.5) * 60,
          length: 130 + Math.random() * 140,
          speed: 75 + Math.random() * 45,
          amp: 8 + Math.random() * 10,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    function drawLeafShape(x, y, size, angle, scaleY, fillStyle, veinStyle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(1, scaleY);

      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.quadraticCurveTo(-size * 0.2, -size * 0.56, size, 0);
      ctx.quadraticCurveTo(-size * 0.2, size * 0.56, -size, 0);
      ctx.closePath();

      ctx.fillStyle = fillStyle;
      ctx.fill();

      // Subtle central vein
      ctx.beginPath();
      ctx.moveTo(-size * 0.78, 0);
      ctx.lineTo(size * 0.72, 0);
      ctx.strokeStyle = veinStyle;
      ctx.lineWidth = Math.max(0.55, size * 0.065);
      ctx.stroke();

      ctx.restore();
    }

    function drawTreeBranch(node, x, y, parentAngle, time, windNow, gustNow, palette, collectTips) {
      const depthRatio = (node.depth + 1) / (node.maxDepth + 1);
      const elastic = Math.pow(depthRatio, 1.5);
      const localWind = windNow + Math.sin(time * 1.9 + node.phase - node.depth * 0.35) * 0.28;
      // Wind blows right-to-left: negative angular offset leans branches gracefully left
      const sway = (localWind * 0.14 + gustNow * 0.11) * elastic;
      const angle = parentAngle + node.angleOffset - sway;

      const endX = x + Math.cos(angle) * node.length;
      const endY = y + Math.sin(angle) * node.length;

      // Quadratic curve control point perpendicular to branch direction
      const perpAngle = angle - Math.PI / 2;
      const dynamicBend = node.bend - sway * node.length * 0.22;
      const ctrlX = (x + endX) * 0.5 + Math.cos(perpAngle) * dynamicBend;
      const ctrlY = (y + endY) * 0.5 + Math.sin(perpAngle) * dynamicBend;

      const branchAlpha =
        palette.trunkAlpha * (1 - node.depth * 0.085) * palette.mobileDim;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      ctx.strokeStyle = `rgba(${palette.trunk[0]}, ${palette.trunk[1]}, ${palette.trunk[2]}, ${branchAlpha.toFixed(3)})`;
      ctx.lineWidth = node.thickness;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Draw attached canopy leaves rustling along outer twigs
      if (node.canopyLeaves.length > 0) {
        for (let i = 0; i < node.canopyLeaves.length; i++) {
          const lf = node.canopyLeaves[i];
          const t = lf.t;
          const inv = 1 - t;
          const lx = inv * inv * x + 2 * inv * t * ctrlX + t * t * endX;
          const ly = inv * inv * y + 2 * inv * t * ctrlY + t * t * endY;

          const flutter =
            Math.sin(time * 3.2 + lf.phase + windNow * 1.5) * (0.2 + gustNow * 0.25);
          const leafAngle = angle + lf.side * 0.6 + lf.angleOffset - sway * 1.3 + flutter;
          const rgb = palette.leaves[lf.colorIdx];
          const alpha = lf.alpha * palette.mobileDim;
          const scaleY = 0.72 + 0.28 * Math.abs(Math.cos(time * 1.7 + lf.phase));

          drawLeafShape(
            lx,
            ly,
            lf.size,
            leafAngle,
            scaleY,
            `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`,
            palette.vein
          );
        }
      }

      if (collectTips && node.depth >= node.maxDepth - 1) {
        emitterTips.push({ x: endX, y: endY });
      }

      for (let i = 0; i < node.children.length; i++) {
        drawTreeBranch(
          node.children[i],
          endX,
          endY,
          angle,
          time,
          windNow,
          gustNow,
          palette,
          collectTips
        );
      }
    }

    function updateAndDrawWindStreams(dt, time, gustNow, palette) {
      const alpha = (0.045 + gustNow * 0.055) * palette.mobileDim;
      ctx.strokeStyle = `rgba(${palette.wind[0]}, ${palette.wind[1]}, ${palette.wind[2]}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';

      for (let i = 0; i < windStreams.length; i++) {
        const s = windStreams[i];
        s.x -= (s.speed + gustNow * 95) * dt;
        if (s.x + s.length < -40) {
          s.x = width + 40 + Math.random() * 140;
          s.y = height * (0.12 + Math.random() * 0.68);
        }

        ctx.beginPath();
        const steps = 14;
        for (let k = 0; k <= steps; k++) {
          const frac = k / steps;
          const px = s.x + frac * s.length;
          const py = s.y + Math.sin(frac * Math.PI * 2 + time * 1.8 + s.phase) * s.amp;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    function updateAndDrawDriftingLeaves(dt, time, windNow, gustNow, palette) {
      for (let i = 0; i < driftingLeaves.length; i++) {
        const lf = driftingLeaves[i];
        lf.age += dt;

        const vx = -(lf.speedX + windNow * 38 + gustNow * 68) * lf.depthScale;
        const flutterY = Math.sin(time * lf.flutterFreq + lf.flutterPhase) * 18;
        const lift = -gustNow * 14 * Math.sin(lf.flutterPhase + time);
        const vy = (lf.speedY + flutterY + lift) * lf.depthScale;

        lf.x += vx * dt;
        lf.y += vy * dt;
        lf.rot += (lf.rotSpeed - gustNow * 1.2) * dt;
        lf.flip += (lf.flipSpeed + gustNow * 1.6) * dt;

        if (lf.x < -36 || lf.y > height + 36 || lf.y < -60) {
          driftingLeaves[i] = createDriftingLeaf(true);
          continue;
        }

        const fadeIn = Math.min(1, lf.age / 0.75);
        const edgeFade = lf.x < 90 ? Math.max(0, (lf.x + 30) / 120) : 1;
        const alpha = lf.baseAlpha * fadeIn * edgeFade * palette.mobileDim;
        const rgb = palette.leaves[lf.colorIdx];
        const scaleY = 0.32 + 0.68 * Math.abs(Math.cos(lf.flip));

        drawLeafShape(
          lf.x,
          lf.y,
          lf.size,
          lf.rot,
          scaleY,
          `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`,
          palette.vein
        );
      }
    }

    function renderFrame(dt) {
      ctx.clearRect(0, 0, width, height);

      const palette = getPalette();
      const windNow =
        0.52 +
        0.32 * Math.sin(elapsed * 0.55) +
        0.2 * Math.sin(elapsed * 1.31 + 0.9);
      const gustNow = Math.pow(Math.max(0, Math.sin(elapsed * 0.27 + 0.4)), 3) * 0.85;

      // Subtle wind air currents
      updateAndDrawWindStreams(dt, elapsed, gustNow, palette);

      // Grounded swaying tree on the right margin
      if (treeRoot) {
        emitterTips = [];
        const baseX = width < 760 ? width * 0.95 : width * 0.91;
        const baseY = height + 18;
        const trunkTilt = -Math.PI / 2 - 0.14;
        drawTreeBranch(
          treeRoot,
          baseX,
          baseY,
          trunkTilt,
          elapsed,
          windNow,
          gustNow,
          palette,
          true
        );
      }

      // Leaves detaching from branches and blowing across the breeze
      updateAndDrawDriftingLeaves(dt, elapsed, windNow, gustNow, palette);
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rebuild tree proportionally to viewport height
      const rand = mulberry32(202607);
      const trunkLen = Math.min(Math.max(height * 0.22, 130), 215);
      const trunkWidth = Math.min(Math.max(width * 0.011, 10), 16);
      const maxDepth = width < 760 ? 4 : 5;
      treeRoot = buildBranch(rand, 0, maxDepth, trunkLen, trunkWidth, 0);

      initWindStreams();

      const targetLeaves = width < 760 ? 18 : 34;
      if (driftingLeaves.length === 0) {
        for (let i = 0; i < targetLeaves; i++) {
          driftingLeaves.push(createDriftingLeaf(false));
        }
      } else if (driftingLeaves.length < targetLeaves) {
        while (driftingLeaves.length < targetLeaves) {
          driftingLeaves.push(createDriftingLeaf(false));
        }
      } else if (driftingLeaves.length > targetLeaves) {
        driftingLeaves.length = targetLeaves;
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
