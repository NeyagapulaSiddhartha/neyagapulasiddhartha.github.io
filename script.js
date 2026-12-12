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
})();
