/* Why page: build kit and extras lists from the catalog (assets/catalog.js) */
(function () {
  var S = window.LKShop;
  if (!S) return;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var wp = document.getElementById('why-prices');
  if (wp) wp.textContent = ['starter', 'launch', 'plus'].map(function (k) { return S.KITS[k].name + ' ' + S.money(S.KITS[k].price); }).join(', ');
  var kitBox = document.getElementById('why-kits');
  ['starter', 'launch', 'plus'].forEach(function (key) {
    var K = S.KITS[key]; if (!K) return;
    var a = el('article', 'plan' + (K.badge ? ' pop' : ''));
    if (K.badge) a.appendChild(el('span', 'tag', K.badge));
    a.appendChild(el('h3', '', K.name));
    a.appendChild(el('p', 'for', K.tagline));
    var pr = el('div', 'price'); pr.appendChild(el('b', '', S.money(K.price)));
    if (K.was) pr.appendChild(el('s', '', S.money(K.was)));
    pr.appendChild(el('span', '', 'one time')); a.appendChild(pr);
    if (K.was) a.appendChild(el('p', 'note', 'Founding price for early customers. Regular price ' + S.money(K.was) + '.'));
    else if (K.usOnly) a.appendChild(el('p', 'note', 'Printed cards ship to US addresses only'));
    else a.appendChild(el('p', 'note', 'On a free web address'));
    var ul = el('ul', 'check'); K.items.forEach(function (t) { ul.appendChild(el('li', '', t)); }); a.appendChild(ul);
    a.appendChild(el('p', 'kit-pages', 'Website pages: ' + K.pages.join(', ') + '. Business emails: ' + K.emails + (K.domain ? '. Domain: year 1 included.' : '. No domain included.')));
    var b = el('a', 'btn block', 'Customize ' + K.name + ' · ' + S.money(K.price)); b.href = 'build.html?kit=' + key; a.appendChild(b);
    kitBox.appendChild(a);
  });
  var exBox = document.getElementById('why-extras');
  ['printCards', 'printBundle', 'printIntl', 'adStarter', 'adExtra', 'aiChat'].forEach(function (key) {
    var E = S.EXTRAS[key]; if (!E) return;
    var r = el('div', 'xr'), d = el('div');
    d.appendChild(el('b', '', E.name));
    var desc = E.desc + (E.needs ? ' Only with Ad Starter.' : '');
    if (key === 'adExtra') desc += ' Choose one of: ' + S.PLATFORMS.join(', ') + '.';
    d.appendChild(el('span', '', desc));
    r.appendChild(d); r.appendChild(el('span', 'p', '+' + S.money(E.price)));
    exBox.appendChild(r);
  });
  var P = S.KITS.plus;
  document.getElementById('why-extras-note').textContent = (P && P.items.some(function (t) { return /100 printed business cards/.test(t); }) ? 'Plus already includes 100 printed business cards (US only). ' : '') + 'Ad spend is never paid to us: you run ads in your own account and pay the ad platform directly.';
})();
