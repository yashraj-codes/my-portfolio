/**
 * script.js – Notebook Portfolio | Page-Turn Animation
 * =====================================================
 * HOW IT WORKS:
 *   - Only ONE page is visible at a time (the current page).
 *   - When "Turn Page" is clicked, we animate a flip:
 *       1. Current page rotates from 0 → -90deg (folds away, left half of flip)
 *       2. At exactly 90deg (invisible edge-on), we swap content
 *       3. New page rotates from 90deg → 0 (unfolds into view, right half)
 *   - This gives a real, smooth paper-turn effect with NO bleed-through.
 *   - Only the .notebook element needs perspective (set in CSS on .notebook).
 */

/* ── STATE ── */
let currentPage  = 1;
const TOTAL_PAGES = 4;
let isAnimating   = false;

/* Half-flip duration in ms — total flip = HALF * 2 */
const HALF = 350;

/* ── HELPERS ── */
function getPage(n) {
  return document.getElementById('page-' + n);
}
function getDots() {
  return document.querySelectorAll('.page-indicator .dot');
}

/* ── UPDATE DOTS ── */
function updateDots(n) {
  getDots().forEach(dot => {
    dot.classList.toggle('active', parseInt(dot.dataset.page) === n);
  });
}

/* ── SHOW ONLY ONE PAGE ──
   Hides all pages, then shows only the target one instantly (no animation).
   Used at startup and after animation completes. */
function showPage(n) {
  for (let i = 1; i <= TOTAL_PAGES; i++) {
    const p = getPage(i);
    if (p) {
      p.style.display    = (i === n) ? 'block' : 'none';
      p.style.transform  = 'rotateY(0deg)';
      p.style.opacity    = '1';
    }
  }
}

/* ── CORE FLIP ANIMATION ──
   Animates a fold-out from currentPage to targetPage.
   direction: 'forward' or 'backward' */
function flipToPage(targetPage) {
  if (isAnimating)                      return;
  if (targetPage === currentPage)        return;
  if (targetPage < 1 || targetPage > TOTAL_PAGES) return;

  isAnimating = true;

  const direction  = targetPage > currentPage ? 'forward' : 'backward';
  const leaving    = getPage(currentPage);
  const arriving   = getPage(targetPage);

  /* Direction decides which way the pages rotate.
     Forward:  leaving folds LEFT  (0 → -90),  arriving unfolds from RIGHT (90 → 0)
     Backward: leaving folds RIGHT (0 → +90),  arriving unfolds from LEFT (-90 → 0) */
  const leaveAngle  = direction === 'forward' ? '-90deg' : '90deg';
  const arriveStart = direction === 'forward' ?  '90deg' : '-90deg';

  /* Make sure arriving page is hidden and positioned correctly to start */
  arriving.style.display   = 'block';
  arriving.style.transform = 'rotateY(' + arriveStart + ')';
  arriving.style.opacity   = '0';
  arriving.style.transition = 'none';   /* snap to start position instantly */

  /* ── PHASE 1: Fold the LEAVING page away ── */
  leaving.style.transition = 'transform ' + HALF + 'ms ease-in, opacity ' + HALF + 'ms ease-in';
  /* Small timeout so browser registers the transition property before we change transform */
  setTimeout(() => {
    leaving.style.transform = 'rotateY(' + leaveAngle + ')';
    leaving.style.opacity   = '0';
  }, 20);

  /* ── PHASE 2: At the halfway point, unfold the ARRIVING page ── */
  setTimeout(() => {
    arriving.style.transition = 'transform ' + HALF + 'ms ease-out, opacity ' + HALF + 'ms ease-out';
    arriving.style.transform  = 'rotateY(0deg)';
    arriving.style.opacity    = '1';
  }, HALF + 20);

  /* ── PHASE 3: Cleanup after full animation ── */
  setTimeout(() => {
    currentPage = targetPage;
    /* Hide all pages except the new current one (clean state) */
    showPage(currentPage);
    updateDots(currentPage);
    isAnimating = false;
  }, HALF * 2 + 60);
}

/* ── BIND NAV BUTTONS ── */
function bindNavButtons() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      flipToPage(parseInt(btn.dataset.target));
    });
  });
}

/* ── BIND DOTS ── */
function bindDots() {
  getDots().forEach(dot => {
    dot.addEventListener('click', () => {
      flipToPage(parseInt(dot.dataset.page));
    });
  });
}

/* ── KEYBOARD NAVIGATION ── */
function bindKeyboard() {
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      flipToPage(currentPage + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      flipToPage(currentPage - 1);
    }
  });
}

/* ── SWIPE SUPPORT (mobile) ── */
function bindSwipe() {
  let startX = 0;
  document.addEventListener('touchstart', e => {
    startX = e.changedTouches[0].clientX;
  }, { passive: true });
  document.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      flipToPage(diff > 0 ? currentPage + 1 : currentPage - 1);
    }
  }, { passive: true });
}

/* ── INIT ── */
function init() {
  /* Show only page 1 at start, hide all others */
  showPage(1);
  updateDots(1);
  bindNavButtons();
  bindDots();
  bindKeyboard();
  bindSwipe();
}

document.addEventListener('DOMContentLoaded', init);
