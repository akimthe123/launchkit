/* Home page: fill prices from the catalog (assets/catalog.js) */
(function () {
  var S = window.LKShop; if (!S) return;
  function each(sel, fn) { var n = document.querySelectorAll(sel); for (var i = 0; i < n.length; i++) fn(n[i]); }
  each('[data-kp]', function (e) { var k = S.KITS[e.getAttribute('data-kp')]; if (k) e.textContent = S.money(k.price); });
  each('[data-kw]', function (e) { var k = S.KITS[e.getAttribute('data-kw')]; if (k && k.was) e.textContent = S.money(k.was); });
  each('[data-xp]', function (e) { var x = S.EXTRAS[e.getAttribute('data-xp')]; if (x) e.textContent = '+' + S.money(x.price); });
  var min = Math.min.apply(null, Object.keys(S.KITS).map(function (k) { return S.KITS[k].price; }));
  each('[data-minprice]', function (e) { e.textContent = 'from ' + S.money(min); });
  var hp = document.getElementById('hero-price'); if (hp) hp.textContent = 'One-time kits from ' + S.money(min) + ', no subscriptions.';
})();
