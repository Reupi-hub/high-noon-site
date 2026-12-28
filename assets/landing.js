(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const px = (...a) => window.hnTrack && window.hnTrack(...a);   // Meta Pixel event, sent only after consent (consent.js)
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// i18n — <html lang dir> is set by lang.js before first paint; here we swap the strings (HTML stays English = fallback). The hero's own strings are in hero.js.
// Brand, store names, town signs and gun names stay in Latin. Arabic copy reviewed by: (pending native review).
const LANG = document.documentElement.lang === 'ar' ? 'ar' : 'en';
const AR = {
ribbon: 'متوفر الآن', get_on: 'حمّله من', download: 'حمّل',
duel_k: 'ما ينتظرك', duel_h: 'بارِز.<br>اكسب.<br>تسلّق.',
beat1_h: 'بارِز العالم كلّه.', beat1_p: 'مبارزات 1 ضد 1 مع خارجين عن القانون من كل مكان. اربح الذهب والغنائم وارتقِ في التصنيف.',
streak: 'أيام متتالية', beat2_h: 'مكافآت يومية.', beat2_p: 'تحديات جديدة كل يوم. فوّت يوماً واحداً وتخسر سلسلتك.',
exclusive: 'حصري', beat3_h: 'تذكرة المعركة.', beat3_p: 'سكنات وأسلحة لن تجدها في المتجر.',
arsenal_k: 'الترسانة', arsenal_h: 'اختر سلاحك.', arsenal_p: 'ثلاثة أسلحة عند الإطلاق. ثلاثة طلاءات. والمزيد في الطريق.',
steel: 'فولاذ', silver: 'فضة', gold: 'ذهب',
gun1_p: 'متوازن. موثوق. الكلاسيكي.', gun2_p: 'خفيف. سريع. لا يخطئ.', gun3_p: 'بطيء. صاخب. لا فرصة ثانية.',
tease_h: 'مجهول', tease_p: 'معلّق على الجدار. ليس للبيع. ليس بعد.', tease_fin: 'المزيد من الأسلحة قادم',
ranked_k: 'التصنيف · المواسم', ranked_h: 'تسلّق السلّم.', ranked_p: 'كل مبارزة تحرّك مكافأتك. وكل موسم يتوّج أساطير جديدة.',
season: 'الموسم الأول', top_guns: 'أفضل المسلّحين', gunslinger: 'المبارز', reward: 'المكافأة', you: 'أنت',
board_foot: 'اربح تأخذ نقاط مكافأة. اخسر تُعِد بعضها. المواسم تُصفّر اللوحة، لا أسطورتك.',
rookie: 'مبتدئ', vagabond: 'متشرّد', outlaw: 'طريد', marshal: 'مارشال', legend: 'أسطورة',
wanted: '★ مطلوب ★', you_h: 'أنت.', poster_p: 'High Noon متوفر الآن. تريد الأخبار؟ مواسم وسكنات وأحداث جديدة. بلا إزعاج.',
keep_posted: 'أبقني على اطلاع', email_aria: 'البريد الإلكتروني', fine: 'مجاناً على App Store و Google Play',
done: 'وصلت البرقية.<br>نراك في الشارع.', done_confirm: 'أُرسلت البرقية.<br>أكّدها من بريدك.',
mail_note: 'الأخبار عبر البريد الإلكتروني. يمكنك إلغاء الاشتراك في أي وقت. <a href="/privacy/">سياسة الخصوصية</a>',
err_email: 'تحقّق من عنوان بريدك الإلكتروني.', err_refused: 'لم يُقبل هذا العنوان. جرّب عنواناً آخر.', err_network: 'تعذّر الوصول إلى التلغراف. حاول مجدداً.',
discord: 'أو انضم إلى الفرقة على Discord ←',
draw_k: 'أثبت ذلك', draw_h: 'ما مدى سرعة سحبك؟', draw_p: 'اضغط عندما يرنّ الجرس. ليس قبله.',
round_one: 'الجولة الأولى', ready: 'مستعد؟', tap_saddle: 'اضغط للاستعداد', saddle_up: 'استعد', your_best: 'أفضل وقت لك', arena_aria: 'اختبار سرعة رد الفعل',
hold: 'انتظر…', wait_bell: 'انتظر الجرس', draw_now: 'اسحب!', too_early: 'مبكّر جداً', bang: 'طاخ.', early_sub: 'سحبت قبل الجرس. اضغط للمحاولة مجدداً',
round_n: 'الجولة {n} — اضغط للسحب مجدداً', no_draws: 'لا سحبات بعد. استعد.',
r_legend: 'أسطورة', r_gunslinger: 'مبارز', r_deputy: 'نائب الشريف', r_greenhorn: 'مبتدئ', r_tumbleweed: 'سلحفاة',
privacy: 'سياسة الخصوصية', cookies: 'إعدادات ملفات الارتباط', legal: 'الإشعار القانوني',
copy: '<span dir="ltr">© 2026 LEMON TREE.</span> علامتا App Store و Google Play التجاريتان مملوكتان لأصحابهما.'
};
const tr = (k, en) => (LANG === 'ar' && AR[k] != null) ? AR[k] : en;
if (LANG === 'ar') {
$$('[data-i18n]').forEach(el => { const s = AR[el.dataset.i18n]; if (s == null) return; /<[a-z]/i.test(s) ? el.innerHTML = s : el.textContent = s; });
$$('[data-i18n-aria]').forEach(el => { const s = AR[el.dataset.i18nAria]; if (s) el.setAttribute('aria-label', s); });
}
// EN / AR button: shows the other language, remembers the choice, reloads on the explicit ?lang= URL
const langBtn = $('#lang');
if (langBtn) {
const next = LANG === 'ar' ? 'en' : 'ar';   // hero.js already set the label; repeated here in case it did not load
langBtn.textContent = next === 'ar' ? 'عربي' : 'EN'; langBtn.lang = next;
langBtn.addEventListener('click', () => { try { localStorage.setItem('hn_lang', next); } catch {} const q = new URLSearchParams(location.search); q.set('lang', next); location.search = q.toString(); });
}

// anchors
$$('a[href^="#"]:not([data-consent-open])').forEach(a => a.addEventListener('click', e => {
const h = a.getAttribute('href'); if (!h || h[0] !== '#' || h.length < 2) return;   // re-read at click time: launch day swaps some hrefs to store links
const t = $(h); if (!t) return; e.preventDefault();
window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 8, behavior: RM ? 'auto' : 'smooth' });
}));

