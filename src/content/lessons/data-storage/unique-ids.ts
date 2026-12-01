import type { LessonInput } from "@/lib/content/schema";

/**
 * Unique IDs at Scale: an order system whose auto-increment IDs break once
 * the data is sharded. Random UUIDs, ID blocks, Snowflake-style IDs, clocks,
 * time-ordered UUIDs, and not leaking counts in public IDs.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(wait: number, bytes: number, dups: number): Metrics {
  return [
    {
      id: "idWait",
      value: wait,
      unit: "ms",
      health: wait <= 1 ? "ok" : wait <= 5 ? "warn" : "bad",
    },
    {
      id: "idBytes",
      value: bytes,
      unit: "B",
      health: bytes <= 8 ? "ok" : "warn",
    },
    { id: "duplicates", value: dups, health: dups === 0 ? "ok" : "bad" },
  ];
}

const fleet = ["users", "lb", "app", "app2", "app3"] as const;
const central = [...fleet, "db"] as const;
const sharded = [...fleet, "shard", "shard2"] as const;
const blocks = [...fleet, "db", "shard", "shard2"] as const;
const crowd = { users: 300000 };

export default {
  slug: "unique-ids",
  section: "data-storage",
  order: 7,
  minutes: 11,
  level: "intermediate",
  title: { en: "Unique IDs at Scale", my: "Scale ကြီးမှာ Unique ID" },
  summary: {
    en: "Give every new row an ID no other machine will reuse, without asking one central database each time. UUIDs, ID blocks, Snowflake IDs and time-ordered UUIDs.",
    my: "Row အသစ်တိုင်းကို တခြားစက် ဘယ်တစ်လုံးကမှ ပြန်မသုံးမယ့် ID ပေးမယ်၊ database တစ်ခုတည်းကို အကြိမ်တိုင်း မမေးဘဲ။ UUID၊ ID block၊ Snowflake ID နဲ့ အချိန်အလိုက် စီထားတဲ့ UUID။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Why auto-increment breaks when data is split",
      my: "Data ခွဲလိုက်ရင် auto-increment ဘာလို့ ပျက်လဲ",
    },
    {
      unlockAtStep: 4,
      en: "Random UUIDs and their costs",
      my: "Random UUID နဲ့ သူ့ကုန်ကျစရိတ်",
    },
    {
      unlockAtStep: 5,
      en: "Handing out ID blocks",
      my: "ID block ခွဲပေးနည်း",
    },
    {
      unlockAtStep: 7,
      en: "Snowflake IDs and clock problems",
      my: "Snowflake ID နဲ့ နာရီ ပြဿနာ",
    },
    {
      unlockAtStep: 8,
      en: "Time-ordered UUIDs and public IDs",
      my: "အချိန်အလိုက် UUID နဲ့ public ID",
    },
  ],
  scene: {
    nodes: ["users", "lb", "app", "app2", "app3", "db", "shard", "shard2"],
    layout: {
      users: { x: 100, y: 322 },
      lb: { x: 190, y: 190 },
      app: { x: 330, y: 80 },
      app2: { x: 330, y: 190, tag: { x: 0, y: 64 } },
      app3: { x: 330, y: 300 },
      db: { x: 525, y: 95 },
      shard: { x: 540, y: 210, tag: { x: 0, y: 82 } },
      shard2: { x: 540, y: 320, tag: { x: -100, y: 40 } },
    },
    names: {
      db: { en: "ID source", my: "ID source" },
      shard: { en: "Orders A", my: "Orders A" },
      shard2: { en: "Orders B", my: "Orders B" },
    },
    legend: {
      fill: { en: "new order", my: "order အသစ်" },
      handshake: { en: "making an ID", my: "ID ထုတ်" },
    },
  },
  steps: [
    {
      kind: "insight",
      title: {
        en: "One database, one counter",
        my: "Database တစ်ခု၊ counter တစ်ခု",
      },
      short: { en: "Counter", my: "Counter" },
      metrics: tiles(4, 8, 0),
      sceneState: { visible: [...central], mode: "autoinc", extras: crowd },
      tags: [
        {
          anchor: "db",
          tone: "note",
          en: "next id: 1,084,221",
          my: "နောက် id: 1,084,221",
        },
      ],
      body: {
        en: [
          "An order system gives each order an **auto-increment** ID: the database keeps a counter and hands out the next number on every insert. IDs are short (8 bytes), unique and in order, and you never think about them.",
          "It works because there's **one counter in one place**. Every insert from every app server has to reach that one database to get its number.",
        ],
        my: [
          "Order system တစ်ခုက order တစ်ခုချင်းကို **auto-increment** ID ပေးတယ် — database က counter တစ်ခု ထိန်းထားပြီး insert တိုင်းမှာ နောက်ဂဏန်းကို ပေးတယ်။ ID တွေက တိုတယ် (8 byte)၊ unique ဖြစ်တယ်၊ အစဉ်လိုက်ဖြစ်တယ်၊ ဘယ်တော့မှ စဉ်းစားစရာ မလိုဘူး။",
          "**နေရာတစ်ခုမှာ counter တစ်ခုတည်း** ရှိလို့ အလုပ်ဖြစ်တာ။ App server တိုင်းက insert တိုင်း ဂဏန်းရဖို့ အဲ့ database တစ်ခုတည်းဆီ ရောက်ရတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "A unique ID needs either one place that hands them out, or a scheme where independent machines can't produce the same value.",
        my: "Unique ID ရဖို့ ထုတ်ပေးတဲ့ နေရာ တစ်ခုတည်း ရှိရမယ်၊ ဒါမှမဟုတ် သီးခြားစက်တွေ တန်ဖိုးတူ မထုတ်နိုင်တဲ့ နည်းလမ်း ရှိရမယ်။",
      },
    },
    {
      kind: "problem",
      title: { en: "Two counters, same numbers", my: "Counter နှစ်ခု၊ ဂဏန်းတူ" },
      short: { en: "Duplicates", my: "ID ထပ်" },
      metrics: tiles(0, 8, 1200),
      sceneState: { visible: [...sharded], mode: "dupids", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "order #20417 found twice",
          my: "order #20417 နှစ်ခါ တွေ့",
        },
      ],
      body: {
        en: [
          "Orders have been **sharded** across two databases, and each one kept its own auto-increment counter. Both happily created order #20417. Now a customer-service search returns two different orders with the same number, and a refund goes to the wrong one.",
          "Offsets (shard A uses odd numbers, B uses even) patch this for a while, but break again the day you add a third shard.",
        ],
        my: [
          "Order တွေကို database နှစ်ခုပေါ် **shard** လုပ်ထားပြီး တစ်ခုချင်းက ကိုယ်ပိုင် auto-increment counter ကို ဆက်သုံးနေတယ်။ နှစ်ခုလုံးက order #20417 ကို ပျော်ပျော်ကြီး ဖန်တီးလိုက်ကြတယ်။ အခု customer service ရှာတဲ့အခါ နံပါတ်တူ order မတူ နှစ်ခု ပြန်ထွက်လာပြီး refund က မှားတဲ့ order ဆီ ရောက်သွားတယ်။",
          "Offset (shard A က မဂဏန်း၊ B က စုံဂဏန်း) နဲ့ ခဏ ဖာထားလို့ရတယ်၊ ဒါပေမဲ့ တတိယ shard ထည့်တဲ့နေ့ ပြန်ပျက်မယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Sending every insert to one central counter also works, but it puts one machine back in the path of every write.",
        my: "Insert တိုင်းကို counter တစ်ခုတည်းဆီ ပို့တာလည်း အလုပ်ဖြစ်တယ်၊ ဒါပေမဲ့ write တိုင်းရဲ့ လမ်းကြောင်းမှာ စက်တစ်လုံး ပြန်ထည့်လိုက်သလိုပဲ။",
      },
    },
    {
      kind: "solution",
      title: { en: "Random UUIDs", my: "Random UUID" },
      short: { en: "UUIDv4", my: "UUIDv4" },
      metrics: tiles(0, 16, 0),
      sceneState: { visible: [...sharded], mode: "localid", extras: crowd },
      panel: {
        title: { en: "UUID v4", my: "UUID v4" },
        lines: [
          { en: "3f2b8c1e-9d47-4a6e-b1c2-7e5d…" },
          { en: "122 random bits, 16 bytes", my: "random bit ၁၂၂၊ 16 byte" },
          {
            en: "made anywhere, no coordination",
            my: "ဘယ်မှာမဆို ထုတ်၊ ညှိစရာ မလို",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Let each server make IDs itself. A **UUID v4** is 122 random bits. There are so many possible values that two machines producing the same one is, in practice, impossible: you'd need billions of IDs a second for decades.",
          "No counter, no network call, no single point. Any server, phone or offline device can create an ID that will never clash.",
        ],
        my: [
          "Server တစ်လုံးချင်းကို ID ကိုယ်တိုင် ထုတ်ခိုင်းလိုက်။ **UUID v4** က random bit ၁၂၂ ခု။ ဖြစ်နိုင်တဲ့ value အရမ်းများတော့ စက်နှစ်လုံး တန်ဖိုးတူ ထုတ်မိဖို့က လက်တွေ့မှာ မဖြစ်နိုင်ဘူး — ဆယ်စုနှစ်ချီ တစ်စက္ကန့် ID ဘီလီယံချီ ထုတ်မှ ဖြစ်နိုင်မယ်။",
          "Counter မရှိ၊ network call မရှိ၊ single point မရှိ။ ဘယ် server၊ ဖုန်း၊ offline device ကမဆို ဘယ်တော့မှ မတိုက်မယ့် ID ကို ဖန်တီးနိုင်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Because the client can create the ID, a retried request can carry the same ID, and the server can recognise the duplicate.",
        my: "Client က ID ကို ဖန်တီးနိုင်တော့ retry လုပ်တဲ့ request က ID တူတူ သယ်လာနိုင်ပြီး server က ထပ်နေမှန်း သိနိုင်တယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Auto-increment → UUID v4",
          my: "Auto-increment → UUID v4",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: { en: "Random has a price", my: "Random မှာ ဈေးရှိ" },
      short: { en: "UUID cost", my: "UUID ကုန်ကျ" },
      metrics: tiles(0, 16, 0),
      sceneState: { visible: [...sharded], mode: "localid", extras: crowd },
      tags: [
        {
          anchor: "shard",
          tone: "bad",
          en: "inserts land all over the index",
          my: "insert တွေ index တစ်ခုလုံး ပြန့်ကျ",
        },
      ],
      body: {
        en: [
          "Random IDs have a hidden cost. The primary key is a B-tree, and random values land on **random pages** all over it. Each insert touches a different page, so the hot part of the index no longer fits in memory and writes slow down as the table grows.",
          'They\'re also **twice the size** of a 64-bit number in every index and foreign key, hard to read aloud, and say nothing about when a row was created, so "newest first" needs a separate column.',
        ],
        my: [
          "Random ID တွေမှာ ဖုံးကွယ်ထားတဲ့ ကုန်ကျစရိတ် ရှိတယ်။ Primary key က B-tree ဖြစ်ပြီး random value တွေက အဲ့ဒီ တစ်ခုလုံးမှာ **ကျပန်း page** တွေပေါ် ကျတယ်။ Insert တိုင်း မတူတဲ့ page ကို ထိတော့ index ရဲ့ ခဏခဏ သုံးတဲ့ အပိုင်းက memory ထဲ မဆံ့တော့ဘဲ table ကြီးလာလေ write နှေးလာလေပဲ။",
          'Index နဲ့ foreign key တိုင်းမှာ 64-bit ဂဏန်းထက် **နှစ်ဆ ကြီး** တယ်၊ အသံထွက် ဖတ်ရ ခက်တယ်၊ row ဘယ်အချိန်က ဖန်တီးလဲ ဘာမှ မပြောဘူး၊ ဒါကြောင့် "အသစ်ဆုံး အရင်" အတွက် column သီးသန့် လိုတယ်။',
        ],
      },
      callout: {
        kind: "key",
        en: "IDs that increase over time keep B-tree inserts at the right edge of the index, the cheapest place to write.",
        my: "အချိန်နဲ့အမျှ တိုးလာတဲ့ ID တွေက B-tree insert တွေကို index ရဲ့ ညာဘက်အစွန်းမှာ ထားပေးတယ် — ရေးဖို့ အသက်သာဆုံး နေရာ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Hand out blocks", my: "Block လိုက် ခွဲပေး" },
      short: { en: "ID blocks", my: "ID block" },
      metrics: tiles(0, 8, 0),
      sceneState: { visible: [...blocks], mode: "idblocks", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "good",
          en: "1,084,001–1,085,000 is mine",
          my: "1,084,001–1,085,000 က ငါ့ဟာ",
        },
      ],
      body: {
        en: [
          "Keep short numeric IDs without a call per insert: a small **ID source** hands out **blocks**. A server asks for 1,000 IDs at once, uses them from memory, and asks again when it runs low. The source is touched once per thousand inserts.",
          "IDs stay 8 bytes and roughly ordered. The costs: if a server restarts, the rest of its block is skipped, leaving **gaps**; and IDs from different servers interleave, so the order isn't exact.",
        ],
        my: [
          "Insert တိုင်း call မလုပ်ဘဲ ဂဏန်း ID တိုတိုကို ဆက်ထားနိုင်တယ် — **ID source** သေးသေးလေး တစ်ခုက **block** လိုက် ထုတ်ပေးတယ်။ Server က ID ၁,၀၀၀ ကို တစ်ခါတည်း တောင်း၊ memory ထဲကနေ သုံး၊ နည်းလာရင် ထပ်တောင်းတယ်။ Insert တစ်ထောင်မှာ source ကို တစ်ခါပဲ ထိတယ်။",
          "ID တွေက 8 byte ဆက်ဖြစ်ပြီး အကြမ်းဖျင်း အစဉ်လိုက် ဖြစ်တယ်။ ပေးရတာ — server restart ဖြစ်ရင် block ရဲ့ ကျန်တာကို ကျော်သွားလို့ **ကွက်လပ်** တွေ ကျန်မယ်၊ server မတူတာတွေက ID တွေ ရောနေလို့ အစဉ်က အတိအကျ မဟုတ်ဘူး။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Gaps are normal for every scheme here, auto-increment included: rolled-back inserts burn numbers too. Never assume IDs are gapless.",
        my: "ဒီက နည်းတိုင်းမှာ ကွက်လပ်တွေ ပုံမှန်ပဲ၊ auto-increment လည်း အပါအဝင် — rollback လုပ်တဲ့ insert တွေလည်း ဂဏန်း ကုန်တယ်။ ID တွေ ကွက်လပ်မရှိဘူးလို့ ဘယ်တော့မှ မယူဆပါနဲ့။",
      },
      changes: [
        {
          sign: "+",
          en: "ID source handing out blocks of 1,000",
          my: "ID ၁,၀၀၀ block ထုတ်ပေးတဲ့ ID source",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Snowflake IDs", my: "Snowflake ID" },
      short: { en: "Snowflake", my: "Snowflake" },
      metrics: tiles(0, 8, 0),
      sceneState: { visible: [...sharded], mode: "localid", extras: crowd },
      panel: {
        title: { en: "64 BITS", my: "64 BIT" },
        lines: [
          {
            en: "41  ms since 2024-01-01",
            my: "41  2024-01-01 ကစပြီး ms",
          },
          { en: "10  machine id (0–1023)", my: "10  စက် id (0–1023)" },
          {
            en: "12  sequence within the ms",
            my: "12  ms အတွင်း အစဉ်",
          },
          {
            en: "→ 4,096 ids/ms per machine",
            my: "→ စက်တစ်လုံး ms တစ်ခုကို id 4,096",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Pack what makes an ID unique into **64 bits**: the time in milliseconds, the machine's number, and a counter for IDs made in the same millisecond. Two machines differ by machine number; one machine differs by time or counter.",
          "Each server makes up to 4,096 IDs a millisecond with no network call. The IDs are 8 bytes and **sorted by time**, so they're index-friendly and you can read the creation time back out. The only coordination is giving each machine a unique number at startup.",
        ],
        my: [
          "ID ကို unique ဖြစ်စေတဲ့ အရာတွေကို **64 bit** ထဲ ထုပ်လိုက် — millisecond နဲ့ အချိန်၊ စက်ရဲ့ နံပါတ်၊ ms တူတူအတွင်း ထုတ်တဲ့ ID တွေအတွက် counter။ စက်နှစ်လုံးက စက်နံပါတ်နဲ့ ကွဲတယ်၊ စက်တစ်လုံးတည်းက အချိန် ဒါမှမဟုတ် counter နဲ့ ကွဲတယ်။",
          "Server တစ်လုံးချင်းက network call မလုပ်ဘဲ millisecond တစ်ခုကို ID 4,096 အထိ ထုတ်နိုင်တယ်။ ID တွေက 8 byte ဖြစ်ပြီး **အချိန်အလိုက် စီထား** တော့ index နဲ့ အဆင်ပြေတယ်၊ ဖန်တီးချိန်ကို ပြန်ထုတ်ဖတ်လို့လည်း ရတယ်။ ညှိရတာ တစ်ခုတည်းက စတဲ့အခါ စက်တစ်လုံးချင်းကို unique နံပါတ် ပေးဖို့ပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "41 bits of milliseconds lasts about 69 years from the chosen start date, so pick a recent start, not 1970.",
        my: "Millisecond 41 bit က ရွေးထားတဲ့ စရက်ကနေ နှစ် ၆၉ လောက် ခံတယ်၊ ဒါကြောင့် 1970 မဟုတ်ဘဲ မကြာသေးတဲ့ ရက်ကို စရက် ရွေးပါ။",
      },
      changes: [
        {
          sign: "~",
          en: "UUID v4 → 64-bit time-ordered IDs",
          my: "UUID v4 → အချိန်အလိုက် 64-bit ID",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: { en: "Clocks lie", my: "နာရီက လိမ်တတ်" },
      short: { en: "Clocks", my: "နာရီ" },
      metrics: tiles(0, 8, 0),
      sceneState: { visible: [...sharded], mode: "localid", extras: crowd },
      tags: [
        {
          anchor: "app2",
          tone: "bad",
          en: "clock jumped back 40 ms",
          my: "နာရီ 40 ms နောက်ပြန်ခုန်",
        },
      ],
      body: {
        en: [
          "Time-based IDs trust the machine's clock, and clocks drift. A time sync can **step a clock backwards**. If server 2's clock jumps back 40 ms, it may reissue timestamps it already used and, with the same counter, produce an ID it has already given out.",
          "Snowflake-style generators guard against this: remember the last timestamp, and if the clock goes backwards, **wait** until it passes that point (or refuse to issue IDs). Two machines given the same machine number is the other way to get duplicates, so assign numbers from one place.",
        ],
        my: [
          "အချိန်အခြေခံ ID တွေက စက်ရဲ့ နာရီကို ယုံတယ်၊ နာရီတွေက လွဲတတ်တယ်။ အချိန် sync လုပ်တာက **နာရီကို နောက်ပြန် ဆွဲချ** နိုင်တယ်။ Server 2 ရဲ့ နာရီ 40 ms နောက်ပြန်ခုန်ရင် သုံးပြီးသား timestamp တွေကို ပြန်ထုတ်နိုင်ပြီး counter တူတူနဲ့ဆို ပေးပြီးသား ID ကို ထုတ်မိနိုင်တယ်။",
          "Snowflake ပုံစံ generator တွေက ဒါကို ကာကွယ်တယ် — နောက်ဆုံး timestamp ကို မှတ်ထား၊ နာရီ နောက်ပြန်သွားရင် အဲ့အမှတ် ကျော်တဲ့အထိ **စောင့်** (ဒါမှမဟုတ် ID မထုတ်ဘဲ ငြင်း)။ စက်နှစ်လုံးကို စက်နံပါတ် တူတူ ပေးမိတာက ID ထပ်နိုင်တဲ့ နောက်နည်းလမ်းပဲ၊ ဒါကြောင့် နံပါတ်ကို နေရာတစ်ခုတည်းကနေ ခွဲပေးပါ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Time-ordered IDs are only roughly ordered across machines: clocks differ by a few milliseconds. Never use them to decide which event really happened first.",
        my: "အချိန်အလိုက် ID တွေက စက်တွေကြားမှာ အကြမ်းဖျင်းပဲ အစဉ်လိုက်ဖြစ်တယ် — နာရီတွေ millisecond အနည်းငယ် ကွာတယ်။ ဘယ် event က တကယ် အရင်ဖြစ်လဲ ဆုံးဖြတ်ဖို့ ဘယ်တော့မှ မသုံးပါနဲ့။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Time-ordered UUIDs, and public IDs",
        my: "အချိန်အလိုက် UUID နဲ့ public ID",
      },
      short: { en: "UUIDv7", my: "UUIDv7" },
      metrics: tiles(0, 16, 0),
      sceneState: { visible: [...sharded], mode: "localid", extras: crowd },
      panel: {
        title: { en: "UUID v7", my: "UUID v7" },
        lines: [
          { en: "48 bits  ms timestamp", my: "48 bit   ms timestamp" },
          { en: "74 bits  random", my: "74 bit   random" },
          {
            en: "sortable, no machine ids",
            my: "စီလို့ရ၊ စက် id မလို",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "A newer standard combines both ideas: **UUID v7** starts with a millisecond timestamp and fills the rest with random bits. It's sortable like Snowflake, needs no machine numbers like v4, and fits any UUID column. ULID is a similar format. For a new system it's a good default.",
          "One more rule: be careful **showing internal IDs** to the public. /orders/20417 tells a competitor how many orders you take, and invites people to try /orders/20418. Use a random public ID in URLs, or check access on every request.",
        ],
        my: [
          "စံအသစ်တစ်ခုက အယူအဆ နှစ်ခုလုံးကို ပေါင်းထားတယ် — **UUID v7** က millisecond timestamp နဲ့ စပြီး ကျန်တာကို random bit နဲ့ ဖြည့်တယ်။ Snowflake လို စီလို့ရတယ်၊ v4 လို စက်နံပါတ် မလိုဘူး၊ UUID column တိုင်းမှာ ဆံ့တယ်။ ULID က ဆင်တူ format။ System အသစ်အတွက် ကောင်းတဲ့ default ပဲ။",
          "နောက်ထပ် စည်းမျဉ်း တစ်ခု — **internal ID တွေကို အများကို ပြတာ** သတိထားပါ။ /orders/20417 က ပြိုင်ဘက်ကို order ဘယ်လောက် ရလဲ ပြောပြတယ်၊ /orders/20418 ကို စမ်းခေါ်ဖို့လည်း ဖိတ်ခေါ်နေသလိုပဲ။ URL မှာ random public ID သုံးပါ၊ ဒါမှမဟုတ် request တိုင်းမှာ access ကို စစ်ပါ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Pick by need: 64-bit Snowflake when size matters, UUID v7 for simplicity, v4 when IDs must reveal nothing, even the time.",
        my: "လိုအပ်ချက်နဲ့ ရွေးပါ — size အရေးကြီးရင် 64-bit Snowflake၊ ရိုးရှင်းချင်ရင် UUID v7၊ ID က ဘာမှ (အချိန်တောင်) မဖော်ပြရရင် v4။",
      },
    },
    {
      kind: "recap",
      title: { en: "Unique IDs", my: "Unique ID များ" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(0, 8, 0),
      sceneState: { visible: [...sharded], mode: "localid", extras: crowd },
      body: {
        en: [
          "Unique without asking one place every time:",
          {
            list: [
              "**Auto-increment** needs one counter; split the data and counters collide.",
              "**UUID v4**: random, made anywhere, never clashes, but 16 bytes and scattered B-tree inserts.",
              "**ID blocks**: one central source handing out ranges; short IDs, with gaps.",
              "**Snowflake**: time + machine + counter in 64 bits, sortable; guard against clocks going backwards and duplicate machine numbers.",
              "**UUID v7** is a sortable UUID and a good default. Don't expose guessable IDs in public URLs.",
            ],
          },
        ],
        my: [
          "နေရာတစ်ခုတည်းကို အကြိမ်တိုင်း မမေးဘဲ unique ဖြစ်အောင် —",
          {
            list: [
              "**Auto-increment** က counter တစ်ခုတည်း လိုတယ်၊ data ခွဲလိုက်ရင် counter တွေ တိုက်ကုန်တယ်။",
              "**UUID v4** — random၊ ဘယ်မှာမဆို ထုတ်၊ ဘယ်တော့မှ မတိုက်၊ ဒါပေမဲ့ 16 byte နဲ့ B-tree insert တွေ ပြန့်ကျဲ။",
              "**ID block** — source တစ်ခုက range ခွဲပေး၊ ID တိုတို၊ ကွက်လပ်တွေနဲ့။",
              "**Snowflake** — 64 bit ထဲမှာ အချိန် + စက် + counter၊ စီလို့ရ၊ နာရီ နောက်ပြန်သွားတာနဲ့ စက်နံပါတ် ထပ်တာကို ကာကွယ်။",
              "**UUID v7** က စီလို့ရတဲ့ UUID ပဲ၊ ကောင်းတဲ့ default။ ခန့်မှန်းလို့ရတဲ့ ID တွေကို public URL မှာ မပြပါနဲ့။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: 'Next: CAP & Consistency. Copies on many machines can disagree. What does "consistent" promise, and what does it cost when the network breaks?',
        my: 'နောက်တစ်ခု — CAP & Consistency။ စက်အများကြီးပေါ်က copy တွေ သဘောမတူ ဖြစ်နိုင်တယ်။ "Consistent" က ဘာကို ကတိပေးလဲ၊ network ပြတ်ရင် ဘာပေးရလဲ?',
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Why does a single auto-increment counter break when data is split across shards?",
        my: "Data ကို shard တွေ ခွဲလိုက်ရင် auto-increment counter တစ်ခုက ဘာလို့ ပျက်လဲ?",
      },
      choices: [
        { en: "Counters only go to 100", my: "Counter က 100 အထိပဲ" },
        {
          en: "Each shard counts on its own, so IDs collide",
          my: "Shard တစ်ခုချင်း ကိုယ့်ဘာသာ ရေတွက်တော့ ID တွေ ထပ်တယ်",
        },
        { en: "Shards can't store numbers", my: "Shard တွေ number မသိမ်းနိုင်" },
        { en: "It doesn't break", my: "မပျက်ဘူး" },
      ],
      answer: 1,
      why: {
        en: "Two shards both hand out 1, 2, 3… Unique IDs need a scheme that works without one shared counter.",
        my: "Shard နှစ်ခုလုံး 1, 2, 3… ပေးကြတယ်။ Unique ID တွေက shared counter တစ်ခုမပါဘဲ အလုပ်လုပ်တဲ့ နည်း လိုတယ်။",
      },
    },
    {
      prompt: {
        en: "What's the main cost of random UUID v4 primary keys in a B-tree?",
        my: "B-tree ထဲမှာ random UUID v4 primary key ရဲ့ အဓိက ကုန်ကျမှု ဘာလဲ?",
      },
      choices: [
        { en: "They clash often", my: "ခဏခဏ ထပ်တယ်" },
        { en: "They can't be generated offline", my: "Offline ထုတ်လို့ မရ" },
        {
          en: "16 bytes each, and inserts land all over the index",
          my: "တစ်ခုကို 16 byte၊ insert တွေက index တစ်ခုလုံး ပြန့်ကျ",
        },
        { en: "They're sortable by time", my: "အချိန်နဲ့ စီလို့ရ" },
      ],
      answer: 2,
      why: {
        en: "Random keys scatter writes across the B-tree's pages. Time-ordered IDs like UUID v7 append near the end instead.",
        my: "Random key တွေက write တွေကို B-tree page တွေ တစ်လျှောက် ပြန့်စေတယ်။ UUID v7 လို အချိန်အစဉ် ID တွေက အဆုံးနားမှာ append လုပ်တယ်။",
      },
    },
    {
      prompt: {
        en: "A Snowflake-style generator's clock jumps backwards by 2 seconds. What's the risk?",
        my: "Snowflake ပုံစံ generator ရဲ့ နာရီ 2 စက္ကန့် နောက်ပြန် ခုန်သွားတယ်။ အန္တရာယ် ဘာလဲ?",
      },
      choices: [
        {
          en: "Duplicate IDs, unless it waits for the clock to catch up",
          my: "နာရီ မမီမချင်း မစောင့်ရင် ID ထပ်",
        },
        { en: "IDs get longer", my: "ID တွေ ပိုရှည်" },
        { en: "Nothing", my: "ဘာမှ မဖြစ်" },
        { en: "The database deletes rows", my: "Database က row တွေ ဖျက်" },
      ],
      answer: 0,
      why: {
        en: "Time is part of the ID, so a repeated timestamp with the same machine and counter repeats the ID. Refuse or wait.",
        my: "အချိန်က ID ရဲ့ အစိတ်အပိုင်း ဖြစ်တော့ machine နဲ့ counter တူပြီး timestamp ထပ်ရင် ID ထပ်တယ်။ ငြင်း ဒါမှမဟုတ် စောင့်။",
      },
    },
  ],
} satisfies LessonInput;
