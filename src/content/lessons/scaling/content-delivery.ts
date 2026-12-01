import type { LessonInput } from "@/lib/content/schema";

/**
 * Content Delivery: a shop whose origin is in Frankfurt and whose customers
 * are in Southeast Asia. A CDN keeps copies near them; cache headers,
 * versioned names and purges keep the copies right; dynamic pages still gain
 * from the edge; personal pages must never be shared.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(
  page: number,
  hit: number,
  origin: number,
  data?: "fresh" | "stale",
): Metrics {
  return [
    {
      id: "pageLoad",
      value: page,
      unit: "ms",
      health: page <= 1000 ? "ok" : page < 2000 ? "warn" : "bad",
    },
    {
      id: "hitRate",
      value: hit,
      unit: "%",
      health: hit >= 85 ? "ok" : hit >= 60 ? "warn" : "bad",
    },
    {
      id: "origin",
      value: origin,
      unit: "req/s",
      health: origin <= 2000 ? "ok" : origin <= 6000 ? "warn" : "bad",
    },
    ...(data
      ? [
          {
            id: "data" as const,
            value: data,
            health: data === "fresh" ? ("ok" as const) : ("bad" as const),
          },
        ]
      : []),
  ];
}

const edge = ["users", "cdn", "app"] as const;
const crowd = { users: 80000 };

export default {
  slug: "content-delivery",
  section: "scaling",
  order: 5,
  minutes: 11,
  level: "beginner",
  title: { en: "Content Delivery", my: "Content Delivery (CDN)" },
  summary: {
    en: "Serve files from copies near your users. How a CDN decides what to keep, how to update it, and what it must never share.",
    my: "File တွေကို user တွေ အနီးက copy တွေကနေ ပေးမယ်။ CDN က ဘာကို သိမ်းထားမလဲ ဘယ်လို ဆုံးဖြတ်လဲ၊ ဘယ်လို update လုပ်လဲ၊ ဘာကို ဘယ်တော့မှ မမျှဝေရဘူးလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What a CDN edge does",
      my: "CDN edge က ဘာလုပ်လဲ",
    },
    {
      unlockAtStep: 3,
      en: "Controlling the edge with Cache-Control",
      my: "Cache-Control နဲ့ edge ကို ထိန်းနည်း",
    },
    {
      unlockAtStep: 5,
      en: "Versioned file names and purges",
      my: "Version ပါတဲ့ file နာမည်နဲ့ purge",
    },
    {
      unlockAtStep: 7,
      en: "Stale-while-revalidate for busy pages",
      my: "လူများတဲ့ page အတွက် stale-while-revalidate",
    },
    {
      unlockAtStep: 8,
      en: "What must never be cached",
      my: "ဘာကို ဘယ်တော့မှ cache မလုပ်ရဘူးလဲ",
    },
  ],
  scene: {
    nodes: ["users", "cdn", "app", "db"],
    layout: {
      users: { x: 120, y: 318 },
      cdn: { x: 275, y: 250 },
      app: { x: 455, y: 105 },
      db: { x: 525, y: 225 },
    },
    // The origin sits top-right.
    panel: "top-left",
    names: {
      app: { en: "Origin", my: "Origin" },
      cdn: { en: "CDN edge", my: "CDN edge" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Far from the origin", my: "Origin နဲ့ ဝေးနေ" },
      short: { en: "Far away", my: "ဝေးနေ" },
      metrics: tiles(3100, 0, 12000),
      sceneState: {
        visible: ["users", "app"],
        mode: "farorigin",
        hitRate: 0,
        extras: crowd,
      },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "Frankfurt · 200 ms round trip",
          my: "Frankfurt · round trip 200 ms",
        },
      ],
      body: {
        en: [
          "Your shop's servers, the **origin**, are in Frankfurt. Most customers are in Yangon, Bangkok and Jakarta, about **200 ms** away per round trip. A product page needs 60 files: scripts, styles, fonts and photos.",
          "Even over one HTTP/2 connection, all those long trips add up to over **3 seconds** before the page is usable. And the origin serves 12,000 file requests a second, nearly all of them for files that never change.",
        ],
        my: [
          "ဆိုင်ရဲ့ server တွေ — **origin** — က Frankfurt မှာ ရှိတယ်။ Customer အများစုက ရန်ကုန်၊ ဘန်ကောက်၊ ဂျကာတာမှာ၊ round trip တစ်ခုကို **200 ms** လောက် ဝေးတယ်။ Product page တစ်ခုမှာ file ၆၀ လိုတယ် — script၊ style၊ font နဲ့ ဓာတ်ပုံ။",
          "HTTP/2 connection တစ်ခုတည်းနဲ့ သွားတောင် အဲ့ ခရီးရှည်တွေ ပေါင်းလိုက်ရင် page သုံးလို့ရဖို့ **၃ စက္ကန့်** ကျော်တယ်။ Origin ကလည်း တစ်စက္ကန့် file request ၁၂,၀၀၀ ကို ပေးနေရတယ်၊ အားလုံးနီးပါး ဘယ်တော့မှ မပြောင်းတဲ့ file တွေ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Distance is latency you can't optimise away in code. Light in fibre needs about 100 ms just to cross from Europe to Southeast Asia and back.",
        my: "အကွာအဝေးက code နဲ့ optimize လုပ်လို့ မရတဲ့ latency ပဲ။ Fibre ထဲက အလင်းက ဥရောပကနေ အရှေ့တောင်အာရှကို သွားပြန်ဖို့တင် 100 ms လောက် ကြာတယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "Copies near the users", my: "User နားမှာ copy တွေ" },
      short: { en: "CDN", my: "CDN" },
      metrics: tiles(900, 90, 1200),
      sceneState: {
        visible: [...edge],
        mode: "edgehit",
        hitRate: 0.9,
        extras: crowd,
      },
      tags: [
        {
          anchor: "cdn",
          tone: "good",
          en: "Bangkok edge · 20 ms",
          my: "ဘန်ကောက် edge · 20 ms",
        },
      ],
      body: {
        en: [
          "A **content delivery network** (CDN) runs servers, called **edges**, in hundreds of cities. Point your static files at the CDN, and each customer is routed to the nearest edge, 20 ms away instead of 200.",
          "The first request for a file goes on to the origin; the edge **keeps a copy**, and every later request nearby is answered from it. Nine requests in ten never leave Southeast Asia. Pages are ready in under a second, and origin traffic falls tenfold.",
        ],
        my: [
          "**Content delivery network** (CDN) က မြို့ရာနဲ့ချီမှာ **edge** လို့ခေါ်တဲ့ server တွေ run ထားတယ်။ Static file တွေကို CDN ဆီ ညွှန်ထားလိုက်ရင် customer တစ်ယောက်ချင်းကို အနီးဆုံး edge ဆီ ပို့ပေးတယ် — 200 ms အစား 20 ms ပဲ ဝေးတယ်။",
          "File တစ်ခုအတွက် ပထမ request က origin ဆီ ဆက်သွားတယ်၊ edge က **copy တစ်ခု သိမ်းထားတယ်**၊ နောက်ပိုင်း အနီးက request တိုင်းကို အဲ့ copy နဲ့ ဖြေတယ်။ Request ဆယ်ခုမှာ ကိုးခုက အရှေ့တောင်အာရှက မထွက်တော့ဘူး။ Page တွေ တစ်စက္ကန့်အောက်မှာ အဆင်သင့်ဖြစ်ပြီး origin traffic ဆယ်ဆ ကျသွားတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "A CDN is a cache, run by someone else, placed close to your users. Everything from the Caching lesson applies: hits, misses, freshness.",
        my: "CDN ဆိုတာ တခြားသူ run ပေးတဲ့၊ user တွေ အနီးမှာ ထားတဲ့ cache ပဲ။ Caching lesson က အရာအားလုံး ဒီမှာ သက်ဆိုင်တယ် — hit၊ miss၊ freshness။",
      },
      changes: [
        { sign: "+", en: "CDN edges", my: "CDN edge" },
        {
          sign: "~",
          en: "Static files served nearby",
          my: "Static file တွေကို အနီးကနေ ပေး",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Tell the edge what to keep",
        my: "ဘာသိမ်းရမလဲ edge ကို ပြော",
      },
      short: { en: "Cache headers", my: "Cache header" },
      metrics: tiles(800, 95, 600),
      sceneState: {
        visible: [...edge],
        mode: "edgehit",
        hitRate: 0.95,
        extras: crowd,
      },
      panel: {
        title: { en: "CACHE-CONTROL", my: "CACHE-CONTROL" },
        lines: [
          { en: "app.3f9a1c.js" },
          {
            en: "  public, max-age=31536000, immutable",
            highlight: true,
          },
          { en: "index.html" },
          { en: "  public, max-age=60" },
          { en: "/account" },
          { en: "  private, no-store" },
        ],
      },
      body: {
        en: [
          "The edge decides what to keep from the **Cache-Control** header the origin sends with each response. **max-age** says how many seconds a copy stays fresh. **public** allows shared caches like the CDN to store it; **private** allows only the user's own browser; **no-store** allows nobody.",
          "A good pattern: put a fingerprint of a file's contents in its name, like app.3f9a1c.js, and cache it for **a year**. Pages that list those files, like the HTML, get a short max-age instead.",
        ],
        my: [
          "Edge က ဘာသိမ်းမလဲ ဆိုတာကို origin က response တိုင်းနဲ့ ပို့တဲ့ **Cache-Control** header ကနေ ဆုံးဖြတ်တယ်။ **max-age** က copy တစ်ခု ဘယ်နှစက္ကန့် fresh ဖြစ်နေမလဲ ပြောတယ်။ **public** ဆိုရင် CDN လို shared cache တွေ သိမ်းလို့ရတယ်၊ **private** ဆိုရင် user ကိုယ်ပိုင် browser ပဲ သိမ်းလို့ရတယ်၊ **no-store** ဆိုရင် ဘယ်သူမှ မသိမ်းရဘူး။",
          "ကောင်းတဲ့ ပုံစံ — file ရဲ့ content fingerprint ကို နာမည်ထဲ ထည့် (app.3f9a1c.js လို)၊ ပြီးရင် **တစ်နှစ်** cache လုပ်။ အဲ့ file တွေကို စာရင်းပြတဲ့ page (HTML လို) ကိုတော့ max-age တိုတိုပဲ ပေး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Without Cache-Control, every CDN guesses differently. Always send the header explicitly, especially on responses that must not be cached.",
        my: "Cache-Control မပါရင် CDN တစ်ခုချင်းက မတူတဲ့ ခန့်မှန်းချက်တွေ လုပ်တယ်။ Header ကို အမြဲ တိတိကျကျ ပို့ပါ၊ အထူးသဖြင့် cache မလုပ်ရတဲ့ response တွေမှာ။",
      },
      changes: [
        {
          sign: "+",
          en: "Year-long cache for fingerprinted files",
          my: "Fingerprint ပါတဲ့ file ကို တစ်နှစ် cache",
        },
      ],
    },
    {
      kind: "problem",
      title: { en: "Stale after a deploy", my: "Deploy ပြီးတော့ ဟောင်းနေ" },
      short: { en: "Stale", my: "ဟောင်းနေ" },
      metrics: tiles(800, 95, 600, "stale"),
      sceneState: {
        visible: [...edge],
        mode: "edgehit",
        hitRate: 0.95,
        extras: crowd,
      },
      tags: [
        {
          anchor: "cdn",
          tone: "bad",
          en: "banner.jpg: last week's sale",
          my: "banner.jpg: ပြီးခဲ့တဲ့ အပတ်က sale",
        },
      ],
      body: {
        en: [
          "Marketing replaces banner.jpg with the new sale and you deploy. The origin has the new image, but edges were told to keep banner.jpg for a day. Customers keep seeing **last week's prices** until each edge's copy expires.",
          "A long max-age is a promise that the file won't change. Break the promise and the CDN keeps the old version, exactly as you asked.",
        ],
        my: [
          "Marketing က banner.jpg ကို sale အသစ်နဲ့ အစားထိုးပြီး deploy လုပ်လိုက်တယ်။ Origin မှာ ပုံအသစ် ရှိနေပြီ၊ ဒါပေမဲ့ edge တွေကို banner.jpg ကို တစ်ရက် သိမ်းထားဖို့ ပြောထားတယ်။ Edge တစ်ခုချင်းရဲ့ copy သက်တမ်းကုန်တဲ့အထိ customer တွေ **ပြီးခဲ့တဲ့ အပတ်က ဈေးနှုန်း** ကိုပဲ မြင်နေရတယ်။",
          "max-age ရှည်ရှည်ဆိုတာ file မပြောင်းဘူးလို့ ကတိပေးတာပဲ။ ကတိဖျက်ရင် CDN က ကိုယ်ပြောထားတဲ့အတိုင်း version ဟောင်းကို ဆက်ထားမယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Browsers cache too. Even after the CDN is fixed, a browser that saved the old file keeps it until its own max-age runs out.",
        my: "Browser တွေလည်း cache လုပ်တယ်။ CDN ကို ပြင်ပြီးတောင် file ဟောင်းကို သိမ်းထားတဲ့ browser က သူ့ max-age ကုန်တဲ့အထိ ဆက်ထားမယ်။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "New names, or a purge",
        my: "နာမည်အသစ်၊ ဒါမှမဟုတ် purge",
      },
      short: { en: "Purge", my: "Purge" },
      metrics: tiles(1100, 70, 3800, "fresh"),
      sceneState: {
        visible: [...edge],
        mode: "purge",
        hitRate: 0.7,
        extras: crowd,
      },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "purge /banner.jpg",
          my: "purge /banner.jpg",
        },
      ],
      body: {
        en: [
          "The best fix is to **never change a file under the same name**. Publish banner.8c21d.jpg and point the page at it; the old copy simply stops being asked for. Build tools do this automatically for scripts and styles.",
          "For URLs that must stay the same, **purge**: tell the CDN to drop its copies. The purge reaches every edge within seconds, and the next requests refill from the origin. Notice the origin spike while edges refill.",
        ],
        my: [
          "အကောင်းဆုံး ဖြေရှင်းနည်းက **file ကို နာမည်တူနဲ့ ဘယ်တော့မှ မပြောင်းနဲ့**။ banner.8c21d.jpg ကို publish လုပ်ပြီး page ကို အဲ့ဒါဆီ ညွှန်လိုက်၊ copy ဟောင်းကို ဘယ်သူမှ မတောင်းတော့ဘူး။ Script နဲ့ style တွေအတွက် build tool တွေက ဒါကို အလိုလို လုပ်ပေးတယ်။",
          "URL မပြောင်းရမယ့် ကိစ္စတွေအတွက် **purge** လုပ် — CDN ကို copy တွေ ဖျက်ခိုင်း။ Purge က စက္ကန့်ပိုင်းအတွင်း edge တိုင်းကို ရောက်ပြီး နောက် request တွေက origin ကနေ ပြန်ဖြည့်တယ်။ Edge တွေ ပြန်ဖြည့်နေတုန်း origin traffic တက်လာတာ သတိထားကြည့်။",
        ],
      },
      callout: {
        kind: "watch",
        en: '"Purge everything" at peak sends the whole world to the origin at once. Purge only the paths that changed.',
        my: 'Peak အချိန်မှာ "အကုန် purge" လုပ်ရင် ကမ္ဘာတစ်ခုလုံးကို origin ဆီ တစ်ပြိုင်နက် ပို့လိုက်သလိုပဲ။ ပြောင်းတဲ့ path တွေကိုပဲ purge လုပ်ပါ။',
      },
      changes: [
        {
          sign: "~",
          en: "Changed files get new names",
          my: "ပြောင်းတဲ့ file ကို နာမည်အသစ်ပေး",
        },
        {
          sign: "+",
          en: "Purge for fixed URLs",
          my: "URL မပြောင်းတဲ့ဟာတွေအတွက် purge",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Dynamic pages gain too",
        my: "Dynamic page တွေလည်း အကျိုးရှိ",
      },
      short: { en: "Dynamic", my: "Dynamic" },
      metrics: tiles(950, 92, 1500),
      sceneState: {
        visible: [...edge, "db"],
        mode: "passthrough",
        hitRate: 0.92,
        extras: crowd,
      },
      tags: [
        {
          anchor: "cdn",
          tone: "good",
          en: "TLS here, warm link to origin",
          my: "TLS ဒီမှာ၊ origin ဆီ ပူနေတဲ့ link",
        },
      ],
      body: {
        en: [
          "A customer's order page is different for everyone, so the edge can't keep a copy. It still helps. The slow **TCP and TLS handshakes** happen with the nearby edge, and the edge forwards the request over a connection to the origin that's **already open**, often on the CDN's faster private network.",
          "The request still makes one long trip, but only one. Cutting the handshake trips often saves hundreds of milliseconds on a first visit.",
        ],
        my: [
          "Customer တစ်ယောက်ရဲ့ order page က လူတိုင်း မတူဘူး၊ ဒါကြောင့် edge က copy မထားနိုင်ဘူး။ ဒါပေမဲ့ အကူအညီ ရသေးတယ်။ နှေးတဲ့ **TCP နဲ့ TLS handshake** တွေကို အနီးက edge နဲ့ လုပ်ပြီး edge က request ကို origin ဆီ **ဖွင့်ပြီးသား** connection နဲ့ — များသောအားဖြင့် CDN ရဲ့ ပိုမြန်တဲ့ private network ပေါ်က — ဆက်ပို့တယ်။",
          "Request က ခရီးရှည် တစ်ခေါက်တော့ သွားရသေးတယ်၊ ဒါပေမဲ့ တစ်ခေါက်ပဲ။ Handshake ခရီးတွေ လျှော့လိုက်တာက ပထမ visit မှာ millisecond ရာနဲ့ချီ သက်သာစေတတ်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "The edge is also a shield: it absorbs junk traffic and attacks before they reach the origin.",
        my: "Edge က ဒိုင်းတစ်ခုလည်း ဖြစ်တယ် — အမှိုက် traffic နဲ့ attack တွေကို origin မရောက်ခင် စုပ်ယူထားပေးတယ်။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Cache for seconds, not hours",
        my: "နာရီ မဟုတ်ဘဲ စက္ကန့်ပိုင်း cache",
      },
      short: { en: "SWR", my: "SWR" },
      metrics: tiles(850, 99, 200, "fresh"),
      sceneState: {
        visible: [...edge],
        mode: "swr",
        hitRate: 1,
        extras: crowd,
      },
      panel: {
        title: { en: "HOME PAGE", my: "HOME PAGE" },
        lines: [
          { en: "Cache-Control:" },
          { en: "  public, s-maxage=10," },
          {
            en: "  stale-while-revalidate=60",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The home page is the same for everyone and changes every few minutes. Cache it at the edge for just **10 seconds** (s-maxage applies to shared caches only). Even 10 seconds turns thousands of requests into one origin hit per edge.",
          "Add **stale-while-revalidate**: when the copy is older than 10 seconds, the edge still answers at once with it and fetches a fresh one in the background. No customer ever waits for the refresh.",
        ],
        my: [
          "Home page က လူတိုင်းအတွက် တူတူပဲ၊ မိနစ်အနည်းငယ်တိုင်း ပြောင်းတယ်။ Edge မှာ **၁၀ စက္ကန့်** ပဲ cache လုပ်ထား (s-maxage က shared cache တွေကိုပဲ သက်ရောက်တယ်)။ ၁၀ စက္ကန့်တောင် request ထောင်ချီကို edge တစ်ခုစီက origin ဆီ တစ်ခါပဲ သွားအောင် လုပ်ပေးတယ်။",
          "**stale-while-revalidate** ထည့်လိုက် — copy က ၁၀ စက္ကန့်ထက် ဟောင်းသွားရင်တောင် edge က အဲ့ copy နဲ့ ချက်ချင်း ဖြေပြီး နောက်ကွယ်မှာ အသစ်ကို ယူတယ်။ Refresh ကို ဘယ် customer မှ စောင့်စရာ မလိုဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Micro-caching: even a 1 to 10 second cache flattens traffic spikes, because a spike is many people asking for the same thing at once.",
        my: "Micro-caching — ၁ စက္ကန့်ကနေ ၁၀ စက္ကန့်အထိ cache တောင် traffic spike တွေကို ချောစေတယ်၊ spike ဆိုတာ လူအများကြီး တစ်ပြိုင်နက် တူတာကို တောင်းတာ ဖြစ်လို့ပဲ။",
      },
      changes: [
        {
          sign: "+",
          en: "10 s edge cache + stale-while-revalidate",
          my: "Edge cache ၁၀ s + stale-while-revalidate",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "What must never be shared",
        my: "ဘယ်တော့မှ မမျှဝေရမယ့် အရာ",
      },
      short: { en: "Private pages", my: "Private page" },
      metrics: tiles(950, 92, 1500),
      sceneState: {
        visible: [...edge, "db"],
        mode: "passthrough",
        hitRate: 0.92,
        extras: crowd,
      },
      tags: [
        {
          anchor: "cdn",
          tone: "bad",
          en: "/account cached = data leak",
          my: "/account cache = data ပေါက်",
        },
      ],
      body: {
        en: [
          "The worst CDN bug is caching a **personal response** as if it were public. If /account is cached, the edge hands Alice's name, address and orders to the next customer who asks for /account.",
          "Mark anything personal **private** or **no-store**, and never rely on defaults for pages behind a login. Also check the cache key. If a response varies by language or cookie, the key must include it, or the edge mixes versions.",
        ],
        my: [
          "CDN bug အဆိုးဆုံးက **ကိုယ်ပိုင် response** ကို public လို cache လုပ်မိတာပဲ။ /account ကို cache လုပ်မိရင် edge က Alice ရဲ့ နာမည်၊ လိပ်စာ၊ order တွေကို /account တောင်းတဲ့ နောက် customer ဆီ ပေးလိုက်မယ်။",
          "ကိုယ်ပိုင်ဖြစ်တဲ့ အရာမှန်သမျှကို **private** ဒါမှမဟုတ် **no-store** လို့ မှတ်ပါ၊ login နောက်က page တွေအတွက် default ကို ဘယ်တော့မှ မယုံပါနဲ့။ Cache key ကိုလည်း စစ်ပါ — response က language ဒါမှမဟုတ် cookie အလိုက် ကွဲပြားရင် key ထဲမှာ အဲ့ဒါ ပါရမယ်၊ မဟုတ်ရင် edge က version တွေ ရောကုန်မယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Test it: log in as two different users through the CDN and compare. It takes two minutes and catches the most damaging mistake.",
        my: "စမ်းကြည့်ပါ — CDN ကနေ မတူတဲ့ user နှစ်ယောက်နဲ့ login ဝင်ပြီး ယှဉ်ကြည့်။ နှစ်မိနစ်ပဲ ကြာပြီး အပျက်စီးဆုံး အမှားကို ဖမ်းမိတယ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "Content delivery", my: "Content delivery" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(850, 95, 600, "fresh"),
      sceneState: {
        visible: [...edge],
        mode: "edgehit",
        hitRate: 0.95,
        extras: crowd,
      },
      body: {
        en: [
          "Bring the content to the users:",
          {
            list: [
              "A **CDN** keeps copies at edges near users: shorter trips, and far less work for the origin.",
              "**Cache-Control** decides what edges keep and for how long: public, private, no-store, max-age, s-maxage.",
              "Give changed files **new names** (fingerprints), and **purge** only what must keep its URL.",
              "**Dynamic pages** still gain: handshakes end at the edge, which keeps warm connections to the origin.",
              "**Micro-caching** with stale-while-revalidate flattens spikes on shared pages.",
              "Never let a **personal response** be cached as public.",
            ],
          },
        ],
        my: [
          "Content ကို user ဆီ ယူလာပေး —",
          {
            list: [
              "**CDN** က user အနီးက edge တွေမှာ copy ထားတယ် — ခရီးတိုတယ်၊ origin အလုပ် အများကြီး သက်သာတယ်။",
              "**Cache-Control** က edge တွေ ဘာကို ဘယ်လောက်ကြာ ထားမလဲ ဆုံးဖြတ်တယ် — public၊ private၊ no-store၊ max-age၊ s-maxage။",
              "ပြောင်းတဲ့ file ကို **နာမည်အသစ်** (fingerprint) ပေး၊ URL မပြောင်းရမယ့် ဟာကိုပဲ **purge** လုပ်။",
              "**Dynamic page** တွေလည်း အကျိုးရှိတယ် — handshake တွေ edge မှာ ပြီးပြီး edge က origin ဆီ ပူနေတဲ့ connection ထားတယ်။",
              "Stale-while-revalidate နဲ့ **micro-caching** က shared page တွေရဲ့ spike ကို ချောစေတယ်။",
              "**ကိုယ်ပိုင် response** ကို public လို ဘယ်တော့မှ cache မလုပ်ခိုင်းနဲ့။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next section: Data & Storage. It starts with SQL vs NoSQL: what to store your data in, now that the servers in front of it can scale.",
        my: "နောက် section — Data နှင့် Storage။ SQL vs NoSQL နဲ့ စမယ် — ရှေ့က server တွေ scale လုပ်လို့ရပြီဆိုတော့ data ကို ဘာထဲမှာ သိမ်းမလဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "You deploy a new app.js but users keep the old one for a day. What's the cleanest fix?",
        my: "app.js အသစ် deploy လုပ်တယ်၊ ဒါပေမဲ့ user တွေ တစ်ရက်လုံး အဟောင်းကို ရနေတယ်။ အသန့်ရှင်းဆုံး ဖြေရှင်းနည်း ဘာလဲ?",
      },
      choices: [
        { en: "Turn off the CDN", my: "CDN ပိတ်" },
        {
          en: "Give changed files new names (fingerprints)",
          my: "ပြောင်းတဲ့ file တွေကို နာမည်အသစ် (fingerprint) ပေး",
        },
        { en: "Ask users to clear caches", my: "User တွေကို cache ရှင်းခိုင်း" },
        {
          en: "Set max-age to a year on the HTML",
          my: "HTML ပေါ်မှာ max-age တစ်နှစ် ထား",
        },
      ],
      answer: 1,
      why: {
        en: "A new name is a new URL, so every edge fetches it fresh, and old files can be cached forever.",
        my: "နာမည်အသစ်က URL အသစ်ပဲ၊ ဒါကြောင့် edge တိုင်း အသစ် ယူတယ်၊ file ဟောင်းတွေကိုလည်း အမြဲ cache လုပ်ထားလို့ ရတယ်။",
      },
    },
    {
      prompt: {
        en: "Which Cache-Control value lets browsers cache a response but stops shared CDNs from keeping it?",
        my: "Browser က cache လုပ်ခွင့်ရပြီး shared CDN တွေ မသိမ်းစေတဲ့ Cache-Control value က ဘာလဲ?",
      },
      choices: [
        { en: "public", my: "public" },
        { en: "immutable", my: "immutable" },
        { en: "s-maxage=600", my: "s-maxage=600" },
        { en: "private", my: "private" },
      ],
      answer: 3,
      why: {
        en: "private means only the user's own browser may store it, which is what personal pages need.",
        my: "private ဆိုတာ user ကိုယ်ပိုင် browser ပဲ သိမ်းခွင့်ရှိတယ်၊ ကိုယ်ပိုင် page တွေ လိုတာ အဲ့ဒါပဲ။",
      },
    },
    {
      prompt: {
        en: "Can a CDN help a page that is different for every user and can't be cached?",
        my: "User တိုင်းအတွက် မတူပြီး cache မလုပ်နိုင်တဲ့ page ကို CDN က ကူညီနိုင်လား?",
      },
      choices: [
        { en: "No, never", my: "မရဘူး၊ ဘယ်တော့မှ" },
        { en: "Only for images", my: "ဓာတ်ပုံအတွက်ပဲ" },
        {
          en: "Yes: handshakes end at the nearby edge, which keeps warm connections to the origin",
          my: "ရတယ် — handshake က နီးတဲ့ edge မှာ ပြီးပြီး edge က origin ဆီ connection နွေးနွေး ထားတယ်",
        },
        { en: "Only if the page is static", my: "Page က static ဆိုမှ" },
      ],
      answer: 2,
      why: {
        en: "The slow setup round trips happen over the short hop to the edge; the long hop reuses an open connection.",
        my: "နှေးတဲ့ setup round trip တွေက edge ဆီ တိုတဲ့ ခုန်ကူးမှာ ဖြစ်တယ်၊ ရှည်တဲ့ ခုန်ကူးက ဖွင့်ထားပြီးသား connection ကို ပြန်သုံးတယ်။",
      },
    },
  ],
} satisfies LessonInput;