// scroll reveal
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
$$('.reveal').forEach(el => io.observe(el));

// count-up
function countTo(el, to, dur = 1400, fmt = v => Math.round(v)) {
const from = +el.dataset.from || 0, t0 = performance.now();
const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
requestAnimationFrame(step);
}
const cio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; cio.unobserve(e.target); const el = e.target; setTimeout(() => countTo(el, +el.dataset.count, 1300, v => (el.dataset.prefix || '') + Math.round(v)), 500); }), { threshold: .6 });
$$('[data-count]:not(.elo)').forEach(el => cio.observe(el));

// weapon finish tabs
const finishBtns = $$('.finish button'), guns = $$('.gun'), realGuns = guns.filter(g => g.dataset.gun);
const fin = { '': tr('steel', 'Steel'), '-silver': tr('silver', 'Silver'), '-gold': tr('gold', 'Gold') };
// the other finishes are fetched only when the visitor gets near the arsenal, not with the first screen
const arsenal = $('#arsenal');
if (arsenal) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); Object.keys(fin).forEach(f => realGuns.forEach(g => { const i = new Image(); i.src = `assets/weapons/${g.dataset.gun}${f}.webp`; })); }, { rootMargin: '600px 0px' }).observe(arsenal);
finishBtns.forEach(b => b.addEventListener('click', () => {
finishBtns.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
const f = b.dataset.finish;
realGuns.forEach(g => {
g.dataset.finish = f; g.classList.remove('swap'); void g.offsetWidth;
$('img', g).src = `assets/weapons/${g.dataset.gun}${f}.webp`; $('.fin', g).textContent = fin[f]; g.classList.add('swap');
});
}));

