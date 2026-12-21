import './style.css';
import {
  FLAVORS,
  computeCountdown,
  getAdjacentFlavor,
  resolveFlavorFromPath,
  type FlavorSlug,
} from './core/flavors';
import { fizzAudio } from './core/audio';
import { CardDotAnimator, FLAVOR_CARD_VARIANTS, type CardDotVariant } from './core/cardDots';
import { createBeverageStage, type StageController } from './three/scene';

const root = document.documentElement;
const body = document.body;

const canvas = document.getElementById('webgl-stage') as HTMLCanvasElement;
const headingEl = document.getElementById('flavor-heading')!;
const taglineEl = document.getElementById('flavor-tagline')!;
const volumeEl = document.getElementById('hero-volume')!;
const statusEl = document.getElementById('hero-status')!;
const fallbackNameEl = document.getElementById('fallback-name')!;
const storyContainer = document.getElementById('story-container')!;
const countdownEl = document.getElementById('hero-countdown')!;
const specVolumeEl = document.getElementById('spec-volume')!;
const specTempEl = document.getElementById('spec-temp')!;
const specProfileEl = document.getElementById('spec-profile')!;
const specFizzEl = document.getElementById('spec-fizz')!;
const faviconEl = document.getElementById('favicon-link') as HTMLLinkElement | null;
const themeMetaEl = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
const soundBtn = document.getElementById('sound-toggle-btn') as HTMLButtonElement;
const headerFizzBtn = document.getElementById('header-fizz-btn') as HTMLButtonElement;
const exploreBtn = document.getElementById('explore-story-btn') as HTMLButtonElement;
const dockWrapper = document.getElementById('dock-wrapper')!;
const dockToggleBtn = document.getElementById('dock-toggle-btn') as HTMLButtonElement;
const hintEl = document.getElementById('interaction-hint')!;

let activeFlavor: FlavorSlug = resolveFlavorFromPath(window.location.pathname);
let countdownTimer: number | null = null;
let dockCollapsed = false;

