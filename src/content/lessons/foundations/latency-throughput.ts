import type { LessonInput } from "@/lib/content/schema";

/**
 * Latency & Throughput: one API server with 8 workers, 20 ms of work per
 * request (capacity 400 requests/s), from a quiet afternoon to a flash sale.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 *
 * Numbers used throughout:
 *   capacity = workers ÷ work time = 8 ÷ 0.020 s = 400 req/s
 *   busy = arrivals × work time ÷ workers (200 req/s → 50 %, 360 → 90 %)
 *   with the cache, work is 8 ms: capacity 1,000 req/s, 500 req/s → 50 % busy
 */

type Metrics = LessonInput["steps"][number]["metrics"];

/** P50, P99, throughput, server busy. */
function load(
  p50: [number, "ok" | "warn" | "bad"],
  p99: [number, "ok" | "warn" | "bad"],
  rps: [number, "ok" | "warn" | "bad"],
  busy: [number, "ok" | "warn" | "bad"],
): Metrics {
  return [
    { id: "p50", value: p50[0], unit: "ms", health: p50[1] },
    { id: "p99", value: p99[0], unit: "ms", health: p99[1] },
    { id: "throughput", value: rps[0], unit: "req/s", health: rps[1] },
    { id: "busy", value: busy[0], unit: "%", health: busy[1] },
  ];
}

const quiet = load([22, "ok"], [60, "ok"], [200, "ok"], [50, "ok"]);
const rush = load([40, "warn"], [250, "bad"], [360, "ok"], [90, "bad"]);
const cached = load([9, "ok"], [30, "ok"], [500, "ok"], [50, "ok"]);

const queued = ["users", "queue", "app", "db"] as const;
const withCache = ["users", "queue", "app", "cache", "db"] as const;

