/* LaunchKit site builder: live website preview with inline editing, drag-to-reorder sections, layout styles and a logo. */
(function () {
  'use strict';
  var SECS = {
    nav: { n: 'Header', menu: '' }, hero: { n: 'Hero', req: 1 }, services: { n: 'Services', menu: 'Services' }, about: { n: 'About', menu: 'About' },
    gallery: { n: 'Photos', menu: 'Photos' }, reviews: { n: 'Reviews', menu: 'Reviews' }, contact: { n: 'Contact and booking', menu: 'Contact' },
    faq: { n: 'FAQ', menu: 'FAQ', custom: 1 }, pricing: { n: 'Pricing', menu: 'Pricing', custom: 1 }, footer: { n: 'Footer' }
  };
  var CORE = ['hero', 'services', 'about', 'gallery', 'reviews', 'contact'];
  var STYLES = [{ k: 'clean', n: 'Clean' }, { k: 'bold', n: 'Bold' }, { k: 'split', n: 'Split' }, { k: 'minimal', n: 'Minimal' }];
  var LOGOS = [{ k: 'circle', n: 'Circle' }, { k: 'square', n: 'Square' }, { k: 'ring', n: 'Ring' }, { k: 'upload', n: 'My logo' }];
  var DEF_TITLES = { services: 'What we offer', about: 'About us', gallery: 'Our work', reviews: 'What customers say', contact: 'Get in touch', faq: 'Questions', pricing: 'Pricing' };
  var DEF_ABOUT = 'Tell your story here: who you are, what you do and why customers choose you. We help you write the final version after you order.';
  var DEF_FAQ = [
    { q: 'How do I book?', a: 'Tap the button on this page or send us a message.' },
    { q: 'Where do you work?', a: 'Add your service area here.' },
    { q: 'How do I get a price?', a: 'Message us what you need and we reply with a quote.' }
  ];
  var DEF_PRICE = 'Ask for a quote';
  var BASE_W = 960;

  function clip(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').replace(/^\s+/, '').slice(0, n); }
  function okImg(s) { return typeof s === 'string' && s.length <= 140000 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(s); }
  function has(a, v) { return a.indexOf(v) > -1; }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function hexRgb(h) { return [parseInt(h.substr(1, 2), 16) || 0, parseInt(h.substr(3, 2), 16) || 0, parseInt(h.substr(5, 2), 16) || 0]; }
  function rgba(h, a) { var c = hexRgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  // Pure: normalized copy of an order's layout (never trusts what is in localStorage).
  function normLayout(o) {
    var L = (o && o.layout && typeof o.layout === 'object') ? o.layout : {};
    var out = { v: 1, tpl: 'clean', mode: 'phone', tools: true, logo: { k: 'circle', img: '' }, cta: clip(L.cta, 30), titles: {}, faq: [], prices: [], sections: [] };
    if (STYLES.some(function (s) { return s.k === L.tpl; })) out.tpl = L.tpl;
    if (L.mode === 'desk') out.mode = 'desk';
    out.tools = L.tools !== false;
    if (L.logo && LOGOS.some(function (x) { return x.k === L.logo.k; })) out.logo.k = L.logo.k;
    if (L.logo && okImg(L.logo.img)) out.logo.img = L.logo.img;
    if (out.logo.k === 'upload' && !out.logo.img) out.logo.k = 'circle';
    if (L.titles && typeof L.titles === 'object') Object.keys(DEF_TITLES).forEach(function (k) { var v = clip(L.titles[k], 40); if (v) out.titles[k] = v; });
    var fq = Array.isArray(L.faq) ? L.faq : [];
    for (var i = 0; i < 4; i++) { var src = fq[i] || {}; var d = DEF_FAQ[i]; if (!fq[i] && !d) break; out.faq.push({ q: clip(src.q, 80) || (d ? d.q : ''), a: clip(src.a, 200) || (d ? d.a : '') }); }
    out.faq = out.faq.filter(function (f) { return f.q || f.a; });
    var pr = Array.isArray(L.prices) ? L.prices : [];
    for (var j = 0; j < 6; j++) out.prices.push(clip(pr[j], 30));
    var seen = {}, list = [];
    (Array.isArray(L.sections) ? L.sections : []).forEach(function (s) {
      if (!s || !SECS[s.id] || seen[s.id] || s.id === 'nav' || s.id === 'footer') return;
      seen[s.id] = 1; list.push({ id: s.id, on: s.id === 'hero' ? true : s.on !== false });
    });
    CORE.forEach(function (id) { if (!seen[id]) { seen[id] = 1; list.push({ id: id, on: true }); } });
    out.sections = [{ id: 'nav', on: true }].concat(list, [{ id: 'footer', on: true }]);
    return out;
  }
  function normServices(o) { var a = Array.isArray(o && o.services) ? o.services : []; return a.slice(0, 6).map(function (x) { return clip(x, 40); }); }
  function visibleIds(L) { return L.sections.filter(function (s) { return s.on; }).map(function (s) { return s.id; }); }

  // Plain-text summary of the layout, for the review step and the thank-you email.
  function describe(o, defs) {
    var L = normLayout(o), t = defs || {}, svc = normServices(o).filter(function (x) { return x.trim(); });
    var style = STYLES.filter(function (s) { return s.k === L.tpl; })[0].n;
    var vis = L.sections.filter(function (s) { return s.on; }).map(function (s) { return SECS[s.id].n; });
    var hid = L.sections.filter(function (s) { return !s.on; }).map(function (s) { return SECS[s.id].n; });
    var edited = Object.keys(L.titles).map(function (k) { return SECS[k].n + ': "' + L.titles[k] + '"'; });
    var faq = has(visibleIds(L), 'faq') ? L.faq.length : 0;
    return {
      style: style, order: vis, hidden: hid,
      services: svc.length ? svc : (t.sv || []), servicesSuggested: !svc.length,
      about: clip(o && o.about, 300), cta: L.cta || t.cta || '',
      logo: L.logo.k === 'upload' ? 'Uploaded image (please attach it to your email)' : (LOGOS.filter(function (x) { return x.k === L.logo.k; })[0].n + ' with your initials'),
      titles: edited, faqCount: faq, faq: has(visibleIds(L), 'faq') ? L.faq : [], pricing: has(visibleIds(L), 'pricing'),
      prices: L.prices, mode: L.mode
    };
  }

  function create(api) {
    var o = api.o, L, seen = {}, lastSig = '', root = null, siteEl = null, scaleEl = null, viewEl = null, built = false, persistT = 0;
    function ensure() { o.layout = normLayout(o); o.services = normServices(o); o.about = clip(o.about, 300); L = o.layout; }
    ensure();
    function $(id) { return document.getElementById(id); }
    function t() { return api.typeOf(); }
    function services() { return o.services.length ? o.services : t().sv; }
    function isOn(id) { return L.sections.some(function (s) { return s.id === id && s.on; }); }
    function save() { api.persist(); }
    function announce(msg) { var l = $('sb-live'); if (l) l.textContent = msg; }

    // ----- text bindings (preview <-> form) -----
    function getVal(key) {
      var p = key.split(':'), i = +p[1];
      switch (p[0]) {
        case 'biz': return api.bizName();
        case 'tag': return api.tagline();
        case 'city': return o.city || '';
        case 'phone': return o.phone || '';
        case 'email': return o.email || '';
        case 'about': return o.about || DEF_ABOUT;
        case 'cta': return L.cta || t().cta;
        case 'title': return L.titles[p[1]] || DEF_TITLES[p[1]] || '';
        case 'svc': return services()[i] || '';
        case 'faqq': return L.faq[i] ? L.faq[i].q : '';
        case 'faqa': return L.faq[i] ? L.faq[i].a : '';
        case 'price': return L.prices[i] || DEF_PRICE;
      }
      return '';
    }
    function isDefault(key) {
      var p = key.split(':'), i = +p[1];
      switch (p[0]) {
        case 'biz': return !o.biz.trim();
        case 'tag': return !o.tag.trim();
        case 'about': return !o.about;
        case 'cta': return !L.cta;
        case 'title': return !L.titles[p[1]];
        case 'svc': return !o.services.length;
        case 'faqq': return !!DEF_FAQ[i] && L.faq[i] && L.faq[i].q === DEF_FAQ[i].q;
        case 'faqa': return !!DEF_FAQ[i] && L.faq[i] && L.faq[i].a === DEF_FAQ[i].a;
        case 'price': return !L.prices[i];
      }
      return false;
    }
    var MAX = { biz: 40, tag: 70, city: 30, phone: 24, email: 60, about: 300, cta: 30, title: 40, svc: 40, faqq: 80, faqa: 200, price: 30 };
    function setVal(key, v) {
      var p = key.split(':'), i = +p[1];
      v = clip(v, MAX[p[0]]);
      switch (p[0]) {
        case 'biz': case 'tag': case 'city': case 'phone': case 'email': api.setField(p[0], v); return;
        case 'about': o.about = v; break;
        case 'cta': L.cta = (v === t().cta) ? '' : v; break;
        case 'title': if (!v || v === DEF_TITLES[p[1]]) delete L.titles[p[1]]; else L.titles[p[1]] = v; break;
        case 'svc': var a = services().slice(); a[i] = v; o.services = a; break;
        case 'faqq': if (L.faq[i]) L.faq[i].q = v; break;
        case 'faqa': if (L.faq[i]) L.faq[i].a = v; break;
        case 'price': L.prices[i] = (v === DEF_PRICE) ? '' : v; break;
      }
      save();
    }
    function selectAll(node) { try { var r = document.createRange(); r.selectNodeContents(node); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { /* ignore */ } }
    function editable(node, key, label, ph) {
      node.className += ' sb-ed'; node.setAttribute('contenteditable', 'true'); node.setAttribute('role', 'textbox'); node.setAttribute('aria-label', label); node.setAttribute('spellcheck', 'true');
      node.dataset.bind = key; node.dataset.ph = ph || 'Type here'; node.textContent = getVal(key);
      node.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); node.blur(); } });
      node.addEventListener('paste', function (e) { e.preventDefault(); var tx = (e.clipboardData || window.clipboardData).getData('text'); document.execCommand('insertText', false, String(tx).replace(/\s+/g, ' ')); });
      node.addEventListener('focus', function () { if (isDefault(key)) setTimeout(function () { if (document.activeElement === node && isDefault(key)) selectAll(node); }, 0); });
      node.addEventListener('input', function () {
        var max = MAX[key.split(':')[0]], v = node.textContent;
        if (v.length > max) { node.textContent = v.slice(0, max); v = node.textContent; selectEnd(node); }
        setVal(key, v); api.changed();
      });
      node.addEventListener('blur', function () {
        var empty = !node.textContent.trim(), svc = key.indexOf('svc:') === 0;
        if (empty) setVal(key, '');
        if (svc) { o.services = o.services.map(function (x) { return x.trim(); }).filter(Boolean); save(); }
        api.changed(true);
        if (empty) setTimeout(function () { if (!siteEl || !siteEl.contains(document.activeElement) || document.activeElement === siteEl) rebuild(); else sync(); }, 120);
      });
      return node;
    }
    function selectEnd(node) { try { var r = document.createRange(); r.selectNodeContents(node); r.collapse(false); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { /* ignore */ } }
    function bound(node, key) { node.dataset.bind = key; node.textContent = getVal(key); return node; }

    // ----- logo -----
    function logoNode(size) {
      var f = api.font(), n;
      if (L.logo.k === 'upload' && L.logo.img) { n = mk('img', 'lmark'); n.src = L.logo.img; n.alt = ''; n.style.cssText = 'width:' + size + 'px;height:' + size + 'px;object-fit:contain;border-radius:' + Math.round(size * 0.18) + 'px;background:#fff'; return n; }
      n = mk('span', 'lmark', api.initials());
      var ac = o.ac, base = 'width:' + size + 'px;height:' + size + 'px;font-family:' + f.css + ';font-weight:' + f.w + ';font-size:' + Math.round(size * 0.42) + 'px;';
      if (L.logo.k === 'square') n.style.cssText = base + 'border-radius:' + Math.round(size * 0.2) + 'px;background:' + ac + ';color:' + api.ink(ac);
      else if (L.logo.k === 'ring') n.style.cssText = base + 'background:transparent;color:' + ac + ';box-shadow:inset 0 0 0 ' + Math.max(2, Math.round(size * 0.08)) + 'px ' + ac;
      else n.style.cssText = base + 'background:' + ac + ';color:' + api.ink(ac);
      return n;
    }
    function logoHTML(size) { var d = document.createElement('div'); d.appendChild(logoNode(size)); return d.innerHTML; }

    // ----- section builders -----
    function sec(id, idx, body) {
      var w = mk('div', 'sb-sec sb-s-' + id); w.dataset.sec = id;
      if (!seen[id]) { w.classList.add('sb-new'); w.style.setProperty('--d', (Math.min(idx, 8) * 0.12) + 's'); }
      if (L.tools && id !== 'nav' && id !== 'footer') w.appendChild(bar(id));
      body.className += ' sb-body'; w.appendChild(body); return w;
    }
    function bar(id) {
      var b = mk('div', 'sb-bar'), nm = SECS[id].n;
      var h = mk('button', 'sb-h', '⠿'); h.type = 'button'; h.setAttribute('aria-label', 'Drag ' + nm + ' to move it'); h.title = 'Drag to move';
      var lab = mk('span', 'sb-lab', nm);
      var up = mk('button', 'sb-b', '↑'); up.type = 'button'; up.setAttribute('aria-label', 'Move ' + nm + ' up'); up.dataset.act = 'up';
      var dn = mk('button', 'sb-b', '↓'); dn.type = 'button'; dn.setAttribute('aria-label', 'Move ' + nm + ' down'); dn.dataset.act = 'down';
      b.appendChild(h); b.appendChild(lab); b.appendChild(up); b.appendChild(dn);
      if (!SECS[id].req) { var hd = mk('button', 'sb-b sb-txt', 'Hide'); hd.type = 'button'; hd.setAttribute('aria-label', 'Hide ' + nm); hd.dataset.act = 'hide'; b.appendChild(hd); }
      return b;
    }
    function h2(id) { return editable(mk('h2'), 'title:' + id, 'Section title', 'Section title'); }
    function buildNav() {
      var n = mk('div', 'sb-nav'); var brand = mk('div', 'sb-brand'); brand.appendChild(logoNode(28));
      brand.appendChild(editable(mk('b', 'sb-name'), 'biz', 'Business name', 'Your business name')); n.appendChild(brand);
      var menu = mk('div', 'sb-menu');
      L.sections.forEach(function (s) { if (s.on && SECS[s.id].menu) menu.appendChild(mk('span', null, SECS[s.id].menu)); });
      n.appendChild(menu); n.appendChild(mk('span', 'sb-burger', '☰')); return n;
    }
    function buildHero() {
      var h = mk('div', 'sb-hero'), art = mk('div', 'sb-art'); art.appendChild(logoNode(72)); h.appendChild(art);
      var tx = mk('div', 'sb-htx');
      tx.appendChild(editable(mk('h1'), 'biz', 'Headline (your business name)', 'Your business name'));
      tx.appendChild(editable(mk('p', 'sb-tag'), 'tag', 'Tagline', 'What you do, in a few words'));
      var act = mk('div', 'sb-act'); act.appendChild(editable(mk('span', 'sb-btn'), 'cta', 'Button text', 'Button text')); act.appendChild(mk('span', 'sb-btn2', 'Learn more'));
      tx.appendChild(act); h.appendChild(tx); return h;
    }
    function buildServices() {
      var s = mk('div', 'sb-pad'); s.appendChild(h2('services')); var g = mk('div', 'sb-cards');
      services().forEach(function (x, i) { var c = mk('div', 'sb-card'); c.appendChild(mk('i', 'sb-dot')); c.appendChild(editable(mk('span', 'sb-cn'), 'svc:' + i, 'Service name', 'Service name')); g.appendChild(c); });
      s.appendChild(g); return s;
    }
    function buildAbout() {
      var s = mk('div', 'sb-pad'); s.appendChild(h2('about')); s.appendChild(editable(mk('p', 'sb-ab'), 'about', 'About text', 'Tell your story')); return s;
    }
    function buildGallery() {
      var s = mk('div', 'sb-pad'); s.appendChild(h2('gallery')); var g = mk('div', 'sb-gal');
      for (var i = 0; i < 6; i++) g.appendChild(mk('div', 'sb-tile', 'Your photo'));
      s.appendChild(g); s.appendChild(mk('p', 'sb-cap', 'Send us your photos after you order and we place them here.')); return s;
    }
    function buildReviews() {
      var s = mk('div', 'sb-pad'); s.appendChild(h2('reviews')); var r = mk('div', 'sb-rev');
      r.appendChild(mk('b', null, 'Your real reviews go here')); r.appendChild(mk('span', null, 'We never write fake reviews. Add real ones as your customers send them.')); s.appendChild(r); return s;
    }
    function buildContact() {
      var s = mk('div', 'sb-pad'); s.appendChild(h2('contact')); var rows = mk('div', 'sb-crow');
      [['Phone', 'phone', 'Your phone number'], ['Email', 'email', api.defaultEmail()], ['Area', 'city', 'Your city or area']].forEach(function (r) {
        var d = mk('div', 'sb-cl'); d.appendChild(mk('small', null, r[0])); d.appendChild(editable(mk('span', 'sb-cv'), r[1], r[0], r[2])); rows.appendChild(d);
      });
      s.appendChild(rows); var b = mk('span', 'sb-btn'); b.setAttribute('aria-hidden', 'true'); s.appendChild(bound(b, 'cta')); return s;
    }
    function buildFaq() {
      var s = mk('div', 'sb-pad'); s.appendChild(h2('faq'));
      L.faq.forEach(function (f, i) { var d = mk('div', 'sb-q'); d.appendChild(editable(mk('b'), 'faqq:' + i, 'Question', 'Question')); d.appendChild(editable(mk('p'), 'faqa:' + i, 'Answer', 'Answer')); s.appendChild(d); });
      return s;
    }
    function buildPricing() {
      var s = mk('div', 'sb-pad'); s.appendChild(h2('pricing')); var tb = mk('div', 'sb-price');
      services().forEach(function (x, i) { var r = mk('div', 'sb-pr'); r.appendChild(bound(mk('span'), 'svc:' + i)); r.appendChild(editable(mk('b'), 'price:' + i, 'Price', DEF_PRICE)); tb.appendChild(r); });
      s.appendChild(tb); return s;
    }
    function buildFooter() {
      var f = mk('div', 'sb-foot'); f.appendChild(mk('span', null, '© ' + new Date().getFullYear() + ' ')); f.appendChild(bound(mk('span'), 'biz')); f.appendChild(mk('span', 'sb-fa', ' · ' + api.siteAddr())); return f;
    }
    var BUILD = { nav: buildNav, hero: buildHero, services: buildServices, about: buildAbout, gallery: buildGallery, reviews: buildReviews, contact: buildContact, faq: buildFaq, pricing: buildPricing, footer: buildFooter };

    // ----- frame -----
    function sig() {
      return JSON.stringify([L.tpl, L.mode, L.tools, L.logo.k, L.logo.img.length, L.sections, L.faq.length, o.services.length, o.bg, o.ac, o.f, api.kitKey(), L.logo.img ? 1 : 0]);
    }
    function buildFrame() {
      var f = $('sb-frame'); if (!f) return false;
      f.innerHTML = ''; f.className = 'sb-frame sb-' + L.mode;
      var chrome = mk('div', 'sb-chrome'); var url = mk('span', 'sb-url'); url.id = 'sb-url'; chrome.appendChild(url); f.appendChild(chrome);
      viewEl = mk('div', 'sb-view'); viewEl.id = 'sb-view'; scaleEl = mk('div', 'sb-scale'); siteEl = mk('div', 'sb-site'); siteEl.id = 'sb-site';
      scaleEl.appendChild(siteEl); viewEl.appendChild(scaleEl); f.appendChild(viewEl);
      return true;
    }
    function applyTheme() {
      var bg = o.bg, fg = api.ink(bg), ac = o.ac, ff = api.font();
      var st = siteEl.style;
      st.setProperty('--sb-bg', bg); st.setProperty('--sb-fg', fg); st.setProperty('--sb-ac', ac); st.setProperty('--sb-acfg', api.ink(ac));
      st.setProperty('--sb-ff', ff.css); st.setProperty('--sb-fw', ff.w);
      st.setProperty('--sb-line', rgba(fg === '#14141A' ? '#14141A' : '#F5F6FA', 0.16)); st.setProperty('--sb-tint', rgba(fg === '#14141A' ? '#14141A' : '#F5F6FA', 0.06));
      st.setProperty('--sb-actint', rgba(ac, 0.18)); st.setProperty('--sb-mute', rgba(fg === '#14141A' ? '#14141A' : '#F5F6FA', 0.72));
    }
    function fit() {
      if (!siteEl || !viewEl) return;
      if (L.mode === 'desk') {
        var k = Math.max(0.2, Math.min(1, viewEl.clientWidth / BASE_W));
        siteEl.style.transform = 'scale(' + k + ')'; siteEl.style.setProperty('--bk', String(Math.min(3, 1 / k).toFixed(2)));
        scaleEl.style.height = Math.ceil(siteEl.offsetHeight * k) + 'px';
      } else { siteEl.style.transform = ''; siteEl.style.removeProperty('--bk'); scaleEl.style.height = ''; }
    }
    function scaleNow() { if (L.mode !== 'desk' || !siteEl) return 1; return Math.max(0.2, Math.min(1, viewEl.clientWidth / BASE_W)); }
    function rebuild() {
      if (!built) return;
      var keepTop = viewEl ? viewEl.scrollTop : 0;
      if (!siteEl || !siteEl.isConnected) buildFrame();
      siteEl.className = 'sb-site tpl-' + L.tpl + ' w-' + L.mode + (L.tools ? ' tools' : '');
      applyTheme(); siteEl.innerHTML = '';
      var idx = 0;
      L.sections.forEach(function (s) { if (!s.on) { delete seen[s.id]; return; } siteEl.appendChild(sec(s.id, idx++, BUILD[s.id]())); });
      L.sections.forEach(function (s) { if (s.on) seen[s.id] = 1; });
      var u = $('sb-url'); if (u) u.textContent = '🔒 ' + api.siteAddr();
      lastSig = sig(); fit(); viewEl.scrollTop = keepTop;
      renderPanel(); renderControls();
    }
    function sync() {
      if (!built || !siteEl) return;
      var nodes = siteEl.querySelectorAll('[data-bind]');
      for (var i = 0; i < nodes.length; i++) { var n = nodes[i]; if (n === document.activeElement) continue; var v = getVal(n.dataset.bind); if (n.textContent !== v) n.textContent = v; }
      var u = $('sb-url'); if (u) u.textContent = '🔒 ' + api.siteAddr();
      fit();
    }
    function refresh() {
      if (!built) return;
      var step = $('step2'); if (step && step.hidden) return;
      L = o.layout;
      if (sig() !== lastSig || !siteEl || !siteEl.isConnected) rebuild(); else sync();
    }

    // ----- layout operations -----
    function movable() { return L.sections.filter(function (s) { return s.id !== 'nav' && s.id !== 'footer'; }); }
    function commit(msg) { save(); rebuild(); api.changed(true); if (msg) announce(msg); }
    function moveTo(id, beforeId, afterId) {
      var arr = L.sections, cur = arr.filter(function (s) { return s.id === id; })[0]; if (!cur) return;
      var rest = arr.filter(function (s) { return s.id !== id; });
      var at = -1;
      if (beforeId) at = rest.map(function (s) { return s.id; }).indexOf(beforeId);
      else if (afterId) at = rest.map(function (s) { return s.id; }).indexOf(afterId) + 1;
      if (at < 1) at = 1;
      var lastIdx = rest.length - 1; if (at > lastIdx) at = lastIdx;
      rest.splice(at, 0, cur);
      if (rest.map(function (s) { return s.id; }).join() === arr.map(function (s) { return s.id; }).join()) return;
      L.sections = rest; var pos = movable().map(function (s) { return s.id; }).indexOf(id) + 1;
      commit('Moved ' + SECS[id].n + ' to position ' + pos + ' of ' + movable().length);
    }
    function step(id, dir, visibleOnly) {
      var ids = movable().filter(function (s) { return !visibleOnly || s.on; }).map(function (s) { return s.id; });
      var i = ids.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= ids.length) { announce(SECS[id].n + ' is already ' + (dir < 0 ? 'first' : 'last')); return; }
      if (dir < 0) moveTo(id, ids[j], null); else moveTo(id, null, ids[j]);
    }
    function setOn(id, on) { var s = L.sections.filter(function (x) { return x.id === id; })[0]; if (!s || SECS[id].req) return; s.on = on; if (!on) delete seen[id]; commit(SECS[id].n + (on ? ' shown' : ' hidden')); }
    function addSection(id) {
      if (L.sections.some(function (s) { return s.id === id; })) return;
      var at = L.sections.map(function (s) { return s.id; }).indexOf('contact'); if (at < 0) at = L.sections.length - 1;
      L.sections.splice(at, 0, { id: id, on: true }); delete seen[id]; commit(SECS[id].n + ' section added');
      setTimeout(function () { var n = siteEl && siteEl.querySelector('[data-sec="' + id + '"]'); if (n && n.scrollIntoView) n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 60);
    }
    function removeSection(id) { L.sections = L.sections.filter(function (s) { return s.id !== id; }); delete seen[id]; commit(SECS[id].n + ' section removed'); }

    // ----- sortable (pointer events: mouse, pen and touch) -----
    function sortable(cfg) {
      var st = null;
      function scrollNow() { var sr = cfg.scroller && cfg.scroller(); return (sr ? sr.scrollTop : 0) + (window.pageYOffset || 0); }
      function clearMarks() { var m = cfg.container.querySelectorAll('.sb-before,.sb-after'); for (var i = 0; i < m.length; i++) m[i].classList.remove('sb-before', 'sb-after'); }
      function others() { return Array.prototype.filter.call(cfg.container.querySelectorAll(cfg.item), function (x) { return x !== st.item && cfg.ok(x); }); }
      function update() {
        if (!st) return;
        var dy = (st.y - st.y0) + (scrollNow() - st.s0);
        st.item.style.transform = 'translateY(' + (dy / st.k).toFixed(1) + 'px)';
        var os = others(), idx = 0;
        os.forEach(function (x) { var r = x.getBoundingClientRect(); if (r.top + r.height / 2 < st.y) idx++; });
        clearMarks();
        st.before = os[idx] || null; st.after = os[os.length - 1] || null; st.idx = idx;
        if (st.before) st.before.classList.add('sb-before'); else if (st.after) st.after.classList.add('sb-after');
      }
      function loop() {
        if (!st) return;
        var sr = cfg.scroller && cfg.scroller(), y = st.y, done = false;
        if (sr && sr.scrollHeight > sr.clientHeight) { var r = sr.getBoundingClientRect(); if (y > r.top && y < r.top + 40) { sr.scrollTop -= 10; done = true; } else if (y < r.bottom && y > r.bottom - 40) { sr.scrollTop += 10; done = true; } }
        if (!done) { if (y < 50) window.scrollBy(0, -10); else if (y > window.innerHeight - 50) window.scrollBy(0, 10); }
        update(); st.raf = requestAnimationFrame(loop);
      }
      function end(cancel) {
        if (!st) return; var s = st; st = null; cancelAnimationFrame(s.raf);
        s.item.classList.remove('sb-drag'); s.item.style.transform = ''; document.body.classList.remove('sb-dragging');
        var m = cfg.container.querySelectorAll('.sb-before,.sb-after'); for (var i = 0; i < m.length; i++) m[i].classList.remove('sb-before', 'sb-after');
        if (!cancel && (s.before || s.after)) cfg.move(s.id, s.before ? cfg.id(s.before) : null, s.after ? cfg.id(s.after) : null);
      }
      cfg.container.addEventListener('pointerdown', function (e) {
        var h = e.target.closest && e.target.closest(cfg.handle); if (!h || !cfg.container.contains(h)) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        var item = h.closest(cfg.item); if (!item || !cfg.ok(item)) return;
        e.preventDefault();
        try { h.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
        st = { h: h, item: item, id: cfg.id(item), y0: e.clientY, y: e.clientY, pid: e.pointerId, k: cfg.scale ? cfg.scale() : 1, s0: 0, raf: 0, before: null, after: null };
        st.s0 = scrollNow(); item.classList.add('sb-drag'); document.body.classList.add('sb-dragging'); loop();
      });
      cfg.container.addEventListener('pointermove', function (e) { if (st && e.pointerId === st.pid) st.y = e.clientY; });
      cfg.container.addEventListener('pointerup', function (e) { if (st && e.pointerId === st.pid) { st.y = e.clientY; update(); end(false); } });
      cfg.container.addEventListener('pointercancel', function (e) { if (st && e.pointerId === st.pid) end(true); });
    }

    // ----- side panel and controls -----
    function renderPanel() {
      var box = $('sb-sections'); if (!box) return; box.innerHTML = '';
      L.sections.forEach(function (s) {
        var nm = SECS[s.id].n, pinned = s.id === 'nav' || s.id === 'footer';
        var row = mk('div', 'sbp-item' + (s.on ? '' : ' off') + (pinned ? ' pin' : '')); row.dataset.id = s.id;
        if (pinned) { row.appendChild(mk('span', 'sbp-lock', '🔒')); row.appendChild(mk('span', 'sbp-n', nm + (s.id === 'nav' ? ' (always first)' : ' (always last)'))); box.appendChild(row); return; }
        var h = mk('button', 'sbp-h', '⠿'); h.type = 'button'; h.setAttribute('aria-label', 'Drag ' + nm + ' to move it');
        row.appendChild(h); row.appendChild(mk('span', 'sbp-n', nm + (s.on ? '' : ' (hidden)')));
        var up = mk('button', 'sbp-b', '↑'); up.type = 'button'; up.setAttribute('aria-label', 'Move ' + nm + ' up'); up.dataset.act = 'up';
        var dn = mk('button', 'sbp-b', '↓'); dn.type = 'button'; dn.setAttribute('aria-label', 'Move ' + nm + ' down'); dn.dataset.act = 'down';
        row.appendChild(up); row.appendChild(dn);
        if (!SECS[s.id].req) { var tg = mk('button', 'sbp-b sbp-txt', s.on ? 'Hide' : 'Show'); tg.type = 'button'; tg.dataset.act = s.on ? 'hide' : 'show'; tg.setAttribute('aria-label', (s.on ? 'Hide ' : 'Show ') + nm); row.appendChild(tg); }
        if (SECS[s.id].custom) { var rm = mk('button', 'sbp-b sbp-txt', 'Remove'); rm.type = 'button'; rm.dataset.act = 'remove'; rm.setAttribute('aria-label', 'Remove ' + nm); row.appendChild(rm); }
        box.appendChild(row);
      });
      var add = $('sb-add'); if (add) {
        add.innerHTML = ''; var left = ['faq', 'pricing'].filter(function (id) { return !L.sections.some(function (s) { return s.id === id; }); });
        add.appendChild(mk('span', 'small', left.length ? 'Add a section: ' : 'Extra sections added.'));
        left.forEach(function (id) { var b = mk('button', 'btn2 sb-addb', '+ ' + SECS[id].n); b.type = 'button'; b.dataset.add = id; add.appendChild(b); });
      }
    }
    function renderControls() {
      var st = $('sb-styles'); if (st) {
        st.innerHTML = '';
        STYLES.forEach(function (s) { var b = mk('button', 'sb-style', s.n); b.type = 'button'; b.dataset.k = s.k; b.setAttribute('aria-pressed', String(L.tpl === s.k)); st.appendChild(b); });
      }
      var md = $('sb-modes'); if (md) {
        md.innerHTML = '';
        [['phone', 'Phone'], ['desk', 'Desktop']].forEach(function (m) { var b = mk('button', 'sb-seg', m[1]); b.type = 'button'; b.dataset.m = m[0]; b.setAttribute('aria-pressed', String(L.mode === m[0])); md.appendChild(b); });
      }
      var tk = $('sb-toolschk'); if (tk) tk.checked = !!L.tools;
      var lg = $('sb-logos'); if (lg) {
        lg.innerHTML = '';
        LOGOS.forEach(function (x) {
          if (x.k === 'upload' && !L.logo.img) return;
          var b = mk('button', 'sb-logo'); b.type = 'button'; b.dataset.k = x.k; b.setAttribute('aria-pressed', String(L.logo.k === x.k)); b.setAttribute('aria-label', 'Logo style: ' + x.n);
          var save0 = L.logo.k; var prev = L.logo.k; L.logo.k = x.k; var node = logoNode(40); L.logo.k = prev; void save0;
          b.appendChild(node); b.appendChild(mk('small', null, x.n)); lg.appendChild(b);
        });
        var up = mk('button', 'btn2 sb-upb', L.logo.img ? 'Replace my logo' : 'Upload my logo'); up.type = 'button'; up.id = 'sb-logo-up'; lg.appendChild(up);
        if (L.logo.img) { var rm = mk('button', 'btn2 sb-upb', 'Remove my logo'); rm.type = 'button'; rm.id = 'sb-logo-rm'; lg.appendChild(rm); }
      }
    }

    // ----- logo upload -----
    function readLogo(file, done) {
      if (!file || !/^image\/(png|jpeg|webp|gif)$/.test(file.type)) return done('Please choose a PNG, JPG or WebP image.');
      if (file.size > 8 * 1024 * 1024) return done('That file is too big. Try one under 8 MB.');
      var rd = new FileReader();
      rd.onerror = function () { done('We couldn’t read that file.'); };
      rd.onload = function () {
        var im = new Image();
        im.onerror = function () { done('We couldn’t read that image.'); };
        im.onload = function () {
          var sc = Math.min(1, 192 / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * sc)), h = Math.max(1, Math.round(im.height * sc));
          var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, w, h);
          var url = cv.toDataURL('image/png');
          if (url.length > 120000) { cx.globalCompositeOperation = 'destination-over'; cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); url = cv.toDataURL('image/jpeg', 0.85); }
          if (!okImg(url)) return done('That image is too detailed. Try a simpler one.');
          done('', url);
        };
        im.src = rd.result;
      };
      rd.readAsDataURL(file);
    }

    // ----- wiring -----
    function init() {
      if (built) return; var f = $('sb-frame'); if (!f) return;
      built = true; buildFrame();
      // the frame is rebuilt only when siteEl is missing; listeners live on stable parents
      var stage = $('sb-frame');
      stage.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button[data-act]'); if (!b) return;
        var s = b.closest('.sb-sec'); if (!s) return; var id = s.dataset.sec, a = b.dataset.act;
        if (a === 'up') step(id, -1, true); else if (a === 'down') step(id, 1, true); else if (a === 'hide') setOn(id, false);
      });
      var pnl = $('sb-sections');
      pnl.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button[data-act]'); if (!b) return;
        var id = b.closest('.sbp-item').dataset.id, a = b.dataset.act;
        if (a === 'up') step(id, -1, false); else if (a === 'down') step(id, 1, false); else if (a === 'hide') setOn(id, false); else if (a === 'show') setOn(id, true); else if (a === 'remove') removeSection(id);
      });
      sortable({ container: pnl, item: '.sbp-item', handle: '.sbp-h', ok: function (x) { return !x.classList.contains('pin'); }, id: function (x) { return x.dataset.id; }, move: moveTo, scale: function () { return 1; }, scroller: null });
      $('sb-add').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-add]'); if (b) addSection(b.dataset.add); });
      $('sb-styles').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-k]'); if (!b) return; L.tpl = b.dataset.k; save(); rebuild(); api.changed(true); announce(b.textContent + ' style'); });
      $('sb-modes').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-m]'); if (!b) return; L.mode = b.dataset.m; save(); buildFrame(); rebuild(); });
      $('sb-toolschk').addEventListener('change', function (e) { L.tools = e.target.checked; save(); rebuild(); });
      var file = $('sb-logo-file');
      $('sb-logos').addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button'); if (!b) return;
        if (b.id === 'sb-logo-up') { file.click(); return; }
        if (b.id === 'sb-logo-rm') { L.logo = { k: 'circle', img: '' }; save(); rebuild(); api.changed(true); return; }
        if (b.dataset.k) { L.logo.k = b.dataset.k; save(); rebuild(); api.changed(true); }
      });
      file.addEventListener('change', function () {
        var msg = $('sb-logo-msg'); msg.textContent = '';
        readLogo(file.files && file.files[0], function (err, url) {
          file.value = '';
          if (err) { msg.textContent = err; return; }
          L.logo = { k: 'upload', img: url }; save(); rebuild(); api.changed(true); msg.textContent = 'Logo added. It stays in this browser; you will attach the file when you email us your details.';
        });
      });
      if (window.ResizeObserver) { var ro = new ResizeObserver(function () { fit(); }); ro.observe($('sb-frame')); } else window.addEventListener('resize', fit);
      window.addEventListener('pagehide', save);
    }
    // frame rebuilds replace siteEl; re-attach the preview sortable on the new element
    var origBuildFrame = buildFrame;
    buildFrame = function () { var r = origBuildFrame(); if (r && built && siteEl && !siteEl.dataset.sortable) { siteEl.dataset.sortable = '1'; sortable({ container: siteEl, item: '.sb-sec', handle: '.sb-h', ok: function (x) { return !!x.dataset.sec && x.dataset.sec !== 'nav' && x.dataset.sec !== 'footer'; }, id: function (x) { return x.dataset.sec; }, move: moveTo, scale: scaleNow, scroller: function () { return viewEl; } }); } return r; };
    return { init: init, refresh: refresh, sync: sync, rebuild: rebuild, logoHTML: logoHTML, layout: function () { return o.layout; }, ensure: ensure };
  }

  window.LKSite = { create: create, describe: describe, normLayout: normLayout, SECS: SECS, STYLES: STYLES };
})();
