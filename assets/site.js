(function () {
  var LK = window.LK || {};
  var yr = document.querySelectorAll('[data-year]');
  for (var i = 0; i < yr.length; i++) yr[i].textContent = new Date().getFullYear();

  // Test-mode banner
  if (LK.testMode) {
    var b = document.createElement('div');
    b.className = 'testbar';
    b.setAttribute('role', 'note');
    b.innerHTML = '<b>Test mode.</b> Checkout uses Stripe test cards. No real money moves and no real orders are made.';
    document.body.insertBefore(b, document.body.firstChild);
  }

  // Wire Buy buttons to Stripe Payment Links
  var buys = document.querySelectorAll('[data-plan]');
  for (var j = 0; j < buys.length; j++) {
    var key = buys[j].getAttribute('data-plan');
    var url = LK.links && LK.links[key];
    if (LK.checkoutSoon) {
      var planName = buys[j].closest('.plan') ? buys[j].closest('.plan').querySelector('h3').textContent.trim() : (buys[j].closest('.addon') ? buys[j].closest('.addon').querySelector('b').textContent.trim() : key);
      buys[j].href = 'mailto:' + LK.supportEmail + '?subject=' + encodeURIComponent('FirstShopSign: reserve ' + planName);
      buys[j].textContent = buys[j].closest('.addon') ? 'Opening soon: email us' : 'Opening soon: email us to reserve';
      buys[j].classList.add('soon-btn');
      continue;
    }
    if (key === 'printCards' || key === 'printBundle' || key === 'printIntl') { buys[j].href = 'design-cards.html?plan=' + key; buys[j].textContent = 'Design & buy'; continue; }
    if (url) { buys[j].href = url; buys[j].rel = 'noopener'; }
    else { buys[j].removeAttribute('href'); buys[j].setAttribute('aria-disabled', 'true'); buys[j].classList.add('off'); buys[j].textContent = 'Coming soon'; }
  }

  // Support email links
  var se = document.querySelectorAll('[data-support]');
  for (var k = 0; k < se.length; k++) { se[k].href = 'mailto:' + LK.supportEmail; if (!se[k].textContent.trim()) se[k].textContent = LK.supportEmail; }

  // Mobile nav
  var tog = document.getElementById('navtoggle'), menu = document.getElementById('navmenu');
  if (tog && menu) {
    tog.addEventListener('click', function () { var o = menu.classList.toggle('open'); tog.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') { menu.classList.remove('open'); tog.setAttribute('aria-expanded', 'false'); } });
  }

  // Waitlist form (keeps the original waitlist approach: Tally embed or Web3Forms)
  var card = document.getElementById('form-card');
  if (!card) return;
  if (LK.tallyFormId) {
    var f = document.createElement('iframe');
    f.src = 'https://tally.so/embed/' + encodeURIComponent(LK.tallyFormId) + '?hideTitle=1&transparentBackground=1&dynamicHeight=1';
    f.title = 'FirstShopSign waitlist signup'; f.loading = 'lazy';
    card.appendChild(f);
    var s = document.createElement('script');
    s.src = 'https://tally.so/widgets/embed.js';
    s.onload = function () { if (window.Tally) window.Tally.loadEmbeds(); };
    document.body.appendChild(s);
    return;
  }
  if (!LK.web3formsKey) {
    var soon = document.createElement('div');
    soon.className = 'msg soon';
    soon.textContent = 'Waitlist signups open very soon. Want to ask something now? Email ' + LK.supportEmail + '.';
    card.appendChild(soon);
    return;
  }
  card.innerHTML =
    '<form id="wl" novalidate>' +
    '<label>First name<input type="text" name="name" autocomplete="given-name" required maxlength="80"></label>' +
    '<label>Email<input type="email" name="email" autocomplete="email" inputmode="email" required maxlength="200"></label>' +
    '<label>What kind of business? (optional)<select name="business_type"><option value="">Choose one</option><option>Food</option><option>Beauty</option><option>Fitness</option><option>Creative</option><option>Tutoring</option><option>Online shop</option><option>Tech</option><option>Pet care</option><option>Home services</option><option>Events</option><option>Something else</option></select></label>' +
    '<input class="hp" type="text" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<label class="check-row"><input type="checkbox" name="age_ok" required><span>I’m 13 or older, and I’m okay with FirstShopSign emailing me about it.</span></label>' +
    '<button class="btn" type="submit">Join the waitlist</button>' +
    '<div id="wl-status" role="status" aria-live="polite"></div></form>';
  var form = document.getElementById('wl'), st = document.getElementById('wl-status');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form), email = String(d.get('email') || '').trim();
    if (!d.get('name') || !/^\S+@\S+\.\S+$/.test(email)) { st.className = 'msg err'; st.textContent = 'Please add your name and a valid email.'; return; }
    if (!d.get('age_ok')) { st.className = 'msg err'; st.textContent = 'Please confirm you’re 13 or older.'; return; }
    if (d.get('botcheck')) return;
    var btn = form.querySelector('button'); btn.disabled = true; btn.textContent = 'Sending…';
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: LK.web3formsKey, subject: 'FirstShopSign waitlist signup', from_name: 'FirstShopSign waitlist', name: d.get('name'), email: email, business_type: d.get('business_type') || '', source: location.href }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.success) { form.reset(); st.className = 'msg ok'; st.textContent = 'You’re on the list. We’ll email you when there’s news.'; btn.textContent = 'Joined ✓'; } else throw new Error('fail'); })
      .catch(function () { st.className = 'msg err'; st.textContent = 'Something went wrong. Please try again in a minute.'; btn.disabled = false; btn.textContent = 'Join the waitlist'; });
  });
})();
