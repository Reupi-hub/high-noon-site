// Language pick, run before first paint: ?lang=ar|en > saved choice (EN/AR button) > first browser language ("ar" prefix).
// Sets <html lang dir> so the RTL stylesheet applies at once; landing.js then swaps the strings. No geolocation, no third party.
// A visitor who turned the Meta Pixel off on high-noon.co keeps that choice here: the old domain passes it on as ?hn_ads=0
// (localStorage does not follow a change of domain). Saved in the format of consent.js, which runs after this file.
(() => {
const u = new URL(location.href);
if (u.searchParams.get('hn_ads') !== '0') return;
try { localStorage.setItem('hn_consent', JSON.stringify({ v: 1, ads: false, t: Date.now() })); } catch {}
u.searchParams.delete('hn_ads'); history.replaceState(history.state, '', u);
})();
(() => {
const L = ['en', 'ar'], q = new URLSearchParams(location.search).get('lang');
let lang = L.includes(q) ? q : null;
if (!lang) { try { const s = localStorage.getItem('hn_lang'); if (L.includes(s)) lang = s; } catch {} }
if (!lang) { const first = (navigator.languages && navigator.languages[0]) || navigator.language || ''; lang = /^ar(-|_|$)/i.test(first) ? 'ar' : 'en'; }   // first preferred language only: a secondary Arabic entry must not flip the page
const d = document.documentElement;
d.lang = lang; d.dir = lang === 'ar' ? 'rtl' : 'ltr';
// ?lang=en and ?lang=ar are the addresses given to search engines (hreflang): each one is its own canonical
const c = document.querySelector('link[rel="canonical"]'); if (L.includes(q) && c) c.href += '?lang=' + q;
if (lang === 'ar') {
// per-page Arabic title / description come from data-title-ar / data-desc-ar on the <script> tag (beta.html); the landing keeps the defaults
const me = document.currentScript, ds = (me && me.dataset) || {};
const title = ds.titleAr || 'High Noon — متوفر الآن على App Store و Google Play';
const desc = ds.descAr || 'High Noon — مبارزات غربية 1 ضد 1. اسحب أسرع، عِش أطول. متوفر الآن مجاناً على iOS و Android.';
const set = (sel, v) => { const m = document.querySelector(sel); if (m) m.content = v; };
document.title = title;
set('meta[name="description"]', desc);
set('meta[property="og:title"]', title);
set('meta[property="og:description"]', desc.replace(/^High Noon — /, ''));
// fetch the Arabic text font right away instead of waiting for the first Arabic line to be laid out
if (me) { const p = document.createElement('link'); p.rel = 'preload'; p.as = 'font'; p.type = 'font/woff2'; p.crossOrigin = ''; p.href = new URL('fonts/cairo-400-700-arabic.woff2', me.src).href; document.head.appendChild(p); }
}
})();
