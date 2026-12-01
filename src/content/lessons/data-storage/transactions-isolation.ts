import type { LessonInput } from "@/lib/content/schema";

/**
 * Transactions & Isolation: a concert ticket shop. Transactions make a
 * purchase all-or-nothing; isolation decides what two purchases at the same
 * moment can see of each other. Lost updates, row locks, atomic updates,
 * MVCC snapshots and write skew, serializable retries, and two-phase commit.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(oversold: number, wait: number, retries: number): Metrics {
  return [
    {
      id: "oversold",
      value: oversold,
      health: oversold === 0 ? "ok" : "bad",
    },
    {
      id: "lockWait",
      value: wait,
      unit: "ms",
      health: wait < 50 ? "ok" : wait < 300 ? "warn" : "bad",
    },
    {
      id: "retries",
      value: retries,
      unit: "%",
      health: retries <= 5 ? "ok" : "warn",
    },
  ];
}

const one = ["app", "db"] as const;
const two = ["app", "app2", "db"] as const;

export default {
  slug: "transactions-isolation",
  section: "data-storage",
  order: 10,
  minutes: 14,
  level: "advanced",
  title: { en: "Transactions & Isolation", my: "Transaction နှင့် Isolation" },
  summary: {
    en: "Make a group of changes all-or-nothing, and decide what two requests running at once may see of each other. Lost updates, locks, snapshots, serializable retries and two-phase commit.",
    my: "ပြောင်းလဲမှု အစုတစ်ခုကို အကုန်ဖြစ် ဒါမှမဟုတ် ဘာမှမဖြစ် လုပ်မယ်၊ တစ်ပြိုင်နက် run နေတဲ့ request နှစ်ခု တစ်ခုရဲ့ ဘာကို တစ်ခုက မြင်ခွင့်ရှိလဲ ဆုံးဖြတ်မယ်။ Lost update၊ lock၊ snapshot၊ serializable retry နဲ့ two-phase commit။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What ACID transactions guarantee",
      my: "ACID transaction က ဘာကို အာမခံလဲ",
    },
    {
      unlockAtStep: 4,
      en: "Isolation levels and their anomalies",
      my: "Isolation level နဲ့ သူတို့ရဲ့ anomaly",
    },
    {
      unlockAtStep: 6,
      en: "Locks and atomic updates",
      my: "Lock နဲ့ atomic update",
    },
    {
      unlockAtStep: 8,
      en: "Snapshots, write skew and serializable",
      my: "Snapshot၊ write skew နဲ့ serializable",
    },
    {
      unlockAtStep: 9,
      en: "Two-phase commit across databases",
      my: "Database ကျော် two-phase commit",
    },
  ],
  scene: {
    nodes: ["app", "app2", "db", "shard", "shard2"],
    layout: {
      app: { x: 190, y: 110 },
      app2: { x: 190, y: 320 },
      db: { x: 450, y: 200 },
      shard: { x: 480, y: 95 },
      shard2: { x: 480, y: 320 },
    },
    names: {
      app: { en: "Request 1", my: "Request 1" },
      app2: { en: "Request 2", my: "Request 2" },
      shard: { en: "Orders DB", my: "Orders DB" },
      shard2: { en: "Payments DB", my: "Payments DB" },
    },
    legend: {
      fill: { en: "write / commit", my: "write / commit" },
      handshake: { en: "lock / prepare", my: "lock / prepare" },
      error: { en: "crash / conflict", my: "crash / conflict" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Half a purchase", my: "ဝယ်တာ တစ်ဝက်" },
      short: { en: "Half done", my: "တစ်ဝက်" },
      metrics: tiles(0, 0, 0),
      sceneState: { visible: [...one], mode: "halfwrite" },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "crashed after step 1 of 2",
          my: "အဆင့် ၂ ခုထဲက ၁ ပြီးမှ crash",
        },
      ],
      panel: {
        title: { en: "BUY A TICKET", my: "TICKET ဝယ်" },
        lines: [
          { en: "1. stock = stock - 1      ✓" },
          {
            en: "2. INSERT INTO orders …   ✗ crash",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Buying a concert ticket takes two writes: take one seat off the stock, then create the order. The server crashes **between them**. The seat is gone from stock, but no order exists. Nobody has the ticket, and nobody can buy it.",
          "Any operation made of several writes has this problem: a transfer, a checkout, signing up. You need the writes to happen **together or not at all**.",
        ],
        my: [
          "Concert ticket တစ်စောင် ဝယ်ဖို့ write နှစ်ခု လိုတယ် — stock ကနေ ထိုင်ခုံတစ်ခုံ နုတ်၊ ပြီးရင် order ဖန်တီး။ **အဲ့နှစ်ခုကြားမှာ** server crash ဖြစ်သွားတယ်။ Stock ထဲက ထိုင်ခုံ ပျောက်သွားပြီ၊ ဒါပေမဲ့ order မရှိဘူး။ Ticket ဘယ်သူ့မှာမှ မရှိ၊ ဘယ်သူမှ ဝယ်လို့လည်း မရတော့ဘူး။",
          "Write အများကြီးနဲ့ ဖွဲ့ထားတဲ့ operation တိုင်းမှာ ဒီပြဿနာ ရှိတယ် — ငွေလွှဲ၊ checkout၊ sign up။ Write တွေကို **အတူတကွ ဖြစ်ရမယ်၊ ဒါမှမဟုတ် လုံးဝ မဖြစ်ရဘူး**။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Crashes aren't the only cause: a timeout, a deploy or a thrown exception between the two writes does the same.",
        my: "Crash တစ်ခုတည်း မဟုတ်ဘူး — write နှစ်ခုကြားမှာ timeout၊ deploy ဒါမှမဟုတ် exception တစ်ခုက အတူတူပဲ ဖြစ်စေတယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "Transactions", my: "Transaction" },
      short: { en: "ACID", my: "ACID" },
      metrics: tiles(0, 0, 0),
      sceneState: { visible: [...one], mode: "txcommit" },
      panel: {
        title: { en: "ACID", my: "ACID" },
        lines: [
          {
            en: "Atomic      all or nothing",
            my: "Atomic      အကုန် ဒါမှမဟုတ် ဘာမှ",
          },
          {
            en: "Consistent  rules still hold",
            my: "Consistent  rule တွေ မပျက်",
          },
          {
            en: "Isolated    others don't see half",
            my: "Isolated    တခြားသူ တစ်ဝက် မမြင်",
            highlight: true,
          },
          {
            en: "Durable     committed = kept",
            my: "Durable     commit = သိမ်းပြီး",
          },
        ],
      },
      body: {
        en: [
          "Wrap both writes in a **transaction**: BEGIN, the two writes, COMMIT. Until COMMIT, the changes are provisional. If anything fails before then, the database **rolls back** and it's as if nothing happened. After COMMIT, both writes are kept, thanks to the write-ahead log from Storage Engines.",
          "That's the **A** and **D** of ACID. The **I**, isolation, is the subtle one: what other requests see while yours is still running.",
        ],
        my: [
          "Write နှစ်ခုလုံးကို **transaction** ထဲ ထည့်လိုက် — BEGIN၊ write နှစ်ခု၊ COMMIT။ COMMIT မတိုင်ခင် ပြောင်းလဲမှုတွေက ယာယီပဲ။ အဲ့မတိုင်ခင် တစ်ခုခု fail ရင် database က **rollback** လုပ်ပြီး ဘာမှ မဖြစ်ခဲ့သလို ဖြစ်သွားတယ်။ COMMIT ပြီးရင် write နှစ်ခုလုံး သိမ်းထားပြီ — Storage Engines က write-ahead log ကြောင့်ပဲ။",
          "အဲ့ဒါ ACID ရဲ့ **A** နဲ့ **D** ပဲ။ **I** — isolation — ကတော့ သိမ်မွေ့တဲ့ဟာ — ကိုယ့် request run နေတုန်း တခြား request တွေ ဘာမြင်လဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Keep transactions short: do the slow work (calling payment APIs, rendering) outside them, and hold the transaction only for the writes.",
        my: "Transaction တွေကို တိုတိုထားပါ — နှေးတဲ့ အလုပ် (payment API ခေါ်တာ၊ render လုပ်တာ) ကို အပြင်မှာ လုပ်ပြီး write တွေအတွက်ပဲ transaction ကိုင်ထားပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "BEGIN … COMMIT around the purchase",
          my: "ဝယ်တာကို BEGIN … COMMIT နဲ့ အုပ်",
        },
      ],
    },
    {
      kind: "problem",
      title: {
        en: "Two buyers, one seat",
        my: "ဝယ်သူ နှစ်ယောက်၊ ထိုင်ခုံ တစ်ခုံ",
      },
      short: { en: "Lost update", my: "Lost update" },
      metrics: tiles(14, 0, 0),
      sceneState: { visible: [...two], mode: "lostupdate" },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "both read 1, both wrote 0",
          my: "နှစ်ယောက်လုံး 1 ဖတ်၊ 0 ရေး",
        },
      ],
      body: {
        en: [
          "Tickets go on sale and two requests arrive together for the last seat. Both read stock = 1. Both see a seat is free. Both write stock = 0 and create an order. Each is a perfect transaction, and yet the venue has **sold one seat twice**.",
          "This is a **lost update**: the second write overwrote the first, which it never saw. By the end of the sale, 14 seats were oversold.",
        ],
        my: [
          "Ticket ရောင်းချိန် စတော့ နောက်ဆုံး ထိုင်ခုံအတွက် request နှစ်ခု တပြိုင်နက် ရောက်လာတယ်။ နှစ်ခုလုံး stock = 1 လို့ ဖတ်တယ်။ နှစ်ခုလုံး ထိုင်ခုံ လွတ်တယ်လို့ မြင်တယ်။ နှစ်ခုလုံး stock = 0 လို့ ရေးပြီး order ဖန်တီးတယ်။ တစ်ခုချင်းက ပြီးပြည့်စုံတဲ့ transaction ပဲ၊ ဒါပေမဲ့ ပွဲရုံက **ထိုင်ခုံ တစ်ခုံကို နှစ်ခါ ရောင်းမိသွားပြီ**။",
          "ဒါကို **lost update** လို့ ခေါ်တယ် — ဒုတိယ write က ကိုယ်မမြင်ခဲ့တဲ့ ပထမ write ကို ထပ်ရေးဖျက်လိုက်တာ။ ရောင်းပြီးချိန်မှာ ထိုင်ခုံ ၁၄ ခုံ ပိုရောင်းမိနေတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Read, decide in the app, then write: this pattern is unsafe under concurrency unless something stops the two reads overlapping.",
        my: "ဖတ်၊ app ထဲမှာ ဆုံးဖြတ်၊ ပြီးမှ ရေး — read နှစ်ခု မထပ်အောင် တစ်ခုခုက မတားရင် concurrency အောက်မှာ ဒီ pattern က မလုံခြုံဘူး။",
      },
    },
    {
      kind: "insight",
      title: { en: "Isolation levels", my: "Isolation level" },
      short: { en: "Levels", my: "Level" },
      metrics: tiles(14, 0, 0),
      sceneState: { visible: [...two], mode: "lostupdate" },
      panel: {
        title: { en: "WHAT EACH LEVEL STOPS", my: "LEVEL တစ်ခုချင်း ဘာကို တားလဲ" },
        lines: [
          {
            en: "read committed   dirty reads",
            my: "read committed   dirty read",
          },
          {
            en: "repeatable read  + changing rows",
            my: "repeatable read  + ပြောင်းနေတဲ့ row",
          },
          {
            en: "snapshot         + most lost updates",
            my: "snapshot         + lost update အများစု",
          },
          {
            en: "serializable     everything",
            my: "serializable     အကုန်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Perfect isolation would make concurrent transactions behave as if they ran **one after another**. That's called **serializable**, and it costs throughput, so databases offer weaker **isolation levels** and default to one of them.",
          "Postgres and many others default to **read committed**: you never see uncommitted data, but two transactions can still read the same row and overwrite each other, exactly what happened here. Know your database's default.",
        ],
        my: [
          "ပြီးပြည့်စုံတဲ့ isolation ဆိုရင် တစ်ပြိုင်နက် run တဲ့ transaction တွေက **တစ်ခုပြီးမှ တစ်ခု** run သလို ပြုမူမယ်။ ဒါကို **serializable** လို့ ခေါ်တယ်၊ throughput ကုန်တယ်၊ ဒါကြောင့် database တွေက ပိုပျော့တဲ့ **isolation level** တွေ ပေးပြီး တစ်ခုခုကို default ထားတယ်။",
          "Postgres နဲ့ တခြား အများအပြားက **read committed** ကို default ထားတယ် — commit မလုပ်ရသေးတဲ့ data ကို ဘယ်တော့မှ မမြင်ရဘူး၊ ဒါပေမဲ့ transaction နှစ်ခုက row တူကို ဖတ်ပြီး တစ်ခုကို တစ်ခု ထပ်ရေးနိုင်သေးတယ် — ဒီမှာ ဖြစ်ခဲ့တာ အတိအကျပဲ။ ကိုယ့် database ရဲ့ default ကို သိထားပါ။",
        ],
      },
      callout: {
        kind: "key",
        en: 'Each weaker level allows a specific anomaly. The question isn\'t "which level is right", but "which anomalies can my code tolerate".',
        my: 'ပိုပျော့တဲ့ level တစ်ခုချင်းက anomaly တစ်မျိုးကို ခွင့်ပြုတယ်။ မေးခွန်းက "ဘယ် level မှန်လဲ" မဟုတ်ဘဲ "ငါ့ code က ဘယ် anomaly တွေကို ခံနိုင်လဲ" ပဲ။',
      },
    },
    {
      kind: "technique",
      title: { en: "Lock the row", my: "Row ကို lock လုပ်" },
      short: { en: "Locks", my: "Lock" },
      metrics: tiles(0, 40, 0),
      sceneState: { visible: [...two], mode: "rowlock" },
      tags: [
        {
          anchor: "app2",
          tone: "note",
          en: "waits for request 1",
          my: "Request 1 ကို စောင့်",
        },
      ],
      panel: {
        title: { en: "PESSIMISTIC", my: "PESSIMISTIC" },
        lines: [
          { en: "SELECT stock FROM seats" },
          { en: "WHERE id = 'A12'" },
          { en: "FOR UPDATE;", highlight: true },
        ],
      },
      body: {
        en: [
          "Tell the database you're about to change the row: **SELECT … FOR UPDATE** locks it. Request 2's read now **waits** until request 1 commits, then sees stock = 0 and tells the buyer the seat is gone. No overselling.",
          "Locks are simple and safe, but other buyers queue behind them. Lock as few rows as you can, for as short as you can, and always in the **same order**, or two transactions can each wait for the other forever (a **deadlock**, which the database breaks by aborting one).",
        ],
        my: [
          "Row ကို ပြင်တော့မယ်လို့ database ကို ပြောလိုက် — **SELECT … FOR UPDATE** က lock လုပ်တယ်။ Request 2 ရဲ့ read က request 1 commit လုပ်တဲ့အထိ **စောင့်** ရပြီ၊ ပြီးရင် stock = 0 ကို မြင်ပြီး ဝယ်သူကို ထိုင်ခုံ ကုန်ပြီလို့ ပြောတယ်။ ပိုမရောင်းမိတော့ဘူး။",
          "Lock တွေက ရိုးရှင်းပြီး လုံခြုံတယ်၊ ဒါပေမဲ့ တခြားဝယ်သူတွေ နောက်မှာ တန်းစီရတယ်။ Row အနည်းဆုံး၊ အချိန်အတိုဆုံး lock လုပ်ပါ၊ **အစီအစဉ်တူတူ** နဲ့ အမြဲ lock လုပ်ပါ၊ မဟုတ်ရင် transaction နှစ်ခုက တစ်ခုကို တစ်ခု အမြဲ စောင့်နေနိုင်တယ် (**deadlock**၊ database က တစ်ခုကို abort လုပ်ပြီး ဖြေတယ်)။",
        ],
      },
      callout: {
        kind: "good",
        en: "Often you don't need a read at all: UPDATE seats SET stock = stock - 1 WHERE id = 'A12' AND stock > 0 is atomic. Check that one row changed.",
        my: "Read လုံးဝ မလိုတာ များတယ် — UPDATE seats SET stock = stock - 1 WHERE id = 'A12' AND stock > 0 က atomic ပဲ။ Row တစ်ခု ပြောင်းသွားလား စစ်ရုံပဲ။",
      },
      changes: [
        {
          sign: "+",
          en: "SELECT … FOR UPDATE",
          my: "SELECT … FOR UPDATE",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Optimistic: check a version",
        my: "Optimistic — version စစ်",
      },
      short: { en: "Optimistic", my: "Optimistic" },
      metrics: tiles(0, 0, 3),
      sceneState: { visible: [...two], mode: "serialabort" },
      panel: {
        title: { en: "OPTIMISTIC", my: "OPTIMISTIC" },
        lines: [
          { en: "read: stock = 1, version = 7" },
          { en: "UPDATE … SET stock = 0, version = 8" },
          { en: "WHERE id = 'A12' AND version = 7", highlight: true },
          {
            en: "0 rows changed → reload and retry",
            my: "row 0 ပြောင်း → ပြန်ဖတ်ပြီး retry",
          },
        ],
      },
      body: {
        en: [
          "When conflicts are rare, don't lock. Give each row a **version** number. Read it, and when you write, only update if the version is **unchanged**. If someone got there first, zero rows match: reload and try again, or tell the user.",
          "No one waits, and the common case costs nothing extra. Under heavy contention, like a hot ticket drop, retries pile up, and locks or queues become the better choice.",
        ],
        my: [
          "Conflict ရှားရင် lock မလုပ်နဲ့။ Row တစ်ခုချင်းကို **version** နံပါတ် ပေးထား။ ဖတ်၊ ပြီးရင် ရေးတဲ့အခါ version **မပြောင်းသေးမှ** update လုပ်။ တစ်ယောက်ယောက် အရင်ရောက်သွားရင် row သုည ကိုက်မယ် — ပြန်ဖတ်ပြီး ထပ်ကြိုးစား၊ ဒါမှမဟုတ် user ကို ပြော။",
          "ဘယ်သူမှ မစောင့်ရဘူး၊ ပုံမှန်ကိစ္စမှာ ဘာမှ အပို မကုန်ဘူး။ Ticket ရောင်းချိန်ကြမ်းလို ပြိုင်ဆိုင်မှု များရင်တော့ retry တွေ စုလာပြီး lock ဒါမှမဟုတ် queue က ပိုကောင်းတဲ့ ရွေးချယ်မှု ဖြစ်လာတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Pessimistic locking assumes conflicts and waits; optimistic concurrency assumes none and retries. Choose by how often two writers really collide.",
        my: "Pessimistic locking က conflict ရှိမယ်လို့ ယူဆပြီး စောင့်တယ်၊ optimistic concurrency က မရှိဘူးလို့ ယူဆပြီး retry လုပ်တယ်။ Writer နှစ်ယောက် တကယ် ဘယ်လောက်ကြိမ် တိုက်လဲ အလိုက် ရွေးပါ။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Snapshots, and write skew",
        my: "Snapshot နဲ့ write skew",
      },
      short: { en: "Snapshots", my: "Snapshot" },
      metrics: tiles(0, 0, 0),
      sceneState: { visible: [...two], mode: "snapshot" },
      tags: [
        {
          anchor: "app2",
          tone: "good",
          en: "reads its snapshot, no waiting",
          my: "ကိုယ့် snapshot ကို ဖတ်၊ မစောင့်",
        },
      ],
      body: {
        en: [
          "Most databases keep several versions of each row (**MVCC**). Under **snapshot isolation**, each transaction reads the database as it was when it began. Readers never block writers, and writers never block readers. A long report runs alongside checkouts.",
          "It still allows one anomaly, **write skew**. Rule: at least one doctor must be on call. Two doctors, each seeing the other on call in their snapshot, both go off call. Each wrote a different row, so nothing conflicted, yet the rule is broken.",
        ],
        my: [
          "Database အများစုက row တစ်ခုချင်းရဲ့ version အများကြီး ထားတယ် (**MVCC**)။ **Snapshot isolation** အောက်မှာ transaction တစ်ခုချင်းက ကိုယ်စတုန်းက database ပုံစံကို ဖတ်တယ်။ Reader တွေက writer တွေကို ဘယ်တော့မှ မပိတ်ဘူး၊ writer တွေကလည်း reader တွေကို မပိတ်ဘူး။ ကြာတဲ့ report တစ်ခုက checkout တွေနဲ့ ဘေးချင်းယှဉ် run နိုင်တယ်။",
          "Anomaly တစ်ခုတော့ ခွင့်ပြုသေးတယ် — **write skew**။ Rule — ဆရာဝန် အနည်းဆုံး တစ်ယောက် on call ရှိရမယ်။ ဆရာဝန် နှစ်ယောက်က ကိုယ့် snapshot ထဲမှာ တစ်ယောက်က on call ရှိနေတာ မြင်ပြီး နှစ်ယောက်လုံး off call သွားကြတယ်။ တစ်ယောက်စီ မတူတဲ့ row ကို ရေးတော့ ဘာမှ conflict မဖြစ်ဘူး၊ ဒါပေမဲ့ rule ပျက်သွားပြီ။",
        ],
      },
      callout: {
        kind: "watch",
        en: 'Write skew hides where a decision depends on rows you read but don\'t write: "is anyone else on call?", "is this username taken?".',
        my: 'Write skew က ဖတ်ပေမဲ့ မရေးတဲ့ row တွေပေါ် ဆုံးဖြတ်ချက် မူတည်နေတဲ့နေရာမှာ ပုန်းနေတယ် — "တခြားသူ on call ရှိလား?"၊ "ဒီ username ယူပြီးပြီလား?"။',
      },
    },
    {
      kind: "solution",
      title: { en: "Serializable, with retries", my: "Serializable နဲ့ retry" },
      short: { en: "Serializable", my: "Serializable" },
      metrics: tiles(0, 0, 2),
      sceneState: { visible: [...two], mode: "serialabort" },
      tags: [
        {
          anchor: "app2",
          tone: "note",
          en: "aborted → retried → OK",
          my: "abort → retry → OK",
        },
      ],
      body: {
        en: [
          "**Serializable** isolation closes every gap. Modern databases do it without locking everything: they run transactions on snapshots, track what each one read and wrote, and if two could not have run one after the other, **abort one** at commit.",
          "Your code must expect that abort and **retry** the whole transaction. In return you can write each transaction as if it ran alone. Around 1 to 3% retries under normal load is typical.",
        ],
        my: [
          "**Serializable** isolation က ကွက်လပ်အားလုံးကို ပိတ်တယ်။ ခေတ်သစ် database တွေက အကုန် lock မလုပ်ဘဲ လုပ်တယ် — transaction တွေကို snapshot ပေါ်မှာ run၊ တစ်ခုချင်း ဘာဖတ်ပြီး ဘာရေးလဲ မှတ်၊ နှစ်ခုက တစ်ခုပြီးမှ တစ်ခု run ခဲ့သလို မဖြစ်နိုင်ရင် commit မှာ **တစ်ခုကို abort** လုပ်တယ်။",
          "ကိုယ့် code က အဲ့ abort ကို မျှော်လင့်ထားပြီး transaction တစ်ခုလုံးကို **retry** လုပ်ရမယ်။ အစားမှာ transaction တစ်ခုချင်းကို တစ်ခုတည်း run သလို ရေးလို့ရတယ်။ ပုံမှန် load မှာ retry 1 ကနေ 3% လောက်က ပုံမှန်ပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Put the retry loop in one helper that wraps every transaction, and keep side effects like emails outside it, so a retry doesn't send twice.",
        my: "Retry loop ကို transaction တိုင်းကို အုပ်တဲ့ helper တစ်ခုထဲ ထည့်ပါ၊ email လို side effect တွေကို အပြင်မှာ ထားပါ၊ ဒါမှ retry လုပ်တိုင်း နှစ်ခါ မပို့မိမယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Isolation → serializable, with retries",
          my: "Isolation → serializable၊ retry နဲ့",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Across two databases",
        my: "Database နှစ်ခု ကျော်",
      },
      short: { en: "2PC", my: "2PC" },
      metrics: tiles(0, 180, 0),
      sceneState: {
        visible: ["app", "shard", "shard2"],
        mode: "twophase",
      },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "coordinator: prepare, then commit",
          my: "coordinator: prepare ပြီးမှ commit",
        },
      ],
      body: {
        en: [
          "Now orders and payments live in **different databases**. One transaction can't span them. **Two-phase commit** (2PC) coordinates: first ask both to **prepare** (do the work, hold the locks, promise to commit). If both say yes, tell both to **commit**.",
          "It works, but it's slow, since locks are held across network round trips. And if the coordinator dies after the prepares, both databases sit **holding locks**, unable to decide, until it comes back.",
        ],
        my: [
          "အခု order နဲ့ payment တွေ **database မတူ** မှာ ရှိနေတယ်။ Transaction တစ်ခုက နှစ်ခုကို မကျော်နိုင်ဘူး။ **Two-phase commit** (2PC) က ညှိပေးတယ် — ပထမ နှစ်ခုလုံးကို **prepare** လုပ်ခိုင်း (အလုပ်လုပ်၊ lock ကိုင်၊ commit လုပ်မယ်လို့ ကတိပေး)။ နှစ်ခုလုံး yes ဆိုရင် နှစ်ခုလုံးကို **commit** လုပ်ခိုင်း။",
          "အလုပ်တော့ ဖြစ်တယ်၊ ဒါပေမဲ့ network round trip တွေကြား lock ကိုင်ထားရတော့ နှေးတယ်။ Prepare ပြီးမှ coordinator သေသွားရင် database နှစ်ခုလုံး ဆုံးဖြတ်လို့ မရဘဲ **lock ကိုင်ပြီး** ထိုင်နေရမယ်၊ သူပြန်လာတဲ့အထိ။",
        ],
      },
      callout: {
        kind: "next",
        en: "Most systems avoid 2PC across services and use a saga: a series of local transactions with compensating steps. That's the Sagas lesson.",
        my: "System အများစုက service ကျော် 2PC ကို ရှောင်ပြီး saga ကို သုံးတယ် — compensating အဆင့်တွေပါတဲ့ local transaction အစဉ်လိုက်။ Sagas lesson ပဲ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Transactions & isolation", my: "Transaction နှင့် isolation" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(0, 0, 2),
      sceneState: { visible: [...two], mode: "serialabort" },
      body: {
        en: [
          "All or nothing, and safe side by side:",
          {
            list: [
              "A **transaction** makes several writes atomic and durable: BEGIN … COMMIT, or rollback.",
              "**Isolation levels** trade safety for speed; the common default, read committed, still allows **lost updates**.",
              "Prevent them with **row locks** (FOR UPDATE), **atomic updates** (stock = stock - 1), or **optimistic** version checks.",
              "**Snapshot isolation** lets readers and writers run freely but allows **write skew**; **serializable** closes the gap if you retry aborts.",
              "Across databases, **two-phase commit** works but blocks; prefer sagas between services.",
            ],
          },
        ],
        my: [
          "အကုန် ဒါမှမဟုတ် ဘာမှ၊ ဘေးချင်း run လည်း လုံခြုံ —",
          {
            list: [
              "**Transaction** က write အများကို atomic နဲ့ durable ဖြစ်စေတယ် — BEGIN … COMMIT၊ ဒါမှမဟုတ် rollback။",
              "**Isolation level** တွေက လုံခြုံမှုနဲ့ အမြန်နှုန်းကို ချိန်တယ်၊ အသုံးများတဲ့ default ဖြစ်တဲ့ read committed က **lost update** ကို ခွင့်ပြုသေးတယ်။",
              "**Row lock** (FOR UPDATE)၊ **atomic update** (stock = stock - 1)၊ ဒါမှမဟုတ် **optimistic** version စစ်တာနဲ့ ကာကွယ်။",
              "**Snapshot isolation** က reader နဲ့ writer တွေကို လွတ်လွတ်လပ်လပ် run ခွင့်ပေးပေမဲ့ **write skew** ကို ခွင့်ပြုတယ်၊ abort ကို retry လုပ်ရင် **serializable** က ကွက်လပ်ကို ပိတ်တယ်။",
              "Database ကျော်ရင် **two-phase commit** အလုပ်ဖြစ်ပေမဲ့ ပိတ်ဆို့တတ်တယ်၊ service တွေကြားမှာ saga ကို ပိုသုံးပါ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Files & Media. Photos and videos don't belong in these tables. Where they go, and how they get there.",
        my: "နောက်တစ်ခု — Files & Media။ ဓာတ်ပုံ၊ video တွေက ဒီ table တွေထဲ မထည့်သင့်ဘူး။ ဘယ်ကို သွားမလဲ၊ ဘယ်လို ရောက်မလဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Two requests read stock = 1, both subtract one and both save 0. Two items were sold. What is this?",
        my: "Request နှစ်ခုက stock = 1 ကို ဖတ်၊ နှစ်ခုလုံး တစ်နုတ်ပြီး 0 သိမ်းတယ်။ ပစ္စည်း နှစ်ခု ရောင်းမိပြီ။ ဒါ ဘာလဲ?",
      },
      choices: [
        { en: "A dirty read", my: "Dirty read" },
        { en: "A deadlock", my: "Deadlock" },
        { en: "A lost update", my: "Lost update" },
        { en: "Replication lag", my: "Replication lag" },
      ],
      answer: 2,
      why: {
        en: "Read committed allows it. Fix with SELECT … FOR UPDATE, an atomic UPDATE stock = stock − 1, or a version check.",
        my: "Read committed က ခွင့်ပြုတယ်။ SELECT … FOR UPDATE၊ atomic UPDATE stock = stock − 1 ဒါမှမဟုတ် version check နဲ့ ပြင်ပါ။",
      },
    },
    {
      prompt: {
        en: "When does optimistic concurrency (a version column) work best?",
        my: "Optimistic concurrency (version column) က ဘယ်အချိန် အကောင်းဆုံး အလုပ်လုပ်လဲ?",
      },
      choices: [
        { en: "Only without transactions", my: "Transaction မပါမှ" },
        {
          en: "When everyone updates the same row constantly",
          my: "လူတိုင်း row တူတူကို အမြဲ update လုပ်တဲ့အခါ",
        },
        { en: "Never", my: "ဘယ်တော့မှ" },
        { en: "When conflicts are rare", my: "Conflict ရှားတဲ့အခါ" },
      ],
      answer: 3,
      why: {
        en: "No locks are held; a conflicting write fails its version check and retries. With frequent conflicts, retries pile up.",
        my: "Lock မကိုင်ဘူး၊ ဆန့်ကျင်တဲ့ write က version check fail ပြီး retry လုပ်တယ်။ Conflict ခဏခဏ ဖြစ်ရင် retry တွေ စုပုံတယ်။",
      },
    },
    {
      prompt: {
        en: "Why prefer sagas over two-phase commit between services?",
        my: "Service တွေကြားမှာ two-phase commit ထက် saga ကို ဘာလို့ ပိုကြိုက်လဲ?",
      },
      choices: [
        { en: "2PC loses data", my: "2PC က data ပျောက်စေလို့" },
        {
          en: "2PC blocks everyone if the coordinator fails mid-way",
          my: "Coordinator က လမ်းခုလတ်မှာ fail ရင် 2PC က လူတိုင်းကို ပိတ်ထားလို့",
        },
        { en: "Sagas are always faster", my: "Saga က အမြဲ ပိုမြန်လို့" },
        {
          en: "Services can't use transactions",
          my: "Service တွေ transaction မသုံးနိုင်လို့",
        },
      ],
      answer: 1,
      why: {
        en: "Prepared participants hold locks until they hear the outcome. Sagas use local transactions plus compensations instead.",
        my: "Prepare လုပ်ပြီးသား participant တွေက ရလဒ် မကြားမချင်း lock ကိုင်ထားတယ်။ Saga က local transaction နဲ့ compensation ကို သုံးတယ်။",
      },
    },
  ],
} satisfies LessonInput;
