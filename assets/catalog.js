/* FirstShopSign catalog + saved order. Shared by build.html and thank-you.html. No backend: the order lives in this browser. */
(function () {
  'use strict';
  var KITS = {
    starter: { code: 'S', name: 'Starter', price: 49, tagline: 'Get online fast', pages: ['Home'], domain: false, emails: 0, posts: false, cards: false,
      items: ['1-page website built from your answers, on a free web address', 'Simple logo and colors', 'Instagram and TikTok handles, bios and profile pictures prepped for you to claim', 'Starter checklist: what to do first'] },
    launch: { code: 'L', name: 'Launch Kit', price: 79, was: 100, badge: 'Founding price', tagline: 'Everything to look legit', pages: ['Home', 'Services', 'Contact'], domain: true, emails: 1, posts: false, cards: false,
      items: ['Everything in Starter', '3-page website', 'Your own .com (or similar) for year 1, registered in your name', '1 business email, like hello@yourbiz.com', '“First 5 customers” checklist'] },
    plus: { code: 'P', name: 'Plus', price: 179, tagline: 'Done for you, plus printed cards', pages: ['Home', 'Services', 'About', 'Gallery', 'Contact'], domain: true, emails: 3, posts: true, cards: true, usOnly: true,
      items: ['Everything in Launch Kit', '5-page website and 3 business emails', 'A month of ready-to-post social posts', 'Google Business Profile guide', 'Flyer and business card designs', '100 printed business cards shipped to you (US only)', '30-day check-in on your site and bios'] }
  };
  var EXTRAS = {
    printCards: { code: 'C1', group: 'print', name: '100 business cards', price: 39, desc: 'Printed with the card design you make here. Shipped to a US address.', cards: true },
    printBundle: { code: 'C2', group: 'print', name: '100 cards + 50 flyers', price: 69, desc: 'Printed with your design. Shipped to a US address.', plusName: 'Extra print pack: 100 more cards + 50 flyers', plusDesc: 'On top of the 100 cards in Plus. Shipped to a US address.', cards: true },
    printIntl: { code: 'C3', group: 'print', name: 'International print pack', price: 89, desc: '100 cards + 50 flyers, shipped to an address outside the US.', cards: true },
    adStarter: { code: 'A1', group: 'ad', name: 'Ad Starter (Meta: Facebook + Instagram)', price: 39, desc: 'We write 1 ad and suggest audience settings. You run it in your own ad account. Ad spend is not included and goes to Meta, not us.' },
    adExtra: { code: 'A2', group: 'ad', name: 'Ad Starter: 1 extra platform', price: 15, desc: 'The same ad, adapted for one more platform.', needs: 'adStarter' },
    aiChat: { code: 'AI', group: 'chat', name: 'AI chat for your site', price: 3, desc: "A chat bubble on your website that answers visitors' questions about your business, 24/7. It runs on a free AI service with a daily limit; when that's reached it switches to your preset FAQ answers until the next day. AI can make mistakes, so it tells visitors to contact you directly for anything important." }
  };
  var PLATFORMS = ['TikTok', 'Google', 'Snapchat', 'Pinterest'];
  var KEY = 'lk_order_v1';
  function money(n) { return '$' + n; }
  function newRef() {
    var a = new Uint8Array(6), s = '', c = 'abcdefghjkmnpqrstuvwxyz23456789';
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < 6; i++) a[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < 6; j++) s += c[a[j] % c.length];
    return s;
  }
  function slug(s, n) { return String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '').slice(0, n || 30); }
  function load() { try { var j = localStorage.getItem(KEY); return j ? JSON.parse(j) : null; } catch (e) { return null; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  // Selected extras for an order, in checkout order. Enforces: extras need a kit, adExtra needs adStarter, one print option, Plus has no US 100-card add-on / intl pack.
  function extrasOf(o) {
    if (!o || !KITS[o.kit]) return [];
    var out = [];
    var pr = o.print;
    if (pr && EXTRAS[pr] && !(o.kit === 'plus' && pr !== 'printBundle')) out.push(pr);
    if (o.ad) { out.push('adStarter'); if (o.adExtra) out.push('adExtra'); }
    if (o.aiChat) out.push('aiChat');
    return out;
  }
  function total(o) { var t = KITS[o.kit] ? KITS[o.kit].price : 0; extrasOf(o).forEach(function (k) { t += EXTRAS[k].price; }); return t; }
  function itemName(o, k) { if (KITS[k]) return 'FirstShopSign · ' + KITS[k].name; var e = EXTRAS[k]; return (o && o.kit === 'plus' && e.plusName) ? e.plusName : e.name; }
  function priceOf(k) { return KITS[k] ? KITS[k].price : EXTRAS[k].price; }
  // Payments needed. A Stripe Payment Link charges one product, so each item is its own checkout,
  // unless LK.combos has a link that covers several items at once (keys like "launch+printCards").
  //  Combos cover part of an order too: the combo is used for the items it covers, the rest are charged one by one.
  //  Any configured 2- or 3-item combo is considered, largest first, kit combo first in the list.
  function payments(o) {
    var LK = window.LK || {}, combos = LK.combos || {}, items = [o.kit].concat(extrasOf(o)), out = [], used = {};
    var ids = Object.keys(combos).filter(function (id) { return combos[id] && id.indexOf('+') > 0; }).sort(function (a, b) { return b.split('+').length - a.split('+').length; });
    ids.forEach(function (id) {
      var keys = id.split('+');
      if (!keys.every(function (k) { return items.indexOf(k) > -1 && !used[k]; })) return;
      // a combo counts only if it is on offer for this order: exactly these items, in canonical (item) order
      var canon = items.filter(function (k) { return keys.indexOf(k) > -1; });
      if (canon.join('+') !== id) return;
      keys.forEach(function (k) { used[k] = 1; });
      out.push({ id: id, keys: keys, url: combos[id] });
    });
    items.forEach(function (k) { if (!used[k]) { used[k] = 1; out.push({ id: k, keys: [k], url: (LK.links || {})[k] || '' }); } });
    out.sort(function (a, b) { return items.indexOf(a.keys[0]) - items.indexOf(b.keys[0]); }); // kit first, then extras in the order they were offered
    out.forEach(function (p) { p.price = p.keys.reduce(function (s, k) { return s + priceOf(k); }, 0); p.name = p.keys.map(function (k) { return itemName(o, k); }).join(' + '); p.isKit = p.keys.indexOf(o.kit) > -1; });
    return out;
  }
  function styleCode(o) {
    var s = 't' + (o.t || 1) + 'p' + (o.p || 1) + 'f' + (o.f || 1);
    if (o.p === 'x') s += 'x' + String(o.bg || '').slice(1) + String(o.ac || '').slice(1);
    return s;
  }
  // client_reference_id: letters, numbers, - and _ only, max 200.
  function refFor(o, pay, kitSession) {
    var codes = pay.keys.map(function (k) { return KITS[k] ? KITS[k].code : EXTRAS[k].code; }).join('');
    var parts = pay.isKit
      ? ['LK', o.ref, codes, 'x' + (extrasOf(o).map(function (k) { return EXTRAS[k].code; }).join('') || '0'), styleCode(o), slug(o.biz, 40) || 'nobiz']
      : ['LKX', o.ref, codes, 'kit' + KITS[o.kit].code, kitSession || 'nosession', o.adExtra && pay.keys.indexOf('adExtra') > -1 ? slug(o.platform, 12) : ''];
    return parts.filter(Boolean).join('-').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 200);
  }
  function checkoutUrl(o, pay, kitSession) {
    if (!pay.url) return '';
    var u = pay.url + (pay.url.indexOf('?') > -1 ? '&' : '?') + 'client_reference_id=' + encodeURIComponent(refFor(o, pay, kitSession));
    return u;
  }
  window.LKShop = { KITS: KITS, EXTRAS: EXTRAS, PLATFORMS: PLATFORMS, money: money, newRef: newRef, slug: slug, load: load, save: save, extrasOf: extrasOf, total: total, itemName: itemName, priceOf: priceOf, payments: payments, refFor: refFor, checkoutUrl: checkoutUrl, styleCode: styleCode };
})();
