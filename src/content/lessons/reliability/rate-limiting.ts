import type { LessonInput } from "@/lib/content/schema";

/**
 * Rate Limiting: a price-comparison scraper hammering a shop's API. Limits
 * per client at the edge, window and token-bucket algorithms, shared
 * counters, choosing the key, telling clients to back off, shedding load by
 * priority, and failing open or closed.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(cpu: number, p95: number, refused: number): Metrics {
  return [
    {
      id: "dbCpu",
      value: cpu,
      unit: "%",
      health: cpu < 40 ? "ok" : cpu < 75 ? "warn" : "bad",
    },
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 200 ? "ok" : p95 < 600 ? "warn" : "bad",
    },
    { id: "rejected", value: refused, unit: "%" },
  ];
}

const open = ["users", "crawler", "lb", "app", "db"] as const;
const all = ["users", "crawler", "lb", "cache", "app", "db"] as const;
const crowd = { users: 20000 };

export default {
  slug: "rate-limiting",
  section: "reliability",
  order: 2,
  minutes: 11,
  level: "intermediate",
  title: { en: "Rate Limiting", my: "Rate Limiting" },
  summary: {
    en: "Stop any one client from using more than its share. Limit algorithms, shared counters, choosing what to limit by, telling clients to back off, and shedding load when you're overwhelmed.",
    my: "Client တစ်ခုခုက ကိုယ့်ဝေစုထက် ပိုမသုံးအောင် တားမယ်။ Limit algorithm၊ shared counter၊ ဘာနဲ့ limit လုပ်မလဲ ရွေးတာ၊ client တွေကို backoff လုပ်ခိုင်းတာ နဲ့ မနိုင်တော့တဲ့အခါ load ဖယ်တာ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What a rate limiter does",
      my: "Rate limiter က ဘာလုပ်လဲ",
    },
    {
      unlockAtStep: 4,
      en: "Fixed windows vs token buckets",
      my: "Fixed window နဲ့ token bucket",
    },
    {
      unlockAtStep: 5,
      en: "Counting across many servers",
      my: "Server အများကြီးကြား ရေတွက်နည်း",
    },
    {
      unlockAtStep: 7,
      en: "429, Retry-After and client backoff",
      my: "429၊ Retry-After နဲ့ client backoff",
    },
    {
      unlockAtStep: 8,
      en: "Load shedding by priority",
      my: "ဦးစားပေးအလိုက် load ဖယ်နည်း",
    },
  ],
  scene: {
    nodes: ["users", "crawler", "lb", "cache", "app", "db"],
    layout: {
      users: { x: 95, y: 322 },
      crawler: { x: 85, y: 160 },
      lb: { x: 245, y: 215 },
      cache: { x: 250, y: 75 },
      app: { x: 420, y: 195 },
      db: { x: 525, y: 300 },
    },
    names: {
      crawler: { en: "scraper", my: "scraper" },
      lb: { en: "Rate limiter", my: "Rate limiter" },
      cache: { en: "Counters", my: "Counters" },
    },
    legend: {
      error: { en: "429 / dropped", my: "429 / ဖယ်" },
      miss: { en: "low-priority request", my: "ဦးစားပေး နိမ့် request" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "One client, most of the traffic",
        my: "Client တစ်ခု၊ traffic အများစု",
      },
      short: { en: "Scraper", my: "Scraper" },
      metrics: tiles(95, 1400, 0),
      sceneState: { visible: [...open], mode: "flood", extras: crowd },
      tags: [
        {
          anchor: "crawler",
          tone: "bad",
          en: "3,000 req/s, one API key",
          my: "3,000 req/s၊ API key တစ်ခု",
        },
      ],
      body: {
        en: [
          "A shop's public API serves 20,000 shoppers comfortably. Then a price-comparison site starts scraping every product, every minute: **3,000 requests a second** from one API key, more than all real users together.",
          "The database hits 95%, and real customers wait 1.4 seconds for every page. Nothing is broken; one client is simply taking far more than its share.",
        ],
        my: [
          "ဆိုင်တစ်ခုရဲ့ public API က ဈေးဝယ်သူ ၂၀,၀၀၀ ကို အေးအေးဆေးဆေး serve လုပ်တယ်။ အဲ့ဒီမှာ ဈေးနှုန်းနှိုင်းယှဉ်တဲ့ site တစ်ခုက product တိုင်းကို မိနစ်တိုင်း scrape စလုပ်တယ် — API key တစ်ခုတည်းကနေ **တစ်စက္ကန့် request ၃,၀၀၀**၊ တကယ့် user အားလုံး ပေါင်းတာထက် ပိုများတယ်။",
          "Database က 95% ထိ တက်ပြီး တကယ့် customer တွေ page တိုင်းကို ၁.၄ စက္ကန့် စောင့်ရတယ်။ ဘာမှ မပျက်ဘူး၊ client တစ်ခုက ကိုယ့်ဝေစုထက် အများကြီး ပိုယူနေရုံပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Without limits, your capacity belongs to whoever sends the most requests: a scraper, a buggy client in a retry loop, or an attacker.",
        my: "Limit မရှိရင် ကိုယ့် capacity က request အများဆုံး ပို့သူရဲ့ ပိုင်ဆိုင်မှု ဖြစ်သွားတယ် — scraper၊ retry loop ထဲ ပိတ်မိနေတဲ့ bug ပါ client ဒါမှမဟုတ် တိုက်ခိုက်သူ။",
      },
    },
    {
      kind: "solution",
      title: { en: "A limiter at the edge", my: "Edge မှာ limiter" },
      short: { en: "Limiter", my: "Limiter" },
      metrics: tiles(35, 90, 88),
      sceneState: { visible: [...all], mode: "limited", extras: crowd },
      tags: [
        {
          anchor: "lb",
          tone: "good",
          en: "100 req/min per key, else 429",
          my: "key တစ်ခု မိနစ် ၁၀၀၊ ကျော်ရင် 429",
        },
      ],
      body: {
        en: [
          "Put a **rate limiter** in front of the app, usually in the gateway or load balancer. It counts requests per client and refuses anything over the limit with **429 Too Many Requests**, before the app or database does any work.",
          "The scraper now gets 100 requests a minute, like everyone else, and the rest bounce off the edge. The database drops to 35% and pages are fast again.",
        ],
        my: [
          "App ရှေ့မှာ **rate limiter** တစ်ခု ထားပါ၊ များသောအားဖြင့် gateway ဒါမှမဟုတ် load balancer ထဲမှာ။ Client တစ်ခုချင်းရဲ့ request တွေကို ရေတွက်ပြီး limit ကျော်တာကို app ဒါမှမဟုတ် database က အလုပ်မလုပ်ခင် **429 Too Many Requests** နဲ့ ငြင်းတယ်။",
          "အခု scraper က တခြားလူတွေလိုပဲ မိနစ် request ၁၀၀ ရတယ်၊ ကျန်တာ edge မှာ ပြန်ကန်ထွက်သွားတယ်။ Database က 35% ကို ကျပြီး page တွေ ပြန်မြန်လာတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Refuse as early as possible: a rejected request should cost microseconds at the edge, not a database query.",
        my: "ဖြစ်နိုင်သမျှ စောစော ငြင်းပါ — ငြင်းလိုက်တဲ့ request က database query မဟုတ်ဘဲ edge မှာ microsecond ပိုင်းပဲ ကုန်သင့်တယ်။",
      },
      changes: [{ sign: "+", en: "Rate limiter", my: "Rate limiter" }],
    },
    {
      kind: "technique",
      title: { en: "Fixed windows", my: "Fixed window" },
      short: { en: "Windows", my: "Window" },
      metrics: tiles(40, 110, 85),
      sceneState: { visible: [...all], mode: "limited", extras: crowd },
      panel: {
        title: { en: "FIXED WINDOW: 100 / MIN", my: "FIXED WINDOW: မိနစ် ၁၀၀" },
        lines: [
          {
            en: "key:4821:09:14 → 100  (full)",
            my: "key:4821:09:14 → 100 (ပြည့်)",
          },
          { en: "09:14:59  100 requests ✓" },
          { en: "09:15:00  100 requests ✓" },
          {
            en: "→ 200 in two seconds",
            my: "→ နှစ်စက္ကန့်မှာ ၂၀၀",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The simplest limiter is a **fixed window**: one counter per client per minute, reset when the minute changes. It's cheap and easy to explain.",
          "Its flaw is the boundary. A client can send 100 requests at 09:14:59 and another 100 at 09:15:00: **double the limit in two seconds**. A **sliding window**, which counts the last 60 seconds whenever a request arrives, smooths that out.",
        ],
        my: [
          "အရိုးရှင်းဆုံး limiter က **fixed window** — client တစ်ခုကို မိနစ်တစ်ခုစီ counter တစ်ခု၊ မိနစ်ပြောင်းရင် reset။ ဈေးပေါ်ပြီး ရှင်းပြရ လွယ်တယ်။",
          "သူ့အားနည်းချက်က နယ်နိမိတ်ပဲ။ Client တစ်ခုက 09:14:59 မှာ request ၁၀၀ နဲ့ 09:15:00 မှာ နောက်ထပ် ၁၀၀ ပို့နိုင်တယ် — **နှစ်စက္ကန့်အတွင်း limit နှစ်ဆ**။ Request ရောက်တိုင်း နောက်ဆုံး စက္ကန့် ၆၀ ကို ရေတွက်တဲ့ **sliding window** က အဲ့ဒါကို ချောမွေ့စေတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Every limiter answers the same question: how many requests may this client make in this period, and how bursty may they be?",
        my: "Limiter တိုင်းက မေးခွန်း တစ်ခုတည်းကို ဖြေတယ် — ဒီ client က ဒီကာလအတွင်း request ဘယ်နှခု လုပ်ခွင့်ရှိလဲ၊ ဘယ်လောက် ဒလဟော ပို့ခွင့်ရှိလဲ?",
      },
    },
    {
      kind: "technique",
      title: { en: "Token buckets", my: "Token bucket" },
      short: { en: "Bucket", my: "Bucket" },
      metrics: tiles(38, 95, 50),
      sceneState: { visible: [...all], mode: "tokenbucket", extras: crowd },
      tags: [
        {
          anchor: "crawler",
          tone: "note",
          en: "burst of 8: 4 tokens left",
          my: "၈ ခု ဒလဟော: token ၄ ခုပဲ ကျန်",
        },
      ],
      panel: {
        title: { en: "TOKEN BUCKET", my: "TOKEN BUCKET" },
        lines: [
          { en: "bucket holds 20 tokens", my: "bucket မှာ token ၂၀ ဆံ့" },
          { en: "refills 2 tokens per second", my: "တစ်စက္ကန့် token ၂ ခု ပြန်ဖြည့်" },
          { en: "each request takes 1 token", my: "request တစ်ခု token ၁ ခု ယူ" },
          {
            en: "empty → 429",
            my: "ကုန်ရင် → 429",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "A **token bucket** separates the two questions. Each client has a bucket of up to 20 tokens that refills at 2 per second. Every request takes a token; with none left, the request is refused.",
          "So a client can **burst** up to 20 requests at once, as a page that loads several resources does, but over time can't average more than 2 a second. It's the most common algorithm in gateways and cloud APIs, and needs just two numbers per client.",
        ],
        my: [
          "**Token bucket** က မေးခွန်း နှစ်ခုကို ခွဲတယ်။ Client တစ်ခုချင်းမှာ တစ်စက္ကန့် ၂ ခု ပြန်ဖြည့်တဲ့ token ၂၀ အထိ ဆံ့တဲ့ bucket တစ်ခု ရှိတယ်။ Request တိုင်း token တစ်ခု ယူတယ်၊ မကျန်တော့ရင် request ကို ငြင်းတယ်။",
          "ဒါကြောင့် client က resource အများကြီး load လုပ်တဲ့ page လိုမျိုး request ၂၀ အထိ တစ်ပြိုင်နက် **ဒလဟော** ပို့နိုင်တယ်၊ ဒါပေမဲ့ အချိန်ကြာရင် တစ်စက္ကန့် ၂ ခုထက် ပိုမရဘူး။ Gateway နဲ့ cloud API တွေမှာ အသုံးအများဆုံး algorithm ပဲ၊ client တစ်ခုကို ဂဏန်း နှစ်ခုပဲ လိုတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Store just two values per client: tokens left and the last refill time. Compute the refill when a request arrives; no timer needed.",
        my: "Client တစ်ခုကို value နှစ်ခုပဲ သိမ်းပါ — ကျန်တဲ့ token နဲ့ နောက်ဆုံး ဖြည့်ချိန်။ Request ရောက်တဲ့အခါ ဖြည့်ရမယ့် ပမာဏကို တွက်ပါ၊ timer မလိုဘူး။",
      },
      changes: [
        {
          sign: "~",
          en: "Fixed window → token bucket (20, +2/s)",
          my: "Fixed window → token bucket (၂၀၊ +၂/s)",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Count in one place", my: "နေရာတစ်ခုမှာ ရေတွက်" },
      short: { en: "Shared counts", my: "Shared count" },
      metrics: tiles(35, 90, 88),
      sceneState: { visible: [...all], mode: "limited", extras: crowd },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "INCR + expire, ~1 ms",
          my: "INCR + expire၊ ~1 ms",
        },
      ],
      body: {
        en: [
          "The gateway runs on six machines. If each counts on its own, a client gets **six times** the limit by being spread across them. So the counters live in a **shared, fast store**, typically Redis: an atomic increment with an expiry, about a millisecond per request.",
          "At very high volumes even that adds up. Gateways then keep a local count and sync with the store every few hundred milliseconds, accepting that the limit may be slightly exceeded.",
        ],
        my: [
          "Gateway က စက်ခြောက်လုံးပေါ်မှာ run တယ်။ တစ်လုံးချင်း သီးခြားစီ ရေတွက်ရင် client တစ်ခုက အဲ့စက်တွေပေါ် ပြန့်သွားတာနဲ့ limit ရဲ့ **ခြောက်ဆ** ရသွားမယ်။ ဒါကြောင့် counter တွေက **မျှသုံးတဲ့၊ မြန်တဲ့ store** — များသောအားဖြင့် Redis — ထဲမှာ နေတယ် — expiry ပါ atomic increment၊ request တစ်ခုကို millisecond တစ်ခုလောက်။",
          "Volume အရမ်းများရင် အဲ့ဒါတောင် စုလာတယ်။ အဲ့ဒီအခါ gateway တွေက local count ထားပြီး millisecond ရာအနည်းငယ်တိုင်း store နဲ့ sync လုပ်တယ်၊ limit ကို နည်းနည်း ကျော်မိနိုင်တာကို လက်ခံတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Read-then-write counting (GET, then SET) races between gateways. Use an atomic increment or a small script in the store.",
        my: "ဖတ်ပြီးမှ ရေးတဲ့ ရေတွက်နည်း (GET ပြီး SET) က gateway တွေကြား race ဖြစ်တယ်။ Store ထဲမှာ atomic increment ဒါမှမဟုတ် script သေးသေးလေး သုံးပါ။",
      },
      changes: [
        { sign: "+", en: "Shared counter store", my: "မျှသုံး counter store" },
      ],
    },
    {
      kind: "technique",
      title: { en: "Limit by what?", my: "ဘာနဲ့ limit လုပ်မလဲ" },
      short: { en: "The key", my: "Key" },
      metrics: tiles(35, 90, 88),
      sceneState: { visible: [...all], mode: "limited", extras: crowd },
      panel: {
        title: { en: "CHOOSING THE KEY", my: "KEY ရွေးခြင်း" },
        lines: [
          {
            en: "API key / user ID   best when known",
            my: "API key / user ID   သိရင် အကောင်းဆုံး",
          },
          {
            en: "IP address          for anonymous",
            my: "IP address          အမည်မသိအတွက်",
          },
          {
            en: "  ↳ shared by offices, carriers",
            my: "  ↳ ရုံး၊ carrier တွေ မျှသုံး",
          },
          {
            en: "per endpoint: login 5/min",
            my: "endpoint အလိုက်: login မိနစ် ၅",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "What you count by matters as much as how. **API key or user ID** is best: it's exactly one client. For anonymous traffic you fall back to **IP address**, but many mobile users and whole offices share one IP behind NAT, so IP limits must be generous.",
          "Limits can also differ **per endpoint**. Searching is cheap, so allow plenty. Login should be tight, a handful a minute per account, which also slows down password-guessing attacks.",
        ],
        my: [
          "ဘယ်လို ရေတွက်လဲ ဆိုတာလောက် ဘာနဲ့ ရေတွက်လဲ ဆိုတာ အရေးကြီးတယ်။ **API key ဒါမှမဟုတ် user ID** က အကောင်းဆုံး — client တစ်ခု အတိအကျပဲ။ အမည်မသိ traffic အတွက် **IP address** ကို ပြန်သုံးရတယ်၊ ဒါပေမဲ့ mobile user အများကြီးနဲ့ ရုံးတစ်ရုံးလုံးက NAT နောက်မှာ IP တစ်ခုတည်း မျှသုံးကြတော့ IP limit တွေကို ရက်ရက်ရောရော ထားရမယ်။",
          "Limit တွေကို **endpoint အလိုက်** လည်း မတူအောင် ထားနိုင်တယ်။ Search က ဈေးပေါ်တော့ အများကြီး ခွင့်ပြု။ Login ကိုတော့ တင်းတင်းထား — account တစ်ခုကို မိနစ် အနည်းငယ်ပဲ — ဒါက password ခန့်မှန်းတိုက်ခိုက်မှုကိုလည်း နှေးစေတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Paid plans often map to limits: free 60/min, pro 600/min. The limiter becomes part of the product.",
        my: "ပိုက်ဆံပေး plan တွေက limit တွေနဲ့ ဆက်စပ်လေ့ရှိတယ် — free မိနစ် ၆၀၊ pro မိနစ် ၆၀၀။ Limiter က product ရဲ့ အစိတ်အပိုင်း ဖြစ်လာတယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Tell clients to slow down", my: "Client ကို နှေးခိုင်း" },
      short: { en: "Retry-After", my: "Retry-After" },
      metrics: tiles(30, 85, 10),
      sceneState: { visible: [...all], mode: "backoff429", extras: crowd },
      panel: {
        title: { en: "429 TOO MANY REQUESTS", my: "429 TOO MANY REQUESTS" },
        lines: [
          { en: "Retry-After: 12" },
          { en: "RateLimit-Limit: 100" },
          { en: "RateLimit-Remaining: 0" },
          {
            en: "client waits, then retries",
            my: "client စောင့်ပြီးမှ retry",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "A refusal should be **useful**. Return 429 with **Retry-After** (seconds to wait) and headers showing the limit and what's left, so well-behaved clients can pace themselves instead of guessing.",
          "Your own clients should respect it: wait as told, then retry with backoff. A client that retries a 429 immediately in a tight loop just turns one refused request into hundreds.",
        ],
        my: [
          "ငြင်းတာက **အသုံးဝင်** ရမယ်။ **Retry-After** (စောင့်ရမယ့် စက္ကန့်) နဲ့ limit နဲ့ ကျန်တာကို ပြတဲ့ header တွေပါတဲ့ 429 ကို ပြန်ပေးပါ၊ ဒါမှ စည်းကမ်းရှိတဲ့ client တွေက ခန့်မှန်းနေမယ့်အစား ကိုယ့်နှုန်းကို ထိန်းနိုင်မယ်။",
          "ကိုယ့် client တွေကလည်း လေးစားရမယ် — ပြောတဲ့အတိုင်း စောင့်ပြီး backoff နဲ့ retry လုပ်။ 429 ကို loop တင်းတင်းနဲ့ ချက်ချင်း retry လုပ်တဲ့ client က ငြင်းခံရတဲ့ request တစ်ခုကို ရာချီ ဖြစ်အောင် လုပ်ရုံပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: '429 means "you, slow down". 503 means "we\'re overloaded". Clients should back off on both, but only 429 is about their own behaviour.',
        my: '429 က "မင်း နှေးပါ" ကို ဆိုလိုတယ်။ 503 က "ငါတို့ load များနေတယ်" ကို ဆိုလိုတယ်။ Client တွေ နှစ်ခုလုံးမှာ backoff လုပ်သင့်တယ်၊ ဒါပေမဲ့ 429 ကပဲ ကိုယ့် behaviour နဲ့ ဆိုင်တယ်။',
      },
    },
    {
      kind: "technique",
      title: { en: "Shed load by priority", my: "ဦးစားပေးအလိုက် load ဖယ်" },
      short: { en: "Shedding", my: "Shedding" },
      metrics: tiles(70, 180, 40),
      sceneState: {
        visible: ["users", "lb", "app", "db"],
        mode: "shedding",
        extras: { users: 120000 },
      },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "keep checkout, drop recommendations",
          my: "checkout ထား၊ recommendation ဖယ်",
        },
      ],
      body: {
        en: [
          "Per-client limits don't help when **everyone** shows up at once, like a flash sale with 120,000 shoppers. Then the service must protect itself: when it's near capacity, it **sheds load**, refusing the least important requests first.",
          "Checkout and payment get through. Product recommendations, review counts and analytics beacons get a fast 503 and the page renders without them. A degraded page is far better than a dead one.",
        ],
        my: [
          "**လူတိုင်း** တစ်ပြိုင်နက် ရောက်လာတဲ့အခါ — ဈေးဝယ်သူ ၁၂၀,၀၀၀ ပါတဲ့ flash sale လို — client အလိုက် limit တွေက မကူညီနိုင်ဘူး။ အဲ့ဒီအခါ service က ကိုယ့်ကိုယ်ကို ကာကွယ်ရမယ် — capacity နားရောက်ရင် **load ဖယ်** တယ်၊ အရေးအကြီးဆုံး မဟုတ်တဲ့ request တွေကို အရင် ငြင်းတယ်။",
          "Checkout နဲ့ payment ဖြတ်သွားရတယ်။ Product recommendation၊ review အရေအတွက်နဲ့ analytics beacon တွေ မြန်မြန် 503 ရပြီး page က အဲ့ဒါတွေ မပါဘဲ render ဖြစ်တယ်။ ပျက်နေတဲ့ page ထက် လျှော့ထားတဲ့ page က အများကြီး ကောင်းတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Decide priorities before the incident. Tag requests with a priority at the edge, so shedding is a configuration switch, not an emergency code change.",
        my: "Incident မဖြစ်ခင် ဦးစားပေးတွေ ဆုံးဖြတ်ထားပါ။ Edge မှာ request တွေကို priority tag တပ်ထား၊ ဒါမှ shedding က အရေးပေါ် code ပြင်တာ မဟုတ်ဘဲ configuration switch တစ်ခု ဖြစ်မယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Priority-based load shedding",
          my: "ဦးစားပေးအလိုက် load shedding",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: { en: "When the limiter breaks", my: "Limiter ပျက်တဲ့အခါ" },
      short: { en: "Fail open?", my: "Fail open?" },
      metrics: tiles(35, 90, 88),
      sceneState: { visible: [...all], mode: "limited", extras: crowd },
      panel: {
        title: { en: "COUNTER STORE DOWN", my: "COUNTER STORE ကျ" },
        lines: [
          {
            en: "fail open: allow all (risk overload)",
            my: "fail open: အကုန်ခွင့်ပြု (load ပိုနိုင်)",
          },
          {
            en: "fail closed: refuse all (outage)",
            my: "fail closed: အကုန်ငြင်း (outage)",
          },
          {
            en: "usual: open + local fallback limits",
            my: "ပုံမှန်: open + local fallback limit",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The limiter is now in every request's path, so decide what happens when its counter store is down. **Fail closed** (refuse everything) turns a counter outage into a full outage. **Fail open** (allow everything) risks the overload the limiter exists to stop.",
          "Most teams fail open with a crude **local** limit as a backstop. And set limits with real data: limits too tight hurt real users during a busy hour and generate support tickets instead of protecting anything.",
        ],
        my: [
          "အခု limiter က request တိုင်းရဲ့ လမ်းကြောင်းထဲ ရောက်နေပြီ၊ ဒါကြောင့် counter store ကျနေရင် ဘာဖြစ်မလဲ ဆုံးဖြတ်ထားပါ။ **Fail closed** (အကုန်ငြင်း) က counter outage ကို outage အပြည့် ဖြစ်စေတယ်။ **Fail open** (အကုန်ခွင့်ပြု) က limiter တားဖို့ ရှိနေတဲ့ load ပိုမှုကို ဖြစ်စေနိုင်တယ်။",
          "အဖွဲ့အများစုက ကြမ်းကြမ်း **local** limit တစ်ခုကို အရန်ထားပြီး fail open လုပ်တယ်။ Limit တွေကို တကယ့် data နဲ့ သတ်မှတ်ပါ — တင်းလွန်းတဲ့ limit တွေက လူများတဲ့ နာရီမှာ တကယ့် user တွေကို ထိခိုက်ပြီး ဘာမှ မကာကွယ်ဘဲ support ticket တွေ ထွက်လာစေတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Log and graph every 429 by key. A sudden spike for one big customer is a call to make, not just a number.",
        my: "429 တိုင်းကို key အလိုက် log နဲ့ graph လုပ်ပါ။ Customer ကြီး တစ်ယောက်အတွက် ရုတ်တရက် တက်လာတာက ဂဏန်းတစ်ခု မဟုတ်ဘဲ ဖုန်းဆက်ရမယ့် အချိန်ပဲ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Rate limiting", my: "Rate limiting" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(35, 90, 88),
      sceneState: { visible: [...all], mode: "limited", extras: crowd },
      body: {
        en: [
          "Everyone gets a fair share, and the service survives:",
          {
            list: [
              "A **rate limiter** at the edge refuses over-limit requests with 429 before they cost anything.",
              "**Fixed windows** are simple but burst at boundaries; **token buckets** allow controlled bursts and a steady average.",
              "Keep counters in a **shared store** with atomic increments so many gateways agree.",
              "Limit by **API key or user** where you can, by IP generously, and per endpoint where it matters.",
              "Send **Retry-After**, have clients back off, **shed low-priority load** when overwhelmed, and decide how the limiter fails.",
            ],
          },
        ],
        my: [
          "လူတိုင်း မျှတတဲ့ ဝေစု ရမယ်၊ service က ရှင်သန်နေမယ် —",
          {
            list: [
              "Edge မှာရှိတဲ့ **rate limiter** က limit ကျော် request တွေကို မကုန်ကျခင် 429 နဲ့ ငြင်းတယ်။",
              "**Fixed window** က ရိုးရှင်းပေမဲ့ နယ်နိမိတ်မှာ ဒလဟော ဖြစ်တယ်၊ **token bucket** က ထိန်းထားတဲ့ ဒလဟောနဲ့ တည်ငြိမ်တဲ့ ပျမ်းမျှကို ခွင့်ပြုတယ်။",
              "Gateway အများကြီး သဘောတူအောင် counter တွေကို atomic increment နဲ့ **shared store** မှာ ထားပါ။",
              "ဖြစ်နိုင်ရင် **API key ဒါမှမဟုတ် user** နဲ့၊ IP နဲ့ဆို ရက်ရက်ရောရော၊ အရေးကြီးရင် endpoint အလိုက် limit လုပ်ပါ။",
              "**Retry-After** ပို့၊ client တွေကို backoff လုပ်ခိုင်း၊ မနိုင်တော့ရင် **ဦးစားပေး နိမ့်တဲ့ load ဖယ်**၊ limiter ဘယ်လို fail မလဲ ဆုံးဖြတ်ထား။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Timeouts & Retries. Limits protect you from callers; timeouts and retries protect you from the services you call.",
        my: "နောက်တစ်ခု — Timeouts & Retries။ Limit တွေက ခေါ်သူတွေကနေ ကိုယ့်ကို ကာကွယ်တယ်၊ timeout နဲ့ retry တွေက ကိုယ်ခေါ်တဲ့ service တွေကနေ ကိုယ့်ကို ကာကွယ်တယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A fixed window allows 100 requests per minute. How can a client send 200 in two seconds?",
        my: "Fixed window က တစ်မိနစ် request 100 ခွင့်ပြုတယ်။ Client က နှစ်စက္ကန့်အတွင်း 200 ဘယ်လို ပို့နိုင်လဲ?",
      },
      choices: [
        { en: "By using two browsers", my: "Browser နှစ်ခု သုံး" },
        { en: "It can't", my: "မပို့နိုင်" },
        {
          en: "100 just before the minute ends, 100 just after",
          my: "မိနစ် မကုန်ခင် 100၊ ကုန်ပြီးချက်ချင်း 100",
        },
        { en: "By sending slowly", my: "ဖြည်းဖြည်း ပို့" },
      ],
      answer: 2,
      why: {
        en: "Fixed windows burst at the boundary. A token bucket allows a controlled burst and a steady average.",
        my: "Fixed window တွေ နယ်စပ်မှာ burst ဖြစ်တယ်။ Token bucket က ထိန်းထားတဲ့ burst နဲ့ တည်ငြိမ်တဲ့ ပျမ်းမျှကို ခွင့်ပြုတယ်။",
      },
    },
    {
      prompt: {
        en: "Ten gateways each keep their own count. A client's limit is 100/min. What goes wrong?",
        my: "Gateway ဆယ်ခု တစ်ခုချင်း ကိုယ့် count ကိုယ် ထားတယ်။ Client ရဲ့ limit က 100/min။ ဘာမှားမလဲ?",
      },
      choices: [
        { en: "Every request is refused", my: "Request တိုင်း ငြင်းခံရ" },
        { en: "Nothing", my: "ဘာမှ" },
        {
          en: "The client can get up to 1,000/min",
          my: "Client က 1,000/min အထိ ရနိုင်",
        },
        { en: "Counts become negative", my: "Count တွေ အနုတ် ဖြစ်" },
      ],
      answer: 2,
      why: {
        en: "Separate counts don't add up. A shared store with atomic increments lets all gateways agree.",
        my: "သီးခြား count တွေ ပေါင်းမမှတ်ဘူး။ Atomic increment ပါ shared store က gateway အားလုံးကို သဘောတူစေတယ်။",
      },
    },
    {
      prompt: {
        en: "What should a 429 response include so well-behaved clients slow down correctly?",
        my: "စည်းကမ်းရှိတဲ့ client တွေ မှန်မှန် နှေးအောင် 429 response မှာ ဘာပါသင့်လဲ?",
      },
      choices: [
        { en: "A redirect", my: "Redirect" },
        { en: "A Retry-After header", my: "Retry-After header" },
        { en: "A bigger body", my: "Body ပိုကြီး" },
        { en: "Nothing", my: "ဘာမှ" },
      ],
      answer: 1,
      why: {
        en: "Retry-After tells clients when to try again, so they back off instead of hammering the limiter.",
        my: "Retry-After က ဘယ်အချိန် ပြန်စမ်းရမလဲ client ကို ပြောတော့ limiter ကို ထုမနေဘဲ နောက်ဆုတ်တယ်။",
      },
    },
  ],
} satisfies LessonInput;
