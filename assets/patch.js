// Patch notes page: EN/AR button, the ammo belt that follows the reading, links that open a folded note.
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const AR = document.documentElement.lang === 'ar';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const langBtn = $('#lang');
if (langBtn) {
const next = AR ? 'en' : 'ar';
langBtn.textContent = AR ? 'EN' : 'عربي';
langBtn.lang = next; langBtn.setAttribute('aria-label', AR ? 'English' : 'العربية');
langBtn.addEventListener('click', () => { try { localStorage.setItem('hn_lang', next); } catch {} const q = new URLSearchParams(location.search); q.set('lang', next); location.href = location.pathname + '?' + q.toString(); });
}

// a link such as /patch-notes/#v3.2.0 unfolds that note
const reveal = () => {
let t = null; try { t = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch {}
if (t && t.matches('details')) { t.open = true; t.scrollIntoView(); }
};
addEventListener('hashchange', reveal); reveal();

const belt = $('.belt ol'), rounds = $$('.round');
if (!belt || !rounds.length) return;
if (AR) $('.belt').setAttribute('aria-label', 'الإصدارات');
const targets = rounds.map(r => document.getElementById(r.getAttribute('href').slice(1)));
let cur = -1, pend = false;
const sync = () => {
pend = false;
let i = 0;
targets.forEach((t, j) => { if (t.getBoundingClientRect().top < innerHeight * .35) i = j; });
if (i === cur) return;
cur = i;
rounds.forEach((r, j) => { r.classList.toggle('on', j === i); if (j === i) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
const c = rounds[i].getBoundingClientRect(), b = belt.getBoundingClientRect();   // keep the live round in the middle of the belt (its own scroll only)
belt.scrollBy({ left: c.left + c.width / 2 - b.left - b.width / 2, top: c.top + c.height / 2 - b.top - b.height / 2, behavior: RM ? 'auto' : 'smooth' });
};
const ask = () => { if (!pend) { pend = true; requestAnimationFrame(sync); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); sync();
})();