function updateFavicon(letter: string, bg: string, fg: string): void {
  if (!faviconEl) return;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${bg}"/><text x="32" y="46" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="40" fill="${fg}">${letter}</text></svg>`;
  faviconEl.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const cardDotAnimator = new CardDotAnimator();

function renderStoryChapters(slug: FlavorSlug): void {
  const cfg = FLAVORS[slug];
  storyContainer.innerHTML = '';
  const variantTrio = FLAVOR_CARD_VARIANTS[slug] ?? FLAVOR_CARD_VARIANTS.original;
  const mountedCards: Array<{ cardEl: HTMLElement; canvas: HTMLCanvasElement; variant: CardDotVariant }> = [];

  cfg.story.forEach((ch, idx) => {
    const row = document.createElement('div');
    row.className = `story-row align-${ch.align}`;

    const variant: CardDotVariant = variantTrio[idx % variantTrio.length];
    const article = document.createElement('article');
    article.className = `story-card story-card-${variant}`;

    const artCanvas = document.createElement('canvas');
    artCanvas.className = 'story-card-canvas';
    artCanvas.setAttribute('aria-hidden', 'true');

    const scrim = document.createElement('div');
    scrim.className = 'story-card-scrim';
    scrim.setAttribute('aria-hidden', 'true');

    const content = document.createElement('div');
    content.className = 'story-card-content';

    const meta = document.createElement('p');
    meta.className = 'story-meta';
    const numSpan = document.createElement('span');
    numSpan.className = 'story-num';
    numSpan.textContent = ch.index;
    const sep = document.createElement('span');
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '·';
    const lblSpan = document.createElement('span');
    lblSpan.textContent = ch.label;
    meta.append(numSpan, sep, lblSpan);

    const h2 = document.createElement('h2');
    h2.className = 'story-heading';
    h2.textContent = ch.heading;

    const p = document.createElement('p');
    p.className = 'story-body';
    p.textContent = ch.body;

    const detail = document.createElement('div');
    detail.className = 'story-detail';
    const dLbl = document.createElement('span');
    dLbl.className = 'story-detail-lbl';
    dLbl.textContent = ch.detailLabel;
    const dVal = document.createElement('span');
    dVal.className = 'story-detail-val';
    dVal.textContent = ch.detailValue;
    detail.append(dLbl, dVal);

    content.append(meta, h2, p, detail);
    article.append(artCanvas, scrim, content);
    row.appendChild(article);
    storyContainer.appendChild(row);

    mountedCards.push({ cardEl: article, canvas: artCanvas, variant });
  });

  cardDotAnimator.setFlavor(slug);
  cardDotAnimator.mount(mountedCards);
}

function updateCountdownUI(slug: FlavorSlug): void {
  if (countdownTimer !== null) {
    window.clearInterval(countdownTimer);
    countdownTimer = null;
  }

  const cfg = FLAVORS[slug];
  const tick = () => {
    const res = computeCountdown(cfg.launchDate, Date.now());
    if (!res.active) {
      countdownEl.hidden = true;
      statusEl.textContent = res.expired ? 'Out now' : cfg.statusLabel;
      return;
    }
    countdownEl.hidden = false;
    statusEl.textContent = 'Launching in';
    const d = countdownEl.querySelector('[data-unit="d"]');
    const h = countdownEl.querySelector('[data-unit="h"]');
    const m = countdownEl.querySelector('[data-unit="m"]');
    const s = countdownEl.querySelector('[data-unit="s"]');
    if (d) d.textContent = res.days;
    if (h) h.textContent = res.hours;
    if (m) m.textContent = res.minutes;
    if (s) s.textContent = res.seconds;
  };

  tick();
  if (cfg.launchDate.trim()) {
    countdownTimer = window.setInterval(tick, 1000);
  }
}

function applyFlavorUI(slug: FlavorSlug, pushHistory: boolean): void {
  const cfg = FLAVORS[slug];
  activeFlavor = slug;

  // CSS Custom Properties & dataset attributes
  root.setAttribute('data-product', slug);
  root.style.setProperty('--ink', cfg.ink);
  root.style.setProperty('--ink-soft', cfg.inkSoft);
  root.style.setProperty('--accent', cfg.accent);
  root.style.setProperty('--accent-text', cfg.accentText);
  root.style.setProperty('--page-bg', cfg.pageBg);
  root.style.setProperty('--surface', cfg.surface);
  root.style.setProperty('--surface-ink', cfg.surfaceInk);
  root.style.setProperty('--surface-ink-soft', cfg.surfaceInkSoft);
  root.style.setProperty('--surface-border', cfg.surfaceBorder);
  root.style.setProperty('--backdrop', cfg.backdropGradient);
  root.style.setProperty('--name-style', cfg.nameStyle);
  root.style.setProperty('--name-case', cfg.nameCase);
  body.setAttribute('data-flavor', slug);

  // Cross-fade radial backdrop layer
  document.querySelectorAll<HTMLElement>('.backdrop-layer').forEach((layer) => {
    layer.classList.toggle('is-active', layer.dataset.backdrop === slug);
  });

  // Update URL without full page reload
  if (pushHistory) {
    const targetPath = `/${slug}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ flavor: slug }, '', targetPath);
    }
  }

  // Document title, theme-color, favicon
  document.title = `STEAM ${cfg.name} | 400 ml Energy Drink`;
  if (themeMetaEl) themeMetaEl.setAttribute('content', cfg.themeColor);
  updateFavicon(cfg.iconLetter, cfg.iconBg, cfg.iconFg);

  // Hero display lockup (accent second word on Cola Boost)
  headingEl.textContent = '';
  cfg.words.forEach((word, idx) => {
    const span = document.createElement('span');
    span.textContent = idx > 0 ? ` ${word}` : word;
    if (idx > 0) span.className = 'word-accent';
    headingEl.appendChild(span);
  });

  taglineEl.textContent = cfg.tagline;
  volumeEl.textContent = cfg.specs.volume;
  fallbackNameEl.textContent = cfg.name;

  // Serving & Nutrition specs
  specVolumeEl.textContent = cfg.specs.volume;
  specTempEl.textContent = cfg.specs.energy;
  specProfileEl.textContent = cfg.specs.caffeine;
  specFizzEl.textContent = cfg.specs.keyBoost;

  // Story chapters & optional countdown
  renderStoryChapters(slug);
  updateCountdownUI(slug);

  // Active nav & tab states
  document.querySelectorAll<HTMLButtonElement>('[data-flavor-select]').forEach((btn) => {
    const match = btn.dataset.flavorSelect === slug;
    btn.classList.toggle('is-active', match);
    btn.setAttribute('aria-selected', match ? 'true' : 'false');
  });

  document.querySelectorAll<HTMLAnchorElement>('[data-flavor-link]').forEach((link) => {
    const match = link.dataset.flavorLink === slug;
    link.classList.toggle('is-active', match);
    if (match) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

// Initialize unified Three.js stage
const stage: StageController = createBeverageStage(canvas, activeFlavor, {
  onFizzBurst: (count) => {
    body.setAttribute('data-fizz-count', String(count));
    if (hintEl) hintEl.textContent = `Fizz burst ×${count}`;
  },
  onScrollProgress: (progress) => {
    body.setAttribute('data-scroll-progress', progress.toFixed(2));
  },
  onWebGLFallback: () => {
    root.classList.add('webgl-fallback');
  },
});

if (stage.isFallback()) {
  root.classList.add('webgl-fallback');
}

// Apply initial DOM state matching URL path without adding extra history entry
applyFlavorUI(activeFlavor, false);
stage.setFlavor(activeFlavor, false);

function selectFlavor(slug: FlavorSlug, animate = true): void {
  if (slug === activeFlavor && animate) {
    stage.triggerFizzBurst(window.innerWidth * 0.56, window.innerHeight * 0.45, 1.0);
    return;
  }
  applyFlavorUI(slug, true);
  stage.setFlavor(slug, animate);
}

// Wire flavor selector buttons in the dock
document.querySelectorAll<HTMLButtonElement>('[data-flavor-select]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const slug = btn.dataset.flavorSelect as FlavorSlug;
    if (slug && FLAVORS[slug]) {
      selectFlavor(slug, true);
    }
  });
});

// Wire header/footer flavor links to SPA navigation
document.querySelectorAll<HTMLAnchorElement>('[data-flavor-link], [data-nav-home]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const slug = (link.dataset.flavorLink || 'burst') as FlavorSlug;
    e.preventDefault();
    selectFlavor(slug, true);
    if (window.scrollY > 120) {
      stage.scrollToSection('#hero');
    }
  });
});

// Wire smooth scroll links
document.querySelectorAll<HTMLAnchorElement>('[data-scroll-link]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const target = link.dataset.scrollLink;
    if (!target) return;
    e.preventDefault();
    stage.scrollToSection(target);
  });
});

exploreBtn.addEventListener('click', () => {
  stage.scrollToSection('#story-container');
});

headerFizzBtn.addEventListener('click', () => {
  stage.triggerFizzBurst(window.innerWidth * 0.56, window.innerHeight * 0.45, 1.25);
});

soundBtn.addEventListener('click', () => {
  const on = fizzAudio.toggle();
  soundBtn.textContent = on ? 'Audio On' : 'Muted';
  soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  soundBtn.classList.toggle('is-on', on);
});

function setDockCollapsed(next: boolean): void {
  dockCollapsed = next;
  dockWrapper.classList.toggle('is-collapsed', next);
  dockToggleBtn.setAttribute('aria-expanded', next ? 'false' : 'true');
  dockToggleBtn.textContent = next ? 'Show Controls' : 'Hide Controls';
}

dockToggleBtn.addEventListener('click', () => {
  setDockCollapsed(!dockCollapsed);
});

// Keyboard shortcuts: Left/Right cycle flavors, Space triggers fizz, H toggles dock
window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  if (e.key === 'ArrowRight') {
    selectFlavor(getAdjacentFlavor(activeFlavor, 1), true);
  } else if (e.key === 'ArrowLeft') {
    selectFlavor(getAdjacentFlavor(activeFlavor, -1), true);
  } else if (e.key === 'h' || e.key === 'H') {
    setDockCollapsed(!dockCollapsed);
  } else if (e.key === ' ' && e.target === document.body) {
    e.preventDefault();
    stage.triggerFizzBurst(window.innerWidth * 0.56, window.innerHeight * 0.45, 1.15);
  }
});

// Browser back / forward buttons keep URL, UI, and 3D stage in sync
window.addEventListener('popstate', () => {
  const slug = resolveFlavorFromPath(window.location.pathname);
  applyFlavorUI(slug, false);
  stage.setFlavor(slug, true);
});
