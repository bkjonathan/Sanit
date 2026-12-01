import type { LessonInput } from "@/lib/content/schema";

/**
 * How a Request Travels: one click from a browser in Yangon to a server in
 * Virginia (240 ms round trip), and where the 900 ms before the first byte go.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 *
 * Numbers used throughout (first visit):
 *   DNS 100 + TCP 240 + TLS 1.3 240 + request 240 + server 80 = 900 ms
 *   with an edge 40 ms away: 30 + 40 + 40 + (40 + 240) + 80 = 470 ms
 */

type Metrics = LessonInput["steps"][number]["metrics"];

/** First byte, page ready, long round trips, round-trip time. */
const farAway: Metrics = [
  { id: "ttfb", value: 900, unit: "ms", health: "bad" },
  { id: "pageLoad", value: 2400, unit: "ms", health: "bad" },
  { id: "longTrips", value: 3, health: "warn" },
  { id: "rtt", value: 240, unit: "ms", health: "bad" },
];

const oneConnection: Metrics = [
  { id: "ttfb", value: 900, unit: "ms", health: "bad" },
  { id: "pageLoad", value: 1400, unit: "ms", health: "warn" },
  { id: "longTrips", value: 3, health: "warn" },
  { id: "rtt", value: 240, unit: "ms", health: "bad" },
];

const withEdge: Metrics = [
  { id: "ttfb", value: 470, unit: "ms", health: "warn" },
  { id: "pageLoad", value: 900, unit: "ms", health: "ok" },
  { id: "longTrips", value: 1, health: "ok" },
  { id: "rtt", value: 40, unit: "ms", health: "ok" },
];

const direct = ["client", "dns", "app", "db"] as const;
const everything = ["client", "dns", "cdn", "lb", "app", "db"] as const;

