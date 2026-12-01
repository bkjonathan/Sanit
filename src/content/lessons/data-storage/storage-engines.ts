import type { LessonInput } from "@/lib/content/schema";

/**
 * Storage Engines: what happens on disk when a row is written. Writing pages
 * in place, the write-ahead log and crash recovery, B-trees, LSM trees with
 * flushes, multi-file reads and compaction, and how to choose.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(
  writes: number,
  files: number,
  lost?: number | "unknown",
): Metrics {
  return [
    {
      id: "writes",
      value: writes,
      health: writes >= 10000 ? "ok" : writes >= 3000 ? "warn" : "bad",
    },
    {
      id: "filesRead",
      value: files,
      health: files <= 1 ? "ok" : files <= 3 ? "warn" : "bad",
    },
    ...(lost === undefined
      ? []
      : [
          {
            id: "lostWrites" as const,
            value: lost,
            health: lost === 0 ? ("ok" as const) : ("bad" as const),
          },
        ]),
  ];
}

const direct = ["users", "app", "db"] as const;
const btree = ["users", "app", "cache", "store", "db"] as const;
const lsm = [
  "users",
  "app",
  "cache",
  "store",
  "shard",
  "shard2",
  "shard3",
] as const;

export default {
  slug: "storage-engines",
  section: "data-storage",
  order: 3,
  minutes: 13,
  level: "intermediate",
  title: { en: "Storage Engines", my: "Storage Engine များ" },
  summary: {
    en: "What a database does on disk when you write a row: the write-ahead log, B-trees, LSM trees and compaction, and why some engines favour writes and others reads.",
    my: "Row တစ်ခု ရေးလိုက်ရင် database က disk ပေါ်မှာ ဘာလုပ်လဲ — write-ahead log၊ B-tree၊ LSM tree နဲ့ compaction၊ engine တချို့က write ဘက်၊ တချို့က read ဘက် ဘာလို့ ဦးစားပေးလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Why appending beats rewriting",
      my: "ပြန်ရေးတာထက် နောက်က ဆက်ရေးတာ ဘာလို့ မြန်လဲ",
    },
    {
      unlockAtStep: 4,
      en: "The write-ahead log and crash recovery",
      my: "Write-ahead log နဲ့ crash recovery",
    },
    {
      unlockAtStep: 5,
      en: "How B-tree engines work",
      my: "B-tree engine ဘယ်လို အလုပ်လုပ်လဲ",
    },
    {
      unlockAtStep: 6,
      en: "How LSM trees work",
      my: "LSM tree ဘယ်လို အလုပ်လုပ်လဲ",
    },
    {
      unlockAtStep: 8,
      en: "Compaction and its cost",
      my: "Compaction နဲ့ သူ့ကုန်ကျစရိတ်",
    },
  ],
  scene: {
    nodes: [
      "users",
      "app",
      "cache",
      "store",
      "db",
      "shard",
      "shard2",
      "shard3",
    ],
    layout: {
      users: { x: 100, y: 322 },
      app: { x: 235, y: 215 },
      cache: { x: 330, y: 85 },
      store: { x: 500, y: 110 },
      db: { x: 480, y: 290, tag: { x: 0, y: -50 } },
      shard: { x: 400, y: 320 },
      shard2: { x: 495, y: 290 },
      shard3: { x: 585, y: 260, tag: { x: -75, y: -48 } },
    },
    panel: "top-left",
    names: {
      users: { en: "Clients", my: "Client တွေ" },
      app: { en: "DB engine", my: "DB engine" },
      cache: { en: "Memory", my: "Memory" },
      store: { en: "Write-ahead log", my: "Write-ahead log" },
      db: { en: "data files", my: "data file တွေ" },
      shard: { en: "SSTable 1", my: "SSTable 1" },
      shard2: { en: "SSTable 2", my: "SSTable 2" },
      shard3: { en: "SSTable 3", my: "SSTable 3" },
    },
    legend: {
      fill: { en: "write", my: "write" },
      miss: { en: "key not here", my: "key ဒီမှာ မရှိ" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Writing straight into the file",
        my: "File ထဲကို တိုက်ရိုက် ရေး",
      },
      short: { en: "In place", my: "နေရာမှာပဲ" },
      metrics: tiles(2000, 1, "unknown"),
      sceneState: { visible: [...direct], mode: "inplace" },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "find page, rewrite, wait",
          my: "page ရှာ၊ ပြန်ရေး၊ စောင့်",
        },
      ],
      body: {
        en: [
          "Imagine the simplest engine: each write finds the page on disk that holds the row, changes it, writes the page back **in place**, and waits until the disk confirms. Writes land all over the file, and each one waits for its own disk flush.",
          "That caps you at about 2,000 writes a second. Worse, if the power fails halfway through writing a page, the page is **torn**: half old, half new, and the database can't tell which writes really finished.",
        ],
        my: [
          "အရိုးရှင်းဆုံး engine ကို စဉ်းစားကြည့် — write တစ်ခုချင်းက row ပါတဲ့ disk ပေါ်က page ကို ရှာ၊ ပြင်၊ page ကို **နေရာဟောင်းမှာပဲ** ပြန်ရေးပြီး disk က အတည်ပြုတဲ့အထိ စောင့်တယ်။ Write တွေက file တစ်ခုလုံး ပြန့်ကျဲရေးရပြီး တစ်ခုချင်းက ကိုယ့် disk flush ကို စောင့်ရတယ်။",
          "ဒါဆို တစ်စက္ကန့် write ၂,၀၀၀ လောက်ပဲ ရမယ်။ ပိုဆိုးတာက page တစ်ဝက် ရေးနေတုန်း မီးပြတ်ရင် page က **ကွဲ** သွားတယ် — တစ်ဝက်ဟောင်း၊ တစ်ဝက်သစ်၊ ဘယ် write တွေ တကယ်ပြီးလဲ database မသိနိုင်တော့ဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "A database must survive a crash at any instant. Every engine design starts from that requirement.",
        my: "Database က ဘယ်အချိန်မှာ crash ဖြစ်ဖြစ် ကျော်ဖြတ်နိုင်ရမယ်။ Engine design တိုင်းက ဒီ လိုအပ်ချက်ကနေ စတယ်။",
      },
    },
    {
      kind: "insight",
      title: { en: "Disks love appending", my: "Disk က နောက်ဆက်ရေးတာကို ကြိုက်" },
      short: { en: "Append", my: "Append" },
      metrics: tiles(2000, 1, "unknown"),
      sceneState: { visible: [...direct], mode: "inplace" },
      panel: {
        title: { en: "ONE SSD, ROUGHLY", my: "SSD တစ်ခု၊ အကြမ်းဖျင်း" },
        lines: [
          {
            en: "random 4 KB writes   ~50 MB/s",
            my: "random 4 KB write   ~50 MB/s",
          },
          {
            en: "sequential append    ~2,000 MB/s",
            my: "sequential append   ~2,000 MB/s",
            highlight: true,
          },
          {
            en: "1 flush, many writes = 1 wait",
            my: "flush ၁ ခါ၊ write အများ = စောင့် ၁ ခါ",
          },
        ],
      },
      body: {
        en: [
          "Storage is far faster at **writing sequentially**, appending to the end of a file, than at writing small pieces at random spots. On spinning disks the gap is a hundredfold; on SSDs it's still large.",
          "Appending also makes crashes simple: a half-written record at the end of a file is easy to spot and ignore. And many writes appended together can share **one flush**.",
        ],
        my: [
          "Storage က နေရာ ကျပန်းမှာ အပိုင်းသေးသေးလေးတွေ ရေးတာထက် **အစဉ်လိုက် ရေးတာ** (file အဆုံးမှာ ဆက်ရေးတာ) မှာ အများကြီး ပိုမြန်တယ်။ လည်နေတဲ့ disk မှာ အဆ တစ်ရာ ကွာတယ်၊ SSD မှာလည်း ကွာဟချက် ကြီးတုန်းပဲ။",
          "နောက်ဆက်ရေးတာက crash ကိုလည်း ရိုးရှင်းစေတယ် — file အဆုံးက တစ်ဝက်ရေးထားတဲ့ record ကို ရှာတွေ့ပြီး လျစ်လျူရှုဖို့ လွယ်တယ်။ အတူ append လုပ်တဲ့ write အများကြီးက **flush တစ်ခါတည်း** ကို မျှသုံးနိုင်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Sharing one flush among many writes is called group commit. It's how a database acknowledges thousands of durable writes a second.",
        my: "Write အများကြီး flush တစ်ခါကို မျှသုံးတာကို group commit လို့ ခေါ်တယ်။ Database က durable write ထောင်ချီကို တစ်စက္ကန့်အတွင်း acknowledge လုပ်နိုင်တာ ဒါကြောင့်ပဲ။",
      },
    },
    {
      kind: "solution",
      title: { en: "The write-ahead log", my: "Write-ahead log" },
      short: { en: "WAL", my: "WAL" },
      metrics: tiles(20000, 1, 0),
      sceneState: { visible: [...btree], mode: "wal" },
      tags: [
        {
          anchor: "store",
          tone: "good",
          en: "append + flush, then OK",
          my: "append + flush၊ ပြီးမှ OK",
        },
      ],
      body: {
        en: [
          "So engines write twice. First they **append** the change to a **write-ahead log** (WAL) and flush it; that's when the write counts as done. Then they change the page **in memory** only.",
          "Changed pages are written to the data files later, in batches, during a **checkpoint**. Writes now cost one sequential append each, about 20,000 a second, and nothing confirmed is ever lost.",
        ],
        my: [
          "ဒါကြောင့် engine တွေက နှစ်ခါ ရေးတယ်။ ပထမ — ပြောင်းလဲမှုကို **write-ahead log** (WAL) ထဲ **append** လုပ်ပြီး flush လုပ်တယ်၊ write ပြီးတယ်လို့ အဲ့အချိန်မှာ သတ်မှတ်တယ်။ ပြီးမှ page ကို **memory ထဲမှာပဲ** ပြင်တယ်။",
          "ပြောင်းထားတဲ့ page တွေကို နောက်မှ **checkpoint** လုပ်တဲ့အခါ အစုလိုက် data file ထဲ ရေးတယ်။ အခု write တစ်ခုကို sequential append တစ်ခုပဲ ကုန်တယ်၊ တစ်စက္ကန့် ၂၀,၀၀၀ လောက်၊ အတည်ပြုပြီးသား ဘာမှ မပျောက်ဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Log first, data later: the log is the truth, and the data files are a cache of it that's allowed to lag behind.",
        my: "Log အရင်၊ data နောက်မှ — log က အမှန်တရားပဲ၊ data file တွေက နောက်ကျလို့ရတဲ့ သူ့ရဲ့ cache တစ်ခုပဲ။",
      },
      changes: [
        { sign: "+", en: "Write-ahead log", my: "Write-ahead log" },
        {
          sign: "~",
          en: "Pages flushed in batches",
          my: "Page တွေကို အစုလိုက် flush",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Crash recovery", my: "Crash recovery" },
      short: { en: "Recovery", my: "Recovery" },
      metrics: tiles(0, 1, 0),
      sceneState: { visible: [...btree], mode: "replay" },
      tags: [
        {
          anchor: "cache",
          tone: "note",
          en: "replaying since last checkpoint",
          my: "နောက်ဆုံး checkpoint ကစပြီး replay",
        },
      ],
      body: {
        en: [
          "The power fails. Memory is gone, and the data files are missing every change since the last checkpoint. On restart, the engine reads the log **from the last checkpoint onward** and replays each change into memory.",
          "A torn record at the very end of the log never finished its flush, so it was never acknowledged and is safely dropped. Recovery time depends on how much log there is to replay, which is why checkpoints run every few minutes.",
        ],
        my: [
          "မီးပြတ်သွားတယ်။ Memory ပျောက်သွားပြီ၊ data file တွေမှာ နောက်ဆုံး checkpoint ကတည်းက ပြောင်းလဲမှုတွေ မပါဘူး။ ပြန်စတဲ့အခါ engine က log ကို **နောက်ဆုံး checkpoint ကစပြီး** ဖတ်ပြီး ပြောင်းလဲမှု တစ်ခုချင်းကို memory ထဲ ပြန် replay လုပ်တယ်။",
          "Log အဆုံးဆုံးက ကွဲနေတဲ့ record က flush မပြီးခဲ့ဘူး၊ ဒါကြောင့် acknowledge မလုပ်ခဲ့ဘူး၊ လုံလုံခြုံခြုံ ပစ်လိုက်လို့ရတယ်။ Recovery ကြာချိန်က replay လုပ်ရမယ့် log ပမာဏပေါ် မူတည်တယ်၊ ဒါကြောင့် checkpoint ကို မိနစ်အနည်းငယ်တိုင်း run တာ။",
        ],
      },
      callout: {
        kind: "good",
        en: "The same log feeds replicas: ship it to another machine and replay it there. You'll see that in Replication.",
        my: "Log တူတူက replica တွေကိုလည်း ကျွေးတယ် — တခြားစက်ဆီ ပို့ပြီး အဲ့ဒီမှာ replay လုပ်။ Replication lesson မှာ မြင်ရမယ်။",
      },
    },
    {
      kind: "insight",
      title: {
        en: "B-trees: built for reads",
        my: "B-tree — read အတွက် တည်ဆောက်ထား",
      },
      short: { en: "B-tree", my: "B-tree" },
      metrics: tiles(20000, 1, 0),
      sceneState: { visible: [...btree], mode: "wal" },
      panel: {
        title: { en: "B-TREE ENGINE", my: "B-TREE ENGINE" },
        lines: [
          { en: "data in fixed 8 KB pages", my: "data ကို 8 KB page တွေထဲမှာ" },
          { en: "pages updated in place", my: "page တွေကို နေရာမှာပဲ ပြင်" },
          {
            en: "read: ~3–4 pages per key",
            my: "read: key တစ်ခု page ~၃–၄ ခု",
            highlight: true,
          },
          {
            en: "write: log + whole page later",
            my: "write: log + နောက်မှ page တစ်ခုလုံး",
          },
        ],
      },
      body: {
        en: [
          "What you've built is a **B-tree engine**, the kind inside Postgres, MySQL and SQL Server. Data lives in pages that form the same tree as the Indexes lesson. Every key has exactly **one place**, so a read walks three or four pages and is done.",
          "The cost is on writes: changing one 100-byte row eventually rewrites its whole 8 KB page, plus the log record. That's called **write amplification**, and with heavy random writes it becomes the limit.",
        ],
        my: [
          "ဆောက်ထားတာက **B-tree engine** ပဲ — Postgres၊ MySQL နဲ့ SQL Server ထဲက အမျိုးအစား။ Data တွေက Indexes lesson ထဲက tree လိုပဲ ဖွဲ့ထားတဲ့ page တွေထဲမှာ ရှိတယ်။ Key တိုင်းမှာ **နေရာ တစ်နေရာတည်း** ရှိတော့ read တစ်ခုက page သုံးလေးခု လျှောက်ပြီး ပြီးသွားတယ်။",
          "ကုန်ကျစရိတ်က write ဘက်မှာ — 100 byte row တစ်ခု ပြင်တာက နောက်ဆုံးမှာ 8 KB page တစ်ခုလုံးကို ပြန်ရေးရတယ်၊ log record ပါ ထပ်ပေါင်း။ ဒါကို **write amplification** လို့ ခေါ်တယ်၊ random write များလာရင် အဲ့ဒါက ကန့်သတ်ချက် ဖြစ်လာတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "B-trees give predictable, fast reads and in-place updates. They're the default for transactional workloads.",
        my: "B-tree တွေက ခန့်မှန်းလို့ရတဲ့ မြန်တဲ့ read နဲ့ နေရာမှာပဲ update လုပ်တာကို ပေးတယ်။ Transactional workload တွေအတွက် default ပဲ။",
      },
    },
    {
      kind: "solution",
      title: {
        en: "LSM trees: built for writes",
        my: "LSM tree — write အတွက် တည်ဆောက်ထား",
      },
      short: { en: "LSM", my: "LSM" },
      metrics: tiles(100000, 1, 0),
      sceneState: { visible: [...lsm], mode: "lsmwrite" },
      tags: [
        {
          anchor: "shard3",
          tone: "good",
          en: "memtable flushed as one file",
          my: "memtable ကို file တစ်ခုအဖြစ် flush",
        },
      ],
      body: {
        en: [
          "A sensor platform ingests 100,000 readings a second, which is too many random page writes. An **LSM tree** (log-structured merge tree) never updates in place. Each write goes to the log and to a sorted table in memory, the **memtable**. That's it.",
          "When the memtable fills up, it's written out as one new, sorted, never-changed file, an **SSTable**, in a single sequential write. Every disk write is now an append. RocksDB, Cassandra and ScyllaDB work this way.",
        ],
        my: [
          "Sensor platform တစ်ခုက တစ်စက္ကန့် reading ၁၀၀,၀၀၀ ဝင်လာတယ် — random page write အတွက် အရမ်းများတယ်။ **LSM tree** (log-structured merge tree) က နေရာမှာ ဘယ်တော့မှ update မလုပ်ဘူး။ Write တစ်ခုချင်းက log ထဲနဲ့ memory ထဲက စီထားတဲ့ table — **memtable** — ထဲ သွားတယ်။ ဒါပဲ။",
          "Memtable ပြည့်ရင် အသစ်၊ စီထားပြီး၊ ဘယ်တော့မှ မပြောင်းတော့တဲ့ file တစ်ခု — **SSTable** — အဖြစ် sequential write တစ်ခါတည်းနဲ့ ရေးထုတ်တယ်။ Disk write တိုင်းက အခု append ပဲ။ RocksDB၊ Cassandra နဲ့ ScyllaDB တို့ ဒီလို အလုပ်လုပ်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "LSM trees turn random writes into sequential ones by buffering in memory and writing whole sorted files.",
        my: "LSM tree တွေက memory ထဲမှာ ခဏစုပြီး စီထားတဲ့ file တစ်ခုလုံးလိုက် ရေးတာနဲ့ random write တွေကို sequential write ဖြစ်အောင် ပြောင်းတယ်။",
      },
      changes: [
        { sign: "+", en: "Memtable + SSTables", my: "Memtable + SSTable" },
        {
          sign: "-",
          en: "In-place page updates",
          my: "နေရာမှာပဲ page update",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Reads check several files",
        my: "Read က file အများကြီး စစ်ရ",
      },
      short: { en: "Read cost", my: "Read ကုန်ကျ" },
      metrics: tiles(100000, 3, 0),
      sceneState: { visible: [...lsm], mode: "lsmread" },
      tags: [
        {
          anchor: "shard2",
          tone: "note",
          en: "found in the 2nd file",
          my: "ဒုတိယ file မှာ တွေ့",
        },
      ],
      body: {
        en: [
          "The price is paid on reads. A key may have been written at any time, so a read checks the memtable, then the **newest file, then older ones**, until it finds the key. A key that was never written means checking every file.",
          'Two tricks keep this fast. Each file has a small **Bloom filter** that says "definitely not here" without reading it, and its index lets the engine jump straight to the right block.',
        ],
        my: [
          "ပေးရတဲ့ ဈေးကို read ဘက်မှာ ပေးရတယ်။ Key တစ်ခုကို ဘယ်အချိန်မဆို ရေးထားနိုင်တော့ read တစ်ခုက memtable ကို စစ်၊ ပြီးရင် **အသစ်ဆုံး file၊ ပြီးမှ အဟောင်းတွေ** ကို key တွေ့တဲ့အထိ စစ်တယ်။ တစ်ခါမှ မရေးဖူးတဲ့ key ဆိုရင် file တိုင်းကို စစ်ရတယ်။",
          'မြန်အောင် နည်းလမ်း နှစ်ခု ရှိတယ်။ File တစ်ခုချင်းမှာ မဖတ်ဘဲ "ဒီမှာ လုံးဝ မရှိဘူး" လို့ ပြောပေးတဲ့ **Bloom filter** သေးသေးလေး ရှိတယ်၊ သူ့ index က engine ကို block မှန်ဆီ တန်းခုန်သွားခွင့်ပေးတယ်။',
        ],
      },
      callout: {
        kind: "good",
        en: "You met Bloom filters in the Caching lesson, blocking IDs that can't exist. Here they skip files that can't hold the key.",
        my: "Bloom filter ကို Caching lesson မှာ မရှိနိုင်တဲ့ ID တွေ ပိတ်ဖို့ တွေ့ခဲ့ပြီ။ ဒီမှာတော့ key မပါနိုင်တဲ့ file တွေကို ကျော်ဖို့ သုံးတယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Compaction", my: "Compaction" },
      short: { en: "Compaction", my: "Compaction" },
      metrics: tiles(80000, 2, 0),
      sceneState: { visible: [...lsm], mode: "compact" },
      tags: [
        {
          anchor: "shard2",
          tone: "note",
          en: "3 files → 1, old values dropped",
          my: "file ၃ ခု → ၁ ခု၊ value ဟောင်း ဖယ်",
        },
      ],
      body: {
        en: [
          "Left alone, files pile up and reads slow down. In the background, the engine runs **compaction**: it merges several sorted files into one, like merging sorted card decks, and keeps only the newest value of each key. Deleted keys are finally removed.",
          "Compaction keeps reads fast and frees disk, but it reads and rewrites data again and again. If it falls behind a heavy write load, files pile up, reads slow down, and writes may be throttled. Tuning compaction is the main job of running an LSM store.",
        ],
        my: [
          "ဒီအတိုင်း ထားရင် file တွေ စုလာပြီး read နှေးလာတယ်။ နောက်ကွယ်မှာ engine က **compaction** run တယ် — စီထားတဲ့ file အများကို တစ်ခုတည်းအဖြစ် ပေါင်းတယ် (စီထားတဲ့ ဖဲထုပ်တွေ ပေါင်းသလို)၊ key တစ်ခုချင်းရဲ့ အသစ်ဆုံး value ကိုပဲ ချန်ထားတယ်။ ဖျက်ထားတဲ့ key တွေ နောက်ဆုံးမှ တကယ် ပျောက်သွားတယ်။",
          "Compaction က read ကို မြန်အောင်ထားပြီး disk ကို ပြန်လွတ်စေတယ်၊ ဒါပေမဲ့ data ကို ထပ်ခါထပ်ခါ ဖတ်ပြီး ပြန်ရေးရတယ်။ Write load များတာကို မမီတော့ရင် file တွေ စု၊ read နှေး၊ write ကို ကန့်သတ်ခံရနိုင်တယ်။ Compaction ကို tune လုပ်တာက LSM store run တဲ့သူရဲ့ အဓိက အလုပ်ပဲ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "In an LSM store, a delete is a write: a tombstone. Space is only freed when compaction reaches it, so a mass delete can briefly grow the disk.",
        my: "LSM store မှာ delete ဆိုတာလည်း write တစ်ခုပဲ — tombstone။ Compaction ရောက်မှ နေရာ လွတ်တယ်၊ ဒါကြောင့် အများကြီး ဖျက်ရင် disk က ခဏ ပိုကြီးသွားနိုင်တယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Which one when", my: "ဘယ်အချိန် ဘာသုံးမလဲ" },
      short: { en: "Choosing", my: "ရွေးနည်း" },
      metrics: tiles(100000, 2, 0),
      sceneState: { visible: [...lsm], mode: "lsmwrite" },
      panel: {
        title: { en: "B-TREE VS LSM", my: "B-TREE နဲ့ LSM" },
        lines: [
          {
            en: "B-tree  fast reads, in-place",
            my: "B-tree  read မြန်၊ နေရာမှာ ပြင်",
          },
          {
            en: "        → orders, accounts, OLTP",
            my: "        → order၊ account၊ OLTP",
          },
          {
            en: "LSM     fast writes, compaction",
            my: "LSM     write မြန်၊ compaction",
          },
          {
            en: "        → events, metrics, logs",
            my: "        → event၊ metric၊ log",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Neither engine wins everywhere. **B-trees** suit mixed reads and writes with updates, like orders, accounts and inventory: reads are predictable, and space is reused in place.",
          "**LSM trees** suit heavy, mostly append-only writes: events, metrics, messages and time series. They also compress well, because files never change once written. Many databases let you pick the engine per table.",
        ],
        my: [
          "ဘယ် engine မှ နေရာတိုင်းမှာ မနိုင်ဘူး။ **B-tree** တွေက read၊ write ရောနေပြီး update ပါတဲ့ data နဲ့ ကိုက်တယ် — order၊ account၊ inventory လို — read က ခန့်မှန်းလို့ရပြီး နေရာကို ပြန်သုံးတယ်။",
          "**LSM tree** တွေက များပြီး အများစု append ပဲ လုပ်တဲ့ write တွေနဲ့ ကိုက်တယ် — event၊ metric၊ message နဲ့ time series။ ရေးပြီးရင် file တွေ ဘယ်တော့မှ မပြောင်းတော့ compress လုပ်ရ ကောင်းတယ်။ Database အများကြီးက table တစ်ခုချင်းအလိုက် engine ရွေးခွင့်ပေးတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Know your read:write ratio and update pattern before you pick, the same habit as Napkin Math.",
        my: "မရွေးခင် read:write ratio နဲ့ update pattern ကို သိထားပါ — Napkin Math မှာ ကျင့်ခဲ့တဲ့ အလေ့အထ တူတူပဲ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Storage engines", my: "Storage engine များ" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(100000, 2, 0),
      sceneState: { visible: [...lsm], mode: "compact" },
      body: {
        en: [
          "Under every database, the same few ideas:",
          {
            list: [
              "Disks are fastest when **appending**; random small writes are slow and can tear.",
              "The **write-ahead log** makes a write durable with one append; data files catch up at checkpoints, and the log is replayed after a crash.",
              "**B-trees** keep one place per key: fast, predictable reads, with write amplification.",
              "**LSM trees** buffer writes in memory and flush sorted files: fast writes, with reads that check several files.",
              "**Compaction** merges files and drops old values; it must keep up with the writes.",
            ],
          },
        ],
        my: [
          "Database တိုင်းရဲ့ အောက်မှာ အယူအဆ အနည်းငယ် တူတူပဲ —",
          {
            list: [
              "Disk တွေက **append** လုပ်တဲ့အခါ အမြန်ဆုံး၊ random write သေးသေးတွေက နှေးပြီး ကွဲနိုင်တယ်။",
              "**Write-ahead log** က append တစ်ခါတည်းနဲ့ write ကို durable ဖြစ်စေတယ်၊ data file တွေက checkpoint မှာ မီလာတယ်၊ crash ပြီးရင် log ကို replay လုပ်တယ်။",
              "**B-tree** တွေက key တစ်ခုကို နေရာ တစ်ခုတည်းမှာ ထားတယ် — read မြန်ပြီး ခန့်မှန်းလို့ရတယ်၊ write amplification ရှိတယ်။",
              "**LSM tree** တွေက write တွေကို memory ထဲ စုပြီး စီထားတဲ့ file အဖြစ် flush လုပ်တယ် — write မြန်တယ်၊ read က file အများကြီး စစ်ရတယ်။",
              "**Compaction** က file တွေ ပေါင်းပြီး value ဟောင်းတွေ ဖယ်တယ်၊ write တွေကို မီအောင် လုပ်ရမယ်။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Replication. The log you just met is shipped to other machines, so the data survives losing one.",
        my: "နောက်တစ်ခု — Replication။ အခုတွေ့ခဲ့တဲ့ log ကို တခြားစက်တွေဆီ ပို့ပြီး စက်တစ်လုံး ပျောက်လည်း data ကျန်နေအောင် လုပ်မယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "How does a write-ahead log make a write durable quickly?",
        my: "Write-ahead log က write တစ်ခုကို ဘယ်လို မြန်မြန် durable ဖြစ်စေလဲ?",
      },
      choices: [
        { en: "By keeping it only in memory", my: "Memory ထဲမှာပဲ ထားလို့" },
        {
          en: "With one sequential append; data files catch up later",
          my: "Sequential append တစ်ခါနဲ့၊ data file တွေ နောက်မှ လိုက်လုပ်",
        },
        {
          en: "By writing every data file at once",
          my: "Data file အားလုံးကို တစ်ခါတည်း ရေးလို့",
        },
        { en: "By compressing it", my: "Compress လုပ်လို့" },
      ],
      answer: 1,
      why: {
        en: "Appending is the fastest thing a disk does. After a crash, the log is replayed to rebuild anything not yet checkpointed.",
        my: "Append က disk လုပ်နိုင်တဲ့ အမြန်ဆုံး အရာပဲ။ Crash ပြီးရင် checkpoint မဖြစ်သေးတာတွေကို ပြန်တည်ဆောက်ဖို့ log ကို replay လုပ်တယ်။",
      },
    },
    {
      prompt: {
        en: "A system writes millions of small events a second and reads them rarely. Which engine fits better?",
        my: "System တစ်ခုက တစ်စက္ကန့် event သေးသေး သန်းချီ ရေးပြီး ခဏခဏ မဖတ်ဘူး။ ဘယ် engine က ပိုကိုက်လဲ?",
      },
      choices: [
        { en: "LSM tree", my: "LSM tree" },
        { en: "B-tree", my: "B-tree" },
        { en: "A spreadsheet", my: "Spreadsheet" },
        { en: "No engine can", my: "ဘယ် engine မှ မရ" },
      ],
      answer: 0,
      why: {
        en: "LSM trees buffer writes in memory and flush sorted files, so writes are cheap; reads may check several files.",
        my: "LSM tree က write တွေကို memory ထဲ buffer လုပ်ပြီး စီထားတဲ့ file တွေ flush လုပ်တော့ write ဈေးပေါ်တယ်၊ read က file အများကြီး စစ်ရနိုင်တယ်။",
      },
    },
    {
      prompt: {
        en: "What happens if compaction can't keep up with writes in an LSM store?",
        my: "LSM store မှာ compaction က write တွေကို မမီရင် ဘာဖြစ်မလဲ?",
      },
      choices: [
        { en: "Nothing", my: "ဘာမှ မဖြစ်" },
        { en: "Writes get faster", my: "Write တွေ ပိုမြန်" },
        {
          en: "Files pile up, reads slow down and disk use grows",
          my: "File တွေ စုပုံ၊ read တွေ နှေး၊ disk သုံးတာ များလာ",
        },
        { en: "The database becomes a B-tree", my: "Database က B-tree ဖြစ်သွား" },
      ],
      answer: 2,
      why: {
        en: "Compaction merges files and drops old values. If it falls behind, every read checks more files and old values waste space.",
        my: "Compaction က file တွေ ပေါင်းပြီး value ဟောင်းတွေ ဖယ်တယ်။ နောက်ကျရင် read တိုင်း file ပိုများများ စစ်ရပြီး value ဟောင်းတွေ နေရာ ဖြုန်းတယ်။",
      },
    },
  ],
} satisfies LessonInput;
