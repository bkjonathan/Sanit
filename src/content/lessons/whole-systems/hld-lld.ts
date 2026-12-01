import type { LessonInput } from "@/lib/content/schema";

/**
 * HLD & LLD: designing a food delivery app from a blank page. Requirements,
 * estimates, the API, the data model, the high-level boxes, deep dives,
 * then the low-level design inside one service, and recording decisions.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

/** Peak requests and app servers: "?" until estimated. */
function tiles(rps?: number, servers?: number): Metrics {
  return [
    rps === undefined
      ? { id: "peakRps", value: "unknown" }
      : { id: "peakRps", value: rps, unit: "req/s" },
    servers === undefined
      ? { id: "servers", value: "unknown" }
      : { id: "servers", value: servers },
  ];
}

const core = ["users", "lb", "app", "db"] as const;
const full = [
  "users",
  "cdn",
  "lb",
  "app",
  "cache",
  "db",
  "queue",
  "worker",
] as const;
const crowd = { users: 2000000 };

export default {
  slug: "hld-lld",
  section: "whole-systems",
  order: 1,
  minutes: 13,
  level: "intermediate",
  title: { en: "HLD & LLD", my: "HLD နှင့် LLD" },
  summary: {
    en: "How to design a whole system from a blank page: requirements, estimates, API, data, the high-level boxes, then the low-level design inside a service.",
    my: "စာမျက်နှာ အလွတ်ကနေ system တစ်ခုလုံးကို ဘယ်လို design လုပ်မလဲ — requirement၊ estimate၊ API၊ data၊ high-level box တွေ၊ ပြီးမှ service တစ်ခုအတွင်း low-level design။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Functional and non-functional requirements",
      my: "Functional နဲ့ non-functional requirement",
    },
    {
      unlockAtStep: 4,
      en: "API and data model first",
      my: "API နဲ့ data model ကို အရင်",
    },
    {
      unlockAtStep: 6,
      en: "Drawing the high-level design",
      my: "High-level design ဆွဲနည်း",
    },
    {
      unlockAtStep: 8,
      en: "What low-level design covers",
      my: "Low-level design က ဘာတွေ ပါလဲ",
    },
    {
      unlockAtStep: 9,
      en: "Recording decisions",
      my: "ဆုံးဖြတ်ချက်တွေ မှတ်တမ်းတင်နည်း",
    },
  ],
  scene: {
    nodes: ["users", "cdn", "lb", "app", "cache", "db", "queue", "worker"],
    layout: {
      users: { x: 90, y: 322 },
      cdn: { x: 270, y: 345 },
      lb: { x: 210, y: 210 },
      app: { x: 360, y: 140 },
      cache: { x: 370, y: 35, tag: { x: 110, y: 5 } },
      db: { x: 530, y: 95 },
      queue: { x: 430, y: 285 },
      worker: { x: 575, y: 250 },
    },
    panel: "top-left",
    names: {
      app: { en: "Orders API", my: "Orders API" },
      cache: { en: "Menu cache", my: "Menu cache" },
      queue: { en: "jobs", my: "jobs" },
      worker: { en: "Notifier", my: "Notifier" },
      db: { en: "orders db", my: "orders db" },
    },
    legend: {
      fill: { en: "background job", my: "background job" },
      handshake: { en: "job done", my: "job ပြီး" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: '"Design a food delivery app"',
        my: '"အစားအသောက် ပို့ဆောင်ရေး app design လုပ်ပါ"',
      },
      short: { en: "Blank page", my: "စာမျက်နှာ အလွတ်" },
      metrics: tiles(),
      sceneState: { visible: [...core], mode: "hld", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "Kafka? Microservices? For what?",
          my: "Kafka? Microservice? ဘာအတွက်လဲ?",
        },
      ],
      body: {
        en: [
          "You're asked to design a food delivery app, in a design review or an interview. The tempting move is to start drawing: Kafka, microservices, a graph database. But without knowing **what the system must do and how big it is**, every box is a guess.",
          "Good design is a sequence of questions, each narrowing the next. This lesson walks through that sequence, using everything from the earlier sections.",
        ],
        my: [
          "Design review ဒါမှမဟုတ် interview မှာ အစားအသောက် ပို့ဆောင်ရေး app တစ်ခု design လုပ်ခိုင်းတယ်။ ဆွဲချင်စိတ် ပေါ်လာတယ် — Kafka၊ microservice၊ graph database။ ဒါပေမဲ့ **system က ဘာလုပ်ရမလဲ၊ ဘယ်လောက်ကြီးလဲ** မသိဘဲနဲ့ box တိုင်းက ခန့်မှန်းချက်ပဲ။",
          "Design ကောင်းဆိုတာ မေးခွန်း အစဉ်လိုက်ပဲ၊ တစ်ခုချင်းက နောက်တစ်ခုကို ကျဉ်းစေတယ်။ ဒီ lesson က အဲ့အစဉ်ကို အရင် section တွေက အရာအားလုံးကို သုံးပြီး လျှောက်ကြည့်မယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Design from requirements to boxes, never the other way round. The boxes should be the last thing you draw.",
        my: "Requirement ကနေ box ဆီ design လုပ်ပါ၊ ပြောင်းပြန် ဘယ်တော့မှ မလုပ်ပါနဲ့။ Box တွေက နောက်ဆုံးမှ ဆွဲရမယ့် အရာ ဖြစ်သင့်တယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Pin down requirements", my: "Requirement တွေ သတ်မှတ်" },
      short: { en: "Requirements", my: "Requirement" },
      metrics: tiles(),
      sceneState: { visible: [...core], mode: "hld", extras: crowd },
      panel: {
        title: { en: "REQUIREMENTS", my: "REQUIREMENT" },
        lines: [
          {
            en: "do: browse, order, pay, track",
            my: "လုပ်: browse၊ order၊ ငွေပေး၊ track",
          },
          { en: "not now: groceries, scheduling", my: "အခု မဟုတ်: ကုန်စုံ၊ အချိန်ဇယား" },
          { en: "menus < 200 ms p95", my: "menu < 200 ms p95" },
          {
            en: "orders never lost; 99.95% up",
            my: "order ဘယ်တော့မှ မပျောက်; 99.95% up",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Split requirements in two. **Functional**: what users can do. Browse restaurants and menus, place and pay for an order, track the courier. Equally important, say what's **out of scope** for now.",
          "**Non-functional**: how well it must do it. Menus load in under 200 ms; an order, once paid, is never lost; the system is up 99.95% of the time. These decide the architecture far more than the features do.",
        ],
        my: [
          "Requirement တွေကို နှစ်ပိုင်း ခွဲပါ။ **Functional** — user တွေ ဘာလုပ်နိုင်လဲ။ ဆိုင်နဲ့ menu တွေ browse၊ order တင်ပြီး ငွေပေး၊ courier ကို track။ အခုအတွက် **scope ပြင်ပ** ဘာလဲ ဆိုတာလည်း အရေးကြီးတူတူ ပြောပါ။",
          "**Non-functional** — ဘယ်လောက် ကောင်းကောင်း လုပ်ရမလဲ။ Menu တွေ 200 ms အောက် load ဖြစ်၊ ငွေပေးပြီးသား order ဘယ်တော့မှ မပျောက်၊ system က အချိန်ရဲ့ 99.95% တက်နေ။ ဒါတွေက feature တွေထက် architecture ကို အများကြီး ပိုဆုံးဖြတ်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: 'Ask about scale, consistency and failure: "what happens if this is a minute stale?" often reveals what really matters.',
        my: 'Scale၊ consistency နဲ့ failure အကြောင်း မေးပါ — "ဒါ တစ်မိနစ် ဟောင်းနေရင် ဘာဖြစ်မလဲ?" က တကယ် ဘာအရေးကြီးလဲ ဖော်ပြလေ့ရှိတယ်။',
      },
    },
    {
      kind: "technique",
      title: { en: "Estimate the load", my: "Load ကို ခန့်မှန်း" },
      short: { en: "Estimates", my: "Estimate" },
      metrics: tiles(2500, 6),
      sceneState: { visible: [...core], mode: "hld", extras: crowd },
      panel: {
        title: { en: "NAPKIN MATH", my: "NAPKIN MATH" },
        lines: [
          {
            en: "2 M users/day, 1 M orders/day",
            my: "တစ်ရက် user 2 M၊ order 1 M",
          },
          {
            en: "orders: 1 M ÷ 100,000 s ≈ 10/s, peak ~50/s",
            my: "order: 1 M ÷ 100,000 s ≈ 10/s၊ peak ~50/s",
          },
          {
            en: "menu reads ≈ 50× orders → ~2,500/s peak",
            my: "menu read ≈ order × 50 → peak ~2,500/s",
          },
          {
            en: "read-heavy: cache the menus",
            my: "read များ: menu တွေကို cache",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Now the napkin math from the Foundations section. Two million daily users place about a million orders: around **50 orders a second** at the dinner peak. But each order follows many menu views, so reads peak around **2,500 a second**.",
          "That one ratio shapes the design: writes are modest and must be safe; reads are heavy and repetitive, so menus belong in a cache. A handful of app servers handle the peak with room to spare.",
        ],
        my: [
          "အခု Foundations section က napkin math ကို သုံးမယ်။ တစ်ရက် user နှစ်သန်းက order တစ်သန်းလောက် တင်တယ် — ညစာ peak မှာ **တစ်စက္ကန့် order ၅၀** လောက်။ ဒါပေမဲ့ order တစ်ခုချင်းရဲ့ ရှေ့မှာ menu ကြည့်တာ အများကြီး ရှိတော့ read တွေက peak မှာ **တစ်စက္ကန့် ၂,၅၀၀** လောက်။",
          "အဲ့ ratio တစ်ခုတည်းက design ကို ပုံဖော်တယ် — write တွေ အသင့်အတင့်ပဲ၊ လုံခြုံရမယ်၊ read တွေ များပြီး ထပ်ခါထပ်ခါ ဖြစ်တော့ menu တွေက cache ထဲမှာ ရှိသင့်တယ်။ App server အနည်းငယ်က peak ကို နေရာအပိုနဲ့ ခံနိုင်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: 'Estimates turn opinions into decisions. "Do we need sharding?" has an answer once you know it\'s 50 writes a second.',
        my: 'Estimate တွေက ထင်မြင်ချက်တွေကို ဆုံးဖြတ်ချက်တွေ ဖြစ်အောင် ပြောင်းတယ်။ တစ်စက္ကန့် write ၅၀ ဆိုတာ သိရင် "sharding လိုလား?" မှာ အဖြေ ရှိသွားပြီ။',
      },
    },
    {
      kind: "technique",
      title: { en: "Define the API", my: "API ကို သတ်မှတ်" },
      short: { en: "API", my: "API" },
      metrics: tiles(2500, 6),
      sceneState: { visible: [...core], mode: "hld", extras: crowd },
      panel: {
        title: { en: "CORE API", my: "အဓိက API" },
        lines: [
          { en: "GET  /restaurants?near=…" },
          { en: "GET  /restaurants/:id/menu" },
          { en: "POST /orders   (Idempotency-Key)", highlight: true },
          { en: "GET  /orders/:id/track   (SSE)" },
        ],
      },
      body: {
        en: [
          "Write down the **API** next: the handful of calls the apps make. It forces precise thinking about inputs and outputs, and it's the contract between front end and back end, so teams can work in parallel.",
          "Earlier lessons fill in the details: POST /orders carries an idempotency key so a retried payment can't double-charge; tracking uses server-sent events instead of polling.",
        ],
        my: [
          "နောက် **API** ကို ချရေးပါ — app တွေ လုပ်တဲ့ call အနည်းငယ်။ Input နဲ့ output အကြောင်း တိတိကျကျ စဉ်းစားခိုင်းတယ်၊ front end နဲ့ back end ကြား contract ဖြစ်တော့ အဖွဲ့တွေ တစ်ပြိုင်နက် အလုပ်လုပ်နိုင်တယ်။",
          "အရင် lesson တွေက အသေးစိတ်ကို ဖြည့်ပေးတယ် — POST /orders မှာ idempotency key ပါတော့ retry လုပ်တဲ့ payment က နှစ်ခါ မဖြတ်မိဘူး၊ tracking က polling မဟုတ်ဘဲ server-sent event သုံးတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "If you can't write the API, you don't yet understand the feature. It's the cheapest place to find that out.",
        my: "API ကို မရေးနိုင်ရင် feature ကို နားမလည်သေးဘူး။ အဲ့ဒါကို သိဖို့ အဈေးပေါ်ဆုံး နေရာပဲ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Model the data", my: "Data ကို ပုံဖော်" },
      short: { en: "Data", my: "Data" },
      metrics: tiles(2500, 6),
      sceneState: { visible: [...core], mode: "hld", extras: crowd },
      panel: {
        title: { en: "MAIN ENTITIES", my: "အဓိက ENTITY များ" },
        lines: [
          { en: "restaurants (id, location, …)" },
          { en: "menu_items (restaurant_id, price, …)" },
          { en: "orders (id, user_id, status, total)", highlight: true },
          {
            en: "courier_positions → fast store, TTL",
            my: "courier_positions → မြန်တဲ့ store၊ TTL",
          },
        ],
      },
      body: {
        en: [
          "Then the **data**: the main entities, their keys and relationships, and how each is read and written. Orders need transactions and history, so they go in a relational database. Courier positions change every few seconds and only the latest matters, so they go in a fast key-value store with an expiry.",
          "Matching each kind of data to its access pattern is the SQL vs NoSQL lesson in practice.",
        ],
        my: [
          "ပြီးရင် **data** — အဓိက entity တွေ၊ သူတို့ key နဲ့ relationship တွေ၊ တစ်ခုချင်းကို ဘယ်လို ဖတ်၊ ဘယ်လို ရေးလဲ။ Order တွေမှာ transaction နဲ့ history လိုတော့ relational database ထဲ ထည့်တယ်။ Courier တည်နေရာတွေ စက္ကန့် အနည်းငယ်တိုင်း ပြောင်းပြီး နောက်ဆုံးဟာပဲ အရေးကြီးတော့ expiry ပါ မြန်တဲ့ key-value store ထဲ ထည့်တယ်။",
          "Data အမျိုးအစား တစ်ခုချင်းကို သူ့ access pattern နဲ့ ကိုက်အောင် လုပ်တာ SQL vs NoSQL lesson ကို လက်တွေ့ သုံးတာပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Most of a system's long-term pain comes from its data model. Spend the time here; services are easier to change than data.",
        my: "System ရဲ့ ရေရှည် ဝေဒနာ အများစုက data model ကနေ လာတယ်။ ဒီမှာ အချိန်ယူပါ — service တွေက data ထက် ပြောင်းရ လွယ်တယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "The high-level design", my: "High-level design" },
      short: { en: "HLD", my: "HLD" },
      metrics: tiles(2500, 6),
      sceneState: { visible: [...full], mode: "hld", extras: crowd },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "menus: 2,500 reads/s",
          my: "menu: read 2,500/s",
        },
        {
          anchor: "worker",
          tone: "note",
          en: "notify restaurant + courier",
          my: "ဆိုင် + courier ကို အသိပေး",
        },
      ],
      body: {
        en: [
          "Only now, draw the **high-level design** (HLD): the major components and how requests flow between them. A balancer in front of stateless app servers; orders in a replicated relational database; menus in a cache; a queue and workers for notifications; a CDN for photos.",
          "Every box answers a requirement or an estimate from earlier steps. If a box can't point to one, it probably doesn't belong.",
        ],
        my: [
          "အခုမှ **high-level design** (HLD) ကို ဆွဲပါ — အဓိက component တွေနဲ့ request တွေ သူတို့ကြား ဘယ်လို စီးဆင်းလဲ။ Stateless app server တွေ ရှေ့မှာ balancer၊ replicate လုပ်ထားတဲ့ relational database ထဲမှာ order၊ cache ထဲမှာ menu၊ notification အတွက် queue နဲ့ worker၊ ဓာတ်ပုံအတွက် CDN။",
          "Box တိုင်းက ရှေ့အဆင့်တွေက requirement ဒါမှမဟုတ် estimate တစ်ခုကို ဖြေတယ်။ Box တစ်ခုက တစ်ခုကိုမှ ညွှန်မပြနိုင်ရင် မပါသင့်တာ ဖြစ်နိုင်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Keep the HLD on one page. Detail goes into the deep dives and the LLD, not into ever more boxes.",
        my: "HLD ကို စာမျက်နှာ တစ်ခုတည်းမှာ ထားပါ။ အသေးစိတ်က box တွေ ပိုများလာတာထဲ မဟုတ်ဘဲ deep dive နဲ့ LLD ထဲ သွားတယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Cache, queue + worker, CDN",
          my: "Cache၊ queue + worker၊ CDN",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Deep dives", my: "Deep dive" },
      short: { en: "Deep dives", my: "Deep dive" },
      metrics: tiles(2500, 6),
      sceneState: { visible: [...full], mode: "hld", extras: crowd },
      panel: {
        title: { en: "THE HARD PARTS", my: "ခက်တဲ့ အပိုင်းများ" },
        lines: [
          {
            en: "payment: saga + idempotency",
            my: "payment: saga + idempotency",
          },
          {
            en: "tracking: SSE + fast store",
            my: "tracking: SSE + မြန်တဲ့ store",
          },
          {
            en: "dinner peak: autoscale + shed",
            my: "ညစာ peak: autoscale + shed",
          },
          {
            en: "what fails, and what then?",
            my: "ဘာ fail မလဲ၊ ပြီးရင် ဘာဖြစ်မလဲ?",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Then pick the **hard parts** and go deep. Payment touches an outside provider and the order: a saga with idempotent steps. Live tracking needs thousands of small updates a second: server-sent events from a fast store. The dinner rush needs autoscaling and load shedding.",
          "For each, walk through failure: Payments is slow, a zone goes down, a courier's phone loses signal. The design is only as good as its answers there.",
        ],
        my: [
          "ပြီးရင် **ခက်တဲ့ အပိုင်းတွေ** ကို ရွေးပြီး နက်နက်နဲနဲ လုပ်ပါ။ Payment က အပြင် provider နဲ့ order ကို ထိတယ် — idempotent အဆင့်တွေနဲ့ saga။ Live tracking မှာ တစ်စက္ကန့် update သေးသေးလေး ထောင်ချီ လိုတယ် — မြန်တဲ့ store ကနေ server-sent event။ ညစာ အလုအယက်မှာ autoscaling နဲ့ load shedding လိုတယ်။",
          "တစ်ခုချင်းအတွက် failure ကို လျှောက်ကြည့်ပါ — Payments နှေး၊ zone တစ်ခု ကျ၊ courier ဖုန်း signal ပျောက်။ Design က အဲ့ဒီက အဖြေတွေလောက်ပဲ ကောင်းတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Trade-offs are the substance of design. Say what you chose, what you gave up, and why, at each deep dive.",
        my: "Trade-off တွေက design ရဲ့ အနှစ်ပဲ။ Deep dive တိုင်းမှာ ဘာရွေးလဲ၊ ဘာစွန့်လဲ၊ ဘာကြောင့်လဲ ပြောပါ။",
      },
    },
    {
      kind: "insight",
      title: { en: "Low-level design", my: "Low-level design" },
      short: { en: "LLD", my: "LLD" },
      metrics: tiles(2500, 6),
      sceneState: { visible: [...full], mode: "hld", extras: crowd },
      panel: {
        title: { en: "INSIDE THE ORDERS API", my: "ORDERS API အတွင်း" },
        lines: [
          { en: "OrderService.place(cmd)" },
          {
            en: "  → PaymentGateway (interface)",
            my: "  → PaymentGateway (interface)",
          },
          { en: "  → OrderRepository" },
          {
            en: "status: PLACED → PAID → PICKED_UP → DELIVERED",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The **low-level design** (LLD) zooms into one box: the modules and classes inside a service, their interfaces, the database schema with indexes, the sequence of calls for a key operation, and the state machine of an order.",
          "Good LLD uses the same ideas at a smaller scale: clear boundaries (a PaymentGateway interface, so the provider can be faked in tests), explicit states with allowed transitions, and errors designed in rather than bolted on.",
        ],
        my: [
          "**Low-level design** (LLD) က box တစ်ခုထဲ zoom ဝင်တယ် — service တစ်ခုအတွင်းက module နဲ့ class တွေ၊ သူတို့ interface တွေ၊ index ပါ database schema၊ အဓိက လုပ်ဆောင်ချက် တစ်ခုအတွက် call အစဉ်နဲ့ order ရဲ့ state machine။",
          "LLD ကောင်းက အယူအဆ တူတူကို scale သေးသေးမှာ သုံးတယ် — ရှင်းလင်းတဲ့ နယ်နိမိတ် (PaymentGateway interface၊ test မှာ provider ကို fake လုပ်နိုင်အောင်)၊ ခွင့်ပြုထားတဲ့ အကူးအပြောင်းပါ ရှင်းလင်းတဲ့ state တွေ၊ နောက်မှ တပ်တာ မဟုတ်ဘဲ design ထဲ ထည့်ထားတဲ့ error တွေ။",
        ],
      },
      callout: {
        kind: "good",
        en: 'HLD answers "which boxes and how do they talk?"; LLD answers "how is one box built?". Interviews and reviews usually want both.',
        my: 'HLD က "ဘယ် box တွေ၊ ဘယ်လို ပြောကြလဲ?" ကို ဖြေတယ်၊ LLD က "box တစ်ခုကို ဘယ်လို တည်ဆောက်လဲ?" ကို ဖြေတယ်။ Interview နဲ့ review တွေမှာ နှစ်ခုလုံး လိုချင်လေ့ရှိတယ်။',
      },
    },
    {
      kind: "technique",
      title: { en: "Write the decisions down", my: "ဆုံးဖြတ်ချက်တွေ ချရေး" },
      short: { en: "ADRs", my: "ADR" },
      metrics: tiles(2500, 6),
      sceneState: { visible: [...full], mode: "hld", extras: crowd },
      panel: {
        title: {
          en: "ADR-012: courier positions",
          my: "ADR-012: courier တည်နေရာ",
        },
        lines: [
          {
            en: "context: 20,000 updates/s, latest only",
            my: "context: update 20,000/s၊ နောက်ဆုံးဟာပဲ",
          },
          {
            en: "decision: key-value store, 60 s TTL",
            my: "ဆုံးဖြတ်ချက်: key-value store၊ 60 s TTL",
          },
          {
            en: "rejected: orders db (write load)",
            my: "ငြင်း: orders db (write load)",
            highlight: true,
          },
          { en: "revisit if history is needed", my: "history လိုရင် ပြန်စဉ်းစား" },
        ],
      },
      body: {
        en: [
          "Designs change, and people forget why things are the way they are. Record each significant choice in a short **architecture decision record**: the context, the decision, the alternatives rejected, and when to revisit it.",
          "Keep two levels of diagram up to date: the one-page HLD, and the LLD for each service. Then a new engineer can understand the system in an afternoon, and a future redesign starts from facts.",
        ],
        my: [
          "Design တွေ ပြောင်းတယ်၊ ဘာကြောင့် ဒီလို ဖြစ်နေလဲ ဆိုတာ လူတွေ မေ့တယ်။ အရေးကြီးတဲ့ ရွေးချယ်မှု တစ်ခုချင်းကို **architecture decision record** တိုတိုလေး ထဲ မှတ်ပါ — context၊ ဆုံးဖြတ်ချက်၊ ငြင်းခဲ့တဲ့ အခြားနည်း၊ ဘယ်အချိန် ပြန်စဉ်းစားမလဲ။",
          "Diagram အဆင့် နှစ်ခုကို ခေတ်မီအောင် ထားပါ — စာမျက်နှာ တစ်ခု HLD နဲ့ service တစ်ခုချင်းရဲ့ LLD။ ဒါဆို engineer အသစ်က ညနေခင်း တစ်ခုအတွင်း system ကို နားလည်နိုင်ပြီး နောင် redesign က အချက်အလက်ကနေ စမယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Keep ADRs in the repository next to the code, as short Markdown files. They're read far more often than anyone expects.",
        my: "ADR တွေကို code ဘေးက repository ထဲမှာ Markdown file တိုတိုလေးတွေ အဖြစ် ထားပါ။ ဘယ်သူမှ မထင်ထားလောက်အောင် ခဏခဏ ဖတ်ကြတယ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "HLD & LLD", my: "HLD နှင့် LLD" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(2500, 6),
      sceneState: { visible: [...full], mode: "hld", extras: crowd },
      body: {
        en: [
          "A repeatable path from a blank page to a design:",
          {
            list: [
              "**Requirements**: what it must do, what it won't, and how well (latency, durability, availability).",
              "**Estimates**: requests per second, data size and the read:write ratio.",
              "**API and data model** before boxes.",
              "**High-level design**: components and flows, each justified; then **deep dives** on the hard parts and their failures.",
              "**Low-level design** inside each service, and **decisions recorded** as ADRs.",
            ],
          },
        ],
        my: [
          "စာမျက်နှာ အလွတ်ကနေ design ဆီ ထပ်ခါထပ်ခါ သုံးလို့ရတဲ့ လမ်း —",
          {
            list: [
              "**Requirement** — ဘာလုပ်ရမလဲ၊ ဘာမလုပ်ဘူးလဲ၊ ဘယ်လောက်ကောင်းရမလဲ (latency၊ durability၊ availability)။",
              "**Estimate** — တစ်စက္ကန့် request၊ data size နဲ့ read:write ratio။",
              "Box မတိုင်ခင် **API နဲ့ data model**။",
              "**High-level design** — component နဲ့ flow တွေ၊ တစ်ခုချင်း အကြောင်းပြချက်ပါ၊ ပြီးမှ ခက်တဲ့ အပိုင်းတွေနဲ့ သူတို့ failure တွေကို **deep dive**။",
              "Service တစ်ခုချင်းအတွင်း **low-level design** နဲ့ ADR အဖြစ် **ဆုံးဖြတ်ချက်တွေ မှတ်တမ်းတင်**။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Design a URL Shortener. The same path, applied end to end to a classic problem.",
        my: "နောက်တစ်ခု — URL Shortener ကို design လုပ်ပါ။ လမ်းတူတူကို ဂန္တဝင် ပြဿနာ တစ်ခုမှာ အစအဆုံး သုံးမယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "In a design review, what should come before drawing any boxes?",
        my: "Design review မှာ box တစ်ခုမှ မဆွဲခင် ဘာလာသင့်လဲ?",
      },
      choices: [
        { en: "Picking a cloud provider", my: "Cloud provider ရွေး" },
        { en: "Choosing Kafka", my: "Kafka ရွေး" },
        {
          en: "Requirements, estimates, the API and the data model",
          my: "Requirement၊ estimate၊ API နဲ့ data model",
        },
        { en: "Naming the microservices", my: "Microservice တွေ နာမည်ပေး" },
      ],
      answer: 2,
      why: {
        en: "Boxes should answer requirements and numbers. Without them, every box is a guess.",
        my: "Box တွေက requirement နဲ့ ကိန်းဂဏန်းတွေကို ဖြေရမယ်။ အဲ့တွေ မရှိရင် box တိုင်းက ခန့်မှန်းချက်ပဲ။",
      },
    },
    {
      prompt: {
        en: "Which is a non-functional requirement?",
        my: "ဘယ်ဟာက non-functional requirement လဲ?",
      },
      choices: [
        { en: "Restaurants can edit menus", my: "ဆိုင်တွေ menu ပြင်နိုင်" },
        { en: "Users can place an order", my: "User တွေ order တင်နိုင်" },
        { en: "Users can track the courier", my: "User တွေ courier ကို track နိုင်" },
        { en: "Menus load in under 200 ms", my: "Menu တွေ 200 ms အောက် load" },
      ],
      answer: 3,
      why: {
        en: "Functional requirements say what users can do; non-functional ones say how well: latency, durability, availability.",
        my: "Functional requirement က user တွေ ဘာလုပ်နိုင်လဲ ပြောတယ်၊ non-functional က ဘယ်လောက် ကောင်းကောင်းလဲ — latency၊ durability၊ availability။",
      },
    },
    {
      prompt: {
        en: "What does an architecture decision record (ADR) capture?",
        my: "Architecture decision record (ADR) က ဘာကို မှတ်တမ်းတင်လဲ?",
      },
      choices: [
        { en: "Server passwords", my: "Server password" },
        {
          en: "The context, the decision, rejected alternatives and when to revisit",
          my: "Context၊ ဆုံးဖြတ်ချက်၊ ငြင်းခဲ့တဲ့ အခြားနည်းတွေ နဲ့ ဘယ်အချိန် ပြန်စဉ်းစားမလဲ",
        },
        { en: "Meeting attendance", my: "အစည်းအဝေး တက်ရောက်မှု" },
        { en: "Every line of code", my: "Code line တိုင်း" },
      ],
      answer: 1,
      why: {
        en: "People forget why things are the way they are. A short ADR next to the code keeps the reasoning.",
        my: "ဘာကြောင့် ဒီလို ဖြစ်နေလဲ ဆိုတာ လူတွေ မေ့တယ်။ Code ဘေးက ADR တိုတိုလေးက အကြောင်းပြချက်ကို ထိန်းထားတယ်။",
      },
    },
  ],
} satisfies LessonInput;