export default {
  slug: "latency-throughput",
  section: "foundations",
  order: 2,
  minutes: 12,
  level: "beginner",
  title: { en: "Latency & Throughput", my: "Latency နဲ့ Throughput" },
  summary: {
    en: "How long one request takes, how many finish each second, and why a busy server gets slow long before it is full.",
    my: "Request တစ်ခု ဘယ်လောက်ကြာလဲ၊ တစ်စက္ကန့်မှာ ဘယ်နှစ်ခု ပြီးလဲ၊ server က မပြည့်ခင်ကတည်းက ဘာလို့ နှေးလာလဲ။",
  },
  learn: [
    {
      unlockAtStep: 1,
      en: "The difference between latency and throughput",
      my: "Latency နဲ့ throughput ဘာကွာလဲ",
    },
    {
      unlockAtStep: 2,
      en: "Little's law, and how to find capacity",
      my: "Little's law နဲ့ capacity ရှာနည်း",
    },
    {
      unlockAtStep: 4,
      en: "Why busy servers get slow",
      my: "Server အလုပ်များရင် ဘာလို့ နှေးလာလဲ",
    },
    {
      unlockAtStep: 6,
      en: "Load shedding: failing fast on purpose",
      my: "Load shedding — တမင် မြန်မြန် fail ခြင်း",
    },
    {
      unlockAtStep: 8,
      en: "Why tail latency matters",
      my: "Tail latency ဘာလို့ အရေးကြီးလဲ",
    },
    {
      unlockAtStep: 9,
      en: "Batching: trading latency for throughput",
      my: "Batching — latency ပေးပြီး throughput ယူခြင်း",
    },
  ],
  scene: {
    nodes: ["users", "queue", "app", "cache", "db"],
    layout: {
      users: { x: 130, y: 300 },
      app: { x: 435, y: 178 },
      cache: { x: 250, y: 112 },
      db: { x: 482, y: 302 },
    },
  },
  steps: [
    {
      kind: "insight",
      title: {
        en: "Two numbers, two questions",
        my: "ဂဏန်း နှစ်ခု၊ မေးခွန်း နှစ်ခု",
      },
      short: { en: "Two numbers", my: "ဂဏန်း နှစ်ခု" },
      metrics: quiet,
      sceneState: { visible: [...queued], mode: "steady" },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "8 workers · 20 ms each",
          my: "worker ၈ ခု · တစ်ခုကို 20 ms",
        },
      ],
      body: {
        en: [
          "Your product API runs on one server with **8 workers**. Each request needs about **20 ms** of work, so each worker can finish 50 requests a second, and the whole server about **400**.",
          "Two numbers describe it. **Latency**: how long one request takes, about 22 ms here. **Throughput**: how many requests finish each second, 200 right now. Like a fast road and a wide road: one is about speed, the other about how many cars get through.",
        ],
        my: [
          "Product API က server တစ်လုံးပေါ်မှာ run တယ်၊ **worker ၈ ခု** ရှိတယ်။ Request တစ်ခုကို အလုပ် **20 ms** လောက် လုပ်ရတော့ worker တစ်ခုက တစ်စက္ကန့်ကို request ၅၀ ပြီးနိုင်တယ်၊ server တစ်ခုလုံးကတော့ **၄၀၀** လောက်။",
          "ဒါကို ဂဏန်းနှစ်ခုနဲ့ ပြောလို့ရတယ်။ **Latency** — request တစ်ခု ဘယ်လောက်ကြာလဲ၊ ဒီမှာ 22 ms လောက်။ **Throughput** — တစ်စက္ကန့်မှာ request ဘယ်နှစ်ခု ပြီးလဲ၊ အခု ၂၀၀။ လမ်းမြန်တာနဲ့ လမ်းကျယ်တာလိုပဲ — တစ်ခုက အမြန်နှုန်း၊ နောက်တစ်ခုက ကား ဘယ်နှစ်စီး ဖြတ်နိုင်လဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Latency is measured per request (ms). Throughput is measured per second (requests/s). Improving one doesn't automatically improve the other.",
        my: "Latency ကို request တစ်ခုချင်း (ms) နဲ့ တိုင်းတယ်။ Throughput ကို တစ်စက္ကန့်ချင်း (requests/s) နဲ့ တိုင်းတယ်။ တစ်ခု ကောင်းလာတိုင်း နောက်တစ်ခု အလိုလို ကောင်းလာတာ မဟုတ်ဘူး။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "How many are inside right now?",
        my: "အခု အထဲမှာ ဘယ်နှစ်ခု ရှိလဲ",
      },
      short: { en: "Little's law", my: "Little's law" },
      metrics: quiet,
      sceneState: { visible: [...queued], mode: "steady" },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "≈4 of 8 workers busy",
          my: "worker ၈ ခုထဲက ≈၄ ခု အလုပ်လုပ်နေ",
        },
      ],
      panel: {
        title: { en: "LITTLE'S LAW", my: "LITTLE'S LAW" },
        lines: [
          {
            en: "in flight = throughput × latency",
            my: "အထဲမှာ ရှိနေတာ = throughput × latency",
          },
          { en: "200 req/s × 0.022 s ≈ 4.4" },
          {
            en: "capacity: 8 ÷ 0.020 s = 400 req/s",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "One formula ties the two numbers together: **requests in flight = throughput × latency**. At 200 requests/s and 22 ms each, about 4.4 requests are inside the server at any moment.",
          "Turn it around to find the ceiling. Eight workers that each hold a request for 20 ms can finish at most 8 ÷ 0.02 = **400 requests/s**. That is the server's capacity.",
        ],
        my: [
          "ဂဏန်းနှစ်ခုကို ချိတ်ပေးတဲ့ formula တစ်ခု ရှိတယ် — **အထဲမှာ ရှိနေတဲ့ request = throughput × latency**။ တစ်စက္ကန့် request ၂၀၀၊ တစ်ခုကို 22 ms ဆိုရင် ဘယ်အချိန်ကြည့်ကြည့် server ထဲမှာ request ၄.၄ ခုလောက် ရှိနေတယ်။",
          "ပြောင်းပြန်တွက်ရင် အမြင့်ဆုံး limit ကို သိရတယ်။ Worker ၈ ခု၊ တစ်ခုစီက request တစ်ခုကို 20 ms ကိုင်ထားရရင် တစ်စက္ကန့်ကို အများဆုံး 8 ÷ 0.02 = **request ၄၀၀** ပဲ ပြီးနိုင်တယ်။ ဒါက server ရဲ့ capacity ပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Little's law holds for any stable system: a server, a database connection pool, a checkout line. It is the quickest way to size a pool: pool size ≈ peak throughput × latency.",
        my: "Little's law က တည်ငြိမ်နေတဲ့ system တိုင်းမှာ မှန်တယ် — server၊ database connection pool၊ ဈေးဆိုင်က ငွေရှင်းတန်း။ Pool size ဘယ်လောက်ထားရမလဲ တွက်ဖို့ အမြန်ဆုံးနည်းပဲ — pool size ≈ peak throughput × latency။",
      },
    },
    {
      kind: "problem",
      title: { en: "The evening rush", my: "ညနေ လူများချိန်" },
      short: { en: "Rush hour", my: "လူများချိန်" },
      metrics: rush,
      sceneState: { visible: [...queued], mode: "queueing" },
      tags: [
        {
          anchor: "queue",
          tone: "bad",
          en: "waiting their turn",
          my: "အလှည့်စောင့်နေ",
        },
      ],
      body: {
        en: [
          "At 8 pm, traffic climbs to **360 requests/s**. The server is still under its limit of 400, and each request still needs only 20 ms of work.",
          "Yet p50 latency doubles and **p99 jumps to 250 ms**. The work isn't slower. Requests now often arrive while all 8 workers are busy, so they **wait in a queue** first.",
        ],
        my: [
          "ည ၈ နာရီမှာ traffic က တစ်စက္ကန့် **request ၃၆၀** အထိ တက်လာတယ်။ Server က limit ၄၀၀ အောက်မှာပဲ ရှိသေးတယ်၊ request တစ်ခုကလည်း အလုပ် 20 ms ပဲ လိုတုန်းပဲ။",
          "ဒါပေမဲ့ p50 latency နှစ်ဆ ဖြစ်သွားပြီး **p99 က 250 ms** ထိ ခုန်တက်သွားတယ်။ အလုပ်က နှေးသွားတာ မဟုတ်ဘူး။ Worker ၈ ခုလုံး အလုပ်ရှုပ်နေတုန်း request တွေ ခဏခဏ ရောက်လာလို့ အရင်ဆုံး **queue ထဲမှာ တန်းစီစောင့်** ရတာ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Traffic never arrives evenly. Even below capacity, requests land in bursts and have to line up behind each other.",
        my: "Traffic က ဘယ်တော့မှ ညီညီညာညာ မလာဘူး။ Capacity အောက်မှာတောင် request တွေ အစုလိုက် ရောက်လာပြီး တစ်ခုနောက်တစ်ခု တန်းစီရတယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Traffic 200 → 360 requests/s",
          my: "Traffic တစ်စက္ကန့် ၂၀၀ → ၃၆၀",
        },
        {
          sign: "~",
          en: "Server busy 50% → 90%",
          my: "Server busy 50% → 90%",
        },
        { sign: "~", en: "P99 60 ms → 250 ms", my: "P99 60 ms → 250 ms" },
      ],
    },
    {
      kind: "insight",
      title: { en: "Busy means slow", my: "အလုပ်များရင် နှေးတယ်" },
      short: { en: "Busy = slow", my: "Busy = နှေး" },
      metrics: rush,
      sceneState: { visible: [...queued], mode: "queueing" },
      panel: {
        title: {
          en: "ROUGH WAIT IN LINE",
          my: "တန်းစီစောင့်ချိန် (အကြမ်း)",
        },
        lines: [
          {
            en: "busy   wait ≈ × work time",
            my: "busy   စောင့်ချိန် ≈ အလုပ်ချိန် ×",
          },
          { en: "50%     1×" },
          { en: "80%     4×" },
          { en: "90%     9×", highlight: true },
          { en: "95%    19×" },
        ],
      },
      body: {
        en: [
          "Queueing follows a nasty curve. For a simple queue, the average wait is roughly **busy ÷ (1 − busy)** times the work itself. At 50% busy you wait about as long as the work takes; at 90%, about nine times as long.",
          "The last few percent of capacity are the most expensive. Going from 80% to 95% busy makes the wait almost five times longer.",
        ],
        my: [
          "Queueing က ကြောက်စရာ curve တစ်ခုအတိုင်း သွားတယ်။ ရိုးရိုး queue တစ်ခုမှာ ပျမ်းမျှ စောင့်ချိန်က အလုပ်ချိန်ရဲ့ **busy ÷ (1 − busy)** ဆ လောက် ရှိတယ်။ 50% busy မှာ အလုပ်ချိန်လောက်ပဲ စောင့်ရတယ်၊ 90% မှာဆိုရင် ကိုးဆလောက်။",
          "Capacity ရဲ့ နောက်ဆုံး ရာခိုင်နှုန်း အနည်းငယ်က အဈေးအကြီးဆုံးပဲ။ 80% ကနေ 95% busy ကို တက်တာနဲ့ စောင့်ချိန်က ငါးဆနီးပါး ကြာလာတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Plan for headroom. User-facing services usually aim to stay below about 70% busy at peak, so bursts don't turn into long lines.",
        my: "Headroom ချန်ထားပါ။ User တွေ တိုက်ရိုက်သုံးတဲ့ service တွေက peak မှာ 70% busy လောက်အောက် နေအောင် ထားလေ့ရှိတယ်၊ ဒါမှ burst တွေက တန်းရှည်ကြီး မဖြစ်သွားဘူး။",
      },
    },
    {
      kind: "problem",
      title: { en: "Past the limit", my: "Limit ကျော်သွားပြီ" },
      short: { en: "Overload", my: "Overload" },
      metrics: load([2600, "bad"], [5000, "bad"], [400, "warn"], [100, "bad"]),
      sceneState: { visible: [...queued], mode: "overload" },
      tags: [
        {
          anchor: "queue",
          tone: "bad",
          en: "+100 waiting every second",
          my: "တစ်စက္ကန့်ကို +၁၀၀ စောင့်",
        },
        {
          anchor: "users",
          tone: "bad",
          en: "timeouts after 5 s",
          my: "5 s ပြည့်ရင် timeout",
        },
      ],
      body: {
        en: [
          "A flash sale brings **500 requests/s**. The server can finish only 400, so every second another 100 requests join the line. The line never stops growing.",
          "Throughput stays stuck at 400, while latency climbs into **seconds**. Many requests time out after 5 s, sometimes after the server has already done their work: wasted capacity, and users who still got nothing.",
        ],
        my: [
          "Flash sale တစ်ခုကြောင့် တစ်စက္ကန့် **request ၅၀၀** ရောက်လာတယ်။ Server က ၄၀၀ ပဲ ပြီးနိုင်တော့ တစ်စက္ကန့်တိုင်း request ၁၀၀ က တန်းထဲ ထပ်ဝင်လာတယ်။ တန်းက ဘယ်တော့မှ ရှည်တာ မရပ်တော့ဘူး။",
          "Throughput က ၄၀၀ မှာပဲ ပိတ်မိနေပြီး latency က **စက္ကန့်** ချီ တက်သွားတယ်။ Request အများကြီးက 5 s ပြည့်လို့ timeout ဖြစ်ကုန်တယ် — တစ်ခါတလေ server က အလုပ်လုပ်ပြီးသွားမှ ဖြစ်တာ — capacity လည်း အလဟဿ၊ user ကလည်း ဘာမှ မရလိုက်ဘူး။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Past capacity, more traffic doesn't mean more throughput, only longer waits. And impatient clients that retry add even more traffic.",
        my: "Capacity ကျော်သွားရင် traffic များလေ throughput များလေ မဟုတ်တော့ဘူး၊ စောင့်ရတာပဲ ကြာလာတယ်။ စိတ်မရှည်တဲ့ client တွေ retry လုပ်တော့ traffic က ပိုတောင် များလာသေးတယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Traffic 360 → 500 requests/s",
          my: "Traffic တစ်စက္ကန့် ၃၆၀ → ၅၀၀",
        },
        {
          sign: "~",
          en: "Throughput stuck at 400",
          my: "Throughput က ၄၀၀ မှာ ပိတ်မိ",
        },
        {
          sign: "~",
          en: "P99 250 ms → 5 s (timeouts)",
          my: "P99 250 ms → 5 s (timeout)",
        },
      ],
    },
    {
      kind: "solution",
      title: {
        en: "Turn some away, fast",
        my: "တချို့ကို မြန်မြန် ပြန်လွှတ်",
      },
      short: { en: "Shed load", my: "Load shed" },
      metrics: load([60, "ok"], [140, "warn"], [400, "warn"], [98, "warn"]),
      sceneState: { visible: [...queued], mode: "shed" },
      tags: [
        {
          anchor: "queue",
          tone: "good",
          en: "at most 40 waiting",
          my: "အများဆုံး ၄၀ ပဲ စောင့်",
        },
        {
          anchor: "users",
          tone: "note",
          en: "100/s get a quick 503",
          my: "တစ်စက္ကန့် ၁၀၀ က 503 ချက်ချင်းရ",
        },
      ],
      body: {
        en: [
          "Cap the line. Let at most **40 requests** wait (about 100 ms of work). When it's full, answer new requests at once with **503 Service Unavailable** and a Retry-After header.",
          "Those 100 requests/s fail in a millisecond instead of after 5 s, and the 400 that get in are served in about 60 ms. The server spends its time only on requests someone is still waiting for.",
        ],
        my: [
          "တန်းကို အရှည် ကန့်သတ်လိုက်။ အများဆုံး **request ၄၀** ပဲ စောင့်ခွင့်ပေး (အလုပ် 100 ms စာလောက်)။ ပြည့်သွားရင် အသစ်ရောက်လာတာကို **503 Service Unavailable** နဲ့ Retry-After header ကို ချက်ချင်း ပြန်ပေးလိုက်။",
          "အဲ့ request တစ်စက္ကန့် ၁၀၀ က 5 s ကြာမှ fail မယ့်အစား millisecond တစ်ခုအတွင်း fail သွားတယ်၊ ဝင်ခွင့်ရတဲ့ ၄၀၀ ကတော့ 60 ms လောက်နဲ့ ပြီးတယ်။ Server က တစ်ယောက်ယောက် တကယ်စောင့်နေတဲ့ request တွေအတွက်ပဲ အချိန်သုံးတော့တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "This is load shedding. Failing fast is kinder than failing slowly: clients can retry later or fall back, and the server stays healthy.",
        my: "ဒါကို load shedding လို့ ခေါ်တယ်။ ဖြည်းဖြည်းချင်း fail တာထက် မြန်မြန် fail တာက ပိုကောင်းတယ် — client တွေ နောက်မှ retry လုပ်နိုင်တယ်၊ fallback သုံးနိုင်တယ်၊ server လည်း ကျန်းမာနေတယ်။",
      },
      changes: [
        { sign: "+", en: "Queue limit: 40", my: "Queue limit: ၄၀" },
        {
          sign: "+",
          en: "A quick 503 for the overflow",
          my: "ပိုလျှံတာတွေကို 503 ချက်ချင်း ပြန်",
        },
        { sign: "~", en: "P99 5 s → 140 ms", my: "P99 5 s → 140 ms" },
      ],
    },
    {
      kind: "solution",
      title: {
        en: "Make each request cheaper",
        my: "Request တစ်ခုချင်းကို ပေါ့ပါးအောင် လုပ်",
      },
      short: { en: "Less work", my: "အလုပ်လျှော့" },
      metrics: cached,
      sceneState: { visible: [...withCache], mode: "cheaper" },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "95% hits · ~1 ms",
          my: "95% hit · ~1 ms",
        },
        {
          anchor: "app",
          tone: "good",
          en: "20 ms → 8 ms of work",
          my: "အလုပ် 20 ms → 8 ms",
        },
      ],
      body: {
        en: [
          "Shedding protects the server, but it still turns customers away. The real fix is more capacity, and the cheapest capacity is **less work per request**.",
          "Most of the 20 ms went into rebuilding the same product data from the database. Cache it, and each request needs about **8 ms**. Eight workers can now finish **1,000 requests/s**: the sale's 500 fit with room to spare, and nobody is turned away.",
        ],
        my: [
          "Shedding က server ကို ကာကွယ်ပေးပေမဲ့ customer တွေကို ပြန်လွှတ်နေရတုန်းပဲ။ တကယ့်ဖြေရှင်းနည်းက capacity တိုးဖို့ပဲ၊ အသက်သာဆုံး capacity ကတော့ **request တစ်ခုချင်းရဲ့ အလုပ်ကို လျှော့တာ** ပဲ။",
          "20 ms ထဲက အများစုက database ကနေ product data တူတူကို ပြန်ဆောက်နေတာ။ အဲ့ဒါကို cache လုပ်လိုက်ရင် request တစ်ခုကို **8 ms** လောက်ပဲ လိုတော့တယ်။ အခု worker ၈ ခုက တစ်စက္ကန့် **request ၁,၀၀၀** ပြီးနိုင်ပြီ — sale က ၅၀၀ က နေရာအပိုနဲ့ ဆံ့သွားပြီး ဘယ်သူ့ကိုမှ ပြန်လွှတ်စရာ မလိုတော့ဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Cutting the work per request improves both numbers at once: each request is faster (latency), and each worker finishes more of them (throughput).",
        my: "Request တစ်ခုချင်းရဲ့ အလုပ်ကို လျှော့ရင် ဂဏန်းနှစ်ခုလုံး တပြိုင်နက် ကောင်းလာတယ် — request တစ်ခုချင်း မြန်လာတယ် (latency)၊ worker တစ်ခုက request ပိုများများ ပြီးနိုင်တယ် (throughput)။",
      },
      changes: [
        { sign: "+", en: "Cache", my: "Cache" },
        {
          sign: "~",
          en: "Work per request 20 ms → 8 ms",
          my: "Request တစ်ခုရဲ့ အလုပ် 20 ms → 8 ms",
        },
        {
          sign: "~",
          en: "Capacity 400 → 1,000 requests/s",
          my: "Capacity တစ်စက္ကန့် ၄၀၀ → ၁,၀၀၀",
        },
        {
          sign: "-",
          en: "Turning customers away",
          my: "Customer တွေကို ပြန်လွှတ်ရတာ",
        },
      ],
    },
    {
      kind: "problem",
      title: {
        en: "As slow as the slowest",
        my: "အနှေးဆုံးလောက်ပဲ မြန်တယ်",
      },
      short: { en: "Tail latency", my: "Tail latency" },
      metrics: load([12, "ok"], [80, "warn"], [500, "ok"], [55, "ok"]),
      sceneState: { visible: [...withCache], mode: "fanout" },
      tags: [
        {
          anchor: "db",
          tone: "note",
          en: "10 queries per page",
          my: "page တစ်ခုကို query ၁၀ ခု",
        },
      ],
      panel: {
        title: { en: "ONE PAGE, 10 QUERIES", my: "PAGE ၁ ခု၊ QUERY ၁၀ ခု" },
        lines: [
          {
            en: "each query: p50 2 ms · p99 50 ms",
            my: "query တစ်ခုစီ: p50 2 ms · p99 50 ms",
          },
          {
            en: "all 10 fast: 0.99¹⁰ ≈ 90%",
            my: "၁၀ ခုလုံး မြန်ဖို့: 0.99¹⁰ ≈ 90%",
          },
          {
            en: "1 page in 10 waits for a slow one",
            my: "page ၁၀ ခုမှာ ၁ ခုက အနှေးကို စောင့်ရ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The redesigned product page asks for 10 things in parallel: price, stock, reviews, recommendations… Each query usually takes **2 ms**, but 1 in 100 takes **50 ms** (a cache miss, a pause, a busy disk).",
          "The page can't finish until its slowest query does. With 10 queries, about **1 page in 10** waits for at least one slow one, so the page's p99 is far worse than any single query's.",
        ],
        my: [
          "Product page ဒီဇိုင်းအသစ်က အရာ ၁၀ ခုကို တပြိုင်နက် မေးတယ် — ဈေးနှုန်း၊ stock၊ review၊ recommendation… Query တစ်ခုက ပုံမှန်ဆို **2 ms** ပဲ ကြာပေမဲ့ ၁၀၀ မှာ ၁ ခုက **50 ms** ကြာတယ် (cache miss၊ pause တစ်ခု၊ disk အလုပ်ရှုပ်နေတာ)။",
          "Page က အနှေးဆုံး query ပြီးမှ ပြီးနိုင်တယ်။ Query ၁၀ ခုဆိုရင် **page ၁၀ ခုမှာ ၁ ခုလောက်** က အနှေးတစ်ခုခုကို စောင့်ရတယ် — ဒါကြောင့် page ရဲ့ p99 က query တစ်ခုချင်းရဲ့ p99 ထက် အများကြီး ဆိုးတယ်။",
        ],
      },
      callout: {
        kind: "next",
        en: "Averages hide this, so watch p99, not the mean. Hedged requests and deadlines, which trim the tail, are in the Timeouts & Retries lesson.",
        my: "ပျမ်းမျှက ဒါကို ဖုံးထားတယ်၊ ဒါကြောင့် mean ကို မကြည့်ဘဲ p99 ကို ကြည့်ပါ။ Tail ကို ဖြတ်ပေးတဲ့ hedged request နဲ့ deadline တွေကို Timeouts & Retries lesson မှာ ဆက်ကြည့်မယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "10 parallel queries per page",
          my: "Page တစ်ခုကို query ၁၀ ခု တပြိုင်နက်",
        },
        { sign: "~", en: "P99 30 ms → 80 ms", my: "P99 30 ms → 80 ms" },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Wait a little, do more",
        my: "နည်းနည်းစောင့်၊ ပိုများများ လုပ်နိုင်",
      },
      short: { en: "Batching", my: "Batching" },
      metrics: load([17, "ok"], [85, "warn"], [500, "ok"], [35, "ok"]),
      sceneState: { visible: [...withCache], mode: "batch" },
      tags: [
        {
          anchor: "db",
          tone: "good",
          en: "1 commit per ~5 writes",
          my: "write ~၅ ခုကို commit ၁ ခါ",
        },
        {
          anchor: "app",
          tone: "note",
          en: "writes wait ≤ 10 ms",
          my: "write တွေ ≤ 10 ms စောင့်",
        },
      ],
      body: {
        en: [
          "Every order also writes a row, and each write waits for its own commit to reach the disk. Instead, let each write wait up to **10 ms**, so the writes that arrive in that window share **one commit**. At 500 orders/s, that's about 5 writes per commit. This is batching (here, group commit).",
          "The database does a fifth of the commits and the server spends less time per order: busy drops from 55% to 35%, leaving room for much more traffic. The price: each write waits a little longer, so **p50 rises from 12 to 17 ms**.",
        ],
        my: [
          "Order တိုင်းက row တစ်ခု write လုပ်ရတယ်၊ write တစ်ခုချင်းက ကိုယ့် commit disk ပေါ်ရောက်တဲ့အထိ စောင့်ရတယ်။ အဲ့အစား write တစ်ခုစီကို **10 ms** အထိ စောင့်ခိုင်းပြီး အဲ့အတွင်း ရောက်လာတဲ့ write တွေကို **commit တစ်ခါတည်း** နဲ့ မျှလုပ်လိုက်။ တစ်စက္ကန့် order ၅၀၀ ဆိုတော့ commit တစ်ခါကို write ၅ ခုလောက်။ ဒါကို batching (ဒီမှာ group commit) လို့ ခေါ်တယ်။",
          "Database က commit ငါးပုံတစ်ပုံပဲ လုပ်ရတော့တယ်၊ server ကလည်း order တစ်ခုချင်းအတွက် အချိန် နည်းနည်းပဲ သုံးတော့ busy က 55% ကနေ 35% ကို ကျသွားပြီး traffic အများကြီး ထပ်ဆံ့နိုင်တယ်။ ပေးရတဲ့ အဖိုးကတော့ — write တစ်ခုချင်း နည်းနည်း ပိုစောင့်ရလို့ **p50 က 12 ms ကနေ 17 ms** ဖြစ်သွားတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Batching trades latency for throughput. It's the right call for background jobs and write-heavy paths, and a poor one where every millisecond of a click counts.",
        my: "Batching က latency ပေးပြီး throughput ယူတာပဲ။ Background job တွေ၊ write များတဲ့ လမ်းကြောင်းတွေအတွက် မှန်တယ်၊ click တစ်ချက်ရဲ့ millisecond တိုင်း အရေးကြီးတဲ့နေရာမှာတော့ သိပ်မသင့်ဘူး။",
      },
      changes: [
        {
          sign: "+",
          en: "Group commit, up to 10 ms",
          my: "Group commit၊ အများဆုံး 10 ms",
        },
        {
          sign: "~",
          en: "Server busy 55% → 35%",
          my: "Server busy 55% → 35%",
        },
        { sign: "~", en: "P50 12 ms → 17 ms", my: "P50 12 ms → 17 ms" },
      ],
    },
    {
      kind: "recap",
      title: { en: "Latency and throughput", my: "Latency နဲ့ Throughput" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: load([17, "ok"], [85, "warn"], [500, "ok"], [35, "ok"]),
      sceneState: { visible: [...withCache], mode: "cheaper" },
      panel: {
        title: { en: "RULES OF THUMB", my: "မှတ်ထားစရာ" },
        lines: [
          {
            en: "in flight = throughput × latency",
            my: "အထဲမှာ ရှိနေတာ = throughput × latency",
          },
          {
            en: "wait ≈ busy ÷ (1 − busy) × work",
            my: "စောင့်ချိန် ≈ busy ÷ (1 − busy) × အလုပ်ချိန်",
          },
          {
            en: "keep peak busy under ~70%",
            my: "peak busy ကို ~70% အောက်မှာ ထား",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Two numbers, and what moves them:",
          {
            list: [
              "**Latency** is how long one request takes; **throughput** is how many finish each second.",
              "**Little's law**: in flight = throughput × latency. Use it to find capacity and to size pools.",
              "**Queues** make busy servers slow: the wait explodes as you approach 100%. Keep headroom.",
              "Past capacity, **shed load** quickly rather than letting everyone time out.",
              "**Less work per request** improves both numbers; **batching** trades latency for throughput.",
              "**Watch the tail**: a page that fans out is only as fast as its slowest call.",
            ],
          },
        ],
        my: [
          "ဂဏန်း နှစ်ခုနဲ့ သူတို့ကို ပြောင်းစေတဲ့ အရာတွေ —",
          {
            list: [
              "**Latency** က request တစ်ခု ဘယ်လောက်ကြာလဲ၊ **throughput** က တစ်စက္ကန့်မှာ ဘယ်နှစ်ခု ပြီးလဲ။",
              "**Little's law** — အထဲမှာ ရှိနေတာ = throughput × latency။ Capacity ရှာဖို့နဲ့ pool size တွက်ဖို့ သုံးပါ။",
              "**Queue** တွေကြောင့် အလုပ်များတဲ့ server က နှေးလာတယ် — 100% နားကပ်လေ စောင့်ချိန် ပေါက်ကွဲလေ။ Headroom ချန်ထားပါ။",
              "Capacity ကျော်ရင် လူတိုင်း timeout ဖြစ်အောင် မထားနဲ့၊ **load ကို မြန်မြန် shed** လုပ်ပါ။",
              "**Request တစ်ခုချင်းရဲ့ အလုပ် လျှော့ရင်** ဂဏန်းနှစ်ခုလုံး ကောင်းလာတယ်၊ **batching** က latency ပေးပြီး throughput ယူတယ်။",
              "**Tail ကို ကြည့်ပါ** — fan-out လုပ်တဲ့ page က အနှေးဆုံး call လောက်ပဲ မြန်တယ်။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next lesson: Napkin Math, estimating traffic, storage and servers before you build anything.",
        my: "နောက် lesson — Napkin Math — ဘာမှ မဆောက်ခင် traffic၊ storage နဲ့ server ဘယ်လောက်လိုလဲ အကြမ်းဖျင်း တွက်နည်း။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A service handles 200 requests/s and each takes 50 ms. By Little's law, how many are in flight on average?",
        my: "Service တစ်ခုက တစ်စက္ကန့် request 200 ကိုင်ပြီး တစ်ခုချင်း 50 ms ကြာတယ်။ Little's law အရ ပျမ်းမျှ in flight ဘယ်နှခု ရှိလဲ?",
      },
      choices: [
        { en: "4", my: "4" },
        { en: "250", my: "250" },
        { en: "10", my: "10" },
        { en: "10,000", my: "10,000" },
      ],
      answer: 2,
      why: {
        en: "In flight = throughput × latency = 200/s × 0.05 s = 10. Use it to size worker pools and connection pools.",
        my: "In flight = throughput × latency = 200/s × 0.05 s = 10။ Worker pool နဲ့ connection pool size သတ်မှတ်ဖို့ သုံးပါ။",
      },
    },
    {
      prompt: {
        en: "A server at 60% busy is fine. Why does it get much slower at 95%?",
        my: "60% busy ဆိုရင် server က အဆင်ပြေတယ်။ 95% မှာ ဘာလို့ အများကြီး နှေးသွားလဲ?",
      },
      choices: [
        { en: "The CPU overheats", my: "CPU အပူလွန်လို့" },
        { en: "It doesn't; latency stays flat", my: "မနှေးဘူး၊ latency အတူတူပဲ" },
        { en: "Requests get bigger", my: "Request တွေ ပိုကြီးလာလို့" },
        {
          en: "Queues form and the wait grows explosively near 100%",
          my: "Queue ဖြစ်လာပြီး 100% နားမှာ စောင့်ချိန် ပေါက်ကွဲသလို တက်လို့",
        },
      ],
      answer: 3,
      why: {
        en: "Near full utilisation, any burst has to wait behind others, and the waiting time climbs steeply. Keep headroom.",
        my: "အပြည့်နီးပါး သုံးနေရင် burst တိုင်း တခြားတွေနောက်မှာ စောင့်ရပြီး စောင့်ချိန် မတ်မတ် တက်တယ်။ Headroom ချန်ထားပါ။",
      },
    },
    {
      prompt: {
        en: "A page calls 20 services in parallel; each is slow 1% of the time. Roughly how often is the page slow?",
        my: "Page တစ်ခုက service 20 ကို တစ်ပြိုင်နက် ခေါ်တယ်၊ တစ်ခုချင်း 1% အချိန် နှေးတယ်။ Page က ဘယ်လောက် ခဏခဏ နှေးလဲ?",
      },
      choices: [
        { en: "1% of the time", my: "1%" },
        { en: "Always", my: "အမြဲ" },
        { en: "Never", my: "ဘယ်တော့မှ" },
        { en: "About 18% of the time", my: "18% လောက်" },
      ],
      answer: 3,
      why: {
        en: "The page waits for the slowest call: 1 − 0.99²⁰ ≈ 18%. Fan-out makes the tail everyone's problem.",
        my: "Page က အနှေးဆုံး call ကို စောင့်တယ် — 1 − 0.99²⁰ ≈ 18%။ Fan-out က tail ကို လူတိုင်းရဲ့ ပြဿနာ ဖြစ်စေတယ်။",
      },
    },
  ],
} satisfies LessonInput;