// carousel: dots + mouse drag with inertia + snap
const track = $('.guns'), dots = $$('.guns-hint i');
if (track && dots.length) {
const centerOf = g => g.offsetLeft - (track.clientWidth - g.offsetWidth) / 2;
const goTo = (j, smooth = true) => track.scrollTo({ left: centerOf(guns[clamp(j, 0, guns.length - 1)]), behavior: smooth && !RM ? 'smooth' : 'auto' });
const nearest = x => guns.reduce((b, g, j) => Math.abs(centerOf(g) - x) < Math.abs(centerOf(guns[b]) - x) ? j : b, 0);
let cur = 0, pend = false;
const sync = () => { pend = false; const i = nearest(track.scrollLeft); if (i === cur) return; cur = i; dots.forEach((d, j) => d.classList.toggle('on', j === i)); guns.forEach((g, j) => g.classList.toggle('off', j !== i)); };
track.addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(sync); } }, { passive: true });   // one update per frame, only when the active card changes
guns.forEach((g, j) => g.classList.toggle('off', j !== 0));
dots.forEach((d, j) => d.addEventListener('click', () => goTo(j)));
let drag = null;
track.addEventListener('pointerdown', e => {
if (e.pointerType !== 'mouse') return;
drag = { x: e.clientX, sl: track.scrollLeft, v: 0, last: e.clientX, t: performance.now(), moved: false };
track.classList.add('grab'); track.setPointerCapture(e.pointerId);
});
track.addEventListener('pointermove', e => {
if (!drag) return;
const now = performance.now(), dt = Math.max(1, now - drag.t);
drag.v = drag.v * .6 + ((e.clientX - drag.last) / dt) * .4; drag.last = e.clientX; drag.t = now;
const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true;
track.scrollLeft = drag.sl - dx;
});
const end = () => {
if (!drag) return;
const projected = track.scrollLeft - drag.v * 180;
const j = nearest(projected);
drag = null; track.classList.remove('grab');
requestAnimationFrame(() => goTo(j));
};
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => track.addEventListener(ev, end));
track.addEventListener('dragstart', e => e.preventDefault());
}

// leaderboard sequence
const board = $('.board');
if (board) {
const rows = $$('.row', board), you = $('.row.you', board);
const setRanks = () => rows.forEach(r => { r.style.setProperty('--r', r.dataset.rank); $('.rk', r).textContent = r.dataset.rank; });
setRanks();
const fmt = v => Math.round(v).toLocaleString('en-US');
new IntersectionObserver(([e], o) => {
if (!e.isIntersecting) return; o.disconnect();
rows.forEach(r => countTo($('.elo', r), +r.dataset.elo, 1500, fmt));
setTimeout(() => {
rows.forEach(r => { const k = +r.dataset.rank; if (r === you) r.dataset.rank = 2; else if (k >= 2 && k < 5) r.dataset.rank = k + 1; });
setRanks();
const elo = $('.elo', you); elo.dataset.from = you.dataset.elo; countTo(elo, +you.dataset.elo + 24, 900, fmt);
$('.badge', you).src = 'assets/star-diamond.webp'; you.classList.add('up');   // 1,978 + 24 = 2,002 -> Legend (>= 2,000)
setTimeout(() => $$('.tier').forEach(t => t.classList.toggle('here', t.dataset.tier === 'legend')), 700);
}, 2300);
}, { threshold: .5 }).observe(board);
}

// notify form -> Mailchimp (JSONP endpoint of the audience signup form)
const form = $('.form');
if (form) {
const inp = $('input[type=email]', form), hp = $('.hp input', form), done = $('.done'), note = $('.form-err', form), fine = $('.fine'), btn = $('button', form);
const endpoint = form.dataset.endpoint;
const finish = msg => { px('Lead'); form.hidden = true; fine.hidden = true; done.hidden = false; if (/confirm/i.test(msg)) done.innerHTML = tr('done_confirm', 'Telegram sent.<br>Confirm it in your inbox.'); };
const fail = (msg, wrong) => { btn.disabled = false; form.classList.add('err'); setTimeout(() => form.classList.remove('err'), 500); note.textContent = msg; if (wrong) { inp.setAttribute('aria-invalid', 'true'); inp.focus(); } };   // wrong: the address itself is the problem
const clear = () => { note.textContent = ''; inp.removeAttribute('aria-invalid'); };
inp.addEventListener('input', clear);
const subscribe = email => new Promise((resolve, reject) => {
const cb = 'hnmc' + Date.now();
const s = document.createElement('script');
const t = setTimeout(() => { cleanup(); reject(new Error('timeout')); }, 12000);
const cleanup = () => { clearTimeout(t); delete window[cb]; s.remove(); };
window[cb] = data => { cleanup(); resolve(data); };
s.onerror = () => { cleanup(); reject(new Error('network')); };
const p = new URLSearchParams({ EMAIL: email, c: cb });
if (hp) p.set(hp.name, hp.value);
s.src = endpoint + '&' + p.toString();
document.head.appendChild(s);
});
form.addEventListener('submit', async e => {
e.preventDefault();
const email = inp.value.trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fail(tr('err_email', 'Check your email address.'), true); return; }
if (!endpoint) { location.href = 'mailto:contact@highnoonreborn.com?subject=' + encodeURIComponent('Notify me when High Noon launches') + '&body=' + encodeURIComponent('Please add ' + email + ' to the launch list.'); return; }
clear(); btn.disabled = true;
try {
const r = await subscribe(email);
if (r && r.result === 'success') finish(r.msg || '');
else if (r && /already/i.test(r.msg || '')) finish('');
else fail(tr('err_refused', 'This address was not accepted. Try another one.'), true);
} catch (err) { fail(tr('err_network', 'Could not reach the telegraph. Try again.')); }
});
}

