import type { LessonInput } from "@/lib/content/schema";

/**
 * Caching: 13 steps, ported from reference/caching-prototype.html.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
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
    {
      unlockAtStep: 7,
      en: "Stale data, invalidation and eviction",
      my: "Data ဟောင်း၊ invalidation နဲ့ eviction",
    },
    {
      unlockAtStep: 11,
      en: "Stampedes, missing keys and cache layers",
      my: "Stampede၊ မရှိတဲ့ key တွေနဲ့ cache layer များ",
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
      short: {
        en: "DB overload",
        my: "DB ဝန်ပို",
      },
      metrics: [
        {
          id: "p95",
          value: 450,
          unit: "ms",
          health: "bad",
        },
        {
          id: "hitRate",
          value: 0,
          unit: "%",
          health: "bad",
        },
        {
          id: "dbCpu",
          value: 92,
          unit: "%",
          health: "bad",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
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
      short: {
        en: "Same reads",
        my: "Read တူတူ",
      },
      metrics: [
        {
          id: "p95",
          value: 450,
          unit: "ms",
          health: "bad",
        },
        {
          id: "hitRate",
          value: 0,
          unit: "%",
          health: "bad",
        },
        {
          id: "dbCpu",
          value: 92,
          unit: "%",
          health: "bad",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
      ],
      sceneState: {
        visible: ["users", "app", "db"],
        mode: "nocache",
        extras: users,
      },
      panel: {
        title: {
          en: "WHO READS WHAT",
          my: "ဘယ်သူ ဘာဖတ်လဲ",
        },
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
      title: {
        en: "Put a cache in front",
        my: "ရှေ့မှာ cache တစ်ခု ထားလိုက်",
      },
      short: {
        en: "Add cache",
        my: "Cache ထည့်",
      },
      metrics: [
        {
          id: "p95",
          value: 60,
          unit: "ms",
          health: "ok",
        },
        {
          id: "hitRate",
          value: 80,
          unit: "%",
          health: "warn",
        },
        {
          id: "dbCpu",
          value: 25,
          unit: "%",
          health: "ok",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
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
        {
          sign: "+",
          en: "Cache",
          my: "Cache",
        },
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
      title: {
        en: "Hit rate is everything",
        my: "Hit rate က အရေးအကြီးဆုံး",
      },
      short: {
        en: "Hit rate",
        my: "Hit rate",
      },
      metrics: [
        {
          id: "p95",
          value: 25,
          unit: "ms",
          health: "ok",
        },
        {
          id: "hitRate",
          value: 95,
          unit: "%",
          health: "ok",
        },
        {
          id: "dbCpu",
          value: 8,
          unit: "%",
          health: "ok",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "cache",
        hitRate: 0.95,
        extras: users,
      },
      panel: {
        title: {
          en: "AVERAGE READ TIME",
          my: "ပျမ်းမျှ READ ကြာချိန်",
        },
        lines: [
          {
            en: "cache hit  ≈ 1 ms",
          },
          {
            en: "database   ≈ 20 ms",
          },
          {
            en: "80% hits:  0.8×1 + 0.2×20  = 4.8 ms",
          },
          {
            en: "95% hits: 0.95×1 + 0.05×20 = 2 ms",
            highlight: true,
          },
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
        {
          sign: "~",
          en: "Hit rate 80% → 95%",
          my: "Hit rate 80% → 95%",
        },
        {
          sign: "~",
          en: "Database CPU 25% → 8%",
          my: "Database CPU 25% → 8%",
        },
      ],
    },
    {
      kind: "problem",
      title: {
        en: "The price changed. The cache didn’t.",
        my: "ဈေးပြောင်းသွားပြီ၊ cache က မပြောင်းဘူး",
      },
      short: {
        en: "Stale",
        my: "Data ဟောင်း",
      },
      metrics: [
        {
          id: "p95",
          value: 25,
          unit: "ms",
          health: "ok",
        },
        {
          id: "hitRate",
          value: 95,
          unit: "%",
          health: "ok",
        },
        {
          id: "dbCpu",
          value: 8,
          unit: "%",
          health: "ok",
        },
        {
          id: "data",
          value: "stale",
          health: "bad",
        },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "stale",
        hitRate: 1,
        extras: users,
      },
      tags: [
        {
          anchor: "cache",
          tone: "bad",
          en: "price: $20 · stale",
          my: "ဈေး: $20 · ဟောင်း",
        },
        {
          anchor: "db",
          tone: "good",
          en: "price: $25",
          my: "ဈေး: $25",
        },
        {
          anchor: "users",
          tone: "bad",
          en: "users see $20",
          my: "user တွေ မြင်တာ $20",
        },
      ],
      body: {
        en: [
          "An admin changes a price from $20 to $25. The database has the new price, but the cache still holds the old copy — and that is what users see.",
          "A cache is a **second copy** of the truth. Keeping the copies in sync is the hard part of caching.",
        ],
        my: [
          "Admin က ဈေးကို $20 ကနေ $25 ပြောင်းလိုက်တယ်။ Database မှာ ဈေးအသစ် ရောက်ပြီ၊ ဒါပေမဲ့ cache ထဲမှာ copy အဟောင်း ကျန်နေသေးလို့ user တွေက ဈေးအဟောင်းကိုပဲ မြင်နေရတယ်။",
          "Cache ဆိုတာ အမှန်တရားရဲ့ **ဒုတိယ copy** ပဲ။ Copy တွေကို တစ်ပြေးညီ (sync) ဖြစ်အောင် ထိန်းရတာက caching ရဲ့ အခက်ဆုံးအပိုင်းပဲ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "“There are only two hard things in computer science: cache invalidation and naming things.” — Phil Karlton",
        my: "“Computer science မှာ ခက်တာ နှစ်ခုပဲ ရှိတယ် — cache invalidation နဲ့ နာမည်ပေးတာ။” — Phil Karlton",
      },
      changes: [
        {
          sign: "~",
          en: "Database: price $20 → $25",
          my: "Database: ဈေး $20 → $25",
        },
        {
          sign: "-",
          en: "Cache still says $20",
          my: "Cache မှာ $20 ပဲ ရှိနေသေး",
        },
      ],
    },
    {
      kind: "solution",
      title: {
        en: "Invalidate on write, expire with a TTL",
        my: "Write လုပ်တိုင်း ဖျက်၊ TTL နဲ့ သက်တမ်းကန့်သတ်",
      },
      short: {
        en: "Invalidate",
        my: "Invalidate",
      },
      metrics: [
        {
          id: "p95",
          value: 26,
          unit: "ms",
          health: "ok",
        },
        {
          id: "hitRate",
          value: 94,
          unit: "%",
          health: "ok",
        },
        {
          id: "dbCpu",
          value: 9,
          unit: "%",
          health: "ok",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "invalidate",
        hitRate: 0.94,
        extras: users,
      },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "price: $25 · TTL 60 s",
          my: "ဈေး: $25 · TTL 60 s",
        },
        {
          anchor: "db",
          tone: "good",
          en: "price: $25",
          my: "ဈေး: $25",
        },
        {
          anchor: "users",
          tone: "good",
          en: "users see $25",
          my: "user တွေ မြင်တာ $25",
        },
      ],
      body: {
        en: [
          "When data changes, the server writes to the database and **deletes** the cached copy (red rings). The next read misses and loads the fresh value.",
          "As a safety net, give every entry a **TTL** (time to live). Even if an invalidation is lost, stale data disappears within a minute.",
          "Why delete instead of overwrite? Two writes racing each other can leave the older value in the cache. Deleting is always safe — the next read reloads the truth.",
        ],
        my: [
          "Data ပြောင်းရင် server က database ကို write လုပ်ပြီး cache ထဲက copy ကို **ဖျက်**လိုက်တယ် (အနီရောင် ကွင်း)။ နောက် read က miss ဖြစ်ပြီး တန်ဖိုးအသစ်ကို ယူလာတယ်။",
          "အရန်အနေနဲ့ entry တိုင်းကို **TTL** (time to live) ပေးထား။ Invalidation တစ်ခုခု လွတ်သွားရင်တောင် data ဟောင်းက တစ်မိနစ်အတွင်း ပျောက်သွားမယ်။",
          "ဘာလို့ overwrite မလုပ်ဘဲ ဖျက်တာလဲ? Write နှစ်ခု ပြိုင်ဖြစ်ရင် တန်ဖိုးအဟောင်းက cache ထဲ ကျန်ခဲ့နိုင်တယ်။ ဖျက်တာက အမြဲ safe ဖြစ်တယ် — နောက် read က အမှန်ကို ပြန်ယူလာမှာမို့လို့။",
        ],
      },
      callout: {
        kind: "good",
        en: "Pick a TTL by asking how stale is acceptable: seconds for price and stock, hours for a product description.",
        my: "“ဘယ်လောက်ဟောင်းရင် လက်ခံနိုင်လဲ” မေးပြီး TTL ရွေးပါ — ဈေး၊ stock ဆို စက္ကန့်ပိုင်း၊ product description ဆို နာရီပိုင်း။",
      },
      changes: [
        {
          sign: "+",
          en: "Writes delete the cached copy",
          my: "Write တိုင်း cache copy ကို ဖျက်",
        },
        {
          sign: "+",
          en: "TTL: 60 s",
          my: "TTL: 60 s",
        },
        {
          sign: "~",
          en: "Users see $25",
          my: "User တွေ $25 ကို မြင်ရပြီ",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Memory runs out",
        my: "Memory ပြည့်သွားတယ်",
      },
      short: {
        en: "Eviction",
        my: "Eviction",
      },
      metrics: [
        {
          id: "p95",
          value: 30,
          unit: "ms",
          health: "ok",
        },
        {
          id: "hitRate",
          value: 92,
          unit: "%",
          health: "ok",
        },
        {
          id: "dbCpu",
          value: 12,
          unit: "%",
          health: "ok",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "evict",
        hitRate: 0.92,
        extras: users,
      },
      tags: [
        {
          anchor: "cache",
          tone: "note",
          en: "memory full",
          my: "memory ပြည့်ပြီ",
        },
        {
          anchor: "users",
          tone: "good",
          en: "users see $25",
          my: "user တွေ မြင်တာ $25",
        },
      ],
      panel: {
        title: {
          en: "LEAST RECENTLY USED",
          my: "နောက်ဆုံးသုံးတာ အကြာဆုံး (LRU)",
        },
        lines: [
          {
            en: "product:42    used 1 s ago",
            my: "product:42    1 s အရင်က သုံး",
          },
          {
            en: "product:7     used 4 s ago",
            my: "product:7     4 s အရင်က သုံး",
          },
          {
            en: "product:913   used 2 min ago",
            my: "product:913   2 မိနစ်အရင်က",
          },
          {
            en: "evict product:5 · unused 3 h",
            my: "ထုတ်မယ် product:5 · 3 နာရီ မသုံး",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The cache can’t hold everything — memory is expensive. When it is full, something must leave to make room.",
          "The common rule is **LRU**: evict whatever was used least recently. Hot items stay; the long tail rotates through.",
          "The main alternative, **LFU**, evicts the least frequently used entry — better when a burst of one-off reads would otherwise push out the real favourites.",
        ],
        my: [
          "Cache က အကုန်မသိမ်းနိုင်ဘူး — memory က ဈေးကြီးတယ်။ ပြည့်သွားရင် နေရာလွတ်ဖို့ တစ်ခုခုကို ထုတ်ပစ်ရမယ်။",
          "အသုံးများတဲ့ စည်းမျဉ်းက **LRU** — နောက်ဆုံးသုံးခဲ့တာ အကြာဆုံး entry ကို ထုတ်တယ်။ Hot item တွေ ကျန်နေပြီး long tail က အလှည့်ကျ ဝင်ထွက်နေတယ်။",
          "နောက်တစ်နည်း **LFU** က အသုံးနည်းဆုံး entry ကို ထုတ်တယ် — တစ်ခါသုံး read တွေ အများကြီး ဝင်လာပြီး တကယ်လူကြိုက်တာတွေကို တွန်းထုတ်မှာ စိုးရင် ပိုကောင်းတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "A cache only needs to hold the hot set. 10% of the data can easily serve 90% of reads.",
        my: "Cache က hot set ကိုပဲ သိမ်းဖို့ လိုတယ်။ Data 10% နဲ့ read 90% ကို အလွယ်တကူ ဖြေပေးနိုင်တယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Cache full",
          my: "Cache ပြည့်ပြီ",
        },
        {
          sign: "~",
          en: "Least recently used entries evicted",
          my: "LRU entry တွေကို ထုတ်ပစ်",
        },
        {
          sign: "~",
          en: "Hit rate 94% → 92%",
          my: "Hit rate 94% → 92%",
        },
      ],
    },
    {
      kind: "problem",
      title: {
        en: "Case: the cache stampede",
        my: "Case: cache stampede",
      },
      short: {
        en: "Stampede",
        my: "Stampede",
      },
      metrics: [
        {
          id: "p95",
          value: 1300,
          unit: "ms",
          health: "bad",
        },
        {
          id: "hitRate",
          value: 45,
          unit: "%",
          health: "bad",
        },
        {
          id: "dbCpu",
          value: 100,
          unit: "%",
          health: "bad",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "stampede",
        hitRate: 0.5,
        extras: users,
      },
      tags: [
        {
          anchor: "cache",
          tone: "bad",
          en: "home page · expired",
          my: "home page · သက်တမ်းကုန်",
        },
        {
          anchor: "db",
          tone: "bad",
          en: "2,000 identical queries",
          my: "query တူတူ ၂,၀၀၀",
        },
        {
          anchor: "users",
          tone: "note",
          en: "everyone opens the home page",
          my: "လူတိုင်း home page ဖွင့်နေ",
        },
      ],
      body: {
        en: [
          "The home page is the hottest key in the cache — 2,000 reads a second. Its TTL runs out. In that instant, every one of those requests misses and goes to the database for the same answer.",
          "The database, used to 8% load, is hit by a wall of identical queries and stalls. This is a **cache stampede**, also called a thundering herd.",
        ],
        my: [
          "Home page က cache ထဲက အပူဆုံး key — တစ်စက္ကန့်ကို read ၂,၀၀၀။ သူ့ TTL ကုန်သွားတယ်။ အဲ့ခဏမှာပဲ request အားလုံး miss ဖြစ်ပြီး အဖြေတူတူအတွက် database ဆီ တပြိုင်နက် ပြေးကုန်တယ်။",
          "8% load ပဲ နေကျ database ကို query တူတူတွေ နံရံလို ဝင်တိုက်လို့ ရပ်သွားတယ်။ ဒါကို **cache stampede** (thundering herd) လို့ ခေါ်တယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "The more popular a key, the more dangerous its expiry.",
        my: "Key လူကြိုက်များလေ၊ expire ဖြစ်တာ အန္တရာယ်များလေပဲ။",
      },
      changes: [
        {
          sign: "-",
          en: "Hot key “home page” expires",
          my: "Hot key “home page” expire ဖြစ်",
        },
        {
          sign: "+",
          en: "2,000 simultaneous misses",
          my: "Miss ၂,၀၀၀ တပြိုင်နက်",
        },
        {
          sign: "~",
          en: "Database CPU 8% → 100%",
          my: "Database CPU 8% → 100%",
        },
      ],
    },
    {
      kind: "solution",
      title: {
        en: "Let one request refill it",
        my: "Request တစ်ခုတည်းကိုပဲ ပြန်ဖြည့်ခိုင်း",
      },
      short: {
        en: "One fetch",
        my: "တစ်ခါပဲ fetch",
      },
      metrics: [
        {
          id: "p95",
          value: 28,
          unit: "ms",
          health: "ok",
        },
        {
          id: "hitRate",
          value: 94,
          unit: "%",
          health: "ok",
        },
        {
          id: "dbCpu",
          value: 9,
          unit: "%",
          health: "ok",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "coalesce",
        hitRate: 0.94,
        extras: users,
      },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "home page · refreshed early",
          my: "home page · စောစော refresh",
        },
        {
          anchor: "db",
          tone: "good",
          en: "1 query per expiry",
          my: "expire တစ်ခါ query တစ်ခု",
        },
        {
          anchor: "app",
          tone: "note",
          en: "others wait a few ms",
          my: "ကျန်သူတွေ ms အနည်းငယ် စောင့်",
        },
      ],
      body: {
        en: [
          "Fix it with **request coalescing**: the first miss takes a short lock and fetches from the database, while everyone else waits a few milliseconds for that single result.",
          "Add two more habits: refresh hot keys a little **before** they expire, and add random **jitter** to TTLs so many keys don’t expire at the same moment.",
        ],
        my: [
          "**Request coalescing** နဲ့ ဖြေရှင်းမယ် — ပထမ miss က lock ခဏယူပြီး database ကနေ fetch လုပ်တယ်၊ ကျန်တဲ့သူတွေက အဲ့ result တစ်ခုတည်းကို millisecond အနည်းငယ် စောင့်တယ်။",
          "နောက်ထပ် အလေ့အကျင့် နှစ်ခု — hot key တွေကို expire မဖြစ်**ခင်** နည်းနည်းစောပြီး refresh လုပ်၊ key တွေ တပြိုင်နက် expire မဖြစ်အောင် TTL ကို random **jitter** ထည့်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Libraries call this “single-flight”. CDNs do the same at the edge (“request collapsing”).",
        my: "Library တွေက ဒါကို “single-flight” လို့ ခေါ်တယ်။ CDN တွေကလည်း edge မှာ ဒီလိုပဲ လုပ်တယ် (“request collapsing”)။",
      },
      changes: [
        {
          sign: "+",
          en: "One fetch per expired key",
          my: "Expire ဖြစ်တဲ့ key တစ်ခုကို fetch တစ်ခါပဲ",
        },
        {
          sign: "+",
          en: "Early refresh + TTL jitter",
          my: "စောစော refresh + TTL jitter",
        },
        {
          sign: "~",
          en: "Database CPU 100% → 9%",
          my: "Database CPU 100% → 9%",
        },
      ],
    },
    {
      kind: "problem",
      title: {
        en: "Case: asking for what isn’t there",
        my: "Case: မရှိတာကို လာမေးနေတယ်",
      },
      short: {
        en: "Missing keys",
        my: "မရှိတဲ့ key",
      },
      metrics: [
        {
          id: "p95",
          value: 520,
          unit: "ms",
          health: "bad",
        },
        {
          id: "hitRate",
          value: 50,
          unit: "%",
          health: "bad",
        },
        {
          id: "dbCpu",
          value: 85,
          unit: "%",
          health: "bad",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "crawl",
        hitRate: 0.95,
        crawler: true,
        extras: users,
      },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "0 rows found",
          my: "row ၀ ခု တွေ့",
        },
        {
          anchor: "cache",
          tone: "note",
          en: "nothing to cache",
          my: "cache လုပ်စရာ မရှိ",
        },
        {
          anchor: "users",
          tone: "note",
          en: "real users + a crawler guessing IDs",
          my: "user အစစ် + ID ခန့်မှန်းနေတဲ့ crawler",
        },
      ],
      body: {
        en: [
          "A crawler — or an attacker — requests product IDs that don’t exist: /product/99900017, …18, …19. Each one misses the cache, reaches the database, finds nothing, and so leaves nothing to cache.",
          "Every such request is a guaranteed miss, however often it repeats. The cache gives zero protection. This is **cache penetration**.",
        ],
        my: [
          "Crawler (ဒါမှမဟုတ် attacker) တစ်ခုက မရှိတဲ့ product ID တွေကို လာတောင်းတယ် — /product/99900017, …18, …19။ တစ်ခုချင်းစီ cache မှာ miss ဖြစ်၊ database ရောက်၊ ဘာမှမတွေ့၊ ဒါကြောင့် cache လုပ်စရာလည်း ဘာမှ မကျန်ဘူး။",
          "ဒီလို request တိုင်းက ဘယ်နှစ်ခါ ထပ်လာလာ miss ဖြစ်မှာ သေချာတယ်။ Cache က ဘာမှ ကာကွယ်မပေးနိုင်ဘူး။ ဒါကို **cache penetration** လို့ ခေါ်တယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Cache-aside only remembers answers. “No such row” is an answer too — forget to store it and you pay for it every time.",
        my: "Cache-aside က အဖြေတွေကိုပဲ မှတ်ထားတယ်။ “ဒီ row မရှိဘူး” ဆိုတာလည်း အဖြေတစ်ခုပဲ — မသိမ်းထားရင် အကြိမ်တိုင်း ပေးဆပ်ရမယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Requests for IDs that don’t exist",
          my: "မရှိတဲ့ ID တွေအတွက် request",
        },
        {
          sign: "~",
          en: "Half of all reads now miss",
          my: "Read တစ်ဝက် miss ဖြစ်နေ",
        },
        {
          sign: "~",
          en: "Database CPU 9% → 85%",
          my: "Database CPU 9% → 85%",
        },
      ],
    },
    {
      kind: "solution",
      title: {
        en: "Remember the “no” as well",
        my: "“မရှိဘူး” ဆိုတာကိုလည်း မှတ်ထား",
      },
      short: {
        en: "Bloom filter",
        my: "Bloom filter",
      },
      metrics: [
        {
          id: "p95",
          value: 28,
          unit: "ms",
          health: "ok",
        },
        {
          id: "hitRate",
          value: 95,
          unit: "%",
          health: "ok",
        },
        {
          id: "dbCpu",
          value: 9,
          unit: "%",
          health: "ok",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "bloom",
        hitRate: 0.95,
        crawler: true,
        extras: users,
      },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "“not found” · TTL 30 s",
          my: "“မတွေ့” · TTL 30 s",
        },
        {
          anchor: "free",
          at: [330, 282],
          tone: "good",
          en: "bloom filter",
          my: "bloom filter",
        },
        {
          anchor: "users",
          tone: "note",
          en: "real users + a crawler guessing IDs",
          my: "user အစစ် + ID ခန့်မှန်းနေတဲ့ crawler",
        },
      ],
      panel: {
        title: {
          en: "BLOOM FILTER · 12 M IDS IN 15 MB",
          my: "BLOOM FILTER · ID ၁၂ သန်း / 15 MB",
        },
        lines: [
          {
            en: "is product:99900017 real?",
            my: "product:99900017 တကယ်ရှိလား?",
          },
          {
            en: "“definitely not” → 404, no lookup",
            my: "“လုံးဝမရှိ” → 404၊ ဘာမှမရှာ",
            highlight: true,
          },
          {
            en: "“probably yes” → cache, then DB",
            my: "“ရှိနိုင်တယ်” → cache၊ ပြီးမှ DB",
          },
          {
            en: "never wrong about a “no”",
            my: "“မရှိ” လို့ပြောရင် ဘယ်တော့မှ မမှား",
          },
        ],
      },
      body: {
        en: [
          "First fix: **negative caching**. Store “not found” in the cache with a short TTL, so a repeated request for the same missing ID stops at the cache.",
          "But a crawler rarely repeats itself. For that, keep a **Bloom filter** of every real ID in the server’s memory: a compact bit set that answers “definitely not” or “probably yes” in microseconds. Impossible IDs get a 404 without touching the cache or the database.",
        ],
        my: [
          "ပထမနည်း — **negative caching**။ “not found” ကိုလည်း TTL တိုတိုနဲ့ cache ထဲ သိမ်းထား၊ ဒါဆို မရှိတဲ့ ID တူတူကို ထပ်မေးရင် cache မှာတင် ရပ်သွားမယ်။",
          "ဒါပေမဲ့ crawler က ID တူတူ ထပ်မမေးတတ်ဘူး။ အဲ့အတွက် server memory ထဲမှာ ID အစစ်အားလုံးရဲ့ **Bloom filter** ထားပါ — “လုံးဝမရှိဘူး” ဒါမှမဟုတ် “ရှိနိုင်တယ်” ကို microsecond အတွင်း ဖြေပေးတဲ့ bit set သေးသေးလေး။ မဖြစ်နိုင်တဲ့ ID တွေက cache နဲ့ database ကို မထိဘဲ 404 ရသွားမယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "A Bloom filter never says “no” to a key that exists; it occasionally says “maybe” to one that doesn’t. A 1% false-positive rate costs only about 10 bits per key.",
        my: "Bloom filter က ရှိတဲ့ key ကို “မရှိဘူး” လို့ ဘယ်တော့မှ မပြောဘူး၊ မရှိတဲ့ key ကို တခါတလေ “ရှိနိုင်တယ်” လို့ ပြောတတ်တယ်။ False positive 1% အတွက် key တစ်ခုကို 10 bits လောက်ပဲ ကုန်တယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Cache “not found” · TTL 30 s",
          my: "“မတွေ့” ကို cache · TTL 30 s",
        },
        {
          sign: "+",
          en: "Bloom filter of real IDs on the server",
          my: "Server ပေါ်မှာ ID အစစ်တွေရဲ့ Bloom filter",
        },
        {
          sign: "~",
          en: "Database CPU 85% → 9%",
          my: "Database CPU 85% → 9%",
        },
      ],
    },
    {
      kind: "insight",
      title: {
        en: "Caches everywhere",
        my: "Cache တွေ နေရာတိုင်းမှာ",
      },
      short: {
        en: "Layers",
        my: "Layers",
      },
      metrics: [
        {
          id: "p95",
          value: 25,
          unit: "ms",
          health: "ok",
        },
        {
          id: "hitRate",
          value: 95,
          unit: "%",
          health: "ok",
        },
        {
          id: "dbCpu",
          value: 8,
          unit: "%",
          health: "ok",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "cache",
        hitRate: 0.95,
        extras: users,
      },
      tags: [
        {
          anchor: "users",
          tone: "good",
          en: "users see $25",
          my: "user တွေ မြင်တာ $25",
        },
      ],
      panel: {
        title: {
          en: "WHERE A READ CAN STOP",
          my: "READ တစ်ခု ဘယ်မှာ ရပ်နိုင်လဲ",
        },
        lines: [
          {
            en: "browser cache      0 ms · per user",
            my: "browser cache      0 ms · user တစ်ယောက်ချင်း",
          },
          {
            en: "CDN edge          ~10 ms · per city",
            my: "CDN edge          ~10 ms · မြို့အလိုက်",
          },
          {
            en: "in-process memory ~0 ms · per server",
            my: "in-process memory ~0 ms · server အလိုက်",
          },
          {
            en: "shared cache      ~1 ms",
            highlight: true,
          },
          {
            en: "database          ~20 ms",
          },
        ],
      },
      body: {
        en: [
          "The cache we built is just one layer. A request may be answered by the browser cache, a CDN, an in-process cache on the server, a shared cache like Redis, or the database’s own memory.",
          "The closer to the user, the faster and cheaper the hit — and the harder it is to invalidate.",
        ],
        my: [
          "ကျွန်တော်တို့ ဆောက်ခဲ့တဲ့ cache က layer အများကြီးထဲက တစ်ခုပဲ။ Request တစ်ခုကို browser cache၊ CDN၊ server ထဲက in-process cache၊ Redis လို shared cache၊ ဒါမှမဟုတ် database ရဲ့ ကိုယ်ပိုင် memory က ဖြေပေးနိုင်တယ်။",
          "User နဲ့ နီးလေ hit က မြန်ပြီး သက်သာလေ — ဒါပေမဲ့ invalidate လုပ်ရ ခက်လေပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Much of “making it fast” is deciding what to cache, where, and for how long.",
        my: "“မြန်အောင်လုပ်တယ်” ဆိုတာ အများစုက ဘာကို၊ ဘယ်မှာ၊ ဘယ်လောက်ကြာကြာ cache လုပ်မလဲ ဆုံးဖြတ်တာပဲ။",
      },
    },
    {
      kind: "recap",
      title: {
        en: "Recap",
        my: "အနှစ်ချုပ်",
      },
      short: {
        en: "Recap",
        my: "အနှစ်ချုပ်",
      },
      metrics: [
        {
          id: "p95",
          value: 25,
          unit: "ms",
          health: "ok",
        },
        {
          id: "hitRate",
          value: 95,
          unit: "%",
          health: "ok",
        },
        {
          id: "dbCpu",
          value: 8,
          unit: "%",
          health: "ok",
        },
        {
          id: "data",
          value: "fresh",
          health: "ok",
        },
      ],
      sceneState: {
        visible: ["users", "app", "cache", "db"],
        mode: "cache",
        hitRate: 0.95,
        extras: users,
      },
      tags: [
        {
          anchor: "users",
          tone: "good",
          en: "users see $25",
          my: "user တွေ မြင်တာ $25",
        },
      ],
      body: {
        en: [
          {
            list: [
              "Cache answers that are read often and change rarely.",
              "Cache-aside: check the cache, fall back to the database, then fill the cache.",
              "Hit rate drives both speed and database load.",
              "Plan for staleness: invalidate on write, add a TTL, evict with LRU.",
              "Protect hot keys from stampedes: one fetch, early refresh, jittered TTLs.",
              "Cache “not found” too, and screen impossible keys with a Bloom filter.",
            ],
          },
        ],
        my: [
          {
            list: [
              "ခဏခဏ ဖတ်ပြီး ခဏခဏ မပြောင်းတဲ့ အဖြေတွေကို cache လုပ်ပါ။",
              "Cache-aside — cache ကို အရင်စစ်၊ မရှိရင် database ကဖတ်၊ ပြီးရင် cache ထဲ ဖြည့်။",
              "Hit rate က speed ရော database load ကိုပါ ဆုံးဖြတ်တယ်။",
              "Data ဟောင်းအတွက် ကြိုစီစဉ်ပါ — write တိုင်း invalidate၊ TTL ထည့်၊ LRU နဲ့ evict။",
              "Hot key တွေကို stampede ကနေ ကာကွယ် — fetch တစ်ခါပဲ၊ စောစော refresh၊ TTL jitter။",
              "“မတွေ့” ကိုလည်း cache လုပ်ပြီး မဖြစ်နိုင်တဲ့ key တွေကို Bloom filter နဲ့ စစ်ထုတ်ပါ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Content Delivery — caching files on servers spread around the world, close to your users.",
        my: "Content Delivery (CDN) — ကမ္ဘာအနှံ့ user တွေနဲ့ နီးတဲ့ server တွေမှာ file တွေကို cache လုပ်ခြင်း။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A cache has a 90% hit rate. What share of reads still reach the database?",
        my: "Cache hit rate 90% ရှိတယ်။ Read ဘယ်နှစ်ရာခိုင်နှုန်း database ဆီ ရောက်နေသေးလဲ?",
      },
      choices: [
        { en: "90%", my: "90%" },
        { en: "10%", my: "10%" },
        { en: "None", my: "တစ်ခုမှ မရောက်" },
        { en: "It depends on the TTL", my: "TTL ပေါ် မူတည်တယ်" },
      ],
      answer: 1,
      why: {
        en: "Every miss goes to the database: 100% − 90% = 10%. Going from 90% to 99% cuts database reads tenfold, which is why hit rate is everything.",
        my: "Miss တိုင်း database ဆီ သွားတယ် — 100% − 90% = 10%။ 90% ကနေ 99% ကို တက်ရင် database read ဆယ်ဆ လျော့တယ်၊ ဒါကြောင့် hit rate က အရေးအကြီးဆုံးပဲ။",
      },
    },
    {
      prompt: {
        en: "A product's price changes in the database. What stops the cache serving the old price for hours?",
        my: "Database ထဲမှာ product ဈေးနှုန်း ပြောင်းသွားတယ်။ Cache က ဈေးဟောင်းကို နာရီချီ မပေးအောင် ဘာက တားလဲ?",
      },
      choices: [
        { en: "A bigger cache", my: "Cache ပိုကြီးကြီး" },
        {
          en: "Deleting the cache key on write, with a TTL as a safety net",
          my: "Write လုပ်တဲ့အခါ cache key ကို ဖျက်ပြီး TTL ကို အရန်အဖြစ် ထား",
        },
        { en: "Reading from the cache twice", my: "Cache ကနေ နှစ်ခါ ဖတ်" },
        { en: "Turning the cache off at night", my: "ညဘက် cache ပိတ်" },
      ],
      answer: 1,
      why: {
        en: "Invalidate on write removes the stale copy at once; the TTL catches anything a missed invalidation leaves behind.",
        my: "Write မှာ invalidate လုပ်တော့ copy ဟောင်းက ချက်ချင်း ပျောက်တယ်၊ invalidate လွတ်သွားတာ ရှိရင် TTL က နောက်ဆုံးမှာ ဖမ်းပေးတယ်။",
      },
    },
    {
      prompt: {
        en: "A hot key expires and 5,000 requests miss at the same moment. What prevents the stampede?",
        my: "Hot key တစ်ခု expire ဖြစ်ပြီး request 5,000 တစ်ပြိုင်နက် miss ဖြစ်တယ်။ Stampede ကို ဘာက ကာကွယ်လဲ?",
      },
      choices: [
        {
          en: "Let one request refill the key while the rest wait or get the old value",
          my: "Request တစ်ခုကပဲ key ကို ပြန်ဖြည့်၊ ကျန်တာတွေ စောင့် ဒါမှမဟုတ် value ဟောင်း ယူ",
        },
        { en: "Shorter TTLs", my: "TTL ပိုတို" },
        { en: "More app servers", my: "App server ပိုများ" },
        {
          en: "Write to the cache before the database",
          my: "Database မတိုင်ခင် cache ကို အရင် ရေး",
        },
      ],
      answer: 0,
      why: {
        en: "A lock or single-flight refill means one database query instead of 5,000. Shorter TTLs would make stampedes more frequent, not less.",
        my: "Lock ဒါမှမဟုတ် single-flight refill ဆိုရင် database query 5,000 မဟုတ်ဘဲ တစ်ခါပဲ။ TTL ပိုတိုရင် stampede ပိုခဏခဏ ဖြစ်မယ်၊ နည်းမလာဘူး။",
      },
    },
  ],
} satisfies LessonInput;
