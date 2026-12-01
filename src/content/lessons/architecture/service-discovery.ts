import type { LessonInput } from "@/lib/content/schema";

/**
 * Service Discovery: Orders needs to call Payments, which runs as a changing
 * set of instances. Hard-coded addresses, DNS, a registry with heartbeats,
 * client-side vs server-side discovery, graceful shutdown, and service
 * meshes.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(live: number, errors: number): Metrics {
  return [
    { id: "instances", value: live },
    {
      id: "errors",
      value: errors,
      unit: "%",
      health: errors === 0 ? "ok" : errors <= 5 ? "warn" : "bad",
    },
  ];
}

const pay = ["svc", "app", "app2", "app3"] as const;
const withRegistry = [...pay, "dns"] as const;

export default {
  slug: "service-discovery",
  section: "architecture",
  order: 2,
  minutes: 10,
  level: "intermediate",
  title: { en: "Service Discovery", my: "Service Discovery" },
  summary: {
    en: "Services move: instances start, stop and change addresses all day. How callers find the live ones, through DNS, a registry, or a load balancer.",
    my: "Service တွေ ရွှေ့နေတယ် — instance တွေ တစ်နေကုန် စ၊ ရပ်၊ address ပြောင်းနေတယ်။ ခေါ်သူတွေက အလုပ်လုပ်နေတဲ့ instance တွေကို DNS၊ registry ဒါမှမဟုတ် load balancer ကနေ ဘယ်လို ရှာလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Why addresses can't be hard-coded",
      my: "Address ကို ဘာလို့ hard-code မလုပ်ရလဲ",
    },
    {
      unlockAtStep: 3,
      en: "DNS-based discovery",
      my: "DNS အခြေခံ discovery",
    },
    {
      unlockAtStep: 4,
      en: "Service registries and heartbeats",
      my: "Service registry နဲ့ heartbeat",
    },
    {
      unlockAtStep: 6,
      en: "Client-side vs server-side discovery",
      my: "Client-side နဲ့ server-side discovery",
    },
    {
      unlockAtStep: 8,
      en: "Service meshes",
      my: "Service mesh",
    },
  ],
  scene: {
    nodes: ["svc", "dns", "lb", "app", "app2", "app3"],
    layout: {
      svc: { x: 130, y: 215 },
      dns: { x: 300, y: 75 },
      lb: { x: 310, y: 300 },
      app: { x: 500, y: 100 },
      app2: { x: 530, y: 215 },
      app3: { x: 500, y: 330 },
    },
    panel: "bottom-left",
    names: {
      svc: { en: "Orders", my: "Orders" },
      dns: { en: "Registry", my: "Registry" },
      app: { en: "Payments 1", my: "Payments 1" },
      app2: { en: "Payments 2", my: "Payments 2" },
      app3: { en: "Payments 3", my: "Payments 3" },
    },
    legend: {
      lookup: { en: "lookup", my: "lookup" },
      handshake: { en: "heartbeat", my: "heartbeat" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "The address moved", my: "Address ရွှေ့သွား" },
      short: { en: "Hard-coded", my: "Hard-code" },
      metrics: tiles(2, 100),
      sceneState: { visible: [...pay], mode: "hardcoded", down: ["app"] },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "10.0.4.17: replaced at 02:00",
          my: "10.0.4.17: ၀၂:၀၀ မှာ အစားထိုး",
        },
      ],
      body: {
        en: [
          "Orders calls Payments at **10.0.4.17**, an address written in its config file. Last night the autoscaler replaced that instance; the new ones came up at different addresses. Every payment call now goes to a machine that **no longer exists**.",
          "In a cloud or container platform, instances are replaced all the time: deploys, autoscaling, failed hosts. Addresses are temporary, and a caller needs a way to find the **current** ones.",
        ],
        my: [
          "Orders က Payments ကို config file ထဲမှာ ရေးထားတဲ့ address **10.0.4.17** နဲ့ ခေါ်တယ်။ မနေ့ညက autoscaler က အဲ့ instance ကို အစားထိုးလိုက်တယ်၊ အသစ်တွေ address မတူတာတွေနဲ့ တက်လာတယ်။ Payment call တိုင်း အခု **မရှိတော့တဲ့** စက်ဆီ သွားနေတယ်။",
          "Cloud ဒါမှမဟုတ် container platform မှာ instance တွေကို အမြဲ အစားထိုးနေတယ် — deploy၊ autoscaling၊ ပျက်တဲ့ host။ Address တွေက ယာယီပဲ၊ ခေါ်သူမှာ **လက်ရှိ** address တွေကို ရှာဖို့ နည်းလမ်း လိုတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Callers should know a service's name, not its addresses. Something has to turn the name into live addresses at call time.",
        my: "ခေါ်သူတွေက service ရဲ့ address မဟုတ်ဘဲ နာမည်ကို သိသင့်တယ်။ ခေါ်တဲ့အချိန်မှာ နာမည်ကို အလုပ်လုပ်နေတဲ့ address တွေ ဖြစ်အောင် တစ်ခုခုက ပြောင်းပေးရမယ်။",
      },
    },
    {
      kind: "insight",
      title: { en: "Names, not addresses", my: "Address မဟုတ်ဘဲ နာမည်" },
      short: { en: "Discovery", my: "Discovery" },
      metrics: tiles(3, 0),
      sceneState: { visible: [...withRegistry], mode: "dnsdiscovery" },
      panel: {
        title: { en: "THE QUESTION", my: "မေးခွန်း" },
        lines: [
          { en: "payments → ?" },
          { en: "  10.0.7.21:8080  healthy", my: "  10.0.7.21:8080  ကျန်းမာ" },
          { en: "  10.0.7.48:8080  healthy", my: "  10.0.7.48:8080  ကျန်းမာ" },
          {
            en: "  10.0.9.03:8080  healthy",
            my: "  10.0.9.03:8080  ကျန်းမာ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          '**Service discovery** answers one question, quickly and correctly: given a service name like "payments", which instances are alive right now, and at what addresses?',
          "There are three common ways: ask **DNS**, ask a **service registry**, or send the call to a **load balancer** that already knows. Each trades freshness, simplicity and where the logic lives.",
        ],
        my: [
          '**Service discovery** က မေးခွန်း တစ်ခုတည်းကို မြန်မြန်၊ မှန်မှန် ဖြေတယ် — "payments" လို service နာမည် တစ်ခု ပေးရင် အခု အလုပ်လုပ်နေတဲ့ instance တွေ ဘယ်ဟာလဲ၊ ဘယ် address တွေမှာလဲ?',
          "အသုံးများတဲ့ နည်း သုံးမျိုး ရှိတယ် — **DNS** ကို မေး၊ **service registry** ကို မေး၊ ဒါမှမဟုတ် သိပြီးသား **load balancer** ဆီ call ကို ပို့။ တစ်ခုချင်းက freshness၊ ရိုးရှင်းမှုနဲ့ logic ဘယ်မှာ နေလဲ ဆိုတာကို ချိန်ဆတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Discovery also enables everything else: load balancing across instances, rolling deploys and autoscaling all depend on callers seeing changes quickly.",
        my: "Discovery က ကျန်တာ အားလုံးကိုလည်း ဖြစ်နိုင်စေတယ် — instance တွေကြား load balancing၊ rolling deploy နဲ့ autoscaling အားလုံးက ခေါ်သူတွေ ပြောင်းလဲမှုကို မြန်မြန် မြင်ရတာပေါ် မူတည်တယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Ask DNS", my: "DNS ကို မေး" },
      short: { en: "DNS", my: "DNS" },
      metrics: tiles(3, 0),
      sceneState: { visible: [...withRegistry], mode: "dnsdiscovery" },
      tags: [
        {
          anchor: "dns",
          tone: "note",
          en: "payments.internal → 3 IPs, TTL 30 s",
          my: "payments.internal → IP ၃ ခု၊ TTL ၃၀ s",
        },
      ],
      body: {
        en: [
          "The simplest approach reuses something every program already understands: **DNS**. payments.internal resolves to the instances' addresses, and the platform updates the records as instances come and go.",
          "The catch is caching. Answers have a **TTL**, and many clients and libraries cache longer than they should. For seconds or minutes after an instance dies, callers may still try its old address, so retries and short TTLs matter.",
        ],
        my: [
          "အရိုးရှင်းဆုံး နည်းက program တိုင်း နားလည်ပြီးသား **DNS** ကို ပြန်သုံးတာပဲ။ payments.internal က instance တွေရဲ့ address တွေဆီ resolve ဖြစ်ပြီး instance တွေ ဝင်ထွက်တဲ့အခါ platform က record တွေကို update လုပ်တယ်။",
          "ပြဿနာက caching ပဲ။ အဖြေတွေမှာ **TTL** ရှိတယ်၊ client နဲ့ library အများကြီးက သင့်တာထက် ပိုကြာကြာ cache လုပ်တယ်။ Instance သေပြီး စက္ကန့် ဒါမှမဟုတ် မိနစ်ပိုင်းအထိ ခေါ်သူတွေက address ဟောင်းကို စမ်းနေနိုင်တယ်၊ ဒါကြောင့် retry နဲ့ TTL တိုတို အရေးကြီးတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Some runtimes cache DNS answers for the life of the process. Check your language's DNS cache settings before relying on DNS discovery.",
        my: "Runtime တချို့က DNS အဖြေတွေကို process သက်တမ်းတစ်လျှောက်လုံး cache လုပ်တယ်။ DNS discovery ကို မမှီခိုခင် ကိုယ့် language ရဲ့ DNS cache setting ကို စစ်ပါ။",
      },
      changes: [
        {
          sign: "~",
          en: "IP in config → payments.internal",
          my: "Config ထဲက IP → payments.internal",
        },
      ],
    },
    {
      kind: "solution",
      title: { en: "A service registry", my: "Service registry" },
      short: { en: "Registry", my: "Registry" },
      metrics: tiles(2, 0),
      sceneState: {
        visible: [...withRegistry],
        mode: "registry",
        down: ["app2"],
      },
      tags: [
        {
          anchor: "app2",
          tone: "note",
          en: "missed 3 heartbeats → removed",
          my: "heartbeat ၃ ခါ လွတ် → ဖယ်",
        },
      ],
      body: {
        en: [
          "A **service registry** (Consul, etcd, ZooKeeper, Eureka) keeps a live list. Each instance **registers** itself on start and sends a **heartbeat** every few seconds; if heartbeats stop, the registry drops it. Callers ask the registry, or subscribe to changes.",
          "Here Payments 2 crashed. Within about ten seconds it disappears from the list, and Orders stops calling it, with no config change and no human involved.",
        ],
        my: [
          "**Service registry** (Consul၊ etcd၊ ZooKeeper၊ Eureka) က အလုပ်လုပ်နေတဲ့ စာရင်းတစ်ခု ထိန်းထားတယ်။ Instance တစ်ခုချင်းက စတဲ့အခါ ကိုယ့်ကိုယ်ကို **register** လုပ်ပြီး စက္ကန့် အနည်းငယ်တိုင်း **heartbeat** ပို့တယ်၊ heartbeat ရပ်ရင် registry က ဖယ်လိုက်တယ်။ ခေါ်သူတွေက registry ကို မေးတယ်၊ ဒါမှမဟုတ် ပြောင်းလဲမှုတွေကို subscribe လုပ်တယ်။",
          "ဒီမှာ Payments 2 crash ဖြစ်သွားတယ်။ စက္ကန့် ၁၀ လောက်အတွင်း စာရင်းထဲက ပျောက်သွားပြီး Orders က ခေါ်တာ ရပ်တယ် — config မပြောင်း၊ လူ မပါ။",
        ],
      },
      callout: {
        kind: "key",
        en: "The registry is now critical infrastructure. Run it as a replicated cluster, using consensus, the topic of an earlier lesson.",
        my: "Registry က အခု အရေးကြီး infrastructure ဖြစ်လာပြီ။ ရှေ့ lesson က ခေါင်းစဉ် consensus ကို သုံးပြီး replicate လုပ်ထားတဲ့ cluster အဖြစ် run ပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "Service registry with heartbeats",
          my: "Heartbeat ပါ service registry",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Client-side discovery", my: "Client-side discovery" },
      short: { en: "Client-side", my: "Client-side" },
      metrics: tiles(3, 0),
      sceneState: { visible: [...withRegistry], mode: "clientside" },
      tags: [
        {
          anchor: "svc",
          tone: "note",
          en: "caches the list, picks an instance",
          my: "စာရင်းကို cache၊ instance ရွေး",
        },
      ],
      body: {
        en: [
          "In **client-side discovery**, the caller fetches the list from the registry, caches it, refreshes it in the background, and picks an instance for each call itself, using round robin or least requests.",
          "There's no extra hop, and the client can make smart choices like preferring instances in its own zone. The cost: every service, in every language, needs a discovery library that does this correctly.",
        ],
        my: [
          "**Client-side discovery** မှာ ခေါ်သူက registry ကနေ စာရင်းကို ယူ၊ cache လုပ်၊ နောက်ကွယ်မှာ refresh လုပ်ပြီး call တစ်ခုချင်းအတွက် round robin ဒါမှမဟုတ် least requests နဲ့ instance ကို ကိုယ်တိုင် ရွေးတယ်။",
          "Hop အပို မရှိဘူး၊ ကိုယ့် zone ထဲက instance တွေကို ဦးစားပေးတာလို client က ဉာဏ်ရှိတဲ့ ရွေးချယ်မှု လုပ်နိုင်တယ်။ ပေးရတာက — language တိုင်းက service တိုင်းမှာ ဒါကို မှန်မှန် လုပ်တဲ့ discovery library လိုတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Client-side discovery suits a company with few languages and a shared library; it's how many large JVM-based systems began.",
        my: "Client-side discovery က language နည်းနည်းနဲ့ shared library ရှိတဲ့ ကုမ္ပဏီနဲ့ ကိုက်တယ်၊ JVM အခြေခံ system ကြီး အများကြီး ဒီလို စခဲ့ကြတယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Server-side discovery", my: "Server-side discovery" },
      short: { en: "Server-side", my: "Server-side" },
      metrics: tiles(3, 0),
      sceneState: { visible: [...pay, "lb"], mode: "serverside" },
      tags: [
        {
          anchor: "lb",
          tone: "good",
          en: "payments → whoever is healthy",
          my: "payments → ကျန်းမာတဲ့ ဘယ်သူမဆို",
        },
      ],
      body: {
        en: [
          "In **server-side discovery**, the caller just sends the request to a stable name, and a **load balancer** behind that name tracks the healthy instances and forwards the call. The caller needs no special library at all.",
          "This is how a Kubernetes **Service** works: a fixed virtual address in front of whichever pods currently match. Simple for callers, at the cost of one extra network hop and one more component to run.",
        ],
        my: [
          "**Server-side discovery** မှာ ခေါ်သူက မပြောင်းတဲ့ နာမည်ဆီ request ကို ပို့ရုံပဲ၊ အဲ့နာမည် နောက်က **load balancer** က ကျန်းမာတဲ့ instance တွေကို ခြေရာခံပြီး call ကို ဆက်ပို့တယ်။ ခေါ်သူမှာ အထူး library လုံးဝ မလိုဘူး။",
          "Kubernetes **Service** အလုပ်လုပ်ပုံ ဒါပဲ — လက်ရှိ ကိုက်ညီတဲ့ pod တွေ ရှေ့မှာ ပုံသေ virtual address တစ်ခု။ ခေါ်သူအတွက် ရိုးရှင်းတယ်၊ network hop တစ်ခု ပိုပြီး run ရမယ့် component တစ်ခု ပိုတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Client-side puts discovery logic in every caller; server-side puts it in the network. Most platforms today choose server-side by default.",
        my: "Client-side က discovery logic ကို ခေါ်သူတိုင်းထဲ ထည့်တယ်၊ server-side က network ထဲ ထည့်တယ်။ ဒီနေ့ platform အများစုက server-side ကို default ရွေးတယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Leave politely", my: "ယဉ်ယဉ်ကျေးကျေး ထွက်" },
      short: { en: "Shutdown", my: "Shutdown" },
      metrics: tiles(2, 0),
      sceneState: {
        visible: [...withRegistry],
        mode: "registry",
        down: ["app2"],
      },
      panel: {
        title: { en: "GRACEFUL SHUTDOWN", my: "GRACEFUL SHUTDOWN" },
        lines: [
          {
            en: "1. deregister from the registry",
            my: "၁. registry ကနေ deregister",
          },
          {
            en: "2. wait for callers to notice (~10 s)",
            my: "၂. ခေါ်သူတွေ သိဖို့ စောင့် (~10 s)",
          },
          {
            en: "3. finish in-flight requests",
            my: "၃. လုပ်နေဆဲ request တွေ ပြီးအောင်",
          },
          {
            en: "4. then exit",
            my: "၄. ပြီးမှ ထွက်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "During a deploy, instances stop on purpose. If an instance simply exits, callers keep sending it requests until they notice, and those requests fail. Every deploy becomes a burst of errors.",
          "Shut down **gracefully**: deregister first, wait a few seconds for callers to refresh, finish the requests already in progress, then exit. Combined with health checks that only pass once an instance is truly ready, deploys become invisible.",
        ],
        my: [
          "Deploy အတွင်း instance တွေကို တမင် ရပ်တယ်။ Instance တစ်ခုက ဒီအတိုင်း ထွက်သွားရင် ခေါ်သူတွေ သိတဲ့အထိ request တွေ ဆက်ပို့နေပြီး အဲ့ request တွေ fail တယ်။ Deploy တိုင်း error တဖွဲဖွဲ ဖြစ်လာတယ်။",
          "**Graceful** shutdown လုပ်ပါ — အရင် deregister လုပ်၊ ခေါ်သူတွေ refresh လုပ်ဖို့ စက္ကန့် အနည်းငယ် စောင့်၊ လုပ်နေဆဲ request တွေ ပြီးအောင်လုပ်ပြီးမှ ထွက်။ Instance တကယ် အဆင်သင့်ဖြစ်မှ pass တဲ့ health check နဲ့ တွဲလိုက်ရင် deploy တွေ မမြင်ရတော့ဘူး။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Readiness (can take traffic now) and liveness (should be restarted) are different checks. Mixing them up restarts healthy-but-busy instances.",
        my: "Readiness (အခု traffic ယူနိုင်လား) နဲ့ liveness (restart လုပ်သင့်လား) က မတူတဲ့ check တွေ။ ရောထွေးရင် ကျန်းမာပေမဲ့ အလုပ်များနေတဲ့ instance တွေကို restart လုပ်မိမယ်။",
      },
    },
    {
      kind: "insight",
      title: { en: "Service meshes", my: "Service mesh" },
      short: { en: "Mesh", my: "Mesh" },
      metrics: tiles(3, 0),
      sceneState: { visible: [...withRegistry], mode: "clientside" },
      panel: {
        title: { en: "A SIDECAR PROXY DOES", my: "SIDECAR PROXY က လုပ်တာ" },
        lines: [
          {
            en: "discovery + load balancing",
            my: "discovery + load balancing",
          },
          { en: "timeouts, retries, breakers", my: "timeout၊ retry၊ breaker" },
          { en: "mTLS between services", my: "service ကြား mTLS" },
          {
            en: "metrics and traces for every call",
            my: "call တိုင်းအတွက် metric နဲ့ trace",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          'A **service mesh** (Istio, Linkerd) moves client-side discovery out of your code. Every instance gets a small **sidecar proxy**; your service calls "payments" on localhost, and the proxy discovers, balances, retries, encrypts and measures the call.',
          "You get consistent behaviour in every language without libraries. You also run hundreds of proxies and a control plane, which is worth it at large scale and too much for a handful of services.",
        ],
        my: [
          '**Service mesh** (Istio၊ Linkerd) က client-side discovery ကို ကိုယ့် code ထဲကနေ ထုတ်လိုက်တယ်။ Instance တိုင်းမှာ **sidecar proxy** သေးသေးလေး ရတယ်၊ ကိုယ့် service က localhost ပေါ်က "payments" ကို ခေါ်တယ်၊ proxy က call ကို ရှာ၊ balance၊ retry၊ encrypt နဲ့ တိုင်းတာပေးတယ်။',
          "Library မလိုဘဲ language တိုင်းမှာ တသမတ်တည်း behaviour ရတယ်။ Proxy ရာချီနဲ့ control plane ကိုလည်း run ရတယ် — scale ကြီးရင် တန်တယ်၊ service အနည်းငယ်အတွက်တော့ များလွန်းတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Start with your platform's built-in discovery (DNS or Kubernetes Services). Add a mesh when you need its security and traffic controls everywhere.",
        my: "Platform မှာ ပါပြီးသား discovery (DNS ဒါမှမဟုတ် Kubernetes Service) နဲ့ စပါ။ သူ့ security နဲ့ traffic ထိန်းချုပ်မှုကို နေရာတိုင်း လိုမှ mesh ထည့်ပါ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Service discovery", my: "Service discovery" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(3, 0),
      sceneState: { visible: [...withRegistry], mode: "registry" },
      body: {
        en: [
          "Call names, find addresses at run time:",
          {
            list: [
              "Instances come and go, so **addresses can't live in config**.",
              "**DNS** is simple and universal, but watch TTLs and client caches.",
              "A **registry** tracks live instances through registration and heartbeats; run it as a replicated cluster.",
              "**Client-side** discovery picks instances in the caller; **server-side** puts a load balancer behind a stable name.",
              "Shut down **gracefully**, separate readiness from liveness, and consider a **mesh** at large scale.",
            ],
          },
        ],
        my: [
          "နာမည်ကို ခေါ်၊ run ချိန်မှာ address ရှာ —",
          {
            list: [
              "Instance တွေ ဝင်ထွက်နေတော့ **address တွေ config ထဲမှာ မနေနိုင်ဘူး**။",
              "**DNS** က ရိုးရှင်းပြီး နေရာတိုင်း သုံးလို့ရတယ်၊ TTL နဲ့ client cache ကို သတိထား။",
              "**Registry** က registration နဲ့ heartbeat ကနေ အလုပ်လုပ်နေတဲ့ instance တွေကို ခြေရာခံတယ်၊ replicate လုပ်ထားတဲ့ cluster အဖြစ် run ပါ။",
              "**Client-side** discovery က ခေါ်သူထဲမှာ instance ရွေးတယ်၊ **server-side** က မပြောင်းတဲ့ နာမည်နောက်မှာ load balancer ထားတယ်။",
              "**Graceful** shutdown လုပ်၊ readiness နဲ့ liveness ကို ခွဲ၊ scale ကြီးရင် **mesh** ကို စဉ်းစား။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Sagas & Distributed Transactions. Services can find each other; now make a business process across them succeed or undo cleanly.",
        my: "နောက်တစ်ခု — Sagas & Distributed Tx။ Service တွေ အချင်းချင်း ရှာနိုင်ပြီ၊ အခု သူတို့ကို ဖြတ်တဲ့ business process တစ်ခုကို အောင်မြင်အောင်၊ ဒါမှမဟုတ် သန့်သန့်ရှင်းရှင်း undo ဖြစ်အောင် လုပ်မယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Why can't service addresses live in a config file?",
        my: "Service address တွေ config file ထဲ ဘာလို့ မနေနိုင်လဲ?",
      },
      choices: [
        { en: "Config files are too small", my: "Config file တွေ အရမ်းသေးလို့" },
        {
          en: "Instances come and go with deploys, scaling and failures",
          my: "Deploy၊ scaling နဲ့ failure တွေနဲ့ instance တွေ လာလိုက် သွားလိုက်",
        },
        { en: "Addresses are secret", my: "Address တွေ secret ဖြစ်လို့" },
        { en: "They can, always", my: "နေနိုင်တယ်၊ အမြဲ" },
      ],
      answer: 1,
      why: {
        en: "Addresses change constantly, so callers need a live source of truth: DNS, a registry, or a balancer.",
        my: "Address တွေ အမြဲ ပြောင်းနေတော့ caller တွေမှာ live ဖြစ်တဲ့ အမှန်တရား source လိုတယ် — DNS၊ registry ဒါမှမဟုတ် balancer။",
      },
    },
    {
      prompt: {
        en: "A pod is running but still warming its cache. Which check keeps traffic away from it?",
        my: "Pod က run နေပေမဲ့ cache ကို warm လုပ်နေဆဲ။ ဘယ် check က traffic ကို အဲ့ဆီ မရောက်အောင် ထားလဲ?",
      },
      choices: [
        { en: "Liveness", my: "Liveness" },
        { en: "Readiness", my: "Readiness" },
        { en: "DNS TTL", my: "DNS TTL" },
        { en: "Billing", my: "Billing" },
      ],
      answer: 1,
      why: {
        en: 'Readiness says "send me traffic"; liveness says "I\'m not stuck". Mixing them restarts healthy pods or floods cold ones.',
        my: 'Readiness က "traffic ပို့လို့ရပြီ"၊ liveness က "ငါ မပိတ်မိဘူး" ပြောတယ်။ ရောရင် ကျန်းမာတဲ့ pod ကို restart လုပ်မိ ဒါမှမဟုတ် အေးနေတဲ့ pod ကို traffic လွှမ်းမိ။',
      },
    },
    {
      prompt: {
        en: "Why must shutdown be graceful?",
        my: "Shutdown က ဘာလို့ graceful ဖြစ်ရလဲ?",
      },
      choices: [
        {
          en: "To deregister, stop taking new requests and finish in-flight ones",
          my: "Deregister လုပ်၊ request အသစ် မယူတော့ဘဲ in-flight တွေ ပြီးအောင်",
        },
        { en: "To save electricity", my: "လျှပ်စစ် ချွေတာဖို့" },
        { en: "It doesn't matter", my: "အရေးမကြီး" },
        { en: "To clear the database", my: "Database ရှင်းဖို့" },
      ],
      answer: 0,
      why: {
        en: "Killing an instance abruptly drops requests in flight while callers still think it's there.",
        my: "Instance ကို ရုတ်တရက် သတ်ရင် caller တွေ ရှိသေးတယ် ထင်နေတုန်း in-flight request တွေ ကျသွားတယ်။",
      },
    },
  ],
} satisfies LessonInput;
