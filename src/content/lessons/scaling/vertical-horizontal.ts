import type { LessonInput } from "@/lib/content/schema";

/**
 * Vertical vs Horizontal: a shop's API outgrows its 4-core server. Scale up
 * first, hit the limits of one machine, then scale out behind a load balancer
 * and meet the next wall: the shared database.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 *
 * Numbers: peak 1,800 req/s; a 4-core server takes ~1,000 req/s at $140 a
 * month; 16 cores ~4,000 req/s at $560. Three 4-core servers + balancer
 * ≈ 3,000 req/s for $440.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(
  busy: number,
  p95: number,
  capacity: number,
  cost: number,
): Metrics {
  return [
    {
      id: "busy",
      value: busy,
      unit: "%",
      health: busy < 70 ? "ok" : busy < 90 ? "warn" : "bad",
    },
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 200 ? "ok" : p95 < 600 ? "warn" : "bad",
    },
    {
      id: "capacity",
      value: capacity,
      unit: "req/s",
      health: capacity >= 2500 ? "ok" : capacity >= 1800 ? "warn" : "bad",
    },
    { id: "cost", value: cost, unit: "USD/mo" },
  ];
}

const one = ["users", "app", "db"] as const;
const fleet = ["users", "lb", "app", "app2", "app3", "db"] as const;
const crowd = { users: 60000 };

export default {
  slug: "vertical-horizontal",
  section: "scaling",
  order: 1,
  minutes: 10,
  level: "beginner",
  title: { en: "Vertical vs Horizontal", my: "Vertical နဲ့ Horizontal" },
  summary: {
    en: "When one server isn't enough: buy a bigger one, or add more of them. What each costs you, and where each one stops.",
    my: "Server တစ်လုံးနဲ့ မလုံလောက်တော့တဲ့အခါ — ပိုကြီးတဲ့ server ဝယ်မလား၊ server အရေအတွက် တိုးမလား။ တစ်ခုချင်းစီရဲ့ ကုန်ကျစရိတ်နဲ့ ဘယ်နေရာမှာ ရပ်သွားလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What scaling up (vertical) means",
      my: "Scale up (vertical) ဆိုတာ ဘာလဲ",
    },
    {
      unlockAtStep: 3,
      en: "Why one big machine has limits",
      my: "စက်ကြီး တစ်လုံးတည်းမှာ ဘာလို့ အကန့်အသတ် ရှိလဲ",
    },
    {
      unlockAtStep: 5,
      en: "What scaling out (horizontal) means",
      my: "Scale out (horizontal) ဆိုတာ ဘာလဲ",
    },
    {
      unlockAtStep: 6,
      en: "Surviving a failed server with N+1",
      my: "N+1 နဲ့ server တစ်လုံး ပျက်တာကို ကျော်ဖြတ်နည်း",
    },
    {
      unlockAtStep: 8,
      en: "Why the database becomes the next wall",
      my: "Database က ဘာလို့ နောက်ထပ် နံရံ ဖြစ်လာလဲ",
    },
  ],
  scene: {
    nodes: ["users", "lb", "app", "app2", "app3", "db"],
    layout: {
      users: { x: 110, y: 322 },
      lb: { x: 190, y: 185 },
      // Badge to the left: below, it would sit on server 2.
      app: { x: 330, y: 80, badge: { x: -100, y: 5 } },
      // Tags to the right: above, they would sit on the server above.
      app2: { x: 330, y: 185, tag: { x: 105, y: -8 } },
      app3: { x: 330, y: 290, tag: { x: 108, y: 4 } },
      db: { x: 520, y: 185 },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "One server, more traffic",
        my: "Server တစ်လုံး၊ traffic က များလာ",
      },
      short: { en: "Too busy", my: "အလုပ်များလွန်း" },
      metrics: tiles(98, 1800, 1000, 140),
      sceneState: { visible: [...one], mode: "single", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "4 cores · max ~1,000 req/s",
          my: "core 4 · အများဆုံး ~1,000 req/s",
        },
      ],
      body: {
        en: [
          "Your shop's API runs on **one 4-core server**. It comfortably handles about 1,000 requests a second. Then a sale starts and the evening peak reaches **1,800 requests a second**.",
          "The server is **98% busy**. Requests queue up inside it, and the slowest 5% now take almost two seconds. Customers abandon their carts. You need more capacity, and there are two ways to get it.",
        ],
        my: [
          "ဆိုင်ရဲ့ API က **core 4 ခုပါတဲ့ server တစ်လုံး** ပေါ်မှာ run နေတယ်။ တစ်စက္ကန့် request ၁,၀၀၀ လောက်ကို အေးအေးဆေးဆေး ကိုင်နိုင်တယ်။ အဲ့ဒီမှာ sale စတော့ ညနေ peak က **တစ်စက္ကန့် request ၁,၈၀၀** ထိ ရောက်လာတယ်။",
          "Server က **98% busy** ဖြစ်နေပြီ။ Request တွေ server ထဲမှာ တန်းစီစောင့်နေရတယ်၊ အနှေးဆုံး 5% က နှစ်စက္ကန့်နီးပါး ကြာနေပြီ။ Customer တွေ cart ထားခဲ့ပြီး ထွက်သွားကြတယ်။ Capacity ပိုလိုတယ်၊ ရဖို့ နည်းလမ်း နှစ်ခု ရှိတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Busy above about 70% is where latency starts to climb fast: requests wait for each other, as the Latency & Throughput lesson showed.",
        my: "Busy 70% ကျော်လာတာနဲ့ latency က မြန်မြန် တက်လာတယ် — Latency & Throughput lesson မှာ မြင်ခဲ့သလို request တွေ တစ်ခုကို တစ်ခု စောင့်ရလို့ပဲ။",
      },
    },
    {
      kind: "solution",
      title: { en: "Scale up: a bigger machine", my: "Scale up — ပိုကြီးတဲ့ စက်" },
      short: { en: "Scale up", my: "Scale up" },
      metrics: tiles(45, 120, 4000, 560),
      sceneState: {
        visible: [...one],
        mode: "single",
        big: ["app"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "app",
          tone: "good",
          en: "16 cores · 64 GB",
          my: "core 16 · 64 GB",
        },
      ],
      body: {
        en: [
          "The quickest fix: move the app to a **bigger server**. Going from 4 cores to 16 roughly quadruples what it can handle, to about 4,000 requests a second. Busy drops to 45%, and the slow requests are fast again.",
          "This is **scaling up**, or vertical scaling: more CPU, memory or faster disks in the same box. The big win is that **nothing in your code changes**. It's still one server, one copy of everything, and no new failure modes.",
        ],
        my: [
          "အမြန်ဆုံး ဖြေရှင်းနည်း — app ကို **ပိုကြီးတဲ့ server** ပေါ် ရွှေ့လိုက်။ Core 4 ကနေ 16 ကို ပြောင်းရင် ကိုင်နိုင်တာ လေးဆလောက် တိုးလာတယ်၊ တစ်စက္ကန့် request ၄,၀၀၀ လောက်။ Busy က 45% ကို ကျသွားပြီး နှေးနေတဲ့ request တွေ ပြန်မြန်လာတယ်။",
          "ဒါကို **scale up** (vertical scaling) လို့ ခေါ်တယ် — စက်တစ်လုံးတည်းမှာပဲ CPU၊ memory ဒါမှမဟုတ် disk ပိုမြန်တာ ထည့်တာ။ အကြီးဆုံး အားသာချက်က **code ဘာမှ ပြင်စရာ မလိုဘူး**။ Server တစ်လုံးပဲ၊ အရာအားလုံး copy တစ်ခုပဲ၊ ပျက်နိုင်တဲ့ ပုံစံသစ်လည်း မရှိဘူး။",
        ],
      },
      callout: {
        kind: "good",
        en: "Scaling up is underrated. A single modern server with dozens of cores and hundreds of GB of memory runs a lot of real businesses. Try it first.",
        my: "Scale up ကို လူတွေ လျှော့တွက်လေ့ရှိတယ်။ Core ဒါဇင်နဲ့ချီ၊ memory GB ရာနဲ့ချီ ပါတဲ့ ခေတ်သစ် server တစ်လုံးက တကယ့် business အများကြီးကို run နေတာ။ အရင်ဆုံး စမ်းကြည့်ပါ။",
      },
      changes: [
        {
          sign: "~",
          en: "4 cores → 16 cores",
          my: "Core 4 → core 16",
        },
        {
          sign: "~",
          en: "$140 → $560 a month",
          my: "တစ်လ $140 → $560",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Where scaling up stops",
        my: "Scale up က ဘယ်မှာ ရပ်သွားလဲ",
      },
      short: { en: "Limits", my: "အကန့်အသတ်" },
      metrics: tiles(45, 120, 4000, 560),
      sceneState: {
        visible: [...one],
        mode: "single",
        big: ["app"],
        extras: crowd,
      },
      panel: {
        title: { en: "ONE BIGGER MACHINE", my: "စက်ကြီး တစ်လုံး" },
        lines: [
          { en: "4 cores      $140/mo", my: "core 4      တစ်လ $140" },
          { en: "16 cores     $560/mo", my: "core 16     တစ်လ $560" },
          { en: "64 cores   $2,900/mo", my: "core 64     တစ်လ $2,900" },
          {
            en: "192 cores  $11,000/mo  (largest)",
            my: "core 192   တစ်လ $11,000 (အကြီးဆုံး)",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Keep growing and scaling up runs into three limits. **Price**: the biggest machines cost more per core than mid-sized ones. **A ceiling**: there is a largest machine you can buy, and after that there's nowhere to go.",
          "**Downtime**: moving to a bigger machine usually means a restart, so every upgrade is a maintenance window. And the size you pick has to cover your peak all day, even at 4 am when traffic is a tenth of it.",
        ],
        my: [
          "ဆက်ကြီးလာရင် scale up က အကန့်အသတ် သုံးခုနဲ့ တိုးတယ်။ **ဈေး** — အကြီးဆုံး စက်တွေက core တစ်ခုချင်းစီကို အလယ်အလတ် စက်တွေထက် ပိုပေးရတယ်။ **မျက်နှာကျက်** — ဝယ်လို့ရတဲ့ အကြီးဆုံး စက်ဆိုတာ ရှိတယ်၊ အဲ့ဒီနောက် သွားစရာ မရှိတော့ဘူး။",
          "**Downtime** — ပိုကြီးတဲ့ စက်ကို ပြောင်းရင် များသောအားဖြင့် restart လုပ်ရတယ်၊ ဒါကြောင့် upgrade တိုင်းက maintenance window တစ်ခုပဲ။ ပြီးတော့ ရွေးထားတဲ့ size က တစ်နေကုန် peak ကို ခံနိုင်ရမယ်၊ traffic ဆယ်ပုံတစ်ပုံပဲ ရှိတဲ့ မနက် ၄ နာရီမှာတောင် အဲ့ဒီ size အတိုင်း ပေးနေရတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Double the cores rarely means double the throughput. Locks, memory bandwidth and the database start to limit you long before the CPU does.",
        my: "Core နှစ်ဆ ဆိုတိုင်း throughput နှစ်ဆ မဖြစ်ဘူး။ CPU မတိုင်ခင် ကတည်းက lock တွေ၊ memory bandwidth နဲ့ database က ကန့်သတ်လာတတ်တယ်။",
      },
    },
    {
      kind: "problem",
      title: {
        en: "One machine, one point of failure",
        my: "စက်တစ်လုံး၊ ပျက်ရင် အကုန်ပျက်",
      },
      short: { en: "It fails", my: "ပျက်သွားရင်" },
      metrics: [
        { id: "busy", value: "unknown", health: "bad" },
        { id: "p95", value: "unknown", health: "bad" },
        { id: "capacity", value: 0, unit: "req/s", health: "bad" },
        { id: "cost", value: 560, unit: "USD/mo" },
      ],
      sceneState: {
        visible: [...one],
        mode: "single",
        big: ["app"],
        down: ["app"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "disk failed · everyone down",
          my: "disk ပျက် · လူတိုင်း သုံးမရ",
        },
      ],
      body: {
        en: [
          "Then, on a Tuesday afternoon, the big server's disk fails. Every request now gets an error. **Capacity is zero**, and it stays zero until a replacement is built and the app restored.",
          "With one server, its health is your shop's health. Hardware fails, operating systems need patches, and deploys need restarts. Each of those is an outage when there's only one machine.",
        ],
        my: [
          "အဲ့ဒီနောက် အင်္ဂါနေ့ ညနေခင်းမှာ server ကြီးရဲ့ disk ပျက်သွားတယ်။ Request တိုင်း error ပြန်ရတယ်။ **Capacity သုည** ဖြစ်သွားပြီး အစားထိုး server ဆောက်၊ app ပြန်တင်ပြီးတဲ့အထိ သုည ဆက်ဖြစ်နေမယ်။",
          "Server တစ်လုံးတည်းဆိုရင် အဲ့ server ရဲ့ ကျန်းမာရေးက ဆိုင်ရဲ့ ကျန်းမာရေးပဲ။ Hardware ပျက်တတ်တယ်၊ OS ကို patch တင်ရတယ်၊ deploy လုပ်ရင် restart လုပ်ရတယ်။ စက်တစ်လုံးတည်း ရှိနေရင် အဲ့ဒါတွေ တစ်ခုချင်းစီက outage ပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "A single point of failure is any part whose failure takes the whole system down. Scaling up makes that part bigger; it doesn't remove it.",
        my: "Single point of failure ဆိုတာ ပျက်သွားတာနဲ့ system တစ်ခုလုံး ရပ်သွားစေတဲ့ အစိတ်အပိုင်းပဲ။ Scale up က အဲ့ဒီ အစိတ်အပိုင်းကို ပိုကြီးအောင် လုပ်ပေးတာ၊ ဖယ်ရှားပေးတာ မဟုတ်ဘူး။",
      },
      changes: [
        {
          sign: "-",
          en: "The only app server",
          my: "တစ်လုံးတည်းသော app server",
        },
      ],
    },
    {
      kind: "solution",
      title: { en: "Scale out: more machines", my: "Scale out — စက် ပိုများများ" },
      short: { en: "Scale out", my: "Scale out" },
      metrics: tiles(60, 95, 3000, 440),
      sceneState: { visible: [...fleet], mode: "spread", extras: crowd },
      tags: [
        {
          anchor: "lb",
          tone: "good",
          en: "spreads requests",
          my: "request တွေ ခွဲပေး",
        },
      ],
      body: {
        en: [
          "Instead of one big server, run **three small ones**, the original 4-core size, and put a **load balancer** in front. Users talk to the balancer; it passes each request to one of the servers.",
          "This is **scaling out**, or horizontal scaling. Three servers give about 3,000 requests a second for $440 a month, less than the one big machine. Need more? **Add a fourth**, with no restart and no ceiling in sight.",
        ],
        my: [
          "Server ကြီး တစ်လုံးအစား **server သေးသေး သုံးလုံး** (မူလ core 4 size) run ပြီး ရှေ့မှာ **load balancer** တစ်ခု ထားလိုက်။ User တွေက balancer ကို ပြောတယ်၊ balancer က request တစ်ခုချင်းစီကို server တစ်လုံးလုံးဆီ လွှဲပေးတယ်။",
          "ဒါကို **scale out** (horizontal scaling) လို့ ခေါ်တယ်။ Server သုံးလုံးက တစ်စက္ကန့် request ၃,၀၀၀ လောက် ကိုင်နိုင်ပြီး တစ်လ $440 ပဲ ကုန်တယ် — စက်ကြီး တစ်လုံးထက် သက်သာတယ်။ ပိုလိုလား? **လေးလုံးမြောက် ထပ်ထည့်** — restart မလို၊ မျက်နှာကျက်လည်း မမြင်ရသေးဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Scale up = a bigger box. Scale out = more boxes. Scale out also lets you shrink at night: run fewer servers when traffic is low.",
        my: "Scale up = box ပိုကြီး။ Scale out = box ပိုများ။ Scale out မှာ ညဘက် ပြန်ချုံ့လို့လည်း ရတယ် — traffic နည်းချိန်မှာ server နည်းနည်းပဲ run ထား။",
      },
      changes: [
        {
          sign: "+",
          en: "Load balancer",
          my: "Load balancer",
        },
        {
          sign: "+",
          en: "3 small app servers",
          my: "App server သေး ၃ လုံး",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Lose one, keep serving",
        my: "တစ်လုံး ပျက်လည်း ဆက် run",
      },
      short: { en: "N+1", my: "N+1" },
      metrics: tiles(90, 260, 2000, 440),
      sceneState: {
        visible: [...fleet],
        mode: "spread",
        down: ["app2"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "app2",
          tone: "bad",
          en: "crashed",
          my: "crash ဖြစ်",
        },
        {
          anchor: "lb",
          tone: "good",
          en: "skips it",
          my: "ကျော်ပြီး ပို့",
        },
      ],
      body: {
        en: [
          "Now server 2 crashes. The load balancer notices and **stops sending it traffic**. Servers 1 and 3 take everything. Customers might see one failed request, not an outage.",
          "Two servers give 2,000 requests a second against a peak of 1,800, so they're 90% busy and slower, but they hold. That's the rule called **N+1**: if peak needs N servers, run one more, so losing any one still leaves enough.",
        ],
        my: [
          "အခု server 2 crash ဖြစ်သွားတယ်။ Load balancer က သိသွားပြီး **အဲ့ဒီ server ကို traffic မပို့တော့ဘူး**။ Server 1 နဲ့ 3 က အကုန်ယူလိုက်တယ်။ Customer တွေ request တစ်ခုလောက် fail တာ မြင်ရနိုင်တယ်၊ outage တော့ မဟုတ်ဘူး။",
          "Server နှစ်လုံးက တစ်စက္ကန့် ၂,၀၀၀ ကိုင်နိုင်ပြီး peak က ၁,၈၀၀ ဆိုတော့ 90% busy ဖြစ်ပြီး နည်းနည်း နှေးမယ်၊ ဒါပေမဲ့ ခံနိုင်တယ်။ ဒါကို **N+1** rule လို့ ခေါ်တယ် — peak အတွက် server N လုံး လိုရင် တစ်လုံး ပိုထား၊ ဒါမှ ဘယ်တစ်လုံး ပျက်ပျက် လုံလောက်နေမယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "The same trick makes deploys painless: take one server out, update it, put it back, then the next. Users never see a restart.",
        my: "ဒီနည်းနဲ့ပဲ deploy လုပ်တာလည်း မခက်တော့ဘူး — server တစ်လုံး ထုတ်၊ update လုပ်၊ ပြန်ထည့်၊ ပြီးရင် နောက်တစ်လုံး။ User တွေ restart ကို ဘယ်တော့မှ မမြင်ရဘူး။",
      },
      changes: [
        {
          sign: "-",
          en: "Server 2 (crashed)",
          my: "Server 2 (crash)",
        },
        {
          sign: "~",
          en: "Traffic shared by servers 1 and 3",
          my: "Traffic ကို server 1 နဲ့ 3 ခွဲယူ",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "What scaling out asks of you",
        my: "Scale out က ဘာတွေ တောင်းလဲ",
      },
      short: { en: "The catch", my: "ပေးရတဲ့ အရာ" },
      metrics: tiles(60, 95, 3000, 440),
      sceneState: { visible: [...fleet], mode: "spread", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "cart in memory here…",
          my: "cart က ဒီ memory ထဲ…",
        },
        {
          anchor: "app3",
          tone: "bad",
          en: "…next click lands here",
          my: "…နောက် click က ဒီကို ရောက်",
        },
      ],
      body: {
        en: [
          "More machines means more moving parts. The sharpest one: if a server keeps a user's cart **in its own memory**, the user's next click may go to a different server, which has never heard of that cart.",
          "So scaled-out servers must be **interchangeable**: any server can take any request, with shared data kept outside them. You also now run a load balancer, deploy to many machines, and collect logs from all of them.",
        ],
        my: [
          "စက်များလာတာနဲ့ လှုပ်ရှားနေတဲ့ အစိတ်အပိုင်းတွေလည်း များလာတယ်။ အထင်ရှားဆုံးက — server တစ်လုံးက user ရဲ့ cart ကို **ကိုယ့် memory ထဲမှာ** သိမ်းထားရင် user ရဲ့ နောက် click က တခြား server ကို ရောက်သွားနိုင်တယ်၊ အဲ့ server က အဲ့ cart ကို တစ်ခါမှ မကြားဖူးဘူး။",
          "ဒါကြောင့် scale out လုပ်ထားတဲ့ server တွေက **အလဲအလှယ် လုပ်လို့ရရမယ်** — ဘယ် server မဆို ဘယ် request ကိုမဆို ယူနိုင်ရမယ်၊ မျှသုံးတဲ့ data ကို server အပြင်မှာ ထားရမယ်။ ပြီးတော့ load balancer run ရမယ်၊ စက်အများကြီးကို deploy လုပ်ရမယ်၊ log တွေကို စက်အားလုံးဆီက စုရမယ်။",
        ],
      },
      callout: {
        kind: "next",
        en: "How the balancer chooses a server is Load Balancing. Moving state out of the servers is Stateless Services.",
        my: "Balancer က server ကို ဘယ်လို ရွေးလဲ ဆိုတာ Load Balancing lesson၊ state ကို server အပြင် ရွှေ့တာက Stateless Services lesson။",
      },
    },
    {
      kind: "problem",
      title: {
        en: "The database becomes the wall",
        my: "Database က နံရံ ဖြစ်လာ",
      },
      short: { en: "Shared DB", my: "မျှသုံး DB" },
      metrics: [
        { id: "busy", value: 40, unit: "%", health: "ok" },
        { id: "p95", value: 640, unit: "ms", health: "bad" },
        { id: "capacity", value: 6000, unit: "req/s", health: "ok" },
        { id: "dbCpu", value: 94, unit: "%", health: "bad" },
      ],
      sceneState: {
        visible: [...fleet],
        mode: "spread",
        extras: { users: 150000 },
      },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "every server waits here",
          my: "server တိုင်း ဒီမှာ စောင့်",
        },
      ],
      body: {
        en: [
          "A year later, traffic has tripled and you've grown to six app servers. They're only 40% busy, yet requests are slow again. Look at the database: **94% CPU**.",
          "Scaling out the app tier just moved the bottleneck. Every server still reads and writes **one shared database**, and adding app servers only sends it more work. The database is harder to scale out, because it holds the data and must keep it consistent.",
        ],
        my: [
          "တစ်နှစ်ကြာတော့ traffic သုံးဆ တိုးလာပြီး app server ခြောက်လုံး ဖြစ်လာတယ်။ အဲ့ server တွေက 40% ပဲ busy ဖြစ်နေတယ်၊ ဒါပေမဲ့ request တွေ ပြန်နှေးလာတယ်။ Database ကို ကြည့်လိုက် — **CPU 94%**။",
          "App tier ကို scale out လုပ်တာက bottleneck ကို နေရာရွှေ့လိုက်တာပဲ ဖြစ်တယ်။ Server တိုင်းက **မျှသုံး database တစ်ခုတည်း** ကို ဖတ်၊ ရေး နေတုန်းပဲ၊ app server တိုးလေ database ဆီ အလုပ်ပိုပို့လေပဲ။ Database ကတော့ scale out လုပ်ရ ပိုခက်တယ်၊ data ကို ကိုင်ထားပြီး အဲ့ data ကို တသမတ်တည်း ဖြစ်အောင် ထိန်းရလို့ပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "The usual path: scale the database up first (it's simplest), cache reads, then add read replicas, and shard only when you must.",
        my: "ပုံမှန် လမ်းကြောင်း — database ကို အရင် scale up လုပ် (အလွယ်ဆုံး)၊ read တွေကို cache လုပ်၊ ပြီးမှ read replica ထည့်၊ shard ကိုတော့ မဖြစ်မနေ လိုမှ လုပ်။",
      },
      changes: [
        {
          sign: "~",
          en: "3 → 6 app servers",
          my: "App server ၃ → ၆ လုံး",
        },
        {
          sign: "~",
          en: "Bottleneck moved to the database",
          my: "Bottleneck က database ကို ရွှေ့သွား",
        },
      ],
    },
    {
      kind: "recap",
      title: { en: "Up, then out", my: "အရင် Up၊ ပြီးမှ Out" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(60, 95, 3000, 440),
      sceneState: { visible: [...fleet], mode: "spread", extras: crowd },
      panel: {
        title: { en: "UP VS OUT", my: "UP နဲ့ OUT" },
        lines: [
          { en: "up:  simple, no code change", my: "up:  ရိုးရှင်း၊ code မပြင်ရ" },
          {
            en: "up:  ceiling, cost, 1 point of failure",
            my: "up:  မျက်နှာကျက်၊ ဈေး၊ ပျက်ရင် အကုန်ပျက်",
          },
          {
            en: "out: no ceiling, survives a crash",
            my: "out: မျက်နှာကျက် မရှိ၊ crash ခံနိုင်",
          },
          {
            en: "out: needs LB + stateless servers",
            my: "out: LB + stateless server လို",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Two ways to add capacity, and most real systems use both:",
          {
            list: [
              "**Scale up** (vertical): a bigger machine. Simple and quick, but it has a ceiling, gets expensive at the top, and stays a single point of failure.",
              "**Scale out** (horizontal): more machines behind a load balancer. No ceiling, survives a crash, grows and shrinks with traffic.",
              "Run **N+1** servers so that losing one still covers the peak.",
              "Scaling out needs **interchangeable servers**: no user data kept in one server's memory.",
              "Scaling the app tier moves the bottleneck to the **database**, which is the next thing to fix.",
            ],
          },
        ],
        my: [
          "Capacity တိုးဖို့ နည်းနှစ်မျိုး ရှိတယ်၊ တကယ့် system အများစုက နှစ်မျိုးလုံး သုံးတယ် —",
          {
            list: [
              "**Scale up** (vertical) — စက် ပိုကြီး။ ရိုးရှင်းပြီး မြန်တယ်၊ ဒါပေမဲ့ မျက်နှာကျက် ရှိတယ်၊ အပေါ်ဆုံးမှာ ဈေးကြီးတယ်၊ single point of failure အဖြစ် ဆက်ရှိနေတယ်။",
              "**Scale out** (horizontal) — load balancer နောက်မှာ စက် ပိုများများ။ မျက်နှာကျက် မရှိ၊ crash ခံနိုင်၊ traffic အလိုက် ချဲ့လို့ ချုံ့လို့ ရတယ်။",
              "တစ်လုံး ပျက်လည်း peak ကို ခံနိုင်အောင် server **N+1** လုံး run ထား။",
              "Scale out လုပ်ဖို့ **အလဲအလှယ် လုပ်လို့ရတဲ့ server** လိုတယ် — user data ကို server တစ်လုံးရဲ့ memory ထဲမှာ မသိမ်းရ။",
              "App tier ကို scale လုပ်ရင် bottleneck က **database** ကို ရွှေ့သွားတယ်၊ နောက်ပြင်ရမှာ အဲ့ဒါပဲ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Load Balancing. How does the balancer pick a server, and how does it know one has died?",
        my: "နောက်တစ်ခု — Load Balancing။ Balancer က server ကို ဘယ်လို ရွေးလဲ၊ တစ်လုံး သေသွားတာ ဘယ်လို သိလဲ?",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "What is the main risk of scaling up to one very big server?",
        my: "Server ကြီးကြီး တစ်လုံးတည်းကို scale up လုပ်ရင် အဓိက အန္တရာယ် ဘာလဲ?",
      },
      choices: [
        { en: "It's too fast", my: "အရမ်းမြန်လို့" },
        {
          en: "It's still a single point of failure, with a ceiling",
          my: "Single point of failure ဖြစ်နေဆဲ၊ အမြင့်ဆုံး ကန့်သတ်ချက်လည်း ရှိ",
        },
        { en: "It can't run databases", my: "Database run လို့ မရ" },
        { en: "It needs a load balancer", my: "Load balancer လိုလို့" },
      ],
      answer: 1,
      why: {
        en: "A bigger machine is simple, but it tops out, gets very expensive near the top, and one crash takes everything down.",
        my: "စက်ကြီးကြီးက ရိုးရှင်းတယ်၊ ဒါပေမဲ့ အမြင့်ဆုံး ရှိတယ်၊ ထိပ်နားမှာ အရမ်းဈေးကြီးတယ်၊ crash တစ်ခါက အားလုံးကို ချတယ်။",
      },
    },
    {
      prompt: {
        en: "Peak traffic needs 4 servers. With N+1, how many do you run?",
        my: "Peak traffic အတွက် server 4 လုံး လိုတယ်။ N+1 နဲ့ဆို ဘယ်နှလုံး run မလဲ?",
      },
      choices: [
        { en: "5", my: "5" },
        { en: "4", my: "4" },
        { en: "8", my: "8" },
        { en: "1", my: "1" },
      ],
      answer: 0,
      why: {
        en: "One spare means losing any server still leaves enough capacity for the peak.",
        my: "အပို တစ်လုံး ရှိရင် ဘယ် server ပဲ ပျောက်ပျောက် peak အတွက် capacity လုံလောက်နေဆဲ။",
      },
    },
    {
      prompt: {
        en: "After adding app servers, pages are still slow. What is the likely next bottleneck?",
        my: "App server တွေ ထပ်ထည့်ပြီးတော့လည်း page တွေ နှေးနေဆဲ။ နောက်ထပ် bottleneck ဘာဖြစ်နိုင်လဲ?",
      },
      choices: [
        { en: "The load balancer's colour", my: "Load balancer ရဲ့ အရောင်" },
        { en: "DNS", my: "DNS" },
        { en: "The users' keyboards", my: "User တွေရဲ့ keyboard" },
        { en: "The shared database", my: "မျှသုံးတဲ့ database" },
      ],
      answer: 3,
      why: {
        en: "Every app server talks to the same database, so scaling the app tier moves the pressure there.",
        my: "App server တိုင်းက database တစ်ခုတည်းကို ပြောတော့ app tier ကို scale လုပ်ရင် ဖိအားက အဲ့ဒီကို ရွှေ့သွားတယ်။",
      },
    },
  ],
} satisfies LessonInput;
