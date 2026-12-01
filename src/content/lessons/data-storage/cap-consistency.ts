import type { LessonInput } from "@/lib/content/schema";

/**
 * CAP & Consistency: a primary in Yangon and a copy in Singapore. The link
 * between them breaks, and each side must choose: refuse (consistent) or keep
 * answering (available). Healing and conflicts, PACELC, and choosing a
 * consistency level per operation.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(
  up: number,
  data: "fresh" | "stale",
  p95: number,
  conflicts?: number,
): Metrics {
  return [
    {
      id: "uptime",
      value: up,
      unit: "%",
      health: up >= 99 ? "ok" : up >= 80 ? "warn" : "bad",
    },
    { id: "data", value: data, health: data === "fresh" ? "ok" : "bad" },
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 100 ? "ok" : p95 < 300 ? "warn" : "bad",
    },
    ...(conflicts === undefined
      ? []
      : [
          {
            id: "conflicts" as const,
            value: conflicts,
            health: conflicts === 0 ? ("ok" as const) : ("bad" as const),
          },
        ]),
  ];
}

const all = ["users", "app", "db", "client", "app2", "replica"] as const;
const cut: [["db", "replica"]] = [["db", "replica"]];

export default {
  slug: "cap-consistency",
  section: "data-storage",
  order: 8,
  minutes: 12,
  level: "intermediate",
  title: { en: "CAP & Consistency", my: "CAP နှင့် Consistency" },
  summary: {
    en: "When the network between copies breaks, a system must refuse some requests or risk wrong answers. What CAP really says, and how to pick a consistency level per operation.",
    my: "Copy တွေကြားက network ပြတ်သွားရင် system က request တချို့ကို ငြင်းရမယ်၊ ဒါမှမဟုတ် အဖြေမှားနိုင်တာကို လက်ခံရမယ်။ CAP က တကယ် ဘာပြောလဲ၊ operation တစ်ခုချင်းအလိုက် consistency level ဘယ်လို ရွေးမလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What a network partition is",
      my: "Network partition ဆိုတာ ဘာလဲ",
    },
    {
      unlockAtStep: 3,
      en: "What CAP actually says",
      my: "CAP က တကယ် ဘာပြောလဲ",
    },
    {
      unlockAtStep: 5,
      en: "Choosing consistency vs availability",
      my: "Consistency နဲ့ availability ရွေးနည်း",
    },
    {
      unlockAtStep: 6,
      en: "Resolving conflicts after a partition",
      my: "Partition ပြီးနောက် conflict ဖြေရှင်းနည်း",
    },
    {
      unlockAtStep: 8,
      en: "Consistency levels per operation",
      my: "Operation အလိုက် consistency level",
    },
  ],
  scene: {
    nodes: ["users", "app", "db", "client", "app2", "replica"],
    // Region A on the left, region B lower right; the panel takes the top-right.
    layout: {
      users: { x: 95, y: 322 },
      app: { x: 200, y: 200 },
      db: { x: 160, y: 75 },
      client: { x: 580, y: 335 },
      app2: { x: 440, y: 300 },
      replica: { x: 500, y: 175, tag: { x: -100, y: 42 } },
    },
    names: {
      users: { en: "Yangon users", my: "ရန်ကုန် user တွေ" },
      client: { en: "Singapore users", my: "Singapore users" },
      app: { en: "App (YGN)", my: "App (YGN)" },
      app2: { en: "App (SG)", my: "App (SG)" },
      db: { en: "Yangon primary", my: "ရန်ကုန် primary" },
      replica: { en: "Singapore copy", my: "Singapore copy" },
    },
    legend: {
      fill: { en: "write / sync", my: "write / sync" },
      miss: { en: "possibly old answer", my: "ဟောင်းနိုင်တဲ့ အဖြေ" },
      error: { en: "refused / conflict", my: "ငြင်း / conflict" },
    },
  },
  steps: [
    {
      kind: "insight",
      title: { en: "Two regions, one truth", my: "Region နှစ်ခု၊ အမှန်တစ်ခု" },
      short: { en: "Regions", my: "Region" },
      metrics: tiles(100, "fresh", 40),
      sceneState: { visible: [...all], mode: "tworegions" },
      body: {
        en: [
          "A ticketing site runs in two regions. The **primary** database is in Yangon; Singapore has a **copy** for fast local reads. Singapore's writes cross the sea to Yangon, and Yangon ships every change back.",
          "While the link is up, both regions see the same data a moment apart, and every request gets an answer. The interesting question is what happens when the link isn't up.",
        ],
        my: [
          "Ticket ရောင်းတဲ့ site တစ်ခုက region နှစ်ခုမှာ run တယ်။ **Primary** database က ရန်ကုန်မှာ၊ စင်ကာပူမှာ မြန်မြန် ဖတ်ဖို့ **copy** တစ်ခု ရှိတယ်။ စင်ကာပူရဲ့ write တွေက ပင်လယ်ဖြတ်ပြီး ရန်ကုန်ဆီ သွားတယ်၊ ရန်ကုန်က ပြောင်းလဲမှုတိုင်းကို ပြန်ပို့တယ်။",
          "Link တက်နေသရွေ့ region နှစ်ခုလုံး data တူတူကို ခဏလေး ကွာပြီး မြင်ရတယ်၊ request တိုင်း အဖြေ ရတယ်။ စိတ်ဝင်စားစရာ မေးခွန်းက link မတက်တော့ရင် ဘာဖြစ်မလဲ ဆိုတာပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Any system with copies on more than one machine has to decide what to do when those machines can't talk.",
        my: "စက်တစ်လုံးထက် ပိုတဲ့ copy ရှိတဲ့ system တိုင်းက အဲ့စက်တွေ အချင်းချင်း မပြောနိုင်တဲ့အခါ ဘာလုပ်မလဲ ဆုံးဖြတ်ရမယ်။",
      },
    },
    {
      kind: "problem",
      title: { en: "The link breaks", my: "Link ပြတ်သွား" },
      short: { en: "Partition", my: "Partition" },
      metrics: tiles(100, "stale", 40),
      sceneState: { visible: [...all], mode: "partitionap", cut },
      tags: [
        {
          anchor: "app2",
          tone: "bad",
          en: "Yangon unreachable",
          my: "ရန်ကုန်ကို မရောက်နိုင်",
        },
      ],
      body: {
        en: [
          "An undersea cable is cut. Both regions are **up**: their servers run, and their users can reach them. But they **can't reach each other**. This is a **network partition**.",
          "A Singapore user tries to buy the last seat in row A. Singapore can't ask Yangon whether that seat was just sold there. It must decide alone: refuse, or sell the seat and hope.",
        ],
        my: [
          "ပင်လယ်အောက် cable ပြတ်သွားတယ်။ Region နှစ်ခုလုံး **တက်နေတယ်** — server တွေ run နေတယ်၊ user တွေ ရောက်နိုင်တယ်။ ဒါပေမဲ့ **အချင်းချင်း မရောက်နိုင်ဘူး**။ ဒါကို **network partition** လို့ ခေါ်တယ်။",
          "စင်ကာပူ user တစ်ယောက်က row A ရဲ့ နောက်ဆုံးထိုင်ခုံကို ဝယ်ဖို့ ကြိုးစားတယ်။ အဲ့ထိုင်ခုံကို ရန်ကုန်မှာ ခုလေးတင် ရောင်းပြီးပြီလား စင်ကာပူက ရန်ကုန်ကို မမေးနိုင်ဘူး။ တစ်ယောက်တည်း ဆုံးဖြတ်ရမယ် — ငြင်းမလား၊ ထိုင်ခုံရောင်းပြီး မျှော်လင့်မလား။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Partitions aren't rare: a bad switch, a full network card or a long GC pause looks the same from the other side.",
        my: "Partition တွေ ရှားတာ မဟုတ်ဘူး — switch ပျက်တာ၊ network card ပြည့်တာ၊ GC pause ကြာတာ အားလုံးက ဟိုဘက်ကနေကြည့်ရင် တူတူပဲ။",
      },
      changes: [
        {
          sign: "-",
          en: "Link between regions",
          my: "Region ကြား link",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "What CAP says", my: "CAP က ဘာပြောလဲ" },
      short: { en: "CAP", my: "CAP" },
      metrics: tiles(100, "stale", 40),
      sceneState: { visible: [...all], mode: "partitionap", cut },
      panel: {
        title: { en: "CAP", my: "CAP" },
        lines: [
          {
            en: "C  every read sees the latest write",
            my: "C  read တိုင်း နောက်ဆုံး write ကို မြင်",
          },
          {
            en: "A  every request gets an answer",
            my: "A  request တိုင်း အဖြေရ",
          },
          { en: "P  the network may split", my: "P  network ကွဲနိုင်" },
          {
            en: "during P: pick C or A",
            my: "P ဖြစ်နေစဉ်: C ဒါမှမဟုတ် A ရွေး",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The **CAP theorem** says: while the network is partitioned, a system can't be both **Consistent** (every read sees the latest write) and **Available** (every request to a working server gets an answer). Partitions will happen, so the real choice is between C and A **during** one.",
          "It's often stated as \"pick two of three\", which misleads. You don't give up P; you decide how to behave when P happens. The rest of the time you can have both.",
        ],
        my: [
          "**CAP theorem** က ပြောတာ — network partition ဖြစ်နေတုန်း system တစ်ခုက **Consistent** (read တိုင်း နောက်ဆုံး write ကို မြင်) ရော **Available** (အလုပ်လုပ်နေတဲ့ server ဆီ request တိုင်း အဖြေရ) ရော နှစ်ခုလုံး မဖြစ်နိုင်ဘူး။ Partition တွေ ဖြစ်ကိုဖြစ်မှာမို့ တကယ့်ရွေးချယ်မှုက partition ဖြစ်**နေတုန်း** C နဲ့ A ကြားမှာပဲ။",
          '"သုံးခုထဲက နှစ်ခု ရွေး" လို့ ပြောလေ့ရှိတယ်၊ အဲ့ဒါ လမ်းလွဲစေတယ်။ P ကို စွန့်လို့ မရဘူး၊ P ဖြစ်တဲ့အခါ ဘယ်လို ပြုမူမလဲ ဆုံးဖြတ်တာပဲ။ ကျန်တဲ့အချိန်တွေမှာ နှစ်ခုလုံး ရနိုင်တယ်။',
        ],
      },
      callout: {
        kind: "key",
        en: "CAP's C is a strong, specific promise: linearizable, as if there were one copy. Weaker kinds of consistency remain possible during a partition.",
        my: "CAP ရဲ့ C က ခိုင်မာပြီး တိကျတဲ့ ကတိ — linearizable၊ copy တစ်ခုတည်း ရှိသလိုပဲ။ Partition ဖြစ်နေတုန်း ပိုပျော့တဲ့ consistency အမျိုးအစားတွေ ဖြစ်နိုင်သေးတယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Choose consistency", my: "Consistency ကို ရွေး" },
      short: { en: "CP", my: "CP" },
      metrics: tiles(50, "fresh", 40),
      sceneState: { visible: [...all], mode: "partitioncp", cut },
      tags: [
        {
          anchor: "app2",
          tone: "note",
          en: '"try again shortly"',
          my: '"ခဏနေမှ ပြန်ကြိုးစားပါ"',
        },
      ],
      body: {
        en: [
          "A **consistent** (CP) choice: the side that can't reach the primary **refuses** requests it can't answer correctly. Singapore shows \"try again shortly\". Yangon keeps selling, because it holds the truth.",
          "No seat is ever sold twice and no reader sees old data. The cost is that half your users get errors until the link returns. For seats, money and stock, that's usually the right call.",
        ],
        my: [
          '**Consistent** (CP) ရွေးချယ်မှု — primary ကို မရောက်နိုင်တဲ့ဘက်က မှန်မှန်ကန်ကန် မဖြေနိုင်တဲ့ request တွေကို **ငြင်း** တယ်။ စင်ကာပူက "ခဏနေမှ ပြန်ကြိုးစားပါ" ပြတယ်။ ရန်ကုန်က အမှန်ကို ကိုင်ထားတော့ ဆက်ရောင်းတယ်။',
          "ထိုင်ခုံ ဘယ်တော့မှ နှစ်ခါ မရောင်းရဘူး၊ ဘယ် reader မှ data ဟောင်း မမြင်ရဘူး။ ပေးရတာက link ပြန်လာတဲ့အထိ user တစ်ဝက် error ရတာပဲ။ ထိုင်ခုံ၊ ငွေ၊ stock အတွက်ဆို များသောအားဖြင့် မှန်တဲ့ ဆုံးဖြတ်ချက်ပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Systems built on consensus, like etcd, ZooKeeper and Spanner, are CP: the side without a majority stops accepting writes.",
        my: "Consensus ပေါ်မှာ တည်ဆောက်ထားတဲ့ etcd၊ ZooKeeper၊ Spanner လို system တွေက CP — အများစု မရှိတဲ့ဘက်က write လက်မခံတော့ဘူး။",
      },
      changes: [
        {
          sign: "~",
          en: "Singapore refuses until the link is back",
          my: "Link ပြန်လာတဲ့အထိ စင်ကာပူ ငြင်း",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Choose availability", my: "Availability ကို ရွေး" },
      short: { en: "AP", my: "AP" },
      metrics: tiles(100, "stale", 40, 0),
      sceneState: { visible: [...all], mode: "partitionap", cut },
      tags: [
        {
          anchor: "replica",
          tone: "bad",
          en: "taking writes on its own",
          my: "write ကို တစ်ယောက်တည်း လက်ခံ",
        },
      ],
      body: {
        en: [
          "An **available** (AP) choice: both sides keep answering from what they have. Singapore serves reads from its copy, which may be **out of date**, and accepts writes locally, to be shared once the link returns.",
          "Every user gets an answer. The cost is that two sides may now disagree. For a social feed, a like counter or a shopping cart, a slightly stale answer beats an error page.",
        ],
        my: [
          "**Available** (AP) ရွေးချယ်မှု — နှစ်ဘက်လုံးက ကိုယ့်မှာ ရှိတာနဲ့ ဆက်ဖြေတယ်။ စင်ကာပူက **ခေတ်နောက်ကျနေနိုင်တဲ့** copy ကနေ read တွေ ပေးတယ်၊ write တွေကို local မှာ လက်ခံပြီး link ပြန်လာမှ မျှဝေမယ်။",
          "User တိုင်း အဖြေရတယ်။ ပေးရတာက နှစ်ဘက် သဘောမတူ ဖြစ်နိုင်တာပဲ။ Social feed၊ like counter၊ shopping cart အတွက်ဆို နည်းနည်းဟောင်းတဲ့ အဖြေက error page ထက် ကောင်းတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "AP systems are eventually consistent: once the partition heals and changes are exchanged, the copies agree again.",
        my: "AP system တွေက eventually consistent — partition ပြန်ကောင်းပြီး ပြောင်းလဲမှုတွေ ဖလှယ်ပြီးရင် copy တွေ ပြန်သဘောတူကြမယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Singapore answers from its own copy",
          my: "စင်ကာပူက ကိုယ့် copy ကနေ ဖြေ",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: { en: "Healing and conflicts", my: "ပြန်ကောင်းခြင်းနဲ့ conflict" },
      short: { en: "Conflicts", my: "Conflict" },
      metrics: tiles(100, "fresh", 40, 37),
      sceneState: { visible: [...all], mode: "heal" },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "seat A12 sold on both sides",
          my: "ထိုင်ခုံ A12 နှစ်ဘက်လုံး ရောင်းမိ",
        },
      ],
      panel: {
        title: { en: "RESOLVING", my: "ဖြေရှင်းနည်း" },
        lines: [
          {
            en: "last write wins: simple, loses data",
            my: "နောက်ဆုံး write နိုင်: ရိုးရှင်း၊ data ပျောက်",
          },
          {
            en: "merge: counters add, carts union",
            my: "merge: counter ပေါင်း၊ cart union",
          },
          {
            en: "ask the app or the user",
            my: "app ဒါမှမဟုတ် user ကို မေး",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The cable is repaired and the regions exchange what they missed. Most changes merge cleanly, but **37 writes conflict**: the same seat was sold on both sides.",
          "Something has to pick. **Last write wins** keeps the newer change and silently drops the other. Some data can **merge** automatically: add the like counts, take the union of cart items (data types built for this are called CRDTs). The rest needs a decision from the application or a person.",
        ],
        my: [
          "Cable ပြင်ပြီးတော့ region တွေ လွတ်သွားတာတွေကို ဖလှယ်ကြတယ်။ ပြောင်းလဲမှု အများစုက သန့်သန့်ရှင်းရှင်း ပေါင်းသွားတယ်၊ ဒါပေမဲ့ **write ၃၇ ခု conflict** ဖြစ်တယ် — ထိုင်ခုံတူကို နှစ်ဘက်လုံးမှာ ရောင်းမိတယ်။",
          "တစ်ခုခုက ရွေးရမယ်။ **Last write wins** က ပြောင်းလဲမှု အသစ်ကို ထားပြီး ကျန်တာကို တိတ်တိတ်လေး ပစ်တယ်။ Data တချို့က အလိုအလျောက် **merge** လို့ရတယ် — like အရေအတွက်တွေ ပေါင်း၊ cart item တွေကို union ယူ (ဒီအတွက် လုပ်ထားတဲ့ data type တွေကို CRDT လို့ ခေါ်တယ်)။ ကျန်တာကတော့ application ဒါမှမဟုတ် လူတစ်ယောက်ရဲ့ ဆုံးဖြတ်ချက် လိုတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Last write wins depends on clocks, and clocks disagree. It can keep the older write and drop the newer one without anyone noticing.",
        my: "Last write wins က နာရီပေါ် မူတည်တယ်၊ နာရီတွေက သဘောမတူကြဘူး။ ဘယ်သူမှ မသိဘဲ write အဟောင်းကို ထားပြီး အသစ်ကို ပစ်မိနိုင်တယ်။",
      },
    },
    {
      kind: "insight",
      title: {
        en: "Even without partitions: latency",
        my: "Partition မရှိလည်း — latency",
      },
      short: { en: "PACELC", my: "PACELC" },
      metrics: tiles(100, "fresh", 180),
      sceneState: { visible: [...all], mode: "tworegions" },
      tags: [
        {
          anchor: "app2",
          tone: "note",
          en: "every write waits for Yangon",
          my: "write တိုင်း ရန်ကုန်ကို စောင့်",
        },
      ],
      body: {
        en: [
          "Partitions are the dramatic case; latency is the everyday one. **PACELC** adds it: if there's a Partition, choose A or C; **Else**, choose **L**atency or **C**onsistency.",
          "To be strongly consistent with the link up, Singapore's every write must reach Yangon and back, adding about 70 ms. Reading from the local copy is fast but may be a moment stale. Most systems choose per operation.",
        ],
        my: [
          "Partition က ကြီးကြီးမားမား ဖြစ်ရပ်၊ latency ကတော့ နေ့စဉ် ဖြစ်ရပ်ပဲ။ **PACELC** က အဲ့ဒါကို ထပ်ထည့်တယ် — Partition ရှိရင် A ဒါမှမဟုတ် C ရွေး၊ **မရှိရင် (Else)** **L**atency ဒါမှမဟုတ် **C**onsistency ရွေး။",
          "Link တက်နေတုန်း strongly consistent ဖြစ်ဖို့ စင်ကာပူရဲ့ write တိုင်း ရန်ကုန်ဆီ သွားပြန်ရတယ်၊ 70 ms လောက် ပိုကြာတယ်။ Local copy ကနေ ဖတ်တာ မြန်ပေမဲ့ ခဏလေး ဟောင်းနိုင်တယ်။ System အများစုက operation အလိုက် ရွေးတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Strong consistency across regions always costs at least one round trip between them, partition or not.",
        my: "Region ကျော် strong consistency က partition ရှိရှိ မရှိရှိ region တွေကြား round trip တစ်ခုလောက်တော့ အမြဲ ကုန်တယ်။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Pick per operation",
        my: "Operation အလိုက် ရွေး",
      },
      short: { en: "Levels", my: "Level" },
      metrics: tiles(100, "fresh", 40),
      sceneState: { visible: [...all], mode: "tworegions" },
      panel: {
        title: { en: "THIS SITE", my: "ဒီ SITE" },
        lines: [
          {
            en: "buy a seat      → strong (CP)",
            my: "ထိုင်ခုံဝယ်       → strong (CP)",
            highlight: true,
          },
          {
            en: "my tickets      → read-your-writes",
            my: "ငါ့ ticket       → read-your-writes",
          },
          {
            en: "event listings  → eventual (AP)",
            my: "event စာရင်း     → eventual (AP)",
          },
          {
            en: "view counter    → eventual, merge",
            my: "view counter     → eventual၊ merge",
          },
        ],
      },
      body: {
        en: [
          "You don't choose CP or AP for a whole company. Choose **per operation**, by asking what a wrong or stale answer would cost. A double-sold seat is a refund and an angry customer, so buying needs strong consistency. A concert listing that's ten seconds old costs nothing.",
          "Between strong and eventual there are useful middle levels you've met: **read-your-writes** and **monotonic reads** keep each user's own view sensible without global coordination.",
        ],
        my: [
          "Company တစ်ခုလုံးအတွက် CP လား AP လား မရွေးဘူး။ မှားတဲ့ ဒါမှမဟုတ် ဟောင်းတဲ့ အဖြေက ဘာကုန်ကျမလဲ မေးပြီး **operation အလိုက်** ရွေးပါ။ ထိုင်ခုံ နှစ်ခါရောင်းမိရင် refund နဲ့ စိတ်ဆိုးနေတဲ့ customer ပဲ၊ ဒါကြောင့် ဝယ်တာမှာ strong consistency လိုတယ်။ ဆယ်စက္ကန့် ဟောင်းနေတဲ့ concert စာရင်းက ဘာမှ မကုန်ဘူး။",
          "Strong နဲ့ eventual ကြားမှာ တွေ့ခဲ့ပြီးသား အသုံးဝင်တဲ့ အလယ်အဆင့်တွေ ရှိတယ် — **read-your-writes** နဲ့ **monotonic read** က global coordination မလိုဘဲ user တစ်ယောက်ချင်းရဲ့ မြင်ကွင်းကို အဓိပ္ပာယ်ရှိအောင် ထားပေးတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: 'Many databases let you set this per query: a quorum or "strong" read for checkout, a local or "eventual" read for browsing.',
        my: 'Database အများကြီးက ဒါကို query အလိုက် သတ်မှတ်ခွင့်ပေးတယ် — checkout အတွက် quorum ဒါမှမဟုတ် "strong" read၊ browse အတွက် local ဒါမှမဟုတ် "eventual" read။',
      },
    },
    {
      kind: "recap",
      title: { en: "CAP & consistency", my: "CAP နှင့် consistency" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(100, "fresh", 40),
      sceneState: { visible: [...all], mode: "tworegions" },
      body: {
        en: [
          "When copies can't talk, something has to give:",
          {
            list: [
              "A **partition** splits working machines from each other; it will happen.",
              "During a partition, choose **consistency** (refuse what you can't answer correctly) or **availability** (answer, maybe stale).",
              "AP systems must **resolve conflicts** afterwards: last write wins, merges (CRDTs), or the application decides.",
              "**PACELC**: without partitions, you still trade latency against consistency.",
              "Pick a **consistency level per operation** by the cost of a wrong answer.",
            ],
          },
        ],
        my: [
          "Copy တွေ အချင်းချင်း မပြောနိုင်ရင် တစ်ခုခု လျှော့ရမယ် —",
          {
            list: [
              "**Partition** က အလုပ်လုပ်နေတဲ့ စက်တွေကို တစ်ခုနဲ့တစ်ခု ခွဲထုတ်တယ်၊ ဖြစ်ကိုဖြစ်မယ်။",
              "Partition ဖြစ်နေစဉ် **consistency** (မှန်မှန် မဖြေနိုင်တာကို ငြင်း) ဒါမှမဟုတ် **availability** (ဖြေ၊ ဟောင်းနိုင်) ကို ရွေး။",
              "AP system တွေက နောက်မှ **conflict ဖြေရှင်း** ရမယ် — last write wins၊ merge (CRDT)၊ ဒါမှမဟုတ် application က ဆုံးဖြတ်။",
              "**PACELC** — partition မရှိလည်း latency နဲ့ consistency ကို ချိန်ရတယ်။",
              "မှားတဲ့ အဖြေရဲ့ ကုန်ကျစရိတ်နဲ့ **operation အလိုက် consistency level** ရွေး။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Consensus & Leaders. How a group of machines agrees on one leader, and one order of writes, even while some fail.",
        my: "နောက်တစ်ခု — Consensus & Leaders။ စက်တစ်စုက တချို့ fail နေတုန်းမှာတောင် leader တစ်ယောက်၊ write အစီအစဉ် တစ်ခုကို ဘယ်လို သဘောတူကြလဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "During a network partition, a bank balance service refuses requests it can't answer correctly. Which side of CAP is it on?",
        my: "Network partition ဖြစ်နေတုန်း bank balance service က မှန်မှန် မဖြေနိုင်တဲ့ request တွေကို ငြင်းတယ်။ CAP ရဲ့ ဘယ်ဘက်မှာလဲ?",
      },
      choices: [
        { en: "CP", my: "CP" },
        { en: "AP", my: "AP" },
        { en: "Neither", my: "ဘယ်ဘက်မှ" },
        { en: "CA", my: "CA" },
      ],
      answer: 0,
      why: {
        en: "It chooses consistency over availability: better no answer than a wrong balance.",
        my: "Availability ထက် consistency ကို ရွေးတယ် — balance မှားတာထက် မဖြေတာ ပိုကောင်းတယ်။",
      },
    },
    {
      prompt: {
        en: "An AP shopping cart accepted writes on both sides of a partition. What must happen afterwards?",
        my: "AP shopping cart က partition နှစ်ဖက်စလုံးမှာ write တွေ လက်ခံခဲ့တယ်။ နောက်မှ ဘာဖြစ်ရမလဲ?",
      },
      choices: [
        {
          en: "Conflicts are resolved: last write wins, a merge, or the app decides",
          my: "Conflict တွေ ဖြေရှင်း — last write wins၊ merge ဒါမှမဟုတ် app က ဆုံးဖြတ်",
        },
        { en: "Nothing", my: "ဘာမှ" },
        { en: "Delete both carts", my: "Cart နှစ်ခုလုံး ဖျက်" },
        { en: "Restart all servers", my: "Server အားလုံး restart" },
      ],
      answer: 0,
      why: {
        en: "Availability during a split means divergent copies, which must be reconciled when the sides reconnect.",
        my: "ကွဲနေတုန်း available ဖြစ်တာက copy တွေ ကွဲသွားတာ ဆိုလိုတယ်၊ ပြန်ဆက်တဲ့အခါ ညှိရမယ်။",
      },
    },
    {
      prompt: {
        en: "What does PACELC add to CAP?",
        my: "PACELC က CAP ကို ဘာထပ်ဖြည့်လဲ?",
      },
      choices: [
        { en: "A fourth database type", my: "Database အမျိုးအစား လေးခုမြောက်" },
        { en: "Partitions never happen", my: "Partition ဘယ်တော့မှ မဖြစ်" },
        {
          en: "Even without partitions, you trade latency against consistency",
          my: "Partition မရှိတောင် latency နဲ့ consistency ကို လဲလှယ်ရတယ်",
        },
        { en: "Encryption", my: "Encryption" },
      ],
      answer: 2,
      why: {
        en: "Waiting for far replicas to agree costs time on every write, partition or not.",
        my: "ဝေးတဲ့ replica တွေ သဘောတူဖို့ စောင့်တာက partition ရှိရှိ မရှိရှိ write တိုင်းမှာ အချိန် ကုန်တယ်။",
      },
    },
  ],
} satisfies LessonInput;
