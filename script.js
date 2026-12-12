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

  // 8. Sacred Peach Tree of Heavenly Wisdom — Swaying Blossoms & Swirling Petals
  const canvas = document.getElementById('wind-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let treeRoot = null;
    let blossomAnchors = [];
    let swirlingPetals = [];
    let windRibbons = [];
    let rafId = null;
    let lastTimestamp = 0;
    let elapsed = 0;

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
          isDark: true,
          hill: 'rgba(26, 22, 34, 0.58)',
          trunk: [74, 58, 72],
          trunkHighlight: [140, 108, 128],
          trunkAlpha: 0.48,
          petals: [
            [255, 198, 218], // moonlit soft sakura
            [248, 156, 190], // peach blossom pink
            [255, 226, 236], // pale glowing blossom white-pink
            [236, 126, 168], // deep rose peach
            [255, 214, 186], // warm spiritual golden-peach
          ],
          cloud: [246, 154, 190],
          moonCore: 'rgba(255, 236, 242, 0.14)',
          moonMid: 'rgba(244, 174, 204, 0.065)',
          ribbon: [255, 194, 218],
          glow: [255, 210, 195],
          mobileDim: width < 760 ? 0.58 : 1,
        };
      }
      return {
        isDark: false,
        hill: 'rgba(72, 54, 58, 0.11)',
        trunk: [72, 50, 52],
        trunkHighlight: [112, 82, 84],
        trunkAlpha: 0.30,
        petals: [
          [236, 132, 166], // rich peach blossom
          [244, 162, 188], // soft sakura pink
          [222, 104, 144], // deeper rose petal
          [249, 194, 210], // blush petal
          [238, 166, 148], // warm peach-coral
        ],
        cloud: [240, 150, 180],
        moonCore: 'rgba(255, 216, 228, 0.24)',
        moonMid: 'rgba(248, 184, 206, 0.08)',
        ribbon: [224, 134, 166],
        glow: [255, 220, 230],
        mobileDim: width < 760 ? 0.55 : 1,
      };
    }

    // Build an ancient, gnarled, wide-spreading peach tree silhouette
    function buildPeachTree(rand, scale) {
      const maxDepth = width < 760 ? 4 : 5;

      function makeSubBranch(depth, length, thickness, angleOffset, bendFactor) {
        const bend = (rand() - 0.45) * length * bendFactor;
        const node = {
          depth,
          maxDepth,
          length,
          thickness,
          angleOffset,
          bend,
          phase: rand() * Math.PI * 2,
          children: [],
          blossomClouds: [],
          flowers: [],
        };

        // Rich pink peach-blossom clouds on outer branches & twigs
        if (depth >= maxDepth - 2) {
          const cloudCount = depth === maxDepth ? 3 : 2;
          for (let c = 0; c < cloudCount; c++) {
            node.blossomClouds.push({
              t: 0.35 + (c / cloudCount) * 0.65 + (rand() - 0.5) * 0.14,
              ox: (rand() - 0.5) * 20,
              oy: (rand() - 0.5) * 16,
              r: (depth === maxDepth ? 22 : 17) + rand() * 16,
              alpha: (depth === maxDepth ? 0.14 : 0.10) + rand() * 0.07,
              colorIdx: Math.floor(rand() * 4),
              phase: rand() * Math.PI * 2,
            });
          }

          const flowerCount = depth === maxDepth ? 5 + Math.floor(rand() * 3) : 3;
          for (let f = 0; f < flowerCount; f++) {
            node.flowers.push({
              t: 0.25 + rand() * 0.78,
              ox: (rand() - 0.5) * 26,
              oy: (rand() - 0.5) * 20,
              size: 3.4 + rand() * 3.4,
              rot: rand() * Math.PI * 2,
              colorIdx: Math.floor(rand() * 5),
              alpha: 0.36 + rand() * 0.30,
              phase: rand() * Math.PI * 2,
            });
          }
        }

        if (depth >= maxDepth) {
          return node;
        }

        const count = depth <= 2 ? 2 + (rand() > 0.55 ? 1 : 0) : 2;
        const spread = depth <= 2 ? 0.56 : 0.62;

        for (let i = 0; i < count; i++) {
          let childAngle;
          if (count === 2) {
            childAngle = (i === 0 ? -1 : 1) * spread * (0.62 + rand() * 0.45) - 0.08;
          } else {
            const slot = i - 1;
            childAngle = slot * spread * (0.76 + rand() * 0.32) - 0.06;
          }
          const nextLen = length * (0.68 + rand() * 0.14);
          const nextThick = Math.max(1.2, thickness * (0.62 + rand() * 0.08));
          node.children.push(
            makeSubBranch(depth + 1, nextLen, nextThick, childAngle, 0.34)
          );
        }

        return node;
      }

      // Sculpted gnarled ancient trunk (2-part S-curve like Oogway's sacred peach tree)
      const lowerTrunk = {
        depth: 0,
        maxDepth,
        length: scale * 0.88,
        thickness: Math.min(Math.max(width * 0.017, 14), 24),
        angleOffset: 0,
        bend: -scale * 0.26, // gnarled rightward-then-leftward curve
        phase: 0.4,
        children: [],
        blossomClouds: [],
        flowers: [],
      };

      const upperTrunk = {
        depth: 1,
        maxDepth,
        length: scale * 0.72,
        thickness: lowerTrunk.thickness * 0.72,
        angleOffset: -0.24, // leans gracefully leftward toward the open sky
        bend: scale * 0.2,
        phase: 1.1,
        children: [],
        blossomClouds: [],
        flowers: [],
      };

      // Three iconic sweeping peach boughs:
      // 1. Long horizontal-sweeping left bough overhanging the sky
      const sweepingLeftBough = makeSubBranch(
        2,
        scale * 0.78,
        upperTrunk.thickness * 0.64,
        -0.78,
        0.38
      );
      // 2. High central-left zenith crown bough
      const crownBough = makeSubBranch(
        2,
        scale * 0.68,
        upperTrunk.thickness * 0.58,
        -0.18,
        0.30
      );
      // 3. Outer right balancing bough
      const rightBough = makeSubBranch(
        2,
        scale * 0.56,
        upperTrunk.thickness * 0.52,
        0.48,
        0.34
      );

      // Low gnarled side-branch jutting leftward from the mid-trunk (classic bonsai character)
      const lowLeftLimb = makeSubBranch(
        2,
        scale * 0.54,
        lowerTrunk.thickness * 0.42,
        -1.02,
        0.36
      );

      upperTrunk.children.push(sweepingLeftBough, crownBough, rightBough);
      lowerTrunk.children.push(upperTrunk, lowLeftLimb);
      return lowerTrunk;
    }

    function createSwirlingPetal(spawnAtTree) {
      const fromTree = spawnAtTree && blossomAnchors.length > 0 && Math.random() < 0.84;
      let x;
      let y;

      if (fromTree) {
        const anchor = blossomAnchors[Math.floor(Math.random() * blossomAnchors.length)];
        x = anchor.x + (Math.random() - 0.5) * 34;
        y = anchor.y + (Math.random() - 0.5) * 26;
      } else if (spawnAtTree) {
        x = width + 14 + Math.random() * 60;
        y = height * (0.12 + Math.random() * 0.72);
      } else {
        x = Math.random() * width;
        y = Math.random() * height;
      }

      const depthScale = 0.6 + Math.random() * 0.72;
      // ~60% of petals gently ascend in the Oogway wind stream; ~40% float softly downward
      const ascending = Math.random() < 0.62;
      const luminous = Math.random() < 0.28;

      return {
        x,
        y,
        size: (4.6 + Math.random() * 4.8) * depthScale,
        depthScale,
        ascending,
        luminous,
        speedX: 28 + Math.random() * 36,
        driftY: ascending ? -(10 + Math.random() * 18) : 8 + Math.random() * 14,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2.4,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 1.6 + Math.random() * 2.2,
        swirlPhase: Math.random() * Math.PI * 2,
        swirlFreq: 1.0 + Math.random() * 1.4,
        swirlAmp: 16 + Math.random() * 24,
        colorIdx: Math.floor(Math.random() * 5),
        baseAlpha: (0.34 + Math.random() * 0.36) * (0.72 + depthScale * 0.28),
        age: spawnAtTree ? 0 : 1.4,
      };
    }

    function initWindRibbons() {
      windRibbons = [];
      const count = width < 760 ? 2 : 4;
      for (let i = 0; i < count; i++) {
        windRibbons.push({
          x: Math.random() * width,
          y: height * (0.2 + i * 0.19) + (Math.random() - 0.5) * 50,
          length: 160 + Math.random() * 180,
          speed: 70 + Math.random() * 45,
          amp: 12 + Math.random() * 14,
          liftSlope: -0.14 - Math.random() * 0.14, // gently sweeps skyward!
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    // Authentic rounded peach-blossom petal with subtle heart notch
    function drawPeachPetal(x, y, size, angle, scaleY, fillStyle, glowStyle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      if (glowStyle) {
        ctx.beginPath();
        ctx.arc(0, 0, size * 1.9, 0, Math.PI * 2);
        ctx.fillStyle = glowStyle;
        ctx.fill();
      }

      ctx.scale(1, scaleY);
      ctx.beginPath();
      ctx.moveTo(-size * 0.85, 0);
      ctx.bezierCurveTo(-size * 0.4, -size * 0.78, size * 0.58, -size * 0.68, size * 0.92, -size * 0.14);
      ctx.quadraticCurveTo(size * 0.66, 0, size * 0.92, size * 0.14);
      ctx.bezierCurveTo(size * 0.58, size * 0.68, -size * 0.4, size * 0.78, -size * 0.85, 0);
      ctx.closePath();

      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.restore();
    }

    // Miniature 5-petal peach blossom nestled in the tree canopy
    function drawPeachFlower(x, y, size, rot, fillStyle, centerStyle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = fillStyle;

      for (let p = 0; p < 5; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(size * 0.62, 0, size * 0.58, size * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.beginPath();
      ctx.arc(0, 0, size * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = centerStyle;
      ctx.fill();
      ctx.restore();
    }

    function drawSkyAndHill(palette) {
      // Soft luminous moonlit halo behind the Peach Tree crown
      const moonX = width < 760 ? width * 0.84 : width * 0.81;
      const moonY = height * 0.24;
      const moonR = Math.min(width, height) * (width < 760 ? 0.34 : 0.38);

      const grad = ctx.createRadialGradient(moonX, moonY, moonR * 0.04, moonX, moonY, moonR);
      grad.addColorStop(0, palette.moonCore);
      grad.addColorStop(0.45, palette.moonMid);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      // Subtle moon disc in dark mode for the iconic Kung Fu Panda twilight mood
      if (palette.isDark) {
        ctx.beginPath();
        ctx.arc(moonX, moonY, Math.min(width, height) * 0.052, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 240, 246, ${(0.085 * palette.mobileDim).toFixed(3)})`;
        ctx.fill();
      }

      // Gentle cliffside / hilltop mound grounding the ancient tree at bottom-right
      ctx.beginPath();
      ctx.moveTo(width * 0.66, height + 6);
      ctx.quadraticCurveTo(width * 0.85, height - Math.min(height * 0.085, 68), width + 20, height - Math.min(height * 0.045, 36));
      ctx.lineTo(width + 20, height + 10);
      ctx.closePath();
      ctx.fillStyle = palette.hill;
      ctx.fill();
    }

    function drawBranch(node, x, y, parentAngle, time, windNow, gustNow, palette, blossomQueue) {
      const depthRatio = (node.depth + 1) / (node.maxDepth + 1);
      const elastic = Math.pow(depthRatio, 1.48);
      const localWind = windNow + Math.sin(time * 1.75 + node.phase - node.depth * 0.35) * 0.25;
      const sway = (localWind * 0.11 + gustNow * 0.1) * elastic;
      const angle = parentAngle + node.angleOffset - sway;

      const endX = x + Math.cos(angle) * node.length;
      const endY = y + Math.sin(angle) * node.length;

      const perpAngle = angle - Math.PI / 2;
      const dynamicBend = node.bend - sway * node.length * 0.2;
      const ctrlX = (x + endX) * 0.5 + Math.cos(perpAngle) * dynamicBend;
      const ctrlY = (y + endY) * 0.5 + Math.sin(perpAngle) * dynamicBend;

      const branchAlpha =
        palette.trunkAlpha * (1 - node.depth * 0.075) * palette.mobileDim;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      ctx.strokeStyle = `rgba(${palette.trunk[0]}, ${palette.trunk[1]}, ${palette.trunk[2]}, ${branchAlpha.toFixed(3)})`;
      ctx.lineWidth = node.thickness;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Subtle moonlit edge highlight on main gnarled trunk & boughs
      if (node.depth <= 2) {
        ctx.beginPath();
        ctx.moveTo(x - 1.2, y - 0.8);
        ctx.quadraticCurveTo(ctrlX - 1.2, ctrlY - 0.8, endX - 1, endY - 0.8);
        ctx.strokeStyle = `rgba(${palette.trunkHighlight[0]}, ${palette.trunkHighlight[1]}, ${palette.trunkHighlight[2]}, ${(branchAlpha * 0.32).toFixed(3)})`;
        ctx.lineWidth = Math.max(1, node.thickness * 0.26);
        ctx.stroke();
      }

      // Queue blossom canopy clusters & flowers so they layer softly over the branches
      if (node.blossomClouds.length > 0 || node.flowers.length > 0) {
        blossomQueue.push({
          node,
          x,
          y,
          ctrlX,
          ctrlY,
          endX,
          endY,
          sway,
        });
      }

      if (node.depth >= node.maxDepth - 1) {
        blossomAnchors.push({ x: endX, y: endY });
      }

      for (let i = 0; i < node.children.length; i++) {
        drawBranch(
          node.children[i],
          endX,
          endY,
          angle,
          time,
          windNow,
          gustNow,
          palette,
          blossomQueue
        );
      }
    }

    function drawBlossomCanopy(blossomQueue, time, windNow, gustNow, palette) {
      // Pass 1: Soft billowing pink blossom clouds
      for (let q = 0; q < blossomQueue.length; q++) {
        const item = blossomQueue[q];
        const { node, x, y, ctrlX, ctrlY, endX, endY } = item;

        for (let c = 0; c < node.blossomClouds.length; c++) {
          const cl = node.blossomClouds[c];
          const t = Math.max(0, Math.min(1, cl.t));
          const inv = 1 - t;
          const drift = Math.sin(time * 2.1 + cl.phase) * (2.5 + gustNow * 3.5);
          const cx = inv * inv * x + 2 * inv * t * ctrlX + t * t * endX + cl.ox - drift;
          const cy = inv * inv * y + 2 * inv * t * ctrlY + t * t * endY + cl.oy + Math.cos(time * 1.7 + cl.phase) * 1.5;

          const rgb = palette.petals[cl.colorIdx];
          const alpha = cl.alpha * palette.mobileDim;
          const grad = ctx.createRadialGradient(cx, cy, cl.r * 0.1, cx, cy, cl.r);
          grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(alpha * 1.35).toFixed(3)})`);
          grad.addColorStop(0.65, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(alpha * 0.55).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, cl.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Pass 2: Individual 5-petal peach blossoms fluttering on the canopy
      const centerColor = palette.isDark
        ? `rgba(255, 224, 172, ${(0.45 * palette.mobileDim).toFixed(3)})`
        : `rgba(214, 146, 86, ${(0.38 * palette.mobileDim).toFixed(3)})`;

      for (let q = 0; q < blossomQueue.length; q++) {
        const item = blossomQueue[q];
        const { node, x, y, ctrlX, ctrlY, endX, endY } = item;

        for (let f = 0; f < node.flowers.length; f++) {
          const fl = node.flowers[f];
          const t = Math.max(0, Math.min(1, fl.t));
          const inv = 1 - t;
          const flutter = Math.sin(time * 2.8 + fl.phase + windNow) * (2.2 + gustNow * 3.2);
          const fx = inv * inv * x + 2 * inv * t * ctrlX + t * t * endX + fl.ox - flutter;
          const fy = inv * inv * y + 2 * inv * t * ctrlY + t * t * endY + fl.oy + Math.cos(time * 2.2 + fl.phase) * 1.4;

          const rgb = palette.petals[fl.colorIdx];
          const alpha = fl.alpha * palette.mobileDim;
          drawPeachFlower(
            fx,
            fy,
            fl.size,
            fl.rot + Math.sin(time * 2 + fl.phase) * 0.18,
            `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`,
            centerColor
          );
        }
      }
    }

    function updateAndDrawWindRibbons(dt, time, gustNow, palette) {
      const alpha = (0.045 + gustNow * 0.06) * palette.mobileDim;
      ctx.strokeStyle = `rgba(${palette.ribbon[0]}, ${palette.ribbon[1]}, ${palette.ribbon[2]}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.3;
      ctx.lineCap = 'round';

      for (let i = 0; i < windRibbons.length; i++) {
        const r = windRibbons[i];
        r.x -= (r.speed + gustNow * 105) * dt;
        r.y += r.liftSlope * (r.speed * 0.32) * dt;

        if (r.x + r.length < -50 || r.y < -60) {
          r.x = width + 40 + Math.random() * 140;
          r.y = height * (0.28 + Math.random() * 0.6);
        }

        ctx.beginPath();
        const steps = 16;
        for (let k = 0; k <= steps; k++) {
          const frac = k / steps;
          const px = r.x + frac * r.length;
          const py =
            r.y -
            frac * r.length * r.liftSlope +
            Math.sin(frac * Math.PI * 2 + time * 1.9 + r.phase) * r.amp;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    function updateAndDrawPetals(dt, time, windNow, gustNow, palette) {
      for (let i = 0; i < swirlingPetals.length; i++) {
        const p = swirlingPetals[i];
        p.age += dt;

        const vx = -(p.speedX + windNow * 42 + gustNow * 84) * p.depthScale;
        const swirl = Math.sin(time * p.swirlFreq + p.swirlPhase) * p.swirlAmp;
        const gustLift = p.ascending ? -gustNow * 36 : -gustNow * 10;
        const vy = (p.driftY + swirl + gustLift) * p.depthScale;

        p.x += vx * dt;
        p.y += vy * dt;
        p.rot += (p.rotSpeed - gustNow * 1.5) * dt;
        p.flip += (p.flipSpeed + gustNow * 2.0) * dt;

        if (p.x < -40 || p.y < -50 || p.y > height + 40) {
          swirlingPetals[i] = createSwirlingPetal(true);
          continue;
        }

        const fadeIn = Math.min(1, p.age / 0.7);
        const leftFade = p.x < 100 ? Math.max(0, (p.x + 30) / 130) : 1;
        const topFade = p.y < 70 ? Math.max(0, (p.y + 30) / 100) : 1;
        const alpha = p.baseAlpha * fadeIn * leftFade * topFade * palette.mobileDim;

        const rgb = palette.petals[p.colorIdx];
        const scaleY = 0.34 + 0.66 * Math.abs(Math.cos(p.flip));
        const glowStyle =
          p.luminous && palette.isDark
            ? `rgba(${palette.glow[0]}, ${palette.glow[1]}, ${palette.glow[2]}, ${(alpha * 0.24).toFixed(3)})`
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
        0.54 +
        0.3 * Math.sin(elapsed * 0.52) +
        0.2 * Math.sin(elapsed * 1.24 + 0.7);
      const gustNow = Math.pow(Math.max(0, Math.sin(elapsed * 0.26 + 0.35)), 3) * 0.92;

      // Moonlit twilight halo & hilltop silhouette
      drawSkyAndHill(palette);

      // Ethereal ascending wind ribbons
      updateAndDrawWindRibbons(dt, elapsed, gustNow, palette);

      // Ancient gnarled Peach Tree of Heavenly Wisdom
      if (treeRoot) {
        blossomAnchors = [];
        const blossomQueue = [];
        const baseX = width < 760 ? width * 0.94 : width * 0.90;
        const baseY = height - Math.min(height * 0.03, 22);
        const trunkAngle = -Math.PI / 2 - 0.1;

        drawBranch(
          treeRoot,
          baseX,
          baseY,
          trunkAngle,
          elapsed,
          windNow,
          gustNow,
          palette,
          blossomQueue
        );
        drawBlossomCanopy(blossomQueue, elapsed, windNow, gustNow, palette);
      }

      // Swirling peach blossom petals drifting away on the wind
      updateAndDrawPetals(dt, elapsed, windNow, gustNow, palette);
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rand = mulberry32(20080606);
      const scale = Math.min(Math.max(height * 0.24, 135), 220);
      treeRoot = buildPeachTree(rand, scale);

      initWindRibbons();

      const targetPetals = width < 760 ? 24 : 48;
      if (swirlingPetals.length === 0) {
        for (let i = 0; i < targetPetals; i++) {
          swirlingPetals.push(createSwirlingPetal(false));
        }
      } else if (swirlingPetals.length < targetPetals) {
        while (swirlingPetals.length < targetPetals) {
          swirlingPetals.push(createSwirlingPetal(false));
        }
      } else if (swirlingPetals.length > targetPetals) {
        swirlingPetals.length = targetPetals;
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
