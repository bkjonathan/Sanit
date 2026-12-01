import type { LessonInput } from "@/lib/content/schema";

/**
 * Napkin Math: sizing a photo-sharing app for 10 million daily users before
 * building it. Each step works out one estimate; the tiles read "?" until then.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 *
 * Numbers used throughout (1 day ≈ 100,000 s):
 *   requests: 10 M × 50 = 500 M/day → 5,000/s average → 10,000/s peak
 *   servers:  10,000 ÷ (1,000 × 70 %) ≈ 15
 *   storage:  1 M photos/day × 2 MB = 2 TB/day → ~730 TB/year (× 3 copies ≈ 2 PB)
 *   views:    100 × 200 KB × 10 M = 200 TB/day → 2 GB/s = 16 Gbps → ~32 Gbps peak
 */

type Metrics = LessonInput["steps"][number]["metrics"];

/** Peak requests, app servers, photos per year, peak bandwidth: "?" until estimated. */
function estimates(
  rps?: number,
  servers?: number,
  tb?: number,
  gbps?: number,
): Metrics {
  const est = (
    id: "peakRps" | "servers" | "storageYear" | "bandwidth",
    value: number | undefined,
    unit?: string,
  ): Metrics[number] =>
    value === undefined ? { id, value: "unknown" } : { id, value, unit };
  return [
    est("peakRps", rps, "req/s"),
    est("servers", servers),
    est("storageYear", tb, "TB"),
    est("bandwidth", gbps, "Gbps"),
  ];
}

const all = estimates(10000, 15, 730, 32);
const api = ["users", "app", "db"] as const;
const everything = ["users", "app", "db", "cdn", "blob"] as const;
const crowd = { users: 10000000 };
const fleet = { users: 10000000, servers: 15 };

