import type { LessonInput } from "@/lib/content/schema";

/**
 * Sharding: a delivery app whose writes outgrow one primary. Split the rows
 * by a shard key, avoid hot spots, live with scatter-gather and cross-shard
 * writes, and pay for resharding. Shard last.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];
type Health = "ok" | "warn" | "bad";

const load = (v: number): Health => (v < 60 ? "ok" : v < 85 ? "warn" : "bad");

/** Writes per second, then each shard's load (shard 3 only once it exists). */
function tiles(writes: number, s1: number, s2: number, s3?: number): Metrics {
  return [
    { id: "writes", value: writes },
    { id: "s1", value: s1, unit: "%", health: load(s1) },
    { id: "s2", value: s2, unit: "%", health: load(s2) },
    ...(s3 === undefined
      ? []
      : [{ id: "s3" as const, value: s3, unit: "%", health: load(s3) }]),
  ];
}

const two = ["users", "app", "shard", "shard2"] as const;
const three = [...two, "shard3"] as const;
const crowd = { users: 2000000 };

export default {
  slug: "sharding",
  section: "data-storage",
  order: 5,
  minutes: 13,
  level: "intermediate",
  title: { en: "Sharding", my: "Sharding" },
  summary: {
    en: "When writes outgrow one machine, split the data. Choosing a shard key, avoiding hot shards, and what you lose: easy queries, easy transactions, easy growth.",
    my: "Write တွေ စက်တစ်လုံးကို ကျော်လာရင် data ကို ခွဲမယ်။ Shard key ရွေးနည်း၊ hot shard ရှောင်နည်း၊ ပြီးတော့ ဆုံးရှုံးရတာတွေ — query လွယ်တာ၊ transaction လွယ်တာ၊ ကြီးထွားရ လွယ်တာ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What a shard is",
      my: "Shard ဆိုတာ ဘာလဲ",
    },
    {
      unlockAtStep: 3,
      en: "Choosing a shard key",
      my: "Shard key ရွေးနည်း",
    },
    {
      unlockAtStep: 5,
      en: "Range vs hash sharding, and hot spots",
      my: "Range နဲ့ hash sharding၊ hot spot",
    },
    {
      unlockAtStep: 7,
      en: "Scatter-gather and cross-shard writes",
      my: "Scatter-gather နဲ့ shard ကျော် write",
    },
    {
      unlockAtStep: 8,
      en: "Why adding a shard is hard",
      my: "Shard ထပ်ထည့်တာ ဘာလို့ ခက်လဲ",
    },
  ],
  scene: {
    nodes: ["users", "app", "db", "shard", "shard2", "shard3"],
    layout: {
      users: { x: 100, y: 322 },
      app: { x: 235, y: 215 },
      db: { x: 450, y: 120 },
      shard: { x: 450, y: 105, tag: { x: -110, y: -20 } },
      shard2: { x: 545, y: 230, tag: { x: 0, y: -66 } },
      shard3: { x: 445, y: 330, tag: { x: 115, y: 20 } },
    },
    panel: "top-left",
    names: {
      app: { en: "App (router)", my: "App (router)" },
      db: { en: "one primary", my: "primary တစ်ခု" },
    },
    legend: {
      fill: { en: "write / moving rows", my: "write / row ရွှေ့" },
      handshake: { en: "prepare / commit", my: "prepare / commit" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Writes outgrow one machine",
        my: "Write တွေ စက်တစ်လုံးကို ကျော်လာ",
      },
      short: { en: "Write wall", my: "Write နံရံ" },
      metrics: [
        { id: "writes", value: 40000 },
        { id: "dbCpu", value: 95, unit: "%", health: "bad" },
      ],
      sceneState: {
        visible: ["users", "app", "db"],
        mode: "writesonly",
        extras: crowd,
      },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "40,000 writes/s · 9 TB",
          my: "write 40,000/s · 9 TB",
        },
      ],
      body: {
        en: [
          "A delivery app tracks every order and every driver's location: **40,000 writes a second**, and 9 TB of data growing every week. It already runs on the largest machine the cloud sells, and the primary sits at 95%.",
          "Read replicas don't help here: every replica must apply **every write** too. The only way past one machine's write limit is to stop keeping all the data on one machine.",
        ],
        my: [
          "Delivery app တစ်ခုက order တိုင်းနဲ့ driver တိုင်းရဲ့ တည်နေရာကို မှတ်တယ် — **တစ်စက္ကန့် write ၄၀,၀၀၀**၊ data 9 TB ပတ်တိုင်း ကြီးလာနေတယ်။ Cloud ရောင်းတဲ့ အကြီးဆုံး စက်ပေါ်မှာ run နေပြီးသား၊ primary က 95% မှာ ရှိနေတယ်။",
          "Read replica တွေ ဒီမှာ အကူအညီ မပေးဘူး — replica တိုင်းကလည်း **write တိုင်းကို** apply လုပ်ရတယ်။ စက်တစ်လုံးရဲ့ write ကန့်သတ်ချက်ကို ကျော်ဖို့ တစ်ခုတည်းသော နည်းက data အားလုံးကို စက်တစ်လုံးတည်းမှာ မထားတော့တာပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Replication copies all the data to more machines. Sharding splits the data so each machine holds only part of it.",
        my: "Replication က data အားလုံးကို စက်ပိုများများဆီ ကူးတယ်။ Sharding က data ကို ခွဲပြီး စက်တစ်လုံးချင်းက တစ်စိတ်တစ်ပိုင်းပဲ ကိုင်တယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "Split the rows", my: "Row တွေကို ခွဲ" },
      short: { en: "Shards", my: "Shard" },
      metrics: tiles(40000, 48, 50),
      sceneState: { visible: [...two], mode: "shardbykey", extras: crowd },
      tags: [
        {
          anchor: "shard",
          tone: "good",
          en: "cities A–M",
          my: "မြို့ A–M",
        },
        {
          anchor: "shard2",
          tone: "good",
          en: "cities N–Z",
          my: "မြို့ N–Z",
        },
      ],
      body: {
        en: [
          "Split the data across two independent databases, called **shards**. Each one holds some of the rows and takes the writes for those rows only. Each shard has its own replicas, so a shard is really a small primary-and-replicas group.",
          "The app, or a small routing layer, decides which shard each request goes to. Each shard now carries **half the writes** and half the data. Need more? Add shards.",
        ],
        my: [
          "Data ကို သီးခြား database နှစ်ခုပေါ် ခွဲလိုက် — **shard** လို့ ခေါ်တယ်။ တစ်ခုချင်းက row အချို့ကို ကိုင်ပြီး အဲ့ row တွေရဲ့ write တွေကိုပဲ ယူတယ်။ Shard တစ်ခုချင်းမှာ ကိုယ်ပိုင် replica တွေ ရှိတော့ shard တစ်ခုက တကယ်တော့ primary-နဲ့-replica အုပ်စု သေးသေးလေး တစ်ခုပဲ။",
          "App (ဒါမှမဟုတ် routing layer သေးသေးလေး) က request တစ်ခုချင်း ဘယ် shard ဆီ သွားမလဲ ဆုံးဖြတ်တယ်။ အခု shard တစ်ခုစီက **write တစ်ဝက်** နဲ့ data တစ်ဝက်ပဲ ထမ်းတယ်။ ပိုလိုလား? Shard ထပ်ထည့်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Shards share nothing: no shared disk, no shared CPU. That's why adding one adds both write capacity and storage.",
        my: "Shard တွေက ဘာမှ မမျှသုံးဘူး — disk မမျှ၊ CPU မမျှ။ ဒါကြောင့် တစ်ခု ထည့်တိုင်း write capacity ရော storage ရော တိုးတယ်။",
      },
      changes: [
        { sign: "+", en: "2 shards", my: "Shard ၂ ခု" },
        { sign: "-", en: "The single primary", my: "Primary တစ်ခုတည်း" },
      ],
    },
    {
      kind: "technique",
      title: { en: "Choosing the shard key", my: "Shard key ရွေးခြင်း" },
      short: { en: "Shard key", my: "Shard key" },
      metrics: tiles(40000, 49, 50),
      sceneState: { visible: [...two], mode: "shardbykey", extras: crowd },
      panel: {
        title: { en: "SHARD KEY = city_id", my: "SHARD KEY = city_id" },
        lines: [
          {
            en: "most queries name one city ✓",
            my: "query အများစု မြို့တစ်ခုပဲ ✓",
          },
          {
            en: "an order's rows stay together ✓",
            my: "order ရဲ့ row တွေ အတူ ✓",
          },
          {
            en: "many cities → even spread ✓",
            my: "မြို့ အများကြီး → ညီညီ ဖြန့် ✓",
          },
          {
            en: "hard to change later!",
            my: "နောက်မှ ပြောင်းရ ခက်!",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Every row needs a **shard key**: the column that decides where it lives. A good key appears in **most queries**, so each request goes to one shard. It keeps rows that are used together on the same shard, and it has many values, so data spreads evenly.",
          "Here, city works: a driver, their orders and the restaurants they visit are all in one city. Choose carefully, because changing the key later means moving almost every row.",
        ],
        my: [
          "Row တိုင်းမှာ **shard key** လိုတယ် — row ဘယ်မှာ နေမလဲ ဆုံးဖြတ်တဲ့ column။ Key ကောင်းက **query အများစု** မှာ ပါတယ်၊ ဒါမှ request တစ်ခုချင်း shard တစ်ခုတည်းဆီ သွားမယ်။ အတူသုံးတဲ့ row တွေကို shard တစ်ခုတည်းမှာ ထားပေးတယ်၊ value အများကြီး ရှိတော့ data ညီညီ ပြန့်တယ်။",
          "ဒီမှာ မြို့က အဆင်ပြေတယ် — driver တစ်ယောက်၊ သူ့ order တွေ၊ သူသွားတဲ့ ဆိုင်တွေ အားလုံး မြို့တစ်မြို့တည်းမှာ။ သေချာရွေးပါ၊ နောက်မှ key ပြောင်းရင် row အားလုံးနီးပါး ရွှေ့ရမယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "The shard key also limits your queries: anything that doesn't name it has to ask every shard.",
        my: "Shard key က query တွေကိုလည်း ကန့်သတ်တယ် — အဲ့ key မပါတဲ့ query မှန်သမျှ shard တိုင်းကို မေးရမယ်။",
      },
    },
    {
      kind: "problem",
      title: {
        en: "Ranges make a hot shard",
        my: "Range က hot shard ဖြစ်စေ",
      },
      short: { en: "Hot shard", my: "Hot shard" },
      metrics: tiles(40000, 20, 96),
      sceneState: { visible: [...two], mode: "hotshard", extras: crowd },
      tags: [
        {
          anchor: "shard2",
          tone: "bad",
          en: "Nov–Dec: every new order",
          my: "Nov–Dec: order အသစ် အားလုံး",
        },
      ],
      body: {
        en: [
          "Suppose the team had sharded orders **by date range** instead: January to October on shard 1, November and December on shard 2. That looks tidy and makes date queries easy.",
          "But every **new** order is dated today, so all writes land on the newest shard while the old one idles at 20%. Range keys that grow over time, like dates and auto-increment IDs, always create a hot shard.",
        ],
        my: [
          "အဖွဲ့က order တွေကို **ရက်စွဲ range နဲ့** shard လုပ်ခဲ့တယ် ဆိုပါစို့ — ဇန်နဝါရီကနေ အောက်တိုဘာ shard 1 မှာ၊ နိုဝင်ဘာနဲ့ ဒီဇင်ဘာ shard 2 မှာ။ သပ်သပ်ရပ်ရပ် ထင်ရပြီး ရက်စွဲ query တွေ လွယ်တယ်။",
          "ဒါပေမဲ့ order **အသစ်** တိုင်းက ဒီနေ့ ရက်စွဲပါတော့ write အားလုံး အသစ်ဆုံး shard ဆီ ရောက်ပြီး အဟောင်းက 20% နဲ့ အလုပ်မရှိ ဖြစ်နေတယ်။ အချိန်နဲ့အမျှ တိုးလာတဲ့ range key (ရက်စွဲ၊ auto-increment ID) တွေက hot shard ကို အမြဲ ဖြစ်စေတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Range sharding is good for range queries and bad for keys that only grow. Know which one you have.",
        my: "Range sharding က range query အတွက် ကောင်းပြီး တိုးပဲ တိုးနေတဲ့ key အတွက် ဆိုးတယ်။ ကိုယ့်မှာ ဘယ်ဟာလဲ သိထားပါ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Hash the key", my: "Key ကို hash လုပ်" },
      short: { en: "Hashing", my: "Hashing" },
      metrics: tiles(40000, 50, 51),
      sceneState: { visible: [...two], mode: "shardbykey", extras: crowd },
      panel: {
        title: { en: "HASH SHARDING", my: "HASH SHARDING" },
        lines: [
          { en: "shard = hash(key) % 2" },
          { en: "order 1001 → 0  (shard 1)" },
          { en: "order 1002 → 1  (shard 2)" },
          { en: "Yangon → 1, Mandalay → 0", my: "ရန်ကုန် → 1၊ မန္တလေး → 0" },
          {
            en: "neighbours land far apart",
            my: "ဘေးချင်းကပ် key တွေ ဝေးဝေး ကျ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**Hash sharding** runs the key through a hash function and uses the result to pick a shard. Keys that are next to each other, like order 1001 and 1002, land on different shards, so even a key that only grows spreads its writes evenly.",
          'The cost: a range query like "all orders from yesterday" now touches every shard. And a single **hot key**, like a celebrity\'s profile or one giant restaurant, still lives on one shard. Hashing spreads keys, not the traffic of one key.',
        ],
        my: [
          "**Hash sharding** က key ကို hash function ထဲ ထည့်ပြီး ရလဒ်နဲ့ shard ကို ရွေးတယ်။ ဘေးချင်းကပ် key တွေ (order 1001 နဲ့ 1002 လို) shard မတူတာဆီ ကျတော့ တိုးပဲ တိုးနေတဲ့ key တောင် write တွေကို ညီညီ ဖြန့်တယ်။",
          'ပေးရတာက — "မနေ့က order အားလုံး" လို range query က shard တိုင်းကို ထိသွားပြီ။ Celebrity profile ဒါမှမဟုတ် အရမ်းကြီးတဲ့ ဆိုင်တစ်ဆိုင်လို **hot key** တစ်ခုကတော့ shard တစ်ခုတည်းမှာ ရှိနေဆဲ။ Hashing က key တွေကို ဖြန့်တာ၊ key တစ်ခုရဲ့ traffic ကို မဖြန့်ဘူး။',
        ],
      },
      callout: {
        kind: "good",
        en: "For one very hot key, cache its reads, or split it on purpose (counter:42:shard-0 … shard-7) and add the parts on read.",
        my: "အရမ်း hot ဖြစ်တဲ့ key တစ်ခုအတွက် read ကို cache လုပ်ပါ၊ ဒါမှမဟုတ် တမင် ခွဲပါ (counter:42:shard-0 … shard-7)၊ ဖတ်တဲ့အခါ အပိုင်းတွေ ပေါင်း။",
      },
      changes: [
        {
          sign: "~",
          en: "Ranges → a hash of the key",
          my: "Range → key ရဲ့ hash",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Queries without the key",
        my: "Key မပါတဲ့ query",
      },
      short: { en: "Scatter", my: "Scatter" },
      metrics: tiles(40000, 56, 58),
      sceneState: { visible: [...two], mode: "scatter", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "waits for the slowest shard",
          my: "အနှေးဆုံး shard ကို စောင့်",
        },
      ],
      body: {
        en: [
          '"Find all orders for customer 4821" doesn\'t include the shard key, so the router must **ask every shard**, wait for all of them, and merge the answers. This is **scatter-gather**.',
          "It works, but it's as slow as the slowest shard, and its cost grows with every shard you add. If it's a common query, keep a small **lookup table** (customer → shards) or a second copy of the data keyed by customer.",
        ],
        my: [
          '"Customer 4821 ရဲ့ order အားလုံး ရှာ" မှာ shard key မပါတော့ router က **shard တိုင်းကို မေး**၊ အားလုံးကို စောင့်ပြီး အဖြေတွေ ပေါင်းရတယ်။ ဒါကို **scatter-gather** လို့ ခေါ်တယ်။',
          "အလုပ်တော့ ဖြစ်တယ်၊ ဒါပေမဲ့ အနှေးဆုံး shard လောက် နှေးတယ်၊ shard ထပ်ထည့်တိုင်း ကုန်ကျစရိတ် တိုးတယ်။ ခဏခဏ သုံးတဲ့ query ဆိုရင် **lookup table** သေးသေး (customer → shard) ဒါမှမဟုတ် customer နဲ့ key ထားတဲ့ data ဒုတိယ copy တစ်ခု ထားပါ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Design the shard key around your most frequent queries, and accept scatter-gather only for rare ones like reports.",
        my: "Shard key ကို အသုံးအများဆုံး query တွေပေါ် အခြေခံပြီး design လုပ်ပါ၊ scatter-gather ကို report လို ရှားရှားပါးပါး query တွေအတွက်ပဲ လက်ခံပါ။",
      },
    },
    {
      kind: "tradeoff",
      title: {
        en: "Writes across shards",
        my: "Shard ကျော် write",
      },
      short: { en: "Cross-shard", my: "Shard ကျော်" },
      metrics: tiles(40000, 52, 53),
      sceneState: { visible: [...two], mode: "crossshard", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "both commit, or neither",
          my: "နှစ်ခုလုံး commit၊ ဒါမှမဟုတ် ဘာမှ မလုပ်",
        },
      ],
      body: {
        en: [
          "A driver moves from Mandalay to Yangon. Their record must leave one shard and appear on another, **atomically**. Each shard can only guarantee its own transactions, so the app has to coordinate: ask both to prepare, then tell both to commit.",
          "That's slower and has more ways to fail. Most sharded systems design it away: keep data that changes together on the **same shard**, and handle rare cross-shard changes as a series of steps that can be retried or undone.",
        ],
        my: [
          "Driver တစ်ယောက် မန္တလေးကနေ ရန်ကုန် ပြောင်းတယ်။ သူ့ record က shard တစ်ခုကနေ ထွက်ပြီး နောက်တစ်ခုမှာ ပေါ်ရမယ် — **atomic** ဖြစ်ဖြစ်။ Shard တစ်ခုချင်းက ကိုယ့် transaction ကိုပဲ အာမခံနိုင်တော့ app က ညှိပေးရတယ် — နှစ်ခုလုံးကို prepare လုပ်ခိုင်း၊ ပြီးမှ နှစ်ခုလုံးကို commit လုပ်ခိုင်း။",
          "ဒါက ပိုနှေးပြီး fail နိုင်တဲ့ နည်းလမ်း ပိုများတယ်။ Shard လုပ်ထားတဲ့ system အများစုက design နဲ့ ရှောင်တယ် — အတူပြောင်းတဲ့ data ကို **shard တစ်ခုတည်း** မှာ ထား၊ ရှားပါးတဲ့ shard ကျော် ပြောင်းလဲမှုတွေကို retry ဒါမှမဟုတ် undo လုပ်လို့ရတဲ့ အဆင့်တွေ အဖြစ် ကိုင်တွယ်။",
        ],
      },
      callout: {
        kind: "next",
        en: "Prepare-then-commit is two-phase commit, covered in Transactions & Isolation. Multi-step undoable changes are Sagas.",
        my: "Prepare-ပြီးမှ-commit ဆိုတာ two-phase commit ပဲ၊ Transactions & Isolation မှာ လေ့လာမယ်။ Undo လုပ်လို့ရတဲ့ အဆင့်များစွာ ပြောင်းလဲမှုက Sagas lesson။",
      },
    },
    {
      kind: "problem",
      title: { en: "Adding a shard", my: "Shard ထပ်ထည့်" },
      short: { en: "Resharding", my: "Resharding" },
      metrics: tiles(40000, 62, 64, 25),
      sceneState: { visible: [...three], mode: "reshard", extras: crowd },
      tags: [
        {
          anchor: "shard3",
          tone: "bad",
          en: "% 2 → % 3: 2/3 of rows move",
          my: "% 2 → % 3: row ၃ ပုံ ၂ ပုံ ရွှေ့",
        },
      ],
      body: {
        en: [
          "Traffic grows and you add a third shard. With hash(key) % 2 becoming % 3, most keys now map to a **different shard**: about two thirds of all rows have to move, while the system keeps serving traffic.",
          "Moving 6 TB means days of copying, double writes during the move, and careful cut-over. It's the most dangerous routine operation in a sharded system, and it's why the simple modulo scheme is rarely used as is.",
        ],
        my: [
          "Traffic တိုးလာလို့ တတိယ shard ထည့်တယ်။ hash(key) % 2 က % 3 ဖြစ်သွားတော့ key အများစုက **shard အသစ်တစ်ခု** ဆီ ညွှန်သွားတယ် — system က traffic ဆက်ပေးနေရင်းနဲ့ row အားလုံးရဲ့ သုံးပုံနှစ်ပုံလောက်ကို ရွှေ့ရမယ်။",
          "6 TB ရွှေ့တာက ရက်ပေါင်းများစွာ ကူးရတယ်၊ ရွှေ့နေတုန်း write နှစ်ခါ ရေးရတယ်၊ ဂရုတစိုက် ပြောင်းရတယ်။ Shard system မှာ အန္တရာယ် အများဆုံး ပုံမှန်လုပ်ငန်းပဲ၊ ရိုးရိုး modulo နည်းကို ဒီအတိုင်း သိပ်မသုံးကြတာ ဒါကြောင့်ပဲ။",
        ],
      },
      callout: {
        kind: "next",
        en: "Consistent hashing moves only about 1/N of the keys when a node joins. That's the next lesson.",
        my: "Consistent hashing က node တစ်ခု ဝင်လာရင် key ရဲ့ 1/N လောက်ပဲ ရွှေ့တယ်။ နောက် lesson ပဲ။",
      },
      changes: [
        { sign: "+", en: "Shard 3", my: "Shard 3" },
        {
          sign: "~",
          en: "Rows moving to their new shard",
          my: "Row တွေ shard အသစ်ဆီ ရွှေ့နေ",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "Shard last", my: "Shard ကို နောက်ဆုံးမှ" },
      short: { en: "Shard last", my: "နောက်ဆုံးမှ" },
      metrics: tiles(40000, 45, 46, 44),
      sceneState: { visible: [...three], mode: "shardbykey", extras: crowd },
      panel: {
        title: { en: "BEFORE SHARDING, TRY", my: "SHARD မလုပ်ခင် စမ်း" },
        lines: [
          { en: "a bigger machine", my: "ပိုကြီးတဲ့ စက်" },
          { en: "caching + read replicas", my: "caching + read replica" },
          {
            en: "archive old rows",
            my: "row ဟောင်းတွေ archive လုပ်",
          },
          {
            en: "a database that shards for you",
            my: "ကိုယ့်အစား shard လုပ်ပေးတဲ့ database",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Sharding works, and it's permanent complexity: routing, rebalancing, cross-shard queries and transactions, and backups of many databases. Most applications never need it. A big machine, caching, replicas and archiving cold data go a very long way.",
          "If you do need it, consider a database that shards for you, such as Vitess, Citus, CockroachDB or a managed cloud store. They handle routing and moving data, but your shard key choices still matter.",
        ],
        my: [
          "Sharding က အလုပ်ဖြစ်တယ်၊ ဒါပေမဲ့ အမြဲတမ်း ရှုပ်ထွေးမှုပဲ — routing၊ rebalancing၊ shard ကျော် query နဲ့ transaction၊ database အများကြီးရဲ့ backup။ Application အများစု ဘယ်တော့မှ မလိုဘူး။ စက်ကြီး၊ caching၊ replica နဲ့ data အအေးတွေကို archive လုပ်တာက အများကြီး ဝေးဝေး ရောက်စေတယ်။",
          "တကယ်လိုရင် ကိုယ့်အစား shard လုပ်ပေးတဲ့ database ကို စဉ်းစားပါ — Vitess၊ Citus၊ CockroachDB ဒါမှမဟုတ် managed cloud store။ Routing နဲ့ data ရွှေ့တာကို သူတို့ ကိုင်တွယ်ပေးတယ်၊ ဒါပေမဲ့ shard key ရွေးတာက အရေးကြီးဆဲပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Shard when napkin math says one machine truly can't hold the writes or the data, not because it sounds like scale.",
        my: "Scale ဆိုပြီး မဟုတ်ဘဲ napkin math က စက်တစ်လုံးက write ဒါမှမဟုတ် data ကို တကယ် မခံနိုင်ဘူးလို့ ပြောမှ shard လုပ်ပါ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Sharding", my: "Sharding" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(40000, 45, 46, 44),
      sceneState: { visible: [...three], mode: "shardbykey", extras: crowd },
      body: {
        en: [
          "Split the data when writes outgrow one machine:",
          {
            list: [
              "**Shards** each hold part of the rows and take only their writes; each has its own replicas.",
              "The **shard key** decides where a row lives: pick one that's in most queries and keeps related rows together.",
              "**Range** keys that only grow make a hot shard; **hash** keys spread them, but a hot key stays hot.",
              "Queries without the key **scatter-gather**; writes across shards need coordination, so design them away.",
              "Adding a shard with modulo moves most rows. **Shard last**, or use a database that does it for you.",
            ],
          },
        ],
        my: [
          "Write တွေ စက်တစ်လုံးကို ကျော်လာရင် data ကို ခွဲ —",
          {
            list: [
              "**Shard** တစ်ခုချင်းက row အချို့ကို ကိုင်ပြီး အဲ့ write တွေကိုပဲ ယူတယ်၊ တစ်ခုချင်းမှာ ကိုယ်ပိုင် replica ရှိတယ်။",
              "**Shard key** က row ဘယ်မှာ နေမလဲ ဆုံးဖြတ်တယ် — query အများစုမှာ ပါပြီး ဆက်စပ် row တွေကို အတူထားပေးတဲ့ဟာ ရွေး။",
              "တိုးပဲ တိုးနေတဲ့ **range** key တွေက hot shard ဖြစ်စေတယ်၊ **hash** key က ဖြန့်ပေးတယ်၊ ဒါပေမဲ့ hot key ကတော့ hot ဆဲ။",
              "Key မပါတဲ့ query တွေက **scatter-gather** ဖြစ်တယ်၊ shard ကျော် write တွေမှာ ညှိရတယ်၊ design နဲ့ ရှောင်ပါ။",
              "Modulo နဲ့ shard ထပ်ထည့်ရင် row အများစု ရွှေ့ရတယ်။ **Shard ကို နောက်ဆုံးမှ** လုပ်၊ ဒါမှမဟုတ် လုပ်ပေးတဲ့ database သုံး။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Consistent Hashing. Add or remove a node and move only a small slice of the keys.",
        my: "နောက်တစ်ခု — Consistent Hashing။ Node ထည့်တာ ဖြုတ်တာ လုပ်ရင် key အပိုင်း သေးသေးလေးကိုပဲ ရွှေ့မယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Orders are sharded by created_at month. What goes wrong?",
        my: "Order တွေကို created_at လ နဲ့ shard လုပ်ထားတယ်။ ဘာမှားမလဲ?",
      },
      choices: [
        { en: "Nothing; it's ideal", my: "ဘာမှ မမှား၊ အကောင်းဆုံးပဲ" },
        { en: "Every shard gets the same rows", my: "Shard တိုင်း row တူတူ ရ" },
        { en: "Reads become impossible", my: "Read လုပ်လို့ မရတော့" },
        {
          en: "All new writes hit the newest shard: a hot shard",
          my: "Write အသစ်အားလုံး နောက်ဆုံး shard ကို ထိ — hot shard",
        },
      ],
      answer: 3,
      why: {
        en: "Keys that only grow send every new row to one shard. Hashing the key spreads them out.",
        my: "တက်ပဲ တက်တဲ့ key တွေက row အသစ်တိုင်းကို shard တစ်ခုဆီ ပို့တယ်။ Key ကို hash လုပ်ရင် ပြန့်သွားတယ်။",
      },
    },
    {
      prompt: {
        en: 'Your shard key is user_id. What happens to a query for "all orders over $500"?',
        my: 'Shard key က user_id။ "$500 ကျော် order အားလုံး" query က ဘာဖြစ်မလဲ?',
      },
      choices: [
        { en: "It hits one shard", my: "Shard တစ်ခုပဲ ထိ" },
        { en: "It reads only the cache", my: "Cache ကိုပဲ ဖတ်" },
        { en: "It fails", my: "Fail ဖြစ်" },
        {
          en: "It scatters to every shard and gathers the results",
          my: "Shard တိုင်းဆီ ပြန့်ပြီး ရလဒ်တွေ ပြန်စု",
        },
      ],
      answer: 3,
      why: {
        en: "Without the shard key, the database must ask every shard. Pick a key that appears in most queries.",
        my: "Shard key မပါရင် database က shard တိုင်းကို မေးရတယ်။ Query အများစုမှာ ပါတဲ့ key ကို ရွေးပါ။",
      },
    },
    {
      prompt: {
        en: 'Why is "shard last" good advice?',
        my: '"Shard ကို နောက်ဆုံးမှ လုပ်" ဆိုတာ ဘာလို့ အကြံကောင်းလဲ?',
      },
      choices: [
        { en: "Sharding is free", my: "Sharding က အလကားမို့" },
        { en: "Shards can't have replicas", my: "Shard တွေမှာ replica မရှိနိုင်လို့" },
        {
          en: "It adds lasting complexity: cross-shard queries, transactions and resharding",
          my: "ကြာရှည် ရှုပ်ထွေးမှု ထည့်လို့ — shard ဖြတ် query၊ transaction နဲ့ resharding",
        },
        { en: "It only works for caches", my: "Cache အတွက်ပဲ ရလို့" },
      ],
      answer: 2,
      why: {
        en: "Try indexes, caching, replicas and a bigger machine first, or use a database that shards for you.",
        my: "Index၊ caching၊ replica နဲ့ စက်ပိုကြီးကို အရင် စမ်းပါ၊ ဒါမှမဟုတ် ကိုယ့်အစား shard လုပ်ပေးတဲ့ database သုံးပါ။",
      },
    },
  ],
} satisfies LessonInput;
