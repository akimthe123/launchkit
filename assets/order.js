/* Thank-you page: records which payment just went through, offers remaining extras (kit orders only), and lets the buyer email their details. */
(function () {
  'use strict';
  var S = window.LKShop, C = window.LKCards, LK = window.LK || {};
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '\u0026amp;', '<': '\u0026lt;', '>': '\u0026gt;', '"': '\u0026quot;', "'": '\u0026#39;' }[c]; }); }
  var m = location.search.match(/session_id=([A-Za-z0-9_]+)/), sid = m ? m[1] : '';
  var tail = sid ? sid.replace(/[^A-Za-z0-9]/g, '').slice(-14) : '';
  if (tail) $('ref').textContent = 'Order reference: ' + tail.slice(-10) + ' (mention it if you email us).';
  if (!S) return;
  var o = S.load();
  if (!o || !S.KITS[o.kit]) { $('ty-generic').hidden = false; return; }
  o.paid = o.paid || {};
  var pays = S.payments(o);
  var seen = Object.keys(o.paid).map(function (k) { return o.paid[k]; });
  if (o.pending && tail && seen.indexOf(tail) === -1) {
    var p = pays.filter(function (x) { return x.id === o.pending; })[0];
    if (p) p.keys.forEach(function (k) { o.paid[k] = tail; });
    o.pending = ''; S.save(o);
  }
  var kitTail = o.paid[o.kit];
  if (!kitTail) { $('ty-generic').hidden = false; return; }
  var unpaid = pays.filter(function (p) { return !p.keys.every(function (k) { return o.paid[k]; }); });

  // order + extras
  var box = $('ty-order'); box.hidden = false;
  $('ty-title').textContent = unpaid.length ? 'Last step: pay for your extras' : 'Your order is all paid ✓';
  $('ty-intro').textContent = unpaid.length
    ? 'Your kit is paid. Stripe takes one item per checkout, so tap each extra below. Skip any you changed your mind on; you’re only charged for what you pay here.'
    : 'Everything in your order is paid. Here’s what you got.';
  var gate = { ok: !!o.agreed };
  var ul = $('ty-items'); ul.innerHTML = '';
  pays.forEach(function (p) {
    var li = document.createElement('li'), done = p.keys.every(function (k) { return o.paid[k]; });
    li.innerHTML = '<span><b>' + esc(p.name) + '</b>' + (p.keys.indexOf('adExtra') > -1 ? ' (' + esc(o.platform) + ')' : '') + '<br><span class="small">' + S.money(p.price) + '</span></span>';
    if (done) { var s = document.createElement('span'); s.className = 'ty-paid'; s.textContent = '✓ Paid'; li.appendChild(s); }
    else {
      var url = S.checkoutUrl(o, p, kitTail), a = document.createElement('a');
      a.className = 'btn' + (gate.ok ? '' : ' off'); a.textContent = 'Pay ' + S.money(p.price); a.href = url || '#'; a.setAttribute('data-pay', p.id);
      a.addEventListener('click', function (e) { if (!url || !gate.ok) { e.preventDefault(); return; } o.pending = p.id; o.agreed = o.agreed || Date.now(); S.save(o); });
      li.appendChild(a);
    }
    ul.appendChild(li);
  });

  // consent for extras: the same two boxes as the builder, unless they were already ticked there
  var cons = $('ty-consent');
  if (cons && unpaid.length) {
    if (gate.ok) cons.innerHTML = '<p class="small">You agreed to the terms, the refund policy and the age confirmation at checkout. Paying for an extra here is covered by the same terms.</p>';
    else {
      cons.innerHTML = '<p class="small">Before you pay for an extra, please confirm:</p>' +
        '<label class="check-row agree"><input type="checkbox" id="ty-agree"><span>I’ve read the <a href="refund.html" target="_blank">refund policy</a> and <a href="terms.html" target="_blank">terms</a>.</span></label>' +
        '<label class="check-row agree" style="margin-top:8px"><input type="checkbox" id="ty-age"><span>I’m 18 or older, or I’m a parent/guardian buying for my teen (13+) and agree to the Terms for them.</span></label>';
      var c1 = $('ty-agree'), c2 = $('ty-age');
      var syncGate = function () {
        gate.ok = c1.checked && c2.checked;
        Array.prototype.forEach.call(ul.querySelectorAll('a[data-pay]'), function (b) { b.classList.toggle('off', !gate.ok); });
      };
      c1.addEventListener('change', syncGate); c2.addEventListener('change', syncGate);
    }
  }

  // details + email
  var K = S.KITS[o.kit], pal = o.p === 'x' ? 'Custom (' + o.bg + ' / ' + o.ac + ')' : C ? C.PALETTES[o.p - 1].n : '', fnt = C ? C.FONTS[(o.f || 1) - 1].n : '';
  var rows = [['Kit', K.name], ['Business name', o.biz], ['Type', o.type === 'other' && o.typeOther ? 'Other (typed by customer): ' + String(o.typeOther).replace(/[\u0000-\u001f\u007f<>]/g, ' ').slice(0, 60) : (o.typeName || o.type)], ['City or area', o.city], ['Tagline', o.tag], ['Handle', o.handle ? '@' + o.handle : ''], ['Colors', pal], ['Font', fnt]];
  // Domain the customer picked in the builder, plus backups (Launch Kit / Plus). Starter gets a free address.
  var DOM_OK = ['com', 'net', 'org', 'us', 'dev', 'app', 'xyz'];
  var domOk = function (d) { var m = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.([a-z]+)$/.exec(String(d || '')); return !!(m && DOM_OK.indexOf(m[2]) > -1); };
  var bizSlug = S.slug(o.biz, 30) || 'yourbiz';
  if (K.domain) {
    rows.push(['Domain', domOk(o.domain) ? o.domain : bizSlug + '.com (not picked, use the closest free name)']);
    var bks = (o.domBackups || []).filter(function (d) { return domOk(d) && d !== o.domain; }).slice(0, 2);
    rows.push(['Backup domains', bks.length ? bks.join(', ') : 'None']);
  } else rows.push(['Web address', bizSlug + '.pages.dev (free address)']);
  var cards = K.cards || S.extrasOf(o).some(function (k) { return S.EXTRAS[k].cards; });
  if (cards) rows.push(['Card layout', C ? C.TEMPLATES[(o.t || 1) - 1] : ''], ['Name on card', o.name], ['Title', o.title], ['Phone', o.phone], ['Email on card', o.email]);
  if (!cards) { if (o.phone) rows.push(['Phone', o.phone]); if (o.email) rows.push(['Email', o.email]); }
  var D = window.LKSite ? window.LKSite.describe(o, { sv: [], cta: '' }) : null;
  // Website layout rows. level 0 = full, 1 = shorter, 2 = shortest (keeps the email compact).
  function siteRows(level) {
    if (!D) return [];
    var r = [['Website style', D.style], ['Section order', D.order.join(', ')]];
    if (D.hidden.length) r.push(['Hidden sections', D.hidden.join(', ')]);
    r.push(['Services', D.services.length ? D.services.join('; ') : 'Use the suggestions for my business type']);
    if (D.about) r.push(['About text', level === 0 ? D.about : level === 1 ? D.about.slice(0, 120) + (D.about.length > 120 ? '...' : '') : '(in the builder)']);
    if (D.cta) r.push(['Button text', D.cta]);
    if (level < 2 && D.titles.length) r.push(['Section titles I changed', D.titles.join('; ')]);
    if (D.faq.length) r.push(['FAQ', level === 0 ? D.faq.map(function (f) { return f.q + ' - ' + f.a; }).join(' | ') : D.faq.length + ' questions (see the builder)']);
    if (D.pricing) {
      var pr = D.prices.map(function (p, i) { return p ? ((D.services[i] || 'Item ' + (i + 1)) + ': ' + p) : ''; }).filter(Boolean);
      r.push(['Pricing section', pr.length ? (level < 2 ? pr.join('; ') : pr.length + ' prices set') : 'Ask for a quote']);
    }
    r.push(['Logo', D.logo]);
    return r;
  }
  if (o.adExtra) rows.push(['Extra ad platform', o.platform]);
  if (S.extrasOf(o).indexOf('aiChat') > -1) rows.push(['AI chat for your site', 'Yes (+' + S.money(S.EXTRAS.aiChat.price) + ')']);
  rows.push(['Order code', 'LK-' + o.ref]);
  var wrows = siteRows(0);
  var tb = $('ty-list'); tb.innerHTML = '';
  rows.concat(wrows).forEach(function (r) { if (!r[1]) return; tb.insertAdjacentHTML('beforeend', '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'); });
  var paidLine = 'Paid: ' + pays.filter(function (p) { return p.keys.every(function (k) { return o.paid[k]; }); }).map(function (p) { return p.name + ' (ref ' + o.paid[p.keys[0]].slice(-10) + ')'; }).join('; ');
  function mailBody(level) {
    var L = ['Hi FirstShopSign, here are the details from my kit builder.', ''];
    rows.forEach(function (r) { if (r[1]) L.push(r[0] + ': ' + r[1]); });
    var w = siteRows(level);
    if (w.length) { L.push('', 'MY WEBSITE LAYOUT'); w.forEach(function (r) { if (r[1]) L.push(r[0] + ': ' + r[1]); }); }
    L.push('', paidLine, '', 'My logo or photos are attached (or I don’t have any yet).');
    return L.join('\n');
  }
  var body = mailBody(0), lv = 0;
  while (body.length > 1800 && lv < 2) { lv++; body = mailBody(lv); }
  if (body.length > 1800) body = body.slice(0, 1760).replace(/\n[^\n]*$/, '') + '\n(Trimmed. Full layout is saved in my builder.)\n' + paidLine;
  $('ty-mail').href = 'mailto:' + (LK.supportEmail || '') + '?subject=' + encodeURIComponent('My FirstShopSign order LK-' + o.ref) + '&body=' + encodeURIComponent(body);
  if (cards && C) {
    $('ty-cards').hidden = false;
    var d = C.normalize({ t: o.t, p: o.p, bg: o.bg, ac: o.ac, f: o.f, biz: o.biz, name: o.name, title: o.title, phone: o.phone, email: o.email, web: o.handle ? '@' + o.handle : '', tag: o.tag });
    var f = function () { C.draw($('d-front'), d, 'front', { placeholders: false }); C.draw($('d-back'), d, 'back', { placeholders: false }); };
    f(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(f);
  }
})();
