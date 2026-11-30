import type { LessonInput } from "@/lib/content/schema";

/**
 * Caching. Seeded with the prototype's first four steps (Task 5);
 * Task 8 ports the rest from reference/caching-prototype.html.
 */
const users = { users: 20000 };

export default {
  slug: "caching",
  section: "scaling",
  order: 4,
  minutes: 14,
  level: "beginner",
  title: { en: "Caching", my: "Caching" },
  summary: {
    en: "Keep the most-requested answers somewhere far faster than the database.",
    my: "လူအများဆုံး မေးတဲ့ အဖြေတွေကို database ထက် အများကြီး ပိုမြန်တဲ့နေရာမှာ သိမ်းထားခြင်း။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Why the same reads overload a database",
      my: "read တူတူတွေက database ကို ဘာကြောင့် ဝန်ပိစေလဲ",
    },
    {
      unlockAtStep: 3,
      en: "The cache-aside pattern",
      my: "Cache-aside pattern",
    },
    {
      unlockAtStep: 4,
      en: "Why hit rate matters so much",
      my: "Hit rate ဘာလို့ အရမ်းအရေးကြီးလဲ",
    },
  ],
  scene: { nodes: ["users", "app", "cache", "db", "crawler"] },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Every page hits the database",
        my: "Page တိုင်းက database ကို တိုက်ရိုက်မေးနေတယ်",
      },
      short: { en: "DB overload", my: "DB ဝန်ပို" },
      metrics: [
        { id: "p95", value: 450, unit: "ms", health: "bad" },
        { id: "hitRate", value: 0, unit: "%", health: "bad" },
        { id: "dbCpu", value: 92, unit: "%", health: "bad" },
        { id: "data", value: "fresh", health: "ok" },
      ],
      sceneState: {
        visible: ["users", "app", "db"],
        mode: "nocache",
        extras: users,
      },
      body: {
        en: [
          "Your shop is getting popular. Every product page asks the database for the same details — name, price, photos — and the database is now running at **92% CPU**.",
          "Requests wait in line, and the slowest 5% of pages (p95) take almost half a second.",
        ],
        my: [
          "ဆိုင်က လူကြိုက်များလာပြီ။ Product page တစ်ခုဖွင့်တိုင်း နာမည်၊ ဈေးနှုန်း၊ ပုံ စတဲ့ data တူတူတွေကို database ဆီ ထပ်ခါထပ်ခါ မေးနေရတယ်။ အခု database CPU **92%** ထိ တက်နေပြီ။",
          "Request တွေ တန်းစီစောင့်ရလို့ အနှေးဆုံး 5% (p95) က တစ်စက္ကန့်ရဲ့ တစ်ဝက်နီးပါး ကြာနေတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Databases are usually the hardest piece to scale, because they own the data. Spare them every bit of work they don’t need to do.",
        my: "Database ကို scale လုပ်ရတာ အခက်ဆုံးပဲ — data အစစ်ကို သူကိုင်ထားလို့။ မလိုအပ်တဲ့ အလုပ်တွေကနေ သူ့ကို ကာကွယ်ပေးရမယ်။",
      },
    },
    {
      kind: "insight",
      title: {
        en: "The same few things, over and over",
        my: "အတူတူ data နည်းနည်းကိုပဲ ထပ်ခါထပ်ခါ",
      },
      short: { en: "Same reads", my: "Read တူတူ" },
      metrics: [
        { id: "p95", value: 450, unit: "ms", health: "bad" },
        { id: "hitRate", value: 0, unit: "%", health: "bad" },
        { id: "dbCpu", value: 92, unit: "%", health: "bad" },
        { id: "data", value: "fresh", health: "ok" },
      ],
      sceneState: {
        visible: ["users", "app", "db"],
        mode: "nocache",
        extras: users,
      },
      panel: {
        title: { en: "WHO READS WHAT", my: "ဘယ်သူ ဘာဖတ်လဲ" },
        lines: [
          {
            en: "top 1% of products  → 60% of reads",
            my: "product ထိပ်ဆုံး 1%  → read 60%",
          },
          {
            en: "top 10% of products → 90% of reads",
            my: "product ထိပ်ဆုံး 10% → read 90%",
            highlight: true,
          },
          {
            en: "the same rows, read again and again",
            my: "row တူတူကို ထပ်ခါထပ်ခါ ဖတ်နေတာ",
          },
        ],
      },
      body: {
        en: [
          "Look at what is actually being read: a handful of popular products make up most of the traffic. The database rebuilds the same answers thousands of times a minute.",
          "Data that is **read often** but **changes rarely** is the perfect thing to keep somewhere closer and faster.",
        ],
        my: [
          "တကယ်ဖတ်နေတာတွေကို ကြည့်လိုက်ရင် လူကြိုက်များတဲ့ product အနည်းငယ်ကပဲ traffic အများစုကို ယူထားတယ်။ Database က တစ်မိနစ်ကို အဖြေတူတူကို အကြိမ်ထောင်ချီ ပြန်တွက်နေရတယ်။",
          "**ခဏခဏ ဖတ်**ပြီး **ခဏခဏ မပြောင်း**တဲ့ data က ပိုနီးပြီး ပိုမြန်တဲ့နေရာမှာ သိမ်းထားဖို့ အကောင်းဆုံးပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Most real workloads are skewed like this: a few hot items, and a long tail that is rarely read.",
        my: "လက်တွေ့ system အများစုက ဒီလိုပဲ — hot item နည်းနည်းနဲ့ ခဏခဏ မဖတ်တဲ့ long tail အရှည်ကြီး ရှိတယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "Put a cache in front", my: "ရှေ့မှာ cache တစ်ခု ထားလိုက်" },
      short: { en: "Add cache", my: "Cache ထည့်" },
      metrics: [
        { id: "p95", value: 60, unit: "ms", health: "ok" },
        { id: "hitRate", value: 80, unit: "%", health: "warn" },
        { id: "dbCpu", value: 25, unit: "%", health: "ok" },
        { id: "data", value: "fresh", health: "ok" },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "cache",
        hitRate: 0.8,
        extras: users,
      },
      body: {
        en: [
          "Add an in-memory cache such as Redis or Memcached. The server checks it first: a **hit** comes back in about a millisecond.",
          "On a **miss** (amber), the server reads from the database, then saves a copy in the cache for next time. This is the **cache-aside** pattern.",
        ],
        my: [
          "Redis သို့မဟုတ် Memcached လို in-memory cache တစ်ခု ထည့်လိုက်။ Server က cache ကို အရင်စစ်တယ် — **hit** ဖြစ်ရင် 1 millisecond လောက်နဲ့ ပြန်ရတယ်။",
          "**Miss** ဖြစ်ရင် (ဝါရောင်) database ကနေ ဖတ်ပြီး နောက်တစ်ခါအတွက် cache ထဲ copy တစ်ခု သိမ်းထားတယ်။ ဒါကို **cache-aside** pattern လို့ ခေါ်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "A cache lookup is one key read from memory: no query planner, no joins, no disk. It is commonly 10–100× faster than the query it replaces.",
        my: "Cache lookup ဆိုတာ memory ထဲက key တစ်ခု ယူတာပဲ — query plan မရှိ၊ join မရှိ၊ disk မရှိ။ ပုံမှန် query ထက် ၁၀ ဆကနေ ၁၀၀ ဆအထိ ပိုမြန်တယ်။",
      },
      changes: [
        { sign: "+", en: "Cache", my: "Cache" },
        {
          sign: "~",
          en: "80% of reads served from memory",
          my: "Read 80% ကို memory က ဖြေပေး",
        },
        {
          sign: "~",
          en: "Database CPU 92% → 25%",
          my: "Database CPU 92% → 25%",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Hit rate is everything", my: "Hit rate က အရေးအကြီးဆုံး" },
      short: { en: "Hit rate", my: "Hit rate" },
      metrics: [
        { id: "p95", value: 25, unit: "ms", health: "ok" },
        { id: "hitRate", value: 95, unit: "%", health: "ok" },
        { id: "dbCpu", value: 8, unit: "%", health: "ok" },
        { id: "data", value: "fresh", health: "ok" },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "cache",
        hitRate: 0.95,
        extras: users,
      },
      panel: {
        title: { en: "AVERAGE READ TIME", my: "ပျမ်းမျှ READ ကြာချိန်" },
        lines: [
          { en: "cache hit  ≈ 1 ms" },
          { en: "database   ≈ 20 ms" },
          { en: "80% hits:  0.8×1 + 0.2×20  = 4.8 ms" },
          { en: "95% hits: 0.95×1 + 0.05×20 = 2 ms", highlight: true },
        ],
      },
      body: {
        en: [
          "The share of reads the cache answers is the **hit rate**. Misses are so much slower that small changes in hit rate make a big difference.",
          "Going from 80% to 95% hits more than halves the average read time and cuts database load by three quarters.",
        ],
        my: [
          "Cache က ဖြေပေးနိုင်တဲ့ read ရာခိုင်နှုန်းကို **hit rate** လို့ခေါ်တယ်။ Miss က အရမ်းနှေးလို့ hit rate နည်းနည်းပြောင်းတာနဲ့တောင် ကွာခြားချက် ကြီးတယ်။",
          "80% ကနေ 95% ကို တက်လိုက်ရင် ပျမ်းမျှ read time တစ်ဝက်ကျော် လျော့သွားပြီး database load လေးပုံသုံးပုံ လျော့သွားတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Raise hit rate by caching the right data, giving the cache enough memory, and keeping entries long enough to be reused.",
        my: "မှန်တဲ့ data ကို cache လုပ်၊ cache ကို memory လုံလောက်အောင်ပေး၊ ပြန်သုံးလို့ရလောက်အောင် entry တွေကို ကြာကြာထားရင် hit rate တက်တယ်။",
      },
      changes: [
        { sign: "~", en: "Hit rate 80% → 95%", my: "Hit rate 80% → 95%" },
        { sign: "~", en: "Database CPU 25% → 8%", my: "Database CPU 25% → 8%" },
      ],
    },
  ],
} satisfies LessonInput;
