import type { LessonInput } from "@/lib/content/schema";

/**
 * Design a URL shortener end to end: requirements and estimates, the API,
 * short codes from ID blocks, the link store, cached redirects, click
 * analytics through a queue, and redirects answered at the edge.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

/** Peak requests and redirect latency: "?" until known. */
function tiles(rps?: number, p95?: number): Metrics {
  return [
    rps === undefined
      ? { id: "peakRps", value: "unknown" }
      : { id: "peakRps", value: rps, unit: "req/s" },
    p95 === undefined
      ? { id: "p95", value: "unknown" }
      : { id: "p95", value: p95, unit: "ms" },
  ];
}

const writes = ["users", "lb", "app", "db"] as const;
const core = ["users", "lb", "app", "cache", "db", "svc"] as const;
const crowd = { users: 1000000 };

export default {
  slug: "url-shortener",
  section: "whole-systems",
  order: 2,
  minutes: 12,
  level: "intermediate",
  title: {
    en: "Design a URL Shortener",
    my: "URL Shortener ဒီဇိုင်းဆွဲမယ်",
  },
  summary: {
    en: "A classic design, end to end: estimates, short codes from ID blocks, a key-value link store, cached redirects, click analytics and the edge.",
    my: "ဂန္တဝင် design တစ်ခုကို အစအဆုံး — estimate၊ ID block ကနေ short code၊ key-value link store၊ cache လုပ်ထားတဲ့ redirect၊ click analytics နဲ့ edge။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Estimating a read-heavy system",
      my: "Read များတဲ့ system ကို estimate လုပ်နည်း",
    },
    {
      unlockAtStep: 5,
      en: "Short codes without collisions",
      my: "မထပ်တဲ့ short code ထုတ်နည်း",
    },
    {
      unlockAtStep: 7,
      en: "Serving redirects from a cache",
      my: "Redirect တွေကို cache ကနေ ပေးနည်း",
    },
    {
      unlockAtStep: 8,
      en: "Counting clicks off the hot path",
      my: "Click တွေကို hot path အပြင်မှာ ရေတွက်နည်း",
    },
    {
      unlockAtStep: 9,
      en: "Redirects at the edge, and abuse",
      my: "Edge မှာ redirect နဲ့ abuse",
    },
  ],
  scene: {
    nodes: [
      "users",
      "cdn",
      "lb",
      "app",
      "cache",
      "db",
      "svc",
      "queue",
      "worker",
    ],
    layout: {
      users: { x: 90, y: 322 },
      cdn: { x: 255, y: 345 },
      lb: { x: 215, y: 210 },
      app: { x: 360, y: 145 },
      cache: { x: 370, y: 35, tag: { x: 110, y: 5 } },
      db: { x: 530, y: 105 },
      svc: { x: 565, y: 225, tag: { x: -10, y: 95 } },
      queue: { x: 430, y: 295 },
      worker: { x: 575, y: 345 },
    },
    panel: "top-left",
    names: {
      app: { en: "Shortener", my: "Shortener" },
      cache: { en: "Hot links", my: "Hot links" },
      db: { en: "links db", my: "links db" },
      svc: { en: "ID ranges", my: "ID ranges" },
      queue: { en: "clicks", my: "clicks" },
      worker: { en: "Analytics", my: "Analytics" },
    },
    legend: {
      handshake: { en: "encode code", my: "code ပြောင်း" },
      lookup: { en: "ID block", my: "ID block" },
      fill: { en: "write / click event", my: "write / click event" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Long links, short links", my: "Link ရှည်၊ link တို" },
      short: { en: "The problem", my: "ပြဿနာ" },
      metrics: tiles(),
      sceneState: { visible: [...writes], mode: "shortcreate", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "sho.rt/aZ3k9Qx → the long URL",
          my: "sho.rt/aZ3k9Qx → URL အရှည်",
        },
      ],
      body: {
        en: [
          "A URL shortener turns a long, ugly link into a short one like **sho.rt/aZ3k9Qx**. Anyone who opens the short link is redirected to the original. It looks trivial: a table with two columns.",
          "But a popular shortener stores billions of links and serves thousands of redirects a second, from all over the world, for years. It's the classic first design problem because every lesson so far shows up in it.",
        ],
        my: [
          "URL shortener က ရှည်ပြီး ရုပ်ဆိုးတဲ့ link ကို **sho.rt/aZ3k9Qx** လို တိုတိုလေး ပြောင်းပေးတယ်။ Short link ကို ဖွင့်တဲ့သူ မှန်သမျှ မူရင်းဆီ redirect ဖြစ်သွားတယ်။ ကြည့်ရတာ ရိုးရိုးလေးပဲ — column နှစ်ခုပါ table တစ်ခု။",
          "ဒါပေမဲ့ လူကြိုက်များတဲ့ shortener က link ဘီလီယံချီ သိမ်းပြီး ကမ္ဘာအနှံ့ကနေ တစ်စက္ကန့် redirect ထောင်ချီကို နှစ်နဲ့ချီ ပေးရတယ်။ အခုထိ lesson တိုင်းက ဒီထဲ ပါလာလို့ ပထမဆုံး design ပြဿနာ အဖြစ် နာမည်ကြီးတာ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Follow the path from the last lesson: requirements, estimates, API, data, then boxes.",
        my: "ပြီးခဲ့တဲ့ lesson က လမ်းအတိုင်း လိုက်ပါ — requirement၊ estimate၊ API၊ data၊ ပြီးမှ box။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Requirements and estimates",
        my: "Requirement နဲ့ estimate",
      },
      short: { en: "Estimates", my: "Estimate" },
      metrics: tiles(10000),
      sceneState: { visible: [...writes], mode: "shortcreate", extras: crowd },
      panel: {
        title: { en: "NAPKIN MATH", my: "NAPKIN MATH" },
        lines: [
          {
            en: "100 M new links/month ≈ 40/s",
            my: "တစ်လ link အသစ် 100 M ≈ 40/s",
          },
          {
            en: "reads 100× writes → peak ~10,000/s",
            my: "read = write × 100 → peak ~10,000/s",
          },
          {
            en: "500 B × 6 B links (5 yrs) ≈ 3 TB",
            my: "500 B × link 6 B (၅ နှစ်) ≈ 3 TB",
          },
          {
            en: "redirects must be fast and never break",
            my: "redirect က မြန်ရမယ်၊ ဘယ်တော့မှ မကျိုးရ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**Functional**: create a short link for a URL, optionally with a custom alias and an expiry; redirect anyone who opens it; show the owner a click count. **Non-functional**: redirects are fast and always work, and codes are short and hard to guess.",
          "The estimate shapes everything. About **40 new links a second**, but each is opened around a hundred times, so redirects peak near **10,000 a second**. Five years of links fit in about **3 TB**. A very read-heavy system with small, simple records.",
        ],
        my: [
          "**Functional** — URL တစ်ခုအတွက် short link ဖန်တီး၊ စိတ်ကြိုက် alias နဲ့ expiry ထည့်နိုင်၊ ဖွင့်တဲ့သူ မှန်သမျှကို redirect၊ owner ကို click အရေအတွက် ပြ။ **Non-functional** — redirect တွေ မြန်ပြီး အမြဲ အလုပ်လုပ်ရမယ်၊ code တွေ တိုပြီး ခန့်မှန်းရ ခက်ရမယ်။",
          "Estimate က အားလုံးကို ပုံဖော်တယ်။ တစ်စက္ကန့် **link အသစ် ၄၀** လောက်ပဲ၊ ဒါပေမဲ့ တစ်ခုချင်းကို အကြိမ် တစ်ရာလောက် ဖွင့်ကြတော့ redirect တွေက peak မှာ **တစ်စက္ကန့် ၁၀,၀၀၀** နား ရောက်တယ်။ ငါးနှစ်စာ link တွေက **3 TB** လောက်ထဲ ဆံ့တယ်။ Record သေးသေး ရိုးရိုးလေးတွေနဲ့ read အရမ်းများတဲ့ system။",
        ],
      },
      callout: {
        kind: "good",
        en: "A 100:1 read:write ratio says: make reads cheap, keep writes simple and safe.",
        my: "Read:write ratio 100:1 က ပြောနေတာ — read တွေကို ဈေးပေါ်အောင်လုပ်၊ write တွေကို ရိုးရှင်းပြီး လုံခြုံအောင် ထား။",
      },
    },
    {
      kind: "technique",
      title: { en: "The API", my: "API" },
      short: { en: "API", my: "API" },
      metrics: tiles(10000),
      sceneState: { visible: [...writes], mode: "shortcreate", extras: crowd },
      panel: {
        title: { en: "API", my: "API" },
        lines: [
          { en: "POST /links {url, alias?, expiresAt?}" },
          { en: '  → 201 {code: "aZ3k9Qx"}' },
          { en: "GET  /:code → 302 Location: …", highlight: true },
          { en: "GET  /links/:code/stats" },
        ],
      },
      body: {
        en: [
          "Three calls cover it. **POST /links** creates a code. **GET /:code** is the redirect: it answers with a 3xx status and a Location header, and the browser follows it. **GET /links/:code/stats** shows the owner their clicks.",
          "Which 3xx matters. **301 Moved Permanently** lets browsers cache the redirect, so repeat visits never reach you: cheap, but you can't count them or change the target. **302 Found** sends every visit through you, which is what analytics needs.",
        ],
        my: [
          "Call သုံးခုနဲ့ လုံလောက်တယ်။ **POST /links** က code ဖန်တီးတယ်။ **GET /:code** က redirect — 3xx status နဲ့ Location header ပြန်ပေးပြီး browser က လိုက်သွားတယ်။ **GET /links/:code/stats** က owner ကို သူ့ click တွေ ပြတယ်။",
          "ဘယ် 3xx လဲ ဆိုတာ အရေးကြီးတယ်။ **301 Moved Permanently** ဆိုရင် browser တွေက redirect ကို cache လုပ်တော့ ထပ်လာတဲ့ visit တွေ ကိုယ့်ဆီ မရောက်တော့ဘူး — ဈေးပေါ်တယ်၊ ဒါပေမဲ့ ရေတွက်လို့ မရ၊ target ပြောင်းလို့ မရ။ **302 Found** ဆိုရင် visit တိုင်း ကိုယ့်ကို ဖြတ်တယ် — analytics လိုတာ အဲ့ဒါပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "301 trades control for cost; 302 keeps control. Most shorteners with analytics use 302.",
        my: "301 က control ကို cost နဲ့ လဲတယ်၊ 302 က control ကို ထိန်းထားတယ်။ Analytics ပါတဲ့ shortener အများစုက 302 သုံးတယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Making short codes", my: "Short code ထုတ်နည်း" },
      short: { en: "Codes", my: "Code" },
      metrics: tiles(10000),
      sceneState: { visible: [...writes], mode: "shortcreate", extras: crowd },
      panel: {
        title: { en: "BASE62", my: "BASE62" },
        lines: [
          { en: "alphabet: 0-9 a-z A-Z (62)" },
          { en: "7 chars: 62⁷ ≈ 3.5 trillion" },
          { en: 'id 125 → "21"   id 10⁹ → "15FTGg"' },
          {
            en: "hash + truncate → collisions",
            my: "hash + ဖြတ် → ထပ်တတ်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Codes use **base62**: digits plus lower and upper case letters. Seven characters give 62⁷, about **3.5 trillion** codes: hundreds of years at our rate.",
          "One way is to hash the long URL and keep the first seven characters. But truncated hashes **collide**, so every create must check and retry. The simpler way: give each link a **unique number** and encode it in base62. Unique numbers make unique codes, with no checking.",
        ],
        my: [
          "Code တွေက **base62** သုံးတယ် — ဂဏန်းတွေနဲ့ စာလုံး အသေး အကြီး။ စာလုံး ခုနစ်လုံးက 62⁷၊ **code ၃.၅ ထရီလီယံ** လောက် ရတယ် — ငါတို့ rate နဲ့ဆို နှစ်ရာချီ။",
          "နည်းတစ်ခုက URL အရှည်ကို hash လုပ်ပြီး ရှေ့ ခုနစ်လုံး ယူတာ။ ဒါပေမဲ့ ဖြတ်ထားတဲ့ hash တွေ **ထပ်တတ်** တော့ create တိုင်း စစ်ပြီး retry လုပ်ရတယ်။ ပိုရိုးရှင်းတဲ့ နည်း — link တစ်ခုချင်းကို **unique number** တစ်ခု ပေးပြီး base62 နဲ့ encode လုပ်။ Number မထပ်ရင် code လည်း မထပ်ဘူး၊ စစ်စရာ မလို။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Sequential numbers make guessable codes. Shuffle the ID's bits with a reversible mix before encoding, so neighbours look unrelated.",
        my: "အစဉ်လိုက် number တွေက ခန့်မှန်းလို့ရတဲ့ code ဖြစ်စေတယ်။ Encode မလုပ်ခင် ID ရဲ့ bit တွေကို ပြန်ဖြေလို့ရတဲ့ နည်းနဲ့ ရောမွှေပါ၊ ဘေးချင်းကပ် code တွေ ဆက်စပ်မှု မရှိသလို မြင်ရအောင်။",
      },
    },
    {
      kind: "solution",
      title: { en: "IDs in blocks", my: "ID ကို block လိုက်" },
      short: { en: "ID blocks", my: "ID block" },
      metrics: tiles(10000),
      sceneState: {
        visible: ["users", "lb", "app", "db", "svc"],
        mode: "shortcreate",
        extras: crowd,
      },
      tags: [
        {
          anchor: "svc",
          tone: "good",
          en: "next block: 4,210,000–4,219,999",
          my: "နောက် block: 4,210,000–4,219,999",
        },
      ],
      body: {
        en: [
          "Where do unique numbers come from, across many servers? One shared counter is a bottleneck and a single point of failure. Instead, a small **range service** hands each server a **block of 10,000 IDs** at a time.",
          "Each server then counts through its block in memory: no network call per link. When it runs low, it fetches the next block. If a server crashes, the rest of its block is skipped. Gaps don't matter; duplicates would.",
        ],
        my: [
          "Server အများကြီးမှာ unique number တွေ ဘယ်က လာမလဲ? Shared counter တစ်ခုတည်းက bottleneck ဖြစ်ပြီး single point of failure လည်း ဖြစ်တယ်။ အဲ့အစား **range service** သေးသေးလေးက server တစ်ခုချင်းကို တစ်ခါမှာ **ID 10,000 ပါ block** တစ်ခု ပေးတယ်။",
          "ပြီးရင် server တစ်ခုချင်းက သူ့ block ထဲမှာ memory ထဲကနေ ရေတွက်သွားတယ် — link တစ်ခုချင်းအတွက် network call မလို။ ကုန်ခါနီးရင် နောက် block တစ်ခု ယူတယ်။ Server crash ဖြစ်ရင် သူ့ block ကျန်တာ ကျော်သွားမယ်။ ကွက်လပ် ဖြစ်တာ ကိစ္စမရှိ၊ ထပ်တာ ကိစ္စရှိတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "This is the Unique IDs lesson in practice: one network call per 10,000 links instead of one per link.",
        my: "ဒါ Unique ID lesson ကို လက်တွေ့ သုံးတာပဲ — link တစ်ခုချင်းအတွက် network call တစ်ခါ မဟုတ်ဘဲ link 10,000 တစ်ခါ။",
      },
      changes: [{ sign: "+", en: "ID range service", my: "ID range service" }],
    },
    {
      kind: "technique",
      title: { en: "Storing the links", my: "Link တွေ သိမ်းနည်း" },
      short: { en: "Data", my: "Data" },
      metrics: tiles(10000),
      sceneState: {
        visible: ["users", "lb", "app", "db", "svc"],
        mode: "shortcreate",
        extras: crowd,
      },
      panel: {
        title: { en: "links", my: "links" },
        lines: [
          { en: "code (key)  → long_url" },
          { en: "owner_id, created_at, expires_at" },
          {
            en: "one lookup by key, no joins",
            my: "key နဲ့ lookup တစ်ခါ၊ join မရှိ",
            highlight: true,
          },
          {
            en: "3 TB → shard by code",
            my: "3 TB → code နဲ့ shard",
          },
        ],
      },
      body: {
        en: [
          "Every redirect is one lookup by code, and links are never joined to anything. That's a perfect fit for a **key-value store**, or a relational table with the code as primary key. Either works; the access pattern is what matters.",
          "At 3 TB and growing, the data won't fit comfortably on one machine. **Shard by code**: codes are spread evenly, so load is too, and every lookup goes straight to one shard. Replicate each shard so a lost machine loses no links.",
        ],
        my: [
          "Redirect တိုင်းက code နဲ့ lookup တစ်ခါပဲ၊ link တွေကို ဘာနဲ့မှ join မလုပ်ဘူး။ ဒါ **key-value store** နဲ့ အံဝင်ခွင်ကျပဲ၊ ဒါမှမဟုတ် code ကို primary key လုပ်ထားတဲ့ relational table။ နှစ်ခုလုံး ရတယ် — access pattern က အရေးကြီးတာ။",
          "3 TB ရှိပြီး ကြီးလာနေတော့ data က machine တစ်လုံးထဲ သက်သက်သာသာ မဆံ့တော့ဘူး။ **Code နဲ့ shard** လုပ်ပါ — code တွေ ညီညီ ပြန့်နေတော့ load လည်း ညီတယ်၊ lookup တိုင်း shard တစ်ခုဆီ တန်းသွားတယ်။ Machine တစ်လုံး ပျောက်ရင် link မပျောက်အောင် shard တစ်ခုချင်းကို replicate လုပ်ပါ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Custom aliases share the same key space: insert only if the key is absent, and tell the user if it's taken.",
        my: "စိတ်ကြိုက် alias တွေက key space တူတူကို သုံးတယ် — key မရှိမှ insert လုပ်ပြီး ယူပြီးသားဆိုရင် user ကို ပြောပါ။",
      },
    },
    {
      kind: "solution",
      title: { en: "Redirects from a cache", my: "Cache ကနေ redirect" },
      short: { en: "Cache", my: "Cache" },
      metrics: tiles(10000, 8),
      sceneState: {
        visible: [...core],
        mode: "redirect",
        hitRate: 0.95,
        extras: crowd,
      },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "95% of redirects end here",
          my: "redirect ရဲ့ 95% ဒီမှာ ပြီး",
        },
      ],
      body: {
        en: [
          "Clicks follow a power law: a small share of links get most of the traffic, especially fresh ones. Put a **cache** in front of the store and around **95% of redirects** never touch the database.",
          "On a miss, read the store and fill the cache (cache-aside). Links rarely change, so entries can live for hours. When one is edited or deleted, delete the cache key too.",
        ],
        my: [
          "Click တွေက power law အတိုင်း — link နည်းနည်းလေးက traffic အများစုကို ရတယ်၊ အထူးသဖြင့် အသစ်တွေ။ Store ရှေ့မှာ **cache** ထားရင် **redirect ရဲ့ 95%** လောက်က database ကို ဘယ်တော့မှ မထိဘူး။",
          "Miss ဖြစ်ရင် store ကနေ ဖတ်ပြီး cache ကို ဖြည့် (cache-aside)။ Link တွေ ပြောင်းခဲတော့ entry တွေ နာရီနဲ့ချီ နေနိုင်တယ်။ တစ်ခုကို ပြင်တာ ဖျက်တာ လုပ်ရင် cache key ကိုလည်း ဖျက်ပါ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Cache unknown codes too, briefly. Otherwise someone guessing random codes sends every guess to the database.",
        my: "မရှိတဲ့ code တွေကိုလည်း ခဏ cache လုပ်ပါ။ မဟုတ်ရင် code တွေ လျှောက်ခန့်မှန်းတဲ့သူက ခန့်မှန်းချက် တိုင်းကို database ဆီ ပို့နေမယ်။",
      },
      changes: [{ sign: "+", en: "Cache of hot links", my: "Hot link cache" }],
    },
    {
      kind: "technique",
      title: { en: "Counting clicks", my: "Click ရေတွက်" },
      short: { en: "Analytics", my: "Analytics" },
      metrics: tiles(10000, 8),
      sceneState: {
        visible: [...core, "queue", "worker"],
        mode: "clicks",
        hitRate: 0.95,
        extras: crowd,
      },
      tags: [
        {
          anchor: "worker",
          tone: "note",
          en: "batches counts every few seconds",
          my: "စက္ကန့် အနည်းငယ်တိုင်း count တွေ စုရေး",
        },
      ],
      body: {
        en: [
          "Owners want click counts, by day, country and referrer. Writing a counter row on every redirect would put 10,000 writes a second on the database, inside the redirect.",
          "Instead, the redirect drops a small **click event on a queue** and answers at once. An **analytics worker** reads events, sums them in memory, and writes totals every few seconds. Redirects stay fast; if analytics falls behind, only the counts lag.",
        ],
        my: [
          "Owner တွေက click အရေအတွက်ကို ရက်၊ နိုင်ငံ၊ referrer အလိုက် လိုချင်တယ်။ Redirect တိုင်းမှာ counter row ရေးရင် redirect ထဲမှာပဲ database ပေါ် တစ်စက္ကန့် write ၁၀,၀၀၀ တင်မိမယ်။",
          "အဲ့အစား redirect က **click event** သေးသေးလေးကို **queue** ပေါ် ချပြီး ချက်ချင်း ပြန်ဖြေတယ်။ **Analytics worker** က event တွေ ဖတ်၊ memory ထဲ ပေါင်းပြီး စက္ကန့် အနည်းငယ်တိုင်း စုစုပေါင်းကို ရေးတယ်။ Redirect တွေ မြန်နေဆဲ၊ analytics နောက်ကျရင် count တွေပဲ နောက်ကျမယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Keep only what the redirect must do on the hot path. Everything else becomes an event.",
        my: "Redirect မဖြစ်မနေ လုပ်ရမှာကိုပဲ hot path ပေါ် ထားပါ။ ကျန်တာ အားလုံး event ဖြစ်သွားမယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Click queue + analytics worker",
          my: "Click queue + analytics worker",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: { en: "The edge, and abuse", my: "Edge နဲ့ abuse" },
      short: { en: "Edge", my: "Edge" },
      metrics: tiles(10000, 20),
      sceneState: {
        visible: [...core, "cdn", "queue", "worker"],
        mode: "edgeredirect",
        hitRate: 0.8,
        extras: crowd,
      },
      panel: {
        title: { en: "DEEP DIVES", my: "DEEP DIVE" },
        lines: [
          {
            en: "edge: cache 302s for minutes",
            my: "edge: 302 ကို မိနစ်ပိုင်း cache",
          },
          {
            en: "edge logs → click events",
            my: "edge log → click event",
          },
          {
            en: "rate-limit creates per user and IP",
            my: "user နဲ့ IP အလိုက် create ကို rate-limit",
          },
          {
            en: "scan targets for phishing and malware",
            my: "target ကို phishing နဲ့ malware စစ်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Users are worldwide, and a viral link can bring a sudden flood. A **CDN** can cache redirects for a few minutes at edges near users: they get answers in tens of milliseconds and the origin sees a fraction of the traffic. The cost: clicks must be counted from edge logs, and a deleted link lives on until its edge copy expires.",
          "Shorteners also attract **abuse**: spammers hiding phishing links behind trusted short domains. Rate-limit link creation, check targets against blocklists and scanners, and be able to disable a code instantly everywhere.",
        ],
        my: [
          "User တွေက ကမ္ဘာအနှံ့ ရှိတယ်၊ viral link တစ်ခုက ရုတ်တရက် ရေလျှံသလို traffic ယူလာနိုင်တယ်။ **CDN** က user နားက edge တွေမှာ redirect တွေကို မိနစ် အနည်းငယ် cache လုပ်နိုင်တယ် — user တွေ မီလီစက္ကန့် ဆယ်ဂဏန်းနဲ့ အဖြေရ၊ origin က traffic အစိတ်အပိုင်း နည်းနည်းပဲ မြင်ရတယ်။ ပေးရတာ — click တွေကို edge log ကနေ ရေတွက်ရမယ်၊ ဖျက်လိုက်တဲ့ link က edge copy expire မဖြစ်မချင်း ဆက်ရှိနေမယ်။",
          "Shortener တွေက **abuse** ကိုလည်း ဆွဲဆောင်တယ် — spammer တွေက phishing link တွေကို ယုံရတဲ့ short domain နောက်မှာ ဝှက်ကြတယ်။ Link ဖန်တီးတာကို rate-limit လုပ်၊ target တွေကို blocklist နဲ့ scanner တွေနဲ့ စစ်၊ code တစ်ခုကို နေရာတိုင်းမှာ ချက်ချင်း ပိတ်နိုင်အောင် ထားပါ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Every cache layer is a place a deleted link can survive. Keep edge TTLs short, and purge on takedown.",
        my: "Cache အလွှာ တိုင်းက ဖျက်ထားတဲ့ link ဆက်ရှင်နေနိုင်တဲ့ နေရာပဲ။ Edge TTL တွေ တိုတို ထားပြီး takedown လုပ်ရင် purge လုပ်ပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "CDN edge for redirects",
          my: "Redirect အတွက် CDN edge",
        },
      ],
    },
    {
      kind: "recap",
      title: { en: "URL shortener", my: "URL Shortener" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(10000, 20),
      sceneState: {
        visible: [...core, "cdn", "queue", "worker"],
        mode: "edgeredirect",
        hitRate: 0.8,
        extras: crowd,
      },
      body: {
        en: [
          "A small system with every big idea in it:",
          {
            list: [
              "**Estimates** first: 40 writes and 10,000 reads a second, 3 TB over five years.",
              "**302 redirects** keep control and analytics; 301 trades them for cost.",
              "**Unique numbers in base62**, from blocks handed out by a range service: no collisions, no per-link coordination.",
              "A **key-value store sharded by code**, with a **cache** answering most redirects.",
              "**Clicks as events** through a queue; the **edge** for global speed; guard against **abuse**.",
            ],
          },
        ],
        my: [
          "System သေးသေးလေး တစ်ခု၊ အယူအဆ ကြီးကြီး အားလုံး ပါတယ် —",
          {
            list: [
              "**Estimate** အရင် — တစ်စက္ကန့် write ၄၀ နဲ့ read ၁၀,၀၀၀၊ ငါးနှစ်မှာ 3 TB။",
              "**302 redirect** က control နဲ့ analytics ကို ထိန်းထားတယ်၊ 301 က အဲ့တွေကို cost နဲ့ လဲတယ်။",
              "Range service က ပေးတဲ့ block တွေကနေ **base62 unique number** — မထပ်၊ link တစ်ခုချင်းအတွက် ညှိစရာ မလို။",
              "**Code နဲ့ shard လုပ်ထားတဲ့ key-value store** နဲ့ redirect အများစုကို ဖြေပေးတဲ့ **cache**။",
              "Click တွေကို queue ကနေ **event** အဖြစ်၊ ကမ္ဘာအနှံ့ မြန်ဖို့ **edge**၊ **abuse** ကို ကာကွယ်။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Design a News Feed. Millions of people, each with their own feed, built from everyone they follow.",
        my: "နောက်တစ်ခု — News Feed ကို design လုပ်ပါ။ လူသန်းချီ၊ တစ်ယောက်ချင်းစီမှာ သူ follow လုပ်တဲ့သူ အားလုံးကနေ တည်ဆောက်ထားတဲ့ ကိုယ်ပိုင် feed။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Why use 302 rather than 301 for short-link redirects?",
        my: "Short link redirect အတွက် 301 မဟုတ်ဘဲ 302 ဘာလို့ သုံးလဲ?",
      },
      choices: [
        { en: "302 is faster", my: "302 က ပိုမြန်လို့" },
        {
          en: "Browsers don't cache 302s, so every click reaches you for counting",
          my: "Browser တွေ 302 ကို cache မလုပ်တော့ click တိုင်း ရေတွက်ဖို့ ကိုယ့်ဆီ ရောက်လို့",
        },
        { en: "301 is deprecated", my: "301 က deprecated ဖြစ်လို့" },
        { en: "302 hides the target URL", my: "302 က target URL ကို ဝှက်လို့" },
      ],
      answer: 1,
      why: {
        en: "301 lets browsers skip you on repeat visits: cheaper, but you lose counts and the ability to change the target.",
        my: "301 ဆိုရင် ထပ်လာတဲ့ visit တွေမှာ browser က ကိုယ့်ကို ကျော်တယ် — ဈေးပေါ်ပေမဲ့ count နဲ့ target ပြောင်းနိုင်စွမ်း ဆုံးရှုံးတယ်။",
      },
    },
    {
      prompt: {
        en: "How do many servers create unique short codes without asking a central counter for every link?",
        my: "Server အများကြီးက link တိုင်းအတွက် central counter ကို မမေးဘဲ unique short code ဘယ်လို ထုတ်လဲ?",
      },
      choices: [
        { en: "The current timestamp", my: "လက်ရှိ timestamp" },
        { en: "Random 3-letter codes", my: "Random စာလုံး 3 လုံး code" },
        {
          en: "The long URL's first 7 characters",
          my: "URL အရှည်ရဲ့ ရှေ့ စာလုံး 7 လုံး",
        },
        {
          en: "Each takes a block of IDs from a range service and encodes them in base62",
          my: "တစ်ခုချင်း range service ကနေ ID block ယူပြီး base62 နဲ့ encode",
        },
      ],
      answer: 3,
      why: {
        en: "One network call per block of 10,000 IDs. Unique numbers give unique codes with no collision checks.",
        my: "ID 10,000 block တစ်ခုကို network call တစ်ခါ။ Unique number တွေက ထပ်မထပ် စစ်စရာ မလိုဘဲ unique code ပေးတယ်။",
      },
    },
    {
      prompt: {
        en: "Why send click events through a queue instead of updating a counter during the redirect?",
        my: "Redirect လုပ်တုန်း counter ကို update မလုပ်ဘဲ click event တွေကို queue ကနေ ဘာလို့ ပို့လဲ?",
      },
      choices: [
        { en: "Queues are free", my: "Queue တွေ အလကား" },
        {
          en: "It keeps the redirect fast; analytics can lag without hurting users",
          my: "Redirect ကို မြန်နေစေတယ်၊ analytics နောက်ကျလည်း user တွေ မထိခိုက်",
        },
        { en: "Counters can't count", my: "Counter တွေ ရေတွက် မနိုင်" },
        { en: "It's required for 302", my: "302 အတွက် လိုအပ်လို့" },
      ],
      answer: 1,
      why: {
        en: "Ten thousand counter writes a second inside redirects would load the database on the hot path.",
        my: "Redirect ထဲမှာ တစ်စက္ကန့် counter write တစ်သောင်းက hot path ပေါ်မှာ database ကို ဝန်ပိစေမယ်။",
      },
    },
  ],
} satisfies LessonInput;
