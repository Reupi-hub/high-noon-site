// Shared by home, patch notes and support: the menu (Arabic labels, button on small screens) and the origin carried by the links to the stores.
(() => {
// The stores tell us where an install came from: the campaign of the link that brought the visitor here, else the spot on the site
const from = new URLSearchParams(location.search), utm = (k, or) => (from.get(k) || '').replace(/[^\w.-]/g, '').slice(0, 40) || or;
document.querySelectorAll('a[href*="//play.google.com/"]').forEach(a => {
const spot = a.closest('#sticky') ? 'sticky' : a.closest('.hero') ? 'hero' : a.closest('#notify') ? 'notify' : 'patch_notes', u = new URL(a.href);
u.searchParams.set('referrer', new URLSearchParams({ utm_source: utm('utm_source', 'high-noon.co'), utm_medium: utm('utm_medium', 'website'), utm_campaign: utm('utm_campaign', 'site_' + spot) }).toString());
a.href = u.href;
});
// App Store: same idea with a campaign link (pt = our provider token, the same for every campaign). One "site" campaign only: Apple hides any figure under 5
const ct = [utm('utm_source', ''), utm('utm_campaign', '')].filter(Boolean).join('_').slice(0, 30) || 'site';
document.querySelectorAll('a[href*="//apps.apple.com/"][href*="id6811609069"]').forEach(a => { a.href = 'https://apps.apple.com/app/apple-store/id6811609069?pt=129419333&ct=' + ct + '&mt=8'; });
const nav = document.querySelector('.nav'), btn = document.getElementById('navBtn');
if (!nav || !btn) return;
if (document.documentElement.lang === 'ar') {
const AR = { duel: 'المبارزة', arsenal: 'الترسانة', ranked: 'التصنيف', patch: 'ملاحظات التحديث', support: 'الدعم' };
document.querySelectorAll('[data-nav]').forEach(a => { const s = AR[a.dataset.nav]; if (s) a.textContent = s; });
nav.setAttribute('aria-label', 'القائمة الرئيسية'); btn.setAttribute('aria-label', 'القائمة');
}
// opened from a ?lang= link: keep that language from page to page
const q = new URLSearchParams(location.search).get('lang');
if (q === 'en' || q === 'ar') document.querySelectorAll('[data-nav]').forEach(a => { const u = new URL(a.href); if (u.pathname !== location.pathname) { u.searchParams.set('lang', q); a.href = u.href; } });
const set = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
btn.addEventListener('click', () => set(!nav.classList.contains('open')));
document.addEventListener('click', e => { if (!btn.contains(e.target) && (!e.target.closest('.nav-links') || e.target.closest('a'))) set(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
})();
