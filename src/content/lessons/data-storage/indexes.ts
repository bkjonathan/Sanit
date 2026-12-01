import type { LessonInput } from "@/lib/content/schema";

/**
 * Indexes: finding one customer's orders among 50 million rows. A full scan,
 * how a B-tree index works, composite and covering indexes, the write cost,
 * when the planner ignores an index, and EXPLAIN.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(
  p95: number,
  rows: number,
  cpu: number,
  indexes?: number,
): Metrics {
  return [
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 100 ? "ok" : p95 < 400 ? "warn" : "bad",
    },
    {
      id: "rowsRead",
      value: rows,
      health: rows < 1000 ? "ok" : rows < 100000 ? "warn" : "bad",
    },
    {
      id: "dbCpu",
      value: cpu,
      unit: "%",
      health: cpu < 40 ? "ok" : cpu < 75 ? "warn" : "bad",
    },
    ...(indexes === undefined
      ? []
      : [
          {
            id: "indexes" as const,
            value: indexes,
            health: indexes <= 4 ? ("ok" as const) : ("warn" as const),
          },
        ]),
  ];
}

const visible = ["users", "app", "db"] as const;
const crowd = { users: 30000 };

export default {
  slug: "indexes",
  section: "data-storage",
  order: 2,
  minutes: 11,
  level: "beginner",
  title: { en: "Indexes", my: "Index များ" },
  summary: {
    en: "Find one row among millions without reading them all. How an index works, how to design one, what it costs, and how to check it's used.",
    my: "Row သန်းချီထဲက တစ်ခုကို အကုန်မဖတ်ဘဲ ရှာမယ်။ Index ဘယ်လို အလုပ်လုပ်လဲ၊ ဘယ်လို design လုပ်မလဲ၊ ဘာကုန်ကျလဲ၊ တကယ်သုံးနေလား ဘယ်လို စစ်မလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "How a B-tree index finds a row",
      my: "B-tree index က row ကို ဘယ်လို ရှာလဲ",
    },
    {
      unlockAtStep: 4,
      en: "Composite indexes and column order",
      my: "Composite index နဲ့ column အစီအစဉ်",
    },
    {
      unlockAtStep: 5,
      en: "Covering indexes",
      my: "Covering index",
    },
    {
      unlockAtStep: 6,
      en: "Why every index slows writes",
      my: "Index တိုင်းက write ကို ဘာလို့ နှေးစေလဲ",
    },
    {
      unlockAtStep: 8,
      en: "Reading a query plan with EXPLAIN",
      my: "EXPLAIN နဲ့ query plan ဖတ်နည်း",
    },
  ],
  scene: {
    nodes: ["users", "app", "db"],
    legend: {
      miss: { en: "scanning rows", my: "row တွေ scan" },
      fill: { en: "write / index update", my: "write / index update" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "One customer among 50 million rows",
        my: "Row သန်း ၅၀ ထဲက customer တစ်ယောက်",
      },
      short: { en: "Full scan", my: "Full scan" },
      metrics: tiles(2300, 50000000, 95),
      sceneState: { visible: [...visible], mode: "fullscan", extras: crowd },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "reading every row…",
          my: "row တိုင်းကို ဖတ်နေ…",
        },
      ],
      panel: {
        title: { en: "MY ORDERS PAGE", my: "MY ORDERS PAGE" },
        lines: [
          { en: "SELECT * FROM orders" },
          { en: "WHERE customer_id = 4821", highlight: true },
          { en: "ORDER BY created_at DESC" },
          { en: "LIMIT 20" },
        ],
      },
      body: {
        en: [
          "The orders table has grown to **50 million rows**. The \"My orders\" page asks for one customer's latest 20. The database has no shortcut to that customer's rows, so it **reads every row** in the table and keeps the ones that match.",
          "Each page view takes 2.3 seconds and burns CPU. With a few dozen customers checking orders at once, the database sits at 95% and everything else slows down too.",
        ],
        my: [
          'Orders table က **row သန်း ၅၀** ထိ ကြီးလာပြီ။ "My orders" page က customer တစ်ယောက်ရဲ့ နောက်ဆုံး order ၂၀ ကို တောင်းတယ်။ Database မှာ အဲ့ customer ရဲ့ row တွေဆီ ဖြတ်လမ်း မရှိတော့ table ထဲက **row တိုင်းကို ဖတ်ပြီး** ကိုက်တာတွေကို ချန်ထားတယ်။',
          "Page view တစ်ခုကို ၂.၃ စက္ကန့် ကြာပြီး CPU ကုန်တယ်။ Customer ဒါဇင်အနည်းငယ် တစ်ပြိုင်နက် order စစ်ရင် database က 95% မှာ ရှိနေပြီး တခြားအရာ အားလုံးလည်း နှေးကုန်တယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Full scans hide on small tables. At 10,000 rows this query is instant; at 50 million it's an outage. Test with production-sized data.",
        my: "Full scan တွေက table သေးသေးမှာ ပုန်းနေတတ်တယ်။ Row ၁၀,၀၀၀ မှာ ဒီ query က ချက်ချင်းပဲ၊ သန်း ၅၀ မှာတော့ outage ပဲ။ Production size data နဲ့ test လုပ်ပါ။",
      },
    },
    {
      kind: "insight",
      title: { en: "How an index works", my: "Index ဘယ်လို အလုပ်လုပ်လဲ" },
      short: { en: "B-tree", my: "B-tree" },
      metrics: tiles(2300, 50000000, 95),
      sceneState: { visible: [...visible], mode: "fullscan", extras: crowd },
      panel: {
        title: { en: "B-TREE ON customer_id", my: "customer_id ပေါ်က B-TREE" },
        lines: [
          { en: "root      1 … 9,000,000" },
          { en: "branch    4,000 … 5,000" },
          { en: "branch    4,800 … 4,850" },
          {
            en: "leaf      4821 → rows 77, 9001, …",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "An **index** is a separate, sorted copy of one or more columns, each entry pointing at its row, like the index at the back of a book. Most databases keep it as a **B-tree**: a shallow tree of pages, each pointing to narrower ranges below it.",
          "Because each page holds hundreds of entries, even 50 million rows need only **3 or 4 levels**. Finding customer 4821 means reading about four pages instead of the whole table.",
        ],
        my: [
          "**Index** ဆိုတာ column တစ်ခု ဒါမှမဟုတ် အများကို စီထားတဲ့ သီးသန့် copy တစ်ခုပဲ၊ entry တစ်ခုချင်းက သူ့ row ကို ညွှန်တယ် — စာအုပ်နောက်ဆုံးက index လိုပဲ။ Database အများစုက အဲ့ဒါကို **B-tree** အဖြစ် ထားတယ် — page တွေနဲ့ ဖွဲ့ထားတဲ့ မနက်တဲ့ tree တစ်ခု၊ page တစ်ခုချင်းက အောက်က range ကျဉ်းကျဉ်းတွေကို ညွှန်တယ်။",
          "Page တစ်ခုမှာ entry ရာချီ ဆံ့တော့ row သန်း ၅၀ အတွက်တောင် **အဆင့် ၃ ဆင့် ဒါမှမဟုတ် ၄ ဆင့်** ပဲ လိုတယ်။ Customer 4821 ကို ရှာတာက table တစ်ခုလုံးအစား page လေးခုလောက် ဖတ်ရုံပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: 'Sorted data turns "search everything" into "jump to the right place". A B-tree also keeps ranges in order, so it helps with BETWEEN and ORDER BY too.',
        my: 'စီထားတဲ့ data က "အကုန်ရှာ" ကို "နေရာမှန်ကို ခုန်သွား" ဖြစ်အောင် ပြောင်းပေးတယ်။ B-tree က range တွေကို အစီအစဉ်တကျ ထားတော့ BETWEEN နဲ့ ORDER BY ကိုလည်း ကူညီတယ်။',
      },
    },
    {
      kind: "solution",
      title: { en: "Add the index", my: "Index ထည့်" },
      short: { en: "Index", my: "Index" },
      metrics: tiles(3, 20, 12, 2),
      sceneState: { visible: [...visible], mode: "indexseek", extras: crowd },
      tags: [
        {
          anchor: "db",
          tone: "good",
          en: "4 pages, 20 rows",
          my: "page ၄ ခု၊ row ၂၀",
        },
      ],
      panel: {
        title: { en: "ONE LINE", my: "တစ်ကြောင်းတည်း" },
        lines: [
          { en: "CREATE INDEX orders_by_customer" },
          { en: "ON orders (customer_id);", highlight: true },
        ],
      },
      body: {
        en: [
          "One statement builds an index on customer_id. The same query now walks the tree to customer 4821 and reads just their rows. It drops from **2.3 seconds to 3 ms**, and database CPU falls from 95% to 12%.",
          "Nothing in the application changed. The database's **query planner** sees the new index and chooses it on its own.",
        ],
        my: [
          "Statement တစ်ခုနဲ့ customer_id ပေါ်မှာ index ဆောက်လိုက်တယ်။ Query တူတူက အခု tree ကို လျှောက်ပြီး customer 4821 ဆီ ရောက်တယ်၊ သူ့ row တွေကိုပဲ ဖတ်တယ်။ **၂.၃ စက္ကန့်ကနေ 3 ms** ကို ကျသွားပြီး database CPU က 95% ကနေ 12% ကို ကျသွားတယ်။",
          "Application မှာ ဘာမှ မပြောင်းရဘူး။ Database ရဲ့ **query planner** က index အသစ်ကို မြင်ပြီး ကိုယ်တိုင် ရွေးသုံးတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "On a busy production table, build indexes without locking writes (CREATE INDEX CONCURRENTLY in Postgres, ONLINE in others).",
        my: "Production မှာ လူများတဲ့ table ပေါ်မှာ write ကို မ lock ဘဲ index ဆောက်ပါ (Postgres မှာ CREATE INDEX CONCURRENTLY၊ တခြားဟာတွေမှာ ONLINE)။",
      },
      changes: [
        {
          sign: "+",
          en: "Index on orders.customer_id",
          my: "orders.customer_id ပေါ်မှာ index",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Composite indexes: order matters",
        my: "Composite index — အစီအစဉ် အရေးကြီး",
      },
      short: { en: "Composite", my: "Composite" },
      metrics: tiles(2, 20, 10, 2),
      sceneState: { visible: [...visible], mode: "indexseek", extras: crowd },
      panel: {
        title: {
          en: "INDEX (customer_id, status, created_at)",
          my: "INDEX (customer_id, status, created_at)",
        },
        lines: [
          { en: "WHERE customer_id = ?            ✓" },
          { en: "WHERE customer_id = ? AND status = ?  ✓" },
          { en: "  … ORDER BY created_at          ✓" },
          {
            en: "WHERE status = ?                 ✗",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The page actually filters by customer **and** status, newest first. One **composite index** on (customer_id, status, created_at) serves the filter and the sort: entries are sorted by customer, then status within a customer, then date.",
          'Like a phone book sorted by surname then first name, it helps only from the **left**. It answers "customer 4821" and "customer 4821, open", but not "all open orders", because those are scattered across every customer.',
        ],
        my: [
          "Page က တကယ်တော့ customer **နဲ့** status နှစ်ခုလုံးနဲ့ filter လုပ်ပြီး အသစ်ဆုံးကို အရင်ပြတယ်။ (customer_id, status, created_at) ပေါ်က **composite index** တစ်ခုက filter ရော sort ရော ဖြေရှင်းပေးတယ် — entry တွေကို customer နဲ့ စီ၊ customer တစ်ယောက်အတွင်း status နဲ့ စီ၊ ပြီးရင် ရက်စွဲနဲ့ စီထားတယ်။",
          'မျိုးရိုးနာမည်နဲ့ စီပြီး ပြီးမှ ပထမနာမည်နဲ့ စီထားတဲ့ ဖုန်းစာအုပ်လိုပဲ — **ဘယ်ဘက်** ကနေ စမှ အကူအညီ ရတယ်။ "customer 4821" နဲ့ "customer 4821၊ open" ကို ဖြေနိုင်တယ်၊ "open order အားလုံး" ကိုတော့ မဖြေနိုင်ဘူး၊ customer တိုင်းမှာ ပြန့်ကျဲနေလို့ပဲ။',
        ],
      },
      callout: {
        kind: "key",
        en: "Put columns compared with = first, then the one you range over or sort by. An index on (a, b) also covers queries on a alone.",
        my: "= နဲ့ နှိုင်းယှဉ်တဲ့ column တွေကို အရင်ထား၊ ပြီးမှ range ယူတဲ့ ဒါမှမဟုတ် sort လုပ်တဲ့ column ကို ထား။ (a, b) ပေါ်က index က a တစ်ခုတည်းနဲ့ query တွေကိုလည်း ဖြေနိုင်တယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Index → (customer_id, status, created_at)",
          my: "Index → (customer_id, status, created_at)",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Covering indexes", my: "Covering index" },
      short: { en: "Covering", my: "Covering" },
      metrics: tiles(1, 20, 8, 2),
      sceneState: { visible: [...visible], mode: "indexseek", extras: crowd },
      tags: [
        {
          anchor: "db",
          tone: "good",
          en: "answered from the index alone",
          my: "index တစ်ခုတည်းကနေ ဖြေ",
        },
      ],
      body: {
        en: [
          "After finding entries in the index, the database still visits the table to fetch each row's other columns, which is one more random read per row. If the index **also stores** the columns the query returns, like total and item count, it can answer from the index alone.",
          "That's a **covering index**. For hot, narrow queries like a list page, it can halve latency again. Don't add every column, though: a fat index is just a second copy of the table.",
        ],
        my: [
          "Index ထဲမှာ entry တွေ တွေ့ပြီးတာတောင် database က row တစ်ခုချင်းရဲ့ တခြား column တွေ ယူဖို့ table ကို သွားရသေးတယ် — row တစ်ခုကို random read တစ်ခု ထပ်တိုးတယ်။ Query ပြန်ပေးတဲ့ column တွေ (total၊ item အရေအတွက် လို) ကို index ထဲမှာ **ပါ သိမ်းထား** ရင် index တစ်ခုတည်းကနေ ဖြေနိုင်တယ်။",
          "ဒါကို **covering index** လို့ ခေါ်တယ်။ List page လို ခဏခဏ ခေါ်ပြီး column နည်းတဲ့ query တွေအတွက် latency ကို ထပ်ပြီး တစ်ဝက် လျှော့နိုင်တယ်။ ဒါပေမဲ့ column တိုင်း မထည့်နဲ့ — ဝတဲ့ index က table ရဲ့ ဒုတိယ copy တစ်ခုပဲ ဖြစ်သွားမယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Postgres and SQL Server let you add non-key columns to an index with INCLUDE (…), so they're stored but not sorted on.",
        my: "Postgres နဲ့ SQL Server မှာ INCLUDE (…) နဲ့ key မဟုတ်တဲ့ column တွေကို index ထဲ ထည့်လို့ရတယ် — သိမ်းထားပေမဲ့ အဲ့ဒါတွေနဲ့ မစီဘူး။",
      },
    },
    {
      kind: "tradeoff",
      title: {
        en: "Every index slows writes",
        my: "Index တိုင်း write ကို နှေးစေ",
      },
      short: { en: "Write cost", my: "Write ကုန်ကျ" },
      metrics: tiles(40, 20, 58, 8),
      sceneState: { visible: [...visible], mode: "writeamp", extras: crowd },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "1 insert = table + 8 indexes",
          my: "insert ၁ ခု = table + index ၈ ခု",
        },
      ],
      body: {
        en: [
          "Indexes aren't free. Every insert, update or delete must also change **every index** on the table. Over time the orders table collected eight indexes, one for each report someone once needed. Checkout writes are now five times slower than they were.",
          "Indexes also take disk and memory, and the database works best when its hot indexes fit in RAM. Unused indexes cost all of that and give nothing back.",
        ],
        my: [
          "Index တွေက အလကား မဟုတ်ဘူး။ Insert၊ update ဒါမှမဟုတ် delete တိုင်းက table ပေါ်က **index တိုင်းကို** ပါ ပြင်ရတယ်။ အချိန်ကြာလာတော့ orders table မှာ index ရှစ်ခု စုလာတယ် — တစ်ယောက်ယောက် တစ်ချိန်က လိုခဲ့တဲ့ report တစ်ခုစီအတွက် တစ်ခု။ Checkout write တွေ အရင်ထက် ငါးဆ နှေးသွားပြီ။",
          "Index တွေက disk နဲ့ memory လည်း ယူတယ်၊ database က ခဏခဏ သုံးတဲ့ index တွေ RAM ထဲ ဆံ့မှ အကောင်းဆုံး အလုပ်လုပ်တယ်။ မသုံးတဲ့ index တွေက အဲ့ဒါတွေ အားလုံး ကုန်စေပြီး ဘာမှ ပြန်မပေးဘူး။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Most databases track how often each index is used. Check it, and drop indexes that haven't been read in months.",
        my: "Database အများစုက index တစ်ခုချင်း ဘယ်နှခါ သုံးလဲ မှတ်ထားတယ်။ စစ်ကြည့်ပြီး လပေါင်းများစွာ မဖတ်တဲ့ index တွေကို ဖျက်ပါ။",
      },
    },
    {
      kind: "problem",
      title: {
        en: "When the index is ignored",
        my: "Index ကို လျစ်လျူရှုတဲ့အခါ",
      },
      short: { en: "Not used", my: "မသုံး" },
      metrics: tiles(1900, 50000000, 90, 3),
      sceneState: { visible: [...visible], mode: "fullscan", extras: crowd },
      panel: {
        title: {
          en: "INDEX ON email, BUT…",
          my: "email ပေါ်မှာ INDEX ရှိ၊ ဒါပေမဲ့…",
        },
        lines: [
          { en: "WHERE lower(email) = ?      ✗ function" },
          { en: "WHERE email LIKE '%@gmail'  ✗ leading %" },
          { en: "WHERE phone = 959123        ✗ type cast" },
          {
            en: "WHERE email = ?             ✓",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "An index only helps if the query can **use the sorted order**. Wrap the column in a function (lower(email)) and the sorted values no longer match what you're asking for. A pattern starting with % could be anywhere in the order, and comparing a text column to a number forces a conversion on every row.",
          "The planner also skips an index when it wouldn't help much. If half the rows have status = 'delivered', reading the table straight through is cheaper than half a million index jumps.",
        ],
        my: [
          "Query က **စီထားတဲ့ အစီအစဉ်ကို သုံးနိုင်မှ** index က အကူအညီ ပေးတယ်။ Column ကို function နဲ့ အုပ်လိုက်ရင် (lower(email)) စီထားတဲ့ value တွေက မေးနေတာနဲ့ မကိုက်တော့ဘူး။ % နဲ့ စတဲ့ pattern က အစီအစဉ်ထဲ ဘယ်နေရာမှာမဆို ရှိနိုင်တယ်၊ text column ကို ဂဏန်းနဲ့ နှိုင်းယှဉ်ရင် row တိုင်းမှာ ပြောင်းလဲရတယ်။",
          "Planner က အကူအညီ သိပ်မရရင်လည်း index ကို ကျော်တယ်။ Row တစ်ဝက်က status = 'delivered' ဆိုရင် index jump သိန်းချီလုပ်တာထက် table ကို တစ်ဆက်တည်း ဖတ်တာ ပိုသက်သာတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Fix the query, not just the index: compare the raw column, or build an index on the expression itself, such as lower(email).",
        my: "Index ကိုပဲ မပြင်ဘဲ query ကို ပြင်ပါ — column အစစ်နဲ့ နှိုင်းယှဉ်၊ ဒါမှမဟုတ် lower(email) လို expression ကိုယ်တိုင်ပေါ်မှာ index ဆောက်။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Ask the database: EXPLAIN",
        my: "Database ကို မေး — EXPLAIN",
      },
      short: { en: "EXPLAIN", my: "EXPLAIN" },
      metrics: tiles(3, 20, 12, 3),
      sceneState: { visible: [...visible], mode: "indexseek", extras: crowd },
      panel: {
        title: { en: "EXPLAIN ANALYZE", my: "EXPLAIN ANALYZE" },
        lines: [
          { en: "Limit (rows=20) 0.9 ms" },
          {
            en: "-> Index Scan using orders_by_customer",
            highlight: true,
          },
          { en: "   Index Cond: customer_id = 4821" },
          { en: "   rows=20  loops=1" },
        ],
      },
      body: {
        en: [
          'Don\'t guess. Put **EXPLAIN** in front of a query and the database shows its plan: which index it picked, or "Seq Scan" if it reads the whole table, and how many rows it expects. EXPLAIN ANALYZE actually runs the query and shows the real times.',
          "Pair it with the **slow query log**, which records every query over, say, 200 ms. That tells you which queries to explain first: the ones that are slow and frequent.",
        ],
        my: [
          'မှန်းမနေနဲ့။ Query ရှေ့မှာ **EXPLAIN** ထည့်လိုက်ရင် database က သူ့ plan ကို ပြတယ် — ဘယ် index ရွေးလဲ၊ table တစ်ခုလုံး ဖတ်ရင် "Seq Scan"၊ row ဘယ်နှခု မျှော်လင့်လဲ။ EXPLAIN ANALYZE က query ကို တကယ် run ပြီး တကယ့် အချိန်တွေကို ပြတယ်။',
          "**Slow query log** နဲ့ တွဲသုံးပါ — ဥပမာ 200 ms ကျော်တဲ့ query တိုင်းကို မှတ်ထားတယ်။ ဘယ် query တွေကို အရင် explain လုပ်ရမလဲ ပြောပြတယ် — နှေးပြီး ခဏခဏ run တဲ့ query တွေ။",
        ],
      },
      callout: {
        kind: "good",
        en: "A query that runs 10,000 times a minute at 50 ms costs more than one that runs hourly at 5 seconds. Sort the slow log by total time.",
        my: "တစ်မိနစ် ၁၀,၀၀၀ ခါ run ပြီး 50 ms ကြာတဲ့ query က တစ်နာရီ တစ်ခါ run ပြီး ၅ စက္ကန့် ကြာတဲ့ query ထက် ပိုကုန်တယ်။ Slow log ကို စုစုပေါင်းအချိန်နဲ့ စီပါ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Indexes", my: "Index များ" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(3, 20, 12, 3),
      sceneState: { visible: [...visible], mode: "indexseek", extras: crowd },
      body: {
        en: [
          "Read four pages, not fifty million rows:",
          {
            list: [
              "An **index** is a sorted copy of columns pointing at rows, usually a B-tree only a few levels deep.",
              "**Composite** indexes work from the left: equality columns first, then the range or sort column.",
              "A **covering** index answers from the index alone, without visiting the table.",
              "Every index **slows writes** and uses memory, so drop the ones nobody reads.",
              "Functions, leading wildcards and type casts stop an index being used. Check with **EXPLAIN** and the slow query log.",
            ],
          },
        ],
        my: [
          "Row သန်း ၅၀ မဟုတ်ဘဲ page လေးခု ဖတ် —",
          {
            list: [
              "**Index** ဆိုတာ row တွေကို ညွှန်တဲ့ column တွေရဲ့ စီထားတဲ့ copy၊ များသောအားဖြင့် အဆင့် အနည်းငယ်ပဲ ရှိတဲ့ B-tree။",
              "**Composite** index တွေက ဘယ်ဘက်ကနေ အလုပ်လုပ်တယ် — equality column တွေ အရင်၊ ပြီးမှ range ဒါမှမဟုတ် sort column။",
              "**Covering** index က table ကို မသွားဘဲ index တစ်ခုတည်းကနေ ဖြေတယ်။",
              "Index တိုင်းက **write ကို နှေးစေ** ပြီး memory ယူတယ်၊ ဘယ်သူမှ မဖတ်တဲ့ဟာတွေကို ဖျက်ပါ။",
              "Function၊ ရှေ့က wildcard နဲ့ type cast တွေက index ကို မသုံးနိုင်အောင် လုပ်တယ်။ **EXPLAIN** နဲ့ slow query log နဲ့ စစ်ပါ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Storage Engines. What actually happens on disk when you write a row, and why some databases are built for writes and others for reads.",
        my: "နောက်တစ်ခု — Storage Engines။ Row တစ်ခု ရေးလိုက်ရင် disk ပေါ်မှာ တကယ် ဘာဖြစ်လဲ၊ database တချို့က write အတွက်၊ တချို့က read အတွက် ဘာလို့ တည်ဆောက်ထားလဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "There's an index on (customer_id, created_at). Which query can use it fully?",
        my: "(customer_id, created_at) ပေါ်မှာ index ရှိတယ်။ ဘယ် query က အပြည့် သုံးနိုင်လဲ?",
      },
      choices: [
        { en: "WHERE name LIKE '%son'", my: "WHERE name LIKE '%son'" },
        {
          en: "WHERE created_at > yesterday",
          my: "WHERE created_at > yesterday",
        },
        {
          en: "WHERE lower(email) = 'a@b.c'",
          my: "WHERE lower(email) = 'a@b.c'",
        },
        {
          en: "WHERE customer_id = 7 ORDER BY created_at",
          my: "WHERE customer_id = 7 ORDER BY created_at",
        },
      ],
      answer: 3,
      why: {
        en: "Composite indexes work from the left: equality on the first column, then the range or sort on the next.",
        my: "Composite index က ဘယ်ဘက်ကနေ အလုပ်လုပ်တယ် — ပထမ column မှာ equality၊ ပြီးမှ နောက် column မှာ range ဒါမှမဟုတ် sort။",
      },
    },
    {
      prompt: {
        en: "Why not index every column just in case?",
        my: "ဖြစ်ချင်ဖြစ်မှာမို့ column တိုင်းကို ဘာလို့ index မလုပ်သင့်လဲ?",
      },
      choices: [
        { en: "Indexes can't be removed", my: "Index တွေ ဖျက်လို့ မရလို့" },
        {
          en: "Databases allow only one index",
          my: "Database တွေက index တစ်ခုပဲ ခွင့်ပြုလို့",
        },
        {
          en: "Every index slows writes and uses memory",
          my: "Index တိုင်းက write ကို နှေးစေပြီး memory သုံးလို့",
        },
        { en: "Indexes make reads slower", my: "Index တွေက read ကို နှေးစေလို့" },
      ],
      answer: 2,
      why: {
        en: "Each insert and update must change every index too. Drop the ones nobody reads.",
        my: "Insert နဲ့ update တိုင်းက index တိုင်းကိုလည်း ပြောင်းရတယ်။ ဘယ်သူမှ မဖတ်တဲ့ index တွေ ဖျက်ပါ။",
      },
    },
    {
      prompt: {
        en: "A query is slow even though the column is indexed. What's your first check?",
        my: "Column ကို index လုပ်ထားတာတောင် query နှေးနေတယ်။ ပထမဆုံး ဘာစစ်မလဲ?",
      },
      choices: [
        { en: "Restart the database", my: "Database ကို restart" },
        {
          en: "Run EXPLAIN to see whether the index is used",
          my: "Index သုံးလား မသုံးလား ကြည့်ဖို့ EXPLAIN run",
        },
        { en: "Add more RAM", my: "RAM ထပ်ထည့်" },
        { en: "Rename the table", my: "Table နာမည် ပြောင်း" },
      ],
      answer: 1,
      why: {
        en: "Functions on the column, leading wildcards or type casts often stop the index being used. EXPLAIN shows the real plan.",
        my: "Column ပေါ်က function၊ ရှေ့က wildcard ဒါမှမဟုတ် type cast တွေက index ကို မသုံးဖြစ်စေတတ်တယ်။ EXPLAIN က တကယ့် plan ကို ပြတယ်။",
      },
    },
  ],
} satisfies LessonInput;