// sticky button: straight to this visitor's store; on a computer it leads back to the two store buttons
const stickyBtn = $('#stickyBtn'), ua = navigator.userAgent;
const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const mine = $(`.hero .store[data-store="${isIOS ? 'ios' : /Android/.test(ua) ? 'android' : ''}"]`);
if (stickyBtn && mine) { stickyBtn.href = mine.href; stickyBtn.target = '_blank'; stickyBtn.rel = 'noopener noreferrer'; }

// draw game
const arena = $('#arena');
if (arena) {
const ui = { k: $('.arena-k', arena), big: $('.arena-big', arena), sub: $('.arena-sub', arena) };
const KEY = 'hn_draw_times';
let st = 'idle', timer = 0, t0 = 0, round = 1;
const set = (s, k, big, sub) => { st = s; arena.dataset.state = s; ui.k.textContent = k; ui.big.textContent = big; ui.sub.textContent = sub; };
const rate = ms => ms < 180 ? tr('r_legend', 'Legend') : ms < 220 ? tr('r_gunslinger', 'Gunslinger') : ms < 280 ? tr('r_deputy', 'Deputy') : ms < 350 ? tr('r_greenhorn', 'Greenhorn') : tr('r_tumbleweed', 'Tumbleweed');
const load = () => { try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter(Number.isFinite); } catch { return []; } };
const render = () => {
const t = load().sort((a, b) => a - b).slice(0, 5);
$('#best').textContent = t.length ? t[0] + ' ms' : '—';
$('#scoreList').innerHTML = t.length ? t.map((ms, i) => `<li><span class="rk">${i + 1}</span><b>${ms} ms</b><span class="lbl">${rate(ms)}</span></li>`).join('') : `<li class="empty">${tr('no_draws', 'No draws yet. Saddle up.')}</li>`;
};
const arm = () => { set('wait', tr('hold', 'Hold…'), '· · ·', tr('wait_bell', 'Wait for the bell')); timer = setTimeout(() => { set('go', '', tr('draw_now', 'DRAW!'), ''); t0 = performance.now(); }, 1400 + Math.random() * 2600); };
const act = () => {
if (st === 'idle' || st === 'hit' || st === 'early') return arm();
if (st === 'wait') { clearTimeout(timer); set('early', tr('too_early', 'Too early'), tr('bang', 'BANG.'), tr('early_sub', 'You drew before the bell. Tap to retry')); return; }
if (st === 'go') {
const ms = Math.round(performance.now() - t0);
if (round === 1) px('QuickDrawPlayed', { ms }, true);
set('hit', rate(ms), ms + ' ms', tr('round_n', 'Round {n} — tap to draw again').replace('{n}', ++round));
const t = load(); t.push(ms); localStorage.setItem(KEY, JSON.stringify(t.sort((a, b) => a - b).slice(0, 10))); render();
}
};
arena.addEventListener('pointerdown', e => { e.preventDefault(); act(); });
addEventListener('keydown', e => { if (e.code !== 'Space' || e.repeat) return; const r = arena.getBoundingClientRect(); if (r.top < innerHeight * .8 && r.bottom > innerHeight * .2) { e.preventDefault(); act(); } });
render();
}

// outbound / intent clicks
$$('a[href*="discord.gg"]').forEach(a => a.addEventListener('click', () => px('DiscordClick', {}, true)));
// every link to one of our two stores, sticky button included; the event name and `store` values are used by a Meta conversion and an audience: keep them
document.addEventListener('click', e => {
const a = e.target.closest && e.target.closest('a[href*="//apps.apple.com/"], a[href*="//play.google.com/"]'); if (!a) return;
px('StoreButtonClick', { store: a.hostname === 'apps.apple.com' ? 'App Store' : 'Google Play', place: a.closest('#sticky') ? 'sticky' : a.closest('.hero') ? 'hero' : 'notify', lang: LANG }, true);
});

// sticky CTA — visible from the top, hidden only over the notify form & the draw game
const sticky = $('#sticky'), notify = $('#notify'), draw = $('#draw');
if (sticky) {
let hide = 0;
const upd = () => sticky.classList.toggle('show', !hide);
const hid = new Set();
const obs = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? hid.add(e.target) : hid.delete(e.target)); hide = hid.size; upd(); }, { threshold: .15 });
[notify, draw].forEach(el => el && obs.observe(el));
setTimeout(upd, 1800);
}
})();
