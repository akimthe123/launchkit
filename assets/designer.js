/* FirstShopSign business card designer. No backend: everything stays in this browser until the customer emails it. */
(function () {
  'use strict';
  var W = 1050, H = 600; // 3.5 x 2 in at 300 dpi
  var TEMPLATES = ['Classic', 'Sidebar', 'Bold block', 'Minimal', 'Corner', 'Framed'];
  var PALETTES = [
    { n: 'Midnight', bg: '#0F1226', ac: '#7C6CFF' },
    { n: 'Sunrise', bg: '#FFF4E8', ac: '#FF5F4A' },
    { n: 'Forest', bg: '#10241B', ac: '#3DD68C' },
    { n: 'Ocean', bg: '#EAF4FF', ac: '#1E7BFF' },
    { n: 'Blush', bg: '#FFF0F5', ac: '#E8458B' },
    { n: 'Paper', bg: '#FFFFFF', ac: '#FF9F1C' },
    { n: 'Gold', bg: '#141414', ac: '#D4A94A' }
  ];
  var FONTS = [
    { n: 'Clean', css: '-apple-system,"SF Pro Display","Segoe UI",Helvetica,Arial,sans-serif', w: 800, k: 1 },
    { n: 'Classic', css: 'Georgia,"Times New Roman",serif', w: 700, k: 1 },
    { n: 'Bold', css: '"Arial Black","Helvetica Neue",Impact,sans-serif', w: 900, k: 0.92 },
    { n: 'Rounded', css: 'ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,"Segoe UI",sans-serif', w: 800, k: 1 },
    { n: 'Tech', css: 'ui-monospace,"SF Mono",Menlo,Consolas,monospace', w: 700, k: 0.85 },
    { n: 'Script', css: '"Snell Roundhand","Brush Script MT","Segoe Script",cursive', w: 400, k: 1.18 }
  ];
  var PLANS = {
    printCards: { label: '100 business cards', price: '$39' },
    printBundle: { label: 'Cards + 50 flyers', price: '$69' },
    printIntl: { label: 'International print pack', price: '$89' },
    plus: { label: 'Plus (includes 100 printed cards)', price: '$179' }
  };
  var FIELDS = ['biz', 'name', 'title', 'phone', 'email', 'web', 'tag'];
  var LIMITS = { biz: 40, name: 40, title: 40, phone: 24, email: 60, web: 60, tag: 70 };
  var PH = { biz: 'Your Business', name: 'Your Name', title: 'Owner', phone: '(555) 123-4567', email: 'you@example.com', web: '@yourhandle', tag: 'A short tagline goes here' };
  var KEY = 'lk_card_design_v1';

  function defaults() { return { t: 1, p: 1, bg: '#0F1226', ac: '#7C6CFF', f: 1, biz: '', name: '', title: '', phone: '', email: '', web: '', tag: '', plan: 'printCards', ref: '' }; }
  function hex(v, d) { return /^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v).toUpperCase() : d; }
  function clampInt(v, lo, hi, d) { v = parseInt(v, 10); return v >= lo && v <= hi ? v : d; }
  function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }

  function normalize(o) {
    var d = defaults(); o = o || {};
    d.t = clampInt(o.t, 1, TEMPLATES.length, 1);
    d.f = clampInt(o.f, 1, FONTS.length, 1);
    d.p = (o.p === 'x') ? 'x' : clampInt(o.p, 1, PALETTES.length, 1);
    if (d.p === 'x') { d.bg = hex(o.bg, '#FFFFFF'); d.ac = hex(o.ac, '#7C6CFF'); }
    else { d.bg = PALETTES[d.p - 1].bg; d.ac = PALETTES[d.p - 1].ac; }
    for (var i = 0; i < FIELDS.length; i++) d[FIELDS[i]] = clean(o[FIELDS[i]], LIMITS[FIELDS[i]]);
    d.plan = PLANS[o.plan] ? o.plan : 'printCards';
    d.ref = /^[a-z0-9]{6}$/.test(String(o.ref || '')) ? o.ref : '';
    return d;
  }
  function newRef() {
    var a = new Uint8Array(6), s = '', c = 'abcdefghjkmnpqrstuvwxyz23456789';
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.floor(Math.random() * 256); });
    for (var i = 0; i < 6; i++) s += c[a[i] % c.length];
    return s;
  }
  function load() { try { var j = localStorage.getItem(KEY); return j ? normalize(JSON.parse(j)) : null; } catch (e) { return null; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }
  // Compact code for Stripe client_reference_id: letters, numbers, dashes, underscores only.
  function code(d) {
    var s = 'LKD-' + (d.ref || '000000') + '-t' + d.t + '-p' + d.p + '-f' + d.f;
    if (d.p === 'x') s += '-x' + d.bg.slice(1) + d.ac.slice(1);
    return s;
  }
  function describe(d) {
    var pal = d.p === 'x' ? 'Custom (background ' + d.bg + ', accent ' + d.ac + ')' : PALETTES[d.p - 1].n;
    return { template: TEMPLATES[d.t - 1], palette: pal, font: FONTS[d.f - 1].n };
  }
  function mailto(d, support, orderRef) {
    var x = describe(d), L = [];
    L.push('Hi FirstShopSign, here is my business card design.', '');
    L.push('Template: ' + x.template, 'Colors: ' + x.palette, 'Font: ' + x.font, '');
    L.push('Business name: ' + d.biz, 'Name: ' + d.name, 'Title: ' + d.title, 'Phone: ' + d.phone, 'Email: ' + d.email, 'Website or handle: ' + d.web, 'Tagline: ' + d.tag, '');
    L.push('Design code: ' + code(d));
    if (orderRef) L.push('Order reference: ' + orderRef);
    L.push('', 'My logo is attached (or I do not have one yet).');
    return 'mailto:' + support + '?subject=' + encodeURIComponent('My card design ' + d.ref) + '&body=' + encodeURIComponent(L.join('\n'));
  }

  // ---------- drawing ----------
  function lum(h) { var r = parseInt(h.substr(1, 2), 16), g = parseInt(h.substr(3, 2), 16), b = parseInt(h.substr(5, 2), 16); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
  function inkFor(bg) { return lum(bg) > 0.6 ? '#14141A' : '#F5F6FA'; }

  function fitText(ctx, str, x, y, size, weight, family, color, align, maxW, alpha) {
    var s = size;
    ctx.font = weight + ' ' + s + 'px ' + family;
    while (s > 14 && ctx.measureText(str).width > maxW) { s -= 2; ctx.font = weight + ' ' + s + 'px ' + family; }
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillText(str, x, y);
    ctx.globalAlpha = 1;
    return s;
  }
  function drawLogo(ctx, img, bx, by, bw, bh, align) {
    if (!img) return false;
    var r = Math.min(bw / img.width, bh / img.height), w = img.width * r, h = img.height * r;
    var x = align === 'center' ? bx + (bw - w) / 2 : bx;
    ctx.drawImage(img, x, by + (bh - h) / 2, w, h);
    return true;
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // opts: { logo: Image|null, placeholders: bool }
  function draw(canvas, d, side, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d'), sc = canvas.width / W;
    ctx.setTransform(sc, 0, 0, sc, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var T = {};
    for (var i = 0; i < FIELDS.length; i++) T[FIELDS[i]] = d[FIELDS[i]] || (opts.placeholders === false ? '' : PH[FIELDS[i]]);
    var F = FONTS[d.f - 1], fam = F.css, hw = F.w, k = F.k;
    var bg = d.bg, ac = d.ac, ink = inkFor(bg), onAc = inkFor(ac), logo = opts.logo || null;
    var tpl = d.t;
    var ctr = (tpl === 1 || tpl === 6);

    function bgFill(c) { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); }
    function contacts(x, y, align, color, dot, maxW) {
      var yy = y;
      if (T.name) { fitText(ctx, T.name, x, yy, 52 * k, hw, fam, color, align, maxW); yy += 46; }
      if (T.title) { fitText(ctx, T.title, x, yy, 30, 500, fam, dot || color, align, maxW, dot ? 1 : 0.8); yy += 38; }
      yy += 26;
      var lines = [T.phone, T.email, T.web];
      for (var j = 0; j < lines.length; j++) {
        if (!lines[j]) continue;
        var tx = x;
        if (dot && align === 'left') { ctx.fillStyle = dot; ctx.fillRect(x, yy - 16, 12, 12); tx = x + 30; }
        fitText(ctx, lines[j], tx, yy, 32, 500, fam, color, align, maxW - (tx - x));
        yy += 54;
      }
    }

    if (side === 'front') {
      if (tpl === 1) {
        bgFill(bg);
        var hasL = drawLogo(ctx, logo, 435, 55, 180, 150, 'center');
        var y0 = hasL ? 330 : 290;
        fitText(ctx, T.biz, W / 2, y0, 82 * k, hw, fam, ink, 'center', 880);
        ctx.fillStyle = ac; ctx.fillRect(W / 2 - 60, y0 + 34, 120, 8);
        if (T.tag) fitText(ctx, T.tag, W / 2, y0 + 100, 32, 400, fam, ink, 'center', 880, 0.78);
      } else if (tpl === 2) {
        bgFill(bg);
        ctx.fillStyle = ac; ctx.fillRect(0, 0, 230, H);
        if (!drawLogo(ctx, logo, 35, 190, 160, 220, 'center')) {
          var ini = (d.biz || 'Y').charAt(0).toUpperCase();
          fitText(ctx, ini, 115, 345, 170 * k, hw, fam, onAc, 'center', 180);
        }
        fitText(ctx, T.biz, 290, 290, 74 * k, hw, fam, ink, 'left', 700);
        ctx.fillStyle = ac; ctx.fillRect(290, 322, 90, 8);
        if (T.tag) fitText(ctx, T.tag, 290, 390, 31, 400, fam, ink, 'left', 700, 0.78);
      } else if (tpl === 3) {
        bgFill(ac);
        if (!drawLogo(ctx, logo, 80, 60, 170, 130, 'left')) { ctx.fillStyle = onAc; ctx.fillRect(80, 80, 90, 10); }
        fitText(ctx, T.biz, 80, 410, 104 * k, hw, fam, onAc, 'left', 890);
        if (T.tag) fitText(ctx, T.tag, 80, 490, 33, 500, fam, onAc, 'left', 890, 0.85);
      } else if (tpl === 4) {
        bgFill(bg);
        fitText(ctx, T.biz, 80, 150, 60 * k, hw, fam, ink, 'left', 650);
        if (!drawLogo(ctx, logo, 800, 50, 170, 120, 'left')) { ctx.fillStyle = ac; ctx.beginPath(); ctx.arc(950, 100, 24, 0, 7); ctx.fill(); }
        ctx.fillStyle = ac; ctx.fillRect(80, 480, 70, 6);
        if (T.tag) fitText(ctx, T.tag, 80, 535, 30, 400, fam, ink, 'left', 890, 0.78);
      } else if (tpl === 5) {
        bgFill(bg);
        ctx.fillStyle = ac; ctx.beginPath(); ctx.moveTo(W, 200); ctx.lineTo(W, H); ctx.lineTo(450, H); ctx.closePath(); ctx.fill();
        drawLogo(ctx, logo, 80, 50, 170, 120, 'left');
        fitText(ctx, T.biz, 80, 300, 76 * k, hw, fam, ink, 'left', 700);
        if (T.tag) fitText(ctx, T.tag, 80, 365, 31, 400, fam, ink, 'left', 650, 0.78);
      } else {
        bgFill(bg);
        ctx.strokeStyle = ac; ctx.lineWidth = 6; rr(ctx, 30, 30, W - 60, H - 60, 18); ctx.stroke();
        ctx.lineWidth = 2; rr(ctx, 48, 48, W - 96, H - 96, 10); ctx.stroke();
        var hl = drawLogo(ctx, logo, 435, 75, 180, 130, 'center');
        var yy2 = hl ? 335 : 305;
        fitText(ctx, T.biz, W / 2, yy2, 76 * k, hw, fam, ink, 'center', 800);
        ctx.fillStyle = ac; ctx.fillRect(W / 2 - 40, yy2 + 30, 80, 6);
        if (T.tag) fitText(ctx, T.tag, W / 2, yy2 + 92, 31, 400, fam, ink, 'center', 800, 0.78);
      }
    } else {
      if (tpl === 1) { bgFill(bg); ctx.fillStyle = ac; ctx.fillRect(0, 0, W, 22); contacts(90, 190, 'left', ink, ac, 880); }
      else if (tpl === 2) { bgFill(ac); contacts(90, 190, 'left', onAc, null, 880); }
      else if (tpl === 3) { bgFill(bg); ctx.fillStyle = ac; ctx.fillRect(0, H - 28, W, 28); contacts(90, 170, 'left', ink, ac, 880); }
      else if (tpl === 4) { bgFill(bg); ctx.fillStyle = ac; ctx.fillRect(80, 215, 70, 6); contacts(80, 290, 'left', ink, ac, 880); }
      else if (tpl === 5) {
        bgFill(bg);
        ctx.fillStyle = ac; ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W, 190); ctx.lineTo(850, 0); ctx.closePath(); ctx.fill();
        contacts(80, 190, 'left', ink, ac, 880);
      } else {
        bgFill(bg);
        ctx.strokeStyle = ac; ctx.lineWidth = 6; rr(ctx, 30, 30, W - 60, H - 60, 18); ctx.stroke();
        ctx.lineWidth = 2; rr(ctx, 48, 48, W - 96, H - 96, 10); ctx.stroke();
        contacts(W / 2, 215, 'center', ink, null, 820);
      }
    }
  }

  // ---------- designer page ----------
  function initDesigner() {
    var LK = window.LK || {}, st = load() || defaults(), logoImg = null, logoUrl = null, side = 'front';
    var q = (location.search.match(/[?&]plan=([A-Za-z]+)/) || [])[1];
    if (q && PLANS[q]) st.plan = q;
    var $ = function (id) { return document.getElementById(id); };
    var cf = $('cv-front'), cb = $('cv-back');

    function redraw() {
      draw(cf, st, 'front', { logo: logoImg });
      draw(cb, st, 'back', { logo: logoImg });
      var th = document.querySelectorAll('.tpl canvas');
      for (var i = 0; i < th.length; i++) {
        var o = normalize(st); o.t = i + 1;
        draw(th[i], o, 'front', { logo: logoImg });
      }
      var sw = document.querySelectorAll('.font-btn');
      for (var j = 0; j < sw.length; j++) sw[j].style.fontFamily = FONTS[j].css;
    }
    function persist() { if (!st.ref) st.ref = newRef(); save(normalize(st)); }
    function setSide(s) {
      side = s;
      $('pv').setAttribute('data-side', s);
      var t = document.querySelectorAll('.pv-tab');
      for (var i = 0; i < t.length; i++) t[i].setAttribute('aria-pressed', t[i].getAttribute('data-side') === s ? 'true' : 'false');
    }
    function reflect() {
      var b;
      b = document.querySelectorAll('.tpl'); for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(i + 1 === st.t));
      b = document.querySelectorAll('.sw'); for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(String(i + 1) === String(st.p)));
      $('sw-custom').setAttribute('aria-pressed', String(st.p === 'x'));
      $('custom-row').hidden = st.p !== 'x';
      b = document.querySelectorAll('.font-btn'); for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(i + 1 === st.f));
      $('c-bg').value = st.bg.toLowerCase(); $('c-ac').value = st.ac.toLowerCase();
      for (i = 0; i < FIELDS.length; i++) $('f-' + FIELDS[i]).value = st[FIELDS[i]];
    }
    function update() { redraw(); persist(); }

    // build template thumbs
    var tg = $('tpl-grid');
    TEMPLATES.forEach(function (n, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tpl'; b.setAttribute('aria-label', 'Template ' + (i + 1) + ': ' + n);
      var c = document.createElement('canvas'); c.width = 420; c.height = 240; b.appendChild(c);
      var s = document.createElement('span'); s.textContent = n; b.appendChild(s);
      b.addEventListener('click', function () { st.t = i + 1; reflect(); update(); });
      tg.appendChild(b);
    });
    var pg = $('sw-grid');
    PALETTES.forEach(function (p, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sw'; b.setAttribute('aria-label', p.n + ' colors');
      b.style.background = 'linear-gradient(135deg,' + p.bg + ' 0 50%,' + p.ac + ' 50% 100%)';
      b.innerHTML = '<span>' + p.n + '</span>';
      b.addEventListener('click', function () { st.p = i + 1; st.bg = p.bg; st.ac = p.ac; reflect(); update(); });
      pg.insertBefore(b, $('sw-custom'));
    });
    $('sw-custom').addEventListener('click', function () { st.p = 'x'; st.bg = hex($('c-bg').value, st.bg); st.ac = hex($('c-ac').value, st.ac); reflect(); update(); });
    ['c-bg', 'c-ac'].forEach(function (id) {
      $(id).addEventListener('input', function () { st.p = 'x'; st.bg = hex($('c-bg').value, st.bg); st.ac = hex($('c-ac').value, st.ac); $('sw-custom').setAttribute('aria-pressed', 'true'); $('custom-row').hidden = false; var b = document.querySelectorAll('.sw'); for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', 'false'); update(); });
    });
    var fg = $('font-grid');
    FONTS.forEach(function (f, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'font-btn'; b.textContent = f.n; b.style.fontWeight = f.w;
      b.addEventListener('click', function () { st.f = i + 1; reflect(); update(); });
      fg.appendChild(b);
    });
    FIELDS.forEach(function (n) {
      var el = $('f-' + n);
      el.maxLength = LIMITS[n];
      el.addEventListener('input', function () { st[n] = clean(el.value, LIMITS[n]); update(); });
      el.addEventListener('focus', function () { setSide(n === 'biz' || n === 'tag' ? 'front' : 'back'); });
    });
    var tabs = document.querySelectorAll('.pv-tab');
    for (var ti = 0; ti < tabs.length; ti++) tabs[ti].addEventListener('click', function () { setSide(this.getAttribute('data-side')); });

    // logo (preview only, never uploaded)
    $('f-logo').addEventListener('change', function () {
      var f = this.files && this.files[0], msg = $('logo-msg');
      if (logoUrl) { URL.revokeObjectURL(logoUrl); logoUrl = null; }
      logoImg = null;
      if (!f) { msg.textContent = ''; redraw(); return; }
      if (!/^image\/(png|jpeg|gif|webp|svg\+xml)$/.test(f.type) || f.size > 8 * 1024 * 1024) { msg.textContent = 'Please pick a PNG, JPG, WebP or SVG image under 8 MB.'; this.value = ''; redraw(); return; }
      logoUrl = URL.createObjectURL(f);
      var im = new Image();
      im.onload = function () { logoImg = im; msg.textContent = 'Logo added to the preview. It is not uploaded. You will send the file by email after checkout.'; $('logo-clear').hidden = false; redraw(); };
      im.onerror = function () { msg.textContent = 'Could not read that image. Try a PNG or JPG.'; redraw(); };
      im.src = logoUrl;
    });
    $('logo-clear').addEventListener('click', function () { $('f-logo').value = ''; logoImg = null; if (logoUrl) URL.revokeObjectURL(logoUrl); logoUrl = null; $('logo-msg').textContent = ''; this.hidden = true; redraw(); });

    // PNG download (front on top, back below)
    $('dl').addEventListener('click', function () {
      var c = document.createElement('canvas'); c.width = W; c.height = H * 2 + 40;
      var ctx = c.getContext('2d'); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
      var a = document.createElement('canvas'); a.width = W; a.height = H;
      draw(a, st, 'front', { logo: logoImg }); ctx.drawImage(a, 0, 0);
      draw(a, st, 'back', { logo: logoImg }); ctx.drawImage(a, 0, H + 40);
      c.toBlob(function (blob) {
        if (!blob) return;
        var u = URL.createObjectURL(blob), l = document.createElement('a');
        l.href = u; l.download = 'my-card-design.png'; document.body.appendChild(l); l.click(); l.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      }, 'image/png');
    });

    // plan header + checkout
    var P = PLANS[st.plan];
    $('plan-name').textContent = P.label + ' · ' + P.price;
    var go = $('go'), gomsg = $('go-msg');
    function goUrl() {
      var base = (LK.links || {})[st.plan];
      if (!base) return null;
      return base + (base.indexOf('?') > -1 ? '&' : '?') + 'client_reference_id=' + encodeURIComponent(code(normalize(st)));
    }
    go.addEventListener('click', function () {
      if (!st.biz) { gomsg.className = 'msg err'; gomsg.textContent = 'Add your business name first. It is the one thing every card needs.'; $('f-biz').focus(); return; }
      persist();
      var url = goUrl();
      if (LK.checkoutSoon || !url) { gomsg.className = 'msg soon'; gomsg.textContent = 'Checkout is not open yet. Email your design instead: use the link below.'; return; }
      gomsg.className = 'msg ok'; gomsg.textContent = 'Saved. Opening secure checkout…';
      window.location.href = url;
    });
    var em = $('email-design');
    em.addEventListener('click', function () { persist(); em.href = mailto(normalize(st), LK.supportEmail || '', ''); });
    em.href = 'mailto:' + (LK.supportEmail || '');

    var plusNote = $('plus-note'); if (plusNote) plusNote.hidden = st.plan !== 'plus';
    reflect(); redraw(); setSide('front');
    // fonts like system ui-rounded load instantly; redraw once more after web fonts settle
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
  }

  // ---------- thank-you page ----------
  function initThanks() {
    var box = document.getElementById('my-design'); if (!box) return;
    var LK = window.LK || {}, d = load();
    var m = location.search.match(/session_id=([A-Za-z0-9_]+)/), ord = m ? m[1].slice(-10) : '';
    var plain = document.getElementById('no-design');
    if (!d || !d.biz) { if (plain) plain.hidden = false; return; }
    box.hidden = false;
    var x = describe(d), dl = document.getElementById('d-list');
    var rows = [['Template', x.template], ['Colors', x.palette], ['Font', x.font], ['Business', d.biz], ['Name', d.name], ['Title', d.title], ['Phone', d.phone], ['Email', d.email], ['Website or handle', d.web], ['Tagline', d.tag], ['Design code', code(d)]];
    rows.forEach(function (r) {
      if (!r[1]) return;
      var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
      th.textContent = r[0]; td.textContent = r[1]; tr.appendChild(th); tr.appendChild(td); dl.appendChild(tr);
    });
    var a = document.getElementById('d-mail'); a.href = mailto(d, LK.supportEmail || '', ord);
    var ed = document.getElementById('d-edit'); if (ed) ed.href = 'design-cards.html?plan=' + d.plan;
    var cvf = document.getElementById('d-front'), cvb = document.getElementById('d-back');
    if (cvf) draw(cvf, d, 'front', { placeholders: false });
    if (cvb) draw(cvb, d, 'back', { placeholders: false });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (cvf) draw(cvf, d, 'front', { placeholders: false }); if (cvb) draw(cvb, d, 'back', { placeholders: false }); });
  }

  window.LKCards = { draw: draw, normalize: normalize, code: code, load: load, save: save, mailto: mailto, TEMPLATES: TEMPLATES, PALETTES: PALETTES, FONTS: FONTS, PLANS: PLANS };
  if (document.getElementById('cv-front')) initDesigner();
  initThanks();
})();
