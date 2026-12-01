import type { LessonInput } from "@/lib/content/schema";

/**
 * Replication: one database copied to two replicas that follow its log.
 * Reads spread out, lag shows up, read-your-writes, sync vs async, failover
 * and its dangers, and why replicas are not backups.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(
  cpu: number | "unknown",
  lag: number,
  data: "fresh" | "stale" = "fresh",
  lost?: number,
): Metrics {
  return [
    {
      id: "dbCpu",
      value: cpu,
      ...(typeof cpu === "number" ? { unit: "%" } : {}),
      health:
        typeof cpu !== "number"
          ? "bad"
          : cpu < 40
            ? "ok"
            : cpu < 75
              ? "warn"
              : "bad",
    },
    {
      id: "lag",
      value: lag,
      unit: "ms",
      health: lag < 500 ? "ok" : lag < 2000 ? "warn" : "bad",
    },
    { id: "data", value: data, health: data === "fresh" ? "ok" : "bad" },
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

const one = ["users", "app", "db"] as const;
const all = ["users", "app", "db", "replica", "replica2"] as const;
const crowd = { users: 50000 };

export default {
  slug: "replication",
  section: "data-storage",
  order: 4,
  minutes: 13,
  level: "intermediate",
  title: { en: "Replication", my: "Replication" },
  summary: {
    en: "Keep copies of the database on other machines: spread the reads, survive a crash, and handle the lag between copies.",
    my: "Database ရဲ့ copy တွေကို တခြားစက်တွေမှာ ထားမယ် — read တွေ ခွဲဝေ၊ crash ကို ကျော်ဖြတ်၊ copy တွေကြားက နောက်ကျမှုကို ကိုင်တွယ်။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "How replicas follow the primary",
      my: "Replica တွေက primary နောက် ဘယ်လို လိုက်လဲ",
    },
    {
      unlockAtStep: 4,
      en: "What replication lag does to users",
      my: "Replication lag က user တွေကို ဘာဖြစ်စေလဲ",
    },
    {
      unlockAtStep: 5,
      en: "Read-your-writes",
      my: "Read-your-writes",
    },
    {
      unlockAtStep: 6,
      en: "Synchronous vs asynchronous replication",
      my: "Synchronous နဲ့ asynchronous replication",
    },
    {
      unlockAtStep: 8,
      en: "Failover and split brain",
      my: "Failover နဲ့ split brain",
    },
  ],
  scene: {
    nodes: ["users", "app", "db", "replica", "replica2"],
    layout: {
      users: { x: 100, y: 322 },
      app: { x: 235, y: 215 },
      db: { x: 420, y: 110 },
      replica: { x: 545, y: 235, tag: { x: 0, y: -48 } },
      replica2: { x: 420, y: 320, tag: { x: 95, y: 20 } },
    },
    panel: "top-left",
    names: {
      db: { en: "Primary", my: "Primary" },
      replica: { en: "Replica 1", my: "Replica 1" },
    },
    legend: {
      fill: { en: "write / replication", my: "write / replication" },
      miss: { en: "old data", my: "data ဟောင်း" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "One database, all the reads",
        my: "Database တစ်ခု၊ read အားလုံး",
      },
      short: { en: "One copy", my: "Copy တစ်ခု" },
      metrics: tiles(90, 0),
      sceneState: { visible: [...one], mode: "primaryonly", extras: crowd },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "85% reads · only copy",
          my: "read 85% · copy တစ်ခုတည်း",
        },
      ],
      body: {
        en: [
          "A recipe site serves 50,000 users from one database. **85% of queries are reads**: browsing, searching, viewing. The database is at 90% CPU, and the app servers in front of it are mostly waiting.",
          "There's a second problem. This machine holds the **only copy** of every recipe and account. If its disk dies, so does the business, until a backup is restored, and only up to that backup.",
        ],
        my: [
          "ဟင်းချက်နည်း site တစ်ခုက user ၅၀,၀၀၀ ကို database တစ်ခုတည်းကနေ serve လုပ်တယ်။ **Query ရဲ့ 85% က read** — browse၊ search၊ ကြည့်တာ။ Database က CPU 90% မှာ ရှိနေပြီး ရှေ့က app server တွေ အများစု စောင့်နေရတယ်။",
          "ဒုတိယ ပြဿနာလည်း ရှိတယ်။ ဒီစက်က ဟင်းချက်နည်းနဲ့ account တိုင်းရဲ့ **တစ်ခုတည်းသော copy** ကို ကိုင်ထားတယ်။ Disk ပျက်ရင် backup ပြန်တင်တဲ့အထိ business လည်း ရပ်မယ်၊ ပြန်ရတာလည်း အဲ့ backup အထိပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Replication solves two problems at once: read capacity and keeping data alive when a machine dies.",
        my: "Replication က ပြဿနာ နှစ်ခုကို တစ်ပြိုင်နက် ဖြေရှင်းတယ် — read capacity နဲ့ စက်တစ်လုံး သေသွားရင် data ကို ရှင်အောင် ထားတာ။",
      },
    },
    {
      kind: "solution",
      title: {
        en: "Replicas follow the primary",
        my: "Replica တွေက primary နောက် လိုက်",
      },
      short: { en: "Replicas", my: "Replica" },
      metrics: tiles(35, 200),
      sceneState: { visible: [...all], mode: "readreplicas", extras: crowd },
      tags: [
        {
          anchor: "replica",
          tone: "good",
          en: "replays the primary's log",
          my: "primary ရဲ့ log ကို replay",
        },
      ],
      body: {
        en: [
          "Add two **replicas**: full copies of the database on other machines. The original becomes the **primary**. Every change it makes goes into its write-ahead log, and the primary **streams that log** to each replica, which replays it, just like crash recovery, but continuously.",
          "All writes go to the primary; reads go to the replicas. The primary drops to 35% CPU, and each replica takes half the reads. Need more read capacity? Add a third.",
        ],
        my: [
          "**Replica** နှစ်ခု ထည့်လိုက် — တခြားစက်တွေပေါ်က database ရဲ့ copy အပြည့်။ မူလဟာက **primary** ဖြစ်သွားတယ်။ သူလုပ်တဲ့ ပြောင်းလဲမှုတိုင်း write-ahead log ထဲ ရောက်တယ်၊ primary က အဲ့ **log ကို replica တစ်ခုချင်းဆီ stream လုပ်** ပြီး replica က replay လုပ်တယ် — crash recovery လိုပဲ၊ ဒါပေမဲ့ အဆက်မပြတ်။",
          "Write အားလုံး primary ဆီ၊ read တွေ replica တွေဆီ သွားတယ်။ Primary က CPU 35% ကို ကျသွားပြီး replica တစ်ခုစီက read တစ်ဝက်စီ ယူတယ်။ Read capacity ပိုလိုလား? တတိယ တစ်ခု ထည့်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Replicas also give you a safe place for heavy reports and analytics, away from the primary that customers write to.",
        my: "Replica တွေက customer တွေ ရေးနေတဲ့ primary နဲ့ ဝေးတဲ့ နေရာမှာ လေးတဲ့ report နဲ့ analytics တွေ run ဖို့ လုံခြုံတဲ့ နေရာလည်း ပေးတယ်။",
      },
      changes: [
        { sign: "+", en: "2 read replicas", my: "Read replica ၂ ခု" },
        {
          sign: "~",
          en: "Reads → replicas, writes → primary",
          my: "Read → replica၊ write → primary",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Routing reads and writes",
        my: "Read နဲ့ write ကို လမ်းကြောင်းပေး",
      },
      short: { en: "Routing", my: "လမ်းကြောင်း" },
      metrics: tiles(35, 200),
      sceneState: { visible: [...all], mode: "readreplicas", extras: crowd },
      panel: {
        title: { en: "TWO CONNECTIONS", my: "CONNECTION နှစ်ခု" },
        lines: [
          { en: "writer → primary:5432" },
          {
            en: "reader → replicas:5432 (balanced)",
            my: "reader → replica:5432 (ခွဲဝေ)",
          },
          {
            en: "INSERT/UPDATE/DELETE → writer",
            highlight: true,
          },
          {
            en: "SELECT → reader (usually)",
            my: "SELECT → reader (များသောအားဖြင့်)",
          },
        ],
      },
      body: {
        en: [
          "The app keeps **two connection pools**: a writer pointed at the primary, and a reader spread over the replicas. Most frameworks can route by query type, or you choose per call.",
          "Replicas are **read-only**. A write sent to one is rejected, which is good: two places accepting writes for the same data is a much harder problem, saved for later lessons.",
        ],
        my: [
          "App က **connection pool နှစ်ခု** ထားတယ် — primary ကို ညွှန်ထားတဲ့ writer နဲ့ replica တွေပေါ် ခွဲဝေထားတဲ့ reader။ Framework အများစုက query အမျိုးအစားနဲ့ route လုပ်ပေးနိုင်တယ်၊ ဒါမှမဟုတ် ခေါ်တိုင်း ကိုယ်တိုင် ရွေး။",
          "Replica တွေက **read-only**။ Replica ဆီ write ပို့ရင် ငြင်းပယ်တယ်၊ အဲ့ဒါ ကောင်းတယ် — data တူတူအတွက် write လက်ခံတဲ့ နေရာ နှစ်ခု ရှိတာက အများကြီး ပိုခက်တဲ့ ပြဿနာ၊ နောက် lesson တွေအတွက် ချန်ထားမယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Transactions that read then write must use the writer for both, or they may decide based on a replica's older data.",
        my: "ဖတ်ပြီးမှ ရေးတဲ့ transaction တွေက နှစ်ခုလုံးအတွက် writer ကို သုံးရမယ်၊ မဟုတ်ရင် replica ရဲ့ data ဟောင်းပေါ် မူတည်ပြီး ဆုံးဖြတ်မိနိုင်တယ်။",
      },
    },
    {
      kind: "problem",
      title: { en: "Replication lag", my: "Replication lag" },
      short: { en: "Lag", my: "Lag" },
      metrics: tiles(40, 2200, "stale"),
      sceneState: { visible: [...all], mode: "lag", extras: crowd },
      tags: [
        {
          anchor: "replica2",
          tone: "bad",
          en: "2.2 s behind: no new comment",
          my: "၂.၂ s နောက်ကျ: comment အသစ် မရှိ",
        },
      ],
      body: {
        en: [
          "Replicas apply changes **after** the primary has already answered. Usually that's a few milliseconds behind. But during a busy evening, or when the replica runs a heavy report, it falls **seconds** behind.",
          "A user posts a comment, the page reloads, and the read goes to a lagging replica: **their comment is gone**. They post it again. Now there are two.",
        ],
        my: [
          "Replica တွေက primary က ဖြေပြီး**မှ** ပြောင်းလဲမှုကို apply လုပ်တယ်။ ပုံမှန်ဆို millisecond အနည်းငယ်ပဲ နောက်ကျတယ်။ ဒါပေမဲ့ လူများတဲ့ ညနေ၊ ဒါမှမဟုတ် replica က လေးတဲ့ report run နေတဲ့အခါ **စက္ကန့်ပိုင်း** နောက်ကျသွားတယ်။",
          "User က comment တင်တယ်၊ page reload ဖြစ်တယ်၊ read က နောက်ကျနေတဲ့ replica ဆီ ရောက်သွားတယ် — **သူ့ comment ပျောက်နေတယ်**။ ထပ်တင်တယ်။ အခု နှစ်ခု ဖြစ်သွားပြီ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Asynchronous replicas are eventually consistent: they'll catch up, but a read may see the past.",
        my: "Asynchronous replica တွေက eventually consistent — နောက်ဆုံး မီလာမယ်၊ ဒါပေမဲ့ read တစ်ခုက အတိတ်ကို မြင်နိုင်တယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Read your own writes", my: "ကိုယ်ရေးတာ ကိုယ်ပြန်မြင်" },
      short: { en: "Your writes", my: "ကိုယ့် write" },
      metrics: tiles(45, 2200, "fresh"),
      sceneState: { visible: [...all], mode: "readyourwrites", extras: crowd },
      tags: [
        {
          anchor: "db",
          tone: "good",
          en: "just wrote? read here for 5 s",
          my: "အခုလေး ရေးခဲ့? ၅ s ဒီမှာ ဖတ်",
        },
      ],
      body: {
        en: [
          "Users don't mind seeing **other people's** changes a second late. They do mind losing their own. So after a user writes, send **that user's reads to the primary** for a short window, say five seconds. Everyone else keeps reading from replicas.",
          "A more precise version remembers the log position of the user's last write and reads from any replica that has **caught up to that position**, falling back to the primary otherwise.",
        ],
        my: [
          "User တွေက **တခြားသူတွေရဲ့** ပြောင်းလဲမှုကို တစ်စက္ကန့် နောက်ကျပြီး မြင်ရတာ ဂရုမစိုက်ဘူး။ ကိုယ့်ဟာ ပျောက်တာကိုတော့ ဂရုစိုက်တယ်။ ဒါကြောင့် user တစ်ယောက် ရေးပြီးရင် **အဲ့ user ရဲ့ read တွေကို primary ဆီ** ခဏ (ဥပမာ ၅ စက္ကန့်) ပို့လိုက်။ ကျန်သူတွေကတော့ replica ကနေ ဆက်ဖတ်တယ်။",
          "ပိုတိကျတဲ့ ပုံစံက user ရဲ့ နောက်ဆုံး write ရဲ့ log position ကို မှတ်ထားပြီး **အဲ့ position အထိ မီပြီးသား** replica ဆီကနေ ဖတ်တယ်၊ မရှိရင် primary ကို ပြန်သုံးတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Monotonic reads is a related fix: pin each user to one replica, so a refresh never jumps back to an older copy.",
        my: "Monotonic read က ဆက်စပ်တဲ့ ဖြေရှင်းနည်း — user တစ်ယောက်ချင်းကို replica တစ်ခုနဲ့ ချိတ်ထား၊ ဒါမှ refresh လုပ်တိုင်း copy ဟောင်းဆီ ပြန်မခုန်ဘူး။",
      },
      changes: [
        {
          sign: "+",
          en: "Recent writers read from the primary",
          my: "အခုလေး ရေးခဲ့သူတွေ primary ကနေ ဖတ်",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Synchronous or asynchronous",
        my: "Synchronous လား asynchronous လား",
      },
      short: { en: "Sync?", my: "Sync?" },
      metrics: tiles(38, 0),
      sceneState: { visible: [...all], mode: "syncrepl", extras: crowd },
      tags: [
        {
          anchor: "replica",
          tone: "note",
          en: "confirms before the user hears OK",
          my: "user OK မကြားခင် အတည်ပြု",
        },
      ],
      body: {
        en: [
          "With **asynchronous** replication the primary answers first and ships later. It's fast, but if the primary dies, writes it confirmed and hadn't shipped yet are **lost**. With **synchronous** replication the primary waits until a replica confirms it has the change, so no confirmed write is ever lost, at the cost of a network round trip on every write.",
          "A common middle ground: **one synchronous replica**, the rest asynchronous. Every confirmed write exists on two machines, and a slow far-away replica can't stall writes.",
        ],
        my: [
          "**Asynchronous** replication မှာ primary က အရင်ဖြေပြီး နောက်မှ ပို့တယ်။ မြန်တယ်၊ ဒါပေမဲ့ primary သေသွားရင် အတည်ပြုပြီးပေမဲ့ မပို့ရသေးတဲ့ write တွေ **ပျောက်** သွားမယ်။ **Synchronous** replication မှာတော့ replica က ပြောင်းလဲမှု ရပြီလို့ အတည်ပြုတဲ့အထိ primary က စောင့်တယ်၊ ဒါကြောင့် အတည်ပြုပြီးသား write ဘယ်တော့မှ မပျောက်ဘူး၊ write တိုင်းမှာ network round trip တစ်ခု ပေးရတယ်။",
          "အသုံးများတဲ့ အလယ်လမ်း — **synchronous replica တစ်ခု**၊ ကျန်တာ asynchronous။ အတည်ပြုပြီးသား write တိုင်း စက်နှစ်လုံးပေါ်မှာ ရှိတယ်၊ ဝေးပြီး နှေးတဲ့ replica က write တွေကို မရပ်စေနိုင်ဘူး။",
        ],
      },
      callout: {
        kind: "watch",
        en: "If the synchronous replica goes down, the primary can't confirm writes. Databases handle this by switching another replica to synchronous.",
        my: "Synchronous replica ကျသွားရင် primary က write တွေကို အတည်မပြုနိုင်ဘူး။ Database တွေက တခြား replica ကို synchronous ပြောင်းပြီး ကိုင်တွယ်တယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Replica 1 synchronous, replica 2 async",
          my: "Replica 1 synchronous၊ replica 2 async",
        },
      ],
    },
    {
      kind: "solution",
      title: { en: "The primary dies", my: "Primary သေသွား" },
      short: { en: "Failover", my: "Failover" },
      metrics: tiles("unknown", 300, "fresh", 0),
      sceneState: {
        visible: [...all],
        mode: "failover",
        down: ["db"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "replica",
          tone: "good",
          en: "promoted to primary",
          my: "primary အဖြစ် ရာထူးတိုး",
        },
      ],
      body: {
        en: [
          "At 3 am the primary's machine fails. Because replica 1 was synchronous, it has **every confirmed write**. It's promoted to be the new primary, the app's writer is pointed at it, and replica 2 starts following it instead.",
          "Done by hand, that takes someone waking up, so maybe 30 minutes of failed writes. Done automatically by a failover manager, it takes **10 to 30 seconds**: long enough to confirm the old primary is really dead, not just slow.",
        ],
        my: [
          "မနက် ၃ နာရီမှာ primary ရဲ့ စက် ပျက်သွားတယ်။ Replica 1 က synchronous ဖြစ်ခဲ့လို့ **အတည်ပြုပြီးသား write တိုင်း** ရှိတယ်။ အဲ့ဒါကို primary အသစ်အဖြစ် ရာထူးတိုးလိုက်တယ်၊ app ရဲ့ writer ကို အဲ့ဒီဆီ ညွှန်လိုက်တယ်၊ replica 2 က အဲ့ဒါနောက် လိုက်စပြီ။",
          "လက်နဲ့ လုပ်ရင် တစ်ယောက်ယောက် နိုးဖို့ လိုတယ် — write fail တာ မိနစ် ၃၀ လောက် ဖြစ်နိုင်တယ်။ Failover manager က အလိုအလျောက် လုပ်ရင် **စက္ကန့် ၁၀ ကနေ ၃၀** ကြာတယ် — primary ဟောင်းက တကယ်သေနေတာလား၊ နှေးနေရုံလား သေချာဖို့ လုံလောက်တဲ့ အချိန်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Practise failover before you need it. A failover that's never been tested usually fails the first time.",
        my: "မလိုခင် failover ကို လေ့ကျင့်ထားပါ။ တစ်ခါမှ မစမ်းဖူးတဲ့ failover က ပထမဆုံးအကြိမ်မှာ များသောအားဖြင့် fail တယ်။",
      },
      changes: [
        { sign: "-", en: "Old primary", my: "Primary ဟောင်း" },
        {
          sign: "~",
          en: "Replica 1 → primary",
          my: "Replica 1 → primary",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "When failover goes wrong",
        my: "Failover မှားသွားတဲ့အခါ",
      },
      short: { en: "Split brain", my: "Split brain" },
      metrics: tiles("unknown", 300, "fresh", 0),
      sceneState: {
        visible: [...all],
        mode: "failover",
        down: ["db"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "back online: still thinks it leads?",
          my: "ပြန်တက်လာ: ကိုယ့်ကိုယ် leader ထင်နေဆဲ?",
        },
      ],
      body: {
        en: [
          "Failover has sharp edges. If the old primary was only **cut off** from the network, not dead, it may come back still believing it's the primary. Now two machines accept writes: **split brain**. Their data diverges, and merging it later is painful.",
          "The fix is **fencing**: before promoting a replica, make sure the old primary can't accept writes, for example by cutting its power or revoking its access to storage. And with asynchronous replicas, any writes the old primary hadn't shipped are lost when you promote.",
        ],
        my: [
          "Failover မှာ ချွန်ထက်တဲ့ အစွန်းတွေ ရှိတယ်။ Primary ဟောင်းက မသေဘဲ network က **ဖြတ်တောက်ခံရ** ရုံပဲဆိုရင် ကိုယ့်ကိုယ် primary လို့ ထင်နေဆဲ ပြန်ရောက်လာနိုင်တယ်။ အခု စက်နှစ်လုံး write လက်ခံနေတယ် — **split brain**။ Data တွေ ကွဲသွားပြီး နောက်မှ ပေါင်းရတာ နာကျင်တယ်။",
          "ဖြေရှင်းနည်းက **fencing** — replica ကို ရာထူးမတိုးခင် primary ဟောင်းက write လက်မခံနိုင်အောင် သေချာလုပ်ပါ၊ ဥပမာ power ဖြတ်၊ storage access ကို ရုပ်သိမ်း။ Asynchronous replica တွေနဲ့ဆိုရင် primary ဟောင်း မပို့ရသေးတဲ့ write တွေ ရာထူးတိုးတဲ့အခါ ပျောက်သွားမယ်။",
        ],
      },
      callout: {
        kind: "next",
        en: "Deciding safely who the leader is, even when the network splits, is the Consensus & Leaders lesson.",
        my: "Network ကွဲနေတဲ့အခါတောင် leader ဘယ်သူလဲ ဆိုတာ လုံလုံခြုံခြုံ ဆုံးဖြတ်တာက Consensus & Leaders lesson ပဲ။",
      },
    },
    {
      kind: "insight",
      title: {
        en: "Replicas are not backups",
        my: "Replica က backup မဟုတ်ဘူး",
      },
      short: { en: "Backups", my: "Backup" },
      metrics: tiles(35, 200),
      sceneState: { visible: [...all], mode: "readreplicas", extras: crowd },
      tags: [
        {
          anchor: "replica2",
          tone: "bad",
          en: "DELETE copied in 200 ms",
          my: "DELETE ကို 200 ms နဲ့ ကူး",
        },
      ],
      body: {
        en: [
          "Someone runs DELETE FROM recipes without a WHERE clause. Within 200 ms, every replica has faithfully **deleted every recipe too**. Replication copies mistakes as quickly as it copies good writes.",
          "So keep real **backups**: regular snapshots plus the archived log, so you can restore the database to any moment, like one minute before the bad DELETE. Then restore one into a scratch machine every month to prove it works.",
        ],
        my: [
          "တစ်ယောက်ယောက်က WHERE မပါဘဲ DELETE FROM recipes ကို run လိုက်တယ်။ 200 ms အတွင်း replica တိုင်းက သစ္စာရှိရှိနဲ့ **ဟင်းချက်နည်း အားလုံးကို ဖျက်လိုက်ပြီ**။ Replication က write ကောင်းတွေ ကူးသလောက် မြန်မြန် အမှားတွေကိုလည်း ကူးတယ်။",
          "ဒါကြောင့် တကယ့် **backup** တွေ ထားပါ — ပုံမှန် snapshot နဲ့ archive လုပ်ထားတဲ့ log၊ ဒါမှ database ကို ဘယ်အချိန်ကိုမဆို (ဥပမာ DELETE အမှား မတိုင်ခင် တစ်မိနစ်) ပြန်ယူနိုင်မယ်။ ပြီးရင် လတိုင်း စမ်းသပ်စက် တစ်လုံးထဲ ပြန်တင်ကြည့်ပြီး အလုပ်လုပ်ကြောင်း သက်သေပြပါ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "A backup you've never restored is a hope, not a backup.",
        my: "တစ်ခါမှ ပြန်မတင်ကြည့်ဖူးတဲ့ backup က backup မဟုတ်ဘူး၊ မျှော်လင့်ချက်ပဲ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Replication", my: "Replication" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(35, 200),
      sceneState: { visible: [...all], mode: "readreplicas", extras: crowd },
      body: {
        en: [
          "More copies, more reads, more safety, plus some new problems:",
          {
            list: [
              "A **primary** takes writes and streams its log to **replicas**, which serve reads.",
              "Asynchronous replicas **lag**: use read-your-writes so users always see their own changes.",
              "**Synchronous** replication loses no confirmed write but adds a round trip; one sync replica is a common balance.",
              "**Failover** promotes a replica; fence the old primary to avoid **split brain**.",
              "Replication copies mistakes too: keep **backups** you can restore to any point in time.",
            ],
          },
        ],
        my: [
          "Copy ပိုများ၊ read ပိုများ၊ ပိုလုံခြုံ — ပြဿနာသစ် အချို့နဲ့အတူ —",
          {
            list: [
              "**Primary** က write လက်ခံပြီး သူ့ log ကို read ပေးတဲ့ **replica** တွေဆီ stream လုပ်တယ်။",
              "Asynchronous replica တွေ **နောက်ကျ** တယ် — user တွေ ကိုယ့်ပြောင်းလဲမှုကို အမြဲမြင်အောင် read-your-writes သုံး။",
              "**Synchronous** replication က အတည်ပြုပြီးသား write မပျောက်ဘူး၊ round trip တစ်ခု ပိုကုန်တယ်၊ sync replica တစ်ခုက အသုံးများတဲ့ ချိန်ခွင်လျှာ။",
              "**Failover** က replica ကို ရာထူးတိုးတယ်၊ **split brain** မဖြစ်အောင် primary ဟောင်းကို fence လုပ်။",
              "Replication က အမှားတွေကိုလည်း ကူးတယ် — အချိန်မရွေး ပြန်ယူနိုင်တဲ့ **backup** တွေ ထား။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Sharding. Replicas multiply reads, but every write still goes to one primary. To scale writes, split the data.",
        my: "နောက်တစ်ခု — Sharding။ Replica တွေက read ကို များစေတယ်၊ ဒါပေမဲ့ write တိုင်းက primary တစ်ခုတည်းဆီ သွားနေတုန်းပဲ။ Write ကို scale လုပ်ဖို့ data ကို ခွဲရမယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A user edits their profile, refreshes, and sees the old version. What's the likely cause?",
        my: "User က profile ပြင်ပြီး refresh လုပ်တော့ version ဟောင်းကို မြင်ရတယ်။ ဖြစ်နိုင်တဲ့ အကြောင်းရင်း ဘာလဲ?",
      },
      choices: [
        { en: "The write failed", my: "Write fail ဖြစ်လို့" },
        {
          en: "The read went to a replica that hasn't caught up",
          my: "Read က မမီသေးတဲ့ replica ဆီ ရောက်လို့",
        },
        { en: "The browser is broken", my: "Browser ပျက်လို့" },
        { en: "The primary is too fast", my: "Primary အရမ်းမြန်လို့" },
      ],
      answer: 1,
      why: {
        en: "Asynchronous replicas lag. Read-your-writes routes a user's reads to the primary for a short while after they write.",
        my: "Asynchronous replica တွေ နောက်ကျတယ်။ Read-your-writes က user ရေးပြီးနောက် ခဏ သူ့ read တွေကို primary ဆီ ပို့တယ်။",
      },
    },
    {
      prompt: {
        en: "During failover, the old primary comes back and still accepts writes. What is this called, and what prevents it?",
        my: "Failover လုပ်နေတုန်း primary ဟောင်း ပြန်လာပြီး write တွေ ဆက်လက်ခံနေတယ်။ ဒါကို ဘာခေါ်လဲ၊ ဘာက ကာကွယ်လဲ?",
      },
      choices: [
        { en: "Lag; more replicas", my: "Lag — replica ပိုများ" },
        { en: "Sharding; a new key", my: "Sharding — key အသစ်" },
        {
          en: "Split brain; fencing the old primary",
          my: "Split brain — primary ဟောင်းကို fence လုပ်",
        },
        { en: "Caching; a TTL", my: "Caching — TTL" },
      ],
      answer: 2,
      why: {
        en: "Two primaries accept conflicting writes. Fencing makes sure the old one can't write once a new one is promoted.",
        my: "Primary နှစ်ခုက ဆန့်ကျင်တဲ့ write တွေ လက်ခံတယ်။ Fencing က အသစ် promote ဖြစ်တာနဲ့ အဟောင်း မရေးနိုင်အောင် လုပ်တယ်။",
      },
    },
    {
      prompt: {
        en: "Someone runs DELETE without a WHERE clause. Do replicas save you?",
        my: "တစ်ယောက်ယောက်က WHERE မပါဘဲ DELETE run လိုက်တယ်။ Replica တွေက ကယ်နိုင်လား?",
      },
      choices: [
        {
          en: "Yes, replicas keep the old rows",
          my: "ကယ်တယ်၊ replica တွေမှာ row ဟောင်းတွေ ကျန်တယ်",
        },
        {
          en: "No, the delete replicates too; you need point-in-time backups",
          my: "မကယ်ဘူး၊ delete လည်း replicate ဖြစ်တယ် — point-in-time backup လိုတယ်",
        },
        { en: "Only synchronous replicas", my: "Synchronous replica ပဲ ကယ်တယ်" },
        { en: "Only if there are three", my: "သုံးခု ရှိမှ" },
      ],
      answer: 1,
      why: {
        en: "Replication copies mistakes as faithfully as good writes. Backups you can restore to a moment in time are the safety net.",
        my: "Replication က အမှားတွေကိုလည်း write ကောင်းတွေလိုပဲ သစ္စာရှိရှိ copy ကူးတယ်။ အချိန်တစ်ခုဆီ ပြန် restore လုပ်နိုင်တဲ့ backup က ကွန်ယက်ပဲ။",
      },
    },
  ],
} satisfies LessonInput;
