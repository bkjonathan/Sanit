import type { LessonInput } from "@/lib/content/schema";

/**
 * Pub/Sub & Events: an Orders service that calls every other service after
 * each order. Publishing an event instead decouples them; subscribers come
 * and go freely. Event content, the dual-write problem and the outbox, event
 * logs and replay, and the costs of events.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(p95: number, deps: number, lost: number): Metrics {
  return [
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 300 ? "ok" : p95 < 1000 ? "warn" : "bad",
    },
    { id: "deps", value: deps, health: deps === 0 ? "ok" : "warn" },
    { id: "lostEvents", value: lost, health: lost === 0 ? "ok" : "bad" },
  ];
}

const subs = ["app", "queue", "svc", "svc2", "svc3"] as const;

export default {
  slug: "pub-sub-events",
  section: "communication",
  order: 3,
  minutes: 12,
  level: "intermediate",
  title: { en: "Pub/Sub & Events", my: "Pub/Sub နှင့် Event များ" },
  summary: {
    en: "Announce what happened and let any service react. Publishing events to a topic, adding subscribers freely, the outbox pattern, and replaying history.",
    my: "ဖြစ်ခဲ့တာကို ကြေညာပြီး ဘယ် service မဆို တုံ့ပြန်ခွင့်ပေးမယ်။ Topic ဆီ event publish လုပ်တာ၊ subscriber တွေ လွတ်လွတ်လပ်လပ် ထည့်တာ၊ outbox pattern နဲ့ မှတ်တမ်းကို ပြန် replay လုပ်တာ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Publishing events to a topic",
      my: "Topic ဆီ event publish လုပ်နည်း",
    },
    {
      unlockAtStep: 3,
      en: "Queues vs topics",
      my: "Queue နဲ့ topic",
    },
    {
      unlockAtStep: 5,
      en: "What to put in an event",
      my: "Event ထဲ ဘာထည့်မလဲ",
    },
    {
      unlockAtStep: 7,
      en: "The outbox pattern",
      my: "Outbox pattern",
    },
    {
      unlockAtStep: 8,
      en: "Event logs and replay",
      my: "Event log နဲ့ replay",
    },
  ],
  scene: {
    nodes: ["app", "db", "worker2", "queue", "svc", "svc2", "svc3", "worker"],
    layout: {
      app: { x: 130, y: 220 },
      db: { x: 120, y: 355 },
      worker2: { x: 265, y: 345 },
      queue: { x: 335, y: 215 },
      svc: { x: 540, y: 80 },
      svc2: { x: 575, y: 205 },
      svc3: { x: 540, y: 335 },
      worker: { x: 385, y: 80 },
    },
    panel: "top-left",
    names: {
      app: { en: "Orders", my: "Orders" },
      db: { en: "Orders DB", my: "Orders DB" },
      queue: { en: "order-events", my: "order-events" },
      svc: { en: "Email", my: "Email" },
      svc2: { en: "Inventory", my: "Inventory" },
      svc3: { en: "Analytics", my: "Analytics" },
      worker: { en: "Loyalty", my: "Loyalty" },
      worker2: { en: "Outbox relay", my: "Outbox relay" },
    },
    legend: {
      fill: { en: "event / write", my: "event / write" },
      handshake: { en: "handled", my: "ကိုင်တွယ်ပြီး" },
      error: { en: "crash", my: "crash" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Orders calls everyone",
        my: "Orders က လူတိုင်းကို ခေါ်",
      },
      short: { en: "Coupled", my: "တွဲချည်" },
      metrics: tiles(1600, 3, 0),
      sceneState: {
        visible: ["app", "svc", "svc2", "svc3"],
        mode: "directcalls",
      },
      tags: [
        {
          anchor: "svc3",
          tone: "bad",
          en: "slow today: checkout waits",
          my: "ဒီနေ့ နှေး: checkout စောင့်",
        },
      ],
      body: {
        en: [
          "After every order, the Orders service calls **Email** (send a receipt), **Inventory** (reserve stock) and **Analytics** (record a sale), one after another, before answering. Analytics is slow today, so every checkout takes 1.6 seconds.",
          "Worse, Orders must **know about** every service that cares about orders. When the Loyalty team wants to award points, they need a change to Orders, a code review from that team, and a deploy.",
        ],
        my: [
          "Order တိုင်းပြီးရင် Orders service က ဖြေမပေးခင် **Email** (ပြေစာ ပို့)၊ **Inventory** (stock သိမ်း)၊ **Analytics** (အရောင်း မှတ်) ကို တစ်ခုပြီး တစ်ခု ခေါ်တယ်။ ဒီနေ့ Analytics နှေးနေတော့ checkout တိုင်း ၁.၆ စက္ကန့် ကြာတယ်။",
          "ပိုဆိုးတာက order တွေကို ဂရုစိုက်တဲ့ service တိုင်းကို Orders က **သိထား** ရတယ်။ Loyalty အဖွဲ့က point ပေးချင်ရင် Orders ကို ပြင်ရမယ်၊ အဲ့အဖွဲ့ရဲ့ code review လိုမယ်၊ deploy လုပ်ရမယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "When one service has to call everyone who cares about its changes, every new feature elsewhere becomes a change to it.",
        my: "Service တစ်ခုက သူ့ပြောင်းလဲမှုကို ဂရုစိုက်သူ အားလုံးကို ခေါ်ရရင် တခြားနေရာက feature အသစ်တိုင်းက သူ့ကို ပြင်ရတဲ့ ကိစ္စ ဖြစ်လာတယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "Publish an event", my: "Event publish လုပ်" },
      short: { en: "Publish", my: "Publish" },
      metrics: tiles(120, 0, 0),
      sceneState: { visible: [...subs], mode: "publish" },
      tags: [
        {
          anchor: "queue",
          tone: "good",
          en: "OrderPlaced → every subscriber",
          my: "OrderPlaced → subscriber တိုင်း",
        },
      ],
      body: {
        en: [
          "Instead, Orders **publishes** one event, **OrderPlaced**, to a **topic** and answers immediately. It doesn't know or care who's listening. Email, Inventory and Analytics each **subscribe** to the topic, and each gets its own copy of every event.",
          "Checkout is back to 120 ms. If Analytics is slow or down, its copies simply wait for it, and nobody else notices.",
        ],
        my: [
          "အဲ့အစား Orders က **OrderPlaced** event တစ်ခုကို **topic** ဆီ **publish** လုပ်ပြီး ချက်ချင်း ဖြေတယ်။ ဘယ်သူ နားထောင်နေလဲ မသိဘူး၊ ဂရုလည်း မစိုက်ဘူး။ Email၊ Inventory နဲ့ Analytics တစ်ခုချင်းက topic ကို **subscribe** လုပ်ထားပြီး event တိုင်းရဲ့ ကိုယ်ပိုင် copy ကို ရတယ်။",
          "Checkout က 120 ms ကို ပြန်ရောက်ပြီ။ Analytics နှေးနေရင် ဒါမှမဟုတ် ကျနေရင် သူ့ copy တွေက သူ့ကို စောင့်နေရုံပဲ၊ ကျန်တဲ့ ဘယ်သူမှ မသိဘူး။",
        ],
      },
      callout: {
        kind: "good",
        en: "Name events in the past tense for things that happened (OrderPlaced, PaymentFailed), not commands (SendEmail). Subscribers decide what to do.",
        my: "Event တွေကို ဖြစ်ခဲ့ပြီးတဲ့ အရာအတွက် past tense နဲ့ နာမည်ပေးပါ (OrderPlaced၊ PaymentFailed)၊ command (SendEmail) မဟုတ်ဘဲ။ ဘာလုပ်မလဲ subscriber တွေက ဆုံးဖြတ်တယ်။",
      },
      changes: [
        { sign: "+", en: "order-events topic", my: "order-events topic" },
        {
          sign: "-",
          en: "Direct calls from Orders",
          my: "Orders ဆီက တိုက်ရိုက် call",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "Queue or topic", my: "Queue လား topic လား" },
      short: { en: "Queue vs topic", my: "Queue vs topic" },
      metrics: tiles(120, 0, 0),
      sceneState: { visible: [...subs], mode: "publish" },
      panel: {
        title: { en: "WHO GETS A MESSAGE?", my: "MESSAGE ကို ဘယ်သူ ရလဲ" },
        lines: [
          {
            en: "queue: one of the workers",
            my: "queue: worker တွေထဲက တစ်လုံး",
          },
          {
            en: "topic: every subscriber",
            my: "topic: subscriber တိုင်း",
            highlight: true,
          },
          {
            en: "inside a subscriber: its workers share",
            my: "subscriber အတွင်း: worker တွေ ခွဲယူ",
          },
        ],
      },
      body: {
        en: [
          "A **queue** shares out work: each message goes to **one** worker. A **topic** broadcasts news: each event goes to **every** subscriber. Most systems combine them. Each subscribing service gets its own queue fed by the topic, and its workers share that queue.",
          "So Email can run three workers and Analytics one, and each still sees every order exactly as if it were the only subscriber.",
        ],
        my: [
          "**Queue** က အလုပ်ကို ခွဲဝေတယ် — message တစ်ခုချင်း worker **တစ်လုံး** ဆီ သွားတယ်။ **Topic** က သတင်းကို ထုတ်လွှင့်တယ် — event တစ်ခုချင်း subscriber **တိုင်း** ဆီ သွားတယ်။ System အများစုက နှစ်ခုကို ပေါင်းသုံးတယ်။ Subscribe လုပ်တဲ့ service တစ်ခုချင်းမှာ topic က ကျွေးတဲ့ ကိုယ်ပိုင် queue ရှိပြီး သူ့ worker တွေက အဲ့ queue ကို ခွဲယူကြတယ်။",
          "ဒါကြောင့် Email က worker သုံးလုံး၊ Analytics က တစ်လုံး run နိုင်ပြီး တစ်ခုချင်းက subscriber တစ်ခုတည်း ဖြစ်သလိုပဲ order တိုင်းကို မြင်ရတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Kafka calls these consumer groups: every group reads every event; inside a group, partitions are split among its consumers.",
        my: "Kafka က ဒါတွေကို consumer group လို့ ခေါ်တယ် — group တိုင်းက event တိုင်းကို ဖတ်တယ်၊ group အတွင်းမှာ partition တွေကို consumer တွေကြား ခွဲတယ်။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "New subscribers, no changes",
        my: "Subscriber အသစ်၊ ပြင်စရာ မလို",
      },
      short: { en: "Add Loyalty", my: "Loyalty ထည့်" },
      metrics: tiles(120, 0, 0),
      sceneState: { visible: [...subs, "worker"], mode: "publish" },
      tags: [
        {
          anchor: "worker",
          tone: "good",
          en: "subscribed today; Orders unchanged",
          my: "ဒီနေ့ subscribe; Orders မပြောင်း",
        },
      ],
      body: {
        en: [
          "The Loyalty team subscribes their new service to order-events and starts awarding points. They **didn't touch Orders**: no code change, no review, no deploy. Next month a fraud-check service joins the same way.",
          "This is the main gift of events: the producer and its consumers can **change independently**. Teams add behaviour around an event without negotiating with the team that publishes it.",
        ],
        my: [
          "Loyalty အဖွဲ့က သူတို့ service အသစ်ကို order-events ကို subscribe လုပ်ပြီး point ပေးစတယ်။ သူတို့ **Orders ကို မထိဘူး** — code မပြင်၊ review မလို၊ deploy မလို။ နောက်လမှာ fraud-check service က ဒီနည်းအတိုင်း ဝင်လာတယ်။",
          "ဒါ event တွေရဲ့ အဓိက လက်ဆောင်ပဲ — producer နဲ့ သူ့ consumer တွေက **သီးခြားစီ ပြောင်းနိုင်** တယ်။ Event ကို publish လုပ်တဲ့ အဖွဲ့နဲ့ မညှိဘဲ အဖွဲ့တွေက event တစ်ခုပတ်လည်မှာ behaviour ထည့်နိုင်တယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "The flip side: nobody can see the whole flow in one place. Keep a list of who subscribes to what, or you'll be surprised by a forgotten consumer.",
        my: "ပြောင်းပြန်ဘက်က — flow တစ်ခုလုံးကို နေရာတစ်ခုမှာ ဘယ်သူမှ မမြင်ရဘူး။ ဘယ်သူ ဘာကို subscribe လုပ်လဲ စာရင်း ထားပါ၊ မဟုတ်ရင် မေ့နေတဲ့ consumer တစ်ခုကြောင့် အံ့သြရမယ်။",
      },
      changes: [
        { sign: "+", en: "Loyalty subscriber", my: "Loyalty subscriber" },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "What goes in an event",
        my: "Event ထဲ ဘာထည့်မလဲ",
      },
      short: { en: "Event content", my: "Event content" },
      metrics: tiles(120, 0, 0),
      sceneState: { visible: [...subs, "worker"], mode: "publish" },
      panel: {
        title: { en: "OrderPlaced v2", my: "OrderPlaced v2" },
        lines: [
          { en: "event_id: 7c1…  at: 2026-12-01T09:14Z" },
          { en: "order_id: 918  customer_id: 4821" },
          { en: "items: [{sku, qty, price}]  total: 24.50" },
          {
            en: "enough to act without calling back",
            my: "ပြန်ခေါ်စရာ မလိုဘဲ လုပ်နိုင်လောက်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          'A thin event ("order 918 was placed") forces every subscriber to **call Orders back** for the details, so Orders gets a burst of reads after each order and is coupled again. A full event carries the facts subscribers need: items, totals, customer.',
          "Treat the event as a **public contract**, just like an API: give it an ID and a time, add fields rather than renaming them, and version it when you must break it.",
        ],
        my: [
          'ပါးတဲ့ event ("order 918 တင်ပြီးပြီ") က subscriber တိုင်းကို အသေးစိတ်အတွက် **Orders ကို ပြန်ခေါ်** ခိုင်းတယ်၊ ဒါကြောင့် order တိုင်းပြီးရင် Orders က read တွေ တဖွဲဖွဲ ရပြီး ပြန်တွဲချည်သွားတယ်။ ပြည့်စုံတဲ့ event က subscriber တွေ လိုတဲ့ အချက်အလက်တွေ ပါတယ် — item၊ total၊ customer။',
          "Event ကို API လိုပဲ **public contract** အဖြစ် သဘောထားပါ — ID နဲ့ အချိန် ပေး၊ field နာမည် မပြောင်းဘဲ ထပ်ထည့်၊ မဖြစ်မနေ ပျက်စေရမှ version ခွဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "A schema registry (Avro, Protobuf or JSON Schema) can reject an incompatible event before it's published.",
        my: "Schema registry (Avro၊ Protobuf ဒါမှမဟုတ် JSON Schema) က မကိုက်ညီတဲ့ event ကို publish မလုပ်ခင် ငြင်းပေးနိုင်တယ်။",
      },
    },
    {
      kind: "problem",
      title: {
        en: "Saved, but never published",
        my: "သိမ်းပြီး၊ ဒါပေမဲ့ publish မဖြစ်",
      },
      short: { en: "Dual write", my: "Dual write" },
      metrics: tiles(120, 0, 12),
      sceneState: { visible: [...subs, "db"], mode: "dualwrite" },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "crashed before publishing",
          my: "publish မလုပ်ခင် crash",
        },
      ],
      body: {
        en: [
          "Orders saves the order to its database, then publishes the event. A deploy restarts the server **between those two steps**. The order exists, but no event was sent: no receipt, no stock reserved, no points. Last week that happened 12 times.",
          "Swap the order and it's worse: publish first, then fail to save, and the world reacts to an order that doesn't exist. Writing to two systems can't be made atomic by doing them one after another.",
        ],
        my: [
          "Orders က order ကို database ထဲ သိမ်းပြီးမှ event publish လုပ်တယ်။ **အဲ့ အဆင့်နှစ်ခုကြား** deploy တစ်ခုက server ကို restart လုပ်လိုက်တယ်။ Order ရှိတယ်၊ ဒါပေမဲ့ event မပို့ရဘူး — ပြေစာ မရ၊ stock မသိမ်း၊ point မရ။ ပြီးခဲ့တဲ့ အပတ်က ၁၂ ခါ ဖြစ်ခဲ့တယ်။",
          "အစီအစဉ်ကို လဲလိုက်ရင် ပိုဆိုးတယ် — အရင် publish၊ ပြီးမှ သိမ်းတာ fail ရင် မရှိတဲ့ order ကို လောကကြီးက တုံ့ပြန်ကုန်မယ်။ System နှစ်ခုကို ရေးတာကို တစ်ခုပြီး တစ်ခု လုပ်ရုံနဲ့ atomic ဖြစ်အောင် မလုပ်နိုင်ဘူး။",
        ],
      },
      callout: {
        kind: "watch",
        en: "This dual-write bug is rare per request and certain at scale. It shows up as data that slowly drifts between services.",
        my: "ဒီ dual-write bug က request တစ်ခုချင်းအတွက် ရှားပေမဲ့ scale ကြီးရင် သေချာပေါက် ဖြစ်တယ်။ Service တွေကြား data တဖြည်းဖြည်း လွဲလာတာအဖြစ် ပေါ်လာတယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "The outbox", my: "Outbox" },
      short: { en: "Outbox", my: "Outbox" },
      metrics: tiles(130, 0, 0),
      sceneState: { visible: [...subs, "db", "worker2"], mode: "outbox" },
      tags: [
        {
          anchor: "worker2",
          tone: "good",
          en: "publishes rows from the outbox",
          my: "outbox ထဲက row တွေကို publish",
        },
      ],
      body: {
        en: [
          "Write the event into an **outbox table** in the same database, in the **same transaction** as the order. Either both rows are saved or neither is. A small **relay** then reads new outbox rows and publishes them, marking each as sent.",
          "If the relay crashes, it re-reads unsent rows on restart, so events are published **at least once**, never lost. Subscribers, being idempotent, ignore the occasional duplicate.",
        ],
        my: [
          "Event ကို database တူတူထဲက **outbox table** ထဲ order နဲ့ **transaction တစ်ခုတည်း** မှာ ရေးပါ။ Row နှစ်ခုလုံး သိမ်းမယ်၊ ဒါမှမဟုတ် ဘာမှ မသိမ်းဘူး။ ပြီးရင် **relay** သေးသေးလေး တစ်ခုက outbox row အသစ်တွေကို ဖတ်ပြီး publish လုပ်ကာ တစ်ခုချင်း ပို့ပြီးလို့ မှတ်တယ်။",
          "Relay crash ဖြစ်ရင် ပြန်တက်တဲ့အခါ မပို့ရသေးတဲ့ row တွေကို ပြန်ဖတ်တယ်၊ ဒါကြောင့် event တွေ **အနည်းဆုံး တစ်ခါ** publish ဖြစ်မယ်၊ ဘယ်တော့မှ မပျောက်ဘူး။ Idempotent ဖြစ်တဲ့ subscriber တွေက တစ်ခါတလေ ထပ်လာတာကို လျစ်လျူရှုတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Change data capture (CDC) is the same idea without the relay polling: a tool reads the database's own log and publishes changes.",
        my: "Change data capture (CDC) က relay က poll မလုပ်ဘဲ အယူအဆ တူတူပဲ — tool တစ်ခုက database ကိုယ်ပိုင် log ကို ဖတ်ပြီး ပြောင်းလဲမှုတွေကို publish လုပ်တယ်။",
      },
      changes: [
        { sign: "+", en: "Outbox table + relay", my: "Outbox table + relay" },
      ],
    },
    {
      kind: "technique",
      title: { en: "Keep the history", my: "မှတ်တမ်းကို ထား" },
      short: { en: "Replay", my: "Replay" },
      metrics: tiles(120, 0, 0),
      sceneState: { visible: [...subs, "worker"], mode: "replayevents" },
      tags: [
        {
          anchor: "worker",
          tone: "good",
          en: "reading a year of orders",
          my: "တစ်နှစ်စာ order ကို ဖတ်နေ",
        },
      ],
      body: {
        en: [
          "Classic brokers delete a message once every subscriber has it. A **log-based** broker like Kafka **keeps events** for days, months or forever, and each subscriber just tracks how far it has read.",
          "That changes what's possible. Loyalty joins and **replays a year of orders** to give existing customers their points. A subscriber with a bug can be fixed and rewound. A new search index can be built from the full history.",
        ],
        my: [
          "ရိုးရိုး broker တွေက subscriber တိုင်း ရပြီးရင် message ကို ဖျက်တယ်။ Kafka လို **log အခြေခံ** broker တစ်ခုက **event တွေကို** ရက်၊ လ ဒါမှမဟုတ် အမြဲ **ထားတယ်**၊ subscriber တစ်ခုချင်းက ဘယ်အထိ ဖတ်ပြီးပြီလဲ မှတ်ထားရုံပဲ။",
          "ဒါက ဖြစ်နိုင်တာတွေကို ပြောင်းစေတယ်။ Loyalty ဝင်လာပြီး ရှိပြီးသား customer တွေကို point ပေးဖို့ **တစ်နှစ်စာ order ကို replay** လုပ်တယ်။ Bug ပါတဲ့ subscriber ကို ပြင်ပြီး နောက်ပြန်ရစ်လို့ရတယ်။ Search index အသစ်ကို မှတ်တမ်း အပြည့်ကနေ တည်ဆောက်လို့ရတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "With a retained log, events become a source of truth you can rebuild other data from. Taken all the way, that's event sourcing.",
        my: "ထိန်းထားတဲ့ log နဲ့ဆို event တွေက တခြား data တွေကို ပြန်တည်ဆောက်လို့ရတဲ့ source of truth ဖြစ်လာတယ်။ အဆုံးထိ ယူသွားရင် event sourcing ပဲ။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "What events cost", my: "Event က ဘာကုန်ကျလဲ" },
      short: { en: "Costs", my: "ကုန်ကျ" },
      metrics: tiles(120, 0, 0),
      sceneState: { visible: [...subs, "worker"], mode: "publish" },
      panel: {
        title: { en: "THE PRICE", my: "ပေးရတဲ့ ဈေး" },
        lines: [
          {
            en: "eventually consistent views",
            my: "eventually consistent ဖြစ်တဲ့ view",
          },
          {
            en: "flows hard to see end to end",
            my: "flow ကို အစအဆုံး မြင်ရ ခက်",
          },
          { en: "duplicates and reordering", my: "duplicate နဲ့ အစီအစဉ်ပြောင်း" },
          {
            en: "events are contracts forever",
            my: "event တွေက အမြဲတမ်း contract",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          'Events trade direct control for independence. Subscribers update **a moment later**, so the order page may show "points pending" for a second. A business flow spread across five subscribers is hard to trace without good observability.',
          "Use events for facts other teams care about, and direct calls when the caller truly **needs the answer now**, like checking stock before accepting an order.",
        ],
        my: [
          'Event တွေက တိုက်ရိုက် ထိန်းချုပ်မှုကို လွတ်လပ်မှုနဲ့ လဲတယ်။ Subscriber တွေက **ခဏကြာမှ** update ဖြစ်တော့ order page က "point ဆိုင်းငံ့" ကို တစ်စက္ကန့်လောက် ပြနိုင်တယ်။ Subscriber ငါးခုပေါ် ပြန့်နေတဲ့ business flow ကို observability ကောင်းကောင်း မရှိရင် လိုက်ရှာရ ခက်တယ်။',
          "တခြားအဖွဲ့တွေ ဂရုစိုက်တဲ့ အချက်အလက်တွေအတွက် event သုံး၊ order လက်မခံခင် stock စစ်တာလို ခေါ်သူက **အဖြေကို အခု တကယ်လိုရင်** တိုက်ရိုက် call သုံး။",
        ],
      },
      callout: {
        kind: "next",
        en: "Tracing a request across services is the Observability lesson. Coordinating multi-step business flows over events is Sagas.",
        my: "Service တွေကြား request ကို လိုက်ရှာတာ Observability lesson၊ event တွေပေါ်မှာ အဆင့်များစွာ business flow ညှိတာ Sagas lesson။",
      },
    },
    {
      kind: "recap",
      title: { en: "Pub/sub & events", my: "Pub/sub နှင့် event များ" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(120, 0, 0),
      sceneState: { visible: [...subs, "worker"], mode: "publish" },
      body: {
        en: [
          "Say what happened; let others decide what to do:",
          {
            list: [
              "A producer **publishes** an event to a **topic**; every **subscriber** gets its own copy.",
              "Queues share work among workers; topics broadcast to every subscriber; most systems combine both.",
              "New subscribers join **without changing the producer**.",
              "Events are contracts: carry the facts subscribers need, add fields, version carefully.",
              "Use an **outbox** so saving and publishing can't diverge; keep a **log** to replay history.",
            ],
          },
        ],
        my: [
          "ဘာဖြစ်ခဲ့လဲ ပြော၊ ဘာလုပ်မလဲ တခြားသူတွေကို ဆုံးဖြတ်ခိုင်း —",
          {
            list: [
              "Producer က event ကို **topic** ဆီ **publish** လုပ်တယ်၊ **subscriber** တိုင်း ကိုယ်ပိုင် copy ရတယ်။",
              "Queue က worker တွေကြား အလုပ် ခွဲတယ်၊ topic က subscriber တိုင်းကို ထုတ်လွှင့်တယ်၊ system အများစုက နှစ်ခုလုံး ပေါင်းသုံးတယ်။",
              "Subscriber အသစ်တွေ **producer ကို မပြောင်းဘဲ** ဝင်လာတယ်။",
              "Event တွေက contract — subscriber လိုတဲ့ အချက်အလက်တွေ ထည့်၊ field ထပ်ထည့်၊ version ကို ဂရုတစိုက် ခွဲ။",
              "သိမ်းတာနဲ့ publish လုပ်တာ မကွဲအောင် **outbox** သုံး၊ မှတ်တမ်းကို replay လုပ်ဖို့ **log** ထား။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Real-time Updates. Events between services are one thing. How do you push them all the way to a user's screen?",
        my: "နောက်တစ်ခု — Real-time Updates။ Service တွေကြား event က တစ်ကိစ္စ။ User ရဲ့ screen အထိ ဘယ်လို push လုပ်မလဲ?",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Five teams want to react to OrderPlaced. With a topic, what changes in the Orders service when team six joins?",
        my: "အဖွဲ့ ငါးခုက OrderPlaced ကို တုံ့ပြန်ချင်တယ်။ Topic သုံးရင် ခြောက်ခုမြောက် အဖွဲ့ ဝင်လာတဲ့အခါ Orders service မှာ ဘာပြောင်းလဲ?",
      },
      choices: [
        { en: "A new database", my: "Database အသစ်" },
        { en: "A new API call", my: "API call အသစ်" },
        {
          en: "Nothing; the new team just subscribes",
          my: "ဘာမှ မပြောင်း၊ အဖွဲ့အသစ်က subscribe ရုံပဲ",
        },
        { en: "A redeploy of every service", my: "Service တိုင်း redeploy" },
      ],
      answer: 2,
      why: {
        en: "Every subscriber gets its own copy; the producer doesn't know or care who's listening.",
        my: "Subscriber တိုင်း ကိုယ်ပိုင် copy ရတယ်၊ producer က ဘယ်သူ နားထောင်လဲ မသိ၊ ဂရုမစိုက်ဘူး။",
      },
    },
    {
      prompt: {
        en: "The service saves an order, then crashes before publishing the event. What pattern prevents this?",
        my: "Service က order ကို သိမ်းပြီးမှ event မ publish ခင် crash ဖြစ်တယ်။ ဘယ် pattern က ကာကွယ်လဲ?",
      },
      choices: [
        {
          en: "The outbox: write the event in the same transaction, publish it after",
          my: "Outbox — event ကို transaction တူတူထဲ ရေး၊ နောက်မှ publish",
        },
        { en: "Publishing twice", my: "နှစ်ခါ publish" },
        { en: "A bigger topic", my: "Topic ပိုကြီး" },
        {
          en: "Polling the database every minute",
          my: "Database ကို မိနစ်တိုင်း poll",
        },
      ],
      answer: 0,
      why: {
        en: "Saving and publishing are two systems; the outbox makes them one database write, relayed reliably afterwards.",
        my: "သိမ်းတာနဲ့ publish တာ system နှစ်ခု၊ outbox က database write တစ်ခု ဖြစ်အောင်လုပ်ပြီး နောက်မှ စိတ်ချရအောင် လွှဲပေးတယ်။",
      },
    },
    {
      prompt: {
        en: "What's the difference between a queue and a topic?",
        my: "Queue နဲ့ topic ဘာကွာလဲ?",
      },
      choices: [
        {
          en: "A queue shares work among workers; a topic gives every subscriber a copy",
          my: "Queue က worker တွေကြား အလုပ်ခွဲ၊ topic က subscriber တိုင်းကို copy ပေး",
        },
        { en: "None", my: "မကွာဘူး" },
        { en: "Topics are slower", my: "Topic က ပိုနှေး" },
        { en: "Queues can't scale", my: "Queue က scale မလုပ်နိုင်" },
      ],
      answer: 0,
      why: {
        en: "Most systems combine both: a topic fans out, and each subscribing service reads its copy through a queue.",
        my: "System အများစုက နှစ်ခုလုံး ပေါင်းသုံးတယ် — topic က fan out လုပ်ပြီး subscribe လုပ်တဲ့ service တစ်ခုချင်းက သူ့ copy ကို queue ကနေ ဖတ်တယ်။",
      },
    },
  ],
} satisfies LessonInput;
