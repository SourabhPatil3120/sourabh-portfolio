/* ==========================================================================
   Sourabh Amar Patil — Portfolio
   Interface behaviour: navigation, reveals, tilt, copy, placeholders and the
   3D scene loader. The page still works if this file or WebGL fails.
   ========================================================================== */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/* ------------------------------- Current year ------------------------------ */
document.querySelectorAll('[data-year]').forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});

/* ------------------------------ Header + menu ------------------------------ */
const header = document.querySelector('.site-header');
const nav = document.getElementById('primary-nav');
const navToggle = document.querySelector('.nav-toggle');

function updateHeader() {
  if (!header) return;
  const menuOpen = Boolean(nav && nav.classList.contains('is-open'));
  header.classList.toggle('is-scrolled', window.scrollY > 12 || menuOpen);
}

function setMenu(open) {
  if (!nav || !navToggle) return;
  nav.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  updateHeader();
}

if (nav && navToggle) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    setMenu(!isOpen);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      if (nav.classList.contains('is-open')) setMenu(false);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      navToggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!nav.classList.contains('is-open')) return;
    if (nav.contains(event.target) || navToggle.contains(event.target)) return;
    setMenu(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 920 && nav.classList.contains('is-open')) setMenu(false);
  });
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* ------------------------------ Scroll reveal ------------------------------ */
const revealNodes = document.querySelectorAll('[data-reveal]');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
  );

  revealNodes.forEach((node) => revealObserver.observe(node));
} else {
  revealNodes.forEach((node) => node.classList.add('is-visible'));
}

/* ------------------------- Active navigation section ----------------------- */
const navLinks = Array.from(document.querySelectorAll('.nav__link'));
const trackedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && trackedSections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const link = navLinks.find((item) => item.getAttribute('href') === `#${entry.target.id}`);
        if (!link) return;

        if (entry.isIntersecting) {
          navLinks.forEach((item) => item.removeAttribute('aria-current'));
          link.setAttribute('aria-current', 'location');
        } else if (link.getAttribute('aria-current') === 'location') {
          link.removeAttribute('aria-current');
        }
      });
    },
    { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
  );

  trackedSections.forEach((section) => sectionObserver.observe(section));
}

/* ---------------------------------- Toast ---------------------------------- */
const toast = document.getElementById('toast');
let toastTimer = 0;

function showToast(message) {
  if (!toast) return;
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('is-visible');
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 4600);
}

/* ------------------------- Placeholder links ------------------------------- */
document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target.closest('[data-placeholder]') : null;
  if (!target) return;

  event.preventDefault();
  const placeholder = target.getAttribute('data-placeholder');
  showToast(`Placeholder link: ${placeholder}. Add the real URL in index.html and remove data-placeholder.`);
});

/* -------------------------------- Copy email ------------------------------- */
function legacyCopy(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.top = '-1000px';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  field.setSelectionRange(0, field.value.length);

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch (error) {
    copied = false;
  }

  field.remove();
  return copied;
}

const copyButtons = document.querySelectorAll('[data-copy-email]');
let copyResetTimer = 0;

copyButtons.forEach((button) => {
  button.addEventListener('click', async () => {
    const email = button.getAttribute('data-copy-email') || '';
    const label = button.querySelector('[data-copy-label]');
    let copied = false;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }

    if (!copied) copied = legacyCopy(email);

    if (label) label.textContent = copied ? 'Copied!' : 'Copy failed';
    showToast(copied ? `Email copied: ${email}` : `Could not copy automatically. Email: ${email}`);

    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(() => {
      if (label) label.textContent = 'Copy email';
    }, 2400);
  });
});

/* ------------------------------ Project tilt ------------------------------- */
const tiltCards = Array.from(document.querySelectorAll('[data-tilt]'));
let tiltCleanup = [];

function teardownTilt() {
  tiltCleanup.forEach((cleanup) => cleanup());
  tiltCleanup = [];
}

function setupTilt() {
  teardownTilt();
  if (!finePointer.matches || prefersReducedMotion.matches) return;

  tiltCards.forEach((card) => {
    const host = card.closest('.project-card');
    if (!host) return;

    const onMove = (event) => {
      if (event.pointerType === 'touch') return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const py = clamp((event.clientY - rect.top) / rect.height, 0, 1);

      card.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      host.classList.add('is-tilting');
    };

    const onLeave = () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
      host.classList.remove('is-tilting');
    };

    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointercancel', onLeave);

    tiltCleanup.push(() => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointercancel', onLeave);
      host.classList.remove('is-tilting');
      ['--rx', '--ry', '--mx', '--my'].forEach((property) => card.style.removeProperty(property));
    });
  });
}

setupTilt();

function handlePointerPreferenceChange() {
  setupTilt();
}

if (typeof finePointer.addEventListener === 'function') {
  finePointer.addEventListener('change', handlePointerPreferenceChange);
} else if (typeof finePointer.addListener === 'function') {
  finePointer.addListener(handlePointerPreferenceChange);
}

if (typeof prefersReducedMotion.addEventListener === 'function') {
  prefersReducedMotion.addEventListener('change', handlePointerPreferenceChange);
} else if (typeof prefersReducedMotion.addListener === 'function') {
  prefersReducedMotion.addListener(handlePointerPreferenceChange);
}

/* --------------------------- 3D hero scene loader -------------------------- */
const heroVisual = document.querySelector('[data-hero-visual]');
const heroCanvas = document.getElementById('hero-canvas');
let sceneController = null;
let sceneLoading = false;
let sceneQueued = false;

async function mountHeroScene() {
  if (!heroVisual || !heroCanvas || sceneController || sceneLoading) return;
  if (prefersReducedMotion.matches) return;

  sceneLoading = true;

  try {
    const { initHeroScene } = await import('./hero-scene.js');

    // The preference may have changed while the module was loading.
    if (prefersReducedMotion.matches) return;

    sceneController = initHeroScene({
      canvas: heroCanvas,
      container: heroVisual,
      onReady: () => heroVisual.classList.add('is-3d-ready'),
      onError: () => heroVisual.classList.remove('is-3d-ready'),
    });
  } catch (error) {
    // Import, WebGL or render failure: keep the CSS fallback visible.
    heroVisual.classList.remove('is-3d-ready');
    console.warn('3D hero scene is unavailable. The static fallback stays visible.', error);
  } finally {
    sceneLoading = false;
  }
}

function queueHeroScene() {
  if (!heroVisual || !heroCanvas || sceneController || sceneLoading || sceneQueued) return;
  if (prefersReducedMotion.matches) return;

  sceneQueued = true;
  const start = () => {
    sceneQueued = false;
    mountHeroScene();
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(start, { timeout: 1000 });
  } else {
    window.setTimeout(start, 80);
  }
}

function handleMotionForScene() {
  if (!prefersReducedMotion.matches) queueHeroScene();
  // If motion is reduced after the scene starts, hero-scene.js pauses itself
  // on the reduced-motion media query and leaves a still frame on screen.
}

if (typeof prefersReducedMotion.addEventListener === 'function') {
  prefersReducedMotion.addEventListener('change', handleMotionForScene);
} else if (typeof prefersReducedMotion.addListener === 'function') {
  prefersReducedMotion.addListener(handleMotionForScene);
}

queueHeroScene();
