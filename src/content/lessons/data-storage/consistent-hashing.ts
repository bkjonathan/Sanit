import type { LessonInput } from "@/lib/content/schema";

/**
 * Consistent Hashing: a cache cluster of three servers. Adding a fourth with
 * modulo moves most keys and floods the database; a hash ring moves only one
 * arc. Uneven arcs and failures, virtual nodes, and replication on the ring.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 *
 * Servers on the ring: A at -90°, D (joins) at -15°, B at 60°, C at 165°.
 * Shares with A, B, C: B 150° (42%), C 105° (29%), A 105° (29%).
 * D takes (-90°, -15°], 75° = 21% of keys, all from B.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(
  moved: number,
  share: number,
  hit: number,
  cpu?: number,
): Metrics {
  return [
    {
      id: "keysMoved",
      value: moved,
      unit: "%",
      health: moved <= 25 ? "ok" : moved <= 50 ? "warn" : "bad",
    },
    {
      id: "maxShare",
      value: share,
      unit: "%",
      health: share <= 36 ? "ok" : share <= 50 ? "warn" : "bad",
    },
    {
      id: "hitRate",
      value: hit,
      unit: "%",
      health: hit >= 85 ? "ok" : hit >= 60 ? "warn" : "bad",
    },
    ...(cpu === undefined
      ? []
      : [
          {
            id: "dbCpu" as const,
            value: cpu,
            unit: "%",
            health:
              cpu < 40
                ? ("ok" as const)
                : cpu < 75
                  ? ("warn" as const)
                  : ("bad" as const),
          },
        ]),
  ];
}

const three = ["ring", "app", "shard", "shard2", "shard3"] as const;
const four = [...three, "replica"] as const;

export default {
  slug: "consistent-hashing",
  section: "data-storage",
  order: 6,
  minutes: 11,
  level: "intermediate",
  title: { en: "Consistent Hashing", my: "Consistent Hashing" },
  summary: {
    en: "Spread keys over servers so that adding or losing one moves only a small slice of them. The hash ring, virtual nodes and replicas on the ring.",
    my: "Key တွေကို server တွေပေါ် ဖြန့်ပြီး တစ်လုံး ထည့်တာ ပျောက်တာ ဖြစ်ရင် အပိုင်း သေးသေးလေးကိုပဲ ရွှေ့ရအောင် လုပ်မယ်။ Hash ring၊ virtual node နဲ့ ring ပေါ်က replica။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Why modulo hashing breaks when servers change",
      my: "Server ပြောင်းရင် modulo hashing ဘာလို့ ပျက်လဲ",
    },
    {
      unlockAtStep: 3,
      en: "How the hash ring assigns keys",
      my: "Hash ring က key တွေကို ဘယ်လို ခွဲပေးလဲ",
    },
    {
      unlockAtStep: 5,
      en: "What happens when a server fails",
      my: "Server တစ်လုံး fail ရင် ဘာဖြစ်လဲ",
    },
    {
      unlockAtStep: 6,
      en: "Virtual nodes",
      my: "Virtual node",
    },
    {
      unlockAtStep: 7,
      en: "Replicating along the ring",
      my: "Ring တစ်လျှောက် replicate လုပ်နည်း",
    },
  ],
  scene: {
    nodes: ["ring", "app", "db", "shard", "replica", "shard2", "shard3"],
    // Servers sit on the ring: each cylinder's base on its point.
    layout: {
      ring: { x: 330, y: 215 },
      app: { x: 85, y: 80 },
      db: { x: 85, y: 335 },
      shard: { x: 330, y: 95 },
      replica: { x: 475, y: 156 },
      shard2: { x: 405, y: 248 },
      shard3: { x: 185, y: 198 },
    },
    names: {
      shard: { en: "Cache A", my: "Cache A" },
      shard2: { en: "Cache B", my: "Cache B" },
      shard3: { en: "Cache C", my: "Cache C" },
      replica: { en: "Cache D", my: "Cache D" },
    },
    legend: {
      request: { en: "key", my: "key" },
      fill: { en: "stored / copied", my: "သိမ်း / ကူး" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Three cache servers, one formula",
        my: "Cache server သုံးလုံး၊ ပုံသေနည်း တစ်ခု",
      },
      short: { en: "Modulo", my: "Modulo" },
      metrics: tiles(0, 34, 95, 30),
      sceneState: {
        visible: ["app", "db", "shard", "shard2", "shard3"],
        mode: "modulo",
      },
      panel: {
        title: { en: "WHICH SERVER?", my: "ဘယ် SERVER လဲ?" },
        lines: [
          { en: "server = hash(key) % 3" },
          { en: "user:17  → 2 → C" },
          { en: "user:42  → 0 → A" },
          { en: "user:99  → 1 → B", highlight: true },
        ],
      },
      body: {
        en: [
          "A site caches user profiles across **three cache servers**. To find a key's server, the app computes hash(key) % 3. It's simple, fast and even: each server holds about a third of the keys, and 95% of reads hit the cache.",
          "The database behind them sits at a calm 30%, because the caches absorb almost everything.",
        ],
        my: [
          "Site တစ်ခုက user profile တွေကို **cache server သုံးလုံး** ပေါ်မှာ cache လုပ်ထားတယ်။ Key တစ်ခုရဲ့ server ကို ရှာဖို့ app က hash(key) % 3 ကို တွက်တယ်။ ရိုးရှင်းတယ်၊ မြန်တယ်၊ ညီတယ် — server တစ်လုံးစီက key သုံးပုံတစ်ပုံလောက် ကိုင်ပြီး read ရဲ့ 95% က cache ကို hit တယ်။",
          "နောက်က database က 30% နဲ့ အေးအေးဆေးဆေး ရှိနေတယ်၊ cache တွေက အားလုံးနီးပါး ခံပေးထားလို့ပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Modulo hashing is fine as long as the number of servers never changes. It always changes.",
        my: "Server အရေအတွက် ဘယ်တော့မှ မပြောင်းရင် modulo hashing က အဆင်ပြေတယ်။ ဒါပေမဲ့ အမြဲ ပြောင်းတယ်။",
      },
    },
    {
      kind: "problem",
      title: {
        en: "Add one server, lose the cache",
        my: "Server တစ်လုံး ထည့်၊ cache ဆုံးရှုံး",
      },
      short: { en: "Miss storm", my: "Miss မုန်တိုင်း" },
      metrics: tiles(75, 25, 25, 98),
      sceneState: {
        visible: ["app", "db", "shard", "shard2", "shard3", "replica"],
        mode: "modmove",
      },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "every miss lands here",
          my: "miss တိုင်း ဒီကို ရောက်",
        },
      ],
      body: {
        en: [
          "Traffic grows and you add cache D. The formula becomes hash(key) % 4, and suddenly **three keys in four** map to a different server than before. Their data is still in the cache, but on the wrong server.",
          "The hit rate collapses from 95% to 25%. Every miss goes to the database, which jumps to 98% and starts timing out. You added capacity and caused an outage.",
        ],
        my: [
          "Traffic တိုးလာလို့ cache D ကို ထည့်လိုက်တယ်။ ပုံသေနည်းက hash(key) % 4 ဖြစ်သွားပြီး ရုတ်တရက် **key လေးခုမှာ သုံးခု** က အရင်နဲ့ မတူတဲ့ server ကို ညွှန်သွားတယ်။ သူတို့ data က cache ထဲမှာ ရှိနေဆဲ၊ ဒါပေမဲ့ server မှားမှာ။",
          "Hit rate က 95% ကနေ 25% ကို ပြိုကျသွားတယ်။ Miss တိုင်း database ဆီ သွားတော့ database က 98% ကို ခုန်တက်ပြီး timeout စဖြစ်တယ်။ Capacity တိုးလိုက်တာ outage ဖြစ်သွားတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "With modulo, going from N to N+1 servers moves about N/(N+1) of all keys: 75% at four servers, 90% at ten.",
        my: "Modulo နဲ့ဆို server N ကနေ N+1 ကို ပြောင်းရင် key အားလုံးရဲ့ N/(N+1) လောက် ရွှေ့ရတယ် — server လေးလုံးမှာ 75%၊ ဆယ်လုံးမှာ 90%။",
      },
      changes: [
        { sign: "+", en: "Cache D", my: "Cache D" },
        {
          sign: "~",
          en: "% 3 → % 4: most keys remapped",
          my: "% 3 → % 4: key အများစု နေရာပြောင်း",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "The hash ring", my: "Hash ring" },
      short: { en: "The ring", my: "Ring" },
      metrics: tiles(0, 42, 95, 30),
      sceneState: { visible: [...three], mode: "ringwalk" },
      tags: [
        {
          anchor: "shard2",
          tone: "note",
          en: "owns the arc from A to B",
          my: "A ကနေ B အထိ arc ကို ပိုင်",
        },
      ],
      body: {
        en: [
          "Imagine the hash values bent into a **circle**. Hash each server's name to put it at a point on the circle. Then hash each key to a point, and walk **clockwise** until you reach a server: that server owns the key.",
          "Each server owns the arc between itself and the previous server. Nothing depends on how many servers there are, so the formula never changes when one joins or leaves.",
        ],
        my: [
          "Hash value တွေကို **စက်ဝိုင်း** ပုံ ကွေးထားတယ်လို့ စိတ်ကူးကြည့်။ Server တစ်လုံးချင်းရဲ့ နာမည်ကို hash လုပ်ပြီး စက်ဝိုင်းပေါ်က အမှတ်တစ်ခုမှာ ထားတယ်။ ပြီးရင် key တစ်ခုချင်းကို အမှတ်တစ်ခုဆီ hash လုပ်ပြီး server တစ်လုံး ရောက်တဲ့အထိ **နာရီလက်တံအတိုင်း** လျှောက်သွား — အဲ့ server က key ကို ပိုင်တယ်။",
          "Server တစ်လုံးချင်းက ကိုယ်နဲ့ ရှေ့က server ကြားက arc ကို ပိုင်တယ်။ Server ဘယ်နှလုံး ရှိလဲ ဆိုတာပေါ် ဘာမှ မမူတည်တော့ တစ်လုံး ဝင်တာ ထွက်တာ ဖြစ်လည်း ပုံသေနည်း မပြောင်းဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Consistent hashing: the position of every key and server is fixed. Only the boundaries move when servers come and go.",
        my: "Consistent hashing — key နဲ့ server တိုင်းရဲ့ နေရာက ပုံသေ။ Server တွေ ဝင်ထွက်တဲ့အခါ နယ်နိမိတ်တွေပဲ ရွှေ့တယ်။",
      },
    },
    {
      kind: "solution",
      title: {
        en: "A server joins: one arc moves",
        my: "Server တစ်လုံး ဝင်လာ — arc တစ်ခုပဲ ရွှေ့",
      },
      short: { en: "Join", my: "ဝင်လာ" },
      metrics: tiles(21, 29, 79, 45),
      sceneState: { visible: [...four], mode: "ringadd" },
      tags: [
        {
          anchor: "shard2",
          tone: "good",
          en: "hands D only its arc",
          my: "D ကို သူ့ arc ပဲ လွှဲ",
        },
      ],
      body: {
        en: [
          "Now add cache D. It lands on the ring between A and B, so it takes over **only the keys in that arc**, the ones that used to walk on to B. Every other key still reaches the same server as before.",
          "Only 21% of keys move, not 75%. The hit rate dips briefly to 79% while D warms up, the database rises to 45% and back, and nobody gets paged.",
        ],
        my: [
          "အခု cache D ထည့်လိုက်။ Ring ပေါ်မှာ A နဲ့ B ကြားမှာ ကျတော့ **အဲ့ arc ထဲက key တွေကိုပဲ** ယူတယ် — အရင်က B ဆီ ဆက်လျှောက်သွားခဲ့တဲ့ key တွေ။ ကျန်တဲ့ key တိုင်း အရင် server ဆီကိုပဲ ရောက်နေဆဲ။",
          "Key 75% မဟုတ်ဘဲ 21% ပဲ ရွှေ့တယ်။ D warm up ဖြစ်နေတုန်း hit rate က 79% ကို ခဏ ကျ၊ database က 45% ကို တက်ပြီး ပြန်ကျ၊ ဘယ်သူ့ကိုမှ page မခေါ်ရဘူး။",
        ],
      },
      callout: {
        kind: "good",
        en: "On average, adding one server to N moves about 1/(N+1) of the keys: the minimum possible, since the new server must own something.",
        my: "ပျမ်းမျှအားဖြင့် server N လုံးမှာ တစ်လုံး ထည့်ရင် key ရဲ့ 1/(N+1) လောက်ပဲ ရွှေ့တယ် — server အသစ်က တစ်ခုခုတော့ ပိုင်ရမှာမို့ ဖြစ်နိုင်သမျှ အနည်းဆုံးပဲ။",
      },
      changes: [
        { sign: "+", en: "Cache D on the ring", my: "Ring ပေါ်မှာ Cache D" },
        {
          sign: "~",
          en: "21% of keys B → D",
          my: "Key 21% B → D",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "A server fails: its neighbour takes it all",
        my: "Server fail — ဘေးကလူက အကုန် ယူရ",
      },
      short: { en: "Failure", my: "Fail" },
      metrics: tiles(42, 71, 58, 70),
      sceneState: {
        visible: [...three],
        mode: "ringwalk",
        down: ["shard2"],
      },
      tags: [
        {
          anchor: "shard3",
          tone: "bad",
          en: "now owns 71% of keys",
          my: "အခု key 71% ပိုင်",
        },
      ],
      body: {
        en: [
          "Back to three servers, and cache B dies. Its keys keep walking clockwise to the **next** server, C. Only B's keys move, which is good. But C now owns B's arc plus its own: **71% of all keys** on one machine.",
          "There's a second flaw too. With only three points, arcs are uneven by chance: B already owned 42% before it failed. A few random points rarely split a circle fairly.",
        ],
        my: [
          "Server သုံးလုံးကို ပြန်သွား၊ cache B သေသွားတယ်။ သူ့ key တွေက **နောက်** server ဖြစ်တဲ့ C ဆီ နာရီလက်တံအတိုင်း ဆက်လျှောက်သွားတယ်။ B ရဲ့ key တွေပဲ ရွှေ့တာ ကောင်းတယ်။ ဒါပေမဲ့ C က အခု B ရဲ့ arc ရော ကိုယ့် arc ရော ပိုင်သွားပြီ — **key အားလုံးရဲ့ 71%** စက်တစ်လုံးပေါ်မှာ။",
          "ဒုတိယ အားနည်းချက်လည်း ရှိတယ်။ အမှတ် သုံးခုပဲ ရှိတော့ arc တွေ ကံအလျောက် မညီဘူး — B က fail မဖြစ်ခင်ကတည်းက 42% ပိုင်ခဲ့ပြီ။ ကျပန်း အမှတ် အနည်းငယ်က စက်ဝိုင်းကို တရားမျှတအောင် ခွဲပေးဖို့ ရှားတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "A neighbour suddenly getting double the load can fail too, and pass everything on to its own neighbour: a cascade.",
        my: "ရုတ်တရက် load နှစ်ဆ ရလာတဲ့ ဘေးကလူကလည်း fail နိုင်ပြီး အကုန်ကို သူ့ဘေးကလူဆီ ဆက်လွှဲမယ် — cascade ပဲ။",
      },
    },
    {
      kind: "solution",
      title: { en: "Virtual nodes", my: "Virtual node" },
      short: { en: "Vnodes", my: "Vnode" },
      metrics: tiles(0, 35, 95, 30),
      sceneState: {
        visible: [...three],
        mode: "vnodes",
        extras: { vnodes: true },
      },
      panel: {
        title: { en: "VIRTUAL NODES", my: "VIRTUAL NODE" },
        lines: [
          { en: "A → hash('A#1'), hash('A#2') … ×150" },
          { en: "B, C the same", my: "B, C လည်း အတူတူ" },
          { en: "shares ≈ 33% ± 3%", my: "ဝေစု ≈ 33% ± 3%" },
          {
            en: "B fails → its arcs go to A and C",
            my: "B fail → သူ့ arc တွေ A နဲ့ C ဆီ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          'Fix both flaws at once: put each server on the ring **many times**, say 150 points per server, by hashing "A#1", "A#2" and so on. Each server now owns hundreds of short arcs scattered around the circle.',
          "With so many arcs, shares even out to about a third each. And when B fails, its arcs are spread around the ring, so their keys go to **many different neighbours**, A and C roughly equally, not all to one.",
        ],
        my: [
          'အားနည်းချက် နှစ်ခုလုံးကို တစ်ပြိုင်နက် ပြင် — server တစ်လုံးချင်းကို ring ပေါ်မှာ **အကြိမ်များစွာ** ထား၊ ဥပမာ server တစ်လုံးကို အမှတ် ၁၅၀၊ "A#1"၊ "A#2" စသဖြင့် hash လုပ်ပြီး။ အခု server တစ်လုံးချင်းက စက်ဝိုင်းတစ်ဝိုက် ပြန့်ကျဲနေတဲ့ arc တိုတို ရာချီကို ပိုင်တယ်။',
          "Arc တွေ ဒီလောက်များတော့ ဝေစုတွေက တစ်လုံးကို သုံးပုံတစ်ပုံလောက်စီ ညီသွားတယ်။ B fail ရင် သူ့ arc တွေက ring တစ်ဝိုက် ပြန့်နေတော့ key တွေက **ဘေးကလူ အမျိုးမျိုး** ဆီ သွားတယ် — တစ်လုံးတည်းဆီ အကုန် မဟုတ်ဘဲ A နဲ့ C ဆီ အတော်အတန် ညီညီ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Virtual nodes also handle mixed machine sizes: give a server twice the memory twice as many points.",
        my: "Virtual node တွေက စက် size မတူတာကိုလည်း ကိုင်တွယ်ပေးတယ် — memory နှစ်ဆရှိတဲ့ server ကို အမှတ် နှစ်ဆ ပေး။",
      },
      changes: [
        {
          sign: "+",
          en: "150 virtual nodes per server",
          my: "Server တစ်လုံး virtual node ၁၅၀",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Replicas along the ring",
        my: "Ring တစ်လျှောက် replica",
      },
      short: { en: "Replicas", my: "Replica" },
      metrics: tiles(0, 35, 96, 28),
      sceneState: { visible: [...three], mode: "ringreplicas" },
      tags: [
        {
          anchor: "shard3",
          tone: "good",
          en: "owner + next server",
          my: "ပိုင်ရှင် + နောက် server",
        },
      ],
      body: {
        en: [
          "Databases built on a ring, like Cassandra and DynamoDB, use it for copies too: store each key on its owner **and the next one or two servers** clockwise (skipping other virtual nodes of the same machine).",
          "If the owner dies, the next server already has the data. Nothing needs to be copied in a hurry, and reads continue from the survivor.",
        ],
        my: [
          "Ring ပေါ်မှာ တည်ဆောက်ထားတဲ့ database တွေ (Cassandra၊ DynamoDB လို) က copy တွေအတွက်လည်း သုံးတယ် — key တစ်ခုချင်းကို ပိုင်ရှင်ဆီ **နဲ့ နာရီလက်တံအတိုင်း နောက် server တစ်လုံး နှစ်လုံး** ဆီ သိမ်းတယ် (စက်တူတူရဲ့ တခြား virtual node တွေကို ကျော်ပြီး)။",
          "ပိုင်ရှင် သေသွားရင် နောက် server မှာ data ရှိပြီးသား။ အလောတကြီး ကူးစရာ မလိုဘဲ ကျန်ခဲ့တဲ့ server ကနေ ဆက်ဖတ်လို့ရတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "The ring answers two questions with one structure: who owns a key, and who keeps its copies.",
        my: "Ring က structure တစ်ခုတည်းနဲ့ မေးခွန်း နှစ်ခုကို ဖြေတယ် — key ကို ဘယ်သူ ပိုင်လဲ၊ copy တွေကို ဘယ်သူ ထိန်းလဲ။",
      },
    },
    {
      kind: "insight",
      title: { en: "Where you'll meet it", my: "ဘယ်မှာ တွေ့ရမလဲ" },
      short: { en: "In practice", my: "လက်တွေ့" },
      metrics: tiles(0, 35, 95, 30),
      sceneState: {
        visible: [...three],
        mode: "vnodes",
        extras: { vnodes: true },
      },
      panel: {
        title: { en: "USED IN", my: "သုံးတဲ့ နေရာ" },
        lines: [
          {
            en: "cache clients (memcached, Redis)",
            my: "cache client (memcached၊ Redis)",
          },
          { en: "Cassandra, DynamoDB, Riak" },
          { en: "load balancers, CDNs", my: "load balancer၊ CDN" },
          {
            en: "alt: rendezvous, jump hash",
            my: "အစား: rendezvous၊ jump hash",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "You rarely write a ring yourself. It's inside **cache client libraries**, which pick a server for each key, inside partitioned databases, and inside load balancers that want the same user to reach the same backend.",
          "There are cousins with the same goal: **rendezvous hashing** scores every server for each key and picks the highest, and **jump hash** is tiny and perfectly even for numbered servers. All of them move only about 1/N of keys when N changes.",
        ],
        my: [
          "Ring ကို ကိုယ်တိုင် ရေးရတာ ရှားတယ်။ Key တစ်ခုချင်းအတွက် server ရွေးပေးတဲ့ **cache client library** တွေထဲမှာ၊ partition လုပ်ထားတဲ့ database တွေထဲမှာ၊ user တူကို backend တူဆီ ရောက်စေချင်တဲ့ load balancer တွေထဲမှာ ပါပြီးသား။",
          "ရည်ရွယ်ချက်တူတဲ့ ဝမ်းကွဲတွေ ရှိတယ် — **rendezvous hashing** က key တစ်ခုချင်းအတွက် server တိုင်းကို အမှတ်ပေးပြီး အမြင့်ဆုံးကို ရွေးတယ်၊ **jump hash** က သေးသေးလေးပြီး နံပါတ်တပ်ထားတဲ့ server တွေအတွက် လုံးဝ ညီတယ်။ အားလုံးက N ပြောင်းရင် key ရဲ့ 1/N လောက်ပဲ ရွှေ့တယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Every client must use the same ring with the same servers. Two clients with different server lists will disagree about where keys live.",
        my: "Client တိုင်းက server တူတူပါတဲ့ ring တူတူကို သုံးရမယ်။ Server list မတူတဲ့ client နှစ်ခုက key ဘယ်မှာ ရှိလဲ ဆိုတာ သဘောမတူ ဖြစ်ကုန်မယ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "Consistent hashing", my: "Consistent hashing" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(0, 35, 95, 30),
      sceneState: {
        visible: [...three],
        mode: "vnodes",
        extras: { vnodes: true },
      },
      body: {
        en: [
          "Change the servers, not the whole map:",
          {
            list: [
              "**Modulo** hashing remaps most keys when the server count changes, and a cache cluster turns that into a miss storm.",
              "On a **hash ring**, a key belongs to the first server clockwise; adding a server moves only the keys in its arc.",
              "With few points, arcs are **uneven** and a failure dumps everything on one neighbour.",
              "**Virtual nodes** put each server on the ring many times: even shares, and failures spread out.",
              "The ring also places **replicas**: the next servers clockwise keep copies.",
            ],
          },
        ],
        my: [
          "Map တစ်ခုလုံး မဟုတ်ဘဲ server တွေကိုပဲ ပြောင်း —",
          {
            list: [
              "**Modulo** hashing က server အရေအတွက် ပြောင်းရင် key အများစုကို နေရာပြောင်းစေတယ်၊ cache cluster မှာ miss မုန်တိုင်း ဖြစ်စေတယ်။",
              "**Hash ring** ပေါ်မှာ key တစ်ခုက နာရီလက်တံအတိုင်း ပထမဆုံး server ကို ပိုင်တယ်၊ server ထည့်ရင် သူ့ arc ထဲက key တွေပဲ ရွှေ့တယ်။",
              "အမှတ် နည်းရင် arc တွေ **မညီ** ဘူး၊ fail ရင် ဘေးကလူ တစ်ယောက်တည်းဆီ အကုန် ကျတယ်။",
              "**Virtual node** တွေက server တစ်လုံးချင်းကို ring ပေါ် အကြိမ်များစွာ ထားတယ် — ဝေစု ညီ၊ fail ရင် ပြန့်သွားတယ်။",
              "Ring က **replica** တွေကိုလည်း နေရာချပေးတယ် — နာရီလက်တံအတိုင်း နောက် server တွေက copy ထိန်းတယ်။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Unique IDs at Scale. With data spread across many machines, how do you give every new row an ID that no other machine will also use?",
        my: "နောက်တစ်ခု — Unique IDs at Scale။ Data က စက်အများကြီးပေါ် ပြန့်နေတဲ့အခါ row အသစ်တိုင်းကို တခြားစက် ဘယ်တစ်လုံးကမှ မသုံးမယ့် ID ကို ဘယ်လို ပေးမလဲ?",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A cache cluster uses hash(key) % N. You add one server to ten. Roughly what share of keys move?",
        my: "Cache cluster က hash(key) % N သုံးတယ်။ ဆယ်လုံးကို တစ်လုံး ထပ်ထည့်တယ်။ Key ဘယ်လောက် ရွှေ့ရလဲ?",
      },
      choices: [
        { en: "About 9%", my: "9% လောက်" },
        { en: "About 90%", my: "90% လောက်" },
        { en: "None", my: "တစ်ခုမှ" },
        { en: "Exactly 50%", my: "50% အတိအကျ" },
      ],
      answer: 1,
      why: {
        en: "Changing N changes almost every key's remainder, so most keys land somewhere new: a miss storm.",
        my: "N ပြောင်းရင် key တိုင်းနီးပါးရဲ့ အကြွင်း ပြောင်းတော့ key အများစု နေရာအသစ် ရောက်တယ် — miss storm။",
      },
    },
    {
      prompt: {
        en: "On a hash ring, which keys move when a server joins?",
        my: "Hash ring ပေါ်မှာ server တစ်ခု ဝင်လာရင် ဘယ် key တွေ ရွှေ့လဲ?",
      },
      choices: [
        {
          en: "Only those in the arc it takes over",
          my: "သူယူလိုက်တဲ့ arc ထဲက key တွေပဲ",
        },
        { en: "All of them", my: "အားလုံး" },
        { en: "Half of them", my: "တစ်ဝက်" },
        { en: "None ever move", my: "ဘယ်တော့မှ မရွှေ့" },
      ],
      answer: 0,
      why: {
        en: "Each key belongs to the first server clockwise, so a newcomer takes only the keys between it and its neighbour.",
        my: "Key တစ်ခုချင်းက clockwise ပထမ server ပိုင်တော့ အသစ်က သူနဲ့ ဘေးချင်းကြားက key တွေကိုပဲ ယူတယ်။",
      },
    },
    {
      prompt: {
        en: "Why put each server on the ring many times as virtual nodes?",
        my: "Server တစ်ခုချင်းကို virtual node အဖြစ် ring ပေါ် အကြိမ်များစွာ ဘာလို့ ထားလဲ?",
      },
      choices: [
        { en: "To use more memory", my: "Memory ပိုသုံးဖို့" },
        {
          en: "For even shares, and so a failure spreads its keys over many servers",
          my: "ညီတဲ့ ဝေစုအတွက်၊ fail ရင် key တွေ server အများကြီးဆီ ပြန့်အောင်",
        },
        { en: "To make hashing slower", my: "Hashing နှေးအောင်" },
        { en: "Because rings need 100 servers", my: "Ring မှာ server 100 လိုလို့" },
      ],
      answer: 1,
      why: {
        en: "With few points, arcs are uneven and one neighbour inherits everything. Many points smooth both out.",
        my: "Point နည်းရင် arc တွေ မညီပြီး ဘေးချင်း တစ်ခုက အားလုံး အမွေရတယ်။ Point များရင် နှစ်ခုလုံး ညီသွားတယ်။",
      },
    },
  ],
} satisfies LessonInput;
