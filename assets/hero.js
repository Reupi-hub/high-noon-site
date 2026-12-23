// Landing hero: Arabic strings + viewport fit, applied while the page is being parsed, before the first paint, so nothing jumps.
// Loaded in <head> after the stylesheets (styles are ready when the body is parsed); <hn-fit> sits right after the hero and starts it.
(() => {
const AR = { ribbon: 'متوفر الآن', hero_tag: '★ اسحب أسرع · عِش أطول ★', get_on: 'حمّله من', hero_note: 'إنها الظهيرة. اسحب.' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const start = () => {
const wrap = document.querySelector('.hero-wrap'); if (!wrap) return;
const $ = s => wrap.querySelector(s), hero = $('.hero'), posse = $('.posse'), sun = $('.sun'), mark = $('.wordmark'), langBtn = $('#lang');
if (document.documentElement.lang === 'ar') {
wrap.querySelectorAll('[data-i18n]').forEach(el => { const s = AR[el.dataset.i18n]; if (s) el.textContent = s; });
if (langBtn) { langBtn.textContent = 'EN'; langBtn.lang = 'en'; langBtn.setAttribute('aria-label', 'EN, English'); }
}

// hero sunset: scroll progress drives the sun (noon -> behind the town) and the sky colour
let range = 1, ticking = false, baseW = 0, baseH = 0;
// Viewport is measured once per orientation (never on the resize events fired when the mobile
// address bar collapses during scroll), so the hero layout and the sun's course stay frozen.
const measure = () => {
baseW = innerWidth; baseH = document.documentElement.clientHeight;
hero.style.setProperty('--svh', baseH + 'px');   // freeze the viewport height: in-app browsers resize the viewport while scrolling
};
const fitContent = () => {
hero.classList.toggle('compact', baseH < 720);
hero.classList.toggle('tiny', baseH < 600);
// the stores must clear the sticky bar: if the hero content still overflows the screen, step down a size (offsetHeight ignores the entrance transforms)
posse.style.minHeight = '';
const over = () => hero.offsetHeight - baseH;
const trim = floor => { const o = over(); if (o > 0.5) posse.style.minHeight = Math.max(floor, posse.offsetHeight - o) + 'px'; };   // less scenery height, never under the floor
if (over() > 0.5) hero.classList.add('compact');
trim(130);
if (over() > 0.5) hero.classList.add('tiny');
trim(90);
};
const topIn = el => { let y = 0; for (; el && el !== hero; el = el.offsetParent) y += el.offsetTop; return y; };   // layout position: ignores the entrance transforms
const update = () => { ticking = false; hero.style.setProperty('--p', clamp(scrollY / range, 0, 1).toFixed(4)); };
const layout = () => {
range = Math.round(baseH * .55);               // scroll distance over which the sunset plays
wrap.style.height = (hero.offsetHeight + range) + 'px';
// noon: sun centred on the wordmark at the very top; sunset: sunk behind the town, just above the ground line
const startCenter = Math.round(topIn(mark) - topIn(posse) + mark.offsetHeight / 2);
const endCenter = Math.round(posse.offsetHeight * .86);
hero.style.setProperty('--sun-start', (startCenter - sun.offsetHeight / 2) + 'px');
hero.style.setProperty('--sun-travel', (endCenter - startCenter) + 'px');
update();
};
const refitContent = () => { fitContent(); layout(); };   // same viewport, content height may have changed
const refit = () => { measure(); refitContent(); };
refit();
hero.classList.add('fit');   // sized: landing.css can show it
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
addEventListener('resize', () => { if (innerWidth !== baseW) refit(); });
addEventListener('orientationchange', () => setTimeout(refit, 350));
if ('ResizeObserver' in window) new ResizeObserver(layout).observe(hero);
addEventListener('load', () => { refitContent(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(refitContent); });   // safety net: the hero line heights are fixed in landing.css, so the fonts should change nothing
};

if (window.customElements) customElements.define('hn-fit', class extends HTMLElement { connectedCallback() { if (!this.done) { this.done = true; start(); } } });
else document.addEventListener('DOMContentLoaded', start);
})();
