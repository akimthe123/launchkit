/* Example kits: three made-up businesses to show what a kit looks like. Not real customers. */
(function () {
  'use strict';
  var EX = [
    { name: 'Brightbyte Web Studio', mark: 'BW', kind: 'Tech', city: 'Online', tag: 'Websites and simple web apps for small businesses.', bg: '#F8FAFC', ink: '#0B1220', ac: '#2563EB', cta: 'Start a project', sv: ['Business websites', 'Simple web apps', 'Website care'], handle: '@brightbyteweb',
      bio: 'Clean, fast websites and simple web apps for small businesses. Start a project below.', img: 'assets/example-tech.jpg', alt: 'Sample website for a made-up tech business, Brightbyte Web Studio' },
    { name: 'Ironwood Build Co.', mark: 'IB', kind: 'Construction', city: 'Portland, OR', tag: 'Remodels, additions and repairs with clear quotes.', bg: '#FAF8F5', ink: '#1C1917', ac: '#C2410C', cta: 'Request an estimate', sv: ['Kitchen and bath remodels', 'Additions and framing', 'Repairs and renovations'], handle: '@ironwoodbuildco',
      bio: 'Remodels, additions and repairs in the Portland, OR area. Request an estimate below.', img: 'assets/example-construction.jpg', alt: 'Sample website for a made-up construction company, Ironwood Build Co.' },
    { name: 'Chainwise Market Brief', mark: 'CM', kind: 'Crypto and markets', city: 'Online', tag: 'Crypto market news, explainers and learning guides.', bg: '#0B1120', ink: '#F1F5F9', ac: '#4F46E5', cta: 'Read the brief', sv: ['Daily market brief', 'Beginner guides', 'Watchlist tracker'], handle: '@chainwisebrief',
      bio: 'Plain-English crypto market news and beginner guides. Educational only, not financial advice.', img: 'assets/example-crypto.jpg', alt: 'Sample website for a made-up crypto market news and education brand, Chainwise Market Brief',
      note: 'Educational content only. Not financial advice.' }
  ];
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function mark(x, size) { var m = el('span', 'ex-mark', x.mark); m.style.cssText = 'width:' + size + 'px;height:' + size + 'px;font-size:' + Math.max(12, Math.round(size * 0.38)) + 'px;background:' + x.ac; m.setAttribute('aria-hidden', 'true'); return m; }
  function card(x) {
    var c = el('article', 'ex');
    var top = el('div', 'ex-top'); top.appendChild(el('h3', '', x.kind)); top.appendChild(el('span', 'ex-badge', 'Example')); c.appendChild(top);
    var site = el('div', 'ex-site ex-shot');
    var im = document.createElement('img'); im.src = x.img; im.alt = x.alt; im.width = 440; im.height = 1019; im.loading = 'lazy'; im.decoding = 'async';
    site.appendChild(im); c.appendChild(site);
    var lg = el('div'); lg.appendChild(el('p', 'ex-h', 'Logo and colors'));
    var br = el('div', 'ex-brand'); br.appendChild(mark(x, 48)); var nm = el('div'); nm.appendChild(el('b', '', x.name)); br.appendChild(nm); lg.appendChild(br);
    var ch = el('div', 'ex-chips');
    [['Background', x.bg], ['Accent', x.ac], ['Text', x.ink]].forEach(function (p) { var s = el('span', 'ex-chip'); var i = el('i'); i.style.background = p[1]; s.appendChild(i); s.appendChild(document.createTextNode(p[0] + ' ' + p[1])); ch.appendChild(s); });
    lg.appendChild(ch); c.appendChild(lg);
    var so = el('div'); so.appendChild(el('p', 'ex-h', 'Social bio'));
    var sc = el('div', 'ex-soc'); var row = el('div', 'row'); row.appendChild(mark(x, 36)); var h = el('div'); h.appendChild(el('b', '', x.handle)); h.appendChild(document.createElement('br')); h.appendChild(el('small', '', x.kind + ' · ' + x.city)); row.appendChild(h); sc.appendChild(row); sc.appendChild(el('p', '', x.bio));
    so.appendChild(sc); c.appendChild(so);
    if (x.note) c.appendChild(el('p', 'ex-disc', x.note));
    return c;
  }
  var boxes = document.querySelectorAll('[data-examples]');
  for (var i = 0; i < boxes.length; i++) EX.forEach(function (x) { boxes[i].appendChild(card(x)); });
})();
