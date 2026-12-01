import type { LessonInput } from "@/lib/content/schema";

/**
 * Redundancy & Failover: a booking service whose availability is the product
 * of every part it depends on. Parallel copies, removing single points,
 * availability zones, a zone outage, active-passive vs active-active, RTO and
 * RPO, testing failover, and the limits of redundancy.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(upPct: number, hours: number, lost?: number): Metrics {
  return [
    {
      id: "uptime",
      value: upPct,
      unit: "%",
      health: upPct >= 99.95 ? "ok" : upPct >= 99.5 ? "warn" : "bad",
    },
    {
      id: "downtime",
      value: hours,
      unit: "h/yr",
      health: hours <= 4.4 ? "ok" : hours <= 44 ? "warn" : "bad",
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

const single = ["users", "lb", "app", "db"] as const;
const all = ["users", "lb", "app", "app2", "db", "replica"] as const;
const crowd = { users: 40000 };

export default {
  slug: "redundancy-failover",
  section: "reliability",
  order: 1,
  minutes: 12,
  level: "intermediate",
  title: { en: "Redundancy & Failover", my: "Redundancy နှင့် Failover" },
  summary: {
    en: "Keep the system up when parts of it fail. Availability math, removing single points of failure, zones, failover, and why redundancy you haven't tested doesn't count.",
    my: "အစိတ်အပိုင်းတွေ fail နေတုန်း system ကို ဆက်တက်နေအောင် ထားမယ်။ Availability တွက်နည်း၊ single point of failure ဖယ်နည်း၊ zone၊ failover နဲ့ မစမ်းဖူးတဲ့ redundancy က ဘာလို့ မရေတွက်လဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "How availability multiplies",
      my: "Availability ဘယ်လို မြှောက်ပေါင်းလဲ",
    },
    {
      unlockAtStep: 4,
      en: "Availability zones",
      my: "Availability zone",
    },
    {
      unlockAtStep: 6,
      en: "Active-passive vs active-active",
      my: "Active-passive နဲ့ active-active",
    },
    {
      unlockAtStep: 7,
      en: "RTO and RPO",
      my: "RTO နဲ့ RPO",
    },
    {
      unlockAtStep: 8,
      en: "Testing failover on purpose",
      my: "Failover ကို တမင် စမ်းနည်း",
    },
  ],
  scene: {
    nodes: ["users", "lb", "app", "app2", "db", "replica"],
    layout: {
      users: { x: 95, y: 322 },
      lb: { x: 215, y: 210 },
      app: { x: 365, y: 110 },
      app2: { x: 365, y: 300 },
      db: { x: 505, y: 110 },
      replica: { x: 525, y: 300 },
    },
    panel: "top-left",
    names: {
      app: { en: "App (A)", my: "App (A)" },
      app2: { en: "App (B)", my: "App (B)" },
      db: { en: "Primary · A", my: "Primary · A" },
      replica: { en: "Standby · B", my: "Standby · B" },
    },
    legend: {
      fill: { en: "replication", my: "replication" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Every part must be up",
        my: "အစိတ်အပိုင်းတိုင်း တက်နေရမယ်",
      },
      short: { en: "The chain", my: "ကွင်းဆက်" },
      metrics: tiles(98.9, 96),
      sceneState: { visible: [...single], mode: "chain", extras: crowd },
      panel: {
        title: { en: "IN A CHAIN, MULTIPLY", my: "ကွင်းဆက်မှာ မြှောက်" },
        lines: [
          { en: "balancer   99.9%" },
          { en: "app server 99.5%" },
          { en: "database   99.5%" },
          {
            en: "all three  98.9% ≈ 4 days down/yr",
            my: "သုံးခုလုံး  98.9% ≈ တစ်နှစ် ၄ ရက် ကျ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "A booking service runs on one balancer, one app server and one database. Each is up 99.5% to 99.9% of the time, which sounds great. But a request needs **all three**, so their availabilities **multiply**: 98.9%.",
          "That's about **four days of downtime a year**, spread across disk failures, kernel patches, a bad deploy and a cloud host reboot. Promising customers 99.9% would mean less than nine hours.",
        ],
        my: [
          "Booking service တစ်ခုက balancer တစ်ခု၊ app server တစ်လုံးနဲ့ database တစ်ခုပေါ်မှာ run တယ်။ တစ်ခုချင်းက အချိန်ရဲ့ 99.5% ကနေ 99.9% တက်နေတယ်၊ ကောင်းတယ်လို့ ထင်ရတယ်။ ဒါပေမဲ့ request တစ်ခုက **သုံးခုလုံး** လိုတော့ availability တွေ **မြှောက်** ကုန်တယ် — 98.9%။",
          "ဒါ **တစ်နှစ် downtime ၄ ရက်** လောက်ပဲ — disk ပျက်တာ၊ kernel patch၊ deploy မှားတာ၊ cloud host reboot တွေ ပေါင်းပြီး။ Customer တွေကို 99.9% ကတိပေးရင် ၉ နာရီအောက်ပဲ ဖြစ်ရမယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Parts in series multiply their availability. Every single part you add to the path lowers the total.",
        my: "အစဉ်လိုက် ဆက်ထားတဲ့ အစိတ်အပိုင်းတွေက availability ကို မြှောက်တယ်။ လမ်းကြောင်းထဲ ထည့်တဲ့ တစ်ခုတည်းသော အစိတ်အပိုင်းတိုင်း စုစုပေါင်းကို လျှော့တယ်။",
      },
    },
    {
      kind: "insight",
      title: { en: "Copies in parallel", my: "ပြိုင်တူ copy" },
      short: { en: "Parallel", my: "ပြိုင်တူ" },
      metrics: tiles(99.99, 1),
      sceneState: { visible: [...all], mode: "redundant", extras: crowd },
      panel: {
        title: { en: "IN PARALLEL", my: "ပြိုင်တူ" },
        lines: [
          {
            en: "one server down 0.5% of the time",
            my: "server တစ်လုံး အချိန် 0.5% ကျ",
          },
          {
            en: "both down: 0.5% × 0.5% = 0.0025%",
            my: "နှစ်လုံးလုံး ကျ: 0.5% × 0.5% = 0.0025%",
          },
          {
            en: "→ 99.9975% if failures are independent",
            my: "→ 99.9975% (fail တာ သီးခြားဖြစ်ရင်)",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Run **two** of each part, where either one can do the job, and the system is only down when **both** fail at once. Two app servers that are each down 0.5% of the time are both down together just 0.0025% of the time: about 13 minutes a year.",
          "That's the whole idea of **redundancy**: parts in parallel **multiply their failure chances**, which makes them tiny. It only works if the copies fail **independently**.",
        ],
        my: [
          "အစိတ်အပိုင်း တစ်ခုချင်းကို **နှစ်ခု** run ပါ၊ ဘယ်တစ်ခုမဆို အလုပ်လုပ်နိုင်ရမယ်၊ ဒါဆို **နှစ်ခုလုံး** တစ်ပြိုင်နက် fail မှပဲ system ကျမယ်။ တစ်လုံးချင်း အချိန် 0.5% ကျတဲ့ app server နှစ်လုံးက နှစ်လုံးလုံး အတူကျတာ အချိန် 0.0025% ပဲ — တစ်နှစ် ၁၃ မိနစ်လောက်။",
          "ဒါ **redundancy** ရဲ့ အယူအဆ တစ်ခုလုံးပဲ — ပြိုင်တူ အစိတ်အပိုင်းတွေက **fail ဖြစ်နိုင်ခြေကို မြှောက်** တော့ အရမ်းသေးသွားတယ်။ Copy တွေ **သီးခြားစီ** fail မှပဲ အလုပ်ဖြစ်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Nines in hours per year: 99% ≈ 3.7 days, 99.9% ≈ 8.8 h, 99.99% ≈ 53 min, 99.999% ≈ 5 min.",
        my: "တစ်နှစ်မှာ နာရီအဖြစ် — 99% ≈ ၃.၇ ရက်၊ 99.9% ≈ ၈.၈ နာရီ၊ 99.99% ≈ ၅၃ မိနစ်၊ 99.999% ≈ ၅ မိနစ်။",
      },
      changes: [
        { sign: "+", en: "Second app server", my: "ဒုတိယ app server" },
        { sign: "+", en: "Standby database", my: "Standby database" },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Hunt every single point",
        my: "Single point တိုင်းကို ရှာ",
      },
      short: { en: "SPOFs", my: "SPOF" },
      metrics: tiles(99.99, 1),
      sceneState: { visible: [...all], mode: "redundant", extras: crowd },
      panel: {
        title: { en: "ONE OF THESE?", my: "ဒါတွေထဲက တစ်ခုတည်းလား?" },
        lines: [
          {
            en: "DNS provider, load balancer",
            my: "DNS provider၊ load balancer",
          },
          { en: "app servers, database", my: "app server၊ database" },
          { en: "network switch, power feed", my: "network switch၊ power" },
          {
            en: "the one person who can deploy",
            my: "deploy လုပ်တတ်တဲ့ လူတစ်ယောက်တည်း",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Redundancy is only as good as its weakest layer. Walk a request's path and ask of every part: **is there only one of these?** Two app servers behind one balancer, or one database, or one network switch, still have a single point of failure.",
          "Don't forget the non-obvious ones: the DNS provider, the certificate that expires, the config service everything reads at startup, and the one engineer with the deploy keys.",
        ],
        my: [
          "Redundancy က အားအနည်းဆုံး layer လောက်ပဲ ကောင်းတယ်။ Request ရဲ့ လမ်းကြောင်းကို လျှောက်ပြီး အစိတ်အပိုင်းတိုင်းကို မေးပါ — **ဒါ တစ်ခုတည်းပဲ ရှိလား?** Balancer တစ်ခုတည်းနောက်က app server နှစ်လုံး၊ database တစ်ခုတည်း၊ network switch တစ်ခုတည်း — single point of failure ရှိနေဆဲ။",
          "မသိသာတဲ့ ဟာတွေကို မမေ့ပါနဲ့ — DNS provider၊ သက်တမ်းကုန်မယ့် certificate၊ စတဲ့အခါ အားလုံး ဖတ်တဲ့ config service နဲ့ deploy key ကိုင်ထားတဲ့ engineer တစ်ယောက်တည်း။",
        ],
      },
      callout: {
        kind: "watch",
        en: "A redundant pair that shares a dependency (one power circuit, one rack) fails together. Check what the copies have in common.",
        my: "Dependency တစ်ခုကို မျှသုံးနေတဲ့ (power circuit တစ်ခု၊ rack တစ်ခု) redundant pair က အတူတူ fail တယ်။ Copy တွေမှာ ဘာတွေ တူနေလဲ စစ်ပါ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Spread across zones", my: "Zone တွေ ပေါ် ဖြန့်" },
      short: { en: "Zones", my: "Zone" },
      metrics: tiles(99.99, 1),
      sceneState: { visible: [...all], mode: "redundant", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "zone A: own power + network",
          my: "zone A: ကိုယ်ပိုင် power + network",
        },
        {
          anchor: "app2",
          tone: "note",
          en: "zone B: a few km away",
          my: "zone B: ကီလိုမီတာ အနည်းငယ် ဝေး",
        },
      ],
      body: {
        en: [
          "Cloud regions are split into **availability zones**: separate data centres a few kilometres apart, with their own power, cooling and network, but close enough for a ~1 ms link. A fire, flood or power cut in one zone shouldn't touch another.",
          "So put one app server and the primary in zone A, and the second app server and the standby in zone B. Now the copies fail independently, which is what the math assumed.",
        ],
        my: [
          "Cloud region တွေကို **availability zone** တွေ ခွဲထားတယ် — ကီလိုမီတာ အနည်းငယ် ဝေးတဲ့ သီးခြား data center တွေ၊ ကိုယ်ပိုင် power၊ cooling နဲ့ network နဲ့၊ ဒါပေမဲ့ ~1 ms link ရလောက်အောင် နီးတယ်။ Zone တစ်ခုမှာ မီးလောင်တာ၊ ရေကြီးတာ၊ မီးပြတ်တာက တခြား zone ကို မထိသင့်ဘူး။",
          "ဒါကြောင့် app server တစ်လုံးနဲ့ primary ကို zone A မှာ၊ ဒုတိယ app server နဲ့ standby ကို zone B မှာ ထားပါ။ အခု copy တွေက သီးခြားစီ fail တယ် — တွက်တုန်းက ယူဆခဲ့တာ အဲ့ဒါပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Multi-zone is cheap and covers most disasters. Multi-region (hundreds of km apart) covers more, but adds latency and much more complexity.",
        my: "Multi-zone က ဈေးပေါ်ပြီး ဘေးအန္တရာယ် အများစုကို ကာကွယ်တယ်။ Multi-region (ကီလိုမီတာ ရာချီ ဝေး) က ပိုကာကွယ်တယ်၊ ဒါပေမဲ့ latency နဲ့ ရှုပ်ထွေးမှု အများကြီး ထပ်တိုးတယ်။",
      },
    },
    {
      kind: "problem",
      title: { en: "Zone A goes dark", my: "Zone A မှောင်သွား" },
      short: { en: "Outage", my: "Outage" },
      metrics: tiles(99.5, 44),
      sceneState: {
        visible: [...all],
        mode: "nofailover",
        down: ["app", "db"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "replica",
          tone: "bad",
          en: "standby idle, nobody promoted it",
          my: "standby အလုပ်မရှိ၊ ဘယ်သူမှ ရာထူးမတိုး",
        },
      ],
      body: {
        en: [
          "A power failure takes out zone A. The balancer's health checks notice the app server is gone and send everyone to zone B within seconds. But the **primary database** was in zone A too, and nothing promotes the standby.",
          "Every request that needs data fails until someone wakes up, confirms the primary is really gone, and promotes the standby by hand: forty minutes later. Redundant hardware didn't help, because the **failover** wasn't automatic.",
        ],
        my: [
          "Power ပြတ်တာက zone A ကို ချလိုက်တယ်။ Balancer ရဲ့ health check က app server ပျောက်သွားတာ သိပြီး စက္ကန့်ပိုင်းအတွင်း လူတိုင်းကို zone B ဆီ ပို့တယ်။ ဒါပေမဲ့ **primary database** ကလည်း zone A မှာ ရှိခဲ့တယ်၊ standby ကို ဘယ်အရာကမှ ရာထူးမတိုးဘူး။",
          "တစ်ယောက်ယောက် နိုးလာ၊ primary တကယ် ပျောက်ပြီလား အတည်ပြု၊ standby ကို လက်နဲ့ ရာထူးတိုးတဲ့အထိ data လိုတဲ့ request တိုင်း fail တယ် — မိနစ် ၄၀ ကြာတယ်။ **Failover** က အလိုအလျောက် မဖြစ်လို့ redundant hardware က အကူအညီ မပေးခဲ့ဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Redundancy is two parts: spare capacity, and a mechanism that switches to it. Without the second, the first is just an expensive spare.",
        my: "Redundancy မှာ အပိုင်း နှစ်ခု — အပို capacity နဲ့ အဲ့ဒါဆီ ပြောင်းပေးတဲ့ mechanism။ ဒုတိယ မရှိရင် ပထမက ဈေးကြီးတဲ့ အပိုပစ္စည်း ပဲ။",
      },
      changes: [{ sign: "-", en: "Zone A", my: "Zone A" }],
    },
    {
      kind: "solution",
      title: {
        en: "Automatic failover",
        my: "အလိုအလျောက် failover",
      },
      short: { en: "Failover", my: "Failover" },
      metrics: tiles(99.99, 1, 0),
      sceneState: {
        visible: [...all],
        mode: "redundant",
        down: ["app", "db"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "replica",
          tone: "good",
          en: "promoted in 25 s",
          my: "၂၅ s နဲ့ ရာထူးတိုး",
        },
      ],
      body: {
        en: [
          "With a failover manager, the standby is **promoted automatically** once the primary has missed its checks for about 20 seconds, and the app's database address moves to it. Synchronous replication to the standby means no confirmed booking is lost.",
          "This is **active-passive**: the standby sits mostly idle until it's needed. **Active-active**, where both zones take writes, avoids the switchover but needs the conflict handling from the CAP lesson. Most teams start active-passive for the database and active-active for stateless servers.",
        ],
        my: [
          "Failover manager ရှိရင် primary က စက္ကန့် ၂၀ လောက် check တွေ လွတ်တာနဲ့ standby ကို **အလိုအလျောက် ရာထူးတိုး** ပြီး app ရဲ့ database address က အဲ့ဒီဆီ ရွှေ့သွားတယ်။ Standby ဆီ synchronous replication လုပ်ထားလို့ အတည်ပြုပြီးသား booking တစ်ခုမှ မပျောက်ဘူး။",
          "ဒါ **active-passive** ပဲ — standby က လိုတဲ့အထိ အများအားဖြင့် အလုပ်မရှိ ထိုင်နေတယ်။ Zone နှစ်ခုလုံး write ယူတဲ့ **active-active** က ပြောင်းရတာကို ရှောင်နိုင်ပေမဲ့ CAP lesson က conflict ကိုင်တွယ်မှု လိုတယ်။ အဖွဲ့အများစုက database ကို active-passive၊ stateless server တွေကို active-active နဲ့ စကြတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Automatic failover must be safe against false alarms: fence the old primary so a brief network blip can't create two primaries.",
        my: "အလိုအလျောက် failover က မှားယွင်းတဲ့ alarm တွေကို လုံခြုံရမယ် — network ခဏထစ်တာက primary နှစ်ခု မဖြစ်စေအောင် primary ဟောင်းကို fence လုပ်ပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "Failover manager",
          my: "Failover manager",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "RTO and RPO", my: "RTO နဲ့ RPO" },
      short: { en: "RTO / RPO", my: "RTO / RPO" },
      metrics: tiles(99.99, 1, 0),
      sceneState: {
        visible: [...all],
        mode: "redundant",
        down: ["app", "db"],
        extras: crowd,
      },
      panel: {
        title: { en: "TWO NUMBERS TO AGREE", my: "သဘောတူရမယ့် ဂဏန်း နှစ်ခု" },
        lines: [
          {
            en: "RTO  how long until we're back",
            my: "RTO  ဘယ်လောက်ကြာမှ ပြန်တက်",
          },
          {
            en: "RPO  how much data we may lose",
            my: "RPO  data ဘယ်လောက် ပျောက်ခွင့်ရှိ",
          },
          {
            en: "bookings: RTO 1 min, RPO 0",
            my: "booking: RTO ၁ မိနစ်၊ RPO 0",
            highlight: true,
          },
          {
            en: "analytics: RTO 4 h, RPO 1 h",
            my: "analytics: RTO ၄ နာရီ၊ RPO ၁ နာရီ",
          },
        ],
      },
      body: {
        en: [
          'Two numbers make "highly available" concrete. **RTO** (recovery time objective) is how long a failure may last before service is back. **RPO** (recovery point objective) is how much recent data you can afford to lose.',
          "They drive the design and its cost. RPO zero needs synchronous replication. A one-minute RTO needs automatic failover. Analytics might accept four hours and a nightly backup. Agree these with the business before choosing the technology.",
        ],
        my: [
          '"High availability" ကို တိကျအောင် ဂဏန်း နှစ်ခုက လုပ်ပေးတယ်။ **RTO** (recovery time objective) က service ပြန်တက်မလာခင် failure ဘယ်လောက် ကြာခွင့်ရှိလဲ။ **RPO** (recovery point objective) က မကြာသေးခင်က data ဘယ်လောက် ပျောက်ခံနိုင်လဲ။',
          "အဲ့ဒါတွေက design နဲ့ ကုန်ကျစရိတ်ကို မောင်းနှင်တယ်။ RPO သုည ဆိုရင် synchronous replication လိုတယ်။ RTO တစ်မိနစ်ဆိုရင် အလိုအလျောက် failover လိုတယ်။ Analytics က ၄ နာရီနဲ့ ညတိုင်း backup ကို လက်ခံနိုင်တယ်။ နည်းပညာ မရွေးခင် business နဲ့ ဒါတွေကို သဘောတူထားပါ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Each extra nine costs roughly ten times more effort. Pay for it only where the business needs it.",
        my: "Nine တစ်ခု ပိုတိုင်း အားထုတ်မှု ဆယ်ဆလောက် ပိုကုန်တယ်။ Business လိုတဲ့ နေရာမှာပဲ ပေးပါ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Fail on purpose", my: "တမင် fail ခိုင်း" },
      short: { en: "Game day", my: "Game day" },
      metrics: tiles(99.99, 1, 0),
      sceneState: {
        visible: [...all],
        mode: "redundant",
        down: ["app2"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "app2",
          tone: "note",
          en: "switched off on purpose, 10:00 Tue",
          my: "အင်္ဂါ ၁၀:၀၀ တမင် ပိတ်",
        },
      ],
      body: {
        en: [
          "Failover that has never run will fail when it matters: an expired credential, a health check pointing at the wrong port, a standby that fell days behind. The only proof is to **break things on purpose**, at a time you choose.",
          "Run **game days**: shut down a zone during working hours with everyone watching, and time the recovery. Teams that go further use **chaos engineering**, randomly killing servers in production so failure handling is exercised every day.",
        ],
        my: [
          "တစ်ခါမှ မ run ဖူးတဲ့ failover က အရေးကြီးတဲ့အချိန်မှာ fail မယ် — သက်တမ်းကုန်တဲ့ credential၊ port မှားကို ညွှန်နေတဲ့ health check၊ ရက်ပေါင်းများစွာ နောက်ကျနေတဲ့ standby။ တစ်ခုတည်းသော သက်သေက ကိုယ်ရွေးတဲ့ အချိန်မှာ **တမင် ဖျက်ဆီးကြည့်** တာပဲ။",
          "**Game day** တွေ run ပါ — အလုပ်ချိန်မှာ လူတိုင်း ကြည့်နေတုန်း zone တစ်ခုကို ပိတ်ပြီး ပြန်တက်ချိန်ကို တိုင်းပါ။ ပိုဝေးဝေးသွားတဲ့ အဖွဲ့တွေက **chaos engineering** သုံးတယ် — production မှာ server တွေကို ကျပန်း သတ်ပြီး failure ကိုင်တွယ်မှုကို နေ့တိုင်း လေ့ကျင့်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Start small: restart one instance, then one service, then one zone. Each game day usually finds at least one surprise.",
        my: "သေးသေးလေးက စပါ — instance တစ်ခု restart၊ ပြီးရင် service တစ်ခု၊ ပြီးရင် zone တစ်ခု။ Game day တိုင်း အံ့သြစရာ အနည်းဆုံး တစ်ခုလောက် ရှာတွေ့လေ့ရှိတယ်။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "What redundancy can't fix", my: "Redundancy က မပြင်နိုင်တာ" },
      short: { en: "Limits", my: "ကန့်သတ်ချက်" },
      metrics: tiles(99.99, 1, 0),
      sceneState: { visible: [...all], mode: "redundant", extras: crowd },
      panel: {
        title: {
          en: "BOTH COPIES FAIL TOGETHER WHEN…",
          my: "COPY နှစ်ခုလုံး အတူ FAIL တာ…",
        },
        lines: [
          { en: "the same bug is deployed to both", my: "bug တူ နှစ်ခုလုံးဆီ deploy" },
          {
            en: "a bad config is pushed everywhere",
            my: "config မှား နေရာတိုင်း push",
          },
          { en: "a shared dependency goes down", my: "မျှသုံး dependency ကျ" },
          {
            en: "load moves to a copy that can't hold it",
            my: "မခံနိုင်တဲ့ copy ဆီ load ရွှေ့",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Redundancy protects against **independent** failures: a disk, a server, a zone. It does nothing against failures that hit every copy at once. A bad deploy or config change reaches both zones in minutes, and most real outages are changes, not hardware.",
          "And after failover, the survivors carry **all** the load. If each zone runs at 70%, losing one leaves the other at 140%. Keep enough headroom for a zone's worth of traffic, and roll out changes **gradually**, one zone at a time.",
        ],
        my: [
          "Redundancy က **သီးခြား** failure တွေကို ကာကွယ်တယ် — disk၊ server၊ zone။ Copy တိုင်းကို တစ်ပြိုင်နက် ထိတဲ့ failure တွေကို ဘာမှ မလုပ်ပေးနိုင်ဘူး။ Deploy မှား ဒါမှမဟုတ် config ပြောင်းတာ မှားတာက zone နှစ်ခုလုံးကို မိနစ်ပိုင်းအတွင်း ရောက်တယ်၊ တကယ့် outage အများစုက hardware မဟုတ်ဘဲ ပြောင်းလဲမှုတွေကြောင့်ပဲ။",
          "Failover ပြီးရင် ကျန်တဲ့ copy တွေက load **အကုန်** ထမ်းရတယ်။ Zone တစ်ခုချင်း 70% မှာ run နေရင် တစ်ခု ဆုံးရှုံးတာက ကျန်တဲ့ဟာကို 140% ဖြစ်စေတယ်။ Zone တစ်ခုစာ traffic အတွက် headroom လုံလောက်အောင် ထားပြီး ပြောင်းလဲမှုတွေကို zone တစ်ခုချင်း **တဖြည်းဖြည်း** rollout လုပ်ပါ။",
        ],
      },
      callout: {
        kind: "next",
        en: "Gradual rollouts are covered in CI/CD & Deployments. Protecting a service from too much load is next: Rate Limiting.",
        my: "တဖြည်းဖြည်း rollout လုပ်တာကို CI/CD & Deployments မှာ လေ့လာမယ်။ Load အလွန်အကျွံကနေ service ကို ကာကွယ်တာ နောက်တစ်ခု — Rate Limiting။",
      },
    },
    {
      kind: "recap",
      title: { en: "Redundancy & failover", my: "Redundancy နှင့် failover" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(99.99, 1, 0),
      sceneState: { visible: [...all], mode: "redundant", extras: crowd },
      body: {
        en: [
          "Expect parts to fail, and keep going when they do:",
          {
            list: [
              "Parts in a **chain multiply** availability down; copies in **parallel** multiply failure chances down.",
              "Remove every **single point of failure**, including DNS, certificates and people.",
              "Put copies in separate **availability zones** so they fail independently.",
              "Make **failover automatic**, safe against false alarms, and set **RTO and RPO** with the business.",
              "**Test it on purpose**, keep headroom for a lost zone, and roll out changes gradually: redundancy doesn't stop bad deploys.",
            ],
          },
        ],
        my: [
          "အစိတ်အပိုင်းတွေ fail မယ်လို့ မျှော်လင့်ထား၊ fail တဲ့အခါ ဆက်သွားနိုင်အောင် ထား —",
          {
            list: [
              "**ကွင်းဆက်** ထဲက အစိတ်အပိုင်းတွေက availability ကို မြှောက်ပြီး လျှော့တယ်၊ **ပြိုင်တူ** copy တွေက fail နိုင်ခြေကို မြှောက်ပြီး လျှော့တယ်။",
              "DNS၊ certificate နဲ့ လူတွေ အပါအဝင် **single point of failure** တိုင်းကို ဖယ်ပါ။",
              "Copy တွေကို သီးခြားစီ fail အောင် **availability zone** မတူတာတွေမှာ ထားပါ။",
              "**Failover ကို အလိုအလျောက်** ဖြစ်အောင်၊ alarm မှားကို လုံခြုံအောင် လုပ်ပြီး business နဲ့ **RTO နဲ့ RPO** သတ်မှတ်ပါ။",
              "**တမင် စမ်းပါ**၊ zone တစ်ခု ဆုံးရှုံးဖို့ headroom ထားပါ၊ ပြောင်းလဲမှုတွေကို တဖြည်းဖြည်း rollout လုပ်ပါ — redundancy က deploy မှားတာကို မတားနိုင်ဘူး။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Rate Limiting. Redundancy handles parts failing; rate limits handle too many requests arriving.",
        my: "နောက်တစ်ခု — Rate Limiting။ Redundancy က အစိတ်အပိုင်း fail တာကို ကိုင်တွယ်တယ်၊ rate limit က request အလွန်များ ရောက်လာတာကို ကိုင်တွယ်တယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A request passes through three parts in a chain, each 99.9% available. Roughly what's the total?",
        my: "Request တစ်ခုက chain ထဲက အစိတ်အပိုင်း သုံးခုကို ဖြတ်တယ်၊ တစ်ခုချင်း 99.9% available။ စုစုပေါင်း ဘယ်လောက်လဲ?",
      },
      choices: [
        { en: "99.9%", my: "99.9%" },
        { en: "About 99.7%", my: "99.7% လောက်" },
        { en: "99.99%", my: "99.99%" },
        { en: "100%", my: "100%" },
      ],
      answer: 1,
      why: {
        en: "Availabilities in a chain multiply: 0.999³ ≈ 0.997. Each added dependency lowers the total.",
        my: "Chain ထဲက availability တွေ မြှောက်တယ် — 0.999³ ≈ 0.997။ Dependency တစ်ခု ထပ်တိုင်း စုစုပေါင်း ကျတယ်။",
      },
    },
    {
      prompt: {
        en: "Why put replicas in separate availability zones rather than the same rack?",
        my: "Replica တွေကို rack တူတူမှာ မဟုတ်ဘဲ availability zone သီးခြားတွေမှာ ဘာလို့ ထားလဲ?",
      },
      choices: [
        { en: "It makes writes faster", my: "Write ပိုမြန်လို့" },
        { en: "Zones are cheaper", my: "Zone တွေ ပိုဈေးပေါ်လို့" },
        {
          en: "So they fail independently: one power or network fault can't take all of them",
          my: "သီးခြား fail ဖြစ်အောင် — ဓာတ်အား ဒါမှမဟုတ် network ချို့ယွင်းမှု တစ်ခုက အားလုံးကို မချနိုင်အောင်",
        },
        { en: "For better logging", my: "Logging ပိုကောင်းဖို့" },
      ],
      answer: 2,
      why: {
        en: "Redundancy only helps if copies don't share a failure. Zones have separate power, cooling and networking.",
        my: "Copy တွေ failure တူတူ မမျှမှပဲ redundancy က အကျိုးရှိတယ်။ Zone တွေမှာ ဓာတ်အား၊ အအေးပေးစနစ်နဲ့ network သီးခြား ရှိတယ်။",
      },
    },
    {
      prompt: {
        en: "The business says: at most 5 minutes of lost data, back within 30 minutes. Which is which?",
        my: "Business က ပြောတယ် — data အများဆုံး 5 မိနစ်စာ ပျောက်ရမယ်၊ 30 မိနစ်အတွင်း ပြန်လာရမယ်။ ဘယ်ဟာ ဘာလဲ?",
      },
      choices: [
        { en: "RTO 5 min, RPO 30 min", my: "RTO 5 မိနစ်၊ RPO 30 မိနစ်" },
        { en: "RPO 5 min, RTO 30 min", my: "RPO 5 မိနစ်၊ RTO 30 မိနစ်" },
        { en: "Both are SLOs", my: "နှစ်ခုလုံး SLO" },
        { en: "Neither", my: "ဘယ်ဟာမှ" },
      ],
      answer: 1,
      why: {
        en: "RPO is how much data you can lose; RTO is how long recovery may take. Both shape the failover design.",
        my: "RPO က data ဘယ်လောက် ပျောက်ခံနိုင်လဲ၊ RTO က recovery ဘယ်လောက်ကြာနိုင်လဲ။ နှစ်ခုလုံး failover design ကို ပုံဖော်တယ်။",
      },
    },
  ],
} satisfies LessonInput;
