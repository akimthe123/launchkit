/* Example kits: three made-up businesses to show what a kit looks like. Not real customers. */
(function () {
  'use strict';
  var EX = [
    { name: 'Northline Heating and Air', mark: 'NH', kind: 'HVAC', city: 'Portland, OR', tag: 'Furnace and AC repair, installs and tune-ups.', bg: '#F2F7FB', ink: '#0B2540', ac: '#0E6BA8', cta: 'Request a quote', sv: ['Furnace repair', 'AC installs', 'Seasonal tune-ups'], handle: '@northlineair',
      bio: 'Furnace and AC repair, installs and tune-ups. Serving the Portland, OR area. Request a quote below.' },
    { name: 'Greenleaf Landscaping', mark: 'GL', kind: 'Landscaping', city: 'Beaverton, OR', tag: 'Lawn care, garden beds and seasonal cleanups.', bg: '#F2F8F1', ink: '#14301C', ac: '#26733F', cta: 'Request an estimate', sv: ['Lawn care', 'Garden beds', 'Seasonal cleanups'], handle: '@greenleafyards',
      bio: 'Lawn care, garden beds and seasonal cleanups. Serving Beaverton, OR. Request an estimate below.' },
    { name: 'Brightside Home Cleaning', mark: 'BC', kind: 'Cleaning', city: 'Gresham, OR', tag: 'Regular, deep and move-out cleaning for homes.', bg: '#F1F9F7', ink: '#0F2D2A', ac: '#0B7A6E', cta: 'Book a cleaning', sv: ['Regular cleaning', 'Deep cleaning', 'Move-out cleaning'], handle: '@brightsidecleaning',
      bio: 'Regular, deep and move-out cleaning for homes in Gresham, OR. Message us to book.' }
  ];
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function mark(x, size) { var m = el('span', 'ex-mark', x.mark); m.style.cssText = 'width:' + size + 'px;height:' + size + 'px;font-size:' + Math.max(12, Math.round(size * 0.38)) + 'px;background:' + x.ac; m.setAttribute('aria-hidden', 'true'); return m; }
  function card(x) {
    var c = el('article', 'ex');
    var top = el('div', 'ex-top'); top.appendChild(el('h3', '', x.kind)); top.appendChild(el('span', 'ex-badge', 'Example')); c.appendChild(top);
    var site = el('div', 'ex-site'); site.style.background = x.bg; site.style.color = x.ink;
    var nav = el('div', 'ex-nav'); nav.appendChild(mark(x, 26)); nav.appendChild(el('span', '', x.name)); site.appendChild(nav);
    var hero = el('div', 'ex-hero'); hero.appendChild(el('h4', '', x.name)); hero.appendChild(el('p', '', x.tag + ' ' + x.city + '.'));
    var b = el('span', 'ex-btn', x.cta); b.style.background = x.ac; hero.appendChild(b); site.appendChild(hero);
    var sv = el('div', 'ex-sv'); x.sv.forEach(function (t) { var d = el('div', '', t); d.style.borderColor = x.ac; sv.appendChild(d); }); site.appendChild(sv);
    site.appendChild(el('div', 'ex-foot', 'Made-up example business')); c.appendChild(site);
    var lg = el('div'); lg.appendChild(el('p', 'ex-h', 'Logo and colors'));
    var br = el('div', 'ex-brand'); br.appendChild(mark(x, 48)); var nm = el('div'); nm.appendChild(el('b', '', x.name)); br.appendChild(nm); lg.appendChild(br);
    var ch = el('div', 'ex-chips');
    [['Background', x.bg], ['Accent', x.ac], ['Text', x.ink]].forEach(function (p) { var s = el('span', 'ex-chip'); var i = el('i'); i.style.background = p[1]; s.appendChild(i); s.appendChild(document.createTextNode(p[0] + ' ' + p[1])); ch.appendChild(s); });
    lg.appendChild(ch); c.appendChild(lg);
    var so = el('div'); so.appendChild(el('p', 'ex-h', 'Social bio'));
    var sc = el('div', 'ex-soc'); var row = el('div', 'row'); row.appendChild(mark(x, 36)); var h = el('div'); h.appendChild(el('b', '', x.handle)); h.appendChild(document.createElement('br')); h.appendChild(el('small', '', x.kind + ' · ' + x.city)); row.appendChild(h); sc.appendChild(row); sc.appendChild(el('p', '', x.bio));
    so.appendChild(sc); c.appendChild(so);
    return c;
  }
  var boxes = document.querySelectorAll('[data-examples]');
  for (var i = 0; i < boxes.length; i++) EX.forEach(function (x) { boxes[i].appendChild(card(x)); });
})();
