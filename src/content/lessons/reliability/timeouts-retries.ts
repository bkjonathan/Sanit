import type { LessonInput } from "@/lib/content/schema";

/**
 * Timeouts & Retries: a checkout service whose payment provider starts to
 * hang. Timeouts and deadlines, retries for brief glitches, retry storms,
 * backoff with jitter and retry budgets, circuit breakers, fallbacks, and
 * bulkheads.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(busy: number, errors: number, calls: number): Metrics {
  return [
    {
      id: "busy",
      value: busy,
      unit: "%",
      health: busy < 60 ? "ok" : busy < 85 ? "warn" : "bad",
    },
    {
      id: "errors",
      value: errors,
      unit: "%",
      health: errors <= 1 ? "ok" : errors <= 10 ? "warn" : "bad",
    },
    {
      id: "calls",
      value: calls,
      health: calls <= 1.2 ? "ok" : calls <= 2 ? "warn" : "bad",
    },
  ];
}

const pay = ["users", "app", "svc"] as const;
const crowd = { users: 15000 };

export default {
  slug: "timeouts-retries",
  section: "reliability",
  order: 3,
  minutes: 13,
  level: "intermediate",
  title: { en: "Timeouts & Retries", my: "Timeout နှင့် Retry" },
  summary: {
    en: "Protect yourself from the services you call. Timeouts and deadlines, retries that help and retries that hurt, backoff with jitter, circuit breakers and fallbacks.",
    my: "ကိုယ်ခေါ်တဲ့ service တွေကနေ ကိုယ့်ကိုယ်ကို ကာကွယ်မယ်။ Timeout နဲ့ deadline၊ ကူညီတဲ့ retry နဲ့ ထိခိုက်စေတဲ့ retry၊ jitter ပါ backoff၊ circuit breaker နဲ့ fallback။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Why every call needs a timeout",
      my: "Call တိုင်း timeout ဘာလို့ လိုလဲ",
    },
    {
      unlockAtStep: 4,
      en: "When retrying helps",
      my: "Retry က ဘယ်အချိန် ကူညီလဲ",
    },
    {
      unlockAtStep: 6,
      en: "Backoff, jitter and retry budgets",
      my: "Backoff၊ jitter နဲ့ retry budget",
    },
    {
      unlockAtStep: 7,
      en: "Circuit breakers",
      my: "Circuit breaker",
    },
    {
      unlockAtStep: 8,
      en: "Fallbacks and bulkheads",
      my: "Fallback နဲ့ bulkhead",
    },
  ],
  scene: {
    nodes: ["users", "app", "svc", "svc2", "svc3", "cache"],
    layout: {
      users: { x: 95, y: 322 },
      app: { x: 255, y: 210 },
      svc: { x: 470, y: 90 },
      svc2: { x: 530, y: 215 },
      svc3: { x: 470, y: 340 },
      cache: { x: 255, y: 70 },
    },
    panel: "top-left",
    names: {
      app: { en: "Checkout", my: "Checkout" },
      svc: { en: "Payments", my: "Payments" },
      svc2: { en: "Inventory", my: "Inventory" },
      svc3: { en: "Suggestions", my: "Suggestions" },
      cache: { en: "Cached picks", my: "Cached picks" },
    },
    legend: {
      error: { en: "failure / timeout", my: "failure / timeout" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Waiting forever", my: "အဆုံးမရှိ စောင့်" },
      short: { en: "Hanging", my: "ဆွဲထား" },
      metrics: tiles(100, 100, 1),
      sceneState: { visible: [...pay], mode: "hang", extras: crowd },
      tags: [
        {
          anchor: "svc",
          tone: "bad",
          en: "accepts connections, never answers",
          my: "connection လက်ခံ၊ ဘယ်တော့မှ မဖြေ",
        },
      ],
      body: {
        en: [
          "The payment provider has a bad afternoon: it accepts connections and then **never answers**. Checkout's HTTP client has no timeout, so every checkout request waits, holding a thread, a database connection and memory.",
          "Within a minute all 200 threads are stuck waiting on Payments. Now even requests that don't need Payments, like viewing the cart, can't get a thread. **One slow dependency has taken down the whole service.**",
        ],
        my: [
          "Payment provider မှာ ညနေခင်း မကောင်းဘူး — connection လက်ခံပြီး **ဘယ်တော့မှ မဖြေဘူး**။ Checkout ရဲ့ HTTP client မှာ timeout မရှိတော့ checkout request တိုင်းက thread တစ်ခု၊ database connection တစ်ခုနဲ့ memory ကို ကိုင်ပြီး စောင့်နေတယ်။",
          "တစ်မိနစ်အတွင်း thread ၂၀၀ လုံး Payments ကို စောင့်ပြီး ပိတ်မိကုန်တယ်။ အခု Payments မလိုတဲ့ request တွေ (cart ကြည့်တာလို) တောင် thread မရတော့ဘူး။ **Dependency နှေးတစ်ခုက service တစ်ခုလုံးကို ချလိုက်ပြီ။**",
        ],
      },
      callout: {
        kind: "watch",
        en: "Many HTTP and database clients default to no timeout, or one of several minutes. Check the defaults of every client you use.",
        my: "HTTP နဲ့ database client အများစုက timeout မရှိတာ ဒါမှမဟုတ် မိနစ်ချီ timeout ကို default ထားတယ်။ သုံးတဲ့ client တိုင်းရဲ့ default ကို စစ်ပါ။",
      },
    },
    {
      kind: "solution",
      title: { en: "Timeouts", my: "Timeout" },
      short: { en: "Timeout", my: "Timeout" },
      metrics: tiles(30, 100, 1),
      sceneState: { visible: [...pay], mode: "timeout", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "good",
          en: "gives up after 2 s",
          my: "၂ s ကြာရင် လက်လျှော့",
        },
      ],
      body: {
        en: [
          'Give every outgoing call a **timeout**: if Payments hasn\'t answered in 2 seconds, give up, free the thread, and show the user "payment is taking too long, please try again".',
          "Payments is still broken, but Checkout **stays healthy**: threads are released, cart and browsing keep working, and the failure stays contained to the feature that depends on Payments.",
        ],
        my: [
          'အပြင်ကို ခေါ်တဲ့ call တိုင်းကို **timeout** ပေးပါ — Payments က ၂ စက္ကန့်အတွင်း မဖြေရင် လက်လျှော့၊ thread ကို လွှတ်ပြီး user ကို "ငွေပေးချေမှု ကြာနေတယ်၊ ထပ်ကြိုးစားပါ" လို့ ပြပါ။',
          "Payments က ပျက်နေဆဲ၊ ဒါပေမဲ့ Checkout က **ကျန်းမာနေတယ်** — thread တွေ လွတ်တယ်၊ cart နဲ့ browse ဆက်အလုပ်လုပ်တယ်၊ failure က Payments ကို မှီခိုတဲ့ feature မှာပဲ ကန့်သတ်ထားတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: 'A timeout turns "slow" into "failed". Failed is better: it\'s fast, it frees resources, and you can handle it.',
        my: 'Timeout က "နှေး" ကို "fail" ဖြစ်အောင် ပြောင်းတယ်။ Fail က ပိုကောင်းတယ် — မြန်တယ်၊ resource တွေ လွှတ်ပေးတယ်၊ ကိုင်တွယ်လို့ ရတယ်။',
      },
      changes: [
        {
          sign: "+",
          en: "2 s timeout on Payments calls",
          my: "Payments call မှာ ၂ s timeout",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Choosing the number", my: "ဂဏန်း ရွေးခြင်း" },
      short: { en: "Deadlines", my: "Deadline" },
      metrics: tiles(30, 100, 1),
      sceneState: { visible: [...pay], mode: "timeout", extras: crowd },
      panel: {
        title: { en: "A 3 s BUDGET", my: "၃ s BUDGET" },
        lines: [
          {
            en: "user request deadline   3.0 s",
            my: "user request deadline   ၃.၀ s",
          },
          {
            en: "Inventory p99 120 ms → 300 ms",
            my: "Inventory p99 120 ms → 300 ms",
          },
          {
            en: "Payments  p99 800 ms → 2.0 s",
            my: "Payments  p99 800 ms → ၂.၀ s",
          },
          {
            en: "pass what's left downstream",
            my: "ကျန်တာကို အောက်ကို ဆက်ပေး",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Set each timeout from the dependency's real latency: a bit above its **p99**, so normal slow calls succeed and broken ones are cut off. Too short and you fail healthy requests; too long and you're back to holding threads.",
          "Better still, think in **deadlines**. The user's request has 3 seconds in total; each call gets what's left of that budget, and the remaining time is passed down to the next service, so nobody keeps working on an answer no one will wait for.",
        ],
        my: [
          "Timeout တစ်ခုချင်းကို dependency ရဲ့ တကယ့် latency ကနေ သတ်မှတ်ပါ — သူ့ **p99** ထက် နည်းနည်း ပိုထား၊ ဒါမှ ပုံမှန် နှေးတဲ့ call တွေ အောင်မြင်ပြီး ပျက်နေတဲ့ ဟာတွေ ဖြတ်ခံရမယ်။ တိုလွန်းရင် ကျန်းမာတဲ့ request တွေ fail မယ်၊ ရှည်လွန်းရင် thread ကိုင်ထားတာဆီ ပြန်ရောက်မယ်။",
          "ဒီထက် ပိုကောင်းတာက **deadline** နဲ့ စဉ်းစားပါ။ User ရဲ့ request မှာ စုစုပေါင်း ၃ စက္ကန့် ရှိတယ်၊ call တစ်ခုချင်းက အဲ့ budget ရဲ့ ကျန်တာကို ရတယ်၊ ကျန်တဲ့ အချိန်ကို နောက် service ဆီ ဆက်ပေးတယ်၊ ဒါမှ ဘယ်သူမှ မစောင့်တော့မယ့် အဖြေအတွက် ဘယ်သူမှ ဆက်အလုပ်မလုပ်မယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "gRPC carries deadlines automatically. Over HTTP, send the remaining time in a header and check it before starting expensive work.",
        my: "gRPC က deadline ကို အလိုလို သယ်ပေးတယ်။ HTTP ပေါ်မှာဆို ကျန်အချိန်ကို header ထဲ ပို့ပြီး ဈေးကြီးတဲ့ အလုပ် မစခင် စစ်ပါ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Retry the glitches", my: "ခဏထစ်တာကို retry" },
      short: { en: "Retry", my: "Retry" },
      metrics: tiles(25, 0.2, 1.05),
      sceneState: { visible: [...pay], mode: "retryok", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "good",
          en: "1st failed, retry worked",
          my: "ပထမ fail၊ retry အောင်မြင်",
        },
      ],
      body: {
        en: [
          "Many failures are brief: a dropped connection, a server restarting during a deploy, a 503 from a balancer. **Retrying once** turns most of those into successes the user never notices. Errors fall from 5% to 0.2%.",
          "Only retry what can succeed and is safe to repeat: timeouts, 503s, connection resets, and only for **idempotent** calls or ones carrying an idempotency key, so a retried payment isn't charged twice.",
        ],
        my: [
          "Failure အများကြီးက ခဏပဲ — connection ပြတ်တာ၊ deploy အတွင်း server restart ဖြစ်တာ၊ balancer ဆီက 503။ **တစ်ခါ retry** လုပ်တာက အဲ့ဒါ အများစုကို user မသိလိုက်တဲ့ အောင်မြင်မှု ဖြစ်အောင် ပြောင်းပေးတယ်။ Error တွေ 5% ကနေ 0.2% ကို ကျတယ်။",
          "အောင်မြင်နိုင်ပြီး ထပ်လုပ်လို့ လုံခြုံတာကိုပဲ retry လုပ်ပါ — timeout၊ 503၊ connection reset၊ ပြီးတော့ **idempotent** call တွေ ဒါမှမဟုတ် idempotency key ပါတဲ့ call တွေအတွက်ပဲ၊ ဒါမှ retry လုပ်တဲ့ payment က နှစ်ခါ မဖြတ်မိမယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Never retry 4xx errors like 400 or 403. They'll fail identically every time.",
        my: "400 ဒါမှမဟုတ် 403 လို 4xx error တွေကို ဘယ်တော့မှ retry မလုပ်ပါနဲ့။ အကြိမ်တိုင်း တူတူ fail မယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "One retry on transient errors",
          my: "ခဏ error မှာ retry တစ်ခါ",
        },
      ],
    },
    {
      kind: "problem",
      title: { en: "Retries make it worse", my: "Retry က ပိုဆိုးစေ" },
      short: { en: "Retry storm", my: "Retry storm" },
      metrics: tiles(90, 60, 3),
      sceneState: { visible: [...pay], mode: "retrystorm", extras: crowd },
      tags: [
        {
          anchor: "svc",
          tone: "bad",
          en: "3× the load while struggling",
          my: "ရုန်းကန်နေတုန်း load ၃ ဆ",
        },
      ],
      body: {
        en: [
          "Now Payments is genuinely overloaded, not glitching. Checkout retries each failure **three times**, immediately. Every request that would have failed once now hits Payments three times, **tripling the load** on a service that's already drowning.",
          "If there are layers (app → gateway → Payments) and each retries three times, one user action can become 27 calls. Retries meant to ride out a blip keep the outage going.",
        ],
        my: [
          "အခု Payments က ခဏထစ်တာ မဟုတ်ဘဲ တကယ် load များနေတယ်။ Checkout က failure တစ်ခုချင်းကို ချက်ချင်း **သုံးခါ** retry လုပ်တယ်။ တစ်ခါပဲ fail မယ့် request တိုင်းက Payments ကို အခု သုံးခါ ထိတယ်၊ နစ်မြုပ်နေပြီးသား service ရဲ့ **load ကို သုံးဆ** လုပ်လိုက်တယ်။",
          "Layer တွေ ရှိပြီး (app → gateway → Payments) တစ်ခုချင်းက သုံးခါ retry လုပ်ရင် user လုပ်ဆောင်ချက် တစ်ခုက call ၂၇ ခု ဖြစ်နိုင်တယ်။ ခဏထစ်တာကို ကျော်ဖို့ ရည်ရွယ်ထားတဲ့ retry တွေက outage ကို ဆက်ရှည်စေတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Retry at one layer only, usually the one closest to the user. Every other layer should pass failures up, not multiply them.",
        my: "Layer တစ်ခုမှာပဲ retry လုပ်ပါ၊ များသောအားဖြင့် user နဲ့ အနီးဆုံး layer။ ကျန်တဲ့ layer တိုင်းက failure ကို မြှောက်မယ့်အစား အပေါ်ကို ဆက်ပေးသင့်တယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Back off, with jitter", my: "Jitter နဲ့ backoff" },
      short: { en: "Backoff", my: "Backoff" },
      metrics: tiles(35, 8, 1.1),
      sceneState: { visible: [...pay], mode: "jitter", extras: crowd },
      panel: {
        title: { en: "BACKOFF WITH JITTER", my: "JITTER ပါ BACKOFF" },
        lines: [
          {
            en: "retry 1 after 200 ms × random(0.5–1.5)",
            my: "retry ၁: 200 ms × random(0.5–1.5) ကြာမှ",
          },
          {
            en: "retry 2 after 800 ms × random(…)",
            my: "retry ၂: 800 ms × random(…) ကြာမှ",
          },
          {
            en: "budget: retries ≤ 10% of calls",
            my: "budget: retry ≤ call ရဲ့ 10%",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Space retries out: wait a little before the first, longer before the second (**exponential backoff**), and add **jitter**, a random spread, so thousands of clients don't all retry at the same instant.",
          "Then cap the total with a **retry budget**: retries may add at most 10% extra calls. When Payments is healthy you retry freely; when it's failing broadly, the budget runs out and you stop adding load.",
        ],
        my: [
          "Retry တွေကို ခွာထားပါ — ပထမ retry မတိုင်ခင် နည်းနည်း စောင့်၊ ဒုတိယ မတိုင်ခင် ပိုကြာကြာ စောင့် (**exponential backoff**)၊ client ထောင်ချီ တစ်ချိန်တည်း retry မလုပ်မိအောင် **jitter** (ကျပန်း ဖြန့်ကျက်မှု) ထည့်ပါ။",
          "ပြီးရင် **retry budget** နဲ့ စုစုပေါင်းကို ကန့်သတ်ပါ — retry တွေက call အပို 10% အထိပဲ ထပ်တိုးခွင့်ရှိတယ်။ Payments ကျန်းမာရင် လွတ်လွတ်လပ်လပ် retry လုပ်၊ ကျယ်ကျယ်ပြန့်ပြန့် fail နေရင် budget ကုန်ပြီး load မထပ်တိုးတော့ဘူး။",
        ],
      },
      callout: {
        kind: "good",
        en: "Most good client libraries (AWS SDKs, gRPC, Polly, resilience4j) do backoff with jitter for you. Turn it on rather than writing your own.",
        my: "ကောင်းတဲ့ client library အများစု (AWS SDK၊ gRPC၊ Polly၊ resilience4j) က jitter ပါ backoff ကို လုပ်ပေးတယ်။ ကိုယ်တိုင် မရေးဘဲ ဖွင့်ပါ။",
      },
      changes: [
        {
          sign: "~",
          en: "Immediate retries → backoff + jitter + budget",
          my: "ချက်ချင်း retry → backoff + jitter + budget",
        },
      ],
    },
    {
      kind: "solution",
      title: { en: "Circuit breakers", my: "Circuit breaker" },
      short: { en: "Breaker", my: "Breaker" },
      metrics: tiles(10, 100, 0),
      sceneState: { visible: [...pay], mode: "breaker", extras: crowd },
      panel: {
        title: { en: "BREAKER STATES", my: "BREAKER အခြေအနေ" },
        lines: [
          { en: "closed   calls go through", my: "closed   call တွေ ဖြတ်သွား" },
          {
            en: "open     fail fast for 30 s",
            my: "open     ၃၀ s မြန်မြန် fail",
            highlight: true,
          },
          { en: "half-open  try one call", my: "half-open  call တစ်ခု စမ်း" },
          {
            en: "works → closed; fails → open",
            my: "အောင် → closed; fail → open",
          },
        ],
      },
      body: {
        en: [
          "When Payments has failed for, say, half of recent calls, keep calling it is pointless. A **circuit breaker** watches the failure rate and **opens**: for the next 30 seconds every call fails immediately, without touching Payments.",
          'That gives Payments room to recover, and Checkout\'s users get a fast "try again in a minute" instead of waiting 2 seconds to fail. After the pause the breaker lets **one trial call** through; if it works, the breaker closes and traffic resumes.',
        ],
        my: [
          "Payments က မကြာသေးခင် call တွေရဲ့ တစ်ဝက်လောက် fail နေရင် ဆက်ခေါ်နေတာ အလကားပဲ။ **Circuit breaker** က failure rate ကို စောင့်ကြည့်ပြီး **ဖွင့်** လိုက်တယ် — နောက် စက္ကန့် ၃၀ မှာ call တိုင်း Payments ကို မထိဘဲ ချက်ချင်း fail တယ်။",
          'ဒါက Payments ကို ပြန်ကောင်းဖို့ နေရာပေးပြီး Checkout ရဲ့ user တွေက fail ဖို့ ၂ စက္ကန့် စောင့်မယ့်အစား မြန်မြန် "တစ်မိနစ်နေမှ ထပ်ကြိုးစားပါ" ရတယ်။ ခဏနားပြီးရင် breaker က **စမ်းသပ် call တစ်ခု** ဖြတ်ခွင့်ပေးတယ်၊ အလုပ်ဖြစ်ရင် breaker ပိတ်ပြီး traffic ပြန်စတယ်။',
        ],
      },
      callout: {
        kind: "key",
        en: "Timeouts limit how long one call can hurt you. Circuit breakers limit how many calls a broken dependency can hurt.",
        my: "Timeout က call တစ်ခုက ဘယ်လောက်ကြာ ထိခိုက်နိုင်လဲ ကန့်သတ်တယ်။ Circuit breaker က ပျက်နေတဲ့ dependency က call ဘယ်နှခုကို ထိခိုက်နိုင်လဲ ကန့်သတ်တယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Circuit breaker on Payments",
          my: "Payments မှာ circuit breaker",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Fall back gracefully", my: "ယဉ်ယဉ်ကျေးကျေး fallback" },
      short: { en: "Fallback", my: "Fallback" },
      metrics: tiles(20, 0, 1),
      sceneState: {
        visible: ["users", "app", "svc", "svc3", "cache"],
        mode: "fallback",
        extras: crowd,
      },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "yesterday's bestsellers",
          my: "မနေ့က အရောင်းရဆုံး",
        },
      ],
      body: {
        en: [
          "Not every dependency is essential. If **Suggestions** fails, the checkout page doesn't need to fail: show yesterday's cached bestsellers, or simply hide the box. The order still goes through.",
          "Decide for each dependency what happens without it: a cached value, a default, a reduced feature, or a clear error. Only the truly essential ones, like Payments, should be able to fail the whole request.",
        ],
        my: [
          "Dependency တိုင်း မရှိမဖြစ် မဟုတ်ဘူး။ **Suggestions** fail ရင် checkout page က fail စရာ မလိုဘူး — cache လုပ်ထားတဲ့ မနေ့က အရောင်းရဆုံးတွေ ပြ၊ ဒါမှမဟုတ် box ကို ဖျောက်ထားလိုက်။ Order ကတော့ ဆက်ဖြတ်သွားတယ်။",
          "Dependency တစ်ခုချင်းအတွက် မရှိရင် ဘာဖြစ်မလဲ ဆုံးဖြတ်ပါ — cache value၊ default၊ လျှော့ထားတဲ့ feature ဒါမှမဟုတ် ရှင်းလင်းတဲ့ error။ Payments လို တကယ် မရှိမဖြစ်တာတွေကပဲ request တစ်ခုလုံးကို fail စေနိုင်သင့်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Bulkheads complete the picture: give each dependency its own small thread or connection pool, so a hang in one can't drain the threads others need.",
        my: "Bulkhead က ပုံကို ပြည့်စုံစေတယ် — dependency တစ်ခုချင်းကို ကိုယ်ပိုင် thread ဒါမှမဟုတ် connection pool သေးသေးလေး ပေးပါ၊ ဒါမှ တစ်ခုမှာ ဆွဲထားတာက တခြားဟာတွေ လိုတဲ့ thread တွေကို မကုန်စေနိုင်မယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Cached fallback for Suggestions",
          my: "Suggestions အတွက် cache fallback",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "Failure is a feature", my: "Failure က feature တစ်ခု" },
      short: { en: "Design it", my: "Design" },
      metrics: tiles(20, 0.2, 1.05),
      sceneState: {
        visible: ["users", "app", "svc", "svc2", "svc3", "cache"],
        mode: "fallback",
        extras: crowd,
      },
      panel: {
        title: { en: "FOR EVERY CALL, DECIDE", my: "CALL တိုင်းအတွက် ဆုံးဖြတ်" },
        lines: [
          { en: "timeout (from its p99)", my: "timeout (သူ့ p99 ကနေ)" },
          { en: "retry? how many, which errors", my: "retry? ဘယ်နှခါ၊ ဘယ် error" },
          { en: "breaker thresholds", my: "breaker threshold" },
          {
            en: "fallback when it's down",
            my: "ကျနေရင် fallback",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Each of these tools answers the same question from a different angle: what should happen when a dependency is slow or down? Answer it **explicitly**, for every call, as part of the feature, not as an afterthought during an incident.",
          "Then test the answers: inject latency and errors in staging, or with a chaos tool in production, and watch whether timeouts fire, breakers open and fallbacks appear.",
        ],
        my: [
          "ဒီ tool တွေ တစ်ခုချင်းက မေးခွန်း တူတူကို ထောင့်မတူကနေ ဖြေတယ် — dependency နှေး ဒါမှမဟုတ် ကျနေရင် ဘာဖြစ်သင့်လဲ? Incident အတွင်း နောက်မှ စဉ်းစားတာ မဟုတ်ဘဲ feature ရဲ့ အစိတ်အပိုင်းအဖြစ် call တိုင်းအတွက် **ရှင်းရှင်းလင်းလင်း** ဖြေပါ။",
          "ပြီးရင် အဖြေတွေကို စမ်းပါ — staging မှာ ဒါမှမဟုတ် production မှာ chaos tool နဲ့ latency နဲ့ error ထည့်ပြီး timeout တွေ အလုပ်လုပ်လား၊ breaker တွေ ဖွင့်လား၊ fallback တွေ ပေါ်လား ကြည့်ပါ။",
        ],
      },
      callout: {
        kind: "next",
        en: "Seeing timeouts fire and breakers open needs good telemetry. That's the next lesson: Observability.",
        my: "Timeout အလုပ်လုပ်တာ၊ breaker ဖွင့်တာကို မြင်ဖို့ telemetry ကောင်းကောင်း လိုတယ်။ နောက် lesson — Observability။",
      },
    },
    {
      kind: "recap",
      title: { en: "Timeouts & retries", my: "Timeout နှင့် retry" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(20, 0.2, 1.05),
      sceneState: {
        visible: ["users", "app", "svc", "svc3", "cache"],
        mode: "fallback",
        extras: crowd,
      },
      body: {
        en: [
          "Don't let a sick dependency make you sick:",
          {
            list: [
              "Every remote call needs a **timeout**, set from the dependency's p99, ideally as part of an end-to-end **deadline**.",
              "**Retry** brief failures, only for safe, idempotent calls, and at one layer only.",
              "Use **exponential backoff with jitter** and a **retry budget**, or retries become a storm.",
              "A **circuit breaker** fails fast while a dependency is down and probes for recovery.",
              "Give optional features a **fallback**, and isolate dependencies with **bulkheads**.",
            ],
          },
        ],
        my: [
          "နေမကောင်းတဲ့ dependency က ကိုယ့်ကို နေမကောင်းအောင် မလုပ်ပါစေနဲ့ —",
          {
            list: [
              "Remote call တိုင်းမှာ dependency ရဲ့ p99 ကနေ သတ်မှတ်တဲ့ **timeout** လိုတယ်၊ ဖြစ်နိုင်ရင် အစအဆုံး **deadline** ရဲ့ အစိတ်အပိုင်းအဖြစ်။",
              "ခဏ failure တွေကို လုံခြုံတဲ့၊ idempotent call တွေအတွက်ပဲ၊ layer တစ်ခုမှာပဲ **retry** လုပ်ပါ။",
              "**Jitter ပါ exponential backoff** နဲ့ **retry budget** သုံးပါ၊ မဟုတ်ရင် retry တွေ မုန်တိုင်း ဖြစ်မယ်။",
              "**Circuit breaker** က dependency ကျနေတုန်း မြန်မြန် fail ပြီး ပြန်ကောင်းလား စမ်းတယ်။",
              "Optional feature တွေကို **fallback** ပေးပြီး dependency တွေကို **bulkhead** နဲ့ ခွဲထားပါ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Observability. Logs, metrics and traces: how you find out what's actually happening.",
        my: "နောက်တစ်ခု — Observability။ Log၊ metric နဲ့ trace — တကယ် ဘာဖြစ်နေလဲ ဘယ်လို သိမလဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "How should you pick a timeout for a call to a dependency?",
        my: "Dependency ကို call တစ်ခုအတွက် timeout ကို ဘယ်လို ရွေးသင့်လဲ?",
      },
      choices: [
        { en: "1 ms", my: "1 ms" },
        { en: "Always 60 seconds", my: "အမြဲ 60 စက္ကန့်" },
        { en: "No timeout is safest", my: "Timeout မရှိတာ အလုံခြုံဆုံး" },
        {
          en: "From its p99 latency, within the request's overall deadline",
          my: "သူ့ p99 latency ကနေ၊ request ရဲ့ စုစုပေါင်း deadline အတွင်း",
        },
      ],
      answer: 3,
      why: {
        en: "Just above normal slow responses catches real hangs without cutting healthy calls, and leaves time for the rest of the request.",
        my: "ပုံမှန် နှေးတဲ့ response ထက် နည်းနည်း ပိုမြင့်ရင် ကျန်းမာတဲ့ call တွေ မဖြတ်ဘဲ တကယ့် hang တွေကို ဖမ်းပြီး request ရဲ့ ကျန်တာအတွက် အချိန် ချန်ထားတယ်။",
      },
    },
    {
      prompt: {
        en: "Three layers each retry 3 times. A deep dependency fails. How many calls can reach it per user request?",
        my: "Layer သုံးခု တစ်ခုချင်း 3 ခါ retry လုပ်တယ်။ အောက်ဆုံး dependency fail ဖြစ်တယ်။ User request တစ်ခုကို call ဘယ်နှခါ ရောက်နိုင်လဲ?",
      },
      choices: [
        { en: "3", my: "3" },
        { en: "9", my: "9" },
        { en: "1", my: "1" },
        { en: "27", my: "27" },
      ],
      answer: 3,
      why: {
        en: "Retries multiply across layers: 3 × 3 × 3 = 27. Retry at one layer only, with backoff and a budget.",
        my: "Retry တွေ layer တွေ ဖြတ်ပြီး မြှောက်တယ် — 3 × 3 × 3 = 27။ Layer တစ်ခုမှာပဲ backoff နဲ့ budget ပါ retry လုပ်ပါ။",
      },
    },
    {
      prompt: {
        en: "A dependency is down. What does a circuit breaker do?",
        my: "Dependency တစ်ခု ကျနေတယ်။ Circuit breaker က ဘာလုပ်လဲ?",
      },
      choices: [
        { en: "Turns off logging", my: "Logging ပိတ်" },
        { en: "Retries harder", my: "ပိုပြင်းပြင်း retry" },
        { en: "Restarts the dependency", my: "Dependency ကို restart" },
        {
          en: "Fails calls fast while it's open, then probes for recovery",
          my: "ဖွင့်နေတုန်း call တွေကို မြန်မြန် fail စေပြီး recovery ကို စမ်းကြည့်",
        },
      ],
      answer: 3,
      why: {
        en: "Callers stop waiting on timeouts and stop piling load on a struggling service; a few trial calls check when it's back.",
        my: "Caller တွေ timeout စောင့်တာ ရပ်ပြီး ရုန်းကန်နေတဲ့ service ပေါ် load မပုံတော့ဘူး၊ စမ်းသပ် call အနည်းငယ်က ပြန်လာပြီလား စစ်တယ်။",
      },
    },
  ],
} satisfies LessonInput;
