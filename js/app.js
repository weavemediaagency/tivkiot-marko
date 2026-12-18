(function () {
  'use strict';

  const D = window.TERMIN_DATA;
  const I = window.TERMIN_I18N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- storage (this browser only, until a server exists) ---------- */
  const store = {
    get(k, d) {
      try { const v = JSON.parse(localStorage.getItem('termin.' + k)); return v ?? d; }
      catch (e) { return d; }
    },
    set(k, v) { try { localStorage.setItem('termin.' + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  };

  /* ---------- language ---------- */
  let lang = store.get('lang', 'mk');
  function t(key, vars) {
    let s = I[lang][key] ?? I.en[key] ?? key;
    if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
    return s;
  }
  const L = v => (v && typeof v === 'object') ? (v[lang] ?? v.mk ?? '') : (v ?? '');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- dates, money ---------- */
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fromYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const toMin = hm => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  const toHM = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  const WD = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayStr = () => ymd(new Date());
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  // Own month and weekday names: not every browser ships Macedonian.
  const NAMES = {
    mk: {
      month: ['јануари', 'февруари', 'март', 'април', 'мај', 'јуни', 'јули', 'август', 'септември', 'октомври', 'ноември', 'декември'],
      monthShort: ['јан', 'фев', 'мар', 'апр', 'мај', 'јун', 'јул', 'авг', 'сеп', 'окт', 'ное', 'дек'],
      day: ['недела', 'понеделник', 'вторник', 'среда', 'четврток', 'петок', 'сабота'],
      dayShort: ['нед', 'пон', 'вто', 'сре', 'чет', 'пет', 'саб']
    },
    en: {
      month: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      monthShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      dayShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    }
  };
  function fmtDate(s, o) {
    const d = fromYmd(s), n = NAMES[lang];
    const rest = [];
    if (o.day) rest.push(d.getDate());
    if (o.month) rest.push(o.month === 'long' ? n.month[d.getMonth()] : n.monthShort[d.getMonth()]);
    if (o.year) rest.push(d.getFullYear());
    const wd = o.weekday ? (o.weekday === 'long' ? n.day[d.getDay()] : n.dayShort[d.getDay()]) : '';
    return [wd, rest.join(' ')].filter(Boolean).join(', ');
  }
  const fmtDateLong = s => fmtDate(s, { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtPrice = n => Number(n).toLocaleString('en-US').replace(/,/g, '.') + ' ' + L(D.currency);
  function fmtDur(m) {
    if (m < 60) return m + ' ' + t('min');
    const h = Math.floor(m / 60), r = m % 60;
    return h + ' ' + t('hour') + (r ? ' ' + r + ' ' + t('min') : '');
  }
  function hoursFor(dateStr) {
    const sp = D.specialDates.find(x => x.date === dateStr);
    const raw = sp ? sp.hours : D.hours[WD[fromYmd(dateStr).getDay()]];
    return (raw || []).map(([a, b]) => [toMin(a), toMin(b)]);
  }
  const rangesText = ranges => ranges.map(([a, b]) => toHM(a) + ' - ' + toHM(b));

  const svc = id => D.services.find(s => s.id === id);
  const staffer = id => D.staff.find(s => s.id === id);

  /* ---------- icons ---------- */
  const ic = {
    star: '<svg class="star" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6l2.6 5.300 5.800.800-4.200 4.100 1 5.800L10 14.900l-5.200 2.700 1-5.800L1.600 7.700l5.800-.8z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M7.500 7.500 12 3l4.500 4.500M5 12v7.500h14V12"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.600a4.300 4.300 0 0 1 7.500 2.700c0 5.600-7.500 10.200-7.500 10.200z"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.800-3.800"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4h12l-2.500 4.500L17 13H5"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>',
    badge: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="m7.500 12.300 3 3 6-6.300" stroke="#fff"/></svg>',
    filter: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
    pkg: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M8 14.500h3"/></svg>',
    nav: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.500 3.500 3.500 10.500l7 3 3 7z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20.500c1.200-3.600 4-5.500 7.500-5.500s6.300 1.900 7.500 5.500"/></svg>',
    insta: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/></svg>',
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>'
  };
  const starsHtml = n => '<span class="stars" aria-label="' + n + '/5">' +
    [1, 2, 3, 4, 5].map(i => ic.star.replace('class="star"', 'class="star' + (i <= Math.round(n) ? ' on' : '') + '"')).join('') + '</span>';

  /* ---------- placeholder photos ---------- */
  const TONES = [['#D9E0EA', '#8A97AB'], ['#C8D2E0', '#77859B'], ['#E6E9EF', '#939EB0'], ['#BCC8D9', '#6C7B93'], ['#D2D9E4', '#8290A6']];
  function placeholder(label, i, ratio) {
    const w = 800, h = Math.round(800 / (ratio || 1));
    const [bg, fg] = TONES[i % TONES.length];
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
      '<rect width="100%" height="100%" fill="' + bg + '"/>' +
      '<g transform="translate(' + (w / 2 - 44) + ',' + (h / 2 - 62) + ') scale(3.660)" fill="none" stroke="' + fg + '" stroke-width="1.400" stroke-linejoin="round">' +
      '<path d="M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/></g>' +
      '<text x="50%" y="' + (h / 2 + 52) + '" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" fill="' + fg + '">' + label + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function photosOf(kind) {
    const offset = { space: 0, portfolio: 2, clients: 4 }[kind] || 0;
    const base = (D.photos[kind] || []).map((p, i) => ({
      src: p.src || placeholder(t('photoSoon') + ' ' + (i + 1), i + offset, p.ratio),
      ratio: p.ratio || 1
    }));
    if (kind === 'clients') {
      const mine = allReviews().filter(r => r.photo).map(r => ({ src: r.photo, ratio: 1 }));
      return mine.concat(base);
    }
    return base;
  }

  /* ---------- reviews data ---------- */
  function allReviews() { return store.get('reviews', []).concat(D.reviews); }
  function summary(list) {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    list.forEach(r => { counts[r.rating]++; });
    const n = list.length;
    const avg = n ? list.reduce((s, r) => s + r.rating, 0) / n : 0;
    return { n, avg, counts };
  }
  const reviewsLabel = n => n === 0 ? t('noReviewsYet') : n === 1 ? t('reviewsCountOne') : t('reviewsCount', { n });

  /* ---------- bookings data ---------- */
  const getBookings = () => store.get('bookings', []);
  const bookingStart = b => { const d = fromYmd(b.date); d.setMinutes(toMin(b.start)); return d; };
  function staffFree(staffId, dateStr, start, dur) {
    return !getBookings().some(b => b.date === dateStr && b.staffId === staffId &&
      start < toMin(b.start) + b.duration && toMin(b.start) < start + dur);
  }
  function freeStaff(dateStr, start, dur, wanted) {
    const pool = wanted === 'any' ? D.staff.map(s => s.id) : [wanted];
    return pool.find(id => staffFree(id, dateStr, start, dur)) || null;
  }
  function slotsFor(dateStr, dur, staffId) {
    if (!dur) return [];
    const out = [];
    const now = new Date();
    const isToday = dateStr === ymd(now);
    const earliest = now.getHours() * 60 + now.getMinutes() + D.leadMinutes;
    hoursFor(dateStr).forEach(([a, b]) => {
      for (let m = a; m + dur <= b; m += D.slotStep) {
        if (isToday && m < earliest) continue;
        if (freeStaff(dateStr, m, dur, staffId)) out.push(m);
      }
    });
    return out;
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---------- overlays ---------- */
  const stack = [];
  function openOverlay(html, kind) {
    const el = document.createElement('div');
    el.className = 'overlay ' + (kind || 'modal-wrap');
    el.innerHTML = html;
    $('#overlays').appendChild(el);
    stack.push(el);
    document.body.classList.add('no-scroll');
    const f = $('[autofocus], .x, button, input', el);
    if (f) f.focus({ preventScroll: true });
    return el;
  }
  function closeOverlay(el) {
    el = el || stack[stack.length - 1];
    if (!el) return;
    const i = stack.indexOf(el);
    if (i > -1) stack.splice(i, 1);
    el.remove();
    if (bk && bk.el === el) bk = null;
    if (!stack.length) document.body.classList.remove('no-scroll');
  }
  function modal(title, body, cls) {
    return openOverlay(
      '<div class="modal ' + (cls || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
      '<button class="x" type="button" data-action="close" aria-label="' + t('close') + '">' + ic.x + '</button>' +
      (title ? '<h2 class="modal-title">' + esc(title) + '</h2>' : '') + body + '</div>');
  }

  /* =====================================================================
     PAGE
     ===================================================================== */
  const ui = {
    query: '', openGroups: { popular: true, all: true }, openDesc: {},
    rv: { rating: 0, staff: '', service: '', sort: 'newest', page: 1, filters: false },
    week: false, moreDates: false, hidden: false
  };
  const PER_PAGE = 10;
  const isSaved = () => store.get('saved', false);

  function renderChrome() {
    document.documentElement.lang = lang;
    document.title = t('brand') + ' | ' + t('titleSuffix');
    const banner = $('#demoBanner');
    banner.hidden = !D.demo;
    banner.textContent = t('demoBanner');
    $('#tagline').textContent = t('tagline');
    $('#lblAppointments').textContent = t('myAppointments');
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    $('#sbName').textContent = L(D.business.name);
    $('#sbAddr').textContent = L(D.business.address);
    $('#sbTabs').innerHTML =
      '<button type="button" data-action="scrollto" data-target="services">' + t('tabServices') + '</button>' +
      '<button type="button" data-action="scrollto" data-target="reviews">' + t('tabReviews') + '</button>' +
      '<button type="button" data-action="scrollto" data-target="details">' + t('tabDetails') + '</button>';
    $('#sbShare').outerHTML = '<button class="icon-btn" id="sbShare" type="button" data-action="share" aria-label="' + t('share') + '">' + ic.share + '</button>';
    $('#sbBook').outerHTML = '<button class="btn btn-primary sb-book" id="sbBook" type="button" data-action="book">' + t('book') + '</button>';
    $('#mobileBook').innerHTML = '<button class="btn btn-primary" type="button" data-action="book">' + t('book') + '</button>';
    $('#footer').innerHTML =
      '<div class="brand-foot">' + esc(t('brand')) + '</div>' +
      '<p>' + t('footerNote') + '</p><p class="copy">© ' + new Date().getFullYear() + ' ' + esc(t('brand')) + '</p>';
    renderSaveButtons();
    renderApptDot();
  }
  function renderSaveButtons() {
    const on = isSaved();
    const sb = $('#sbSave');
    if (sb) sb.outerHTML = '<button class="icon-btn heart' + (on ? ' on' : '') + '" id="sbSave" type="button" data-action="save" aria-pressed="' + on + '" aria-label="' + t('save') + '">' + ic.heart + '</button>';
    const hb = $('#hlSave');
    if (hb) hb.outerHTML = saveBtnHtml();
  }
  const saveBtnHtml = () => {
    const on = isSaved();
    return '<button class="btn btn-ghost heart' + (on ? ' on' : '') + '" id="hlSave" type="button" data-action="save" aria-pressed="' + on + '">' + ic.heart + '<span>' + (on ? t('saved') : t('save')) + '</span></button>';
  };
  function renderApptDot() {
    const now = new Date();
    $('#apptDot').hidden = !getBookings().some(b => bookingStart(b) > now);
  }

  function renderGallery() {
    const space = photosOf('space'), port = photosOf('portfolio'), clients = photosOf('clients');
    const totalCount = space.length + port.length + clients.length;
    const main = space[0] || port[0];
    const thumbs = port.slice(0, 3);
    const extra = totalCount - 1 - thumbs.length;
    const name = esc(L(D.business.name));
    $('#gallery').innerHTML =
      '<button class="g-main" type="button" data-action="gallery" data-tab="space" aria-label="' + t('showAllPhotos') + '">' +
      '<img src="' + main.src + '" alt="' + name + '">' +
      '<span class="g-all">' + t('showAllPhotos') + '</span></button>' +
      '<div class="g-thumbs">' + thumbs.map((p, i) =>
        '<button type="button" data-action="gallery" data-tab="portfolio" aria-label="' + t('portfolio') + ' ' + (i + 1) + '">' +
        '<img src="' + p.src + '" alt="' + name + ' ' + (i + 1) + '" loading="lazy">' +
        (i === thumbs.length - 1 && extra > 0 ? '<span class="g-more">+' + extra + '</span>' : '') + '</button>').join('') + '</div>';
  }

  function renderHeadline() {
    const s = summary(allReviews());
    $('#headline').innerHTML =
      '<div class="hl-text">' +
      '<h1>' + esc(L(D.business.name)) + '</h1>' +
      (L(D.business.address) ? '<p class="addr">' + esc(L(D.business.address)) + '</p>' : '') +
      '<a class="rating-link" href="#reviews" data-action="scrollto" data-target="reviews">' +
      (s.n ? starsHtml(s.avg) + '<b>' + s.avg.toFixed(1) + '</b><i></i>' : '') +
      '<span>' + reviewsLabel(s.n) + '</span></a>' +
      '<p class="cat">' + esc(L(D.business.category)) + '</p>' +
      '</div>' +
      '<div class="hl-actions">' +
      '<button class="btn btn-ghost" type="button" data-action="share">' + ic.share + '<span>' + t('share') + '</span></button>' +
      saveBtnHtml() + '</div>';
  }

  function serviceRow(s) {
    const open = !!ui.openDesc[s.id];
    const hasMore = s.desc || s.includes;
    return '<li class="svc">' +
      '<div class="svc-info"><h4>' + esc(L(s.name)) + '</h4>' +
      (hasMore ? '<div class="svc-desc' + (open ? ' open' : '') + '">' +
        (s.desc ? '<p>' + esc(L(s.desc)) + '</p>' : '') +
        (s.includes && open ? '<ul>' + s.includes.map(x => '<li>' + esc(L(x)) + '</li>').join('') + '</ul>' : '') +
        '</div>' +
        (s.includes || (s.desc && L(s.desc).length > 48)
          ? '<button class="link-btn" type="button" data-action="svc-more" data-id="' + s.id + '" aria-expanded="' + open + '">' + (open ? t('less') : t('more')) + '</button>' : '')
        : '') +
      '</div>' +
      '<div class="svc-price"><b>' + fmtPrice(s.price) + '</b><span>' + fmtDur(s.duration) + '</span></div>' +
      '<button class="btn btn-primary btn-sm" type="button" data-action="book" data-id="' + s.id + '" aria-label="' + t('book') + ': ' + esc(L(s.name)) + '">' + t('book') + '</button>' +
      '</li>';
  }
  function group(key, title, list) {
    const open = ui.openGroups[key];
    return '<div class="svc-group">' +
      '<button class="svc-group-head" type="button" data-action="group" data-key="' + key + '" aria-expanded="' + open + '">' +
      '<h3>' + title + '</h3><span class="chev' + (open ? ' up' : '') + '">' + ic.chev + '</span></button>' +
      (open ? '<ul class="svc-list">' + list.map(serviceRow).join('') + '</ul>' : '') + '</div>';
  }
  function renderServices(keepInput) {
    if (!keepInput) {
      $('#services').innerHTML =
        '<div class="sec-head"><h2>' + t('services') + '</h2>' +
        '<label class="field-search">' + ic.search + '<input type="search" id="svcSearch" autocomplete="off" placeholder="' + t('searchPlaceholder') + '" aria-label="' + t('searchPlaceholder') + '" value="' + esc(ui.query) + '"></label></div>' +
        '<div id="svcBody"></div>';
    }
    const q = ui.query.trim().toLowerCase();
    let html;
    if (q) {
      const hits = D.services.filter(s => (s.name.mk + ' ' + s.name.en).toLowerCase().includes(q));
      html = hits.length ? '<ul class="svc-list">' + hits.map(serviceRow).join('') + '</ul>' : '<p class="empty">' + t('noServiceFound') + '</p>';
    } else {
      const pop = D.services.filter(s => s.popular);
      html = (pop.length ? group('popular', t('popularServices'), pop) : '') + group('all', t('otherServices'), D.services);
    }
    $('#svcBody').innerHTML = html;
  }

  const AV = ['#094D4B', '#B45309', '#0E7C66', '#7A3EB1', '#C2410C', '#1F2937'];
  function avatar(name, photo, cls) {
    if (photo) return '<img class="av ' + (cls || '') + '" src="' + esc(photo) + '" alt="">';
    let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
    return '<span class="av ' + (cls || '') + '" style="background:' + AV[h % AV.length] + '" aria-hidden="true">' + esc(name.trim().charAt(0).toUpperCase()) + '</span>';
  }

  function reviewHtml(r) {
    const s = svc(r.serviceId), st = staffer(r.staffId);
    return '<li class="rv">' +
      '<div class="rv-head">' + avatar(r.name) +
      '<div class="rv-who"><b>' + esc(r.name) + '</b>' +
      (r.sample ? '<span class="chip">' + t('sample') + '</span>'
        : r.confirmed ? '<span class="confirmed">' + ic.badge + t('confirmedClient') + '</span>' : '') + '</div>' +
      '<div class="rv-meta"><time datetime="' + r.date + '">' + fmtDateLong(r.date) + '</time>' +
      '<button class="icon-btn sm" type="button" data-action="report" data-what="review" aria-label="' + t('reportReview') + '">' + ic.flag + '</button></div></div>' +
      starsHtml(r.rating) +
      (s ? '<p class="rv-line"><b>' + t('service') + ':</b> ' + esc(L(s.name)) + '</p>' : '') +
      (st ? '<p class="rv-line"><b>' + t('staffer') + ':</b> ' + esc(L(st.name)) + '</p>' : '') +
      (r.text ? '<p class="rv-text">' + esc(L(r.text)) + '</p>' : '') +
      (r.photo ? '<button class="rv-photo" type="button" data-action="lightbox" data-src="' + esc(r.photo) + '"><img src="' + esc(r.photo) + '" alt=""></button>' : '') +
      (r.reply ? '<div class="rv-reply"><div class="rv-reply-head">' + avatar(L(D.business.name), D.business.photo, 'sm') +
        '<div><b>' + t('responseFromBusiness') + '</b><time>' + fmtDateLong(r.reply.date) + '</time></div></div><p>' + esc(L(r.reply.text)) + '</p></div>' : '') +
      '</li>';
  }

  function renderReviews() {
    const all = allReviews();
    const s = summary(all);
    const f = ui.rv;
    let list = all.filter(r => (!f.rating || r.rating === f.rating) && (!f.staff || r.staffId === f.staff) && (!f.service || r.serviceId === f.service));
    list.sort((a, b) => f.sort === 'highest' ? b.rating - a.rating || b.date.localeCompare(a.date)
      : f.sort === 'lowest' ? a.rating - b.rating || b.date.localeCompare(a.date)
      : b.date.localeCompare(a.date));
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    f.page = Math.min(Math.max(1, f.page), pages);
    const slice = list.slice((f.page - 1) * PER_PAGE, f.page * PER_PAGE);
    const clients = photosOf('clients');
    const active = f.rating || f.staff || f.service;
    const opt = (v, label, cur) => '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + esc(label) + '</option>';

    $('#reviews').innerHTML =
      '<div class="sec-head"><h2>' + t('reviews') + '</h2>' +
      '<button class="link-btn muted" type="button" data-action="how-reviews">' + t('howReviewsWork') + '</button></div>' +

      '<div class="rv-summary">' +
      '<div class="rv-score"><strong>' + (s.n ? s.avg.toFixed(1) : '–') + '</strong>' + starsHtml(s.avg) +
      '<span>' + (s.n === 1 ? t('basedOnOne') : t('basedOn', { n: s.n })) + '</span></div>' +
      '<ul class="rv-bars">' + [5, 4, 3, 2, 1].map(n => {
        const pct = s.n ? Math.round(s.counts[n] / s.n * 100) : 0;
        return '<li><span class="n">' + n + '</span>' + ic.star.replace('class="star"', 'class="star dim"') +
          '<span class="bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></span>' +
          '<span class="c">' + s.counts[n] + '</span></li>';
      }).join('') + '</ul></div>' +

      (clients.length ? '<h3 class="sub">' + t('clientPhotos') + '</h3><div class="client-photos">' +
        clients.slice(0, 8).map((p, i) => '<button type="button" data-action="gallery" data-tab="clients" data-idx="' + i + '" aria-label="' + t('clientPhotos') + ' ' + (i + 1) + '"><img src="' + p.src + '" alt="" loading="lazy"></button>').join('') + '</div>' : '') +

      '<div class="rv-tools">' +
      '<button class="btn btn-soft' + (active ? ' has' : '') + '" type="button" data-action="rv-filters" aria-expanded="' + f.filters + '">' + ic.filter + t('filters') + '</button>' +
      '<label class="select-soft"><span>' + t('sortBy') + ':</span><select id="rvSort" aria-label="' + t('sortBy') + '">' +
      opt('newest', t('sortNewest'), f.sort) + opt('highest', t('sortHighest'), f.sort) + opt('lowest', t('sortLowest'), f.sort) + '</select></label>' +
      '</div>' +
      (f.filters ? '<div class="rv-filters">' +
        '<select id="rvRating" aria-label="' + t('rating') + '">' + opt(0, t('allRatings'), f.rating) +
        [5, 4, 3, 2, 1].map(n => opt(n, n === 1 ? t('starOne') : t('stars', { n }), f.rating)).join('') + '</select>' +
        (D.staff.length > 1 ? '<select id="rvStaff" aria-label="' + t('staffer') + '">' + opt('', t('allStaff'), f.staff) + D.staff.map(x => opt(x.id, L(x.name), f.staff)).join('') + '</select>' : '') +
        '<select id="rvService" aria-label="' + t('service') + '">' + opt('', t('allServices'), f.service) + D.services.map(x => opt(x.id, L(x.name), f.service)).join('') + '</select>' +
        (active ? '<button class="link-btn" type="button" data-action="rv-clear">' + t('clearFilters') + '</button>' : '') + '</div>' : '') +

      '<button class="btn btn-primary btn-add" type="button" data-action="add-review">' + t('addReview') + '</button>' +

      (slice.length ? '<ul class="rv-list">' + slice.map(reviewHtml).join('') + '</ul>' : '<p class="empty">' + (all.length ? t('noReviewsMatch') : t('noReviewsYet')) + '</p>') +

      (pages > 1 ? '<nav class="pager" aria-label="' + t('page') + '">' +
        '<button type="button" data-action="rv-page" data-page="' + (f.page - 1) + '"' + (f.page === 1 ? ' disabled' : '') + ' aria-label="' + t('prev') + '">' + ic.left + '</button>' +
        Array.from({ length: pages }, (_, i) => '<button type="button" data-action="rv-page" data-page="' + (i + 1) + '"' + (i + 1 === f.page ? ' class="on" aria-current="page"' : '') + ' aria-label="' + t('page') + ' ' + (i + 1) + '">' + (i + 1) + '</button>').join('') +
        '<button type="button" data-action="rv-page" data-page="' + (f.page + 1) + '"' + (f.page === pages ? ' disabled' : '') + ' aria-label="' + t('next') + '">' + ic.right + '</button></nav>' : '');
  }

  function renderSidebar() {
    const b = D.business;
    const today = todayStr();
    const todayRanges = hoursFor(today);
    const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    const openNow = todayRanges.some(([a, z]) => nowMin >= a && nowMin < z);
    const hoursCell = r => r.length ? rangesText(r).map(x => '<span>' + x + '</span>').join('') : '<span class="closed">' + t('closed') + '</span>';
    const weekOrder = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    const weekdayName = k => cap(NAMES[lang].day[WD.indexOf(k)]);
    const special = D.specialDates.filter(x => x.date >= today).sort((a, z) => a.date.localeCompare(z.date));
    const shownSpecial = ui.moreDates ? special : special.slice(0, 3);
    const hasMap = b.lat != null && b.lon != null;
    const bbox = hasMap ? [b.lon - 0.006, b.lat - 0.003, b.lon + 0.006, b.lat + 0.003].map(n => n.toFixed(5)).join('%2C') : '';
    const mapSrc = 'https://www.openstreetmap.org/export/embed.html?bbox=' + bbox + '&layer=mapnik&marker=' + b.lat + '%2C' + b.lon;
    const dir = 'https://www.google.com/maps/dir/?api=1&destination=' + b.lat + '%2C' + b.lon;

    $('#details').innerHTML =
      '<div class="card pkg-card"><h3>' + ic.pkg + t('packages') + '</h3><p>' + t('packagesIntro') + '</p>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-action="packages">' + t('showPackages') + '</button></div>' +

      (hasMap ? '<div class="map-card"><iframe title="' + esc(L(b.address)) + '" src="' + mapSrc + '"></iframe>' +
      '<div class="map-label"><div><b>' + esc(L(b.name)) + '</b><span>' + esc(L(b.address)) + '</span></div>' +
      '<a href="' + dir + '" target="_blank" rel="noopener" aria-label="' + t('getDirections') + '" title="' + t('getDirections') + '">' + ic.nav + '</a></div></div>' : '') +

      '<div class="panel' + (hasMap ? '' : ' solo') + '">' +
      '<section><h3 class="panel-h">' + t('staffers') + '</h3><ul class="staff-list">' +
      D.staff.map(s => '<li>' + avatar(L(s.name), s.photo, 'lg') + '<span>' + esc(L(s.name)) + '</span></li>').join('') + '</ul></section>' +

      '<section><h3 class="panel-h">' + t('businessHours') + '<span class="status ' + (openNow ? 'open' : '') + '">' + (openNow ? t('openNow') : t('closedNow')) + '</span></h3>' +
      '<dl class="hours"><div class="today"><dt>' + t('today') + '</dt><dd>' + hoursCell(todayRanges) + '</dd></div>' +
      (ui.week ? weekOrder.map(k => '<div><dt>' + weekdayName(k) + '</dt><dd>' + hoursCell((D.hours[k] || []).map(([a, z]) => [toMin(a), toMin(z)])) + '</dd></div>').join('') : '') + '</dl>' +
      '<button class="link-btn" type="button" data-action="week" aria-expanded="' + ui.week + '">' + (ui.week ? t('hideFullWeek') : t('showFullWeek')) + '<span class="chev' + (ui.week ? ' up' : '') + '">' + ic.chev + '</span></button>' +
      (shownSpecial.length ? '<dl class="hours special">' + shownSpecial.map(x => '<div><dt>' + fmtDateLong(x.date) + '</dt><dd>' + hoursCell((x.hours || []).map(([a, z]) => [toMin(a), toMin(z)])) + '</dd></div>').join('') + '</dl>' : '') +
      (special.length > 3 ? '<button class="link-btn right" type="button" data-action="more-dates">' + (ui.moreDates ? t('less') : t('more')) + '</button>' : '') +
      '</section>' +

      '<section><h3 class="panel-h">' + t('businessDetails') + '</h3>' +
      '<p class="biz-name">' + esc(L(b.name)) + '</p>' +
      '<a class="biz-phone" href="tel:' + b.phone.replace(/\s/g, '') + '">' + ic.phone + esc(b.phone) + '</a>' +
      (b.instagram ? '<a class="biz-phone" href="https://www.instagram.com/' + encodeURIComponent(b.instagram) + '/" target="_blank" rel="noopener">' + ic.insta + '@' + esc(b.instagram) + '</a>' : '') +
      (b.hidden ? (ui.hidden
        ? '<dl class="hidden-details">' + (b.hidden.email ? '<div><dt>' + t('email') + '</dt><dd>' + esc(b.hidden.email) + '</dd></div>' : '') +
          (b.hidden.instagram ? '<div><dt>' + t('instagram') + '</dt><dd>' + esc(b.hidden.instagram) + '</dd></div>' : '') + '</dl>'
        : '<div class="hidden-row"><span>' + t('hiddenDetails') + '</span><button class="btn btn-ghost btn-sm" type="button" data-action="show-hidden">' + t('show') + '</button></div>') : '') +
      '</section>' +

      '<section><h3 class="panel-h">' + t('consumerInfo') + '</h3><p class="small">' + t('consumerInfoBody') + '</p></section>' +

      '<section class="report-row"><button class="row-btn" type="button" data-action="report" data-what="page"><span>' + t('report') + '</span>' + ic.right + '</button></section>' +
      '</div>';
  }

  function renderAll() {
    renderChrome(); renderGallery(); renderHeadline(); renderServices(); renderReviews(); renderSidebar();
  }

  /* =====================================================================
     GALLERY + LIGHTBOX
     ===================================================================== */
  let gal = null;
  function openGallery(tab, idx) {
    gal = { tab: tab || 'space', el: openOverlay('', 'full') };
    renderGalleryOverlay();
    if (idx != null) openLightbox(photosOf(gal.tab).map(p => p.src), Number(idx));
  }
  function renderGalleryOverlay() {
    const tabs = [['space', t('theSpace')], ['portfolio', t('portfolio')], ['clients', t('clients')]].filter(([k]) => photosOf(k).length);
    const list = photosOf(gal.tab);
    gal.el.innerHTML =
      '<div class="gal" role="dialog" aria-modal="true" aria-label="' + t('showAllPhotos') + '">' +
      '<div class="gal-top"><button class="icon-btn" type="button" data-action="close" aria-label="' + t('back') + '">' + ic.back + '</button>' +
      '<div class="gal-tabs" role="tablist">' + tabs.map(([k, label]) =>
        '<button type="button" role="tab" data-action="gal-tab" data-tab="' + k + '" aria-selected="' + (k === gal.tab) + '">' + label + ' (' + photosOf(k).length + ')</button>').join('') + '</div><span></span></div>' +
      '<div class="gal-grid">' + list.map((p, i) => '<button type="button" data-action="gal-photo" data-idx="' + i + '"><img src="' + p.src + '" alt="' + esc(L(D.business.name)) + ' ' + (i + 1) + '" loading="lazy"></button>').join('') + '</div></div>';
  }
  let lb = null;
  function openLightbox(list, idx) {
    lb = { list, idx, el: openOverlay('', 'lightbox') };
    renderLightbox();
  }
  function renderLightbox() {
    const many = lb.list.length > 1;
    lb.el.innerHTML =
      '<button class="x light" type="button" data-action="close" aria-label="' + t('close') + '">' + ic.x + '</button>' +
      (many ? '<button class="lb-nav prev" type="button" data-action="lb" data-dir="-1" aria-label="' + t('prev') + '">' + ic.left + '</button>' : '') +
      '<img src="' + lb.list[lb.idx] + '" alt="">' +
      (many ? '<button class="lb-nav next" type="button" data-action="lb" data-dir="1" aria-label="' + t('next') + '">' + ic.right + '</button>' +
        '<span class="lb-count">' + (lb.idx + 1) + ' / ' + lb.list.length + '</span>' : '');
  }
  function lbMove(dir) {
    lb.idx = (lb.idx + dir + lb.list.length) % lb.list.length;
    renderLightbox();
  }

  /* =====================================================================
     SMALL MODALS
     ===================================================================== */
  function openPackages() {
    const s = summary(allReviews());
    const b = D.business;
    const rows = (D.packages || []).map(p => {
      const sv = svc(p.serviceId);
      const per = Math.round(p.price / p.visits);
      const saving = sv ? sv.price * p.visits - p.price : 0;
      return '<li class="pkg"><div><h4>' + esc(L(p.name)) + '</h4>' +
        '<p>' + t('visits', { n: p.visits }) + (sv ? ' · ' + esc(L(sv.name)) + ', ' + fmtDur(sv.duration) : '') + '</p>' +
        '<p class="per">' + t('perVisit', { p: fmtPrice(per) }) + '</p></div>' +
        '<div class="pkg-price"><b>' + fmtPrice(p.price) + '</b>' + (saving > 0 ? '<span>' + t('youSave', { p: fmtPrice(saving) }) + '</span>' : '') + '</div></li>';
    }).join('');
    modal('', '<div class="pkg-head">' + avatar(L(b.name), b.photo, 'lg sq') + '<div><b>' + esc(L(b.name)) + '</b><span>' + esc(L(b.address)) + '</span></div>' +
      (s.n ? '<div class="pkg-score"><strong>' + s.avg.toFixed(1) + '<small>/ 5</small></strong>' + starsHtml(s.avg) + '</div>' : '') + '</div>' +
      '<p class="note-box">' + t('packagesNote') + '</p>' +
      '<h3 class="sub">' + t('choosePackage') + '</h3>' +
      (rows ? '<ul class="pkg-list">' + rows + '</ul>' : '<p class="empty big">' + t('noPackages') + '</p>'), 'modal-wide');
  }

  function openReport(what) {
    const reasons = what === 'review' ? ['reportFake', 'reportOffensive', 'reportOther'] : ['reportWrongInfo', 'reportOffensive', 'reportOther'];
    modal(t('reportTitle'),
      '<form id="reportForm" novalidate><fieldset><legend>' + t('reportWhy') + '</legend>' +
      reasons.map((r, i) => '<label class="radio"><input type="radio" name="reason" value="' + r + '"' + (i === 0 ? ' checked' : '') + '><span>' + t(r) + '</span></label>').join('') + '</fieldset>' +
      '<label class="fld"><span>' + t('reportDetails') + '</span><textarea name="details" rows="3"></textarea></label>' +
      '<button class="btn btn-primary btn-block" type="submit">' + t('sendReport') + '</button></form>');
  }

  /* ---------- add review ---------- */
  let rf = null;
  function openAddReview() {
    const prof = store.get('profile', {});
    rf = { rating: 0, photo: '', name: prof.name || '' };
    const opt = (v, l) => '<option value="' + v + '">' + esc(l) + '</option>';
    rf.el = modal(t('addReview'),
      '<form id="reviewForm" novalidate>' +
      '<div class="fld"><span id="rfRatingLbl">' + t('rating') + '</span><div class="star-pick" role="radiogroup" aria-labelledby="rfRatingLbl">' +
      [1, 2, 3, 4, 5].map(n => '<button type="button" role="radio" aria-checked="false" data-action="rf-star" data-n="' + n + '" aria-label="' + (n === 1 ? t('starOne') : t('stars', { n })) + '">' + ic.star + '</button>').join('') + '</div>' +
      '<p class="err" id="rfErrRating" hidden>' + t('errRating') + '</p></div>' +
      '<label class="fld"><span>' + t('yourName') + '</span><input name="name" type="text" autocomplete="given-name" maxlength="40" value="' + esc(rf.name) + '"><p class="err" id="rfErrName" hidden>' + t('errName') + '</p></label>' +
      '<div class="fld-row"><label class="fld"><span>' + t('service') + '</span><select name="serviceId">' + opt('', t('chooseService')) + D.services.map(s => opt(s.id, L(s.name))).join('') + '</select></label>' +
      (D.staff.length > 1 ? '<label class="fld"><span>' + t('staffer') + '</span><select name="staffId">' + opt('', t('chooseStaff')) + D.staff.map(s => opt(s.id, L(s.name))).join('') + '</select></label>' : '') + '</div>' +
      '<label class="fld"><span>' + t('yourReview') + '</span><textarea name="text" rows="4" maxlength="600"></textarea></label>' +
      '<div class="photo-pick" id="rfPhoto"><label class="btn btn-ghost btn-sm">' + ic.camera + t('addPhoto') + '<input type="file" id="rfFile" accept="image/*" hidden></label></div>' +
      '<button class="btn btn-primary btn-block" type="submit">' + t('publishReview') + '</button></form>');
  }
  function setRfStar(n) {
    rf.rating = n;
    $$('.star-pick button', rf.el).forEach(b => {
      const on = Number(b.dataset.n) <= n;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(Number(b.dataset.n) === n));
    });
    $('#rfErrRating', rf.el).hidden = true;
  }
  function readPhoto(file) {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      rf.photo = c.toDataURL('image/jpeg', 0.82);
      URL.revokeObjectURL(img.src);
      $('#rfPhoto', rf.el).innerHTML = '<img src="' + rf.photo + '" alt=""><button class="link-btn" type="button" data-action="rf-photo-remove">' + t('removePhoto') + '</button>';
    };
    img.src = URL.createObjectURL(file);
  }
  function submitReview(form) {
    const name = form.name.value.trim();
    let ok = true;
    if (!rf.rating) { $('#rfErrRating', rf.el).hidden = false; ok = false; }
    $('#rfErrName', rf.el).hidden = !!name;
    if (!name) ok = false;
    if (!ok) return;
    const now = new Date();
    const confirmed = getBookings().some(b => bookingStart(b) <= now);
    const list = store.get('reviews', []);
    list.unshift({
      id: 'u' + Date.now(), name, rating: rf.rating, date: todayStr(), confirmed,
      serviceId: form.serviceId.value, staffId: form.staffId ? form.staffId.value : (D.staff[0] && D.staff[0].id),
      text: form.text.value.trim(), photo: rf.photo
    });
    store.set('reviews', list);
    closeOverlay(rf.el); rf = null;
    ui.rv.page = 1; ui.rv.sort = 'newest';
    renderHeadline(); renderReviews(); renderGallery();
    toast(t('reviewPublished'));
  }

  /* ---------- my appointments ---------- */
  let apEl = null;
  function apptCard(b, upcoming) {
    const st = staffer(b.staffId);
    return '<li class="appt"><div class="appt-when"><b>' + cap(fmtDate(b.date, { weekday: 'short', day: 'numeric', month: 'short' })) + '</b><span>' + b.start + '</span></div>' +
      '<div class="appt-what"><b>' + b.items.map(id => esc(L((svc(id) || {}).name))).join(' + ') + '</b>' +
      '<span>' + (st ? esc(L(st.name)) + ', ' : '') + fmtDur(b.duration) + ', ' + fmtPrice(b.total) + '</span>' +
      (upcoming ? '<div class="appt-actions"><button class="link-btn" type="button" data-action="ics" data-id="' + b.id + '">' + t('addToCalendar') + '</button>' +
        '<button class="link-btn danger" type="button" data-action="appt-cancel" data-id="' + b.id + '">' + t('cancelAppointment') + '</button></div>' : '') + '</div></li>';
  }
  function appointmentsBody() {
    const now = new Date();
    const list = getBookings().slice().sort((a, b) => bookingStart(a) - bookingStart(b));
    const up = list.filter(b => bookingStart(b) > now), past = list.filter(b => bookingStart(b) <= now).reverse();
    if (!list.length) return '<p class="empty big">' + t('noAppointments') + '</p><button class="btn btn-primary btn-block" type="button" data-action="book" data-close="1">' + t('bookFirst') + '</button>';
    return (up.length ? '<h3 class="sub">' + t('upcoming') + '</h3><ul class="appt-list">' + up.map(b => apptCard(b, true)).join('') + '</ul>' : '') +
      (past.length ? '<h3 class="sub">' + t('past') + '</h3><ul class="appt-list past">' + past.map(b => apptCard(b, false)).join('') + '</ul>' : '') +
      '<button class="btn btn-primary btn-block" type="button" data-action="book" data-close="1">' + t('bookFirst') + '</button>';
  }
  function openAppointments() {
    apEl = modal(t('myAppointments'), '<div id="apBody">' + appointmentsBody() + '</div>');
  }
  function cancelAppointment(id, sure) {
    const body = apEl && $('#apBody', apEl);
    if (!sure) {
      if (body) body.innerHTML = '<p class="confirm-q">' + t('cancelConfirm') + '</p><div class="btn-row">' +
        '<button class="btn btn-ghost" type="button" data-action="appt-keep">' + t('keepIt') + '</button>' +
        '<button class="btn btn-danger" type="button" data-action="appt-cancel" data-id="' + id + '" data-sure="1">' + t('yesCancel') + '</button></div>';
      return;
    }
    store.set('bookings', getBookings().filter(b => b.id !== id));
    if (body) body.innerHTML = appointmentsBody();
    renderApptDot();
    toast(t('cancelled'));
  }
  function downloadIcs(id) {
    const b = getBookings().find(x => x.id === id);
    if (!b) return;
    const stamp = (dateStr, min) => dateStr.replace(/-/g, '') + 'T' + toHM(min).replace(':', '') + '00';
    const s = toMin(b.start);
    const title = b.items.map(i => L((svc(i) || {}).name)).join(' + ') + ' | ' + L(D.business.name);
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TivkioT Marko//MK', 'BEGIN:VEVENT',
      'UID:' + b.id + '@tivkiotmarko', 'DTSTAMP:' + stamp(todayStr(), 0),
      'DTSTART:' + stamp(b.date, s), 'DTEND:' + stamp(b.date, s + b.duration),
      'SUMMARY:' + title, 'LOCATION:' + L(D.business.address).replace(/,/g, '\\,'),
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
    a.download = 'termin-' + b.date + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* =====================================================================
     BOOKING
     ===================================================================== */
  let bk = null;
  const bkDuration = () => bk.items.reduce((s, id) => s + svc(id).duration, 0);
  const bkTotal = () => bk.items.reduce((s, id) => s + svc(id).price, 0);
  function bkDays() {
    const out = [], d = new Date();
    for (let i = 0; i <= D.bookingWindowDays; i++) { out.push(ymd(d)); d.setDate(d.getDate() + 1); }
    return out;
  }
  function bkFixTime() {
    if (!bk.date) return;
    const s = slotsFor(bk.date, bkDuration(), bk.staffId);
    if (!s.includes(bk.time)) bk.time = s.length ? s[0] : null;
  }
  function bkFirstDay() {
    const dur = bkDuration();
    const day = bkDays().find(d => slotsFor(d, dur, bk.staffId).length);
    bk.date = day || todayStr();
    bk.time = null;
    bkFixTime();
  }
  function openBooking(serviceId) {
    const prof = store.get('profile', {});
    bk = {
      step: serviceId ? 'time' : 'pick', items: serviceId ? [serviceId] : [],
      staffId: D.staff.length > 1 ? 'any' : D.staff[0].id,
      date: null, time: null, adding: false, scroll: null,
      form: { name: prof.name || '', phone: prof.phone || '', note: '' }, err: {}, last: null
    };
    bk.el = openOverlay('', 'full');
    if (serviceId) bkFirstDay();
    renderBooking();
  }

  function pickListHtml(exclude) {
    return '<ul class="svc-list pick">' + D.services.filter(s => !exclude.includes(s.id)).map(s =>
      '<li class="svc"><div class="svc-info"><h4>' + esc(L(s.name)) + '</h4></div>' +
      '<div class="svc-price"><b>' + fmtPrice(s.price) + '</b><span>' + fmtDur(s.duration) + '</span></div>' +
      '<button class="btn btn-primary btn-sm" type="button" data-action="bk-add" data-id="' + s.id + '">' + t('addService') + '</button></li>').join('') + '</ul>';
  }

  function orderHtml(cta) {
    const st = staffer(bk.staffId);
    return '<aside class="bk-order"><h3>' + t('yourOrder') + '</h3>' +
      '<div class="bk-items">' + bk.items.map(id => {
        const s = svc(id);
        return '<div class="bk-item"><div><b>' + esc(L(s.name)) + '</b>' +
          (bk.items.length > 1 && bk.step === 'time' ? '<button class="link-btn danger" type="button" data-action="bk-remove" data-id="' + id + '">' + t('remove') + '</button>' : '') + '</div>' +
          '<div class="svc-price"><b>' + fmtPrice(s.price) + '</b><span>' + fmtDur(s.duration) + '</span></div></div>';
      }).join('') +
      '<div class="bk-staff"><span>' + t('staff') + ':</span>' +
      (bk.step === 'time' && D.staff.length > 1
        ? '<select id="bkStaff" aria-label="' + t('staff') + '"><option value="any"' + (bk.staffId === 'any' ? ' selected' : '') + '>' + t('anyStaff') + '</option>' +
          D.staff.map(s => '<option value="' + s.id + '"' + (bk.staffId === s.id ? ' selected' : '') + '>' + esc(L(s.name)) + '</option>').join('') + '</select>'
        : '<b>' + (st ? esc(L(st.name)) : t('anyStaff')) + '</b>') + '</div></div>' +
      (bk.step === 'details' && bk.date && bk.time != null
        ? '<div class="bk-when">' + ic.cal + '<span>' + cap(fmtDate(bk.date, { weekday: 'long', day: 'numeric', month: 'long' })) + ', ' + toHM(bk.time) + '</span></div>' : '') +
      (bk.step === 'time' && bk.items.length < D.services.length
        ? '<button class="link-btn add" type="button" data-action="bk-add-toggle" aria-expanded="' + bk.adding + '">' + ic.plus + t('addAnotherService') + '</button>' +
          (bk.adding ? pickListHtml(bk.items) : '') : '') +
      '<div class="bk-total"><span>' + t('total') + '</span><b>' + fmtPrice(bkTotal()) + '</b></div>' +
      (bk.step === 'details' ? '<p class="small pay">' + t('payAtShop') + '</p>' : '') +
      cta + '</aside>';
  }

  function renderBooking() {
    if (!bk) return;
    const strip = $('#bkDays', bk.el);
    if (strip) bk.scroll = strip.scrollLeft;
    const top = '<div class="bk-top"><button class="icon-btn" type="button" data-action="bk-back" aria-label="' + t('back') + '">' + ic.back + '</button>' +
      '<button class="icon-btn" type="button" data-action="close" aria-label="' + t('close') + '">' + ic.x + '</button></div>';
    let body = '';

    if (bk.step === 'pick') {
      body = '<div class="bk-narrow"><h2>' + t('chooseService') + '</h2>' + pickListHtml([]) + '</div>';
    }

    if (bk.step === 'time') {
      const dur = bkDuration();
      const days = bkDays();
      const slots = slotsFor(bk.date, dur, bk.staffId);
      const groups = [['morning', slots.filter(m => m < 720)], ['afternoon', slots.filter(m => m >= 720 && m < 1020)], ['evening', slots.filter(m => m >= 1020)]];
      const closed = !hoursFor(bk.date).length;
      body = '<div class="bk-grid"><div class="bk-main"><h2>' + t('selectDateTime') + '</h2>' +
        '<div class="bk-month"><b id="bkMonth">' + cap(fmtDate(bk.date, { month: 'long', year: 'numeric' })) + '</b>' +
        '<label class="cal-btn" title="' + t('selectDateTime') + '">' + ic.cal + ic.chev +
        '<input type="date" id="bkDate" min="' + days[0] + '" max="' + days[days.length - 1] + '" value="' + bk.date + '" aria-label="' + t('selectDateTime') + '"></label>' +
        '<span class="sp"></span>' +
        '<button class="icon-btn box" type="button" data-action="bk-scroll" data-dir="-1" aria-label="' + t('prev') + '">' + ic.left + '</button>' +
        '<button class="icon-btn box" type="button" data-action="bk-scroll" data-dir="1" aria-label="' + t('next') + '">' + ic.right + '</button></div>' +
        '<div class="bk-days" id="bkDays">' + days.map(d => {
          const n = slotsFor(d, dur, bk.staffId).length;
          return '<button type="button" class="day' + (d === bk.date ? ' on' : '') + (n ? '' : ' none') + '" data-action="bk-day" data-date="' + d + '"' + (d === bk.date ? ' aria-current="date"' : '') +
            ' data-month="' + cap(fmtDate(d, { month: 'long', year: 'numeric' })) + '"><span class="num">' + fromYmd(d).getDate() + '</span>' +
            '<span class="wd">' + cap(fmtDate(d, { weekday: 'short' })) + '</span></button>';
        }).join('') + '</div>' +
        (slots.length
          ? '<div class="bk-slots">' + groups.map(([k, list]) => '<div class="slot-col"><h4>' + t(k) + ' (' + list.length + ')</h4>' +
            list.map(m => '<button type="button" class="slot' + (m === bk.time ? ' on' : '') + '" data-action="bk-slot" data-min="' + m + '" aria-pressed="' + (m === bk.time) + '">' + toHM(m) + '</button>').join('') + '</div>').join('') + '</div>'
          : '<p class="empty big">' + (closed ? t('closedDay') : t('noSlotsDay')) + '</p>') +
        '</div>' +
        orderHtml('<button class="btn btn-primary btn-block" type="button" data-action="bk-continue"' + (bk.time == null ? ' disabled' : '') + '>' + t('continue') + '</button>') + '</div>';
    }

    if (bk.step === 'details') {
      const f = bk.form, e = bk.err;
      body = '<div class="bk-grid"><div class="bk-main"><h2>' + t('yourDetails') + '</h2>' +
        '<form id="bkForm" novalidate>' +
        '<label class="fld"><span>' + t('fullName') + '</span><input name="name" type="text" autocomplete="name" value="' + esc(f.name) + '"' + (e.name ? ' aria-invalid="true"' : '') + '>' +
        (e.name ? '<p class="err">' + t('errName') + '</p>' : '') + '</label>' +
        '<label class="fld"><span>' + t('phone') + '</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="07X XXX XXX" value="' + esc(f.phone) + '"' + (e.phone ? ' aria-invalid="true"' : '') + '>' +
        (e.phone ? '<p class="err">' + t('errPhone') + '</p>' : '<p class="hint">' + t('phoneHint') + '</p>') + '</label>' +
        '<label class="fld"><span>' + t('note') + '</span><textarea name="note" rows="3" maxlength="300">' + esc(f.note) + '</textarea></label>' +
        (e.slot ? '<p class="err box">' + t('slotTaken') + '</p>' : '') +
        '</form></div>' +
        orderHtml('<button class="btn btn-primary btn-block" type="submit" form="bkForm">' + t('confirmBooking') + '</button>') + '</div>';
    }

    if (bk.step === 'done') {
      const b = bk.last, st = staffer(b.staffId);
      body = '<div class="bk-done"><span class="done-mark">' + ic.check + '</span><h2>' + t('booked') + '</h2>' +
        '<p>' + t('bookedSub', { date: fmtDate(b.date, { weekday: 'long', day: 'numeric', month: 'long' }), time: b.start }) + '</p>' +
        '<div class="done-card"><div><span>' + t('service') + '</span><b>' + b.items.map(id => esc(L(svc(id).name))).join(' + ') + '</b></div>' +
        '<div><span>' + t('staff') + '</span><b>' + esc(L(st.name)) + '</b></div>' +
        '<div><span>' + t('total') + '</span><b>' + fmtPrice(b.total) + ', ' + fmtDur(b.duration) + '</b></div>' +
        (L(D.business.address) ? '<div><span>' + esc(L(D.business.name)) + '</span><b>' + esc(L(D.business.address)) + '</b></div>' : '') + '</div>' +
        '<div class="btn-row"><button class="btn btn-ghost" type="button" data-action="ics" data-id="' + b.id + '">' + ic.cal + t('addToCalendar') + '</button>' +
        '<button class="btn btn-primary" type="button" data-action="close">' + t('done') + '</button></div></div>';
    }

    bk.el.innerHTML = '<div class="bk" role="dialog" aria-modal="true" aria-label="' + t('book') + '">' + (bk.step === 'done' ? '' : top) + body + '</div>';

    const ns = $('#bkDays', bk.el);
    if (ns) {
      if (bk.scroll != null) ns.scrollLeft = bk.scroll;
      else { const on = $('.day.on', ns); if (on) ns.scrollLeft = Math.max(0, on.offsetLeft - ns.offsetLeft - 8); }
      ns.addEventListener('scroll', () => {
        const first = $$('.day', ns).find(d => d.offsetLeft - ns.offsetLeft >= ns.scrollLeft - 20);
        if (first) $('#bkMonth', bk.el).textContent = first.dataset.month;
      }, { passive: true });
    }
  }

  function bkSaveForm() {
    const f = $('#bkForm', bk.el);
    if (f) bk.form = { name: f.name.value, phone: f.phone.value, note: f.note.value };
  }
  function bkConfirm() {
    bkSaveForm();
    const f = bk.form;
    bk.err = {
      name: f.name.trim().length < 2,
      phone: f.phone.replace(/\D/g, '').length < 8
    };
    if (bk.err.name || bk.err.phone) {
      renderBooking();
      const bad = $('[aria-invalid="true"]', bk.el); if (bad) bad.focus();
      return;
    }
    const dur = bkDuration();
    const sid = freeStaff(bk.date, bk.time, dur, bk.staffId);
    if (!sid) { bk.err = { slot: true }; bk.step = 'time'; bk.scroll = null; bkFixTime(); renderBooking(); toast(t('slotTaken')); return; }
    const b = {
      id: 'b' + Date.now(), date: bk.date, start: toHM(bk.time), duration: dur, staffId: sid,
      items: bk.items.slice(), total: bkTotal(), name: f.name.trim(), phone: f.phone.trim(), note: f.note.trim(), created: new Date().toISOString()
    };
    const list = getBookings(); list.push(b); store.set('bookings', list);
    store.set('profile', { name: b.name, phone: b.phone });
    bk.last = b; bk.step = 'done';
    renderBooking(); renderApptDot();
  }

  /* =====================================================================
     EVENTS
     ===================================================================== */
  function scrollToId(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  async function share() {
    const data = { title: L(D.business.name), url: location.href };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(location.href);
      toast(t('linkCopied'));
    } catch (e) { /* user closed the share sheet */ }
  }

  document.addEventListener('click', e => {
    const langBtn = e.target.closest('.lang button');
    if (langBtn) {
      lang = langBtn.dataset.lang; store.set('lang', lang);
      while (stack.length) closeOverlay();
      renderAll(); return;
    }
    if (e.target.classList.contains('modal-wrap') || e.target.classList.contains('lightbox')) { closeOverlay(e.target); return; }

    const a = e.target.closest('[data-action]');
    if (!a) return;
    const d = a.dataset;
    switch (d.action) {
      case 'close': closeOverlay(a.closest('.overlay')); break;
      case 'scrollto': e.preventDefault(); scrollToId(d.target); break;
      case 'share': share(); break;
      case 'save': {
        const on = !isSaved(); store.set('saved', on); renderSaveButtons();
        toast(on ? t('savedToast') : t('unsavedToast')); break;
      }
      case 'book':
        if (d.close) closeOverlay(a.closest('.overlay'));
        openBooking(d.id || null); break;
      case 'svc-more': ui.openDesc[d.id] = !ui.openDesc[d.id]; renderServices(true); break;
      case 'group': ui.openGroups[d.key] = !ui.openGroups[d.key]; renderServices(true); break;
      case 'gallery': openGallery(d.tab, d.idx); break;
      case 'gal-tab': gal.tab = d.tab; renderGalleryOverlay(); break;
      case 'gal-photo': openLightbox(photosOf(gal.tab).map(p => p.src), Number(d.idx)); break;
      case 'lightbox': openLightbox([d.src], 0); break;
      case 'lb': lbMove(Number(d.dir)); break;
      case 'packages': openPackages(); break;
      case 'how-reviews': modal(t('howReviewsWork'), '<p class="body">' + t('howReviewsBody') + '</p>'); break;
      case 'rv-filters': ui.rv.filters = !ui.rv.filters; renderReviews(); break;
      case 'rv-clear': Object.assign(ui.rv, { rating: 0, staff: '', service: '', page: 1 }); renderReviews(); break;
      case 'rv-page': ui.rv.page = Number(d.page); renderReviews(); scrollToId('reviews'); break;
      case 'add-review': openAddReview(); break;
      case 'rf-star': setRfStar(Number(d.n)); break;
      case 'rf-photo-remove':
        rf.photo = '';
        $('#rfPhoto', rf.el).innerHTML = '<label class="btn btn-ghost btn-sm">' + ic.camera + t('addPhoto') + '<input type="file" id="rfFile" accept="image/*" hidden></label>';
        break;
      case 'report': openReport(d.what); break;
      case 'week': ui.week = !ui.week; renderSidebar(); break;
      case 'more-dates': ui.moreDates = !ui.moreDates; renderSidebar(); break;
      case 'show-hidden': ui.hidden = true; renderSidebar(); break;
      case 'appointments': openAppointments(); break;
      case 'appt-cancel': cancelAppointment(d.id, d.sure); break;
      case 'appt-keep': $('#apBody', apEl).innerHTML = appointmentsBody(); break;
      case 'ics': downloadIcs(d.id); break;

      case 'bk-back':
        if (bk.step === 'details') { bkSaveForm(); bk.step = 'time'; bk.err = {}; bk.scroll = null; renderBooking(); }
        else closeOverlay(bk.el);
        break;
      case 'bk-day': {
        bk.date = d.date; bk.time = null; bkFixTime(); renderBooking(); break;
      }
      case 'bk-slot': bk.time = Number(d.min); renderBooking(); break;
      case 'bk-scroll': {
        const s = $('#bkDays', bk.el);
        s.scrollBy({ left: Number(d.dir) * s.clientWidth * 0.9, behavior: 'smooth' }); break;
      }
      case 'bk-add-toggle': bk.adding = !bk.adding; renderBooking(); break;
      case 'bk-add':
        bk.items.push(d.id); bk.adding = false;
        if (bk.step === 'pick') { bk.step = 'time'; bkFirstDay(); } else bkFixTime();
        renderBooking(); break;
      case 'bk-remove': bk.items = bk.items.filter(x => x !== d.id); bkFixTime(); renderBooking(); break;
      case 'bk-continue': if (bk.time != null) { bk.step = 'details'; bk.err = {}; renderBooking(); } break;
    }
  });

  document.addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'rvSort') { ui.rv.sort = el.value; ui.rv.page = 1; renderReviews(); }
    else if (el.id === 'rvRating') { ui.rv.rating = Number(el.value); ui.rv.page = 1; renderReviews(); }
    else if (el.id === 'rvStaff') { ui.rv.staff = el.value; ui.rv.page = 1; renderReviews(); }
    else if (el.id === 'rvService') { ui.rv.service = el.value; ui.rv.page = 1; renderReviews(); }
    else if (el.id === 'bkStaff') { bk.staffId = el.value; bkFixTime(); renderBooking(); }
    else if (el.id === 'bkDate' && el.value) { bk.date = el.value; bk.time = null; bk.scroll = null; bkFixTime(); renderBooking(); }
    else if (el.id === 'rfFile') readPhoto(el.files[0]);
  });

  document.addEventListener('input', e => {
    const el = e.target;
    if (el.id === 'svcSearch') {
      ui.query = el.value;
      renderServices(true);
    }
  });

  document.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'bkForm') bkConfirm();
    else if (e.target.id === 'reviewForm') submitReview(e.target);
    else if (e.target.id === 'reportForm') { closeOverlay(e.target.closest('.overlay')); toast(t('reportSent')); }
  });

  document.addEventListener('keydown', e => {
    if (!stack.length) return;
    if (e.key === 'Escape') closeOverlay();
    else if (lb && stack[stack.length - 1] === lb.el && lb.list.length > 1) {
      if (e.key === 'ArrowLeft') lbMove(-1);
      if (e.key === 'ArrowRight') lbMove(1);
    }
  });

  $('#btnAppointments').dataset.action = 'appointments';

  /* sticky bar appears once the name and address scroll away */
  new IntersectionObserver(([en]) => {
    const show = !en.isIntersecting && en.boundingClientRect.top < 0;
    const sb = $('#stickybar');
    sb.classList.toggle('show', show);
    sb.setAttribute('aria-hidden', String(!show));
  }, { threshold: 0 }).observe($('#headline'));

  renderAll();
})();
