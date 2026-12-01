import type { LessonInput } from "@/lib/content/schema";

/**
 * Sagas & Distributed Transactions: placing an order across Inventory,
 * Payments and Shipping. Why two-phase commit doesn't fit, sagas as steps
 * with compensations, orchestration vs choreography, durable saga state,
 * visible intermediate states, and ordering steps around the pivot.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(stuck: number, p95: number): Metrics {
  return [
    { id: "stuck", value: stuck, health: stuck === 0 ? "ok" : "bad" },
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 800 ? "ok" : p95 < 1500 ? "warn" : "bad",
    },
  ];
}

const direct = ["users", "app", "svc3", "svc2", "worker"] as const;
const bus = [...direct, "queue"] as const;
const crowd = { users: 40000 };

export default {
  slug: "sagas",
  section: "architecture",
  order: 3,
  minutes: 13,
  level: "advanced",
  title: {
    en: "Sagas & Distributed Tx",
    my: "Saga နှင့် Distributed Transaction",
  },
  summary: {
    en: "Keep a business process consistent across services without one big transaction: steps that each commit locally, and compensations that undo them when something later fails.",
    my: "Transaction ကြီး တစ်ခုမပါဘဲ service တွေကြား business process ကို တသမတ်တည်း ထိန်းမယ် — local မှာ commit လုပ်တဲ့ အဆင့်တွေနဲ့ နောက်မှ တစ်ခုခု fail ရင် သူတို့ကို undo လုပ်တဲ့ compensation တွေ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Why two-phase commit doesn't fit services",
      my: "Two-phase commit က service တွေနဲ့ ဘာလို့ မကိုက်လဲ",
    },
    {
      unlockAtStep: 4,
      en: "Compensating transactions",
      my: "Compensating transaction",
    },
    {
      unlockAtStep: 6,
      en: "Orchestration vs choreography",
      my: "Orchestration နဲ့ choreography",
    },
    {
      unlockAtStep: 7,
      en: "Making sagas survive crashes",
      my: "Saga ကို crash ကျော်ဖြတ်အောင် လုပ်နည်း",
    },
    {
      unlockAtStep: 9,
      en: "Ordering steps around the pivot",
      my: "Pivot ပတ်လည်မှာ အဆင့်တွေ စီနည်း",
    },
  ],
  scene: {
    nodes: ["users", "app", "queue", "svc3", "svc2", "worker"],
    layout: {
      users: { x: 90, y: 322 },
      app: { x: 200, y: 210 },
      queue: { x: 360, y: 215 },
      svc3: { x: 515, y: 85 },
      svc2: { x: 560, y: 215 },
      worker: { x: 515, y: 345 },
    },
    panel: "top-left",
    names: {
      app: { en: "Orders", my: "Orders" },
      svc3: { en: "Inventory", my: "Inventory" },
      svc2: { en: "Payments", my: "Payments" },
      worker: { en: "Shipping", my: "Shipping" },
      queue: { en: "events", my: "events" },
    },
    legend: {
      fill: { en: "step / event", my: "အဆင့် / event" },
      invalidate: { en: "compensation", my: "compensation" },
      error: { en: "step failed", my: "အဆင့် fail" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Half an order", my: "Order တစ်ဝက်" },
      short: { en: "Stuck", my: "ပိတ်မိ" },
      metrics: tiles(37, 900),
      sceneState: { visible: [...direct], mode: "nosaga", extras: crowd },
      tags: [
        {
          anchor: "svc3",
          tone: "bad",
          en: "stock reserved, never released",
          my: "stock သိမ်းပြီး ဘယ်တော့မှ မလွှတ်",
        },
      ],
      body: {
        en: [
          "Placing an order touches three services: **Inventory** reserves the item, **Payments** charges the card, **Shipping** books a courier. Each has its own database. Orders calls them one by one.",
          "Today the card is declined. Inventory has already reserved the last unit, and nothing tells it to let go. That item now shows **out of stock** to everyone. By evening, 37 orders are stuck like this.",
        ],
        my: [
          "Order တင်တာက service သုံးခုကို ထိတယ် — **Inventory** က ပစ္စည်းကို သိမ်း၊ **Payments** က card ကို ဖြတ်၊ **Shipping** က courier ကို book လုပ်။ တစ်ခုချင်းမှာ ကိုယ်ပိုင် database ရှိတယ်။ Orders က တစ်ခုပြီး တစ်ခု ခေါ်တယ်။",
          "ဒီနေ့ card ကို ငြင်းခံရတယ်။ Inventory က နောက်ဆုံး ပစ္စည်းကို သိမ်းပြီးသား၊ လွှတ်ဖို့ ဘယ်အရာကမှ မပြောဘူး။ အဲ့ပစ္စည်းက လူတိုင်းအတွက် **stock ကုန်** လို့ ပြနေပြီ။ ညနေရောက်တော့ order ၃၇ ခု ဒီလို ပိတ်မိနေတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Across services there's no shared database, so no ROLLBACK. Something has to undo finished steps explicitly.",
        my: "Service တွေကြား မျှသုံး database မရှိတော့ ROLLBACK မရှိဘူး။ ပြီးပြီးသား အဆင့်တွေကို တစ်ခုခုက ရှင်းရှင်းလင်းလင်း undo လုပ်ရမယ်။",
      },
    },
    {
      kind: "insight",
      title: {
        en: "Why not two-phase commit?",
        my: "Two-phase commit ဘာလို့ မသုံးလဲ",
      },
      short: { en: "Not 2PC", my: "2PC မဟုတ်" },
      metrics: tiles(37, 900),
      sceneState: { visible: [...direct], mode: "nosaga", extras: crowd },
      panel: {
        title: { en: "2PC ACROSS SERVICES", my: "SERVICE ကျော် 2PC" },
        lines: [
          {
            en: "locks held across network trips",
            my: "network ခရီးတွေကြား lock ကိုင်",
          },
          {
            en: "every service must be up at once",
            my: "service တိုင်း တစ်ပြိုင်နက် တက်နေရ",
          },
          {
            en: "coordinator crash → stuck locks",
            my: "coordinator crash → lock ပိတ်မိ",
          },
          {
            en: "external APIs can't take part",
            my: "အပြင် API တွေ မပါဝင်နိုင်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Two-phase commit, from the Transactions lesson, could make all three commit together. But it holds **locks across network calls**, needs every service available at the same moment, and blocks if the coordinator dies mid-way.",
          "And the card network or the courier's API will never join your transaction anyway. So most systems accept that a long business process **can't be one atomic transaction** and design for it.",
        ],
        my: [
          "Transactions lesson က two-phase commit က သုံးခုလုံးကို အတူ commit လုပ်စေနိုင်တယ်။ ဒါပေမဲ့ **network call တွေကြား lock** ကိုင်ထားတယ်၊ service တိုင်း တစ်ချိန်တည်း အဆင်သင့်ဖြစ်ဖို့ လိုတယ်၊ coordinator တစ်ဝက်မှာ သေရင် ပိတ်ဆို့သွားတယ်။",
          "Card network ဒါမှမဟုတ် courier ရဲ့ API ကလည်း ကိုယ့် transaction ထဲ ဘယ်တော့မှ ဝင်မှာ မဟုတ်ဘူး။ ဒါကြောင့် system အများစုက ရှည်လျားတဲ့ business process က **atomic transaction တစ်ခု ဖြစ်လို့ မရဘူး** ဆိုတာ လက်ခံပြီး အဲ့ဒါအတွက် design လုပ်ကြတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "A saga gives up atomicity (all at once) but keeps the business outcome consistent in the end: everything done, or everything undone.",
        my: "Saga က atomicity (တစ်ပြိုင်နက် အကုန်) ကို စွန့်ပေမဲ့ နောက်ဆုံးမှာ business ရလဒ်ကို တသမတ်တည်း ထိန်းတယ် — အကုန်ပြီး၊ ဒါမှမဟုတ် အကုန် undo။",
      },
    },
    {
      kind: "solution",
      title: { en: "A saga of local steps", my: "Local အဆင့်တွေနဲ့ saga" },
      short: { en: "Saga", my: "Saga" },
      metrics: tiles(0, 950),
      sceneState: { visible: [...direct], mode: "orchestrate", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "good",
          en: "reserve → charge → ship",
          my: "သိမ်း → ဖြတ် → ship",
        },
      ],
      body: {
        en: [
          "A **saga** is a sequence of steps. Each step is a **local transaction** in one service that commits on its own: reserve stock, charge card, book courier. For every step there's a **compensating** step that semantically undoes it: release stock, refund card, cancel courier.",
          "Here Orders acts as the **orchestrator**: it calls each step in order and records how far it got. When every step succeeds, the order is placed.",
        ],
        my: [
          "**Saga** ဆိုတာ အဆင့်တွေ အစဉ်လိုက် ဖြစ်တယ်။ အဆင့်တစ်ခုချင်းက service တစ်ခုထဲက ကိုယ့်ဘာသာ commit လုပ်တဲ့ **local transaction** — stock သိမ်း၊ card ဖြတ်၊ courier book။ အဆင့်တိုင်းအတွက် အဓိပ္ပာယ်အရ undo လုပ်တဲ့ **compensating** အဆင့် ရှိတယ် — stock လွှတ်၊ ငွေပြန်အမ်း၊ courier ပယ်ဖျက်။",
          "ဒီမှာ Orders က **orchestrator** အဖြစ် လုပ်တယ် — အဆင့်တစ်ခုချင်းကို အစဉ်လိုက် ခေါ်ပြီး ဘယ်အထိ ရောက်ပြီလဲ မှတ်ထားတယ်။ အဆင့်တိုင်း အောင်မြင်ရင် order တင်ပြီးပြီ။",
        ],
      },
      callout: {
        kind: "key",
        en: "A compensation isn't a rollback; it's a new action. A refund is a separate transaction, visible on the customer's statement.",
        my: "Compensation က rollback မဟုတ်ဘူး၊ လုပ်ဆောင်ချက် အသစ်ပဲ။ Refund က customer ရဲ့ statement မှာ မြင်ရတဲ့ သီးခြား transaction တစ်ခုပဲ။",
      },
      changes: [
        {
          sign: "+",
          en: "Saga: reserve → charge → ship",
          my: "Saga: သိမ်း → ဖြတ် → ship",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "When a step fails, compensate",
        my: "အဆင့် fail ရင် compensate",
      },
      short: { en: "Compensate", my: "Compensate" },
      metrics: tiles(0, 1100),
      sceneState: { visible: [...direct], mode: "compensate", extras: crowd },
      tags: [
        {
          anchor: "svc3",
          tone: "good",
          en: "release the reserved unit",
          my: "သိမ်းထားတဲ့ ပစ္စည်း လွှတ်",
        },
      ],
      body: {
        en: [
          'The card is declined again. This time the orchestrator knows step 1 succeeded and step 2 failed, so it runs the compensation for step 1: **release the stock**. The order ends as "payment failed", and the item is back on sale.',
          "Compensations run in **reverse order**, only for steps that completed. A failure at shipping would mean: refund the card, then release the stock.",
        ],
        my: [
          'Card ကို ထပ်ငြင်းခံရတယ်။ ဒီတစ်ခါ orchestrator က အဆင့် ၁ အောင်ပြီး အဆင့် ၂ fail တယ်လို့ သိတော့ အဆင့် ၁ ရဲ့ compensation ကို run တယ် — **stock ကို လွှတ်**။ Order က "payment fail" အဖြစ် ပြီးဆုံးပြီး ပစ္စည်း ပြန်ရောင်းလို့ ရပြီ။',
          "Compensation တွေကို ပြီးခဲ့တဲ့ အဆင့်တွေအတွက်ပဲ **ပြောင်းပြန် အစဉ်** နဲ့ run တယ်။ Shipping မှာ fail ရင် — card ကို ငွေပြန်အမ်း၊ ပြီးမှ stock လွှတ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Compensations can fail too. They must be retried until they succeed, so make every compensation idempotent.",
        my: "Compensation တွေလည်း fail နိုင်တယ်။ အောင်မြင်တဲ့အထိ retry လုပ်ရမှာမို့ compensation တိုင်းကို idempotent ဖြစ်အောင် လုပ်ပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "Compensation: release stock",
          my: "Compensation: stock လွှတ်",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Choreography: react to events",
        my: "Choreography — event ကို တုံ့ပြန်",
      },
      short: { en: "Choreography", my: "Choreography" },
      metrics: tiles(0, 1200),
      sceneState: { visible: [...bus], mode: "choreography", extras: crowd },
      panel: {
        title: { en: "THE EVENT CHAIN", my: "EVENT ကွင်းဆက်" },
        lines: [
          {
            en: "OrderPlaced    → Inventory reserves",
            my: "OrderPlaced    → Inventory သိမ်း",
          },
          {
            en: "StockReserved  → Payments charges",
            my: "StockReserved  → Payments ဖြတ်",
          },
          {
            en: "PaymentTaken   → Shipping books",
            my: "PaymentTaken   → Shipping book",
          },
          {
            en: "PaymentFailed  → Inventory releases",
            my: "PaymentFailed  → Inventory လွှတ်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The other style has no conductor. Each service **listens for events** and publishes its own: Orders publishes OrderPlaced, Inventory reserves and publishes StockReserved, Payments charges and publishes PaymentTaken, and so on.",
          "Failures are events too. When Payments publishes **PaymentFailed**, Inventory hears it and releases the stock. Nobody calls anybody directly.",
        ],
        my: [
          "နောက်ပုံစံ တစ်မျိုးမှာ ညွှန်ကြားသူ မရှိဘူး။ Service တစ်ခုချင်းက **event တွေကို နားထောင်** ပြီး ကိုယ့် event ကို publish လုပ်တယ် — Orders က OrderPlaced publish၊ Inventory က သိမ်းပြီး StockReserved publish၊ Payments က ဖြတ်ပြီး PaymentTaken publish၊ စသဖြင့်။",
          "Failure တွေလည်း event တွေပဲ။ Payments က **PaymentFailed** publish လုပ်ရင် Inventory က ကြားပြီး stock ကို လွှတ်တယ်။ ဘယ်သူမှ ဘယ်သူ့ကိုမှ တိုက်ရိုက် မခေါ်ဘူး။",
        ],
      },
      callout: {
        kind: "good",
        en: "Choreography reuses the pub/sub tools you already have: topics, outboxes and idempotent consumers.",
        my: "Choreography က ကိုယ့်မှာ ရှိပြီးသား pub/sub tool တွေကို ပြန်သုံးတယ် — topic၊ outbox နဲ့ idempotent consumer။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "Conductor or dance?", my: "ညွှန်ကြားသူလား၊ ကခုန်မှုလား" },
      short: { en: "Which style", my: "ဘယ်ပုံစံ" },
      metrics: tiles(0, 1200),
      sceneState: { visible: [...bus], mode: "chorecompensate", extras: crowd },
      panel: {
        title: {
          en: "ORCHESTRATION VS CHOREOGRAPHY",
          my: "ORCHESTRATION နဲ့ CHOREOGRAPHY",
        },
        lines: [
          {
            en: "orch: flow in one place, easy to read",
            my: "orch: flow က နေရာတစ်ခု၊ ဖတ်လွယ်",
          },
          {
            en: "orch: the orchestrator knows everyone",
            my: "orch: orchestrator က လူတိုင်းကို သိ",
          },
          {
            en: "choreo: loose, easy to add steps",
            my: "choreo: ချည်နှောင်မှု နည်း၊ အဆင့်ထည့်လွယ်",
          },
          {
            en: "choreo: flow scattered across services",
            my: "choreo: flow က service တွေပေါ် ပြန့်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**Orchestration** keeps the whole process in one place: easy to read, test and monitor, at the cost of one service that knows about all the others. **Choreography** keeps services loosely coupled, but the process exists only as a chain of reactions, which is hard to see or change once it grows past a few steps.",
          "A common rule: choreography for simple flows of two or three steps, orchestration once a process has branches, timeouts and many compensations.",
        ],
        my: [
          "**Orchestration** က process တစ်ခုလုံးကို နေရာတစ်ခုမှာ ထားတယ် — ဖတ်၊ test နဲ့ monitor လုပ်ရ လွယ်တယ်၊ ကျန်တာအားလုံးကို သိတဲ့ service တစ်ခု ရှိတာက ပေးရတဲ့ဈေး။ **Choreography** က service တွေကို ချည်နှောင်မှု နည်းအောင် ထားတယ်၊ ဒါပေမဲ့ process က တုံ့ပြန်မှု ကွင်းဆက် အဖြစ်ပဲ ရှိနေတော့ အဆင့် အနည်းငယ်ကျော်လာရင် မြင်ရ ခက်၊ ပြောင်းရ ခက်တယ်။",
          "အသုံးများတဲ့ rule — အဆင့် နှစ်ခု သုံးခု ရိုးရိုး flow အတွက် choreography၊ process မှာ branch၊ timeout နဲ့ compensation အများကြီး ပါလာရင် orchestration။",
        ],
      },
      callout: {
        kind: "key",
        en: 'Whichever you choose, you need to answer "where is order 918 right now?" in seconds. Plan that view from day one.',
        my: 'ဘာရွေးရွေး "order 918 အခု ဘယ်မှာလဲ?" ကို စက္ကန့်ပိုင်းနဲ့ ဖြေနိုင်ရမယ်။ အဲ့ view ကို ပထမနေ့ကတည်းက စီစဉ်ပါ။',
      },
    },
    {
      kind: "technique",
      title: { en: "Survive crashes mid-saga", my: "Saga တစ်ဝက်မှာ crash ကို ကျော်" },
      short: { en: "Durable", my: "Durable" },
      metrics: tiles(0, 950),
      sceneState: { visible: [...direct], mode: "orchestrate", extras: crowd },
      panel: {
        title: { en: "SAGA LOG: order 918", my: "SAGA LOG: order 918" },
        lines: [
          { en: "09:14:02 reserve stock   ✓" },
          { en: "09:14:03 charge card     ✓" },
          {
            en: "09:14:03 book courier    … (crashed)",
            my: "09:14:03 courier book   … (crash)",
            highlight: true,
          },
          { en: "on restart: retry step 3", my: "ပြန်စရင်: အဆင့် ၃ ကို retry" },
        ],
      },
      body: {
        en: [
          "The orchestrator can crash halfway too. So it **writes the saga's state** to its database before and after every step. On restart it reads unfinished sagas and carries on: retry the step in progress, or start compensating.",
          "That means a step may be sent twice, so every step and compensation must be **idempotent**, keyed by the saga ID. Add **timeouts** as well: a step that never answers is treated as failed.",
        ],
        my: [
          "Orchestrator ကလည်း တစ်ဝက်မှာ crash ဖြစ်နိုင်တယ်။ ဒါကြောင့် အဆင့်တိုင်း မတိုင်ခင်နဲ့ ပြီးပြီးချင်း **saga ရဲ့ state ကို** ကိုယ့် database ထဲ **ရေး** တယ်။ ပြန်စတဲ့အခါ မပြီးသေးတဲ့ saga တွေကို ဖတ်ပြီး ဆက်လုပ်တယ် — လုပ်နေဆဲ အဆင့်ကို retry လုပ်၊ ဒါမှမဟုတ် compensate စလုပ်။",
          "ဒါဆို အဆင့်တစ်ခုကို နှစ်ခါ ပို့မိနိုင်တယ်၊ ဒါကြောင့် အဆင့်တိုင်းနဲ့ compensation တိုင်းကို saga ID နဲ့ key ထားပြီး **idempotent** ဖြစ်အောင် လုပ်ရမယ်။ **Timeout** တွေလည်း ထည့်ပါ — ဘယ်တော့မှ မဖြေတဲ့ အဆင့်ကို fail တယ်လို့ သဘောထားတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Workflow engines (Temporal, AWS Step Functions, Camunda) store saga state and handle retries and timeouts for you.",
        my: "Workflow engine တွေ (Temporal၊ AWS Step Functions၊ Camunda) က saga state ကို သိမ်းပြီး retry နဲ့ timeout ကို ကိုယ့်အစား ကိုင်တွယ်ပေးတယ်။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "Others see the middle", my: "တခြားသူတွေ အလယ်ကို မြင်" },
      short: { en: "Visibility", my: "မြင်ရမှု" },
      metrics: tiles(0, 950),
      sceneState: { visible: [...direct], mode: "compensate", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "status: PENDING_PAYMENT",
          my: "status: PENDING_PAYMENT",
        },
      ],
      body: {
        en: [
          'A database transaction hides its intermediate states; a saga doesn\'t. While the charge is in progress, the stock is already reserved and other shoppers see one fewer item. If the saga then compensates, they saw a state that "never happened".',
          'Make intermediate states explicit and honest: order status **PENDING_PAYMENT**, stock shown as "reserved" rather than sold. And some actions can\'t be undone, like an email that was sent. The compensation for that is a second email.',
        ],
        my: [
          'Database transaction က ကြားအခြေအနေတွေကို ဖုံးထားတယ်၊ saga က မဖုံးဘူး။ ငွေဖြတ်နေတုန်း stock က သိမ်းပြီးသား ဖြစ်နေပြီ၊ တခြား ဈေးဝယ်သူတွေ ပစ္စည်း တစ်ခု လျော့တာ မြင်ရတယ်။ အဲ့နောက် saga က compensate လုပ်ရင် သူတို့က "ဘယ်တော့မှ မဖြစ်ခဲ့တဲ့" အခြေအနေကို မြင်ခဲ့ကြတာ။',
          'ကြားအခြေအနေတွေကို ရှင်းရှင်းလင်းလင်း၊ ရိုးရိုးသားသား ထားပါ — order status **PENDING_PAYMENT**၊ stock ကို ရောင်းပြီးလို့ မဟုတ်ဘဲ "သိမ်းထား" လို့ ပြ။ တချို့ လုပ်ဆောင်ချက်တွေကို undo မလုပ်နိုင်ဘူး — ပို့ပြီးသား email လို။ အဲ့ဒါရဲ့ compensation က ဒုတိယ email တစ်စောင်ပဲ။',
        ],
      },
      callout: {
        kind: "watch",
        en: "Lack of isolation is a saga's biggest risk. Two sagas acting on the same item can interleave; use reservations and status checks to stop that.",
        my: "Isolation မရှိတာက saga ရဲ့ အကြီးဆုံး အန္တရာယ်ပဲ။ ပစ္စည်းတူတူပေါ် လုပ်ဆောင်တဲ့ saga နှစ်ခု ရောနိုင်တယ်၊ reservation နဲ့ status check တွေနဲ့ တားပါ။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Put the irreversible step last",
        my: "ပြန်မပြင်နိုင်တဲ့ အဆင့်ကို နောက်ဆုံး ထား",
      },
      short: { en: "Pivot", my: "Pivot" },
      metrics: tiles(0, 950),
      sceneState: { visible: [...direct], mode: "orchestrate", extras: crowd },
      panel: {
        title: { en: "ORDER THE STEPS", my: "အဆင့်တွေ စီ" },
        lines: [
          {
            en: "1. reserve stock      easy to undo",
            my: "၁. stock သိမ်း        undo လွယ်",
          },
          {
            en: "2. charge card        undo = refund",
            my: "၂. card ဖြတ်          undo = refund",
          },
          {
            en: "3. ship parcel        can't undo (pivot)",
            my: "၃. ပါဆယ် ပို့        undo မရ (pivot)",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Order the steps by how hard they are to undo. Do the easily reversed steps first, put the step that **can't be undone**, the **pivot**, after everything that might still fail, and after it only steps that are certain to succeed eventually.",
          "Reserve stock (easy to release), then charge (refundable), then ship (a parcel on a truck can't be un-sent). If shipping were first, a declined card would mean chasing a courier.",
        ],
        my: [
          "အဆင့်တွေကို undo လုပ်ရ ဘယ်လောက်ခက်လဲ အလိုက် စီပါ။ လွယ်လွယ် ပြန်ပြောင်းလို့ရတဲ့ အဆင့်တွေကို အရင်လုပ်၊ **undo မလုပ်နိုင်တဲ့** အဆင့် — **pivot** — ကို fail နိုင်သေးတဲ့ အရာအားလုံးရဲ့ နောက်မှာ ထား၊ အဲ့နောက်မှာ နောက်ဆုံး အောင်မြင်မှာ သေချာတဲ့ အဆင့်တွေပဲ ထား။",
          "Stock သိမ်း (လွှတ်ရ လွယ်)၊ ပြီးမှ ငွေဖြတ် (refund လုပ်လို့ရ)၊ ပြီးမှ ပို့ (ကားပေါ်ရောက်ပြီးသား ပါဆယ်ကို မပို့ခဲ့သလို လုပ်လို့ မရ)။ Shipping က အရင်ဆိုရင် card ငြင်းခံရတာနဲ့ courier နောက် လိုက်ရမယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Design the saga backwards from its compensations. If a step has no sensible compensation, it belongs at or after the pivot.",
        my: "Saga ကို compensation တွေကနေ ပြောင်းပြန် design လုပ်ပါ။ အဆင့်တစ်ခုမှာ အဓိပ္ပာယ်ရှိတဲ့ compensation မရှိရင် pivot မှာ ဒါမှမဟုတ် နောက်မှာ ထားရမယ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "Sagas", my: "Saga များ" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(0, 950),
      sceneState: { visible: [...bus], mode: "chorecompensate", extras: crowd },
      body: {
        en: [
          "Consistent in the end, one step at a time:",
          {
            list: [
              "Across services there's no shared rollback, and two-phase commit blocks and can't include outside APIs.",
              "A **saga** is a sequence of local transactions, each with a **compensation** that undoes it.",
              "**Orchestration** runs the steps from one place; **choreography** chains them through events.",
              "Persist saga state, make every step and compensation **idempotent**, and add timeouts.",
              "Show honest intermediate states, and put the irreversible **pivot** step last.",
            ],
          },
        ],
        my: [
          "တစ်ဆင့်ချင်းနဲ့ နောက်ဆုံးမှာ တသမတ်တည်း —",
          {
            list: [
              "Service တွေကြား မျှသုံး rollback မရှိဘူး၊ two-phase commit က ပိတ်ဆို့တတ်ပြီး အပြင် API တွေကို မထည့်နိုင်ဘူး။",
              "**Saga** ဆိုတာ local transaction တွေ အစဉ်လိုက်ပဲ၊ တစ်ခုချင်းမှာ undo လုပ်တဲ့ **compensation** ရှိတယ်။",
              "**Orchestration** က အဆင့်တွေကို နေရာတစ်ခုကနေ run တယ်၊ **choreography** က event တွေနဲ့ ကွင်းဆက်တယ်။",
              "Saga state ကို သိမ်း၊ အဆင့်နဲ့ compensation တိုင်းကို **idempotent** လုပ်၊ timeout ထည့်။",
              "ရိုးသားတဲ့ ကြားအခြေအနေတွေ ပြ၊ ပြန်မပြင်နိုင်တဲ့ **pivot** အဆင့်ကို နောက်ဆုံး ထား။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Batch & Stream Processing. Not every job is a request: how to process huge piles of data, all at once or as it flows.",
        my: "နောက်တစ်ခု — Batch & Stream Processing။ အလုပ်တိုင်း request မဟုတ်ဘူး — data ပုံကြီးတွေကို တစ်ခါတည်း ဒါမှမဟုတ် စီးဆင်းနေတုန်း ဘယ်လို process လုပ်မလဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "In a booking saga, the hotel step fails after the flight was booked. What happens?",
        my: "Booking saga မှာ flight book ပြီးမှ hotel အဆင့် fail ဖြစ်တယ်။ ဘာဖြစ်မလဲ?",
      },
      choices: [
        {
          en: "A database rollback undoes everything",
          my: "Database rollback က အားလုံး ပြန်ဖျက်",
        },
        {
          en: "The flight's compensation runs: cancel the flight",
          my: "Flight ရဲ့ compensation run — flight ကို cancel",
        },
        { en: "Nothing; the flight stays", my: "ဘာမှ မဖြစ်၊ flight ကျန်နေ" },
        { en: "The saga retries forever", my: "Saga က အမြဲ retry" },
      ],
      answer: 1,
      why: {
        en: "There's no shared rollback across services; each completed step is undone by its own compensating action.",
        my: "Service တွေ ဖြတ်ပြီး shared rollback မရှိဘူး၊ ပြီးသွားတဲ့ အဆင့်တိုင်းကို သူ့ compensation က ပြန်ဖြေတယ်။",
      },
    },
    {
      prompt: {
        en: "Where should the irreversible step, like charging a card or shipping, go?",
        my: "Card ဖြတ်တာ ဒါမှမဟုတ် ship လုပ်တာလို ပြန်မပြင်နိုင်တဲ့ အဆင့်ကို ဘယ်မှာ ထားသင့်လဲ?",
      },
      choices: [
        { en: "Last, as the pivot", my: "နောက်ဆုံး၊ pivot အဖြစ်" },
        { en: "First", my: "ပထမ" },
        { en: "In the middle", my: "အလယ်မှာ" },
        { en: "Outside the saga", my: "Saga ပြင်ပ" },
      ],
      answer: 0,
      why: {
        en: "Do the steps that can be undone first; once the pivot succeeds, everything after it should only move forward.",
        my: "ပြန်ဖြေလို့ရတဲ့ အဆင့်တွေကို အရင်လုပ်ပါ၊ pivot အောင်မြင်ပြီးရင် နောက်က အရာအားလုံး ရှေ့ပဲ တိုးသင့်တယ်။",
      },
    },
    {
      prompt: {
        en: "Why must saga steps and compensations be idempotent?",
        my: "Saga အဆင့်တွေနဲ့ compensation တွေ ဘာလို့ idempotent ဖြစ်ရလဲ?",
      },
      choices: [
        { en: "It makes them faster", my: "ပိုမြန်စေလို့" },
        {
          en: "Retries and redeliveries mean they may run more than once",
          my: "Retry နဲ့ redelivery ကြောင့် တစ်ခါထက် ပိုပြီး run နိုင်လို့",
        },
        { en: "Idempotent code is shorter", my: "Idempotent code က ပိုတိုလို့" },
        { en: "They don't need to be", my: "မလိုဘူး" },
      ],
      answer: 1,
      why: {
        en: "After a crash or timeout, the orchestrator can't tell if a step ran, so it runs it again. That must be safe.",
        my: "Crash ဒါမှမဟုတ် timeout ပြီးနောက် orchestrator က အဆင့် run ပြီးလား မသိတော့ ပြန် run တယ်။ အဲ့ဒါ လုံခြုံရမယ်။",
      },
    },
  ],
} satisfies LessonInput;
