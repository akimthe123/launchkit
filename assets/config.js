/* =====================================================================
   FirstShopSign site config (live).
   Buy buttons open live Stripe Payment Links on acct_1UdDZqFQACUWluox.
   ===================================================================== */
window.LK = {
  testMode: false,
  checkoutSoon: false,

  links: {
    starter:     "https://buy.stripe.com/3cI28rfsy3Rv0yn9q0eZ200", // $49
    launch:      "https://buy.stripe.com/8x2fZheou1Jn2GvcCceZ201", // $79 founding
    plus:        "https://buy.stripe.com/fZu4gzdkqco1fthau4eZ202", // $179
    custom:      "https://buy.stripe.com/eVqaEXa8eco16WL59KeZ203", // $49 min, open amount. NOT on the site: only email it to a customer after agreeing a quote
    printCards:  "https://buy.stripe.com/4gM9AT94a0Fj5SH59KeZ204", // $39
    printBundle: "https://buy.stripe.com/3cI8wP5RYds52Gv6dOeZ205", // $69
    printIntl:   "https://buy.stripe.com/bJedR9cgm3Rv5SH8lWeZ206", // $89
    adStarter:   "https://buy.stripe.com/9B6aEXeou5ZD80PdGgeZ207", // $39
    adExtra:     "https://buy.stripe.com/3cI9ATcgm0FjfthcCceZ208", // $15 per extra platform
    aiChat:      "https://buy.stripe.com/eVqbJ194a2Nra8X9q0eZ20d"  // $3 AI chat for your site
  },

  // Optional one-checkout bundles (Payment Links that cover several items).
  // Paste a link URL to turn one on; leave "" to charge items one by one.
  combos: {
    "starter+printCards": "https://buy.stripe.com/7sY3cvcgm9bP80PcCceZ20a", // $88
    "launch+printCards": "https://buy.stripe.com/8x2fZh5RYco13Kz0TueZ20b", // $118
    "launch+printBundle": "https://buy.stripe.com/14AdR95RY3Rv3Kz1XyeZ20c", // $148
    "launch+printIntl": "",
    "adStarter+adExtra": "https://buy.stripe.com/fZu00jfsyco1gxl59KeZ209" // $54
  },

  tallyFormId: "",
  web3formsKey: "",

  // Chat bubble AI backend (Cloudflare Worker URL). Leave empty to use the built-in FAQ answers only.
  chatEndpoint: "https://launchkit-chat.launchkit-chat.workers.dev",

  supportEmail: "jdfd79kv@mail.grokbot.com"
};
