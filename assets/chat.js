/* FirstShopSign chat bubble. Needs assets/config.js first (window.LK).
   - LK.chatEndpoint set + working  -> answers come from the AI Worker.
   - empty or failing                -> built-in FAQ matcher, then "email us". */
(function () {
  if (window.__lkChat) return; window.__lkChat = true;
  var LK = window.LK || {};
  var EMAIL = LK.supportEmail || 'jdfd79kv@mail.grokbot.com';
  var KEY = 'lk_chat_v1';
  var MAX_STORED = 30;
  var downUntil = 0;

  // ---------- built-in FAQ (same facts as the site and the Worker prompt) ----------
  var FAQ = [
    { id: 'income', k: [/make (me )?money|income|profit|get rich|earn|guarantee|successful|will (it|this) work|sales|followers/i, /customers/i], a: "No one can promise that, and we don't. FirstShopSign makes it easy to start: your site, domain, email and social prep. What happens after depends on your idea, your effort and your customers." },
    { id: 'legal', k: [/\btax(es)?\b|\bllc\b|\bein\b|legal|lawyer|licen[sc]e|register (my|a) business|incorporat|sole prop/i], a: "I can't give legal or tax advice. Business registration rules depend on where you live, so check your official government site or ask a qualified professional." },
    { id: 'alone', k: [/(?=.*\b(just|only|alone|by itself|on its own|without a kit|separately|no kit)\b)(?=.*(cards?|flyers?|\bads?\b|ad starter|extras?|print|platform))/i], a: "Extras (printed cards and flyers, Ad Starter, the extra ad platform, AI chat for your site) only come with a kit, because we print and write them from the brand we build for you. Pick a kit in the kit builder and add extras there. If an extra is ever bought without a kit, we refund it in full." },
    { id: 'multipay', k: [/pay (more than once|twice|again|separately|multiple)|more than one (payment|checkout)|why .*(twice|again|more than once)|one item per|separate (payment|checkout)|(pay|checkout).*(each|every) extra|single checkout|one checkout|combined/i], a: "Common combos are paid in one checkout: Starter or Launch Kit with 100 business cards, Launch Kit with cards + flyers, and Ad Starter with an extra ad platform. Other extras, like the international print pack or Ad Starter on its own, are paid on the thank-you page after your kit, one tap each. The review step lists each payment first. The total matches the summary you saw, and you can skip any extra you changed your mind on." },
    { id: 'refund', k: [/refund|money back|cancel|return|charged|chargeback/i, /how (long|fast)|repl(y|ies)|respond|process|get back/i], a: "Before we start building: Full refund. Just email us. Domains can't be refunded once registered, and printed items can't be refunded once sent to print (we always send a proof first). Extras bought without a kit are refunded in full. Other parts after work starts may be partly refunded at our discretion. Full details are on the Refund policy page. To ask, email " + EMAIL + " with your name and the email you paid with. We reply within 1 business day." },
    { id: 'time', k: [/how long|when (will|do|can)|deliver|timeline|turnaround|how fast|how many days|\bwait|business days|\bready\b/i, /day|week|soon|long|fast|quick/i], a: "After you pay, Stripe emails a receipt right away. Within 1 business day we email you a few quick questions about your business. We aim to deliver digital kits within 7 business days after we get your answers. Printed items take longer for printing and shipping, and only go to print after you approve a proof." },
    { id: 'after', k: [/after (i )?(pay|buy|purchase|order|checkout)|what happens|next step|what do i do|what now|just (paid|bought)|receipt|thank/i], a: "Stripe emails your receipt right away. Within 1 business day we email you from " + EMAIL + " with a few questions about your business (check spam too). Then we build, and you review everything and ask for changes. We aim to deliver digital kits within 7 business days after you answer. If you added extras that weren’t included in your first checkout, pay for them on the thank-you page." },
    { id: 'designer', k: [/design|decorate|template|font|logo|preview|proof|customi[sz]e|colou?rs?\b|mock-?up/i, /cards?\b|flyers?|business card/i], a: "Yes! In the kit builder you pick a kit, type your business name, choose colors and a font, and see a live preview of your website, social bios and business card (you can tap text in the website preview to edit it, move or hide sections, and edit the name, title, phone and email on the card). It's a mock-up: we build the real thing after you order, and we email a proof for you to approve before anything is printed. After paying, the thank-you page has a button to email us your details (attach your logo there)." },
    { id: 'builder', k: [/builder|build (my|a|the) (kit|site|website)|pick a kit|customi[sz]e|preview|mock-?up|how (do|can) i (order|buy|start|sign up|get started|purchase)|get started|where (do|can) i (buy|order)/i], a: "Tap Build your kit on the site. You pick a kit, make it yours (business name, colors, font, the social handle you want) and see a live preview of your website (tap text to edit it, drag sections to reorder them, hide ones you don't want, pick a layout style), add any extras, then review and pay. Nothing is charged until the last step." },
    { id: 'print', k: [/print|flyer|cards?\b|ship|mail(ed)? to me|postage/i], a: "Printed extras are added to a kit in the kit builder: 100 business cards +$39, 100 cards + 50 flyers +$69 (both ship to a US address), and the international print pack +$89 (shipped outside the US). Plus already includes 100 cards (US only). We always email a proof before anything is printed. Printing isn't sold without a kit." },
    { id: 'social', k: [/instagram|tiktok|social|handles?\b|\bbio\b|facebook|youtube|avatar|profile pic|username/i], a: "Instagram, TikTok and other apps don't let anyone create accounts for you (and bot-made accounts get banned). So we check which handles are free, write a bio that fits each app, and make your profile picture. Then you sign up on each app's official site with your new business email and paste it in. You own the accounts from day one." },
    { id: 'domain', k: [/domain|\.com|url|web ?address|email address|business email|zoho|mailbox|renew|hello@/i], a: "Launch Kit ($79) and Plus ($179) include a .com (or similar) for year 1, registered in your name (or your parent's or guardian's name if you're under 18), plus business email (1 on Launch Kit, 3 on Plus). Email is set up on Zoho Mail's free plan, in an account you own, where that plan is available. If a free mailbox plan ever becomes unavailable, we'll help you move or forward your email, and you keep your domain. After year 1, the domain and any paid mailbox plan renew with the registrar or provider and are billed to you. You own them. Starter uses a free web address." },
    { id: 'starter', k: [/starter/i, /what|include|get|come|inside|detail/i], a: "Starter, $49 one time: a 1-page website built from your answers on a free web address, a simple logo and colors, social handles, bios and avatars prepped for you to claim, and a starter checklist." },
    { id: 'launch', k: [/launch kit|founding|\$79|\b79\b|launch (plan|package|tier)/i, /what|include|get|come|inside|detail|different|\bvs\b|differen/i], a: "Launch Kit, $79 one time (founding price, regular $100): everything in Starter, plus your own .com (or similar) for year 1 in your name, 1 business email like hello@yourbiz.com, a 3-page website and a \"First 5 customers\" checklist." },
    { id: 'plus', k: [/\bplus\b|\$179|179\b/i], a: "Plus, $179 one time: everything in Launch Kit, plus 3 business emails, a 5-page website, a month of ready-to-post social posts, a Google Business Profile guide, flyer and business card designs, 100 printed business cards shipped to you (US addresses only) and a 30-day check-in on your site and bios." },
    { id: 'custom', k: [/custom|only (the )?(parts|pieces)|pick (and|\u0026) choose|a la carte|piece by piece|just (a )?(site|website|logo|domain)|quote/i], a: "Custom starts at $49 and isn't bought on the site. Email us what pieces you want (pages, domain, emails, socials, posts, flyers, guides, a check-in). We reply with a price and a secure payment link for that exact amount, so you see the price before you pay." },
    { id: 'adextra', k: [/extra platform|another platform|more platforms?|tiktok ads?|google ads?|snapchat|pinterest/i], a: "The extra ad platform is +$15 each (TikTok, Google, Snapchat or Pinterest). It only works on top of Ad Starter, and like all extras it's added to a kit in the kit builder. If it's bought without Ad Starter, we refund it in full." },
    { id: 'aichat', k: [/(ai|a\.i\.) ?(chat|chatbot|assistant)|(chat ?bot|chat bubble|live chat).*(site|website|add|buy|price|cost|\$)|(add|buy|get).*(chat ?bot|chat bubble|live chat)/i], a: "AI chat for your site is an optional +$3 extra that comes with a kit (add it in the kit builder). It puts a chat bubble on your website that answers visitors' questions about your business, 24/7. It runs on a free AI service with a daily limit; when that's reached it switches to your preset FAQ answers until the next day. AI can make mistakes, so it tells visitors to contact you directly for anything important. It's provided as-is and may be limited or unavailable, and you should check what it says about your business." },
    { id: 'ads', k: [/\bads?\b|advertis|facebook ads|ad starter|marketing|promote/i], a: "Ad Starter is +$39 and comes with a kit (add it in the kit builder). We write 1 ad for Facebook and Instagram and suggest audience settings. Ad spend isn't included: you run the ad in your own account and pay Meta directly. An extra platform is +$15 and needs Ad Starter. Full refund before we deliver the ad, none after." },
    { id: 'price', k: [/price|pricing|\bcosts?\b|how much|\bplans?\b|\bkits?\b|packages?|cheap|afford|\$|\bpay\b|expensive|tier/i], a: "One-time prices, no subscriptions: Starter $49, Launch Kit $79 (founding price, regular $100), Plus $179. Custom starts at $49 by email quote. Extras you can add to a kit: 100 cards +$39, cards + 50 flyers +$69, international print pack +$89, Ad Starter +$39, extra ad platform +$15, AI chat for your site +$3." },
    { id: 'age', k: [/under 18|\bage\b|how old|\bold\b|parent|teen|minor|\bkids?\b|\b1[3-7]\b|guardian|high school/i], a: "Buyers need to be 18 or older. If you're 13 to 17, a parent or legal guardian has to make the purchase, agree to the Terms and own the domain, accounts and payments, and you can run the business with their permission. FirstShopSign isn't for anyone under 13. Social accounts also follow each platform's own age rules (Instagram and TikTok are 13+)." },
    { id: 'intl', k: [/outside|international|countr(y|ies)|abroad|overseas|canada|\buk\b|europe|australia|india|worldwide|non-?us/i], a: "Yes, FirstShopSign works for most countries. For printed cards outside the US, pick a kit like Launch Kit and add the international print pack (+$89). Plus cards ship to US addresses only. Business registration rules differ by country, so we link you to your official government sources." },
    { id: 'payment', k: [/stripe|payment|subscription|monthly|\bsecure|apple pay|checkout|credit|debit|\bsafe\b/i], a: "Payments are one-time (no subscriptions) and handled securely by Stripe, in US dollars. We never see your card number." },
    { id: 'own', k: [/\bown\b|ownership|belong|\bmine\b|keep it|transfer/i], a: "Yes, it's yours. The domain is registered in your name (or your parent's or guardian's name if you're under 18), business email is set up on Zoho Mail's free plan in an account you own (where available), and you create and own your social accounts. If a free mailbox plan ever becomes unavailable, we'll help you move or forward your email, and you keep your domain." },
    { id: 'what', k: [/what('s| is) (firstshopsign|first shop sign|launchkit|this|it)\b|what do you (do|offer|sell)|how does (it|this|firstshopsign|launchkit) work|what (do|will) i get|business in a box|tell me about|explain (it|this|firstshopsign|launchkit)/i], a: "FirstShopSign is a one-time setup service for anyone starting a business: first-time founders, side hustlers and small business owners. You tell us your idea, and we build your website, set up a domain and business email, and prep your social handles and bios for you to claim. Easy to start; results depend on your effort. Want to hear about the kits, timing or refunds?" },
    { id: 'why', k: [/why (should i |would i )?(buy|choose|use|pick|get)|why (firstshopsign|first shop sign|launchkit)|worth (it|the)|better than|instead of (hiring|a freelancer)|hire (a |someone)|freelancer|what makes (you|firstshopsign|launchkit)|how.s (it|this) different/i], a: "Everything is in one place: website, domain, business email and social prep from one set of answers. You see a preview before you pay, you own your domain and accounts, the refund policy is clear, and we reply to support email within 1 business day. Prices are one-time, from $49, with no subscriptions from us. There is a full breakdown on the Why FirstShopSign page, linked in the site footer. Results still depend on your effort." },
    { id: 'contact', k: [/contact|support|email (you|us)|talk to|human|real person|speak|reach|help me|problem|issue|broken|not working/i], a: "You can email the FirstShopSign team at " + EMAIL + ". We reply within 1 business day." },
    { id: 'hi', k: [/^\s*(hi|hey|hello|yo|sup|hiya|howdy|good (morning|afternoon|evening))\b/i], a: "Hi! I can help with kits, prices, timing, the kit builder, socials and refunds. What would you like to know?" },
    { id: 'bot', k: [/are you (a )?(bot|ai|human|real|robot)|\bchatgpt\b/i], a: "I'm an AI helper for the FirstShopSign site, so I can make mistakes. For anything important, email the team at " + EMAIL + "." }
  ];
  var NOIDEA = "I'm not sure about that one. Email us at " + EMAIL + " and the FirstShopSign team will help.";
  var WELCOME = "Hi! I'm FirstShopSign's AI helper. Ask me about kits, prices, timing, the kit builder or refunds.";
  var CHIPS = ['What do I get?', 'How long does it take?', 'How do I order?', 'What is the refund policy?'];

  function faqAnswer(q) {
    var best = null, bestScore = 0;
    for (var i = 0; i < FAQ.length; i++) {
      var k = FAQ[i].k, sc = 0;
      // k[0] must match; each extra pattern in k is a bonus that makes this entry rank higher
      if (k[0].test(q)) { sc = 1; for (var j = 1; j < k.length; j++) if (k[j].test(q)) sc++; }
      if (sc > bestScore) { bestScore = sc; best = FAQ[i]; }
    }
    return best ? best.a : NOIDEA;
  }
  window.__lkFaq = faqAnswer; // for tests

  // ---------- state ----------
  var hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(KEY) || '[]'); if (!Array.isArray(hist)) hist = []; } catch (e) { hist = []; }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-MAX_STORED))); } catch (e) {} }

  // ---------- DOM ----------
  var base = (function () { var s = document.currentScript; if (s && s.src) return s.src.replace(/[^\/]*$/, ''); return 'assets/'; })();
  var link = document.createElement('link'); link.rel = 'stylesheet'; link.href = base + 'chat.css'; document.head.appendChild(link);

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var btn = el('button', 'lkc-btn'); btn.type = 'button'; btn.setAttribute('aria-label', 'Chat with FirstShopSign'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'lkc-panel');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  var badge = el('span', 'lkc-badge'); if (hist.length) badge.style.display = 'none'; btn.appendChild(badge);

  var panel = el('div', 'lkc-panel'); panel.id = 'lkc-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'FirstShopSign chat');
  var head = el('div', 'lkc-head');
  var ht = el('div', 'lkc-grow'); ht.appendChild(el('b', null, 'Ask FirstShopSign')); ht.appendChild(el('span', null, 'AI helper · usually instant'));
  var x = el('button', 'lkc-x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close chat');
  head.appendChild(ht); head.appendChild(x);
  var msgs = el('div', 'lkc-msgs'); msgs.setAttribute('role', 'log'); msgs.setAttribute('aria-live', 'polite');
  var form = el('form', 'lkc-form'); form.setAttribute('autocomplete', 'off');
  var inp = el('input', 'lkc-in'); inp.type = 'text'; inp.maxLength = 500; inp.placeholder = 'Type your question'; inp.setAttribute('aria-label', 'Your question'); inp.enterKeyHint = 'send';
  var send = el('button', 'lkc-send', 'Send'); send.type = 'submit';
  form.appendChild(inp); form.appendChild(send);
  var note = el('div', 'lkc-note');
  note.appendChild(document.createTextNode('AI helper, so it can make mistakes. Not sure? Email '));
  var na = el('a', null, EMAIL); na.href = 'mailto:' + EMAIL; note.appendChild(na); note.appendChild(document.createTextNode('. Please don\u2019t share passwords or card numbers.'));
  panel.appendChild(head); panel.appendChild(msgs); panel.appendChild(form); panel.appendChild(note);

  function mount() { document.body.appendChild(btn); document.body.appendChild(panel); document.body.classList.add('lkc-pad'); render(); }

  // text -> nodes (emails and our own site links only; everything else stays plain text)
  var LINKRE = /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|https:\/\/akimthe123\.github\.io\/launchkit\/[A-Za-z0-9\-_\/.?=\u0026#]*)/g;
  function fill(node, text) {
    var last = 0, m; LINKRE.lastIndex = 0;
    while ((m = LINKRE.exec(text))) {
      if (m.index > last) node.appendChild(document.createTextNode(text.slice(last, m.index)));
      var raw = m[0].replace(/[.,;:!?)]+$/, ''); var a = el('a', null, raw);
      a.href = raw.indexOf('@') > -1 && raw.indexOf('http') !== 0 ? 'mailto:' + raw : raw;
      if (raw.indexOf('http') === 0) { a.rel = 'noopener'; }
      node.appendChild(a); last = m.index + raw.length; LINKRE.lastIndex = last;
    }
    if (last < text.length) node.appendChild(document.createTextNode(text.slice(last)));
  }
  function bubble(role, text) { var d = el('div', 'lkc-m ' + (role === 'u' ? 'lkc-me' : 'lkc-bot')); fill(d, text); return d; }
  var typingEl = null;
  function scroll() { msgs.scrollTop = msgs.scrollHeight; }
  function render() {
    msgs.textContent = '';
    msgs.appendChild(bubble('b', WELCOME));
    for (var i = 0; i < hist.length; i++) msgs.appendChild(bubble(hist[i].r, hist[i].t));
    if (!hist.length) {
      var c = el('div', 'lkc-chips');
      CHIPS.forEach(function (q) { var b = el('button', 'lkc-chip', q); b.type = 'button'; b.addEventListener('click', function () { ask(q); }); c.appendChild(b); });
      msgs.appendChild(c);
    }
    if (typingEl) msgs.appendChild(typingEl);
    scroll();
  }
  function typing(on) {
    if (on) { typingEl = el('div', 'lkc-typing'); typingEl.setAttribute('aria-label', 'Typing'); typingEl.innerHTML = '<i></i><i></i><i></i>'; msgs.appendChild(typingEl); scroll(); }
    else if (typingEl) { if (typingEl.parentNode) typingEl.parentNode.removeChild(typingEl); typingEl = null; }
  }

  // ---------- open / close ----------
  var isOpen = false;
  function open() {
    isOpen = true; panel.classList.add('lkc-open'); btn.setAttribute('aria-expanded', 'true'); badge.style.display = 'none'; btn.classList.remove('lkc-tuck');
    if (window.matchMedia && window.matchMedia('(max-width:560px)').matches) btn.classList.add('lkc-hide');
    fit(); scroll(); setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } }, 50);
  }
  function close() { isOpen = false; setTimeout(tuck, 50); panel.classList.remove('lkc-open'); btn.classList.remove('lkc-hide'); btn.setAttribute('aria-expanded', 'false'); panel.style.height = ''; panel.style.bottom = ''; try { btn.focus({ preventScroll: true }); } catch (e) {} }
  btn.addEventListener('click', function () { isOpen ? close() : open(); });
  x.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) close(); });
  window.__lkOpenChat = open;

  // keep the panel above the iOS keyboard
  function fit() {
    var vv = window.visualViewport;
    if (!vv || !isOpen || !(window.matchMedia && window.matchMedia('(max-width:560px)').matches)) { panel.style.height = ''; panel.style.bottom = ''; return; }
    var h = Math.min(580, vv.height - 16);
    panel.style.height = Math.max(240, h) + 'px';
    panel.style.bottom = Math.max(8, window.innerHeight - (vv.offsetTop + vv.height) + 8) + 'px';
  }
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', fit); window.visualViewport.addEventListener('scroll', fit); }

  // fade the bubble while scrolling so it never sits on top of a button you're aiming for
  // and when the page parks a link/button/field under it, tuck it to the edge so it never covers a tap target
  var dimT;
  function tuck() {
    if (isOpen) return;
    btn.style.pointerEvents = 'none';
    // measure where the bubble sits when NOT tucked (so it can't flip-flop)
    btn.style.transition = 'none'; btn.style.transform = 'none';
    var r = btn.getBoundingClientRect(), hit = false;
    btn.style.transform = ''; void btn.offsetWidth; btn.style.transition = '';
    var pts = [], xs = [r.left + 4, r.left + r.width / 2, r.right - 4], ys = [r.top + 4, r.top + r.height / 2, r.bottom - 4];
    for (var xi = 0; xi < 3; xi++) for (var yi = 0; yi < 3; yi++) pts.push([xs[xi], ys[yi]]);
    for (var i = 0; i < pts.length && !hit; i++) {
      var e = document.elementFromPoint(pts[i][0], pts[i][1]);
      if (e && e.closest && e.closest('a,button,input,select,textarea,label,summary,[role=button]') && !panel.contains(e)) hit = true;
    }
    btn.style.pointerEvents = '';
    btn.classList.toggle('lkc-tuck', hit);
  }
  window.addEventListener('scroll', function () {
    if (isOpen) return;
    btn.classList.add('lkc-dim'); clearTimeout(dimT);
    dimT = setTimeout(function () { btn.classList.remove('lkc-dim'); tuck(); }, 220);
  }, { passive: true });
  window.addEventListener('resize', function () { setTimeout(tuck, 100); });
  window.addEventListener('load', function () { setTimeout(tuck, 300); });

  // ---------- sending ----------
  var busy = false;
  function add(role, text) { hist.push({ r: role, t: text }); if (hist.length > MAX_STORED) hist = hist.slice(-MAX_STORED); save(); }
  function reply(text) { typing(false); add('b', text); render(); busy = false; send.disabled = false; }

  function viaWorker() {
    var url = LK.chatEndpoint;
    if (!url || Date.now() < downUntil || typeof fetch !== 'function') return Promise.reject(new Error('no-endpoint'));
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    var payload = hist.slice(-8).map(function (m) { return { role: m.r === 'u' ? 'user' : 'assistant', content: m.t }; });
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: payload }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(timer); return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (o) {
        if (o.j && typeof o.j.reply === 'string' && o.j.reply) return o.j.reply;
        downUntil = Date.now() + 120000; throw new Error('bad-response');
      }, function (e) { clearTimeout(timer); downUntil = Date.now() + 120000; throw e; });
  }

  function ask(q) {
    q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 500);
    if (!q || busy) return;
    busy = true; send.disabled = true; inp.value = '';
    add('u', q); render(); typing(true);
    var t0 = Date.now();
    viaWorker().then(reply, function () {
      var wait = Math.max(0, 500 - (Date.now() - t0));
      setTimeout(function () { reply(faqAnswer(q)); }, wait);
    });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(inp.value); });

  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
