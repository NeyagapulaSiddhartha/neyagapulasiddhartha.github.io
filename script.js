(function () {
  'use strict';

  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');

  function syncThemeLabel() {
    if (!toggleBtn) return;
    const isDark = root.getAttribute('data-theme') === 'dark';
    toggleBtn.textContent = isDark ? 'light' : 'dark';
  }

  syncThemeLabel();

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      syncThemeLabel();
    });
  }

  // Inline abstract / bibtex disclosures
  document.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-toggle'));
      if (!target) return;

      const isOpen = !target.hidden;
      const pub = btn.closest('.pub');
      if (pub && !isOpen) {
        pub.querySelectorAll('.disclosure').forEach((el) => {
          el.hidden = true;
        });
        pub.querySelectorAll('[data-toggle]').forEach((b) => {
          b.setAttribute('aria-expanded', 'false');
        });
      }

      target.hidden = isOpen;
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // Copy BibTeX
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = document.getElementById(btn.getAttribute('data-copy'));
      if (!code) return;
      const text = code.textContent.trim();
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        const prev = btn.textContent;
        btn.textContent = 'copied';
        setTimeout(() => {
          btn.textContent = prev;
        }, 1500);
      } catch (_) {
        btn.textContent = 'failed';
      }
    });
  });
})();
