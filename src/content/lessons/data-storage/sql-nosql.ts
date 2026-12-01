import type { LessonInput } from "@/lib/content/schema";

/**
 * SQL vs NoSQL: a shop's data in a relational database, then a product
 * catalogue that doesn't fit its tables, a document store and a key-value
 * store beside it, what you give up without joins, and how to choose.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(p95: number, queries: number, migration?: number): Metrics {
  return [
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 100 ? "ok" : p95 < 400 ? "warn" : "bad",
    },
    { id: "queries", value: queries, health: queries <= 2 ? "ok" : "warn" },
    ...(migration === undefined
      ? []
      : [
          {
            id: "migration" as const,
            value: migration,
            unit: "h",
            health: migration <= 0.1 ? ("ok" as const) : ("bad" as const),
          },
        ]),
  ];
}

const sql = ["users", "app", "db"] as const;
const withDocs = ["users", "app", "db", "store"] as const;
const all = ["users", "app", "db", "store", "cache"] as const;

export default {
  slug: "sql-nosql",
  section: "data-storage",
  order: 1,
  minutes: 12,
  level: "beginner",
  title: { en: "SQL vs NoSQL", my: "SQL နဲ့ NoSQL" },
  summary: {
    en: "Relational databases, documents and key-value stores: what each is good at, what each gives up, and how to choose by the way you read your data.",
    my: "Relational database၊ document နဲ့ key-value store — တစ်ခုချင်းစီ ဘာမှာ တော်လဲ၊ ဘာကို စွန့်ရလဲ၊ data ဖတ်ပုံအလိုက် ဘယ်လို ရွေးမလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What a relational database gives you",
      my: "Relational database က ဘာတွေ ပေးလဲ",
    },
    {
      unlockAtStep: 4,
      en: "When documents fit better than tables",
      my: "Table ထက် document က ပိုကိုက်တဲ့အခါ",
    },
    {
      unlockAtStep: 5,
      en: "Key-value stores",
      my: "Key-value store",
    },
    {
      unlockAtStep: 7,
      en: "What NoSQL gives up",
      my: "NoSQL က ဘာကို စွန့်လဲ",
    },
    {
      unlockAtStep: 8,
      en: "Choosing by access pattern",
      my: "Access pattern အလိုက် ရွေးနည်း",
    },
  ],
  scene: {
    nodes: ["users", "app", "db", "store", "cache"],
    layout: {
      users: { x: 115, y: 320 },
      app: { x: 290, y: 210 },
      db: { x: 500, y: 300 },
      store: { x: 500, y: 140 },
      cache: { x: 300, y: 70 },
    },
    // The document store sits top-right.
    panel: "top-left",
    names: {
      db: { en: "Relational DB", my: "Relational DB" },
      cache: { en: "Key-value", my: "Key-value" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Data that points at other data",
        my: "တခြား data ကို ညွှန်နေတဲ့ data",
      },
      short: { en: "The shop", my: "ဆိုင်" },
      metrics: tiles(40, 1),
      sceneState: { visible: [...sql], mode: "sqlquery" },
      panel: {
        title: { en: "TABLES", my: "TABLE များ" },
        lines: [
          { en: "customers (id, name, email)" },
          { en: "orders    (id, customer_id, at)" },
          { en: "items     (order_id, product_id, qty)" },
          { en: "products  (id, name, price)", highlight: true },
        ],
      },
      body: {
        en: [
          "The shop stores customers, orders and products. An order belongs to a customer and lists products. Each fact is stored **once**, in its own **table**, and rows point at each other by ID.",
          "To show an order page, one query **joins** the tables: this order, its customer's name, each product's name and price. The database does the work and returns it all in about 40 ms.",
        ],
        my: [
          "ဆိုင်က customer၊ order နဲ့ product တွေကို သိမ်းတယ်။ Order တစ်ခုက customer တစ်ယောက်နဲ့ ဆိုင်ပြီး product တွေကို စာရင်းပြတယ်။ အချက်အလက် တစ်ခုချင်းကို **တစ်ခါပဲ** သိမ်းတယ်၊ ကိုယ့် **table** ထဲမှာ၊ row တွေက ID နဲ့ တစ်ခုကို တစ်ခု ညွှန်ကြတယ်။",
          "Order page တစ်ခု ပြဖို့ query တစ်ခုက table တွေကို **join** လုပ်တယ် — ဒီ order၊ customer ရဲ့ နာမည်၊ product တစ်ခုချင်းရဲ့ နာမည်နဲ့ ဈေး။ Database က အလုပ်လုပ်ပြီး 40 ms လောက်နဲ့ အကုန် ပြန်ပေးတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Storing each fact once is called normalisation. Change a customer's email in one row and every order sees it.",
        my: "အချက်အလက် တစ်ခုကို တစ်ခါပဲ သိမ်းတာကို normalisation လို့ ခေါ်တယ်။ Customer ရဲ့ email ကို row တစ်ခုမှာ ပြင်လိုက်ရင် order တိုင်း မြင်ရတယ်။",
      },
    },
    {
      kind: "insight",
      title: { en: "What SQL gives you", my: "SQL က ဘာတွေ ပေးလဲ" },
      short: { en: "SQL", my: "SQL" },
      metrics: tiles(40, 1),
      sceneState: { visible: [...sql], mode: "sqlquery" },
      panel: {
        title: { en: "ONE QUERY", my: "QUERY တစ်ခု" },
        lines: [
          { en: "SELECT o.id, c.name, p.name, i.qty" },
          { en: "FROM orders o" },
          { en: "JOIN customers c ON …" },
          { en: "JOIN items i ON … JOIN products p ON …" },
          { en: "WHERE o.id = 9182", highlight: true },
        ],
      },
      body: {
        en: [
          "A relational database gives you a lot for free. A **schema** that rejects bad data. **Joins**, so you can ask questions you didn't plan for. **Transactions**, so taking stock and creating an order happen together or not at all.",
          "It also has decades of tooling: backups, replication, query planners and monitoring. For most applications, especially early ones, it's the right default.",
        ],
        my: [
          "Relational database က အလကားရတဲ့ အရာ အများကြီး ပေးတယ်။ Data မှားတာကို ငြင်းပယ်တဲ့ **schema**။ ကြိုမစီစဉ်ထားတဲ့ မေးခွန်းတွေ မေးလို့ရအောင် **join**။ Stock နုတ်တာနဲ့ order ဖန်တီးတာ အတူတူ ဖြစ်မယ်၊ ဒါမှမဟုတ် လုံးဝ မဖြစ်ဘူး ဆိုတဲ့ **transaction**။",
          "ဆယ်စုနှစ်ချီ tooling လည်း ရှိတယ် — backup၊ replication၊ query planner နဲ့ monitoring။ Application အများစုအတွက်၊ အထူးသဖြင့် အစောပိုင်းမှာ၊ ဒါက မှန်ကန်တဲ့ default ပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Modern relational databases also store JSON columns and full-text search. One well-run Postgres covers more needs than most people expect.",
        my: "ခေတ်သစ် relational database တွေက JSON column နဲ့ full-text search ကိုလည်း သိမ်းနိုင်တယ်။ ကောင်းကောင်း run ထားတဲ့ Postgres တစ်ခုက လူအများစု ထင်တာထက် လိုအပ်ချက် ပိုများများကို ဖြေရှင်းပေးတယ်။",
      },
    },
    {
      kind: "problem",
      title: {
        en: "A catalogue that won't fit",
        my: "မဆံ့တဲ့ catalogue",
      },
      short: { en: "Wide table", my: "ကျယ်တဲ့ table" },
      metrics: tiles(180, 1, 6),
      sceneState: { visible: [...sql], mode: "sqlquery" },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "products: 310 columns, mostly NULL",
          my: "products: column ၃၁၀၊ အများစု NULL",
        },
      ],
      body: {
        en: [
          "The shop now sells 4,000 kinds of products. Shoes have sizes, laptops have RAM, sofas have fabric. The products table has grown to **310 columns**, nearly all empty for any one row, and every new product type needs another column.",
          "Adding a column to a 200-million-row table takes about **six hours** of careful migration. The data no longer has one shape, and the table is fighting it.",
        ],
        my: [
          "ဆိုင်က အခု product အမျိုးအစား ၄,၀၀၀ ရောင်းတယ်။ ဖိနပ်မှာ size ရှိတယ်၊ laptop မှာ RAM ရှိတယ်၊ ဆိုဖာမှာ အထည် ရှိတယ်။ Products table က **column ၃၁၀** ထိ ကြီးလာပြီ၊ row တစ်ခုအတွက် အားလုံးနီးပါး ဗလာ၊ product အမျိုးအစားသစ်တိုင်း column တစ်ခု ထပ်လိုတယ်။",
          "Row သန်း ၂၀၀ ရှိတဲ့ table မှာ column တစ်ခု ထည့်ဖို့ သေချာဂရုစိုက်ရတဲ့ migration **ခြောက်နာရီလောက်** ကြာတယ်။ Data က ပုံစံ တစ်မျိုးတည်း မဟုတ်တော့ဘူး၊ table က အဲ့ဒါကို ဆန့်ကျင်နေတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "The usual workaround, one row per attribute (entity-attribute-value), makes every product read a dozen-way join. It trades one problem for a slower one.",
        my: "အသုံးများတဲ့ ရှောင်နည်း — attribute တစ်ခုကို row တစ်ခု (entity-attribute-value) — က product ဖတ်တိုင်း join ဒါဇင်လောက် ဖြစ်စေတယ်။ ပြဿနာ တစ်ခုကို ပိုနှေးတဲ့ ပြဿနာ တစ်ခုနဲ့ လဲလိုက်တာပဲ။",
      },
    },
    {
      kind: "solution",
      title: { en: "Documents", my: "Document များ" },
      short: { en: "Documents", my: "Document" },
      metrics: tiles(25, 1, 0),
      sceneState: { visible: [...withDocs], mode: "docread" },
      panel: {
        title: { en: "ONE DOCUMENT", my: "DOCUMENT တစ်ခု" },
        lines: [
          { en: '{ "id": "sku-4471",' },
          { en: '  "type": "laptop",' },
          { en: '  "ram_gb": 16, "screen": 14,' },
          {
            en: '  "variants": [ … ] }',
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Move the catalogue to a **document database**. Each product is one JSON-like document with its own fields: a laptop has ram_gb, a shoe has sizes, and neither needs the other's columns. A new product type is just a document with new fields, and needs **no migration**.",
          "Everything about a product sits together in one document, so the product page needs **one read** of one item. Orders, customers and payments stay in the relational database, where joins and transactions matter.",
        ],
        my: [
          "Catalogue ကို **document database** ဆီ ရွှေ့လိုက်။ Product တစ်ခုချင်းက ကိုယ်ပိုင် field တွေနဲ့ JSON လို document တစ်ခုပဲ — laptop မှာ ram_gb ပါတယ်၊ ဖိနပ်မှာ size ပါတယ်၊ တစ်ခုက တစ်ခုရဲ့ column မလိုဘူး။ Product အမျိုးအစားသစ်ဆိုတာ field အသစ်ပါတဲ့ document တစ်ခုပဲ — **migration မလို**။",
          "Product တစ်ခုအကြောင်း အကုန် document တစ်ခုထဲမှာ အတူရှိတော့ product page က item တစ်ခုကို **တစ်ခါ ဖတ်** ရုံပဲ။ Order၊ customer နဲ့ payment တွေကတော့ join နဲ့ transaction အရေးကြီးတဲ့ relational database မှာပဲ ဆက်ရှိနေမယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Document stores fit data that's read as a whole and varies in shape: catalogues, profiles, content, settings.",
        my: "Document store တွေက တစ်ခုလုံး ဖတ်ပြီး ပုံစံ ကွဲပြားတဲ့ data နဲ့ ကိုက်တယ် — catalogue၊ profile၊ content၊ setting။",
      },
      changes: [
        {
          sign: "+",
          en: "Document DB for the catalogue",
          my: "Catalogue အတွက် Document DB",
        },
        {
          sign: "-",
          en: "310-column products table",
          my: "Column ၃၁၀ ပါတဲ့ products table",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Key-value: the simplest store",
        my: "Key-value — အရိုးရှင်းဆုံး store",
      },
      short: { en: "Key-value", my: "Key-value" },
      metrics: tiles(6, 1),
      sceneState: { visible: [...all], mode: "kvread" },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "GET cart:4821 · ~1 ms",
          my: "GET cart:4821 · ~1 ms",
        },
      ],
      body: {
        en: [
          "Sessions and shopping carts are looked up by one thing only: their ID. A **key-value store** does exactly that: put a value under a key, get it back by the key. No queries, no joins and no schema.",
          "Because it does so little, it's very fast, often under a millisecond, and easy to spread across many machines. The trade is that you can only ask \"what's under this key?\".",
        ],
        my: [
          "Session နဲ့ shopping cart တွေကို ID တစ်ခုတည်းနဲ့ပဲ ရှာတယ်။ **Key-value store** က အဲ့ဒါကိုပဲ လုပ်တယ် — key တစ်ခုအောက်မှာ value ထား၊ key နဲ့ ပြန်ယူ။ Query မရှိ၊ join မရှိ၊ schema မရှိ။",
          'နည်းနည်းပဲ လုပ်တော့ အရမ်းမြန်တယ် — များသောအားဖြင့် millisecond တစ်ခုအောက်၊ စက်အများကြီးပေါ် ခွဲဖြန့်ရလည်း လွယ်တယ်။ ပေးရတာက "ဒီ key အောက်မှာ ဘာရှိလဲ?" ဆိုတာပဲ မေးလို့ရတာ။',
        ],
      },
      callout: {
        kind: "good",
        en: "Most caches are key-value stores too. The difference is intent: a cache can lose data, but a store of carts shouldn't.",
        my: "Cache အများစုလည်း key-value store တွေပဲ။ ကွာတာက ရည်ရွယ်ချက် — cache က data ပျောက်လို့ ရတယ်၊ cart တွေ သိမ်းတဲ့ store ကတော့ မပျောက်သင့်ဘူး။",
      },
      changes: [
        {
          sign: "+",
          en: "Key-value store for sessions and carts",
          my: "Session နဲ့ cart အတွက် key-value store",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "The NoSQL families", my: "NoSQL မိသားစုများ" },
      short: { en: "Families", my: "မိသားစု" },
      metrics: tiles(20, 3),
      sceneState: { visible: [...all], mode: "polyglot" },
      panel: {
        title: { en: "NOSQL, BY SHAPE", my: "ပုံစံအလိုက် NOSQL" },
        lines: [
          {
            en: "key-value    get/put by key",
            my: "key-value    key နဲ့ ယူ/ထား",
          },
          {
            en: "document     whole JSON items",
            my: "document     JSON item တစ်ခုလုံး",
          },
          {
            en: "wide-column  huge write volumes",
            my: "wide-column  write အများကြီး",
          },
          {
            en: "graph        friends of friends",
            my: "graph        သူငယ်ချင်းရဲ့ သူငယ်ချင်း",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "\"NoSQL\" isn't one thing. It's a family of stores, each built around one way of using data. **Key-value** and **document** stores you've seen. **Wide-column** stores take enormous write volumes, like sensor readings or event logs, spread over many machines. **Graph** databases follow relationships many hops deep.",
          "What they share is giving up some of the relational model, usually joins and cross-record transactions, to be faster or easier to spread out for their one pattern.",
        ],
        my: [
          '"NoSQL" ဆိုတာ တစ်မျိုးတည်း မဟုတ်ဘူး။ Data သုံးပုံ တစ်မျိုးကို အခြေခံပြီး တည်ဆောက်ထားတဲ့ store မိသားစု တစ်ခုပဲ။ **Key-value** နဲ့ **document** store ကို မြင်ခဲ့ပြီ။ **Wide-column** store တွေက sensor reading၊ event log လို write အများကြီးကို စက်အများကြီးပေါ် ဖြန့်ပြီး ခံနိုင်တယ်။ **Graph** database တွေက relationship တွေကို အဆင့်များစွာ လိုက်သွားနိုင်တယ်။',
          "သူတို့ တူတာက relational model ရဲ့ တချို့ (များသောအားဖြင့် join နဲ့ record အများကြား transaction) ကို စွန့်ပြီး ကိုယ့် pattern တစ်ခုအတွက် ပိုမြန်အောင်၊ ဒါမှမဟုတ် ဖြန့်ရ ပိုလွယ်အောင် လုပ်ထားတာပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: 'SQL asks "what is the data?" and lets you query it any way later. NoSQL asks "how will you read it?" and shapes the data for that.',
        my: 'SQL က "data က ဘာလဲ?" လို့ မေးပြီး နောက်မှ ကြိုက်သလို query လုပ်ခွင့်ပေးတယ်။ NoSQL က "ဘယ်လို ဖတ်မှာလဲ?" လို့ မေးပြီး data ကို အဲ့ဒါအတွက် ပုံဖော်တယ်။',
      },
    },
    {
      kind: "tradeoff",
      title: { en: "What you give up", my: "ဘာကို စွန့်ရလဲ" },
      short: { en: "No joins", my: "Join မရှိ" },
      metrics: tiles(70, 4),
      sceneState: { visible: [...withDocs], mode: "appjoin" },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "4 trips for one page",
          my: "page တစ်ခုအတွက် ခရီး ၄ ခေါက်",
        },
      ],
      body: {
        en: [
          "Say you put orders in the document store too. To show an order with its customer and products, the app now **fetches each piece itself**: the order, then the customer, then the products. That's four round trips where SQL needed one join.",
          "The usual fix is to **copy data into the document**, like the customer's name inside each order. Reads are fast again, but now a name change means updating every copy. And most document stores make multi-document transactions limited or slow.",
        ],
        my: [
          "Order တွေကိုလည်း document store ထဲ ထည့်လိုက်တယ် ဆိုပါစို့။ Customer နဲ့ product တွေပါတဲ့ order တစ်ခု ပြဖို့ app က **အပိုင်းတစ်ခုချင်းကို ကိုယ်တိုင် ယူရတယ်** — order၊ ပြီးရင် customer၊ ပြီးရင် product တွေ။ SQL မှာ join တစ်ခုနဲ့ ရတာကို round trip လေးခေါက် ဖြစ်သွားတယ်။",
          "ပုံမှန် ဖြေရှင်းနည်းက **data ကို document ထဲ ကူးထည့်** တာ — order တိုင်းထဲမှာ customer နာမည်ကို ထည့်ထားတာမျိုး။ ဖတ်တာ ပြန်မြန်လာပြီ၊ ဒါပေမဲ့ နာမည်ပြောင်းရင် copy တိုင်းကို update လုပ်ရမယ်။ Document store အများစုမှာ document အများကြားက transaction က ကန့်သတ်ချက် များတယ်၊ ဒါမှမဟုတ် နှေးတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "If your data is full of relationships and you'll query it in new ways next year, that's a strong sign to keep it relational.",
        my: "Data က relationship တွေ ပြည့်နေပြီး နောက်နှစ်မှာ ပုံစံသစ်တွေနဲ့ query လုပ်မယ်ဆိုရင် relational မှာပဲ ထားဖို့ ခိုင်မာတဲ့ လက္ခဏာပဲ။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Choose by how you read",
        my: "ဘယ်လို ဖတ်မလဲ အလိုက် ရွေး",
      },
      short: { en: "Choosing", my: "ရွေးနည်း" },
      metrics: tiles(20, 3),
      sceneState: { visible: [...all], mode: "polyglot" },
      panel: {
        title: { en: "THIS SHOP", my: "ဒီဆိုင်" },
        lines: [
          {
            en: "orders, payments → relational",
            my: "order၊ payment → relational",
          },
          {
            en: "catalogue → document",
            my: "catalogue → document",
          },
          {
            en: "sessions, carts → key-value",
            my: "session၊ cart → key-value",
          },
          {
            en: "start with one; add when it hurts",
            my: "တစ်ခုနဲ့ စ၊ နာမှ ထပ်ထည့်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Pick a store by its **access pattern**: how the data is written, how it's read, and what must stay consistent. Money and stock need transactions, so relational. The catalogue is read as whole items of varying shape, so documents. Sessions are read by key, so key-value.",
          "But every extra database is another system to run, back up and keep in sync. **Start with one relational database**, and add a specialised store only when a real pattern clearly outgrows it.",
        ],
        my: [
          "Store ကို **access pattern** နဲ့ ရွေးပါ — data ကို ဘယ်လို ရေးလဲ၊ ဘယ်လို ဖတ်လဲ၊ ဘာက တသမတ်တည်း ရှိရမလဲ။ ငွေနဲ့ stock မှာ transaction လိုတယ် — relational။ Catalogue ကို ပုံစံမတူတဲ့ item တစ်ခုလုံးလိုက် ဖတ်တယ် — document။ Session ကို key နဲ့ ဖတ်တယ် — key-value။",
          "ဒါပေမဲ့ database အပို တစ်ခုချင်းက run ရ၊ backup လုပ်ရ၊ sync ဖြစ်အောင် ထိန်းရမယ့် system တစ်ခု ထပ်တိုးတာပဲ။ **Relational database တစ်ခုနဲ့ စပါ**၊ တကယ့် pattern တစ်ခုက ထင်ရှားစွာ ကျော်လွန်သွားမှ သီးသန့် store ထပ်ထည့်ပါ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Using several stores, each for what it's best at, is called polyglot persistence. It's powerful, and it's a cost you pay in operations.",
        my: "Store အများကြီးကို တစ်ခုချင်း အတော်ဆုံး အလုပ်အတွက် သုံးတာကို polyglot persistence လို့ ခေါ်တယ်။ အစွမ်းထက်တယ်၊ operation ဘက်မှာ ပေးရတဲ့ ကုန်ကျစရိတ်လည်း ရှိတယ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "SQL vs NoSQL", my: "SQL နဲ့ NoSQL" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(20, 3),
      sceneState: { visible: [...all], mode: "polyglot" },
      body: {
        en: [
          "Not a war, a toolbox:",
          {
            list: [
              "**Relational** databases store each fact once in tables and give you schemas, joins and transactions. They're the right default.",
              "**Document** stores keep each item whole and flexible in shape: one read per item and no migrations.",
              "**Key-value** stores do get and put by key, very fast and easy to spread out.",
              "NoSQL gives up **joins** and often **cross-record transactions**; you join in the app or copy data, and keep the copies in sync.",
              "Choose by **access pattern**, start with one database, and add others only when you must.",
            ],
          },
        ],
        my: [
          "စစ်ပွဲ မဟုတ်ဘူး၊ ကိရိယာ သေတ္တာပဲ —",
          {
            list: [
              "**Relational** database က အချက်အလက် တစ်ခုကို table ထဲမှာ တစ်ခါပဲ သိမ်းပြီး schema၊ join၊ transaction ပေးတယ်။ မှန်ကန်တဲ့ default ပဲ။",
              "**Document** store က item တစ်ခုချင်းကို တစ်ခုလုံး ပုံစံ ပြောင်းလွယ်အောင် သိမ်းတယ် — item တစ်ခုကို တစ်ခါ ဖတ်၊ migration မလို။",
              "**Key-value** store က key နဲ့ get/put လုပ်တယ်၊ အရမ်းမြန်ပြီး ဖြန့်ရ လွယ်တယ်။",
              "NoSQL က **join** နဲ့ များသောအားဖြင့် **record အများကြား transaction** ကို စွန့်တယ် — app ထဲမှာ join လုပ်ရ၊ ဒါမှမဟုတ် data ကူးပြီး copy တွေ sync ဖြစ်အောင် ထိန်းရတယ်။",
              "**Access pattern** နဲ့ ရွေး၊ database တစ်ခုနဲ့ စ၊ မဖြစ်မနေ လိုမှ တခြားဟာ ထပ်ထည့်။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Indexes. Whichever database you pick, finding one row among millions without reading them all is the first thing to get right.",
        my: "နောက်တစ်ခု — Indexes။ ဘယ် database ရွေးရွေး row သန်းချီထဲက တစ်ခုကို အကုန်မဖတ်ဘဲ ရှာနိုင်တာက အရင်ဆုံး မှန်အောင် လုပ်ရမယ့် အရာပဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Orders, customers and payments must stay consistent and be queried together. What's the sensible default?",
        my: "Order၊ customer နဲ့ payment တွေ ကိုက်ညီနေရမယ်၊ အတူတူ query လုပ်ရမယ်။ သင့်တော်တဲ့ default ဘာလဲ?",
      },
      choices: [
        { en: "A key-value store", my: "Key-value store" },
        { en: "A relational database", my: "Relational database" },
        { en: "Plain files", my: "File သက်သက်" },
        { en: "Three different databases", my: "Database သုံးမျိုး" },
      ],
      answer: 1,
      why: {
        en: "Schemas, joins and transactions are exactly what related, consistent data needs. Relational is the right default.",
        my: "Schema၊ join နဲ့ transaction က ဆက်စပ်ပြီး ကိုက်ညီရမယ့် data လိုတာ အတိအကျပဲ။ Relational က မှန်ကန်တဲ့ default။",
      },
    },
    {
      prompt: {
        en: "What do you usually give up when moving to a document or key-value store?",
        my: "Document ဒါမှမဟုတ် key-value store ကို ပြောင်းရင် ပုံမှန်အားဖြင့် ဘာစွန့်ရလဲ?",
      },
      choices: [
        {
          en: "Joins and often cross-record transactions",
          my: "Join နဲ့ record ဖြတ်ကျော် transaction အများအားဖြင့်",
        },
        { en: "Speed", my: "အမြန်နှုန်း" },
        { en: "The ability to store text", my: "စာ သိမ်းနိုင်စွမ်း" },
        { en: "Backups", my: "Backup" },
      ],
      answer: 0,
      why: {
        en: "Without joins you join in the app or copy data, and then you must keep the copies in sync yourself.",
        my: "Join မရှိရင် app ထဲမှာ join လုပ်ရ ဒါမှမဟုတ် data ကို copy ကူးရတယ်၊ ပြီးရင် copy တွေကို ကိုယ်တိုင် sync လုပ်ရတယ်။",
      },
    },
    {
      prompt: {
        en: "What should decide which kind of database you use?",
        my: "ဘယ်လို database သုံးမလဲ ဆိုတာ ဘာက ဆုံးဖြတ်သင့်လဲ?",
      },
      choices: [
        { en: "What's popular this year", my: "ဒီနှစ် ခေတ်စားတာ" },
        {
          en: "How the data is read and written: the access pattern",
          my: "Data ကို ဘယ်လို ဖတ်၊ ဘယ်လို ရေးလဲ — access pattern",
        },
        { en: "The number of tables", my: "Table အရေအတွက်" },
        { en: "The programming language", my: "Programming language" },
      ],
      answer: 1,
      why: {
        en: "Match the store to the access pattern, start with one database, and add others only when you must.",
        my: "Store ကို access pattern နဲ့ ကိုက်အောင် ရွေး၊ database တစ်ခုနဲ့ စ၊ မဖြစ်မနေမှ တခြားတွေ ထည့်။",
      },
    },
  ],
} satisfies LessonInput;
