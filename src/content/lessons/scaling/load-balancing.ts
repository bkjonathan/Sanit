import type { LessonInput } from "@/lib/content/schema";

/**
 * Load Balancing: three app servers, and the job of choosing which one gets
 * each request. Round robin, uneven work, least connections, dead servers and
 * health checks, layer 4 vs 7, sticky sessions, and the balancer's own failure.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];
type Health = "ok" | "warn" | "bad";

const load = (v: number): Health => (v < 70 ? "ok" : v < 90 ? "warn" : "bad");

/** Each server's busy, then P95 latency or (with `errors`) the error rate. */
function tiles(
  b1: number,
  b2: number,
  b3: number,
  fourth: { p95: number } | { errors: number },
): Metrics {
  return [
    { id: "busy1", value: b1, unit: "%", health: load(b1) },
    { id: "busy2", value: b2, unit: "%", health: load(b2) },
    { id: "busy3", value: b3, unit: "%", health: load(b3) },
    "p95" in fourth
      ? {
          id: "p95",
          value: fourth.p95,
          unit: "ms",
          health: fourth.p95 < 200 ? "ok" : fourth.p95 < 600 ? "warn" : "bad",
        }
      : {
          id: "errors",
          value: fourth.errors,
          unit: "%",
          health: fourth.errors === 0 ? "ok" : "bad",
        },
  ];
}

const all = ["users", "lb", "app", "app2", "app3"] as const;
const crowd = { users: 40000 };

