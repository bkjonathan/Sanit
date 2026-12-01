import type { LessonInput } from "@/lib/content/schema";

/**
 * Monolith vs Microservices: a growing shop's single codebase. What a
 * monolith does well, the pains of growth, the modular monolith, splitting
 * into services, the costs of the network and split data, operations, a
 * strangler migration, and Conway's law.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(deploys: number, blast: number, p95: number): Metrics {
  return [
    { id: "deploys", value: deploys, health: deploys >= 5 ? "ok" : "warn" },
    {
      id: "blast",
      value: blast,
      unit: "%",
      health: blast <= 20 ? "ok" : blast <= 60 ? "warn" : "bad",
    },
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 200 ? "ok" : p95 < 500 ? "warn" : "bad",
    },
  ];
}

const mono = ["users", "lb", "app", "db"] as const;
const split = [
  "users",
  "lb",
  "svc",
  "shard",
  "svc2",
  "shard2",
  "svc3",
  "shard3",
] as const;
const crowd = { users: 80000 };

export default {
  slug: "monolith-microservices",
  section: "architecture",
  order: 1,
  minutes: 13,
  level: "intermediate",
  title: { en: "Monolith vs Microservices", my: "Monolith နှင့် Microservice" },
  summary: {
    en: "One deployable or many small ones? What each makes easy, what each makes hard, and how to move from one to the other without a rewrite.",
    my: "Deploy လုပ်ရမယ့် အရာ တစ်ခုလား၊ သေးသေးလေးတွေ အများကြီးလား? တစ်ခုချင်း ဘာကို လွယ်စေလဲ၊ ဘာကို ခက်စေလဲ၊ ပြန်မရေးဘဲ တစ်ခုကနေ တစ်ခုဆီ ဘယ်လို ရွှေ့မလဲ။",
  },
  learn: [
    {
      unlockAtStep: 1,
      en: "What a monolith does well",
      my: "Monolith က ဘာကို ကောင်းကောင်း လုပ်လဲ",
    },
    {
      unlockAtStep: 3,
      en: "The modular monolith",
      my: "Modular monolith",
    },
    {
      unlockAtStep: 4,
      en: "What microservices are",
      my: "Microservice ဆိုတာ ဘာလဲ",
    },
    {
      unlockAtStep: 7,
      en: "The real costs of microservices",
      my: "Microservice ရဲ့ တကယ့် ကုန်ကျစရိတ်",
    },
    {
      unlockAtStep: 8,
      en: "Migrating with the strangler pattern",
      my: "Strangler pattern နဲ့ ရွှေ့နည်း",
    },
  ],
  scene: {
    nodes: [
      "users",
      "lb",
      "app",
      "db",
      "svc",
      "shard",
      "svc2",
      "shard2",
      "svc3",
      "shard3",
    ],
    layout: {
      users: { x: 90, y: 322 },
      lb: { x: 190, y: 215, tag: { x: 0, y: -50 } },
      app: { x: 320, y: 110 },
      db: { x: 475, y: 70 },
      svc: { x: 430, y: 215 },
      shard: { x: 565, y: 215 },
      svc2: { x: 340, y: 335 },
      shard2: { x: 480, y: 345 },
      svc3: { x: 320, y: 110 },
      shard3: { x: 475, y: 70 },
    },
    panel: "top-left",
    names: {
      lb: { en: "Gateway", my: "Gateway" },
      app: { en: "Monolith", my: "Monolith" },
      db: { en: "shop db", my: "shop db" },
      svc: { en: "Orders", my: "Orders" },
      svc2: { en: "Payments", my: "Payments" },
      svc3: { en: "Catalog", my: "Catalog" },
      shard: { en: "orders db", my: "orders db" },
      shard2: { en: "payments db", my: "payments db" },
      shard3: { en: "catalog db", my: "catalog db" },
    },
  },
  steps: [
    {
      kind: "insight",
      title: { en: "One app does it all", my: "App တစ်ခုက အကုန်လုပ်" },
      short: { en: "Monolith", my: "Monolith" },
      metrics: tiles(1, 100, 90),
      sceneState: { visible: [...mono], mode: "monolith", extras: crowd },
      body: {
        en: [
          "The shop started as a **monolith**: one codebase, one deployable, one database. Catalog, orders, payments and accounts are modules that call each other as plain function calls, in microseconds, inside one process.",
          "That brings real advantages: one place to read the code, one deploy, simple debugging, and **database transactions** across everything. For a small team it's the fastest way to build, and many large companies still run monoliths happily.",
        ],
        my: [
          "ဆိုင်က **monolith** အဖြစ် စခဲ့တယ် — codebase တစ်ခု၊ deploy လုပ်ရမယ့်အရာ တစ်ခု၊ database တစ်ခု။ Catalog၊ order၊ payment နဲ့ account တွေက process တစ်ခုအတွင်း microsecond ပိုင်းနဲ့ ရိုးရိုး function call အဖြစ် အချင်းချင်း ခေါ်ကြတဲ့ module တွေ။",
          "ဒါက တကယ့် အားသာချက်တွေ ပေးတယ် — code ဖတ်ဖို့ နေရာ တစ်ခု၊ deploy တစ်ခု၊ debug ရိုးရှင်း၊ အရာအားလုံးကို ဖြတ်တဲ့ **database transaction**။ အဖွဲ့သေးရင် တည်ဆောက်ဖို့ အမြန်ဆုံးနည်းပဲ၊ ကုမ္ပဏီကြီး အများကြီးလည်း monolith ကို ပျော်ပျော်ကြီး run နေတုန်းပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "\"Monolith\" isn't an insult. It's a deployment shape, and often the right one.",
        my: '"Monolith" ဆိုတာ စော်ကားစကား မဟုတ်ဘူး။ Deploy ပုံစံ တစ်ခုပဲ၊ များသောအားဖြင့် မှန်တဲ့ ပုံစံပဲ။',
      },
    },
    {
      kind: "problem",
      title: { en: "Growing pains", my: "ကြီးထွားမှု ဝေဒနာ" },
      short: { en: "Pains", my: "ဝေဒနာ" },
      metrics: tiles(1, 100, 240),
      sceneState: { visible: [...mono], mode: "monolith", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "60 engineers, one deploy queue",
          my: "engineer ၆၀၊ deploy တန်း တစ်ခု",
        },
      ],
      body: {
        en: [
          "Three years later, 60 engineers in six teams work in the same codebase. Every change waits in **one deploy queue**, so the shop ships once a day, and a bug in the reviews module can crash checkout, because it's **all one process**.",
          "Parts need very different resources: image resizing burns CPU while checkout needs low latency, but you can only scale the whole thing. Teams step on each other's tables, and nobody fully understands the code any more.",
        ],
        my: [
          "သုံးနှစ်ကြာတော့ အဖွဲ့ ၆ ဖွဲ့က engineer ၆၀ က codebase တစ်ခုတည်းမှာ အလုပ်လုပ်ကြတယ်။ ပြောင်းလဲမှုတိုင်းက **deploy တန်း တစ်ခုတည်း** မှာ စောင့်ရတော့ ဆိုင်က တစ်ရက် တစ်ခါပဲ ship တယ်၊ **process တစ်ခုတည်း** ဖြစ်လို့ review module ထဲက bug တစ်ခုက checkout ကို crash စေနိုင်တယ်။",
          "အစိတ်အပိုင်းတွေက အလွန်မတူတဲ့ resource တွေ လိုတယ် — ပုံ size ပြောင်းတာက CPU စားတယ်၊ checkout က latency နိမ့်ဖို့ လိုတယ်၊ ဒါပေမဲ့ တစ်ခုလုံးကိုပဲ scale လုပ်လို့ ရတယ်။ အဖွဲ့တွေက တစ်ယောက်ရဲ့ table ကို တစ်ယောက် နင်းမိကြတယ်၊ code ကို အပြည့်အဝ နားလည်တဲ့သူ မရှိတော့ဘူး။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Most of these pains come from team size and missing boundaries, not from running one process.",
        my: "ဒီဝေဒနာ အများစုက process တစ်ခု run တာကြောင့် မဟုတ်ဘဲ အဖွဲ့အရွယ်အစားနဲ့ နယ်နိမိတ် မရှိတာကြောင့်ပဲ။",
      },
    },
    {
      kind: "technique",
      title: { en: "First, a modular monolith", my: "အရင် modular monolith" },
      short: { en: "Modules", my: "Module" },
      metrics: tiles(3, 100, 110),
      sceneState: { visible: [...mono], mode: "monolith", extras: crowd },
      panel: {
        title: { en: "INSIDE THE MONOLITH", my: "MONOLITH အတွင်း" },
        lines: [
          {
            en: "orders/    owns orders_* tables",
            my: "orders/    orders_* table ပိုင်",
          },
          { en: "payments/  owns payments_*", my: "payments/  payments_* ပိုင်" },
          { en: "catalog/   owns products_*", my: "catalog/   products_* ပိုင်" },
          {
            en: "talk only through public module APIs",
            my: "public module API ကနေပဲ ဆက်သွယ်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Before splitting anything, draw **boundaries inside**. Each business area becomes a module that owns its tables and exposes a small interface; nobody reaches into another module's tables, and a build check enforces it.",
          "This **modular monolith** fixes much of the tangle while keeping one deploy and real transactions. And if you later split a module out, the hardest work, finding the boundary, is already done.",
        ],
        my: [
          "ဘာမှ မခွဲခင် **အတွင်းမှာ နယ်နိမိတ်** ဆွဲပါ။ Business နယ်ပယ် တစ်ခုချင်းက ကိုယ့် table တွေကို ပိုင်ပြီး interface သေးသေးလေး ထုတ်ပေးတဲ့ module ဖြစ်လာတယ်၊ ဘယ်သူမှ တခြား module ရဲ့ table ထဲ မဝင်ရဘူး၊ build check က အတင်းအကျပ် စစ်ပေးတယ်။",
          "ဒီ **modular monolith** က deploy တစ်ခုနဲ့ တကယ့် transaction ကို ဆက်ထားရင်း ရှုပ်ထွေးမှု အများစုကို ပြင်ပေးတယ်။ နောက်မှ module တစ်ခုကို ခွဲထုတ်ရင်လည်း အခက်ဆုံး အလုပ် — နယ်နိမိတ် ရှာတာ — က ပြီးနေပြီ။",
        ],
      },
      callout: {
        kind: "good",
        en: "If teams can't keep boundaries inside one codebase, splitting it into services won't help: you'll get a distributed tangle instead.",
        my: "အဖွဲ့တွေက codebase တစ်ခုအတွင်း နယ်နိမိတ် မထိန်းနိုင်ရင် service တွေ ခွဲတာ မကူညီဘူး — distributed ရှုပ်ထွေးမှု ရလာမယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Module boundaries with owned tables",
          my: "Table ပိုင်တဲ့ module နယ်နိမိတ်",
        },
      ],
    },
    {
      kind: "solution",
      title: { en: "Split into services", my: "Service တွေ ခွဲ" },
      short: { en: "Services", my: "Service" },
      metrics: tiles(30, 15, 140),
      sceneState: { visible: [...split], mode: "microservices", extras: crowd },
      tags: [
        {
          anchor: "svc",
          tone: "good",
          en: "own code, own data, own deploys",
          my: "ကိုယ်ပိုင် code၊ data၊ deploy",
        },
      ],
      body: {
        en: [
          "**Microservices** take the modules all the way: Orders, Payments and Catalog each become a separate service, with its own codebase, **its own database**, and its own deploy, owned by one team. They talk over the network through APIs and events.",
          "Each team now ships when it's ready, 30 deploys a day across the shop. A bad Catalog deploy hurts browsing but not checkout, and each service scales and is built with whatever suits it.",
        ],
        my: [
          "**Microservice** တွေက module တွေကို အဆုံးထိ ယူသွားတယ် — Orders၊ Payments နဲ့ Catalog တစ်ခုချင်းက ကိုယ်ပိုင် codebase၊ **ကိုယ်ပိုင် database** နဲ့ ကိုယ်ပိုင် deploy ပါ သီးခြား service ဖြစ်လာပြီး အဖွဲ့တစ်ဖွဲ့က ပိုင်တယ်။ API နဲ့ event တွေကနေ network ပေါ်မှာ ဆက်သွယ်ကြတယ်။",
          "အခု အဖွဲ့တိုင်း အဆင်သင့်ဖြစ်ရင် ship တယ် — ဆိုင်တစ်ခုလုံးမှာ တစ်ရက် deploy ၃၀။ Catalog deploy မှားရင် browse ကို ထိခိုက်ပေမဲ့ checkout ကို မထိဘူး၊ service တစ်ခုချင်း ကိုယ်နဲ့ကိုက်တဲ့ နည်းနဲ့ scale လုပ်ပြီး တည်ဆောက်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "The defining rule: a service owns its data. Other services ask it through its API, never by reading its database.",
        my: "သတ်မှတ်ချက် rule — service တစ်ခုက ကိုယ့် data ကို ပိုင်တယ်။ တခြား service တွေက သူ့ database ကို ဖတ်တာ မဟုတ်ဘဲ သူ့ API ကနေပဲ မေးတယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Orders, Payments, Catalog services",
          my: "Orders၊ Payments၊ Catalog service",
        },
        { sign: "-", en: "The monolith", my: "Monolith" },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Function calls become network calls",
        my: "Function call တွေ network call ဖြစ်လာ",
      },
      short: { en: "The network", my: "Network" },
      metrics: tiles(30, 15, 320),
      sceneState: { visible: [...split], mode: "chatty", extras: crowd },
      tags: [
        {
          anchor: "svc",
          tone: "bad",
          en: "1 page = 4 network calls",
          my: "page ၁ ခု = network call ၄ ခု",
        },
      ],
      body: {
        en: [
          "What used to be a function call is now a network call: a thousand times slower, and able to **fail**, time out or be retried. The order page calls Orders, which calls Catalog and Payments, and p95 latency rises from 110 to 320 ms.",
          "Every lesson in the Reliability section now applies inside your own system: timeouts, retries, circuit breakers, idempotency. Partial failures become normal: Payments down while Orders is up.",
        ],
        my: [
          "အရင်က function call ဖြစ်ခဲ့တာ အခု network call ဖြစ်သွားပြီ — အဆတစ်ထောင် နှေးတယ်၊ **fail** နိုင်တယ်၊ timeout ဖြစ်နိုင်တယ်၊ retry လုပ်ရနိုင်တယ်။ Order page က Orders ကို ခေါ်တယ်၊ Orders က Catalog နဲ့ Payments ကို ခေါ်တယ်၊ p95 latency က 110 ကနေ 320 ms ကို တက်တယ်။",
          "Reliability section ထဲက lesson တိုင်း အခု ကိုယ့် system အတွင်းမှာ သက်ဆိုင်လာပြီ — timeout၊ retry၊ circuit breaker၊ idempotency။ တစ်စိတ်တစ်ပိုင်း failure တွေ ပုံမှန် ဖြစ်လာတယ် — Orders တက်နေတုန်း Payments ကျနေတာ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Services that must call each other for every request aren't independent. If two services always change and deploy together, they may belong together.",
        my: "Request တိုင်းအတွက် အချင်းချင်း ခေါ်ရတဲ့ service တွေက သီးခြား မဟုတ်ဘူး။ Service နှစ်ခုက အမြဲ အတူ ပြောင်းပြီး အတူ deploy လုပ်ရရင် အတူ နေသင့်တာ ဖြစ်နိုင်တယ်။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "Data split apart", my: "Data ကွဲထွက်" },
      short: { en: "Split data", my: "Data ခွဲ" },
      metrics: tiles(30, 15, 140),
      sceneState: { visible: [...split], mode: "microservices", extras: crowd },
      panel: {
        title: { en: "WHAT YOU LOSE", my: "ဆုံးရှုံးရတာ" },
        lines: [
          { en: "JOIN orders ⨝ products", my: "JOIN orders ⨝ products" },
          {
            en: "one transaction across areas",
            my: "နယ်ပယ်ကျော် transaction တစ်ခု",
          },
          { en: "one consistent backup", my: "တသမတ်တည်း backup တစ်ခု" },
          {
            en: "→ events, sagas, copies of data",
            my: "→ event၊ saga၊ data copy",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "With a database per service, the order page can't **join** orders with products. Placing an order can't reserve stock and charge payment in **one transaction**. Reports that span the business need their own pipeline.",
          "The answers are the tools from earlier lessons: publish events, keep local copies of the data you need, and coordinate multi-step changes with sagas. They work, but they're more code and eventual consistency where a monolith had neither.",
        ],
        my: [
          "Service တစ်ခုကို database တစ်ခုစီ ဆိုတော့ order page က order နဲ့ product ကို **join** မလုပ်နိုင်ဘူး။ Order တင်တာက stock သိမ်းတာနဲ့ ငွေဖြတ်တာကို **transaction တစ်ခုတည်း** မှာ မလုပ်နိုင်ဘူး။ Business တစ်ခုလုံးကို ဖြတ်တဲ့ report တွေမှာ ကိုယ်ပိုင် pipeline လိုတယ်။",
          "အဖြေတွေက အရင် lesson တွေက tool တွေပဲ — event publish လုပ်၊ လိုတဲ့ data ရဲ့ local copy ထား၊ အဆင့်များစွာ ပြောင်းလဲမှုကို saga နဲ့ ညှိ။ အလုပ်ဖြစ်တယ်၊ ဒါပေမဲ့ monolith မှာ မရှိခဲ့တဲ့ code ပိုများမှုနဲ့ eventual consistency ပါလာတယ်။",
        ],
      },
      callout: {
        kind: "next",
        en: "Coordinating a change across services without a shared transaction is the Sagas lesson.",
        my: "Shared transaction မရှိဘဲ service တွေကြား ပြောင်းလဲမှု ညှိတာက Sagas lesson ပဲ။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "Running many services", my: "Service အများကြီး run" },
      short: { en: "Operations", my: "Operation" },
      metrics: tiles(30, 15, 140),
      sceneState: { visible: [...split], mode: "microservices", extras: crowd },
      panel: {
        title: { en: "NOW YOU NEED", my: "အခု လိုတာ" },
        lines: [
          { en: "CI/CD per service", my: "service အလိုက် CI/CD" },
          { en: "service discovery", my: "service discovery" },
          { en: "tracing, central logs", my: "tracing၊ central log" },
          { en: "API versioning between teams", my: "အဖွဲ့ကြား API versioning" },
          {
            en: "a platform team to run it all",
            my: "အကုန် run ဖို့ platform team",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Twenty services means twenty pipelines, twenty dashboards, twenty sets of alerts, and a way for services to find each other. Debugging one slow request needs distributed tracing. Changing an API needs versioning and coordination between teams.",
          "Companies that succeed with microservices usually have a **platform team** that makes all of this the same and easy for every service. Without it, each team rebuilds the basics, badly.",
        ],
        my: [
          "Service ၂၀ ဆိုတာ pipeline ၂၀၊ dashboard ၂၀၊ alert ၂၀ စုံ၊ service တွေ အချင်းချင်း ရှာဖို့ နည်းလမ်း တစ်ခု။ နှေးတဲ့ request တစ်ခု debug လုပ်ဖို့ distributed tracing လိုတယ်။ API ပြောင်းဖို့ versioning နဲ့ အဖွဲ့ကြား ညှိနှိုင်းမှု လိုတယ်။",
          "Microservice နဲ့ အောင်မြင်တဲ့ ကုမ္ပဏီတွေမှာ ဒါအားလုံးကို service တိုင်းအတွက် တူတူ၊ လွယ်လွယ် ဖြစ်အောင် လုပ်ပေးတဲ့ **platform team** ရှိလေ့ရှိတယ်။ မရှိရင် အဖွဲ့တိုင်း အခြေခံတွေကို ပြန်ဆောက်ရပြီး မကောင်းဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Microservices trade code complexity for operational complexity. Make sure you can afford the operations before you make the trade.",
        my: "Microservice က code ရှုပ်ထွေးမှုကို operation ရှုပ်ထွေးမှုနဲ့ လဲတယ်။ မလဲခင် operation ကို တတ်နိုင်လား သေချာပါစေ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Strangle, don't rewrite", my: "Strangle လုပ်၊ ပြန်မရေးနဲ့" },
      short: { en: "Strangler", my: "Strangler" },
      metrics: tiles(4, 60, 115),
      sceneState: {
        visible: [...mono, "svc", "shard"],
        mode: "strangler",
        extras: crowd,
      },
      tags: [
        {
          anchor: "lb",
          tone: "good",
          en: "/orders → new service",
          my: "/orders → service အသစ်",
        },
      ],
      body: {
        en: [
          "Don't stop for a big rewrite; those take years and often fail. Use the **strangler fig** pattern: put a gateway in front of the monolith, build one new service, say Orders, and route only **/orders** to it. Everything else still goes to the monolith.",
          "Move its data across, retire the old orders code, then pick the next area. The monolith shrinks one slice at a time, and the shop keeps shipping features throughout.",
        ],
        my: [
          "ကြီးကြီးမားမား ပြန်ရေးဖို့ မရပ်ပါနဲ့ — အဲ့ဒါတွေက နှစ်ချီ ကြာပြီး fail တတ်တယ်။ **Strangler fig** pattern ကို သုံးပါ — monolith ရှေ့မှာ gateway တစ်ခု ထား၊ service အသစ် တစ်ခု (ဥပမာ Orders) ဆောက်ပြီး **/orders** ကိုပဲ အဲ့ဒီဆီ route လုပ်။ ကျန်တာ အားလုံး monolith ဆီ ဆက်သွားတယ်။",
          "သူ့ data ကို ရွှေ့၊ orders code ဟောင်းကို အနားပေး၊ ပြီးမှ နောက်နယ်ပယ်ကို ရွေး။ Monolith က တစ်ပိုင်းချင်း ကျုံ့သွားပြီး ဆိုင်က တစ်လျှောက်လုံး feature ဆက် ship နေတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Extract first what changes most often or scales differently. Leave stable, tangled code in the monolith; it isn't hurting anyone there.",
        my: "အပြောင်းအလဲ အများဆုံး ဒါမှမဟုတ် ကွဲပြားစွာ scale လုပ်ရတာကို အရင် ခွဲထုတ်ပါ။ တည်ငြိမ်ပြီး ရှုပ်ထွေးတဲ့ code ကို monolith မှာပဲ ထားပါ၊ အဲ့ဒီမှာ ဘယ်သူ့ကိုမှ မထိခိုက်ဘူး။",
      },
      changes: [
        {
          sign: "+",
          en: "Gateway routing /orders to a new service",
          my: "/orders ကို service အသစ်ဆီ route လုပ်တဲ့ gateway",
        },
      ],
    },
    {
      kind: "insight",
      title: {
        en: "Architecture follows teams",
        my: "Architecture က အဖွဲ့နောက် လိုက်",
      },
      short: { en: "Conway", my: "Conway" },
      metrics: tiles(30, 15, 140),
      sceneState: { visible: [...split], mode: "microservices", extras: crowd },
      panel: {
        title: { en: "ROUGH GUIDE", my: "အကြမ်းဖျင်း လမ်းညွှန်" },
        lines: [
          { en: "1–2 teams      → monolith", my: "အဖွဲ့ ၁–၂     → monolith" },
          {
            en: "3–6 teams      → modular monolith",
            my: "အဖွဲ့ ၃–၆     → modular monolith",
          },
          {
            en: "many teams     → services per team",
            my: "အဖွဲ့ အများကြီး → အဖွဲ့အလိုက် service",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**Conway's law**: systems end up shaped like the organisation that builds them. Microservices are mainly a tool for letting **many teams** work and ship independently. The service boundaries should match team boundaries.",
          "With two teams, twenty services is mostly cost. With twenty teams, one codebase is mostly friction. Let the number of teams, not fashion, decide.",
        ],
        my: [
          "**Conway's law** — system တွေက သူ့ကို တည်ဆောက်တဲ့ အဖွဲ့အစည်း ပုံစံ ဖြစ်လာတယ်။ Microservice တွေက **အဖွဲ့ အများကြီး** သီးခြားစီ အလုပ်လုပ်ပြီး ship နိုင်အောင် လုပ်ပေးတဲ့ tool ပဲ အဓိကပါ။ Service နယ်နိမိတ်တွေက အဖွဲ့ နယ်နိမိတ်တွေနဲ့ ကိုက်သင့်တယ်။",
          "အဖွဲ့ နှစ်ဖွဲ့နဲ့ service ၂၀ က အများအားဖြင့် ကုန်ကျစရိတ်ပဲ။ အဖွဲ့ ၂၀ နဲ့ codebase တစ်ခုက အများအားဖြင့် ပွတ်တိုက်မှုပဲ။ ခေတ်စား ဖက်ရှင် မဟုတ်ဘဲ အဖွဲ့ အရေအတွက်က ဆုံးဖြတ်ပါစေ။",
        ],
      },
      callout: {
        kind: "key",
        en: "A good service is one a single team can own completely: its code, data, deploys, on-call and roadmap.",
        my: "Service ကောင်းဆိုတာ အဖွဲ့ တစ်ဖွဲ့တည်းက အပြည့်အဝ ပိုင်နိုင်တဲ့ဟာပဲ — code၊ data၊ deploy၊ on-call နဲ့ roadmap။",
      },
    },
    {
      kind: "recap",
      title: {
        en: "Monolith vs microservices",
        my: "Monolith နှင့် microservice",
      },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(30, 15, 140),
      sceneState: { visible: [...split], mode: "microservices", extras: crowd },
      body: {
        en: [
          "Choose the shape your teams need:",
          {
            list: [
              "A **monolith** gives one deploy, fast in-process calls and real transactions; it's the right start.",
              "Growth pains come from team size and missing boundaries; a **modular monolith** fixes much of it.",
              "**Microservices** give independent deploys, scaling and failure isolation, each service owning its data.",
              "They cost network calls, split data (events, sagas) and much more operations work.",
              "Migrate with the **strangler** pattern, and draw service lines along **team** lines.",
            ],
          },
        ],
        my: [
          "ကိုယ့်အဖွဲ့တွေ လိုတဲ့ ပုံစံကို ရွေး —",
          {
            list: [
              "**Monolith** က deploy တစ်ခု၊ မြန်တဲ့ process အတွင်း call နဲ့ တကယ့် transaction ပေးတယ်၊ မှန်ကန်တဲ့ အစပဲ။",
              "ကြီးထွားမှု ဝေဒနာတွေက အဖွဲ့အရွယ်နဲ့ နယ်နိမိတ် မရှိတာကနေ လာတယ်၊ **modular monolith** က အများစုကို ပြင်တယ်။",
              "**Microservice** တွေက သီးခြား deploy၊ scale နဲ့ failure ခွဲထားမှုကို ပေးတယ်၊ service တစ်ခုချင်း ကိုယ့် data ကို ပိုင်တယ်။",
              "Network call၊ ကွဲထွက်တဲ့ data (event၊ saga) နဲ့ operation အလုပ် အများကြီး ပိုကုန်တယ်။",
              "**Strangler** pattern နဲ့ ရွှေ့ပြီး service မျဉ်းကို **အဖွဲ့** မျဉ်းအတိုင်း ဆွဲပါ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Service Discovery. With services coming and going on changing addresses, how does Orders find Payments?",
        my: "နောက်တစ်ခု — Service Discovery။ ပြောင်းနေတဲ့ address တွေပေါ်မှာ service တွေ လာလိုက် ထွက်လိုက် ဖြစ်နေတဲ့အခါ Orders က Payments ကို ဘယ်လို ရှာမလဲ?",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A new product with one team of five. What's the sensible starting architecture?",
        my: "Team ငါးယောက် တစ်ဖွဲ့နဲ့ product အသစ်။ သင့်တော်တဲ့ စတင် architecture ဘာလဲ?",
      },
      choices: [
        {
          en: "A well-structured monolith",
          my: "ကောင်းကောင်း ဖွဲ့စည်းထားတဲ့ monolith",
        },
        { en: "Twenty microservices", my: "Microservice နှစ်ဆယ်" },
        {
          en: "A service per database table",
          my: "Database table တစ်ခုကို service တစ်ခု",
        },
        {
          en: "Serverless functions for every line",
          my: "Line တိုင်းအတွက် serverless function",
        },
      ],
      answer: 0,
      why: {
        en: "One deploy, in-process calls and real transactions. Split later along boundaries you've actually learned.",
        my: "Deploy တစ်ခု၊ in-process call နဲ့ တကယ့် transaction။ တကယ် သင်ယူခဲ့ရတဲ့ နယ်နိမိတ်တွေ အတိုင်း နောက်မှ ခွဲပါ။",
      },
    },
    {
      prompt: {
        en: "In microservices, who should read and write the Orders data?",
        my: "Microservice တွေမှာ Orders data ကို ဘယ်သူ ဖတ်၊ ရေးသင့်လဲ?",
      },
      choices: [
        {
          en: "Any service, directly in the database",
          my: "ဘယ် service မဆို database ထဲ တိုက်ရိုက်",
        },
        {
          en: "Only the Orders service; others ask it or listen to its events",
          my: "Orders service ပဲ၊ တခြားတွေက သူ့ကို မေး ဒါမှမဟုတ် သူ့ event ကို နားထောင်",
        },
        { en: "Only the front end", my: "Front end ပဲ" },
        { en: "Nobody", my: "ဘယ်သူမှ" },
      ],
      answer: 1,
      why: {
        en: "Each service owns its data. Shared tables couple services so tightly they can't deploy independently.",
        my: "Service တစ်ခုချင်းက ကိုယ့် data ကို ပိုင်တယ်။ Shared table တွေက service တွေကို သီးခြား deploy မလုပ်နိုင်လောက်အောင် တင်းတင်း ချည်တယ်။",
      },
    },
    {
      prompt: {
        en: "How do you move off a large monolith without a risky big-bang rewrite?",
        my: "Monolith ကြီးကနေ အန္တရာယ်များတဲ့ big-bang rewrite မလုပ်ဘဲ ဘယ်လို ပြောင်းမလဲ?",
      },
      choices: [
        { en: "Freeze features for a year", my: "Feature တွေ တစ်နှစ် ရပ်" },
        {
          en: "The strangler pattern: route one feature at a time to new code",
          my: "Strangler pattern — feature တစ်ခုချင်းကို code အသစ်ဆီ route",
        },
        { en: "Copy the database nightly", my: "Database ကို ညတိုင်း copy" },
        { en: "Rename the monolith", my: "Monolith နာမည် ပြောင်း" },
      ],
      answer: 1,
      why: {
        en: "A routing layer sends one path at a time to the new service, so the old system shrinks while everything keeps working.",
        my: "Routing layer က path တစ်ခုချင်းကို service အသစ်ဆီ ပို့တော့ အားလုံး ဆက်အလုပ်လုပ်နေတုန်း system ဟောင်း ကျုံ့သွားတယ်။",
      },
    },
  ],
} satisfies LessonInput;