export default {
  slug: "request-journey",
  section: "foundations",
  order: 1,
  minutes: 12,
  level: "beginner",
  title: {
    en: "How a Request Travels",
    my: "Request တစ်ခု ဘယ်လို သွားလဲ",
  },
  summary: {
    en: "Follow one click from a browser to a server on the other side of the world, and see where the time really goes.",
    my: "Browser က click တစ်ချက်ကို ကမ္ဘာ့ဟိုဘက်ခြမ်းက server ဆီအထိ လိုက်ကြည့်ပြီး အချိန်တွေ တကယ် ဘယ်မှာ ကုန်လဲ ကြည့်မယ်။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What DNS does before a request can leave",
      my: "Request မထွက်ခင် DNS က ဘာလုပ်ပေးလဲ",
    },
    {
      unlockAtStep: 4,
      en: "Why TCP and TLS each cost a round trip",
      my: "TCP နဲ့ TLS က ဘာလို့ round trip တစ်ခါစီ ကုန်လဲ",
    },
    {
      unlockAtStep: 6,
      en: "How to estimate time to first byte",
      my: "Time to first byte ကို ဘယ်လို ခန့်မှန်းတွက်မလဲ",
    },
    {
      unlockAtStep: 8,
      en: "Why reusing connections matters",
      my: "Connection ကို ပြန်သုံးတာ ဘာလို့ အရေးကြီးလဲ",
    },
    {
      unlockAtStep: 9,
      en: "How an edge server shortens the trip",
      my: "Edge server က ခရီးကို ဘယ်လို တိုစေလဲ",
    },
    {
      unlockAtStep: 10,
      en: "The stops on a real request path",
      my: "တကယ့် request လမ်းကြောင်းပေါ်က မှတ်တိုင်တွေ",
    },
  ],
  scene: {
    nodes: ["client", "dns", "cdn", "lb", "app", "db"],
    // The origin sits far from the browser; the edge and the load balancer
    // fall on the straight line between them.
    layout: { app: { x: 445, y: 175 }, db: { x: 500, y: 290 } },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Fast server, slow page",
        my: "Server က မြန်တယ်၊ page က နှေးတယ်",
      },
      short: { en: "Slow page", my: "Page နှေး" },
      metrics: farAway,
      sceneState: { visible: [...direct], mode: "journey" },
      tags: [
        {
          anchor: "client",
          tone: "bad",
          en: "blank for 900 ms",
          my: "900 ms ကြာ ဘာမှမပေါ်",
        },
        {
          anchor: "app",
          tone: "good",
          en: "server work: 80 ms",
          my: "server အလုပ်: 80 ms",
        },
      ],
      body: {
        en: [
          "Your shop runs on one server in Virginia, USA. Its logs say every product page takes **80 ms** to build.",
          "A visitor in Yangon clicks a link and stares at a blank screen for **900 ms** before the first byte arrives. Where did the other 820 ms go?",
        ],
        my: [
          "ဆိုင်ရဲ့ server တစ်လုံးက အမေရိက Virginia မှာ ရှိတယ်။ Server log အရ product page တစ်ခု ဆောက်ဖို့ **80 ms** ပဲ ကြာတယ်။",
          "ဒါပေမဲ့ ရန်ကုန်က visitor တစ်ယောက် link ကို နှိပ်လိုက်တော့ ပထမ byte ရောက်မလာခင် screen အလွတ်ကြီးကို **900 ms** ကြာ ငေးနေရတယ်။ ကျန်တဲ့ 820 ms က ဘယ်ရောက်သွားလဲ?",
        ],
      },
      callout: {
        kind: "watch",
        en: "Server timing only measures your code. Visitors feel everything between their click and the first byte: the time to first byte (TTFB).",
        my: "Server timing က ကိုယ့် code ကိုပဲ တိုင်းတာ။ Visitor ကတော့ နှိပ်လိုက်တဲ့အချိန်ကနေ ပထမ byte ရောက်တဲ့အထိ အကုန်လုံးကို ခံစားရတယ် — အဲ့ဒါကို time to first byte (TTFB) လို့ ခေါ်တယ်။",
      },
    },
    {
      kind: "insight",
      title: {
        en: "First, find the address",
        my: "အရင်ဆုံး လိပ်စာ ရှာရမယ်",
      },
      short: { en: "DNS", my: "DNS" },
      metrics: farAway,
      sceneState: { visible: [...direct], mode: "dns" },
      tags: [
        {
          anchor: "dns",
          tone: "note",
          en: "≈100 ms the first time",
          my: "ပထမအကြိမ် ≈100 ms",
        },
      ],
      panel: {
        title: { en: "DNS LOOKUP", my: "DNS LOOKUP" },
        lines: [
          { en: "shop.example  →  ?" },
          {
            en: "resolver asks: root → .example → shop",
            my: "resolver က မေး: root → .example → shop",
          },
          { en: "203.0.113.10 · TTL 300 s", highlight: true },
        ],
      },
      body: {
        en: [
          "The browser knows a name, shop.example, but the network moves packets between numbers. So the first trip goes to a **DNS resolver**, usually run by your internet provider or a public one like 1.1.1.1.",
          "If the resolver hasn't seen the name lately, it asks around: the root servers, then the .example servers, then the shop's own name servers. Then it returns the address. About **100 ms** the first time.",
        ],
        my: [
          "Browser သိတာက shop.example ဆိုတဲ့ နာမည်ပဲ၊ network ကတော့ နံပါတ် (IP address) တွေနဲ့ပဲ packet ပို့တယ်။ ဒါကြောင့် ပထမဆုံး ခရီးက **DNS resolver** ဆီ သွားတယ် — များသောအားဖြင့် internet provider ရဲ့ resolver၊ ဒါမှမဟုတ် 1.1.1.1 လို public resolver။",
          "Resolver က ဒီနာမည်ကို မကြာသေးခင်က မမြင်ဖူးရင် လိုက်မေးရတယ် — root server၊ ပြီးတော့ .example server၊ ပြီးတော့ ဆိုင်ရဲ့ name server။ ပြီးမှ address ကို ပြန်ပေးတယ်။ ပထမအကြိမ်မှာ **100 ms** လောက် ကြာတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "The answer is cached for its TTL (here 5 minutes) by the browser, the operating system and the resolver. The next lookup costs almost nothing.",
        my: "အဖြေကို TTL ကုန်တဲ့အထိ (ဒီမှာ ၅ မိနစ်) browser၊ OS နဲ့ resolver တို့က cache လုပ်ထားတယ်။ နောက်တစ်ခါ lookup လုပ်ရင် အချိန် မကုန်သလောက်ပဲ။",
      },
      changes: [
        { sign: "+", en: "DNS lookup: 100 ms", my: "DNS lookup: 100 ms" },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Then, open a connection",
        my: "ပြီးရင် connection ဖွင့်ရမယ်",
      },
      short: { en: "TCP", my: "TCP" },
      metrics: farAway,
      sceneState: { visible: [...direct], mode: "tcp" },
      tags: [
        {
          anchor: "free",
          at: [262, 236],
          tone: "note",
          en: "Yangon ⇄ Virginia · 240 ms",
          my: "ရန်ကုန် ⇄ Virginia · 240 ms",
        },
      ],
      panel: {
        title: { en: "TCP HANDSHAKE", my: "TCP HANDSHAKE" },
        lines: [
          { en: "→ SYN" },
          { en: "← SYN-ACK" },
          { en: "→ ACK + the request", my: "→ ACK + request" },
          {
            en: "1 round trip = 240 ms",
            my: "round trip ၁ ခါ = 240 ms",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Now the browser opens a **TCP** connection to 203.0.113.10. TCP makes sure bytes arrive complete and in order, but first both sides must agree to talk: SYN, SYN-ACK, ACK.",
          "That costs one full **round trip**, there and back, before a single byte of the page can move. Yangon to Virginia and back takes about **240 ms**.",
        ],
        my: [
          "အခု browser က 203.0.113.10 ဆီ **TCP** connection တစ်ခု ဖွင့်တယ်။ TCP က byte တွေ အစုံအလင်၊ အစီအစဉ်တကျ ရောက်အောင် တာဝန်ယူပေးတယ်။ ဒါပေမဲ့ အရင်ဆုံး နှစ်ဖက်စလုံး စကားပြောဖို့ သဘောတူရတယ် — SYN, SYN-ACK, ACK။",
          "ဒါက page ရဲ့ byte တစ်ခုမှ မရွေ့ခင် **round trip** (အသွားအပြန်) တစ်ခါ အပြည့် ကုန်တယ်။ ရန်ကုန်ကနေ Virginia ကို သွားပြီး ပြန်လာတာ **240 ms** လောက် ကြာတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Light in fibre covers about 200 km per millisecond. Yangon to Virginia is roughly 14,000 km, so even a perfect cable needs 140 ms for a round trip. No code change makes that faster.",
        my: "Fibre ထဲမှာ အလင်းက millisecond တစ်ခုကို 200 km လောက်ပဲ သွားနိုင်တယ်။ ရန်ကုန်ကနေ Virginia က 14,000 km လောက် ဝေးတော့ ကြိုးအကောင်းဆုံးနဲ့တောင် round trip တစ်ခါကို 140 ms လိုတယ်။ Code ဘယ်လိုပြင်ပြင် ဒါကို မြန်အောင် မလုပ်နိုင်ဘူး။",
      },
      changes: [
        { sign: "+", en: "TCP handshake: 240 ms", my: "TCP handshake: 240 ms" },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Then, make it private",
        my: "ပြီးရင် လုံခြုံအောင် လုပ်ရမယ်",
      },
      short: { en: "TLS", my: "TLS" },
      metrics: farAway,
      sceneState: { visible: [...direct], mode: "tls" },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "certificate for shop.example",
          my: "shop.example ရဲ့ certificate",
        },
        {
          anchor: "client",
          tone: "note",
          en: "checks the certificate",
          my: "certificate ကို စစ်",
        },
      ],
      body: {
        en: [
          "The page is served over HTTPS, so the two sides set up **TLS** encryption on top of the connection. The browser says hello with the ciphers it supports; the server answers with its choice and its **certificate**.",
          "The browser checks that the certificate is really for shop.example and signed by an authority it trusts. With TLS 1.3 this costs **one more round trip**: another 240 ms.",
        ],
        my: [
          "Page က HTTPS နဲ့ လာတာမို့ connection ပေါ်မှာ **TLS** encryption ထပ်တည်ဆောက်ရတယ်။ Browser က သူ support လုပ်တဲ့ cipher တွေနဲ့ hello ပြောတယ်၊ server က သူရွေးတဲ့ cipher နဲ့ သူ့ **certificate** ကို ပြန်ပို့တယ်။",
          "Browser က အဲ့ certificate က shop.example အတွက် တကယ်ဟုတ်လား၊ သူယုံတဲ့ authority က sign လုပ်ထားလား စစ်တယ်။ TLS 1.3 မှာ ဒါက **round trip နောက်တစ်ခါ** ကုန်တယ် — နောက်ထပ် 240 ms။",
        ],
      },
      callout: {
        kind: "good",
        en: "Older TLS 1.2 needs two round trips here. Turning on TLS 1.3 is one of the cheapest speed-ups there is, usually one setting on the server or load balancer.",
        my: "TLS 1.2 အဟောင်းဆိုရင် ဒီနေရာမှာ round trip နှစ်ခါ လိုတယ်။ TLS 1.3 ဖွင့်လိုက်တာက အလွယ်ဆုံး မြန်အောင်လုပ်နည်းတွေထဲက တစ်ခုပဲ — များသောအားဖြင့် server ဒါမှမဟုတ် load balancer မှာ setting တစ်ခု ပြောင်းရုံပဲ။",
      },
      changes: [
        { sign: "+", en: "TLS handshake: 240 ms", my: "TLS handshake: 240 ms" },
      ],
    },
    {
      kind: "insight",
      title: {
        en: "Finally, the request",
        my: "နောက်ဆုံးမှ request အစစ်",
      },
      short: { en: "Request", my: "Request" },
      metrics: farAway,
      sceneState: { visible: [...direct], mode: "http" },
      panel: {
        title: { en: "THE REQUEST", my: "REQUEST" },
        lines: [
          { en: "GET /products/42 HTTP/1.1" },
          { en: "Host: shop.example" },
          { en: "server: app + database = 80 ms" },
          { en: "← 200 OK · text/html · 38 KB", highlight: true },
        ],
      },
      body: {
        en: [
          "Only now does the real request leave: **GET /products/42**. It takes half a round trip to arrive. The server reads the product from the database and builds the HTML in **80 ms**.",
          "The response takes the other half of the round trip back. The first byte of HTML reaches the browser at **900 ms**.",
        ],
        my: [
          "အခုမှ request အစစ် **GET /products/42** ထွက်တယ်။ ရောက်ဖို့ round trip တစ်ဝက် ကြာတယ်။ Server က database ကနေ product ကို ဖတ်ပြီး HTML ကို **80 ms** နဲ့ ဆောက်တယ်။",
          "Response က round trip ရဲ့ ကျန်တစ်ဝက်နဲ့ ပြန်လာတယ်။ HTML ရဲ့ ပထမ byte က browser ဆီ **900 ms** မှာ ရောက်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "The request itself is one round trip plus your server's time. Everything before it was setup.",
        my: "Request ကိုယ်တိုင်က round trip တစ်ခါ ပေါင်း server time ပဲ။ အဲ့မတိုင်ခင် ကုန်ခဲ့တာတွေ အကုန်လုံးက setup ပဲ။",
      },
      changes: [
        {
          sign: "+",
          en: "Request and response: 240 ms",
          my: "Request နဲ့ response: 240 ms",
        },
        { sign: "+", en: "Server work: 80 ms", my: "Server အလုပ်: 80 ms" },
      ],
    },
    {
      kind: "insight",
      title: {
        en: "Where the 900 ms went",
        my: "900 ms က ဘယ်မှာ ကုန်သွားလဲ",
      },
      short: { en: "Time budget", my: "အချိန်စာရင်း" },
      metrics: farAway,
      sceneState: { visible: [...direct], mode: "journey" },
      panel: {
        title: { en: "TIME TO FIRST BYTE", my: "TIME TO FIRST BYTE" },
        lines: [
          { en: "DNS lookup          100 ms" },
          { en: "TCP handshake       240 ms" },
          { en: "TLS handshake       240 ms" },
          { en: "request + response  240 ms" },
          { en: "server work          80 ms", my: "server အလုပ်          80 ms" },
          {
            en: "3 round trips × 240 = 720 ms",
            my: "round trip ၃ ခါ × 240 = 720 ms",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Add it up: **720 ms** of the 900 ms is three round trips to a server 14,000 km away. Your code is less than a tenth of the wait.",
          "That gives a rule of thumb for any page: **time to first byte ≈ round trips × round-trip time + server time**. To make it faster, cut round trips, shorten the distance, or both.",
        ],
        my: [
          "ပေါင်းကြည့်ရင် 900 ms ထဲက **720 ms** က 14,000 km ဝေးတဲ့ server ဆီ round trip သုံးခါ သွားတာပဲ။ ကိုယ့် code က စောင့်ရတဲ့ အချိန်ရဲ့ ဆယ်ပုံတစ်ပုံတောင် မရှိဘူး။",
          "ဒီကနေ page တိုင်းအတွက် သုံးလို့ရတဲ့ rule of thumb တစ်ခု ရတယ် — **time to first byte ≈ round trip အကြိမ် × round-trip time + server time**။ မြန်စေချင်ရင် round trip ကို လျှော့၊ အကွာအဝေးကို တိုအောင်လုပ်၊ ဒါမှမဟုတ် နှစ်ခုလုံး လုပ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Before optimising code, count the round trips. Here, removing one round trip saves more than making the server infinitely fast.",
        my: "Code ကို optimise မလုပ်ခင် round trip ကို အရင် ရေတွက်ပါ။ ဒီမှာ round trip တစ်ခါ လျှော့လိုက်တာက server ကို အချိန် လုံးဝမယူအောင် လုပ်တာထက်တောင် ပိုသက်သာတယ်။",
      },
    },
    {
      kind: "problem",
      title: {
        en: "And that was only the HTML",
        my: "ဒါက HTML ပဲ ရှိသေးတယ်",
      },
      short: { en: "35 files", my: "File ၃၅ ခု" },
      metrics: farAway,
      sceneState: { visible: [...direct], mode: "assets" },
      tags: [
        {
          anchor: "client",
          tone: "bad",
          en: "6 connections, each with TCP + TLS",
          my: "connection ၆ ခု၊ တစ်ခုစီ TCP + TLS",
        },
        {
          anchor: "app",
          tone: "note",
          en: "35 files: CSS, JS, images",
          my: "file ၃၅ ခု: CSS, JS, ပုံ",
        },
      ],
      body: {
        en: [
          "The HTML points to **35 more files**: stylesheets, scripts, product photos. The browser can't show the page properly until most of them arrive.",
          "Over HTTP/1.1, a connection carries one request at a time, so the browser opens about **six connections**, and each pays for its own TCP and TLS round trips. The page is ready only after **2.4 s**.",
        ],
        my: [
          "HTML ထဲမှာ နောက်ထပ် **file ၃၅ ခု** ကို ညွှန်ထားတယ် — stylesheet, script, product ပုံတွေ။ အဲ့ဒါတွေ အများစု မရောက်မချင်း browser က page ကို ကောင်းကောင်း မပြနိုင်ဘူး။",
          "HTTP/1.1 မှာ connection တစ်ခုက တစ်ကြိမ်မှာ request တစ်ခုပဲ သယ်နိုင်လို့ browser က **connection ၆ ခု** လောက် ဖွင့်တယ် — တစ်ခုချင်းစီက ကိုယ့် TCP နဲ့ TLS round trip တွေကို ကိုယ်ပေးရတယ်။ Page အဆင်သင့်ဖြစ်ဖို့ **2.4 s** ကြာတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Every new connection pays the setup cost again. Over a long-distance link, the handshakes can take longer than the downloads themselves.",
        my: "Connection အသစ်တိုင်းက setup ကုန်ကျစရိတ်ကို ထပ်ပေးရတယ်။ အဝေးကြီး link မှာဆိုရင် handshake တွေက download ထက်တောင် ပိုကြာနိုင်တယ်။",
      },
      changes: [
        { sign: "+", en: "35 more files", my: "နောက်ထပ် file ၃၅ ခု" },
        {
          sign: "+",
          en: "6 connections, each with its own handshakes",
          my: "Connection ၆ ခု၊ တစ်ခုစီ handshake ကိုယ်စီနဲ့",
        },
      ],
    },
    {
      kind: "solution",
      title: {
        en: "Keep one connection open",
        my: "Connection တစ်ခုကို ဖွင့်ထားလိုက်",
      },
      short: { en: "Reuse", my: "ပြန်သုံး" },
      metrics: oneConnection,
      sceneState: { visible: [...direct], mode: "reuse" },
      tags: [
        {
          anchor: "client",
          tone: "good",
          en: "1 connection · next click 320 ms",
          my: "connection ၁ ခု · နောက် click 320 ms",
        },
      ],
      body: {
        en: [
          "Two fixes work together. **Keep-alive**: once a connection is open, keep it open for the next requests instead of closing it. **HTTP/2**: send many requests at once over that one connection, so the 35 files share it instead of queueing.",
          "The page is now ready in **1.4 s** instead of 2.4 s. And the visitor's next click costs only **one round trip**: the address is cached and the connection is already open, so its first byte arrives in **320 ms**.",
        ],
        my: [
          "ဖြေရှင်းနည်း နှစ်ခုကို တွဲသုံးမယ်။ **Keep-alive** — connection ဖွင့်ပြီးရင် ပိတ်မပစ်ဘဲ နောက် request တွေအတွက် ဆက်ဖွင့်ထား။ **HTTP/2** — connection တစ်ခုတည်းပေါ်မှာ request အများကြီးကို တပြိုင်နက် ပို့၊ ဒါဆို file ၃၅ ခုက တန်းမစီရတော့ဘဲ connection တစ်ခုကို မျှသုံးနိုင်တယ်။",
          "အခု page က 2.4 s အစား **1.4 s** နဲ့ အဆင်သင့်ဖြစ်ပြီ။ Visitor ရဲ့ နောက် click ကဆိုရင် **round trip တစ်ခါ** ပဲ ကုန်တော့တယ် — address က cache ထဲမှာ ရှိပြီ၊ connection ကလည်း ဖွင့်ထားပြီးသား — ဒါကြောင့် ပထမ byte က **320 ms** မှာ ရောက်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "HTTP/2 and HTTP/3 are on by default in most CDNs, load balancers and modern servers. To check yours, open the browser's Network tab and look at the Protocol column.",
        my: "CDN၊ load balancer နဲ့ ခေတ်မီ server အများစုမှာ HTTP/2 နဲ့ HTTP/3 ကို default ဖွင့်ထားပြီးသား။ ကိုယ့်ဟာကို စစ်ချင်ရင် browser ရဲ့ Network tab ဖွင့်ပြီး Protocol column ကို ကြည့်ပါ။",
      },
      changes: [
        {
          sign: "-",
          en: "5 extra connections and their handshakes",
          my: "အပို connection ၅ ခုနဲ့ သူတို့ရဲ့ handshake တွေ",
        },
        {
          sign: "~",
          en: "Page ready 2.4 s → 1.4 s",
          my: "Page အဆင်သင့် 2.4 s → 1.4 s",
        },
        {
          sign: "~",
          en: "Next click: 1 round trip, 320 ms",
          my: "နောက် click: round trip ၁ ခါ၊ 320 ms",
        },
      ],
    },
    {
      kind: "solution",
      title: {
        en: "Shake hands nearby",
        my: "Handshake ကို အနီးမှာပဲ လုပ်",
      },
      short: { en: "Edge", my: "Edge" },
      metrics: withEdge,
      sceneState: {
        visible: ["client", "dns", "cdn", "app", "db"],
        mode: "edge",
      },
      tags: [
        {
          anchor: "cdn",
          tone: "good",
          en: "edge · Singapore · 40 ms",
          my: "edge · စင်ကာပူ · 40 ms",
        },
        {
          anchor: "app",
          tone: "note",
          en: "origin · Virginia",
          my: "origin · Virginia",
        },
      ],
      body: {
        en: [
          "Reuse only helps from the second request on. A **first** visit still pays for DNS, TCP and TLS across the world. So stop crossing the world for the setup.",
          "Put an **edge server** in Singapore, 40 ms away. The browser shakes hands with the edge, and the edge keeps a connection to the origin in Virginia open all the time. Files that rarely change, like CSS, scripts and photos, come straight from the edge.",
          "First byte drops from 900 ms to **470 ms**: three short round trips, then one long trip over a connection that is already open.",
        ],
        my: [
          "Reuse က ဒုတိယ request ကစပြီးမှ အကျိုးရှိတယ်။ **ပထမဆုံး** လာတဲ့ visitor ကတော့ DNS, TCP, TLS အတွက် ကမ္ဘာ့ဟိုဘက်ထိ သွားပေးရတုန်းပဲ။ ဒါကြောင့် setup အတွက် ကမ္ဘာပတ်မသွားနဲ့တော့။",
          "40 ms ပဲ ဝေးတဲ့ စင်ကာပူမှာ **edge server** တစ်လုံး ထားလိုက်။ Browser က handshake တွေကို edge နဲ့ပဲ လုပ်တယ်၊ edge ကတော့ Virginia က origin ဆီ connection တစ်ခုကို အမြဲ ဖွင့်ထားတယ်။ ခဏခဏ မပြောင်းတဲ့ file တွေ — CSS, script, ပုံ — ကို edge ကနေ တိုက်ရိုက်ပေးတယ်။",
          "ပထမ byte က 900 ms ကနေ **470 ms** ကို ကျသွားတယ် — round trip တိုတို သုံးခါ၊ ပြီးတော့ ဖွင့်ပြီးသား connection ပေါ်ကနေ အဝေးခရီး တစ်ခါ။",
        ],
      },
      callout: {
        kind: "next",
        en: "This is what a CDN does. The Content Delivery lesson covers what an edge should keep, and for how long.",
        my: "ဒါက CDN လုပ်ပေးတဲ့ အလုပ်ပဲ။ Edge က ဘာတွေကို ဘယ်လောက်ကြာ သိမ်းထားသင့်လဲဆိုတာ Content Delivery lesson မှာ ဆက်ကြည့်မယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "CDN edge in Singapore",
          my: "စင်ကာပူမှာ CDN edge",
        },
        {
          sign: "~",
          en: "Long round trips 3 → 1",
          my: "အဝေးခရီး round trip ၃ ခါ → ၁ ခါ",
        },
        {
          sign: "~",
          en: "First byte 900 ms → 470 ms",
          my: "ပထမ byte 900 ms → 470 ms",
        },
        {
          sign: "~",
          en: "Page ready 1.4 s → 0.9 s",
          my: "Page အဆင်သင့် 1.4 s → 0.9 s",
        },
      ],
    },
    {
      kind: "insight",
      title: {
        en: "The real path",
        my: "တကယ့် လမ်းကြောင်း",
      },
      short: { en: "Production", my: "Production" },
      metrics: withEdge,
      sceneState: { visible: [...everything], mode: "production" },
      tags: [
        {
          anchor: "lb",
          tone: "note",
          en: "picks a server · <1 ms",
          my: "server ရွေးပေး · <1 ms",
        },
        {
          anchor: "cdn",
          tone: "good",
          en: "files from the edge",
          my: "file တွေ edge ကနေ",
        },
      ],
      body: {
        en: [
          "Real systems put a few more stops on the path. After the edge, the request reaches a **load balancer**, which picks one of several app servers. The app server may check a cache or read a database before it answers.",
          "Hops inside one data centre cost well under a millisecond each. What the visitor feels most is still the distance between them and the data centre.",
        ],
        my: [
          "တကယ့် system တွေမှာ လမ်းပေါ်မှာ မှတ်တိုင် နည်းနည်း ပိုများတယ်။ Edge ပြီးရင် request က **load balancer** ဆီ ရောက်တယ်၊ သူက app server အများကြီးထဲက တစ်လုံးကို ရွေးပေးတယ်။ App server က မဖြေခင် cache ကို စစ်တာ၊ database ကို ဖတ်တာ လုပ်နိုင်တယ်။",
          "Data center တစ်ခုထဲမှာ hop တစ်ခုချင်းစီက millisecond တစ်ခုတောင် မပြည့်ဘူး။ Visitor အသိသာဆုံးကတော့ visitor နဲ့ data center ကြားက အကွာအဝေးပဲ။",
        ],
      },
      callout: {
        kind: "next",
        en: "Each box here has its own lesson: Load Balancing, Caching, Content Delivery, Replication. They all sit on the road you just followed.",
        my: "ဒီက box တစ်ခုချင်းစီအတွက် lesson သီးသန့် ရှိတယ် — Load Balancing, Caching, Content Delivery, Replication။ အားလုံးက ခုနက လိုက်ကြည့်ခဲ့တဲ့ လမ်းပေါ်မှာပဲ ရှိတယ်။",
      },
      changes: [
        { sign: "+", en: "Load balancer", my: "Load balancer" },
        {
          sign: "~",
          en: "Under 1 ms inside the data centre",
          my: "Data center ထဲမှာ 1 ms အောက်",
        },
      ],
    },
    {
      kind: "recap",
      title: {
        en: "How a request travels",
        my: "Request တစ်ခု ဘယ်လို သွားလဲ",
      },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: withEdge,
      sceneState: { visible: [...everything], mode: "production" },
      panel: {
        title: { en: "THE JOURNEY", my: "ခရီးစဉ်" },
        lines: [
          { en: "1 DNS   name → address", my: "1 DNS   နာမည် → address" },
          { en: "2 TCP   open a connection", my: "2 TCP   connection ဖွင့်" },
          { en: "3 TLS   encrypt it", my: "3 TLS   encrypt လုပ်" },
          { en: "4 HTTP  request → response" },
          { en: "TTFB ≈ trips × RTT + server", highlight: true },
        ],
      },
      body: {
        en: [
          "One click, four stages, and one rule of thumb:",
          {
            list: [
              "**DNS** turns a name into an address. Answers are cached for their TTL.",
              "**TCP** and **TLS 1.3** each cost one round trip before any data moves.",
              "**HTTP**: the request and response take one more round trip, plus server time.",
              "**First byte ≈ round trips × round-trip time + server time.** Distance usually beats code.",
              "**Keep-alive and HTTP/2** share one connection; an **edge** nearby makes the setup round trips short.",
            ],
          },
        ],
        my: [
          "Click တစ်ချက်၊ အဆင့် လေးဆင့်၊ rule of thumb တစ်ခု —",
          {
            list: [
              "**DNS** က နာမည်ကို address ပြောင်းပေးတယ်။ အဖြေကို TTL ကုန်တဲ့အထိ cache လုပ်ထားတယ်။",
              "**TCP** နဲ့ **TLS 1.3** က data မရွေ့ခင် round trip တစ်ခါစီ ကုန်တယ်။",
              "**HTTP** — request နဲ့ response က round trip နောက်တစ်ခါ ပေါင်း server time။",
              "**ပထမ byte ≈ round trip အကြိမ် × round-trip time + server time**။ များသောအားဖြင့် code ထက် အကွာအဝေးက ပိုအရေးကြီးတယ်။",
              "**Keep-alive နဲ့ HTTP/2** က connection တစ်ခုကို မျှသုံးတယ်၊ အနီးက **edge** က setup round trip တွေကို တိုစေတယ်။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next lesson: Latency & Throughput, or why a fast road and a wide road are not the same thing.",
        my: "နောက် lesson — Latency နဲ့ Throughput — လမ်းမြန်တာနဲ့ လမ်းကျယ်တာ ဘာလို့ မတူလဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A user is 150 ms round-trip away. Before the first byte of a fresh HTTPS page, how many round trips happen (DNS cached, TLS 1.3)?",
        my: "User က round-trip 150 ms ဝေးတယ်။ HTTPS page အသစ်ရဲ့ ပထမ byte မတိုင်ခင် round trip ဘယ်နှခါ ဖြစ်လဲ (DNS cache ထဲရှိ၊ TLS 1.3)?",
      },
      choices: [
        { en: "One", my: "တစ်ခါ" },
        { en: "None, HTTPS is instant", my: "မရှိ၊ HTTPS က ချက်ချင်း" },
        { en: "Ten", my: "ဆယ်ခါ" },
        {
          en: "Three: TCP, TLS, then the request",
          my: "သုံးခါ — TCP၊ TLS၊ ပြီးမှ request",
        },
      ],
      answer: 3,
      why: {
        en: "TCP and TLS 1.3 each cost a round trip, then the request and response take one more: about 450 ms plus server time.",
        my: "TCP နဲ့ TLS 1.3 က တစ်ခုစီ round trip တစ်ခါ ကုန်တယ်၊ ပြီးရင် request နဲ့ response က နောက်တစ်ခါ — server time အပြင် 450 ms လောက်။",
      },
    },
    {
      prompt: {
        en: "Which change usually cuts time to first byte the most for far-away users?",
        my: "ဝေးတဲ့ user တွေအတွက် time to first byte ကို ပုံမှန်အားဖြင့် အများဆုံး ဘာက လျှော့ပေးလဲ?",
      },
      choices: [
        {
          en: "Rewriting the server in a faster language",
          my: "Server ကို ပိုမြန်တဲ့ language နဲ့ ပြန်ရေး",
        },
        { en: "An edge server near them", my: "သူတို့နားမှာ edge server" },
        { en: "A bigger database", my: "Database ပိုကြီး" },
        { en: "Longer DNS names", my: "DNS name ပိုရှည်" },
      ],
      answer: 1,
      why: {
        en: "First byte ≈ round trips × round-trip time + server time. Distance usually dominates, and a nearby edge makes the setup round trips short.",
        my: "ပထမ byte ≈ round trip × round-trip time + server time။ အကွာအဝေးက များသောအားဖြင့် လွှမ်းမိုးတယ်၊ နီးတဲ့ edge က setup round trip တွေကို တိုစေတယ်။",
      },
    },
    {
      prompt: {
        en: "Why do keep-alive and HTTP/2 make a page with 35 files faster?",
        my: "Keep-alive နဲ့ HTTP/2 က file 35 ခုပါ page ကို ဘာလို့ ပိုမြန်စေလဲ?",
      },
      choices: [
        { en: "They compress images", my: "ဓာတ်ပုံတွေကို compress လုပ်လို့" },
        {
          en: "They reuse one connection instead of new handshakes per file",
          my: "File တစ်ခုချင်း handshake အသစ် မလုပ်ဘဲ connection တစ်ခုကို ပြန်သုံးလို့",
        },
        { en: "They skip DNS forever", my: "DNS ကို အမြဲ ကျော်လို့" },
        { en: "They make the server CPU faster", my: "Server CPU ကို ပိုမြန်စေလို့" },
      ],
      answer: 1,
      why: {
        en: "Every new connection pays TCP and TLS round trips. Sharing one connection pays them once.",
        my: "Connection အသစ်တိုင်း TCP နဲ့ TLS round trip ပေးရတယ်။ Connection တစ်ခုကို မျှသုံးရင် တစ်ခါပဲ ပေးရတယ်။",
      },
    },
  ],
} satisfies LessonInput;