export default {
  slug: "load-balancing",
  section: "scaling",
  order: 2,
  minutes: 12,
  level: "beginner",
  title: { en: "Load Balancing", my: "Load Balancing" },
  summary: {
    en: "One address in front of many servers. How a load balancer picks a server, notices a dead one, and avoids becoming the weak spot itself.",
    my: "Server အများကြီးရဲ့ ရှေ့မှာ address တစ်ခုတည်း။ Load balancer က server ကို ဘယ်လို ရွေးလဲ၊ သေနေတဲ့ server ကို ဘယ်လို သိလဲ၊ ကိုယ်တိုင် အားနည်းချက် မဖြစ်အောင် ဘယ်လို ရှောင်လဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What a load balancer does",
      my: "Load balancer က ဘာလုပ်လဲ",
    },
    {
      unlockAtStep: 4,
      en: "Round robin vs least connections",
      my: "Round robin နဲ့ least connections",
    },
    {
      unlockAtStep: 6,
      en: "Health checks",
      my: "Health check",
    },
    {
      unlockAtStep: 7,
      en: "Layer 4 vs layer 7 balancing",
      my: "Layer 4 နဲ့ layer 7 balancing",
    },
    {
      unlockAtStep: 8,
      en: "Why sticky sessions are a trap",
      my: "Sticky session က ဘာလို့ ထောင်ချောက်လဲ",
    },
    {
      unlockAtStep: 9,
      en: "Keeping the balancer itself up",
      my: "Balancer ကိုယ်တိုင် မကျအောင် ထိန်းနည်း",
    },
  ],
  scene: {
    nodes: ["users", "lb", "app", "app2", "app3"],
    // Servers in a column; badges to their right, tags below the badges.
    layout: {
      users: { x: 110, y: 322 },
      lb: { x: 225, y: 200 },
      app: {
        x: 420,
        y: 85,
        badge: { x: 102, y: 0 },
        tag: { x: 102, y: 28 },
      },
      app2: {
        x: 420,
        y: 200,
        badge: { x: 102, y: 0 },
        tag: { x: 102, y: 28 },
      },
      app3: {
        x: 420,
        y: 315,
        badge: { x: 102, y: 0 },
        tag: { x: 102, y: 28 },
      },
    },
    // The servers fill the right side.
    panel: "top-left",
    names: {
      app: { en: "Server 1", my: "Server 1" },
      app2: { en: "Server 2", my: "Server 2" },
      app3: { en: "Server 3", my: "Server 3" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Everyone knocks on one door",
        my: "လူတိုင်း တံခါး တစ်ပေါက်တည်းကို ခေါက်",
      },
      short: { en: "One door", my: "တံခါးတစ်ပေါက်" },
      metrics: tiles(96, 2, 2, { p95: 1500 }),
      sceneState: { visible: [...all], mode: "pinned", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "api.shop.com → here",
          my: "api.shop.com → ဒီကို",
        },
      ],
      body: {
        en: [
          "You've scaled out to three servers. But the app and the website still call **one address**, api.shop.com, and it points at server 1. Server 1 is 96% busy; servers 2 and 3 sit almost idle.",
          "More servers only help if requests actually reach them. Something has to stand in front, take every request, and **share the work out**.",
        ],
        my: [
          "Server သုံးလုံးအထိ scale out လုပ်ပြီးပြီ။ ဒါပေမဲ့ app နဲ့ website က **address တစ်ခုတည်း** — api.shop.com — ကိုပဲ ခေါ်နေတုန်း၊ အဲ့ဒါက server 1 ကို ညွှန်နေတယ်။ Server 1 က 96% busy ဖြစ်နေပြီး server 2 နဲ့ 3 က အလုပ်မရှိသလောက်ပဲ။",
          "Request တွေ တကယ်ရောက်မှ server ပိုများတာ အကျိုးရှိတာ။ ရှေ့မှာ တစ်ခုခု ရပ်ပြီး request တိုင်းကို လက်ခံ၊ **အလုပ်ကို ခွဲဝေပေး** ရမယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Listing every server's IP in DNS spreads users a little, but browsers cache the answer and keep calling a dead server. It's not real balancing.",
        my: "Server တိုင်းရဲ့ IP ကို DNS မှာ ထည့်ထားရင် user တွေကို နည်းနည်း ခွဲပေးတယ်၊ ဒါပေမဲ့ browser တွေက အဖြေကို cache လုပ်ထားပြီး သေနေတဲ့ server ကို ဆက်ခေါ်နေတတ်တယ်။ တကယ့် balancing မဟုတ်ဘူး။",
      },
    },
    {
      kind: "solution",
      title: {
        en: "A load balancer in front",
        my: "ရှေ့မှာ load balancer တစ်ခု",
      },
      short: { en: "Round robin", my: "Round robin" },
      metrics: tiles(38, 38, 38, { p95: 80 }),
      sceneState: { visible: [...all], mode: "roundrobin", extras: crowd },
      tags: [
        {
          anchor: "lb",
          tone: "good",
          en: "1 → 2 → 3 → 1 …",
          my: "1 → 2 → 3 → 1 …",
        },
      ],
      body: {
        en: [
          "Point api.shop.com at a **load balancer** instead. It's the one address clients know. Behind it sits a pool of servers that clients never see, so you can add or remove servers without telling anyone.",
          "The simplest way to choose is **round robin**: server 1, then 2, then 3, then 1 again. With requests that all cost about the same, each server gets a third of the traffic, and all three sit at a calm 38%.",
        ],
        my: [
          "api.shop.com ကို **load balancer** ဆီ ညွှန်လိုက်။ Client တွေ သိတဲ့ address တစ်ခုတည်းက အဲ့ဒါပဲ။ နောက်ကွယ်မှာ client တွေ ဘယ်တော့မှ မမြင်ရတဲ့ server pool ရှိတယ်၊ ဒါကြောင့် ဘယ်သူ့ကိုမှ မပြောဘဲ server ထည့်လို့ ဖြုတ်လို့ ရတယ်။",
          "ရွေးနည်း အရိုးရှင်းဆုံးက **round robin** — server 1၊ ပြီးရင် 2၊ ပြီးရင် 3၊ ပြီးရင် 1 ပြန်။ Request တိုင်း ကုန်ကျစရိတ် သိပ်မကွာရင် server တစ်လုံးစီ traffic ရဲ့ သုံးပုံတစ်ပုံ ရပြီး သုံးလုံးလုံး 38% မှာ အေးအေးဆေးဆေး ရှိနေမယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Clients talk to one stable address; the pool behind it can change freely. That separation is what makes scaling out practical.",
        my: "Client တွေက မပြောင်းတဲ့ address တစ်ခုနဲ့ပဲ ပြောတယ်၊ နောက်က pool ကတော့ စိတ်ကြိုက် ပြောင်းလို့ရတယ်။ ဒီလို ခွဲထားတာကြောင့် scale out က လက်တွေ့ လုပ်လို့ရတာ။",
      },
      changes: [
        { sign: "+", en: "Load balancer", my: "Load balancer" },
        {
          sign: "~",
          en: "DNS → the balancer",
          my: "DNS → balancer ကို",
        },
      ],
    },
    {
      kind: "problem",
      title: {
        en: "Not every request costs the same",
        my: "Request တိုင်း ကုန်ကျစရိတ် မတူ",
      },
      short: { en: "Uneven work", my: "အလုပ် မညီ" },
      metrics: tiles(45, 93, 44, { p95: 900 }),
      sceneState: { visible: [...all], mode: "uneven", extras: crowd },
      tags: [
        {
          anchor: "app2",
          tone: "bad",
          en: "3 slow exports piled up",
          my: "နှေးတဲ့ export ၃ ခု စုနေ",
        },
      ],
      body: {
        en: [
          "Most requests take 20 ms, but a sales report export takes **2 seconds**. Round robin only counts turns, not work. By bad luck, several exports land on server 2 in a row. It's now 93% busy while the others coast.",
          "Every ordinary request that round robin sends to server 2 waits behind those exports. A third of your users get slow pages, even though the fleet as a whole has plenty of room.",
        ],
        my: [
          "Request အများစုက 20 ms ပဲ ကြာတယ်၊ ဒါပေမဲ့ sales report export က **၂ စက္ကန့်** ကြာတယ်။ Round robin က အလှည့်ကိုပဲ ရေတွက်တာ၊ အလုပ်ကို မရေတွက်ဘူး။ ကံဆိုးပြီး export တော်တော်များများ server 2 ဆီ ဆက်တိုက် ရောက်သွားတယ်။ အခု server 2 က 93% busy ဖြစ်နေပြီး ကျန်တာတွေက အေးဆေးပဲ။",
          "Round robin က server 2 ဆီ ပို့လိုက်တဲ့ ရိုးရိုး request တိုင်း အဲ့ export တွေ နောက်မှာ စောင့်ရတယ်။ Fleet တစ်ခုလုံးမှာ နေရာ အများကြီး ကျန်နေပေမဲ့ user သုံးပုံတစ်ပုံ page နှေးတာ ကြုံရတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Round robin assumes equal requests and equal servers. Real traffic has both slow requests and mixed machine sizes.",
        my: "Round robin က request တွေ တူတယ်၊ server တွေ တူတယ်လို့ ယူဆတယ်။ တကယ့် traffic မှာ နှေးတဲ့ request တွေလည်း ပါတယ်၊ စက် size လည်း ရောနေတတ်တယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Least connections", my: "Least connections" },
      short: { en: "Least conn.", my: "Least conn." },
      metrics: tiles(60, 62, 59, { p95: 140 }),
      sceneState: { visible: [...all], mode: "leastconn", extras: crowd },
      panel: {
        title: { en: "OPEN REQUESTS", my: "လက်ရှိ REQUEST" },
        lines: [
          { en: "server 1   4" },
          { en: "server 2   9  (2 exports)", my: "server 2   9  (export 2 ခု)" },
          {
            en: "server 3   3  ← next one goes here",
            my: "server 3   3  ← နောက်တစ်ခု ဒီကို",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Smarter: the balancer counts how many requests each server is **still working on**, and sends the next one to the server with the fewest. A server stuck on exports has many open requests, so new work flows around it.",
          "This is **least connections**. It adapts on its own to slow requests and to servers of different sizes. A cheap variant, **power of two choices**, picks two servers at random and sends to the less busy of the pair, which works almost as well with far less bookkeeping.",
        ],
        my: [
          "ပိုတော်တဲ့နည်း — balancer က server တစ်လုံးချင်းစီ **လုပ်နေဆဲ** request ဘယ်နှခု ရှိလဲ ရေတွက်ပြီး နောက် request ကို အနည်းဆုံး server ဆီ ပို့တယ်။ Export တွေနဲ့ ပိတ်မိနေတဲ့ server မှာ open request များနေတော့ အလုပ်သစ်တွေက အဲ့ဒါကို ရှောင်သွားတယ်။",
          "ဒါကို **least connections** လို့ ခေါ်တယ်။ နှေးတဲ့ request တွေ၊ size မတူတဲ့ server တွေကို သူ့အလိုလို လိုက်ညှိပေးတယ်။ ဈေးပေါတဲ့ ပုံစံကွဲ **power of two choices** ကတော့ server နှစ်လုံးကို random ရွေးပြီး နှစ်လုံးထဲက အလုပ်နည်းတဲ့ဆီ ပို့တယ် — စာရင်းကိုင်တာ အများကြီး မလိုဘဲ အလားတူ ကောင်းကောင်း အလုပ်လုပ်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Different machine sizes? Weighted round robin sends a 16-core server four times as many requests as a 4-core one.",
        my: "စက် size မတူဘူးလား? Weighted round robin က core 16 server ကို core 4 server ထက် request လေးဆ ပို့ပေးတယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Round robin → least connections",
          my: "Round robin → least connections",
        },
      ],
    },
    {
      kind: "problem",
      title: {
        en: "A server dies quietly",
        my: "Server တစ်လုံး တိတ်တိတ်လေး သေသွား",
      },
      short: { en: "Dead server", my: "သေနေတဲ့ server" },
      metrics: tiles(40, 0, 40, { errors: 33 }),
      sceneState: {
        visible: [...all],
        mode: "blackhole",
        down: ["app2"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "app2",
          tone: "bad",
          en: "out of memory · still in rotation",
          my: "memory ကုန် · rotation ထဲ ရှိနေဆဲ",
        },
      ],
      body: {
        en: [
          "At 2 am, server 2 runs out of memory and its process dies. The machine is still on the network, but nothing answers. The balancer doesn't know, so it keeps sending server 2 **its share of requests**.",
          "Every one of them fails. A third of your users see errors, all night, while servers 1 and 3 would happily have taken the extra load.",
        ],
        my: [
          "ညနှစ်နာရီမှာ server 2 ရဲ့ memory ကုန်ပြီး process သေသွားတယ်။ စက်က network ပေါ်မှာ ရှိနေတုန်းပဲ၊ ဒါပေမဲ့ ဘာမှ မဖြေတော့ဘူး။ Balancer က မသိတော့ server 2 ကို **သူ့ဝေစု request တွေ** ဆက်ပို့နေတယ်။",
          "အဲ့ request တိုင်း fail တယ်။ Server 1 နဲ့ 3 က load အပိုကို ပျော်ပျော်ကြီး ယူပေးနိုင်ရဲ့သားနဲ့ user သုံးပုံတစ်ပုံ တစ်ညလုံး error မြင်နေရတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Balancing is only half the job. The other half is knowing which servers are able to take traffic right now.",
        my: "Balancing က အလုပ်ရဲ့ တစ်ဝက်ပဲ။ ကျန်တစ်ဝက်က အခု traffic ယူနိုင်တဲ့ server တွေ ဘယ်ဟာလဲ ဆိုတာ သိဖို့ပဲ။",
      },
    },
    {
      kind: "solution",
      title: { en: "Health checks", my: "Health check" },
      short: { en: "Health checks", my: "Health check" },
      metrics: tiles(57, 0, 57, { errors: 0 }),
      sceneState: {
        visible: [...all],
        mode: "health",
        down: ["app2"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "app2",
          tone: "note",
          en: "3 failed checks → removed",
          my: "check ၃ ခါ fail → ဖယ်ထုတ်",
        },
      ],
      panel: {
        title: { en: "HEALTH CHECK", my: "HEALTH CHECK" },
        lines: [
          { en: "GET /health every 5 s", my: "၅ စက္ကန့်တိုင်း GET /health" },
          { en: "timeout 2 s" },
          {
            en: "3 fails in a row → out",
            my: "ဆက်တိုက် ၃ ခါ fail → ထုတ်",
            highlight: true,
          },
          { en: "2 passes → back in", my: "၂ ခါ pass → ပြန်ထည့်" },
        ],
      },
      body: {
        en: [
          "The balancer now asks every server **GET /health** every few seconds. Server 2 fails three checks in a row, about 15 seconds, and the balancer **takes it out of rotation**. Errors drop to zero; servers 1 and 3 carry the load at 57%.",
          "When server 2 restarts and passes two checks, it's put back automatically. Nobody has to be woken up to fix the routing.",
        ],
        my: [
          "အခု balancer က server တိုင်းကို စက္ကန့်အနည်းငယ်တိုင်း **GET /health** မေးတယ်။ Server 2 က ဆက်တိုက် check သုံးခါ fail တယ် (၁၅ စက္ကန့်လောက်)၊ balancer က **rotation ထဲက ထုတ်လိုက်တယ်**။ Error သုည ဖြစ်သွားပြီး server 1 နဲ့ 3 က 57% နဲ့ load ကို ထမ်းထားတယ်။",
          "Server 2 restart ဖြစ်ပြီး check နှစ်ခါ pass ရင် အလိုလို ပြန်ထည့်ပေးတယ်။ Routing ပြင်ဖို့ ဘယ်သူ့ကိုမှ အိပ်ရာက နိုးစရာ မလိုဘူး။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Keep /health honest but cheap. If it checks the database and the database blips, every server fails at once and the balancer removes them all.",
        my: "/health ကို ရိုးသားအောင် ဒါပေမဲ့ ပေါ့ပါးအောင် ထားပါ။ Database ကိုပါ စစ်ထားပြီး database ခဏ ထစ်သွားရင် server အားလုံး တစ်ပြိုင်နက် fail ပြီး balancer က အကုန် ဖယ်ထုတ်လိုက်လိမ့်မယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Health check every 5 s",
          my: "၅ စက္ကန့်တိုင်း health check",
        },
        {
          sign: "-",
          en: "Server 2 out of rotation",
          my: "Server 2 ကို rotation ထဲက ထုတ်",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Layer 4 or layer 7", my: "Layer 4 လား layer 7 လား" },
      short: { en: "L4 / L7", my: "L4 / L7" },
      metrics: tiles(35, 35, 70, { p95: 90 }),
      sceneState: { visible: [...all], mode: "bypath", extras: crowd },
      tags: [
        {
          anchor: "app3",
          tone: "note",
          en: "/upload only",
          my: "/upload သီးသန့်",
        },
      ],
      panel: {
        title: { en: "WHAT IT CAN SEE", my: "ဘာကို မြင်နိုင်လဲ" },
        lines: [
          {
            en: "L4: IP + port → forward bytes",
            my: "L4: IP + port → byte တွေ လွှဲ",
          },
          {
            en: "L7: path, headers, cookies",
            my: "L7: path၊ header၊ cookie",
            highlight: true,
          },
          {
            en: "/api/*    → servers 1, 2",
            my: "/api/*    → server 1, 2",
          },
          { en: "/upload/* → server 3", my: "/upload/* → server 3" },
        ],
      },
      body: {
        en: [
          "Balancers come in two kinds. A **layer 4** balancer sees only IP addresses and ports. It forwards each connection's bytes without reading them: very fast, but blind to what's being asked.",
          "A **layer 7** balancer speaks HTTP. It decrypts TLS, reads the path and headers, and can route by them: here, big uploads go to server 3, which has fast disks, and API calls to servers 1 and 2. It costs more CPU per request, and it's what most web apps use.",
        ],
        my: [
          "Balancer မှာ နှစ်မျိုး ရှိတယ်။ **Layer 4** balancer က IP address နဲ့ port ကိုပဲ မြင်တယ်။ Connection တစ်ခုချင်းရဲ့ byte တွေကို မဖတ်ဘဲ လွှဲပေးတယ် — အရမ်းမြန်တယ်၊ ဒါပေမဲ့ ဘာမေးနေလဲ ဆိုတာ မမြင်ဘူး။",
          "**Layer 7** balancer ကတော့ HTTP နားလည်တယ်။ TLS ကို decrypt လုပ်၊ path နဲ့ header ဖတ်ပြီး အဲ့ဒါတွေနဲ့ route လုပ်နိုင်တယ် — ဒီမှာ upload ကြီးတွေကို disk မြန်တဲ့ server 3 ဆီ၊ API call တွေကို server 1 နဲ့ 2 ဆီ ပို့တယ်။ Request တစ်ခုချင်းစီမှာ CPU ပိုကုန်တယ်၊ web app အများစု သုံးတာ ဒါပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Terminating TLS at a layer 7 balancer means certificates live in one place, and servers behind it don't each decrypt traffic.",
        my: "TLS ကို layer 7 balancer မှာ ဖြေလိုက်ရင် certificate တွေ နေရာတစ်ခုတည်းမှာ ရှိမယ်၊ နောက်က server တွေ တစ်လုံးချင်း decrypt လုပ်စရာ မလိုတော့ဘူး။",
      },
      changes: [
        {
          sign: "+",
          en: "Route by path: uploads → server 3",
          my: "Path နဲ့ route: upload → server 3",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Sticky sessions: a tempting trap",
        my: "Sticky session — ဆွဲဆောင်တဲ့ ထောင်ချောက်",
      },
      short: { en: "Sticky", my: "Sticky" },
      metrics: tiles(78, 30, 41, { p95: 260 }),
      sceneState: { visible: [...all], mode: "roundrobin", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "big customers stuck here",
          my: "customer ကြီးတွေ ဒီမှာ ကပ်နေ",
        },
      ],
      body: {
        en: [
          "Say each server keeps logged-in users' sessions **in its own memory**. A user who moves to another server is suddenly logged out. The quick fix is **sticky sessions**: the balancer sets a cookie and always sends that user back to the same server.",
          "It works, until it doesn't. Load turns uneven, because a few heavy users stuck to server 1 keep it at 78%. And when a sticky server dies or is redeployed, **every session on it is lost**.",
        ],
        my: [
          "Server တစ်လုံးချင်းက login ဝင်ထားတဲ့ user တွေရဲ့ session ကို **ကိုယ့် memory ထဲမှာ** သိမ်းထားတယ် ဆိုပါစို့။ User တစ်ယောက် တခြား server ကို ရောက်သွားရင် ရုတ်တရက် logout ဖြစ်သွားတယ်။ အမြန်ပြင်နည်းက **sticky session** — balancer က cookie တစ်ခု သတ်မှတ်ပြီး အဲ့ user ကို server တစ်လုံးတည်းဆီ အမြဲ ပြန်ပို့တယ်။",
          "အလုပ်တော့ ဖြစ်တယ်၊ မဖြစ်တော့တဲ့အထိပေါ့။ Load က မညီတော့ဘူး — server 1 မှာ ကပ်နေတဲ့ heavy user အနည်းငယ်ကြောင့် 78% ဖြစ်နေတယ်။ Sticky server သေသွားရင် ဒါမှမဟုတ် redeploy လုပ်ရင် **အဲ့ပေါ်က session အားလုံး ပျောက်သွားမယ်**။",
        ],
      },
      callout: {
        kind: "next",
        en: "The real fix is to keep sessions out of the servers, so any server can serve anyone. That's the Stateless Services lesson.",
        my: "တကယ့် ဖြေရှင်းနည်းက session တွေကို server ထဲက ထုတ်ထားဖို့ပဲ၊ ဒါမှ ဘယ် server မဆို ဘယ်သူ့ကိုမဆို serve လုပ်နိုင်မယ်။ အဲ့ဒါ Stateless Services lesson ပဲ။",
      },
    },
    {
      kind: "tradeoff",
      title: {
        en: "Who balances the balancer?",
        my: "Balancer ကို ဘယ်သူ balance လုပ်မလဲ",
      },
      short: { en: "LB failover", my: "LB failover" },
      metrics: tiles(38, 38, 38, { p95: 80 }),
      sceneState: { visible: [...all], mode: "roundrobin", extras: crowd },
      tags: [
        {
          anchor: "lb",
          tone: "note",
          en: "active + standby twin",
          my: "active + standby အမွှာ",
        },
      ],
      body: {
        en: [
          "Every request now passes through the balancer, so it's a new single point of failure. The usual answer is **a pair**: an active balancer and a standby that watches it. If the active one stops answering, the standby takes over its address within seconds.",
          "Cloud load balancers do this for you: behind one name they run many balancer machines across several data centres. Balancers do very little work per request, so a pair of them can front hundreds of app servers.",
        ],
        my: [
          "အခု request တိုင်း balancer ကို ဖြတ်ရတော့ အဲ့ဒါက single point of failure အသစ် ဖြစ်လာတယ်။ ပုံမှန် အဖြေက **အတွဲလိုက်** — active balancer တစ်ခုနဲ့ အဲ့ဒါကို စောင့်ကြည့်နေတဲ့ standby တစ်ခု။ Active က မဖြေတော့ရင် standby က စက္ကန့်ပိုင်းအတွင်း address ကို ယူလိုက်တယ်။",
          "Cloud load balancer တွေက ဒါကို ကိုယ့်အစား လုပ်ပေးတယ် — နာမည်တစ်ခုတည်း နောက်မှာ data center အများကြီးဖြတ်ပြီး balancer စက်တွေ အများကြီး run ထားတယ်။ Balancer က request တစ်ခုချင်းမှာ အလုပ်နည်းနည်းပဲ လုပ်ရတော့ အတွဲတစ်တွဲက app server ရာနဲ့ချီကို ရှေ့က ကာပေးနိုင်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Redundancy at every layer: two balancers, N+1 servers. Removing one single point of failure tends to reveal the next one.",
        my: "Layer တိုင်းမှာ အပို ထား — balancer နှစ်ခု၊ server N+1။ Single point of failure တစ်ခု ဖယ်လိုက်ရင် နောက်တစ်ခု ပေါ်လာတတ်တယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Standby balancer",
          my: "Standby balancer",
        },
      ],
    },
    {
      kind: "recap",
      title: { en: "Load balancing", my: "Load balancing" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(60, 62, 59, { p95: 140 }),
      sceneState: { visible: [...all], mode: "leastconn", extras: crowd },
      body: {
        en: [
          "One address in front, a changing pool behind:",
          {
            list: [
              "A **load balancer** gives clients one stable address and spreads requests over a pool of servers.",
              "**Round robin** is fine when requests cost the same; **least connections** adapts to slow requests and mixed server sizes.",
              "**Health checks** take dead servers out of rotation and put them back when they recover.",
              "**Layer 4** forwards connections fast; **layer 7** reads HTTP and can route by path, header or cookie.",
              "**Sticky sessions** hide a stateful server problem; fix the state instead.",
              "The balancer needs a **standby** too, or a managed one that already has it.",
            ],
          },
        ],
        my: [
          "ရှေ့မှာ address တစ်ခု၊ နောက်မှာ ပြောင်းနိုင်တဲ့ pool —",
          {
            list: [
              "**Load balancer** က client တွေကို မပြောင်းတဲ့ address တစ်ခု ပေးပြီး request တွေကို server pool ပေါ် ခွဲပေးတယ်။",
              "Request တွေ ကုန်ကျစရိတ် တူရင် **round robin** လုံလောက်တယ်၊ **least connections** က နှေးတဲ့ request နဲ့ size မတူတဲ့ server တွေကို လိုက်ညှိတယ်။",
              "**Health check** က သေနေတဲ့ server ကို rotation ထဲက ထုတ်ပြီး ပြန်ကောင်းရင် ပြန်ထည့်တယ်။",
              "**Layer 4** က connection တွေကို မြန်မြန် လွှဲတယ်၊ **layer 7** က HTTP ဖတ်ပြီး path၊ header၊ cookie နဲ့ route လုပ်နိုင်တယ်။",
              "**Sticky session** က stateful server ပြဿနာကို ဖုံးထားတာပဲ၊ state ကိုပဲ ပြင်ပါ။",
              "Balancer မှာလည်း **standby** လိုတယ်၊ ဒါမှမဟုတ် အဲ့ဒါ ပါပြီးသား managed balancer သုံး။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Stateless Services. Move sessions and files out of the servers so any of them can take any request.",
        my: "နောက်တစ်ခု — Stateless Services။ Session နဲ့ file တွေကို server အပြင် ရွှေ့ပြီး ဘယ် server မဆို ဘယ် request ကိုမဆို ယူနိုင်အောင် လုပ်မယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Some requests take 10 ms and some take 2 s. Which algorithm spreads load better?",
        my: "Request တချို့ 10 ms၊ တချို့ 2 s ကြာတယ်။ ဘယ် algorithm က load ကို ပိုကောင်းကောင်း ဖြန့်လဲ?",
      },
      choices: [
        { en: "Round robin", my: "Round robin" },
        { en: "Alphabetical", my: "အက္ခရာစဉ်" },
        { en: "Least connections", my: "Least connections" },
        { en: "Random by user name", my: "User name နဲ့ random" },
      ],
      answer: 2,
      why: {
        en: "Round robin assumes equal work. Least connections sends new requests to the server with the fewest still running.",
        my: "Round robin က အလုပ် တူတယ်လို့ ယူဆတယ်။ Least connections က request အသစ်ကို run နေတာ အနည်းဆုံး server ဆီ ပို့တယ်။",
      },
    },
    {
      prompt: {
        en: "How does a load balancer know to stop sending traffic to a crashed server?",
        my: "Crash ဖြစ်နေတဲ့ server ဆီ traffic မပို့တော့ဖို့ load balancer က ဘယ်လို သိလဲ?",
      },
      choices: [
        { en: "Users email it", my: "User တွေ email ပို့" },
        { en: "Health checks", my: "Health check" },
        { en: "Sticky sessions", my: "Sticky session" },
        { en: "It doesn't", my: "မသိဘူး" },
      ],
      answer: 1,
      why: {
        en: "The balancer probes each server; failing ones leave the pool and return once they pass again.",
        my: "Balancer က server တစ်ခုချင်းကို စစ်တယ်၊ fail တာတွေ pool ထဲက ထွက်ပြီး ပြန် pass ရင် ပြန်ဝင်တယ်။",
      },
    },
    {
      prompt: {
        en: "You need to route /api to one pool and /images to another. Which kind of balancer?",
        my: "/api ကို pool တစ်ခု၊ /images ကို နောက် pool တစ်ခုဆီ route လုပ်ချင်တယ်။ ဘယ်လို balancer လဲ?",
      },
      choices: [
        { en: "Layer 4", my: "Layer 4" },
        { en: "DNS only", my: "DNS သက်သက်" },
        { en: "Layer 7", my: "Layer 7" },
        { en: "Any; they're all the same", my: "ဘာမဆို၊ အတူတူပဲ" },
      ],
      answer: 2,
      why: {
        en: "Layer 7 reads HTTP, so it can route by path, header or cookie. Layer 4 only sees connections.",
        my: "Layer 7 က HTTP ကို ဖတ်တော့ path၊ header ဒါမှမဟုတ် cookie နဲ့ route လုပ်နိုင်တယ်။ Layer 4 က connection ကိုပဲ မြင်တယ်။",
      },
    },
  ],
} satisfies LessonInput;
