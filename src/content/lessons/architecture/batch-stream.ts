import type { LessonInput } from "@/lib/content/schema";

/**
 * Batch & Stream Processing: a shop's analytics, first run against the
 * production database, then as a nightly batch over a data lake, split
 * across workers; then fraud detection needing results in seconds, stream
 * processing with windows and checkpoints, and choosing between them.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(cpu: number, age: number, unit: "min" | "s" | "h"): Metrics {
  return [
    {
      id: "dbCpu",
      value: cpu,
      unit: "%",
      health: cpu < 40 ? "ok" : cpu < 75 ? "warn" : "bad",
    },
    { id: "freshness", value: age, unit },
  ];
}

const lake = ["users", "app", "db", "blob", "worker2", "store"] as const;
const streaming = ["users", "app", "db", "queue", "worker", "store"] as const;
const crowd = { users: 60000 };

export default {
  slug: "batch-stream",
  section: "architecture",
  order: 4,
  minutes: 12,
  level: "intermediate",
  title: { en: "Batch & Stream Processing", my: "Batch နှင့် Stream Processing" },
  summary: {
    en: "Not all work is a request. Process big piles of data all at once (batch) or continuously as it arrives (stream), and keep both away from your production database.",
    my: "အလုပ်တိုင်း request မဟုတ်ဘူး။ Data ပုံကြီးတွေကို တစ်ခါတည်း (batch) ဒါမှမဟုတ် ရောက်လာတုန်း အဆက်မပြတ် (stream) process လုပ်ပြီး နှစ်မျိုးလုံးကို production database နဲ့ ဝေးဝေး ထားမယ်။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Why analytics leaves the production database",
      my: "Analytics က production database ကနေ ဘာလို့ ထွက်ရလဲ",
    },
    {
      unlockAtStep: 3,
      en: "Batch jobs and parallel processing",
      my: "Batch job နဲ့ parallel processing",
    },
    {
      unlockAtStep: 5,
      en: "Stream processing",
      my: "Stream processing",
    },
    {
      unlockAtStep: 6,
      en: "Windows, late events and checkpoints",
      my: "Window၊ နောက်ကျ event နဲ့ checkpoint",
    },
    {
      unlockAtStep: 9,
      en: "Choosing batch or stream",
      my: "Batch လား stream လား ရွေးနည်း",
    },
  ],
  scene: {
    nodes: [
      "users",
      "app",
      "db",
      "queue",
      "blob",
      "worker",
      "worker2",
      "store",
    ],
    layout: {
      users: { x: 85, y: 322 },
      app: { x: 195, y: 215 },
      db: { x: 330, y: 70, tag: { x: 150, y: 0 } },
      queue: { x: 360, y: 205 },
      blob: { x: 355, y: 340 },
      worker: { x: 500, y: 105 },
      worker2: { x: 500, y: 300 },
      store: { x: 590, y: 205, tag: { x: -10, y: -50 } },
    },
    panel: "top-left",
    names: {
      app: { en: "Shop", my: "Shop" },
      db: { en: "orders db", my: "orders db" },
      queue: { en: "click stream", my: "click stream" },
      blob: { en: "Data lake", my: "Data lake" },
      worker: { en: "Stream job", my: "Stream job" },
      worker2: { en: "Batch job", my: "Batch job" },
      store: { en: "Results", my: "Results" },
    },
    legend: {
      fill: { en: "events / data", my: "event / data" },
      miss: { en: "scanning", my: "scan" },
      handshake: { en: "processed", my: "process ပြီး" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Reports on the live database",
        my: "Live database ပေါ်မှာ report",
      },
      short: { en: "Reports", my: "Report" },
      metrics: tiles(92, 0, "min"),
      sceneState: {
        visible: ["users", "app", "db", "worker2"],
        mode: "reportondb",
        extras: crowd,
      },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: '"sales by region" scans 200 M rows',
          my: '"region အလိုက် အရောင်း" row သန်း ၂၀၀ scan',
        },
      ],
      body: {
        en: [
          'The finance team runs "sales by region, last 90 days" every morning, against the **production database**. The query scans 200 million rows. While it runs, database CPU hits 92% and checkout slows for every shopper.',
          "Transactional databases are built for many small reads and writes. Big analytical scans are a different workload, and running them in the same place hurts both.",
        ],
        my: [
          'Finance အဖွဲ့က "ရက် ၉၀ region အလိုက် အရောင်း" ကို မနက်တိုင်း **production database** ပေါ်မှာ run တယ်။ Query က row သန်း ၂၀၀ ကို scan တယ်။ Run နေတုန်း database CPU 92% ရောက်ပြီး ဈေးဝယ်သူ တိုင်းအတွက် checkout နှေးသွားတယ်။',
          "Transactional database တွေက သေးသေးလေး read/write အများကြီးအတွက် တည်ဆောက်ထားတာ။ ကြီးမားတဲ့ analytical scan တွေက workload မတူဘူး၊ နေရာတူမှာ run ရင် နှစ်ခုလုံး ထိခိုက်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Separate serving data (fast, small, many) from analysing data (slow, huge, few). They want different storage and different machines.",
        my: "Serve လုပ်တဲ့ data (မြန်၊ သေး၊ များ) နဲ့ ခွဲခြမ်းစိတ်ဖြာတဲ့ data (နှေး၊ ကြီး၊ နည်း) ကို ခွဲပါ။ သူတို့က storage မတူ၊ စက်မတူ လိုကြတယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "A nightly batch", my: "ညတိုင်း batch" },
      short: { en: "Batch", my: "Batch" },
      metrics: tiles(30, 24, "h"),
      sceneState: { visible: [...lake], mode: "nightly", extras: crowd },
      tags: [
        {
          anchor: "worker2",
          tone: "good",
          en: "runs at 02:00, done by 03:10",
          my: "၀၂:၀၀ မှာ run၊ ၀၃:၁၀ မှာ ပြီး",
        },
      ],
      body: {
        en: [
          "Instead, the shop writes every order and click event as files into a **data lake** in object storage. Once a night a **batch job** reads the day's files, computes the reports, and writes them to a results store the finance team queries.",
          "The production database is back to 30%. Batch jobs are simple to reason about: fixed input, run, output. If a job has a bug, fix it and **re-run** it over the same files.",
        ],
        my: [
          "အဲ့အစား ဆိုင်က order နဲ့ click event တိုင်းကို object storage ထဲက **data lake** ထဲ file အဖြစ် ရေးတယ်။ ညတိုင်း တစ်ခါ **batch job** တစ်ခုက တစ်ရက်စာ file တွေကို ဖတ်၊ report တွေ တွက်ပြီး finance အဖွဲ့ query လုပ်တဲ့ results store ထဲ ရေးတယ်။",
          "Production database က 30% ကို ပြန်ရောက်ပြီ။ Batch job တွေက စဉ်းစားရ လွယ်တယ် — input ပုံသေ၊ run၊ output။ Job မှာ bug ပါရင် ပြင်ပြီး file တူတူပေါ်မှာ **ပြန် run** လိုက်ရုံပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Store raw events, not just results. When someone asks a new question next year, you can compute it from history.",
        my: "ရလဒ်တွေကိုပဲ မဟုတ်ဘဲ event အကြမ်းတွေကို သိမ်းပါ။ နောက်နှစ် တစ်ယောက်ယောက်က မေးခွန်းအသစ် မေးရင် မှတ်တမ်းကနေ တွက်နိုင်မယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Data lake + nightly batch job",
          my: "Data lake + ညတိုင်း batch job",
        },
        {
          sign: "-",
          en: "Reports on production",
          my: "Production ပေါ်က report",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Split the work", my: "အလုပ်ကို ခွဲ" },
      short: { en: "Parallel", my: "Parallel" },
      metrics: tiles(30, 10, "h"),
      sceneState: {
        visible: [...lake, "worker"],
        mode: "parallelbatch",
        extras: crowd,
      },
      panel: {
        title: { en: "MAP, SHUFFLE, REDUCE", my: "MAP၊ SHUFFLE၊ REDUCE" },
        lines: [
          {
            en: "map:     each worker reads its files",
            my: "map:     worker တစ်ခုချင်း ကိုယ့် file ဖတ်",
          },
          {
            en: "         → (region, amount) pairs",
            my: "         → (region, amount) အတွဲ",
          },
          {
            en: "shuffle: same region → same worker",
            my: "shuffle: region တူ → worker တူ",
          },
          {
            en: "reduce:  sum per region",
            my: "reduce:  region အလိုက် ပေါင်း",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "As data grows, one machine takes too long. The input is just files, so **split** it: each worker processes a slice in parallel, then results are grouped by key and combined. This is the **MapReduce** idea, used today by Spark and data warehouses like BigQuery and Snowflake.",
          "Twice the workers, roughly half the time, because the slices don't depend on each other. A failed worker's slice is simply re-run.",
        ],
        my: [
          "Data ကြီးလာတော့ စက်တစ်လုံးနဲ့ ကြာလွန်းတယ်။ Input က file တွေပဲမို့ **ခွဲ** လိုက် — worker တစ်ခုချင်းက အပိုင်းတစ်ပိုင်းကို တစ်ပြိုင်နက် process လုပ်ပြီး ရလဒ်တွေကို key အလိုက် အုပ်စုဖွဲ့ကာ ပေါင်းတယ်။ ဒါ **MapReduce** အယူအဆပဲ၊ ဒီနေ့ Spark နဲ့ BigQuery၊ Snowflake လို data warehouse တွေက သုံးတယ်။",
          "Worker နှစ်ဆ၊ အချိန် တစ်ဝက်လောက်၊ အပိုင်းတွေ အချင်းချင်း မမှီခိုလို့ပဲ။ Fail တဲ့ worker ရဲ့ အပိုင်းကို ပြန် run ရုံပဲ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Skew ruins parallelism: if one key (one huge region) holds half the data, one worker does half the work while the rest wait.",
        my: "Skew က parallelism ကို ဖျက်ဆီးတယ် — key တစ်ခု (region ကြီးကြီး တစ်ခု) က data တစ်ဝက်ကို ကိုင်ထားရင် worker တစ်ခုက အလုပ် တစ်ဝက် လုပ်ရပြီး ကျန်တာတွေ စောင့်နေရတယ်။",
      },
      changes: [
        { sign: "+", en: "Second batch worker", my: "ဒုတိယ batch worker" },
      ],
    },
    {
      kind: "problem",
      title: { en: "Tomorrow is too late", my: "မနက်ဖြန်ဆို နောက်ကျလွန်း" },
      short: { en: "Too late", my: "နောက်ကျ" },
      metrics: tiles(30, 24, "h"),
      sceneState: { visible: [...lake], mode: "nightly", extras: crowd },
      tags: [
        {
          anchor: "store",
          tone: "bad",
          en: "fraud found 19 h after it happened",
          my: "ဖြစ်ပြီး ၁၉ နာရီမှ fraud တွေ့",
        },
      ],
      body: {
        en: [
          "A stolen card is used 40 times in ten minutes. The nightly job flags it, **19 hours later**, after the goods have shipped. Some questions need answers in seconds: fraud, stock running out, a live sales dashboard during a flash sale.",
          "Running the batch every five minutes helps a bit but gets expensive, re-reading lots of data each time for a small slice of new events.",
        ],
        my: [
          "ခိုးထားတဲ့ card တစ်ခုကို ဆယ်မိနစ်အတွင်း ၄၀ ခါ သုံးတယ်။ ညတိုင်း job က **နာရီ ၁၉ ကြာမှ** သတိပေးတယ်၊ ပစ္စည်း ပို့ပြီးမှ။ မေးခွန်း တချို့က စက္ကန့်ပိုင်းနဲ့ အဖြေ လိုတယ် — fraud၊ stock ကုန်တော့မယ်၊ flash sale အတွင်း live အရောင်း dashboard။",
          "Batch ကို ငါးမိနစ်တိုင်း run တာ နည်းနည်း ကူညီပေမဲ့ ဈေးကြီးလာတယ် — event အသစ် အနည်းငယ်အတွက် အကြိမ်တိုင်း data အများကြီးကို ပြန်ဖတ်ရတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Batch latency is at least the batch interval. For answers in seconds, process events as they arrive.",
        my: "Batch latency က အနည်းဆုံး batch ကြားကာလလောက် ရှိတယ်။ စက္ကန့်ပိုင်း အဖြေအတွက် event တွေကို ရောက်တာနဲ့ process လုပ်ပါ။",
      },
    },
    {
      kind: "solution",
      title: { en: "Process the stream", my: "Stream ကို process လုပ်" },
      short: { en: "Stream", my: "Stream" },
      metrics: tiles(30, 3, "s"),
      sceneState: { visible: [...streaming], mode: "stream", extras: crowd },
      tags: [
        {
          anchor: "worker",
          tone: "good",
          en: "card used 40× in 10 min → block",
          my: "card ကို ၁၀ မိနစ်မှာ ၄၀ ခါ → ပိတ်",
        },
      ],
      body: {
        en: [
          'Publish each event to a **stream** (a log like Kafka) as it happens. A **stream processing** job reads it continuously, keeps running counts in memory ("uses per card in the last 10 minutes"), and acts the moment a rule is crossed.',
          "Results are now **seconds** old instead of a day. The same events still land in the data lake, so batch jobs keep working from the full history.",
        ],
        my: [
          'Event တစ်ခုချင်းကို ဖြစ်တာနဲ့ **stream** (Kafka လို log) ဆီ publish လုပ်ပါ။ **Stream processing** job တစ်ခုက အဆက်မပြတ် ဖတ်၊ memory ထဲမှာ ရေတွက်နေတာတွေ ("နောက်ဆုံး ၁၀ မိနစ်မှာ card တစ်ခု သုံးတဲ့ အကြိမ်") ထိန်းပြီး rule ကျော်တာနဲ့ ချက်ချင်း လုပ်ဆောင်တယ်။',
          "ရလဒ်တွေ အခု တစ်ရက် မဟုတ်ဘဲ **စက္ကန့်ပိုင်း** ပဲ ဟောင်းတယ်။ Event တူတွေ data lake ထဲ ဆက်ရောက်နေတော့ batch job တွေက မှတ်တမ်း အပြည့်ကနေ ဆက်အလုပ်လုပ်နေတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Common engines: Kafka Streams, Apache Flink, Spark Structured Streaming, and managed cloud services built on them.",
        my: "အသုံးများတဲ့ engine တွေ — Kafka Streams၊ Apache Flink၊ Spark Structured Streaming နဲ့ အဲ့ဒါတွေပေါ် တည်ဆောက်ထားတဲ့ managed cloud service တွေ။",
      },
      changes: [
        {
          sign: "+",
          en: "Event stream + stream job",
          my: "Event stream + stream job",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Windows and late events", my: "Window နဲ့ နောက်ကျ event" },
      short: { en: "Windows", my: "Window" },
      metrics: tiles(30, 3, "s"),
      sceneState: { visible: [...streaming], mode: "stream", extras: crowd },
      panel: {
        title: { en: "SALES PER MINUTE", my: "တစ်မိနစ် အရောင်း" },
        lines: [
          {
            en: "tumbling  09:14–09:15, 09:15–09:16",
            my: "tumbling  09:14–09:15, 09:15–09:16",
          },
          {
            en: "sliding   last 10 min, every 1 min",
            my: "sliding   နောက်ဆုံး ၁၀ မိနစ်၊ မိနစ်တိုင်း",
          },
          {
            en: "event time, not arrival time",
            my: "ရောက်ချိန် မဟုတ်ဘဲ event ဖြစ်ချိန်",
            highlight: true,
          },
          {
            en: "watermark: wait 30 s for stragglers",
            my: "watermark: နောက်ကျသူကို ၃၀ s စောင့်",
          },
        ],
      },
      body: {
        en: [
          "A stream never ends, so totals are computed over **windows**: tumbling windows (each minute separately) or sliding windows (the last 10 minutes, updated every minute).",
          "Events arrive late: a phone in a tunnel sends its 09:14 click at 09:16. Group by **event time**, when it happened, not arrival time, and use a **watermark** that says how long to wait for stragglers before closing a window.",
        ],
        my: [
          "Stream က ဘယ်တော့မှ မဆုံးဘူး၊ ဒါကြောင့် စုစုပေါင်းကို **window** တွေပေါ်မှာ တွက်တယ် — tumbling window (မိနစ်တစ်ခုချင်း သီးခြား) ဒါမှမဟုတ် sliding window (နောက်ဆုံး ၁၀ မိနစ်၊ မိနစ်တိုင်း update)။",
          "Event တွေ နောက်ကျ ရောက်တယ် — ဥမင်ထဲက ဖုန်းက 09:14 click ကို 09:16 မှ ပို့တယ်။ ရောက်ချိန် မဟုတ်ဘဲ ဖြစ်ချိန် **event time** နဲ့ အုပ်စုဖွဲ့ပြီး window မပိတ်ခင် နောက်ကျသူတွေကို ဘယ်လောက်ကြာ စောင့်မလဲ ပြောတဲ့ **watermark** သုံးပါ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Results from a stream are often provisional. Decide what happens to events that arrive after their window closed: drop, update, or send to a correction job.",
        my: "Stream ကနေ ရလဒ်တွေက ယာယီ ဖြစ်လေ့ရှိတယ်။ Window ပိတ်ပြီးမှ ရောက်တဲ့ event တွေကို ဘာလုပ်မလဲ ဆုံးဖြတ်ပါ — ပစ်၊ update၊ ဒါမှမဟုတ် ပြင်ဆင်ရေး job ဆီ ပို့။",
      },
    },
    {
      kind: "technique",
      title: { en: "State and checkpoints", my: "State နဲ့ checkpoint" },
      short: { en: "Checkpoints", my: "Checkpoint" },
      metrics: tiles(30, 3, "s"),
      sceneState: { visible: [...streaming], mode: "stream", extras: crowd },
      tags: [
        {
          anchor: "queue",
          tone: "note",
          en: "offset 9,120,551 checkpointed",
          my: "offset 9,120,551 checkpoint ပြီး",
        },
      ],
      body: {
        en: [
          "The stream job holds state: counts per card, per region. If it crashes, that state must not be lost or double-counted. So it periodically **checkpoints** its state together with its **position** in the stream.",
          "On restart it loads the last checkpoint and re-reads the stream from that position. Combined with idempotent or transactional writes to the results, every event affects the results **exactly once**, even though some are processed twice.",
        ],
        my: [
          "Stream job က state ကိုင်ထားတယ် — card အလိုက်၊ region အလိုက် ရေတွက်ချက်တွေ။ Crash ဖြစ်ရင် အဲ့ state မပျောက်ရ၊ နှစ်ခါ မရေတွက်ရဘူး။ ဒါကြောင့် stream ထဲက သူ့ **position** နဲ့အတူ state ကို ပုံမှန် **checkpoint** လုပ်တယ်။",
          "ပြန်စရင် နောက်ဆုံး checkpoint ကို load လုပ်ပြီး အဲ့ position ကနေ stream ကို ပြန်ဖတ်တယ်။ ရလဒ်ဆီ idempotent ဒါမှမဟုတ် transactional write တွေနဲ့ ပေါင်းလိုက်ရင် တချို့ကို နှစ်ခါ process လုပ်တာတောင် event တိုင်းက ရလဒ်ကို **တစ်ခါပဲ** သက်ရောက်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "The retained log is what makes streams reliable: any job can rewind and recompute, the same trick as replay in the Pub/Sub lesson.",
        my: "ထိန်းထားတဲ့ log က stream တွေကို ယုံကြည်စိတ်ချရအောင် လုပ်ပေးတယ် — ဘယ် job မဆို နောက်ပြန်ရစ်ပြီး ပြန်တွက်နိုင်တယ်၊ Pub/Sub lesson က replay နည်းလမ်း တူတူပဲ။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "Two pipelines or one", my: "Pipeline နှစ်ခု လား တစ်ခု လား" },
      short: { en: "Lambda/Kappa", my: "Lambda/Kappa" },
      metrics: tiles(30, 3, "s"),
      sceneState: {
        visible: [...lake, "queue", "worker"],
        mode: "lambda",
        extras: crowd,
      },
      panel: {
        title: { en: "ARCHITECTURES", my: "ARCHITECTURE များ" },
        lines: [
          {
            en: "lambda: stream (fast) + batch (exact)",
            my: "lambda: stream (မြန်) + batch (တိကျ)",
          },
          {
            en: "  → same logic written twice",
            my: "  → logic တူကို နှစ်ခါ ရေး",
          },
          {
            en: "kappa: stream only; replay to recompute",
            my: "kappa: stream ပဲ; ပြန်တွက်ဖို့ replay",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Many teams end up with both: a stream job for fast, approximate numbers, and a nightly batch that recomputes exact ones. That's the **lambda architecture**, and its pain is writing and maintaining the same logic twice, which then disagree.",
          "The **kappa** alternative uses one stream pipeline for everything, and to recompute history it replays the retained log through a new version of the job. Modern engines that do both batch and stream with one codebase blur the line further.",
        ],
        my: [
          "အဖွဲ့ အများကြီးက နှစ်ခုလုံး ဖြစ်သွားကြတယ် — မြန်ပြီး အကြမ်းဖျင်း ဂဏန်းအတွက် stream job တစ်ခု၊ တိကျတာ ပြန်တွက်တဲ့ ညတိုင်း batch တစ်ခု။ ဒါက **lambda architecture**၊ သူ့ဝေဒနာက logic တူကို နှစ်ခါ ရေး၊ ထိန်းရပြီး အဲ့ဒါတွေ သဘောမတူ ဖြစ်ကုန်တာပဲ။",
          "**Kappa** အစားထိုးနည်းက အရာအားလုံးအတွက် stream pipeline တစ်ခုတည်း သုံးပြီး မှတ်တမ်းကို ပြန်တွက်ဖို့ ထိန်းထားတဲ့ log ကို job version အသစ်ကနေ replay လုပ်တယ်။ Codebase တစ်ခုနဲ့ batch ရော stream ရော လုပ်တဲ့ ခေတ်သစ် engine တွေက မျဉ်းကို ပိုဝါးစေတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Start with batch unless you truly need low latency. It's cheaper, simpler to debug, and easy to re-run.",
        my: "Latency နိမ့်တာ တကယ် မလိုရင် batch နဲ့ စပါ။ ပိုဈေးပေါ်တယ်၊ debug လုပ်ရ ရိုးရှင်းတယ်၊ ပြန် run ရ လွယ်တယ်။",
      },
    },
    {
      kind: "insight",
      title: { en: "Which for what", my: "ဘာအတွက် ဘာ" },
      short: { en: "Choosing", my: "ရွေးနည်း" },
      metrics: tiles(30, 3, "s"),
      sceneState: {
        visible: [...lake, "queue", "worker"],
        mode: "lambda",
        extras: crowd,
      },
      panel: {
        title: { en: "THIS SHOP", my: "ဒီဆိုင်" },
        lines: [
          {
            en: "monthly finance reports  → batch",
            my: "လစဉ် finance report  → batch",
          },
          {
            en: "recommendation training  → batch",
            my: "recommendation training → batch",
          },
          {
            en: "fraud checks             → stream",
            my: "fraud စစ်ဆေး         → stream",
          },
          {
            en: "live sale dashboard      → stream",
            my: "live sale dashboard   → stream",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Choose by **how fresh the answer must be**, and how much complexity you can afford. Batch for large, periodic and complex work where hours are fine: billing, reports, training models. Stream for answers in seconds: fraud, alerts, live counters, keeping a search index or cache up to date.",
          "Both share one foundation: **raw events kept durably**, in a lake or a retained log, so any result can be recomputed when logic changes.",
        ],
        my: [
          "**အဖြေ ဘယ်လောက် လတ်ဆတ်ရမလဲ** နဲ့ ရှုပ်ထွေးမှု ဘယ်လောက် တတ်နိုင်လဲ အလိုက် ရွေးပါ။ နာရီပိုင်း ကြာလည်း ရတဲ့ ကြီးမား၊ ပုံမှန်၊ ရှုပ်ထွေးတဲ့ အလုပ်အတွက် batch — billing၊ report၊ model training။ စက္ကန့်ပိုင်း အဖြေအတွက် stream — fraud၊ alert၊ live counter၊ search index ဒါမှမဟုတ် cache ကို ခေတ်မီအောင် ထားတာ။",
          "နှစ်ခုလုံး အခြေခံ တစ်ခုတည်းကို မျှသုံးတယ် — lake ဒါမှမဟုတ် ထိန်းထားတဲ့ log ထဲမှာ **event အကြမ်းတွေကို ခိုင်ခိုင်မာမာ ထားတာ**၊ ဒါမှ logic ပြောင်းရင် ဘယ်ရလဒ်ကိုမဆို ပြန်တွက်နိုင်မယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Batch: bounded input, run to completion. Stream: unbounded input, run forever. Everything else follows from that difference.",
        my: "Batch — input က အကန့်အသတ်ရှိ၊ ပြီးတဲ့အထိ run။ Stream — input က အဆုံးမရှိ၊ အမြဲ run။ ကျန်တာ အားလုံး အဲ့ကွာခြားချက်ကနေ လာတယ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "Batch & stream", my: "Batch နှင့် stream" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(30, 3, "s"),
      sceneState: {
        visible: [...lake, "queue", "worker"],
        mode: "lambda",
        extras: crowd,
      },
      body: {
        en: [
          "Work on data, away from the requests:",
          {
            list: [
              "Keep analytics **off the production database**; land raw events in a data lake.",
              "**Batch** jobs process bounded input in parallel (map, shuffle, reduce) and are easy to re-run.",
              "**Stream** jobs process events as they arrive, for answers in seconds.",
              "Streams need **windows**, event time with **watermarks**, and **checkpoints** for exactly-once results.",
              "Lambda runs both, kappa runs one stream with replay; start with batch unless latency demands otherwise.",
            ],
          },
        ],
        my: [
          "Request တွေနဲ့ ဝေးဝေးမှာ data ပေါ် အလုပ်လုပ် —",
          {
            list: [
              "Analytics ကို **production database ကနေ ဝေးဝေး** ထား၊ event အကြမ်းတွေကို data lake ထဲ ချထား။",
              "**Batch** job တွေက အကန့်အသတ်ရှိတဲ့ input ကို parallel (map၊ shuffle၊ reduce) process လုပ်ပြီး ပြန် run ရ လွယ်တယ်။",
              "**Stream** job တွေက စက္ကန့်ပိုင်း အဖြေအတွက် event တွေကို ရောက်တာနဲ့ process လုပ်တယ်။",
              "Stream တွေမှာ **window**၊ **watermark** ပါ event time နဲ့ exactly-once ရလဒ်အတွက် **checkpoint** လိုတယ်။",
              "Lambda က နှစ်ခုလုံး run တယ်၊ kappa က replay နဲ့ stream တစ်ခုပဲ run တယ်၊ latency မတောင်းရင် batch နဲ့ စပါ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next section: Security. It starts with Authentication: proving who a user is.",
        my: "နောက် section — လုံခြုံရေး။ Authentication နဲ့ စမယ် — user က ဘယ်သူလဲ ဆိုတာ သက်သေပြတာ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Analysts run heavy reports on the production database and checkout slows down. What's the fix?",
        my: "Analyst တွေ production database ပေါ်မှာ report လေးလေးတွေ run တော့ checkout နှေးသွားတယ်။ ဘယ်လို ပြင်မလဲ?",
      },
      choices: [
        { en: "Add an index for every report", my: "Report တိုင်းအတွက် index ထည့်" },
        { en: "Run reports at lunch", my: "နေ့လည်စာ အချိန် report run" },
        {
          en: "Land data in a data lake and run analytics there",
          my: "Data ကို data lake ထဲ ချပြီး analytics ကို အဲ့မှာ run",
        },
        { en: "Ban reports", my: "Report တွေ ပိတ်" },
      ],
      answer: 2,
      why: {
        en: "Keep analytics off the production database so it can serve users; process copies of the events elsewhere.",
        my: "User တွေကို ဆက်ဆောင်ရွက်နိုင်အောင် analytics ကို production database ပေါ်က ဖယ်ပါ၊ event copy တွေကို တခြားမှာ process လုပ်ပါ။",
      },
    },
    {
      prompt: {
        en: "Fraud must be flagged within seconds of a payment. Batch or stream?",
        my: "Payment ဖြစ်ပြီး စက္ကန့်ပိုင်းအတွင်း fraud ကို flag လုပ်ရမယ်။ Batch လား stream လား?",
      },
      choices: [
        { en: "Weekly batch", my: "အပတ်စဉ် batch" },
        { en: "Nightly batch", my: "ညတိုင်း batch" },
        { en: "Stream", my: "Stream" },
        { en: "Neither", my: "ဘယ်ဟာမှ" },
      ],
      answer: 2,
      why: {
        en: "Streams process events as they arrive. Batch is simpler and easy to re-run, but answers come hours later.",
        my: "Stream က event တွေ ရောက်လာတာနဲ့ process လုပ်တယ်။ Batch က ပိုရိုးရှင်းပြီး ပြန် run ရ လွယ်ပေမဲ့ အဖြေ နာရီချီ နောက်ကျတယ်။",
      },
    },
    {
      prompt: {
        en: "Events from phones arrive late and out of order. How does a stream job count clicks per minute correctly?",
        my: "ဖုန်းတွေက event တွေ နောက်ကျပြီး အစဉ်မကျ ရောက်တယ်။ Stream job က တစ်မိနစ်စာ click ကို ဘယ်လို မှန်မှန် ရေတွက်လဲ?",
      },
      choices: [
        { en: "By arrival time only", my: "ရောက်တဲ့ အချိန်နဲ့ပဲ" },
        {
          en: "Windows by event time, with watermarks for late arrivals",
          my: "Event time နဲ့ window၊ နောက်ကျတာအတွက် watermark",
        },
        { en: "It can't", my: "မရေတွက်နိုင်" },
        {
          en: "By sorting the whole history each time",
          my: "အကြိမ်တိုင်း history တစ်ခုလုံး စီ",
        },
      ],
      answer: 1,
      why: {
        en: "Event time puts each click in the minute it happened; a watermark says when a window is complete enough to emit.",
        my: "Event time က click တစ်ခုချင်းကို ဖြစ်တဲ့ မိနစ်ထဲ ထည့်တယ်၊ watermark က window ကို ထုတ်ဖို့ လုံလောက်ပြီလား ပြောတယ်။",
      },
    },
  ],
} satisfies LessonInput;
