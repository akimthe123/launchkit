/* FirstShopSign reviews: the review form opens a mailto to support. Nothing is posted automatically. */
(function () {
  'use strict';
  var form = document.getElementById('rv-form');
  if (!form) return;
  var LK = window.LK || {};
  var TO = LK.supportEmail || 'jdfd79kv@mail.grokbot.com';
  var msg = document.getElementById('rv-msg'), txt = document.getElementById('rv-text'), rateTxt = document.getElementById('rv-rate-txt');
  function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ').replace(/\r/g, '').trim().slice(0, n); }
  function rating() { var r = form.querySelector('input[name=rating]:checked'); return r ? +r.value : 0; }
  form.addEventListener('input', function () { msg.className = ''; msg.textContent = ''; });
  form.addEventListener('change', function (e) { if (e.target.name === 'rating') { var n = rating(); rateTxt.textContent = n + (n === 1 ? ' star' : ' stars') + ' out of 5'; } });
  function say(cls, t) { msg.className = 'msg ' + cls; msg.textContent = t; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = rating(), review = clean(txt.value, 1000);
    if (!n) { say('err', 'Please pick a star rating.'); var f = document.getElementById('rv-s5'); if (f) f.focus(); return; }
    if (review.length < 3) { say('err', 'Please write your review.'); txt.focus(); return; }
    var type = clean(document.getElementById('rv-type').value, 60) || 'Not given';
    var name = clean(document.getElementById('rv-name').value, 30) || 'Not given';
    var ref = clean(document.getElementById('rv-ref').value, 30) || 'Not given';
    var body = ['Hi FirstShopSign, here is my review.', '', 'Rating: ' + n + ' out of 5', 'Business type: ' + type, 'First name or initials: ' + name, '', 'Review:', review, '',
      'I bought a FirstShopSign plan: ' + (document.getElementById('rv-bought').checked ? 'Yes' : 'No'), 'Order reference: ' + ref,
      'I got my kit free or discounted: ' + (document.getElementById('rv-free').checked ? 'Yes' : 'No')].join('\n');
    if (body.length > 1700) body = body.slice(0, 1700);
    var href = 'mailto:' + TO + '?subject=' + encodeURIComponent('FirstShopSign review') + '&body=' + encodeURIComponent(body);
    say('ok', 'Opening your email app. Your review is not sent until you press send there.');
    window.location.href = href;
  });
})();
