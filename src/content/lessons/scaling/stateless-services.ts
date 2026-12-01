import type { LessonInput } from "@/lib/content/schema";

/**
 * Stateless Services: three servers behind a balancer, and the state that
 * stops them being interchangeable. Sessions move to a shared store (or into
 * signed tokens), files move to object storage, and then any server can be
 * replaced at any time. Burmese is natural spoken-tech Burmese; the owner
 * reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(errors: number, p95: number, servers: number): Metrics {
  return [
    {
      id: "errors",
      value: errors,
      unit: "%",
      health: errors === 0 ? "ok" : "bad",
    },
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 200 ? "ok" : "warn",
    },
    { id: "servers", value: servers },
  ];
}

const servers = ["users", "lb", "app", "app2", "app3"] as const;
const withStore = [...servers, "cache"] as const;
const everything = [...servers, "cache", "blob"] as const;
const crowd = { users: 40000 };

export default {
  slug: "stateless-services",
  section: "scaling",
  order: 3,
  minutes: 10,
  level: "beginner",
  title: { en: "Stateless Services", my: "Stateless Service များ" },
  summary: {
    en: "Make every server interchangeable: keep sessions and files outside them, so any server can take any request and any server can disappear.",
    my: "Server တိုင်းကို အလဲအလှယ် လုပ်လို့ရအောင် လုပ်မယ် — session နဲ့ file တွေကို server အပြင်မှာ ထားပြီး ဘယ် server မဆို ဘယ် request ကိုမဆို ယူနိုင်၊ ဘယ် server မဆို ပျောက်သွားလို့ ရအောင်။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What counts as state on a server",
      my: "Server ပေါ်မှာ ဘာတွေက state ဖြစ်လဲ",
    },
    {
      unlockAtStep: 3,
      en: "Moving sessions to a shared store",
      my: "Session ကို shared store ဆီ ရွှေ့နည်း",
    },
    {
      unlockAtStep: 4,
      en: "Signed tokens and their trade-offs",
      my: "Signed token နဲ့ သူ့ရဲ့ trade-off",
    },
    {
      unlockAtStep: 6,
      en: "Keeping files in object storage",
      my: "File တွေကို object storage မှာ ထားနည်း",
    },
    {
      unlockAtStep: 7,
      en: "What a stateless server may still keep",
      my: "Stateless server က ဘာတွေ ထားလို့ ရသေးလဲ",
    },
  ],
  scene: {
    nodes: ["users", "lb", "app", "app2", "app3", "cache", "blob"],
    layout: {
      users: { x: 100, y: 322 },
      lb: { x: 205, y: 210 },
      app: { x: 345, y: 95 },
      app2: { x: 345, y: 205, tag: { x: 108, y: -32 } },
      app3: { x: 345, y: 315 },
      cache: { x: 535, y: 120 },
      blob: { x: 540, y: 290 },
    },
    // The session store and storage fill the right side.
    panel: "top-left",
    names: {
      cache: { en: "Session store", my: "Session store" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Logged out at random", my: "ကျပန်း logout ဖြစ်နေ" },
      short: { en: "Lost sessions", my: "Session ပျောက်" },
      metrics: tiles(66, 80, 3),
      sceneState: { visible: [...servers], mode: "lostsession", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "sessions live in this memory",
          my: "session တွေ ဒီ memory ထဲမှာ",
        },
        {
          anchor: "app2",
          tone: "bad",
          en: "401: who are you?",
          my: "401: မင်းက ဘယ်သူလဲ?",
        },
      ],
      body: {
        en: [
          "The shop now has three servers behind a load balancer. Customers log in on server 1, which saves their session **in its own memory**. Their next click goes to server 2, which has never seen them: **401, please log in**.",
          "Two clicks in three land on a server that doesn't know the user. Customers log in again and again, and carts vanish. The servers are only interchangeable on paper.",
        ],
        my: [
          "ဆိုင်မှာ load balancer နောက်က server သုံးလုံး ရှိနေပြီ။ Customer က server 1 မှာ login ဝင်တယ်၊ server 1 က session ကို **ကိုယ့် memory ထဲမှာ** သိမ်းထားတယ်။ နောက် click က server 2 ကို ရောက်သွားတယ်၊ server 2 က အဲ့ user ကို တစ်ခါမှ မမြင်ဖူးဘူး — **401၊ login ဝင်ပါ**။",
          "Click သုံးခုမှာ နှစ်ခုက user ကို မသိတဲ့ server ဆီ ရောက်တယ်။ Customer တွေ login ထပ်ခါထပ်ခါ ဝင်ရတယ်၊ cart တွေ ပျောက်ကုန်တယ်။ Server တွေက စာရွက်ပေါ်မှာပဲ အလဲအလှယ် လုပ်လို့ရတာ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "This bug hides on a laptop with one server and appears the day you add a second. Test with at least two instances.",
        my: "ဒီ bug က server တစ်လုံးတည်းရှိတဲ့ laptop ပေါ်မှာ ပုန်းနေပြီး ဒုတိယ server ထည့်တဲ့နေ့မှ ပေါ်လာတတ်တယ်။ Instance အနည်းဆုံး နှစ်ခုနဲ့ test လုပ်ပါ။",
      },
    },
    {
      kind: "insight",
      title: { en: "Where state hides", my: "State ဘယ်မှာ ပုန်းနေလဲ" },
      short: { en: "State", my: "State" },
      metrics: tiles(66, 80, 3),
      sceneState: { visible: [...servers], mode: "lostsession", extras: crowd },
      panel: {
        title: { en: "STATE ON A SERVER", my: "SERVER ပေါ်က STATE" },
        lines: [
          { en: "login sessions in memory", my: "memory ထဲက login session" },
          { en: "uploads on local disk", my: "local disk ပေါ်က upload" },
          {
            en: "counters, carts, rate limits",
            my: "counter၊ cart၊ rate limit",
          },
          {
            en: "cron jobs on 'the' server",
            my: "server 'တစ်လုံး' ပေါ်က cron job",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**State** is anything a server remembers between requests that a later request depends on. Sessions are the obvious case. Files saved to local disk, counters kept in memory, and the nightly job that only runs on one machine are all state too.",
          "A **stateless** service keeps none of it. Each request carries, or fetches from a shared place, everything needed to answer it. Then the server's memory is just a scratchpad, and losing it loses nothing.",
        ],
        my: [
          "**State** ဆိုတာ request တွေကြားမှာ server က မှတ်ထားပြီး နောက် request က အဲ့ဒါကို မှီခိုနေရတဲ့ အရာမှန်သမျှပဲ။ Session က သိသာတဲ့ ဥပမာ။ Local disk ပေါ် သိမ်းထားတဲ့ file၊ memory ထဲမှာ ထားတဲ့ counter၊ စက်တစ်လုံးပေါ်မှာပဲ run တဲ့ ညဘက် job — အဲ့ဒါတွေ အားလုံးလည်း state ပဲ။",
          "**Stateless** service က အဲ့ဒါတွေ တစ်ခုမှ မထားဘူး။ Request တစ်ခုချင်းက ဖြေဖို့ လိုတာ အကုန်လုံးကို ကိုယ်တိုင် သယ်လာတယ်၊ ဒါမှမဟုတ် shared နေရာကနေ ယူတယ်။ ဒါဆို server ရဲ့ memory က စာရွက်ကြမ်းလောက်ပဲ ဖြစ်သွားပြီး ပျောက်သွားလည်း ဘာမှ မဆုံးရှုံးဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Stateless doesn't mean the system has no state. It means the state lives in services built to hold it, like databases and stores, not in the app servers.",
        my: "Stateless ဆိုတာ system မှာ state မရှိဘူးလို့ မဆိုလိုဘူး။ State ကို app server ထဲမှာ မထားဘဲ database၊ store လို သိမ်းဖို့ လုပ်ထားတဲ့ service တွေမှာ ထားတယ်လို့ ဆိုလိုတာ။",
      },
    },
    {
      kind: "solution",
      title: {
        en: "A shared session store",
        my: "မျှသုံး session store",
      },
      short: { en: "Session store", my: "Session store" },
      metrics: tiles(0, 82, 3),
      sceneState: {
        visible: [...withStore],
        mode: "sessionstore",
        extras: crowd,
      },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "~1 ms lookup",
          my: "~1 ms နဲ့ ရှာ",
        },
      ],
      body: {
        en: [
          "Move sessions into a **shared session store**, usually an in-memory key-value store like Redis. The cookie now holds only a random session ID. Whichever server gets the request looks the ID up, about a millisecond away, and knows the user.",
          "Errors drop to zero. Latency rises by a couple of milliseconds, a fair price. Sessions also survive restarts and deploys now, because they no longer live in a server process.",
        ],
        my: [
          "Session တွေကို **မျှသုံး session store** ထဲ ရွှေ့လိုက် — များသောအားဖြင့် Redis လို in-memory key-value store။ Cookie ထဲမှာ random session ID တစ်ခုပဲ ပါတော့တယ်။ Request ရတဲ့ server က ဘယ်ဟာပဲဖြစ်ဖြစ် ID ကို ရှာလိုက်တယ် (millisecond တစ်ခုလောက်)၊ user ကို သိသွားပြီ။",
          "Error သုည ဖြစ်သွားတယ်။ Latency က millisecond နှစ်ခုလောက် တက်တယ်၊ တန်တဲ့ ဈေးပဲ။ Session တွေက server process ထဲမှာ မနေတော့တဲ့အတွက် restart နဲ့ deploy တွေကိုလည်း ကျော်ဖြတ်နိုင်ပြီ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "The session store is now shared by everything, so give it a replica. If it goes down, everyone is logged out at once.",
        my: "Session store ကို အားလုံး မျှသုံးနေပြီ၊ ဒါကြောင့် replica တစ်ခု ထားပေးပါ။ အဲ့ဒါ ကျသွားရင် လူတိုင်း တစ်ပြိုင်နက် logout ဖြစ်မယ်။",
      },
      changes: [
        { sign: "+", en: "Session store", my: "Session store" },
        {
          sign: "~",
          en: "Cookie holds only a session ID",
          my: "Cookie ထဲမှာ session ID ပဲ ပါ",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Or let the client carry it",
        my: "ဒါမှမဟုတ် client ကို သယ်ခိုင်း",
      },
      short: { en: "Tokens", my: "Token" },
      metrics: tiles(0, 80, 3),
      sceneState: { visible: [...servers], mode: "tokens", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "good",
          en: "check signature, no lookup",
          my: "signature စစ်၊ ရှာစရာ မလို",
        },
      ],
      panel: {
        title: { en: "SIGNED TOKEN", my: "SIGNED TOKEN" },
        lines: [
          { en: "user: 4821  role: customer" },
          { en: "expires: 15 min", my: "သက်တမ်း: ၁၅ မိနစ်" },
          {
            en: "signature: only servers can make",
            my: "signature: server ပဲ ထုတ်နိုင်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Another option: put the session data itself in a **signed token** (often a JWT) that the client sends with every request. Servers check the signature with a shared secret key. If it's valid, they trust the contents. No store and no lookup.",
          "The catch: you **can't easily take a token back**. A stolen token works until it expires, so keep it short-lived (minutes) and refresh it. Tokens also grow with every field you add, and they travel with every request.",
        ],
        my: [
          "နောက်ထပ် ရွေးစရာ — session data ကိုယ်တိုင်ကို **signed token** (များသောအားဖြင့် JWT) ထဲ ထည့်ပြီး client က request တိုင်းမှာ ပို့တယ်။ Server တွေက shared secret key နဲ့ signature ကို စစ်တယ်။ မှန်ရင် ထဲက အကြောင်းအရာကို ယုံတယ်။ Store လည်း မလို၊ ရှာစရာလည်း မလို။",
          "ပြဿနာက — token ကို **ပြန်ရုပ်သိမ်းဖို့ မလွယ်ဘူး**။ ခိုးခံရတဲ့ token က သက်တမ်းကုန်တဲ့အထိ အလုပ်လုပ်နေမယ်၊ ဒါကြောင့် သက်တမ်း တိုတို (မိနစ်ပိုင်း) ထားပြီး refresh လုပ်ပါ။ Field ထည့်လေ token ကြီးလေ ဖြစ်ပြီး request တိုင်းနဲ့ အတူ သွားနေရတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "A common mix: a short-lived token for each request, plus a refresh token checked against a store, so logging out or banning a user still works.",
        my: "အသုံးများတဲ့ ပေါင်းစပ်နည်း — request တိုင်းအတွက် သက်တမ်းတို token၊ store နဲ့ စစ်တဲ့ refresh token တစ်ခု၊ ဒါမှ logout လုပ်တာ၊ user ကို ban တာ ဆက်အလုပ်လုပ်မယ်။",
      },
    },
    {
      kind: "problem",
      title: { en: "Files on one disk", my: "Disk တစ်ခုတည်းပေါ်က file" },
      short: { en: "Local files", my: "Local file" },
      metrics: tiles(53, 80, 3),
      sceneState: { visible: [...servers], mode: "localfile", extras: crowd },
      tags: [
        {
          anchor: "app2",
          tone: "bad",
          en: "avatar.jpg saved here only",
          my: "avatar.jpg ဒီမှာပဲ သိမ်း",
        },
      ],
      body: {
        en: [
          "Sessions are fixed, but a seller uploads a product photo. The request lands on server 2, which saves it to **its own disk**. The next page view asks server 1 for the photo: **404**. It only exists on server 2.",
          "Local disk is state too, and worse than memory: it outlives restarts, so the problem looks random for weeks. And when server 2 is replaced, the photos are gone for good.",
        ],
        my: [
          "Session ကိစ္စ ပြီးပြီ၊ ဒါပေမဲ့ seller တစ်ယောက်က product ဓာတ်ပုံ upload လုပ်တယ်။ Request က server 2 ကို ရောက်ပြီး **သူ့ disk ပေါ်မှာ** သိမ်းလိုက်တယ်။ နောက် page view က server 1 ဆီ ဓာတ်ပုံ တောင်းတယ် — **404**။ Server 2 ပေါ်မှာပဲ ရှိတာကိုး။",
          "Local disk လည်း state ပဲ၊ memory ထက် ဆိုးသေးတယ် — restart လုပ်လည်း ကျန်နေတော့ ပြဿနာက ရက်သတ္တပတ်တွေကြာ ကျပန်းလို ဖြစ်နေတယ်။ Server 2 ကို အစားထိုးလိုက်တဲ့နေ့ ဓာတ်ပုံတွေ အပြီးပျောက်သွားမယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Treat a server's disk as temporary scratch space: fine for a file being processed, never for a file someone will ask for later.",
        my: "Server ရဲ့ disk ကို ယာယီ scratch နေရာလို သဘောထားပါ — process လုပ်နေတဲ့ file အတွက် ရတယ်၊ နောက်မှ တစ်ယောက်ယောက် တောင်းမယ့် file အတွက် ဘယ်တော့မှ မသုံးရဘူး။",
      },
    },
    {
      kind: "solution",
      title: {
        en: "Object storage for files",
        my: "File အတွက် object storage",
      },
      short: { en: "Shared files", my: "Shared file" },
      metrics: tiles(0, 95, 3),
      sceneState: {
        visible: [...everything],
        mode: "sharedfiles",
        extras: crowd,
      },
      tags: [
        {
          anchor: "blob",
          tone: "good",
          en: "every server sees every file",
          my: "server တိုင်း file တိုင်း မြင်",
        },
      ],
      body: {
        en: [
          "Uploads go to **object storage** instead: a service that stores files under a name and keeps several copies of each. Any server can write a file there and any server can read it back. The database just records where each file lives.",
          "Better still, browsers can fetch images straight from storage or a CDN, so the app servers don't carry the bytes at all. The Files & Media lesson goes further.",
        ],
        my: [
          "Upload တွေကို **object storage** ဆီ ပို့လိုက် — file တွေကို နာမည်နဲ့ သိမ်းပြီး တစ်ခုချင်းစီကို copy အများကြီး ထားပေးတဲ့ service။ ဘယ် server မဆို အဲ့ဒီမှာ ရေးလို့ရ၊ ဘယ် server မဆို ပြန်ဖတ်လို့ရတယ်။ File တစ်ခုချင်း ဘယ်မှာ ရှိလဲ ဆိုတာကိုပဲ database က မှတ်ထားတယ်။",
          "ဒီထက်ပိုကောင်းတာက browser တွေက ပုံတွေကို storage ဒါမှမဟုတ် CDN ကနေ တိုက်ရိုက် ယူနိုင်တယ်၊ ဒါဆို app server တွေ byte တွေကို လုံးဝ မသယ်ရတော့ဘူး။ Files & Media lesson မှာ ဆက်လေ့လာမယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Name files by a unique ID, not the uploaded name. Two users both uploading photo.jpg must not overwrite each other.",
        my: "File ကို upload လုပ်တဲ့ နာမည်နဲ့ မဟုတ်ဘဲ unique ID နဲ့ နာမည်ပေးပါ။ User နှစ်ယောက်စလုံး photo.jpg upload လုပ်ရင် တစ်ခုကို တစ်ခု overwrite မဖြစ်ရဘူး။",
      },
      changes: [
        {
          sign: "+",
          en: "Object storage for uploads",
          my: "Upload အတွက် object storage",
        },
        {
          sign: "-",
          en: "Files on server disks",
          my: "Server disk ပေါ်က file",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "What a server may keep",
        my: "Server က ဘာတွေ ထားလို့ရလဲ",
      },
      short: { en: "Allowed", my: "ထားလို့ရတာ" },
      metrics: tiles(0, 82, 3),
      sceneState: {
        visible: [...everything],
        mode: "sessionstore",
        extras: crowd,
      },
      panel: {
        title: { en: "FINE TO KEEP", my: "ထားလို့ ရတာ" },
        lines: [
          {
            en: "local cache of shared data",
            my: "shared data ရဲ့ local cache",
          },
          {
            en: "database connection pool",
            my: "database connection pool",
          },
          { en: "config loaded at start", my: "စတုန်းက load လုပ်ထားတဲ့ config" },
          {
            en: "lost → slower, never wrong",
            my: "ပျောက် → နှေးမယ်၊ မမှားဘူး",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Stateless doesn't mean a server keeps nothing in memory. It may keep anything it can **rebuild**: a local cache of product data, a pool of database connections, settings loaded at startup.",
          'The test is simple: if this server vanished right now, what would be lost? If the answer is "some speed until it warms up", that\'s fine. If the answer is "a user\'s cart" or "a file", that data belongs somewhere shared.',
        ],
        my: [
          "Stateless ဆိုတာ server က memory ထဲမှာ ဘာမှ မထားဘူးလို့ မဆိုလိုဘူး။ **ပြန်တည်ဆောက်လို့ ရတဲ့** အရာမှန်သမျှ ထားလို့ရတယ် — product data ရဲ့ local cache၊ database connection pool၊ စတုန်းက load လုပ်ထားတဲ့ setting တွေ။",
          'စစ်နည်းက ရိုးရှင်းတယ် — ဒီ server အခုချက်ချင်း ပျောက်သွားရင် ဘာဆုံးရှုံးမလဲ? အဖြေက "warm up မဖြစ်ခင်ခဏ နည်းနည်း နှေးမယ်" ဆိုရင် ရတယ်။ အဖြေက "user ရဲ့ cart" ဒါမှမဟုတ် "file တစ်ခု" ဆိုရင် အဲ့ data က shared နေရာမှာ ရှိသင့်တယ်။',
        ],
      },
      callout: {
        kind: "key",
        en: "Losing a stateless server costs speed, never correctness. That's the whole definition in one line.",
        my: "Stateless server တစ်လုံး ပျောက်ရင် အမြန်နှုန်းပဲ ဆုံးရှုံးတယ်၊ မှန်ကန်မှု ဘယ်တော့မှ မဆုံးရှုံးဘူး။ Definition တစ်ခုလုံးက ဒီတစ်ကြောင်းပဲ။",
      },
    },
    {
      kind: "insight",
      title: {
        en: "Any server, any time",
        my: "ဘယ် server မဆို၊ ဘယ်အချိန်မဆို",
      },
      short: { en: "The payoff", my: "ရလဒ်" },
      metrics: tiles(0, 84, 2),
      sceneState: {
        visible: [...everything],
        mode: "sessionstore",
        down: ["app2"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "app2",
          tone: "note",
          en: "replaced during deploy",
          my: "deploy အတွင်း အစားထိုးနေ",
        },
      ],
      body: {
        en: [
          "Now the payoff. Server 2 is being replaced by a new version, and nobody notices: its users' next requests go to servers 1 and 3, which read the same sessions and files. **No sessions are lost and no files go missing.**",
          "The same property makes **autoscaling** safe: add servers in the evening peak, remove them at night, and replace a sick one instead of debugging it at 3 am.",
        ],
        my: [
          "အခု အကျိုးကျေးဇူးကို မြင်ရပြီ။ Server 2 ကို version အသစ်နဲ့ အစားထိုးနေတယ်၊ ဘယ်သူမှ မသိဘူး — သူ့ user တွေရဲ့ နောက် request တွေက session နဲ့ file တူတူကို ဖတ်တဲ့ server 1 နဲ့ 3 ဆီ သွားတယ်။ **Session မပျောက်၊ file မပျောက်။**",
          "ဒီ ဂုဏ်သတ္တိကြောင့်ပဲ **autoscaling** က လုံခြုံတယ် — ညနေ peak မှာ server ထည့်၊ ညဘက် ဖြုတ်၊ နေမကောင်းတဲ့ server ကို မနက် ၃ နာရီမှာ debug လုပ်မယ့်အစား အစားထိုးလိုက်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Cattle, not pets: stateless servers get numbers, not names. When one is sick, you replace it.",
        my: "Pet မဟုတ်ဘဲ cattle — stateless server တွေကို နာမည် မပေးဘဲ နံပါတ်ပဲ ပေးတယ်။ တစ်လုံး နေမကောင်းရင် အစားထိုးလိုက်တယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Server 2 replaced, no sessions lost",
          my: "Server 2 အစားထိုး၊ session မပျောက်",
        },
      ],
    },
    {
      kind: "recap",
      title: { en: "Stateless services", my: "Stateless service များ" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(0, 82, 3),
      sceneState: {
        visible: [...everything],
        mode: "sessionstore",
        extras: crowd,
      },
      body: {
        en: [
          "Keep the data out of the servers, and the servers become easy:",
          {
            list: [
              "**State** is anything a server remembers that a later request depends on: sessions, local files, counters, jobs that run on one box.",
              "Put sessions in a **shared store**, or in short-lived **signed tokens** with a refresh step you can revoke.",
              "Put files in **object storage**, named by unique IDs.",
              "Servers may keep what they can **rebuild**: caches, connection pools, config.",
              "Then any server can take any request, and any server can be **replaced, added or removed** at any time.",
            ],
          },
        ],
        my: [
          "Data ကို server အပြင်မှာ ထားလိုက်ရင် server တွေက ကိုင်ရ လွယ်သွားတယ် —",
          {
            list: [
              "**State** ဆိုတာ server က မှတ်ထားပြီး နောက် request က မှီခိုနေရတဲ့ အရာ — session၊ local file၊ counter၊ စက်တစ်လုံးပေါ်မှာပဲ run တဲ့ job။",
              "Session ကို **shared store** ထဲ ထား၊ ဒါမှမဟုတ် ရုပ်သိမ်းလို့ရတဲ့ refresh အဆင့်နဲ့ သက်တမ်းတို **signed token** ထဲ ထား။",
              "File ကို unique ID နဲ့ နာမည်ပေးပြီး **object storage** ထဲ ထား။",
              "Server က **ပြန်တည်ဆောက်လို့ရတာ** ထားလို့ရတယ် — cache၊ connection pool၊ config။",
              "ဒါဆို ဘယ် server မဆို ဘယ် request ကိုမဆို ယူနိုင်ပြီး ဘယ် server မဆို ဘယ်အချိန်မဆို **အစားထိုး၊ ထည့်၊ ဖြုတ်** လို့ရတယ်။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Caching. Now that the servers are interchangeable, take load off the database they all share.",
        my: "နောက်တစ်ခု — Caching။ Server တွေ အလဲအလှယ် လုပ်လို့ရပြီဆိုတော့ သူတို့ အားလုံး မျှသုံးနေတဲ့ database ရဲ့ load ကို လျှော့မယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Users get logged out whenever the balancer sends them to a different server. Why?",
        my: "Balancer က တခြား server ဆီ ပို့တိုင်း user တွေ logout ဖြစ်သွားတယ်။ ဘာကြောင့်လဲ?",
      },
      choices: [
        { en: "Too many cookies", my: "Cookie များလွန်းလို့" },
        { en: "The database is down", my: "Database ကျနေလို့" },
        { en: "TLS expired", my: "TLS သက်တမ်းကုန်လို့" },
        {
          en: "Sessions live in one server's memory",
          my: "Session တွေက server တစ်လုံးရဲ့ memory ထဲ နေလို့",
        },
      ],
      answer: 3,
      why: {
        en: "State kept on one server is invisible to the others. Move sessions to a shared store or signed tokens.",
        my: "Server တစ်လုံးပေါ်က state ကို တခြားတွေ မမြင်ရဘူး။ Session တွေကို shared store ဒါမှမဟုတ် signed token ဆီ ရွှေ့ပါ။",
      },
    },
    {
      prompt: {
        en: "Where should uploaded files go so any server can serve them?",
        my: "ဘယ် server ကမဆို ပေးနိုင်အောင် upload လုပ်တဲ့ file တွေ ဘယ်မှာ ထားသင့်လဲ?",
      },
      choices: [
        { en: "The server's local disk", my: "Server ရဲ့ local disk" },
        { en: "In a cookie", my: "Cookie ထဲ" },
        {
          en: "Object storage, named by unique IDs",
          my: "Unique ID နဲ့ နာမည်ပေးထားတဲ့ object storage",
        },
        { en: "In the load balancer", my: "Load balancer ထဲ" },
      ],
      answer: 2,
      why: {
        en: "Local files vanish with the server and can't be seen by others. Object storage is shared and durable.",
        my: "Local file တွေ server နဲ့အတူ ပျောက်ပြီး တခြားတွေ မမြင်ရဘူး။ Object storage က မျှသုံးလို့ရပြီး ကြာရှည်ခံတယ်။",
      },
    },
    {
      prompt: {
        en: "Which of these may a stateless server still keep locally?",
        my: "Stateless server က ဒါတွေထဲက ဘာကို local မှာ ထားလို့ ရသေးလဲ?",
      },
      choices: [
        { en: "A cache it can rebuild", my: "ပြန်တည်ဆောက်လို့ရတဲ့ cache" },
        {
          en: "The only copy of a shopping cart",
          my: "Shopping cart ရဲ့ တစ်ခုတည်းသော copy",
        },
        { en: "Uploaded photos", my: "Upload လုပ်ထားတဲ့ ဓာတ်ပုံ" },
        { en: "Login sessions", my: "Login session" },
      ],
      answer: 0,
      why: {
        en: "Anything the server can rebuild is fine: caches, connection pools, config. Anything a later request depends on is not.",
        my: "Server ပြန်တည်ဆောက်နိုင်တာ ဘာမဆို ရတယ် — cache၊ connection pool၊ config။ နောက် request က မှီခိုတာ ဆိုရင် မရဘူး။",
      },
    },
  ],
} satisfies LessonInput;