export default {
  slug: "napkin-math",
  section: "foundations",
  order: 3,
  minutes: 12,
  level: "beginner",
  title: { en: "Napkin Math", my: "Napkin Math — အကြမ်းဖျင်း တွက်နည်း" },
  summary: {
    en: "Size a system in ten minutes of rough arithmetic: requests per second, servers, storage and bandwidth.",
    my: "အကြမ်းဖျင်း တွက်တာ ဆယ်မိနစ်လောက်နဲ့ system တစ်ခုရဲ့ အရွယ်အစားကို ခန့်မှန်းမယ် — တစ်စက္ကန့် request၊ server၊ storage နဲ့ bandwidth။",
  },
  learn: [
    {
      unlockAtStep: 1,
      en: "What napkin math is for",
      my: "Napkin math ဘာအတွက်လဲ",
    },
    {
      unlockAtStep: 2,
      en: "Turning daily numbers into per-second load",
      my: "တစ်ရက်စာ ဂဏန်းကို တစ်စက္ကန့်စာ ပြောင်းနည်း",
    },
    {
      unlockAtStep: 3,
      en: "A few latency numbers worth remembering",
      my: "မှတ်ထားသင့်တဲ့ latency ဂဏန်း အနည်းငယ်",
    },
    {
      unlockAtStep: 6,
      en: "Estimating servers, storage and bandwidth",
      my: "Server၊ storage နဲ့ bandwidth ခန့်မှန်းနည်း",
    },
    {
      unlockAtStep: 7,
      en: "Why the read:write ratio matters",
      my: "Read:write ratio ဘာလို့ အရေးကြီးလဲ",
    },
    {
      unlockAtStep: 8,
      en: "How to check an estimate",
      my: "Estimate ကို ပြန်စစ်နည်း",
    },
  ],
  scene: {
    nodes: ["users", "app", "db", "cdn", "blob"],
    // API calls along the top, photos along the bottom.
    layout: {
      users: { x: 125, y: 300 },
      app: { x: 300, y: 170 },
      db: { x: 470, y: 215 },
      cdn: { x: 300, y: 355 },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Will one server do?", my: "Server တစ်လုံးနဲ့ လုံလောက်မလား" },
      short: { en: "The question", my: "မေးခွန်း" },
      metrics: estimates(),
      sceneState: { visible: [...api], mode: "browse", extras: crowd },
      panel: {
        title: { en: "ASSUMPTIONS", my: "ယူဆချက်များ" },
        lines: [
          { en: "10 M users a day", my: "တစ်ရက် user သန်း ၁၀" },
          { en: "50 requests each a day", my: "တစ်ယောက် တစ်ရက် request ၅၀" },
          {
            en: "10% post 1 photo a day",
            my: "10% က တစ်ရက် ဓာတ်ပုံ ၁ ပုံ တင်",
          },
          {
            en: "each views ~100 photos a day",
            my: "တစ်ယောက် တစ်ရက် ဓာတ်ပုံ ~၁၀၀ ကြည့်",
          },
        ],
      },
      body: {
        en: [
          "You're planning a photo-sharing app. Marketing expects **10 million daily users** within a year. Before anyone picks a database or draws boxes, someone asks the obvious: will one server do? How much storage? How much bandwidth?",
          "You don't need exact answers. You need **napkin math**: a few minutes of rough arithmetic, written down with its assumptions, that gets each number right to within a factor of a few.",
        ],
        my: [
          "ဓာတ်ပုံ share လုပ်တဲ့ app တစ်ခု စီစဉ်နေတယ်။ Marketing က တစ်နှစ်အတွင်း **တစ်ရက်ကို user သန်း ၁၀** ရောက်မယ်လို့ မျှော်လင့်ထားတယ်။ Database ရွေး၊ box တွေဆွဲ မလုပ်ခင် တစ်ယောက်ယောက်က သိသာတဲ့ မေးခွန်းတွေ မေးလာမယ် — server တစ်လုံးနဲ့ လုံလောက်မလား? Storage ဘယ်လောက်လိုမလဲ? Bandwidth ဘယ်လောက်လိုမလဲ?",
          "အတိအကျ အဖြေ မလိုဘူး။ လိုတာက **napkin math** — ယူဆချက်တွေကို ချရေးပြီး မိနစ်အနည်းငယ်အတွင်း အကြမ်းဖျင်း တွက်တာ။ ဂဏန်းတစ်ခုချင်း အဆ အနည်းငယ်အတွင်း မှန်ရင် လုံလောက်ပြီ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Aim for the right order of magnitude. 4,000 or 6,000 requests a second leads to the same design; 5,000 or 500,000 does not.",
        my: "Order of magnitude (အဆင့်ပမာဏ) မှန်ဖို့ပဲ ရည်ရွယ်ပါ။ တစ်စက္ကန့် request ၄,၀၀၀ ဖြစ်ဖြစ် ၆,၀၀၀ ဖြစ်ဖြစ် design အတူတူပဲ ထွက်မယ်၊ ၅,၀၀၀ နဲ့ ၅၀၀,၀၀၀ ကတော့ မတူဘူး။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "From per day to per second",
        my: "တစ်ရက်စာကနေ တစ်စက္ကန့်စာ",
      },
      short: { en: "Requests/s", my: "Request/s" },
      metrics: estimates(10000),
      sceneState: { visible: [...api], mode: "crowd", extras: crowd },
      panel: {
        title: { en: "PER SECOND", my: "တစ်စက္ကန့်ကို" },
        lines: [
          {
            en: "1 day = 86,400 s ≈ 100,000 s",
            my: "1 ရက် = 86,400 s ≈ 100,000 s",
          },
          {
            en: "10 M × 50 = 500 M requests/day",
            my: "10 M × 50 = တစ်ရက် request 500 M",
          },
          { en: "500 M ÷ 100,000 s = 5,000 /s" },
          {
            en: "peak ≈ 2 × average = 10,000 /s",
            my: "peak ≈ ပျမ်းမျှ × 2 = 10,000 /s",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Start with traffic. A day has 86,400 seconds; call it **100,000**, which makes dividing easy. Ten million users making 50 requests each is 500 million requests a day, or **5,000 per second** on average.",
          "Traffic isn't flat: evenings are busier than 4 am. Plan for a peak of about **twice the average: 10,000 requests/s**.",
        ],
        my: [
          "Traffic ကနေ စမယ်။ တစ်ရက်မှာ 86,400 စက္ကန့် ရှိတယ်၊ စားရလွယ်အောင် **100,000** လို့ပဲ ယူလိုက်။ User သန်း ၁၀ က တစ်ယောက် request ၅၀ စီဆိုရင် တစ်ရက် request သန်း ၅၀၀၊ ပျမ်းမျှ **တစ်စက္ကန့် ၅,၀၀၀**။",
          "Traffic က တစ်နေကုန် အတူတူ မဟုတ်ဘူး — ညနေဘက်က မနက် ၄ နာရီထက် ပိုများတယ်။ Peak ကို **ပျမ်းမျှရဲ့ နှစ်ဆ — တစ်စက္ကန့် request ၁၀,၀၀၀** လောက်နဲ့ စီစဉ်ပါ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Rounding to powers of ten keeps the arithmetic in your head: 10 M × 50 = 500 M, and ÷ 100,000 = 5,000.",
        my: "ဆယ်ရဲ့ ထပ်ကိန်းတွေနဲ့ round လုပ်ရင် ခေါင်းထဲမှာတင် တွက်လို့ရတယ် — 10 M × 50 = 500 M၊ ÷ 100,000 = 5,000။",
      },
      changes: [
        {
          sign: "+",
          en: "Peak: 10,000 requests/s",
          my: "Peak: တစ်စက္ကန့် request ၁၀,၀၀၀",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "Numbers worth knowing", my: "မှတ်ထားသင့်တဲ့ ဂဏန်းများ" },
      short: { en: "Know these", my: "မှတ်ထား" },
      metrics: estimates(10000),
      sceneState: { visible: [...api], mode: "crowd", extras: crowd },
      panel: {
        title: { en: "NUMBERS TO KNOW", my: "မှတ်ထားရမယ့် ဂဏန်းများ" },
        lines: [
          { en: "memory read         ~100 ns" },
          { en: "SSD read            ~100 µs" },
          {
            en: "same data centre    ~0.5 ms",
            my: "data center တစ်ခုထဲ  ~0.5 ms",
          },
          {
            en: "across the world    ~150 ms",
            my: "ကမ္ဘာ့တစ်ဖက်        ~150 ms",
          },
          {
            en: "1 app server     ~1,000 req/s",
            my: "app server 1 လုံး  ~1,000 req/s",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Napkin math runs on a few remembered numbers. Each step down this list is roughly a **thousand times** slower: nanoseconds in memory, microseconds on an SSD, milliseconds across a network.",
          "Add one from the last lesson: a typical app server, with its data cached, handles around **1,000 requests/s**. Your own measurements beat any table, so measure your servers when you can.",
        ],
        my: [
          "Napkin math က မှတ်ထားတဲ့ ဂဏန်း အနည်းငယ်ပေါ်မှာ မူတည်တယ်။ ဒီစာရင်းမှာ တစ်ဆင့်ဆင်းတိုင်း **အဆ တစ်ထောင်လောက်** နှေးတယ် — memory မှာ nanosecond၊ SSD မှာ microsecond၊ network ဖြတ်ရင် millisecond။",
          "ပြီးခဲ့တဲ့ lesson က ဂဏန်းတစ်ခုလည်း ထည့်မှတ်ထား — data ကို cache လုပ်ထားတဲ့ ပုံမှန် app server တစ်လုံးက တစ်စက္ကန့် **request ၁,၀၀၀** လောက် ကိုင်နိုင်တယ်။ ဘယ် table ထက်မဆို ကိုယ်တိုင်တိုင်းထားတဲ့ ဂဏန်းက ပိုကောင်းတယ်၊ ဖြစ်နိုင်ရင် ကိုယ့် server ကို တိုင်းကြည့်ပါ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Memory is about 1,000× faster than an SSD, and an SSD about 1,000× faster than a trip across the world. That gap is why caches and CDNs exist.",
        my: "Memory က SSD ထက် ၁,၀၀၀ ဆလောက် မြန်တယ်၊ SSD က ကမ္ဘာ့တစ်ဖက်ကို သွားတာထက် ၁,၀၀၀ ဆလောက် မြန်တယ်။ Cache နဲ့ CDN တွေ ရှိနေရတဲ့ အကြောင်းရင်းက ဒီကွာဟချက်ပဲ။",
      },
    },
    {
      kind: "technique",
      title: { en: "How many servers?", my: "Server ဘယ်နှလုံး လိုမလဲ" },
      short: { en: "Servers", my: "Server" },
      metrics: estimates(10000, 15),
      sceneState: { visible: [...api], mode: "crowd", extras: fleet },
      panel: {
        title: { en: "APP SERVERS", my: "APP SERVER" },
        lines: [
          {
            en: "1 server ≈ 1,000 req/s",
            my: "server 1 လုံး ≈ 1,000 req/s",
          },
          {
            en: "keep ≤ 70% busy → 700 req/s",
            my: "≤ 70% busy ထား → 700 req/s",
          },
          {
            en: "10,000 ÷ 700 ≈ 15 servers",
            my: "10,000 ÷ 700 ≈ server 15 လုံး",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Divide the peak by what one server can take, but not at 100%: the last lesson showed that a nearly full server is a slow one. At **70% busy**, each server takes about 700 requests/s, so the peak needs 10,000 ÷ 700 ≈ **15 servers**.",
          "So no, one server won't do. The answer also tells you what comes next: 15 servers need a load balancer in front, and they mustn't keep users' data in their own memory, so that any server can take any request.",
        ],
        my: [
          "Peak ကို server တစ်လုံး ခံနိုင်တာနဲ့ စားလိုက်၊ ဒါပေမဲ့ 100% နဲ့တော့ မတွက်ရဘူး — ပြည့်ခါနီး server က နှေးတယ်ဆိုတာ ပြီးခဲ့တဲ့ lesson မှာ မြင်ခဲ့ပြီ။ **70% busy** မှာ server တစ်လုံးက တစ်စက္ကန့် request ၇၀၀ လောက် ယူနိုင်တော့ peak အတွက် 10,000 ÷ 700 ≈ **server ၁၅ လုံး** လိုတယ်။",
          "ဒါကြောင့် — server တစ်လုံးနဲ့ မလုံလောက်ဘူး။ ဒီအဖြေက နောက်ဘာလုပ်ရမလဲ ဆိုတာကိုလည်း ပြောပြတယ် — server ၁၅ လုံးဆိုရင် ရှေ့မှာ load balancer လိုမယ်၊ server တွေက user data ကို ကိုယ့် memory ထဲမှာ မသိမ်းထားရဘူး၊ ဒါမှ ဘယ် server မဆို ဘယ် request ကိုမဆို ယူနိုင်မယ်။",
        ],
      },
      callout: {
        kind: "next",
        en: "Spreading requests across servers is the Load Balancing lesson; keeping servers interchangeable is Stateless Services.",
        my: "Request တွေကို server တွေကြား ခွဲပေးတာက Load Balancing lesson၊ server တွေကို အလဲအလှယ် လုပ်လို့ရအောင် ထားတာက Stateless Services lesson။",
      },
      changes: [
        {
          sign: "+",
          en: "~15 app servers at peak",
          my: "Peak မှာ app server ~၁၅ လုံး",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "How much storage?", my: "Storage ဘယ်လောက် လိုမလဲ" },
      short: { en: "Storage", my: "Storage" },
      metrics: estimates(10000, 15, 730),
      sceneState: {
        visible: ["users", "app", "db", "blob"],
        mode: "upload",
        extras: fleet,
      },
      tags: [
        { anchor: "blob", tone: "note", en: "2 TB a day", my: "တစ်ရက် 2 TB" },
        { anchor: "db", tone: "good", en: "1 GB a day", my: "တစ်ရက် 1 GB" },
      ],
      panel: {
        title: { en: "STORAGE", my: "STORAGE" },
        lines: [
          {
            en: "10 M × 10% = 1 M photos/day",
            my: "10 M × 10% = တစ်ရက် ဓာတ်ပုံ 1 M",
          },
          { en: "1 M × 2 MB = 2 TB/day", my: "1 M × 2 MB = တစ်ရက် 2 TB" },
          {
            en: "2 TB × 365 ≈ 730 TB/year",
            my: "2 TB × 365 ≈ တစ်နှစ် 730 TB",
            highlight: true,
          },
          {
            en: "rows: 1 M × 1 KB = 1 GB/day",
            my: "row: 1 M × 1 KB = တစ်ရက် 1 GB",
          },
        ],
      },
      body: {
        en: [
          "One in ten users posts a photo a day: **1 million photos**. Stored at a few sizes, each takes about 2 MB, so that's **2 TB a day**, or about **730 TB a year**, before any extra copies.",
          "Each photo also needs a row of metadata: owner, caption, time, where the file lives. At about 1 KB a row, that's only 1 GB a day. The two sizes differ 2,000-fold, and that points to the design: **files go to object storage, rows go to the database**.",
        ],
        my: [
          "User ဆယ်ယောက်မှာ တစ်ယောက်က တစ်ရက် ဓာတ်ပုံ တစ်ပုံ တင်တယ် — **ဓာတ်ပုံ ၁ သန်း**။ Size အမျိုးမျိုးနဲ့ သိမ်းရတော့ တစ်ပုံကို 2 MB လောက် ကုန်တယ်၊ ဒါဆို **တစ်ရက် 2 TB**၊ copy အပိုမပါဘဲ **တစ်နှစ် 730 TB** လောက်။",
          "ဓာတ်ပုံတိုင်းမှာ metadata row တစ်ခုလည်း လိုတယ် — ပိုင်ရှင်၊ caption၊ အချိန်၊ file ဘယ်မှာ ရှိလဲ။ Row တစ်ခု 1 KB လောက်ဆိုတော့ တစ်ရက် 1 GB ပဲ။ Size နှစ်ခု ၂,၀၀၀ ဆ ကွာတယ်၊ အဲ့ဒါက design ကို ညွှန်ပြနေတယ် — **file တွေက object storage ကို၊ row တွေက database ကို**။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Storage systems keep several copies for safety, often 3. Budget for 3 × 730 TB ≈ 2 PB of raw disk a year.",
        my: "Storage system တွေက data မပျောက်အောင် copy အများကြီး သိမ်းတယ်၊ များသောအားဖြင့် ၃ ခု။ တစ်နှစ်ကို raw disk 3 × 730 TB ≈ 2 PB လောက် budget ချထားပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "Object storage for photos",
          my: "ဓာတ်ပုံအတွက် object storage",
        },
        {
          sign: "+",
          en: "~730 TB of photos a year",
          my: "တစ်နှစ် ဓာတ်ပုံ ~730 TB",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "How much bandwidth?", my: "Bandwidth ဘယ်လောက် လိုမလဲ" },
      short: { en: "Bandwidth", my: "Bandwidth" },
      metrics: all,
      sceneState: { visible: [...everything], mode: "views", extras: fleet },
      tags: [
        {
          anchor: "cdn",
          tone: "good",
          en: "photos served nearby",
          my: "ဓာတ်ပုံတွေကို အနီးကနေ ပေး",
        },
      ],
      panel: {
        title: { en: "BANDWIDTH", my: "BANDWIDTH" },
        lines: [
          {
            en: "100 views × 200 KB = 20 MB/user/day",
            my: "100 ပုံ × 200 KB = user တစ်ယောက် တစ်ရက် 20 MB",
          },
          {
            en: "× 10 M users = 200 TB/day",
            my: "× user 10 M = တစ်ရက် 200 TB",
          },
          { en: "÷ 100,000 s = 2 GB/s = 16 Gbps" },
          { en: "peak × 2 ≈ 32 Gbps", highlight: true },
        ],
      },
      body: {
        en: [
          "Reads are where the volume is. Each user scrolls past about 100 photos a day at around 200 KB each (a feed-sized copy, not the original). That's 20 MB per user, and **200 TB a day** across everyone.",
          "Spread over 100,000 seconds, that's 2 GB/s, or **16 Gbps** (multiply bytes by 8 to get bits), and about **32 Gbps at peak**. That's more than a single server's network card, so photos are served from a **CDN** near the users, and only misses reach object storage.",
        ],
        my: [
          "Volume အများဆုံးက read ဘက်မှာပဲ။ User တစ်ယောက်က တစ်ရက် ဓာတ်ပုံ ၁၀၀ လောက် scroll ဖြတ်ကြည့်တယ်၊ တစ်ပုံ 200 KB လောက် (original မဟုတ်ဘဲ feed size copy)။ ဒါဆို user တစ်ယောက် 20 MB၊ လူအားလုံးပေါင်း **တစ်ရက် 200 TB**။",
          "100,000 စက္ကန့်နဲ့ စားရင် 2 GB/s၊ ဒါမှမဟုတ် **16 Gbps** (bit ရဖို့ byte ကို 8 နဲ့ မြှောက်)၊ peak မှာ **32 Gbps** လောက်။ ဒါက server တစ်လုံးရဲ့ network card ထက် များတယ်၊ ဒါကြောင့် ဓာတ်ပုံတွေကို user တွေနားက **CDN** ကနေ ပေးပြီး miss ဖြစ်တာတွေပဲ object storage ဆီ ရောက်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Bandwidth is usually quoted in bits (Gbps) and storage in bytes (GB). Mixing them up is the most common napkin-math slip: a factor of 8.",
        my: "Bandwidth ကို bit (Gbps) နဲ့ ပြောလေ့ရှိပြီး storage ကို byte (GB) နဲ့ ပြောလေ့ရှိတယ်။ နှစ်ခု ရောသွားတာက napkin math မှာ အဖြစ်အများဆုံး အမှားပဲ — ၈ ဆ ကွာသွားမယ်။",
      },
      changes: [
        { sign: "+", en: "CDN for photos", my: "ဓာတ်ပုံအတွက် CDN" },
        {
          sign: "+",
          en: "~32 Gbps at peak",
          my: "Peak မှာ ~32 Gbps",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "Reads dwarf writes", my: "Read က write ထက် အဆများစွာ" },
      short: { en: "Read:write", my: "Read:write" },
      metrics: all,
      sceneState: { visible: [...everything], mode: "photoapp", extras: fleet },
      panel: {
        title: { en: "READS VS WRITES", my: "READ နဲ့ WRITE" },
        lines: [
          {
            en: "views per user a day      100",
            my: "user တစ်ယောက် တစ်ရက် ကြည့်   100",
          },
          {
            en: "uploads per user a day    0.1",
            my: "user တစ်ယောက် တစ်ရက် တင်    0.1",
          },
          {
            en: "≈ 1,000 reads per write",
            my: "write ၁ ခုကို read ≈ ၁,၀၀၀",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Put the estimates side by side: every user views 100 photos a day but uploads a tenth of one. That's about **1,000 reads for every write**.",
          "A ratio like that shapes the whole design. Spend your effort on the read path: CDNs, caches, read replicas. The write path can stay simple, even a little slow. An upload that takes a second is fine; a feed that takes a second is not.",
        ],
        my: [
          "Estimate တွေကို ဘေးချင်းယှဉ်ကြည့် — user တိုင်း တစ်ရက် ဓာတ်ပုံ ၁၀၀ ကြည့်ပေမဲ့ တင်တာက တစ်ပုံရဲ့ ဆယ်ပုံတစ်ပုံပဲ။ ဒါဆို **write ၁ ခုကို read ၁,၀၀၀** လောက်။",
          "ဒီလို ratio က design တစ်ခုလုံးကို ပုံဖော်တယ်။ အားစိုက်ရမှာ read path ပဲ — CDN၊ cache၊ read replica။ Write path ကတော့ ရိုးရိုးပဲ ထားလို့ရတယ်၊ နည်းနည်း နှေးတောင် ရတယ်။ Upload တစ်ခု တစ်စက္ကန့် ကြာတာ အဆင်ပြေတယ်၊ feed တစ်ခု တစ်စက္ကန့် ကြာတာကတော့ မပြေဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Most consumer apps are read-heavy. A few, like chat, logging and sensors, are write-heavy. Estimate the ratio before you choose a database.",
        my: "Consumer app အများစုက read များတယ်။ Chat၊ logging၊ sensor လို တချို့ကတော့ write များတယ်။ Database မရွေးခင် ratio ကို အရင် ခန့်မှန်းပါ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Check the answer", my: "အဖြေကို ပြန်စစ်" },
      short: { en: "Sanity check", my: "ပြန်စစ်" },
      metrics: all,
      sceneState: { visible: [...everything], mode: "photoapp", extras: fleet },
      panel: {
        title: { en: "COMMON SLIPS", my: "အဖြစ်များတဲ့ အမှားများ" },
        lines: [
          { en: "bytes vs bits         × 8", my: "byte vs bit           × 8" },
          {
            en: "average vs peak       × 2–3",
            my: "ပျမ်းမျှ vs peak       × 2–3",
          },
          {
            en: "1 copy vs 3 copies    × 3",
            my: "copy 1 vs copy 3      × 3",
          },
          {
            en: "per day vs per second ÷ 100,000",
            my: "တစ်ရက် vs တစ်စက္ကန့်  ÷ 100,000",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Before you trust an estimate, check it two ways. **Recompute** it from another angle: 2 TB of uploads a day is about 20 MB/s, a hundredth of the 2 GB/s of views. A thousand times more reads, each a tenth the size: it adds up. **Compare** with something you know: no single server pushes 32 Gbps, so the CDN really is required.",
          "Then **write the assumptions down** next to the numbers. When marketing says 30 million users instead of 10, you can redo the sums in a minute, and everyone can see which guess moved.",
        ],
        my: [
          "Estimate တစ်ခုကို မယုံခင် နည်းနှစ်မျိုးနဲ့ စစ်ပါ။ **တခြားထောင့်ကနေ ပြန်တွက်** — တစ်ရက် upload 2 TB က 20 MB/s လောက်ပဲ၊ view 2 GB/s ရဲ့ တစ်ရာပုံတစ်ပုံ။ Read က အဆ တစ်ထောင် များပြီး တစ်ခုချင်းက ဆယ်ပုံတစ်ပုံပဲ ကြီးတယ် — ကိုက်တယ်။ **သိပြီးသားနဲ့ ယှဉ်** — server တစ်လုံးတည်းက 32 Gbps မပို့နိုင်ဘူး၊ ဒါကြောင့် CDN က တကယ် လိုတယ်။",
          "ပြီးရင် ဂဏန်းတွေဘေးမှာ **ယူဆချက်တွေကို ချရေးထား**။ Marketing က user သန်း ၁၀ အစား သန်း ၃၀ လို့ ပြောလာရင် တစ်မိနစ်အတွင်း ပြန်တွက်နိုင်တယ်၊ ဘယ် ခန့်မှန်းချက် ပြောင်းသွားလဲ လူတိုင်း မြင်ရတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Most bad estimates come from a few slips, not hard maths: bits vs bytes, average vs peak, forgotten copies. Check those first.",
        my: "Estimate မှားတာ အများစုက သင်္ချာ ခက်လို့ မဟုတ်ဘဲ အမှား အနည်းငယ်ကြောင့်ပဲ — bit နဲ့ byte၊ ပျမ်းမျှနဲ့ peak၊ copy တွေ မေ့တာ။ အဲ့ဒါတွေကို အရင်စစ်ပါ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Napkin math", my: "Napkin math" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: all,
      sceneState: { visible: [...everything], mode: "photoapp", extras: fleet },
      panel: {
        title: { en: "THE ESTIMATE", my: "ခန့်မှန်းချက်" },
        lines: [
          { en: "peak traffic    10,000 req/s" },
          { en: "app servers     ~15", my: "app server      ~၁၅ လုံး" },
          {
            en: "photos a year   ~730 TB (× 3 copies)",
            my: "တစ်နှစ် ဓာတ်ပုံ  ~730 TB (copy × 3)",
          },
          { en: "peak bandwidth  ~32 Gbps → CDN", highlight: true },
        ],
      },
      body: {
        en: [
          "Ten minutes of arithmetic, and the design is already taking shape:",
          {
            list: [
              "**Per day → per second**: divide by 100,000, then double for the peak.",
              "**Servers** = peak ÷ what one server handles at about 70% busy.",
              "**Storage** = items a day × size × 365 × copies. Big files and small rows belong in different places.",
              "**Bandwidth** = bytes per user a day × users ÷ 100,000, × 8 for bits. Beyond one server's network card, use a CDN.",
              "**State your assumptions**, round hard, and check bits vs bytes, average vs peak, and copies.",
            ],
          },
        ],
        my: [
          "အကြမ်းဖျင်း တွက်တာ ဆယ်မိနစ်လောက်နဲ့ design က ပုံပေါ်လာပြီ —",
          {
            list: [
              "**တစ်ရက် → တစ်စက္ကန့်** — 100,000 နဲ့ စား၊ ပြီးရင် peak အတွက် နှစ်ဆ လုပ်။",
              "**Server** = peak ÷ server တစ်လုံး 70% busy လောက်မှာ ကိုင်နိုင်တာ။",
              "**Storage** = တစ်ရက် item အရေအတွက် × size × 365 × copy။ File ကြီးတွေနဲ့ row သေးသေးတွေက နေရာ မတူသင့်ဘူး။",
              "**Bandwidth** = user တစ်ယောက် တစ်ရက် byte × user ÷ 100,000၊ bit ရဖို့ × 8။ Server တစ်လုံးရဲ့ network card ထက် ကျော်ရင် CDN သုံး။",
              "**ယူဆချက်တွေကို ပြောထား**၊ ကြမ်းကြမ်း round လုပ်၊ bit နဲ့ byte၊ ပျမ်းမျှနဲ့ peak၊ copy တွေကို ပြန်စစ်။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next section: Scaling. Vertical vs Horizontal starts with what to do when one server isn't enough, and now you know it isn't.",
        my: "နောက် section — Scaling။ Vertical vs Horizontal က server တစ်လုံးနဲ့ မလုံလောက်တဲ့အခါ ဘာလုပ်ရမလဲ ဆိုတာနဲ့ စတယ် — မလုံလောက်ဘူးဆိုတာ အခု သိပြီ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "An app gets 8 million requests a day. What's a good quick estimate for the peak per second?",
        my: "App တစ်ခု တစ်ရက် request 8 သန်း ရတယ်။ Peak တစ်စက္ကန့်အတွက် မြန်မြန် ခန့်မှန်းချက် ဘာလဲ?",
      },
      choices: [
        { en: "About 160", my: "160 လောက်" },
        { en: "About 8", my: "8 လောက်" },
        { en: "About 8,000", my: "8,000 လောက်" },
        { en: "About 80,000", my: "80,000 လောက်" },
      ],
      answer: 0,
      why: {
        en: "Divide by 100,000 seconds a day (≈ 80/s average), then double for the peak: about 160/s.",
        my: "တစ်ရက် စက္ကန့် 100,000 နဲ့ စား (ပျမ်းမျှ ≈ 80/s)၊ peak အတွက် နှစ်ဆ — 160/s လောက်။",
      },
    },
    {
      prompt: {
        en: "One server handles 500 req/s flat out. The peak is 2,000 req/s. How many servers?",
        my: "Server တစ်လုံးက အပြည့် 500 req/s ကိုင်နိုင်တယ်။ Peak က 2,000 req/s။ Server ဘယ်နှလုံး လိုလဲ?",
      },
      choices: [
        {
          en: "About 6, so each runs near 70% busy",
          my: "6 လောက်၊ တစ်လုံးချင်း 70% busy နားမှာ run အောင်",
        },
        { en: "4", my: "4" },
        { en: "1", my: "1" },
        { en: "40", my: "40" },
      ],
      answer: 0,
      why: {
        en: "Plan for about 70% busy: 2,000 ÷ (500 × 0.7) ≈ 6. Four would run at 100%, where queues explode.",
        my: "70% busy လောက်ကို plan လုပ်ပါ — 2,000 ÷ (500 × 0.7) ≈ 6။ လေးလုံးဆို 100% မှာ run ပြီး queue တွေ ပေါက်ကွဲမယ်။",
      },
    },
    {
      prompt: {
        en: "Your estimate says 2 Gbps of video but you meant 2 GB per second. What went wrong?",
        my: "Estimate က video 2 Gbps လို့ ပြတယ်၊ ဒါပေမဲ့ တကယ် ဆိုလိုတာ တစ်စက္ကန့် 2 GB။ ဘာမှားလဲ?",
      },
      choices: [
        { en: "Bits vs bytes: it's off by 8×", my: "Bit နဲ့ byte — 8 ဆ ကွာတယ်" },
        { en: "Average vs peak", my: "ပျမ်းမျှ နဲ့ peak" },
        { en: "Nothing; they're the same", my: "ဘာမှ မမှား၊ အတူတူပဲ" },
        { en: "Replication copies", my: "Replication copy" },
      ],
      answer: 0,
      why: {
        en: "Network speeds are in bits, storage in bytes: 2 GB/s is 16 Gbps. Always check bits vs bytes, average vs peak, and copies.",
        my: "Network speed က bit နဲ့၊ storage က byte နဲ့ — 2 GB/s က 16 Gbps။ Bit နဲ့ byte၊ ပျမ်းမျှ နဲ့ peak၊ copy တွေကို အမြဲ စစ်ပါ။",
      },
    },
  ],
} satisfies LessonInput;
