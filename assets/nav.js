// Site menu (home, patch notes, support): Arabic labels + the button that opens it on small screens.
(() => {
const nav = document.querySelector('.nav'), btn = document.getElementById('navBtn');
if (!nav || !btn) return;
if (document.documentElement.lang === 'ar') {
const AR = { duel: 'المبارزة', arsenal: 'الترسانة', ranked: 'التصنيف', patch: 'ملاحظات التحديث', support: 'الدعم' };
document.querySelectorAll('[data-nav]').forEach(a => { const s = AR[a.dataset.nav]; if (s) a.textContent = s; });
nav.setAttribute('aria-label', 'القائمة الرئيسية'); btn.setAttribute('aria-label', 'القائمة');
}
const set = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
btn.addEventListener('click', () => set(!nav.classList.contains('open')));
document.addEventListener('click', e => { if (!btn.contains(e.target) && (!e.target.closest('.nav-links') || e.target.closest('a'))) set(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
})();
