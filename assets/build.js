/* FirstShopSign "Build your kit": pick a kit, customize, preview, add extras, review, pay. */
(function () {
  'use strict';
  var S = window.LKShop, C = window.LKCards, LK = window.LK || {};
  if (!S || !C) return;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '\u0026amp;', '<': '\u0026lt;', '>': '\u0026gt;', '"': '\u0026quot;', "'": '\u0026#39;' }[c]; }); }
  function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').replace(/^\s+/, '').slice(0, n); }

  var TYPES = [
    { g: 'Home and local services', k: 'service', n: 'Home services (lawn, cleaning, washing)', tag: 'Reliable help around your home', cta: 'Get a free quote', sv: ['Lawn mowing', 'Pressure washing', 'Yard cleanup'] },
    { g: 'Home and local services', k: 'lawn', n: 'Lawn care and landscaping', tag: 'Clean cuts and tidy yards', cta: 'Get a free quote', sv: ['Lawn mowing', 'Edging and trimming', 'Landscaping'] },
    { g: 'Home and local services', k: 'cleaning', n: 'House and office cleaning', tag: 'A spotless space without the stress', cta: 'Book a cleaning', sv: ['House cleaning', 'Deep cleans', 'Move-out cleaning'] },
    { g: 'Home and local services', k: 'pressure', n: 'Pressure washing', tag: 'Driveways, decks and siding, like new', cta: 'Get a free quote', sv: ['Driveways', 'Decks and patios', 'House siding'] },
    { g: 'Home and local services', k: 'handyman', n: 'Handyman and repairs', tag: 'Small jobs done right', cta: 'Request a quote', sv: ['Repairs', 'Furniture assembly', 'Mounting and installs'] },
    { g: 'Home and local services', k: 'construction', n: 'Construction and remodeling', tag: 'Solid work, clear quotes, built to last', cta: 'Request an estimate', sv: ['Remodels', 'Additions and framing', 'Repairs'] },
    { g: 'Home and local services', k: 'hvac', n: 'HVAC (heating and cooling)', tag: 'Stay comfortable all year', cta: 'Schedule service', sv: ['Furnace service', 'AC tune-ups', 'Filter changes'] },
    { g: 'Home and local services', k: 'trades', n: 'Plumbing and electrical', tag: 'Reliable fixes from people who show up', cta: 'Request service', sv: ['Repairs', 'Installs', 'Inspections'] },
    { g: 'Home and local services', k: 'detailing', n: 'Auto detailing and car wash', tag: 'Your car, showroom clean', cta: 'Book a detail', sv: ['Interior detail', 'Exterior wash and wax', 'Full detail'] },
    { g: 'Home and local services', k: 'moving', n: 'Moving and junk hauling', tag: 'Heavy lifting, handled', cta: 'Get a quote', sv: ['Local moves', 'Junk removal', 'Loading help'] },
    { g: 'Home and local services', k: 'pets', n: 'Pet care and dog walking', tag: 'Happy pets, happy owners', cta: 'Book a visit', sv: ['Dog walking', 'Pet sitting', 'Washing'] },
    { g: 'Home and local services', k: 'babysitting', n: 'Babysitting and childcare', tag: 'Caring help for busy families', cta: 'Check availability', sv: ['Date-night sitting', 'After-school care', 'Weekend help'] },
    { g: 'Lessons and coaching', k: 'tutor', n: 'Tutoring and lessons', tag: 'Lessons that make it click', cta: 'Book a lesson', sv: ['Math help', 'Reading', 'Music lessons'] },
    { g: 'Lessons and coaching', k: 'music', n: 'Music lessons', tag: 'Learn to play, at your pace', cta: 'Book a lesson', sv: ['Guitar', 'Piano', 'Voice'] },
    { g: 'Lessons and coaching', k: 'fitness', n: 'Fitness and coaching', tag: 'Get stronger, one session at a time', cta: 'Book a session', sv: ['1-on-1 training', 'Group workouts', 'Meal tips'] },
    { g: 'Beauty, photo and events', k: 'beauty', n: 'Beauty, hair and nails', tag: 'Look good, feel good', cta: 'Book now', sv: ['Nails', 'Lashes', 'Hair styling'] },
    { g: 'Beauty, photo and events', k: 'barber', n: 'Barber shop', tag: 'Fresh cuts, clean lines', cta: 'Book a cut', sv: ['Haircuts', 'Fades', 'Beard trims'] },
    { g: 'Beauty, photo and events', k: 'creative', n: 'Creative (photo, art, design)', tag: 'Creative work in your style', cta: 'See my work', sv: ['Photo shoots', 'Custom art', 'Design'] },
    { g: 'Beauty, photo and events', k: 'video', n: 'Photo and video (weddings, events, brands)', tag: 'Moments captured the way you remember them', cta: 'Check dates', sv: ['Event photos', 'Videography', 'Portraits'] },
    { g: 'Beauty, photo and events', k: 'events', n: 'Events and DJ', tag: 'Make your event one to remember', cta: 'Check dates', sv: ['Parties', 'Weddings', 'Community events'] },
    { g: 'Food and selling', k: 'food', n: 'Food and treats', tag: 'Homemade treats, made fresh', cta: 'Order now', sv: ['Cookies', 'Cupcakes', 'Party trays'] },
    { g: 'Food and selling', k: 'catering', n: 'Catering and meal prep', tag: 'Good food for every occasion', cta: 'Request a menu', sv: ['Party catering', 'Weekly meal prep', 'Custom menus'] },
    { g: 'Food and selling', k: 'foodtruck', n: 'Food truck', tag: 'Find us, then follow your nose', cta: 'See where we are', sv: ['Menu', 'Event bookings', 'Weekly locations'] },
    { g: 'Food and selling', k: 'shop', n: 'Online shop or resale', tag: 'Cool finds, fair prices', cta: 'Shop now', sv: ['New drops', 'Best sellers', 'Gift picks'] },
    { g: 'Food and selling', k: 'clothing', n: 'Clothing brand', tag: 'Original designs, made to wear', cta: 'Shop the drop', sv: ['New drop', 'T-shirts and hoodies', 'Accessories'] },
    { g: 'Food and selling', k: 'crafts', n: 'Handmade and crafts', tag: 'Handmade with care', cta: 'Shop handmade', sv: ['Custom orders', 'Gifts', 'Best sellers'] },
    { g: 'Tech, online and other', k: 'tech', n: 'Tech help', tag: 'Tech help without the headache', cta: 'Get help', sv: ['Phone setup', 'PC repair', 'Wi-Fi fixes'] },
    { g: 'Tech, online and other', k: 'webdesign', n: 'Web and design studio', tag: 'Websites and designs that look sharp', cta: 'Start a project', sv: ['Websites', 'Logos and branding', 'Social graphics'] },
    { g: 'Tech, online and other', k: 'creator', n: 'Gaming, streaming and content', tag: 'Streams, videos and community', cta: 'Watch now', sv: ['Live streams', 'Videos', 'Merch'] },
    { g: 'Tech, online and other', k: 'crypto', n: 'Crypto and markets (news, education)', tag: 'Market news and explainers in plain English', cta: 'Read the latest', sv: ['Market news', 'Beginner guides', 'Watchlist tracking'] },
    { g: 'Tech, online and other', k: 'consulting', n: 'Consulting and freelance', tag: 'Expert help for your next project', cta: 'Book a call', sv: ['Consulting', 'Project work', 'Ongoing support'] },
    { g: 'Tech, online and other', k: 'realestate', n: 'Real estate helper (photos, staging, showing prep)', tag: 'Helping homes look their best', cta: 'Get in touch', sv: ['Listing photos', 'Home staging', 'Showing prep'] },
    { g: 'Tech, online and other', k: 'nonprofit', n: 'Nonprofit, club or community group', tag: 'Bringing people together', cta: 'Get involved', sv: ['Events', 'Volunteer', 'Donate'] },
    { g: 'Tech, online and other', k: 'other', n: 'Other / something else', tag: 'Here to help', cta: 'Get in touch', sv: ['Service one', 'Service two', 'Service three'] }
  ];
  function cleanType(s) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').replace(/^\s+/, '').slice(0, 60); }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function typeOf(o) {
    var own = o.type === 'other' ? cleanType(o.typeOther).trim() : '';
    if (own) return { k: 'other', g: TYPES[TYPES.length - 1].g, own: true, n: own, tag: cap1(own) + ' you can count on', cta: 'Get in touch', sv: [cap1(own).slice(0, 40), 'Custom requests', 'Questions and quotes'] };
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].k === o.type) return TYPES[i]; return TYPES[0];
  }

  function fresh(prev) {
    var o = { v: 1, ref: S.newRef(), kit: '', biz: '', type: 'service', city: '', tag: '', handle: '', p: 1, bg: '#0F1226', ac: '#7C6CFF', f: 1, t: 1, name: '', title: '', phone: '', email: '', print: '', ad: false, adExtra: false, aiChat: false, platform: 'TikTok', paid: {}, pending: '', created: Date.now() };
    if (prev) ['biz', 'type', 'city', 'tag', 'handle', 'p', 'bg', 'ac', 'f', 't', 'name', 'title', 'phone', 'email', 'about', 'domain', 'domName', 'typeOther'].forEach(function (k) { if (prev[k] != null) o[k] = prev[k]; });
    if (prev) { try { if (prev.services) o.services = JSON.parse(JSON.stringify(prev.services)); if (prev.layout) o.layout = JSON.parse(JSON.stringify(prev.layout)); if (prev.domBackups) o.domBackups = prev.domBackups.slice(0, 2); } catch (e) { /* ignore */ } }
    return o;
  }
  var saved = S.load();
  var o = (saved && saved.v === 1 && !(saved.paid && saved.kit && saved.paid[saved.kit])) ? saved : fresh(saved);
  if (!o.paid) o.paid = {};
  if (saved && saved.paid && saved.kit && saved.paid[saved.kit]) {
    var left = S.payments(saved).filter(function (p) { return !p.keys.every(function (k) { return saved.paid[k]; }); });
    if (left.length) { var bn = el('div', 'msg soon'); bn.innerHTML = 'You still have unpaid extras from your last order. <a href="thank-you.html">Finish them here</a>, or start a new kit below.'; $('bk').insertBefore(bn, $('bk').children[2]); }
  }
  var qs = new URLSearchParams(location.search);
  if (S.KITS[qs.get('kit')]) o.kit = qs.get('kit');
  if (S.EXTRAS[qs.get('extra')] && S.EXTRAS[qs.get('extra')].group === 'print') o.print = qs.get('extra');
  function persist() { o.typeName = typeOf(o).n; S.save(o); }

  // ---------- derived ----------
  function sl() { return S.slug(o.biz, 30) || 'yourbiz'; }
  function bizName() { return o.biz.trim() || 'Your Business'; }
  function tagline() { return o.tag.trim() || typeOf(o).tag; }
  function handle() { var h = String(o.handle || '').replace(/[^A-Za-z0-9._]/g, '').slice(0, 30); return h || sl().slice(0, 30); }
  function kit() { return S.KITS[o.kit]; }
  // Domain endings included with Launch Kit / Plus (year-1 cost about $15 or less). Pricier ones are shown greyed out.
  var DOM_OK = ['com', 'net', 'org', 'us', 'dev', 'app', 'xyz'], DOM_NO = ['co', 'io', 'shop', 'biz'];
  function domOk(d) { var m = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.([a-z]+)$/.exec(String(d || '')); return !!(m && DOM_OK.indexOf(m[2]) > -1); }
  function domain() { return domOk(o.domain) ? o.domain : sl() + '.com'; }
  function backups() { return (o.domBackups || []).filter(function (d) { return domOk(d) && d !== domain(); }).slice(0, 2); }
  function siteAddr() { return kit() && kit().domain ? domain() : sl() + '.pages.dev'; }
  function hasCards() { return (kit() && kit().cards) || S.extrasOf(o).some(function (k) { return S.EXTRAS[k].cards; }); }
  function font() { return C.FONTS[(o.f || 1) - 1]; }
  function lum(h) { var r = parseInt(h.substr(1, 2), 16), g = parseInt(h.substr(3, 2), 16), b = parseInt(h.substr(5, 2), 16); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
  function ink(bg) { return lum(bg) > 0.6 ? '#14141A' : '#F5F6FA'; }
  function initials() { var w = bizName().split(/\s+/).filter(Boolean); return ((w[0] || 'Y')[0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
  function igBio() { var t = typeOf(o), L = [tagline()]; if (o.city.trim()) L.push('📍 ' + o.city.trim()); L.push(t.cta + ' 👇'); return L.join('\n').slice(0, 150); }
  function ttBio() { return (tagline() + (o.city.trim() ? ' · ' + o.city.trim() : '')).slice(0, 80); }
  function emails() { var n = kit() ? kit().emails : 0, d = domain(), list = ['hello@' + d, 'orders@' + d, 'you@' + d]; return list.slice(0, n); }

  // ---------- step 1: kits ----------
  var kitsBox = $('kits');
  Object.keys(S.KITS).forEach(function (k) {
    var K = S.KITS[k], b = el('button', 'kit'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.kit = k;
    b.innerHTML = (K.badge ? '<span class="tag">' + esc(K.badge) + '</span>' : '') +
      '<span class="kit-top"><b>' + esc(K.name) + '</b><span class="kit-price">' + S.money(K.price) + (K.was ? ' <s>' + S.money(K.was) + '</s>' : '') + '</span></span>' +
      '<span class="kit-for">' + esc(K.tagline) + '</span><ul class="check">' + K.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' +
      '<span class="kit-pick">Choose ' + esc(K.name) + '</span>';
    b.addEventListener('click', function () {
      var first = !o.kit; o.kit = k;
      if (k === 'plus' && o.print && o.print !== 'printBundle') o.print = '';
      persist(); render(); show(2); if (first || true) scrollTo('step2');
    });
    kitsBox.appendChild(b);
  });

  // ---------- live website builder ----------
  var SB = window.LKSite ? window.LKSite.create({
    o: o, persist: persist, typeOf: function () { return typeOf(o); }, bizName: bizName, tagline: tagline, font: font, ink: ink, initials: initials, siteAddr: siteAddr,
    kitKey: function () { return o.kit; }, defaultEmail: function () { return kit() && kit().domain ? 'hello@' + domain() : 'Your email'; },
    setField: function (k, v) {
      o[k] = v; if (k === 'biz' && !handleTouched) o.handle = '';
      var id = 'f-' + k, e = $(id); if (e && e.value !== v) e.value = v;
      persist();
    },
    changed: function () { render(); }
  }) : null;


  // ---------- domain search (Launch Kit / Plus) ----------
  var domWrap = $('dom-wrap'), dom = { res: null, sugg: [], busy: false, msg: '', seq: 0, timer: 0, autoFor: '' };
  function domNorm(raw) {
    var s = String(raw || '').toLowerCase().trim().slice(0, 120).replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').split(/[\/?#@]/)[0].replace(/\s+/g, '');
    var parts = s.split('.').filter(Boolean), tld = '';
    if (parts.length > 1) { tld = parts.pop().replace(/[^a-z]/g, ''); s = parts.join(''); }
    var name = s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9-]+/g, '').replace(/-+/g, '-').replace(/^-+|-+$/g, '').slice(0, 63).replace(/-+$/, '');
    return name.length >= 2 ? { name: name, tld: tld } : null;
  }
  function domStatus(d) {
    var all = (dom.res ? dom.res.results : []).concat(dom.sugg);
    for (var i = 0; i < all.length; i++) if (all[i].domain === d) return all[i].status === 'available' ? 'available when checked' : all[i].status === 'taken' ? 'taken, pick another' : 'not checked yet';
    return domOk(o.domain) ? '' : 'not checked yet';
  }
  function domEndpoint() { var u = LK.chatEndpoint || ''; return u ? u.replace(/\/+$/, '') + '/domain' : ''; }
  function domFallback(q, msg) {
    var want = DOM_OK.indexOf(q.tld) > -1 ? q.tld : 'com';
    dom.res = { name: q.name, tld: want, results: [want].concat(DOM_OK.filter(function (t) { return t !== want; })).map(function (t) { return { domain: q.name + '.' + t, tld: t, status: 'unknown' }; }) };
    dom.sugg = []; dom.msg = msg;
  }
  function domCheck() {
    if (!domWrap || !kit() || !kit().domain) return;
    var inp = $('dom-q'), q = domNorm(inp.value || sl());
    clearTimeout(dom.timer);
    if (!q) { dom.msg = 'Type at least 2 letters or numbers.'; renderDomain(); return; }
    if (q.tld && DOM_OK.indexOf(q.tld) === -1) dom.notIncl = q.tld; else dom.notIncl = '';
    var my = ++dom.seq, url = domEndpoint();
    dom.busy = true; dom.msg = 'Checking ' + q.name + '…'; renderDomain();
    if (!url || typeof fetch !== 'function') { dom.busy = false; domFallback(q, 'Live check isn’t available right now. You can still pick one. We’ll check it before we register it and use your backup if it’s taken.'); renderDomain(); return; }
    var ctl = typeof AbortController === 'function' ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    fetch(url + '?name=' + encodeURIComponent(q.name + (q.tld ? '.' + q.tld : '')) + '&type=' + encodeURIComponent(o.type || '') + '&city=' + encodeURIComponent(o.city || ''), { signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (r.status === 429) throw new Error('slow'); if (!r.ok) throw new Error('bad'); return r.json(); })
      .then(function (j) {
        if (my !== dom.seq) return;
        if (!j || !j.results) throw new Error('bad');
        dom.res = j; dom.sugg = j.suggestions || [];
        var a = j.results.filter(function (x) { return x.status === 'available'; }).length;
        dom.msg = j.results[0].status === 'available' ? j.results[0].domain + ' is free. Tap “Use this” to pick it.' : (a || dom.sugg.length ? j.results[0].domain + ' is ' + (j.results[0].status === 'taken' ? 'taken' : 'couldn’t be checked') + '. Here are free options.' : 'That name is taken on every included ending. Try another name.');
      })
      .catch(function (e) {
        if (my !== dom.seq) return;
        domFallback(q, e && e.message === 'slow' ? 'You’re checking a lot. Wait a minute and try again, or pick one below anyway.' : 'We couldn’t check right now. You can still pick one. We’ll check it before we register it and use your backup if it’s taken.');
      })
      .then(function () { clearTimeout(to); if (my !== dom.seq) return; dom.busy = false; renderDomain(); renderSummary(); renderSite(); });
  }
  function domPick(d, asBackup) {
    if (!domOk(d)) return;
    var bk = (o.domBackups || []).filter(function (x) { return domOk(x) && x !== d; });
    if (asBackup) { if (d === o.domain) return; bk.push(d); }
    else { if (domOk(o.domain) && o.domain !== d) bk.unshift(o.domain); o.domain = d; }
    o.domBackups = bk.filter(function (x, i, a) { return x !== o.domain && a.indexOf(x) === i; }).slice(0, 2);
    persist(); render();
  }
  function domRow(d, st, extra) {
    var on = d === domain() && domOk(o.domain), isBk = backups().indexOf(d) > -1, label = { available: 'Available', taken: 'Taken', unknown: 'Couldn’t check', checking: 'Checking…', no: 'Not included' }[st];
    var act = '';
    if (st === 'no') act = '';
    else if (on) act = '<span class="dom-tag">✓ Your pick</span>';
    else if (isBk) act = '<span class="dom-tag">Backup</span><button type="button" class="alt" data-dact="unbak" data-d="' + esc(d) + '" aria-label="Remove ' + esc(d) + ' from backups">Remove</button>';
    else if (st !== 'taken' && st !== 'checking') {
      act = '<button type="button" data-dact="use" data-d="' + esc(d) + '">Use this</button>';
      if (domOk(o.domain) && backups().length < 2) act += '<button type="button" class="alt" data-dact="bak" data-d="' + esc(d) + '">+ Backup</button>';
    }
    return '<div class="dom-row' + (on ? ' on' : '') + (st === 'no' ? ' off' : '') + '"><span class="dom-name">' + esc(d) + '</span><span class="dom-st st-' + st + '">' + label + '</span>' + (extra || '') + '<span class="dom-act">' + act + '</span></div>';
  }
  function renderDomain() {
    if (!domWrap) return;
    var K = kit(), on = !!(K && K.domain);
    $('dom-on').hidden = !on; $('dom-off').hidden = !!on || !K;
    if (!K) return;
    if (!on) {
      $('dom-off').innerHTML = '<p class="small" style="margin:0">Starter uses a free web address: <b>' + esc(sl()) + '.pages.dev</b>. Want your own domain, like ' + esc(sl()) + '.com? It’s included for year 1 with Launch Kit (' + S.money(S.KITS.launch.price) + ') and Plus.</p><button type="button" class="btn2" id="dom-up">Switch to Launch Kit</button>';
      return;
    }
    var inp = $('dom-q'); inp.placeholder = sl();
    if (inp !== document.activeElement && inp.value !== (o.domName || '')) inp.value = o.domName || '';
    $('dom-go').disabled = dom.busy; $('dom-go').textContent = dom.busy ? 'Checking…' : 'Check';
    $('dom-msg').textContent = dom.msg + (dom.notIncl ? ' .' + dom.notIncl + ' isn’t included, so we checked the included endings.' : '');
    var h = '';
    if (dom.res) {
      dom.res.results.forEach(function (r) { h += domRow(r.domain, dom.busy ? 'checking' : r.status); });
      h += '<p class="small dom-no">Not included (pricier endings): ' + DOM_NO.map(function (t) { return '.' + t; }).join(', ') + '</p>';
    }
    $('dom-list').innerHTML = h;
    $('dom-sugg').innerHTML = dom.sugg.length && !dom.busy ? '<p class="dom-h">Free ideas close to your name</p><p class="small" style="margin:2px 0 0">Pick a name that doesn’t copy another company’s brand.</p><div class="dom-list">' + dom.sugg.map(function (s) { return domRow(s.domain, 'available'); }).join('') + '</div>' : '';
    // When their first choice is taken, show the free ideas first so they don't have to scroll past the taken list.
    var first = dom.res && dom.res.results[0], sg = $('dom-sugg'), ls = $('dom-list');
    if (first && first.status !== 'available' && dom.sugg.length) { if (sg.nextSibling !== ls) ls.parentNode.insertBefore(sg, ls); }
    else if (ls.nextSibling !== sg) ls.parentNode.insertBefore(sg, ls.nextSibling);
    var bk = backups();
    $('dom-pick').innerHTML = domOk(o.domain)
      ? '<b>Your pick:</b> ' + esc(o.domain) + '<br><b>Backups:</b> ' + (bk.length ? bk.map(esc).join(', ') : '<span class="small">none yet. Tap “+ Backup” on 1–2 others in case your pick gets taken.</span>')
      : '<span class="small">Nothing picked yet. If you skip this, we’ll use ' + esc(sl()) + '.com or the closest free name.</span>';
  }
  if (domWrap) {
    domWrap.innerHTML = '<h3 class="bk-h3">Your domain</h3>' +
      '<div id="dom-on"><p class="small dom-lead">Included for year 1 with your kit. Type the name you want and we’ll check which endings are free.</p>' +
      '<div class="dom-search"><input type="text" id="dom-q" maxlength="80" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="yourbiz" aria-label="Domain name you want"><button type="button" class="btn" id="dom-go">Check</button></div>' +
      '<p id="dom-msg" class="small" role="status" aria-live="polite"></p><div id="dom-list" class="dom-list"></div><div id="dom-sugg"></div><div id="dom-pick" class="dom-pick"></div>' +
      '<p class="small dom-note">We’ll register it for you after you order. If it gets taken before then, we’ll use your backup. Included endings: .com, .net, .org, .us, .dev, .app, .xyz. After year 1, renewal is billed to you at the registrar’s price (about $7–$15 a year for these endings).</p></div>' +
      '<div id="dom-off" class="dom-off" hidden></div>';
    $('dom-q').addEventListener('input', function () {
      o.domName = clean($('dom-q').value, 80); persist();
      clearTimeout(dom.timer); if (domNorm(o.domName)) dom.timer = setTimeout(domCheck, 900);
    });
    $('dom-q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); domCheck(); } });
    $('dom-go').addEventListener('click', domCheck);
    domWrap.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-dact],#dom-up') : null; if (!t) return;
      if (t.id === 'dom-up') { var kb = document.querySelector('.kit[data-kit="launch"]'); if (kb) kb.click(); setTimeout(function () { scrollTo('dom-wrap'); domAuto(); }, 60); return; }
      var d = t.getAttribute('data-d'), a = t.getAttribute('data-dact');
      if (a === 'use') domPick(d, false); else if (a === 'bak') domPick(d, true);
      else if (a === 'unbak') { o.domBackups = (o.domBackups || []).filter(function (x) { return x !== d; }); persist(); render(); }
    });
    $('f-biz').addEventListener('change', function () { if (!o.domName) domAuto(true); });
  }
  // Check the business name once, the first time the domain box is shown (or when the name changes and they haven't typed a domain).
  function domAuto(force) {
    if (!domWrap || !kit() || !kit().domain || !o.biz.trim()) return;
    var key = o.domName || sl();
    if (!force && dom.autoFor === key) return;
    dom.autoFor = key; domCheck();
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-go-dom]'); if (a) { e.preventDefault(); scrollTo('dom-wrap'); } });

  // ---------- step 2: fields ----------
  var typeSel = $('f-type');
  var tgrp = {};
  TYPES.forEach(function (t) {
    var og = tgrp[t.g]; if (!og) { og = tgrp[t.g] = document.createElement('optgroup'); og.label = t.g; typeSel.appendChild(og); }
    var op = el('option', null, t.n); op.value = t.k; og.appendChild(op);
  });
  // "Other": the customer types their own business type (max 60 characters).
  var toRow = el('label', 'full'); toRow.id = 'typeother-row'; toRow.hidden = o.type !== 'other'; toRow.style.display = toRow.hidden ? 'none' : '';
  toRow.innerHTML = 'Your type of business <span class="req">(up to 60 characters)</span><input type="text" id="f-typeother" maxlength="60" autocomplete="off" placeholder="e.g. Mobile bike repair">';
  typeSel.parentNode.parentNode.insertBefore(toRow, typeSel.parentNode.nextSibling);
  var toIn = $('f-typeother'); toIn.value = o.typeOther || '';
  toIn.addEventListener('input', function () { o.typeOther = cleanType(toIn.value); persist(); render(); });
  var FIELDS = { 'f-biz': ['biz', 40], 'f-type': ['type', 20], 'f-city': ['city', 30], 'f-tag': ['tag', 70], 'f-handle': ['handle', 31], 'f-name': ['name', 40], 'f-title': ['title', 40], 'f-phone': ['phone', 24], 'f-email': ['email', 60] };
  var handleTouched = !!o.handle;
  Object.keys(FIELDS).forEach(function (id) {
    var f = FIELDS[id], e = $(id); e.value = o[f[0]] || '';
    e.addEventListener(e.tagName === 'SELECT' ? 'change' : 'input', function () {
      var v = clean(e.value, f[1]);
      if (f[0] === 'handle') { v = v.replace(/^@/, '').replace(/[^A-Za-z0-9._]/g, ''); handleTouched = !!v; }
      o[f[0]] = v;
      if (f[0] === 'biz' && !handleTouched) o.handle = '';
      persist(); render();
    });
  });
  var fsv = $('f-services'), fab = $('f-about');
  fsv.value = (o.services || []).join('\n'); fab.value = o.about || '';
  fsv.addEventListener('input', function () { o.services = fsv.value.split('\n').map(function (x) { return clean(x, 40); }).filter(function (x) { return x.trim(); }).slice(0, 6); persist(); render(); });
  fab.addEventListener('input', function () { o.about = clean(fab.value, 300); persist(); render(); });
  fsv.addEventListener('blur', function () { render(); });
  // colors
  var sw = $('sw-grid');
  C.PALETTES.forEach(function (p, i) {
    var b = el('button', 'sw'); b.type = 'button'; b.style.background = 'linear-gradient(135deg,' + p.bg + ' 55%,' + p.ac + ' 55%)';
    b.setAttribute('aria-label', p.n + ' colors'); b.appendChild(el('span', null, p.n)); b.dataset.p = String(i + 1);
    b.addEventListener('click', function () { o.p = i + 1; o.bg = p.bg; o.ac = p.ac; $('custom-row').hidden = true; persist(); render(); });
    sw.appendChild(b);
  });
  var cust = el('button', 'sw'); cust.type = 'button'; cust.id = 'sw-custom'; cust.dataset.p = 'x'; cust.appendChild(el('span', null, 'Custom'));
  cust.addEventListener('click', function () { o.p = 'x'; o.bg = $('c-bg').value.toUpperCase(); o.ac = $('c-ac').value.toUpperCase(); $('custom-row').hidden = false; persist(); render(); });
  sw.appendChild(cust);
  ['c-bg', 'c-ac'].forEach(function (id) { $(id).addEventListener('input', function () { o.p = 'x'; o.bg = $('c-bg').value.toUpperCase(); o.ac = $('c-ac').value.toUpperCase(); persist(); render(); }); });
  if (o.p === 'x') { $('c-bg').value = o.bg.toLowerCase(); $('c-ac').value = o.ac.toLowerCase(); $('custom-row').hidden = false; }
  // fonts
  var fg = $('font-grid');
  C.FONTS.forEach(function (f, i) {
    var b = el('button', 'font-btn', 'Aa ' + f.n); b.type = 'button'; b.style.fontFamily = f.css; b.style.fontWeight = f.w; b.dataset.f = String(i + 1);
    b.addEventListener('click', function () { o.f = i + 1; persist(); render(); });
    fg.appendChild(b);
  });
  // card templates
  var tg = $('tpl-grid');
  C.TEMPLATES.forEach(function (n, i) {
    var b = el('button', 'tpl'); b.type = 'button'; b.dataset.t = String(i + 1); b.textContent = n;
    b.addEventListener('click', function () { o.t = i + 1; persist(); render(); });
    tg.appendChild(b);
  });

  // ---------- previews ----------
  var curPane = 'brand';
  function panes() {
    var p = [['brand', 'Logo \u0026 email'], ['social', 'Social bios']];
    if (kit() && kit().posts) p.push(['posts', 'Posts']);
    if (hasCards()) p.push(['cards', 'Cards']);
    if (o.ad) p.push(['ad', 'Ad']);
    return p;
  }
  function renderTabs() {
    var list = panes(), box = $('pvtabs'); box.innerHTML = '';
    if (!list.some(function (x) { return x[0] === curPane; })) curPane = 'brand';
    list.forEach(function (x) {
      var b = el('button', 'pvtab', x[1]); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', x[0] === curPane ? 'true' : 'false'); b.dataset.pane = x[0];
      b.addEventListener('click', function () { curPane = x[0]; renderTabs(); });
      box.appendChild(b);
    });
    var ps = document.querySelectorAll('#pvpanes .pane');
    for (var i = 0; i < ps.length; i++) ps[i].hidden = ps[i].dataset.pane !== curPane;
  }
  function logoHTML(size) {
    if (SB) return SB.logoHTML(size);
    var f = font();
    return '<span class="lmark" style="width:' + size + 'px;height:' + size + 'px;background:' + o.ac + ';color:' + ink(o.ac) + ';font-family:' + esc(f.css) + ';font-weight:' + f.w + ';font-size:' + Math.round(size * 0.42) + 'px">' + esc(initials()) + '</span>';
  }
  function renderSite() {
    var K = kit() || S.KITS.starter;
    if (SB) SB.refresh();
    var n = $('site-note');
    if (n) n.textContent = (K.domain ? 'Your own domain for year 1: ' + domain() + (domOk(o.domain) ? '' : ' (check it in "Your domain" above)') + '. ' : 'Starter uses a free web address. Get your own domain with Launch Kit or Plus. ') + 'Your kit includes ' + K.pages.length + (K.pages.length === 1 ? ' page' : ' pages') + '; the sections above make up your home page.';
  }
  function renderBrand() {
    var f = font(), em = emails(), K = kit();
    var pal = o.p === 'x' ? 'Custom' : C.PALETTES[o.p - 1].n;
    $('brand-box').innerHTML =
      '<div class="bb-logo" style="background:' + o.bg + ';color:' + ink(o.bg) + '">' + logoHTML(64) + '<b style="font-family:' + esc(f.css) + ';font-weight:' + f.w + '">' + esc(bizName()) + '</b></div>' +
      '<p class="small">Logo sketch. Your real logo is designed by us after you order, using these colors and this font.</p>' +
      '<table class="td"><tbody>' +
      '<tr><th>Colors</th><td><span class="chip" style="background:' + o.bg + '"></span><span class="chip" style="background:' + o.ac + '"></span> ' + esc(pal) + '</td></tr>' +
      '<tr><th>Font style</th><td>' + esc(f.n) + '</td></tr>' +
      '<tr><th>Web address</th><td>' + esc(siteAddr()) + (K && K.domain ? '' : ' <span class="small">(free address)</span>') + '</td></tr>' +
      (K && K.domain && backups().length ? '<tr><th>Backup domains</th><td>' + backups().map(esc).join('<br>') + '</td></tr>' : '') +
      '<tr><th>Business email</th><td>' + (em.length ? em.map(esc).join('<br>') : 'Not in Starter. Launch Kit adds hello@' + esc(sl()) + '.com') + '</td></tr>' +
      '</tbody></table>';
  }
  function renderSocial() {
    var f = font(), ig = igBio(), tt = ttBio(), link = siteAddr();
    $('social-box').innerHTML =
      '<div class="soc"><div class="soc-h"><span class="soc-app">Instagram</span><span class="small">bio ' + ig.length + '/150</span></div>' +
      '<div class="soc-row">' + logoHTML(56) + '<div><b>@' + esc(handle()) + '</b><div class="small">' + esc(typeOf(o).n) + '</div></div></div>' +
      '<p class="soc-name" style="font-family:' + esc(f.css) + '">' + esc(bizName()) + '</p><p class="soc-bio">' + esc(ig).replace(/\n/g, '<br>') + '</p><p class="soc-link">' + esc(link) + '</p></div>' +
      '<div class="soc"><div class="soc-h"><span class="soc-app">TikTok</span><span class="small">bio ' + tt.length + '/80</span></div>' +
      '<div class="soc-row">' + logoHTML(56) + '<div><b>@' + esc(handle()) + '</b><div class="small">' + esc(bizName()) + '</div></div></div><p class="soc-bio">' + esc(tt) + '</p></div>' +
      '<p class="small">We check if @' + esc(handle()) + ' is free and write bios that fit each app. You create the accounts yourself on the official apps (they don’t allow anyone else to), then paste in the bio and picture.</p>';
  }
  function renderPosts() {
    var t = typeOf(o), f = font(), ideas = ['We’re open! 🎉', t.sv[0], t.cta + ' 👇'];
    $('posts-box').innerHTML = '<div class="posts">' + ideas.map(function (x, i) {
      var bg = i === 1 ? o.bg : o.ac; return '<div class="post" style="background:' + bg + ';color:' + ink(bg) + ';font-family:' + esc(f.css) + ';font-weight:' + f.w + '">' + esc(x) + '<small>' + esc(bizName()) + '</small></div>';
    }).join('') + '</div><p class="small">Examples. Plus includes a month of ready-to-post posts written for your business. You post them from your own accounts.</p>';
  }
  function renderAd() {
    var t = typeOf(o), f = font();
    $('ad-box').innerHTML = '<div class="adm"><div class="soc-row">' + logoHTML(36) + '<div><b>' + esc(bizName()) + '</b><div class="small">Sponsored</div></div></div>' +
      '<div class="adm-img" style="background:' + o.bg + ';color:' + ink(o.bg) + ';font-family:' + esc(f.css) + ';font-weight:' + f.w + '">' + esc(tagline()) + '<span style="background:' + o.ac + ';color:' + ink(o.ac) + '">' + esc(t.sv[0]) + '</span></div>' +
      '<div class="adm-cta"><span>' + esc(siteAddr()) + '</span><b>' + esc(t.cta) + '</b></div></div>' +
      '<p class="small">Example layout. Ad Starter gives you the ad text, image design and audience settings for Meta' + (o.adExtra ? ' plus ' + esc(o.platform) : '') + '. You run it and pay for ad spend in your own account. We don’t promise results.</p>';
  }
  function cardDesign() {
    return C.normalize({ t: o.t, p: o.p, bg: o.bg, ac: o.ac, f: o.f, biz: o.biz, name: o.name, title: o.title, phone: o.phone, email: o.email || (kit() && kit().domain ? 'hello@' + domain() : ''), web: '@' + handle(), tag: o.tag || typeOf(o).tag });
  }
  function renderCards() { if (!hasCards()) return; var d = cardDesign(); C.draw($('bk-front'), d, 'front', {}); C.draw($('bk-back'), d, 'back', {}); }
  function renderIncl() {
    var K = kit(); if (!K) return;
    var ex = S.extrasOf(o);
    $('incl').innerHTML = '<h3>What you get with ' + esc(K.name) + '</h3><ul class="check">' + K.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') +
      ex.map(function (k) { return '<li><b>Extra:</b> ' + esc(S.itemName(o, k)) + '</li>'; }).join('') + '</ul>';
  }

  // ---------- step 3: extras ----------
  function renderExtras() {
    var K = kit(); if (!K) return;
    var po = $('print-opts'); po.innerHTML = '';
    var opts = o.kit === 'plus' ? ['', 'printBundle'] : ['', 'printCards', 'printBundle', 'printIntl'];
    opts.forEach(function (k) {
      var E = S.EXTRAS[k], lab = el('label', 'opt' + (o.print === k ? ' on' : ''));
      var name = k ? S.itemName(o, k) : (o.kit === 'plus' ? 'Just the 100 cards included in Plus' : 'No printing');
      var desc = k ? (o.kit === 'plus' && E.plusDesc ? E.plusDesc : E.desc) : (o.kit === 'plus' ? 'Already in your kit. Shipped to a US address.' : 'You still get a digital logo you can use anywhere.');
      lab.innerHTML = '<input type="radio" name="print" value="' + k + '"' + (o.print === k ? ' checked' : '') + '><span><b>' + esc(name) + '</b><small>' + esc(desc) + '</small></span><em>' + (k ? '+' + S.money(E.price) : (o.kit === 'plus' ? 'Included' : '$0')) + '</em>';
      lab.querySelector('input').addEventListener('change', function () { o.print = k; if (S.EXTRAS[k] && S.EXTRAS[k].cards) curPane = 'cards'; persist(); render(); });
      po.appendChild(lab);
    });
    if (o.kit === 'plus') po.appendChild(el('p', 'small', 'Plus cards ship in the US only. Outside the US? Pick Launch Kit and add the International print pack.'));
    if (hasCards()) { var eb = el('button', 'btn2 block', 'Design your cards (layout, name, phone) ↑'); eb.type = 'button'; eb.id = 'edit-cards'; eb.style.marginTop = '4px'; eb.addEventListener('click', function () { curPane = 'cards'; renderTabs(); scrollTo('pvtabs'); }); po.appendChild(eb); }
    var ao = $('ad-opts'); ao.innerHTML = '';
    var A = S.EXTRAS.adStarter, a = el('label', 'opt' + (o.ad ? ' on' : ''));
    a.innerHTML = '<input type="checkbox" id="x-ad"' + (o.ad ? ' checked' : '') + '><span><b>' + esc(A.name) + '</b><small>' + esc(A.desc) + '</small></span><em>+' + S.money(A.price) + '</em>';
    a.querySelector('input').addEventListener('change', function (e) { o.ad = e.target.checked; if (!o.ad) o.adExtra = false; else curPane = 'ad'; persist(); render(); });
    ao.appendChild(a);
    if (o.ad) {
      var X = S.EXTRAS.adExtra, x = el('label', 'opt sub' + (o.adExtra ? ' on' : ''));
      x.innerHTML = '<input type="checkbox" id="x-adx"' + (o.adExtra ? ' checked' : '') + '><span><b>' + esc(X.name) + '</b><small>' + esc(X.desc) + '</small></span><em>+' + S.money(X.price) + '</em>';
      x.querySelector('input').addEventListener('change', function (e) { o.adExtra = e.target.checked; persist(); render(); });
      ao.appendChild(x);
      if (o.adExtra) {
        var pl = el('label', 'plat'); pl.textContent = 'Which platform?';
        var s = el('select'); s.id = 'x-plat';
        S.PLATFORMS.forEach(function (p) { var op = el('option', null, p); op.value = p; if (p === o.platform) op.selected = true; s.appendChild(op); });
        s.addEventListener('change', function () { o.platform = s.value; persist(); render(); });
        pl.appendChild(s); ao.appendChild(pl);
      }
    }
    var aiBox = $('ai-opts');
    if (aiBox) {
      aiBox.innerHTML = '';
      var AI = S.EXTRAS.aiChat, ai = el('label', 'opt' + (o.aiChat ? ' on' : ''));
      ai.innerHTML = '<input type="checkbox" id="x-aichat"' + (o.aiChat ? ' checked' : '') + '><span><b>' + esc(AI.name) + '</b><small>' + esc(AI.desc) + '</small></span><em>+' + S.money(AI.price) + '</em>';
      ai.querySelector('input').addEventListener('change', function (e) { o.aiChat = e.target.checked; persist(); render(); });
      aiBox.appendChild(ai);
    }
  }

  // ---------- step 4: summary ----------
  function websiteSummary() {
    if (!window.LKSite) return '';
    var D = window.LKSite.describe(o, { sv: typeOf(o).sv, cta: typeOf(o).cta }), r = '';
    function row(a, v) { if (v) r += '<tr><th>' + esc(a) + '</th><td style="text-align:left">' + esc(v) + '</td></tr>'; }
    row('Style', D.style); row('Section order', D.order.join(', ')); row('Hidden sections', D.hidden.join(', '));
    row('Services', D.services.join(', ') + (D.servicesSuggested ? ' (suggestions for your business type)' : '')); row('About text', D.about); row('Button text', D.cta);
    row('Section titles you changed', D.titles.join('; ')); row('Logo', D.logo);
    return '<h3 style="margin-top:18px">Your website layout</h3><table class="td" id="sum-site"><tbody>' + r + '</tbody></table>';
  }
  function domainSummary(K) {
    if (!K.domain) return '<h3 style="margin-top:18px">Your web address</h3><table class="td" id="sum-dom"><tbody><tr><th>Address</th><td style="text-align:left">' + esc(siteAddr()) + ' <span class="small">(free address)</span></td></tr></tbody></table>';
    var st = domStatus(domain()), bk = backups();
    return '<h3 style="margin-top:18px">Your domain</h3><table class="td" id="sum-dom"><tbody>' +
      '<tr><th>Domain</th><td style="text-align:left">' + esc(domain()) + (st ? ' <span class="small">(' + esc(st) + ')</span>' : '') + '</td></tr>' +
      '<tr><th>Backups</th><td style="text-align:left">' + (bk.length ? bk.map(esc).join(', ') : '<span class="small">None yet. <a href="#dom-wrap" data-go-dom="1">Add one</a></span>') + '</td></tr>' +
      '</tbody></table><p class="small">We’ll register it for you after you order. If it gets taken before then, we’ll use your backup.</p>';
  }
  function renderSummary() {
    var K = kit(); if (!K) return;
    var pays = S.payments(o), ex = S.extrasOf(o), tot = S.total(o);
    var rows = '<tr><th>FirstShopSign · ' + esc(K.name) + (K.was ? ' <span class="small">(founding price, regular ' + S.money(K.was) + ')</span>' : '') + '</th><td>' + S.money(K.price) + '</td></tr>';
    ex.forEach(function (k) { rows += '<tr><th>' + esc(S.itemName(o, k)) + (k === 'adExtra' ? ' (' + esc(o.platform) + ')' : '') + '</th><td>' + S.money(S.EXTRAS[k].price) + '</td></tr>'; });
    $('sum').innerHTML = '<h3>Your order</h3><p class="small">For <b>' + esc(bizName()) + '</b> · <span id="sum-type">' + esc(typeOf(o).n) + '</span> · ' + esc(o.p === 'x' ? 'Custom' : C.PALETTES[o.p - 1].n) + ' colors · ' + esc(font().n) + ' font</p>' +
      '<table class="td sumt"><tbody>' + rows + '<tr class="tot"><th>Total</th><td>' + S.money(tot) + '</td></tr></tbody></table>' +
      domainSummary(K) +
      websiteSummary() +
      '<p class="small">One-time, in US dollars. No subscription. ' + (K.domain ? 'After year 1, your domain renews with the registrar and is billed to you.' : '') + '</p>' +
      '<p class="small"><a href="#step1" data-go="1">Change kit</a> · <a href="#step2" data-go="2">Change design</a> · <a href="#step3" data-go="3">Change extras</a></p>';
    var h = '<h3>How paying works</h3>';
    if (pays.length === 1) h += '<p>One secure Stripe checkout for ' + S.money(tot) + '.</p>';
    else {
      h += '<p>You’ll pay in ' + pays.length + ' quick steps' + (pays.some(function (p) { return p.keys.length > 1; }) ? ' (some items are bundled into one checkout)' : ', because some extras are checked out separately') + '. Total is still ' + S.money(tot) + ':</p><ol class="payl">' +
        pays.map(function (p, i) { return '<li><b>' + S.money(p.price) + '</b> ' + esc(p.name) + (i === 0 ? ' <span class="small">(now)</span>' : ' <span class="small">(on the next page, right after)</span>') + '</li>'; }).join('') + '</ol>' +
        '<p class="small">Steps after the first are paid on the next page, with one tap each. Extras are only offered after your kit payment goes through. If you skip an extra, you’re not charged for it.</p>';
    }
    $('howpay').innerHTML = h;
    var first = pays[0];
    syncPay();
    $('pay').textContent = pays.length === 1 ? 'Pay ' + S.money(first.price) + ' securely' : 'Pay for ' + first.name + ' · ' + S.money(first.price);
  }

  // ---------- flow ----------
  var shown = 1;
  function show(n) { if (n > shown) shown = n; for (var i = 2; i <= 4; i++) $('step' + i).hidden = i > shown; renderBar(); if (SB && shown >= 2 && kit()) SB.refresh(); }
  function scrollTo(id) { var e = $(id); if (e && e.scrollIntoView) setTimeout(function () { e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30); }
  function needBiz(msgId) { if (o.biz.trim()) return true; var m = $(msgId) || $('msg2'); m.className = 'msg err'; m.textContent = 'Add your business name first. Everything in your preview uses it.'; show(2); scrollTo('step2'); setTimeout(function () { $('f-biz').focus(); }, 350); return false; }
  $('to3').addEventListener('click', function () { if (!needBiz('msg2')) return; $('msg2').className = ''; $('msg2').textContent = ''; show(3); scrollTo('step3'); });
  $('to4').addEventListener('click', function () { if (!needBiz('msg2')) return; show(4); render(); scrollTo('step4'); });
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-go]'); if (a) { e.preventDefault(); scrollTo('step' + a.getAttribute('data-go')); } });
  // Pay stays disabled until both the terms box and the age/parent box are ticked.
  function syncPay() { $('pay').disabled = !($('agree').checked && $('age-ok').checked); }
  $('agree').addEventListener('change', syncPay);
  $('age-ok').addEventListener('change', syncPay);
  syncPay();
  $('pay').addEventListener('click', function () {
    var m = $('msg4');
    if (!kit()) { m.className = 'msg err'; m.textContent = 'Pick a kit first.'; scrollTo('step1'); return; }
    if (!needBiz('msg4')) { m.className = 'msg err'; m.textContent = 'Add your business name first (step 2).'; return; }
    if (!$('agree').checked || !$('age-ok').checked) { m.className = 'msg err'; m.textContent = 'Please tick both boxes: agree to the refund policy and terms, and confirm you’re 18 or older or a parent/guardian buying for your teen.'; syncPay(); return; }
    var pays = S.payments(o), p = pays[0], url = S.checkoutUrl(o, p, '');
    if (LK.checkoutSoon || !url) { m.className = 'msg soon'; m.textContent = 'Checkout isn’t open right now. Email ' + (LK.supportEmail || 'us') + ' and we’ll help.'; return; }
    o.pending = p.id; o.payStarted = Date.now(); o.agreed = o.payStarted; persist();
    m.className = 'msg ok'; m.textContent = 'Saved. Opening secure Stripe checkout…';
    window.location.href = url;
  });
  function renderBar() {
    var bar = $('bar'); if (!kit()) { bar.hidden = true; return; }
    bar.hidden = false;
    $('bar-total').textContent = S.money(S.total(o));
    var ex = S.extrasOf(o).length;
    $('bar-sub').textContent = kit().name + (ex ? ' + ' + ex + ' extra' + (ex > 1 ? 's' : '') : '');
    var b = $('bar-btn');
    b.textContent = shown <= 2 ? 'Next: extras' : shown === 3 ? 'Next: review' : 'Go to pay';
  }
  $('bar-btn').addEventListener('click', function () {
    if (shown <= 2) $('to3').click(); else if (shown === 3) $('to4').click(); else scrollTo('step4');
  });

  function pressed(sel, attr, val) { var b = document.querySelectorAll(sel); for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(b[i].dataset[attr] === String(val))); }
  function pushFields() {
    Object.keys(FIELDS).forEach(function (id) { var e = $(id), v = o[FIELDS[id][0]] || ''; if (e !== document.activeElement && e.value !== v) e.value = v; });
    var sv = (o.services || []).join('\n'); if ($('f-services') !== document.activeElement && $('f-services').value !== sv) $('f-services').value = sv;
    if ($('f-about') !== document.activeElement && $('f-about').value !== (o.about || '')) $('f-about').value = o.about || '';
    var tor = $('typeother-row'); if (tor) { var wasHidden = tor.hidden; tor.hidden = o.type !== 'other'; tor.style.display = tor.hidden ? 'none' : ''; if (wasHidden && !tor.hidden && document.activeElement === $('f-type')) setTimeout(function () { $('f-typeother').focus(); }, 30); }
    if ($('f-typeother') && $('f-typeother') !== document.activeElement && $('f-typeother').value !== (o.typeOther || '')) $('f-typeother').value = o.typeOther || '';
  }
  function render() {
    var ks = document.querySelectorAll('.kit');
    for (var i = 0; i < ks.length; i++) { var on = ks[i].dataset.kit === o.kit; ks[i].setAttribute('aria-checked', String(on)); ks[i].classList.toggle('on', on); ks[i].querySelector('.kit-pick').textContent = on ? '✓ Selected' : 'Choose ' + S.KITS[ks[i].dataset.kit].name; }
    pressed('#sw-grid .sw', 'p', o.p); pressed('#font-grid .font-btn', 'f', o.f); pressed('#tpl-grid .tpl', 't', o.t);
    pushFields();
    $('f-tag').placeholder = typeOf(o).tag; $('f-handle').placeholder = '@' + sl();
    var st = document.querySelectorAll('.bk-steps li');
    for (var j = 0; j < st.length; j++) st[j].classList.toggle('on', +st[j].dataset.s <= shown);
    if (!kit()) { renderBar(); return; }
    renderDomain(); if (kit().domain && shown >= 2) domAuto();
    renderTabs(); renderSite(); renderBrand(); renderSocial(); if (kit().posts) renderPosts(); renderCards(); if (o.ad) renderAd(); renderIncl(); renderExtras(); renderSummary(); renderBar();
  }
  if (SB) SB.init();
  if (o.kit) { show(o.biz ? 3 : 2); }
  render();
  if (o.kit && qs.get('kit')) scrollTo('step2');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(renderCards);
  window.LKBuild = { order: function () { return o; } };
})();
