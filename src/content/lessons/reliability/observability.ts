import type { LessonInput } from "@/lib/content/schema";

/**
 * Observability: "checkout is slow" and nobody knows where. Structured logs,
 * metrics, traces, connecting them, alerting on symptoms with SLOs, the cost
 * of telemetry, and an on-call workflow.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(p95: number, minutes: number | "unknown"): Metrics {
  return [
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 400 ? "ok" : p95 < 1000 ? "warn" : "bad",
    },
    {
      id: "diagnose",
      value: minutes,
      ...(typeof minutes === "number" ? { unit: "min" } : {}),
      health:
        typeof minutes !== "number"
          ? "bad"
          : minutes <= 10
            ? "ok"
            : minutes <= 60
              ? "warn"
              : "bad",
    },
  ];
}

const path = ["users", "app", "svc", "svc2", "db"] as const;
const all = [...path, "monitor"] as const;
const crowd = { users: 30000 };

export default {
  slug: "observability",
  section: "reliability",
  order: 4,
  minutes: 12,
  level: "intermediate",
  title: { en: "Observability", my: "Observability" },
  summary: {
    en: "Find out what your system is really doing. Logs, metrics and traces, how they connect, alerting on what users feel, and what all this telemetry costs.",
    my: "System က တကယ် ဘာလုပ်နေလဲ သိအောင် လုပ်မယ်။ Log၊ metric နဲ့ trace၊ သူတို့ ဘယ်လို ချိတ်ဆက်လဲ၊ user ခံစားရတာကို alert လုပ်နည်း၊ ဒီ telemetry အားလုံး ဘာကုန်ကျလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Structured logs",
      my: "Structured log",
    },
    {
      unlockAtStep: 3,
      en: "Metrics and the RED method",
      my: "Metric နဲ့ RED method",
    },
    {
      unlockAtStep: 4,
      en: "Distributed tracing",
      my: "Distributed tracing",
    },
    {
      unlockAtStep: 6,
      en: "Alerting on SLOs",
      my: "SLO နဲ့ alert လုပ်နည်း",
    },
    {
      unlockAtStep: 8,
      en: "Sampling and telemetry costs",
      my: "Sampling နဲ့ telemetry ကုန်ကျစရိတ်",
    },
  ],
  scene: {
    nodes: ["users", "app", "svc", "svc2", "db", "monitor"],
    layout: {
      users: { x: 95, y: 322 },
      app: { x: 215, y: 210 },
      svc: { x: 360, y: 130 },
      svc2: { x: 520, y: 200 },
      db: { x: 360, y: 20 },
      monitor: { x: 470, y: 340 },
    },
    panel: "top-left",
    names: {
      app: { en: "API", my: "API" },
      svc: { en: "Orders", my: "Orders" },
      svc2: { en: "Payments", my: "Payments" },
      db: { en: "orders db", my: "orders db" },
    },
    legend: {
      fill: { en: "log line", my: "log line" },
      lookup: { en: "metrics", my: "metric" },
      handshake: { en: "trace span", my: "trace span" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: '"Checkout is slow"', my: '"Checkout နှေးနေတယ်"' },
      short: { en: "Blind", my: "မမြင်ရ" },
      metrics: tiles(2100, "unknown"),
      sceneState: { visible: [...path], mode: "blind", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "slow… but where?",
          my: "နှေးတယ်… ဒါပေမဲ့ ဘယ်မှာလဲ?",
        },
      ],
      body: {
        en: [
          "Support tickets say checkout takes several seconds. A request passes through the **API**, **Orders**, its database and **Payments**. Each team checks their own server: CPU looks normal, nothing is crashing. Everyone believes it's someone else's service.",
          "Without telemetry, finding the cause means guessing, adding print statements and redeploying. The first incident takes two hours just to locate.",
        ],
        my: [
          "Support ticket တွေက checkout စက္ကန့် အတော်ကြာတယ်လို့ ပြောတယ်။ Request တစ်ခုက **API**၊ **Orders**၊ သူ့ database နဲ့ **Payments** ကို ဖြတ်တယ်။ အဖွဲ့တိုင်း ကိုယ့် server ကို စစ်တယ် — CPU ပုံမှန်ပဲ၊ ဘာမှ crash မဖြစ်ဘူး။ လူတိုင်း တခြားသူရဲ့ service လို့ ယုံနေတယ်။",
          "Telemetry မရှိရင် အကြောင်းရင်း ရှာတာက ခန့်မှန်း၊ print statement ထည့်ပြီး redeploy လုပ်တာပဲ။ ပထမ incident က နေရာရှာဖို့တင် နှစ်နာရီ ကြာတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Observability is being able to answer new questions about your system from the outside, without shipping new code to ask them.",
        my: "Observability ဆိုတာ မေးဖို့ code အသစ် မ ship ဘဲ system အကြောင်း မေးခွန်းအသစ်တွေကို အပြင်ကနေ ဖြေနိုင်တာပဲ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Structured logs", my: "Structured log" },
      short: { en: "Logs", my: "Log" },
      metrics: tiles(2100, 45),
      sceneState: { visible: [...all], mode: "logs", extras: crowd },
      panel: {
        title: { en: "ONE LOG LINE", my: "LOG LINE တစ်ကြောင်း" },
        lines: [
          { en: '{"ts":"09:14:07.312","level":"info",' },
          { en: ' "service":"payments","route":"/charge",' },
          { en: ' "request_id":"7f3e","status":200,' },
          { en: ' "duration_ms":1840}', highlight: true },
        ],
      },
      body: {
        en: [
          "Start with **logs**, written as **structured** JSON rather than free text, and shipped from every server to one searchable place. Every line carries a **request ID** passed along from service to service.",
          'Now you can search "request_id = 7f3e" and see each service\'s line for one slow checkout, with Payments taking 1,840 ms. Finding the cause drops to 45 minutes, if you know which request to look at.',
        ],
        my: [
          "**Log** နဲ့ စပါ — free text မဟုတ်ဘဲ **structured** JSON အဖြစ် ရေးပြီး server တိုင်းကနေ ရှာလို့ရတဲ့ နေရာတစ်ခုတည်းဆီ ပို့ပါ။ Line တိုင်းမှာ service တစ်ခုကနေ တစ်ခုဆီ ဆက်ပေးတဲ့ **request ID** ပါတယ်။",
          'အခု "request_id = 7f3e" ကို ရှာပြီး နှေးတဲ့ checkout တစ်ခုအတွက် service တစ်ခုချင်းရဲ့ line ကို မြင်နိုင်ပြီ — Payments က 1,840 ms ယူနေတယ်။ ဘယ် request ကို ကြည့်ရမလဲ သိရင် အကြောင်းရင်း ရှာချိန် မိနစ် ၄၀ ကို ကျတယ်။',
        ],
      },
      callout: {
        kind: "watch",
        en: "Never log passwords, tokens or full card numbers. Logs are copied to many places and kept for months.",
        my: "Password၊ token ဒါမှမဟုတ် card နံပါတ် အပြည့်ကို ဘယ်တော့မှ log မလုပ်ပါနဲ့။ Log တွေကို နေရာအများကြီး ကူးပြီး လပေါင်းများစွာ ထားတယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "JSON logs with request IDs",
          my: "Request ID ပါ JSON log",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Metrics", my: "Metric" },
      short: { en: "Metrics", my: "Metric" },
      metrics: tiles(2100, 15),
      sceneState: { visible: [...all], mode: "metricsflow", extras: crowd },
      panel: {
        title: { en: "RED, PER SERVICE", my: "SERVICE တစ်ခုချင်း RED" },
        lines: [
          { en: "Rate      requests / s", my: "Rate      request / s" },
          { en: "Errors    % failed", my: "Errors    fail %" },
          {
            en: "Duration  p50, p95, p99",
            my: "Duration  p50, p95, p99",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Logs describe single requests; **metrics** describe the whole service. Each service keeps counters and latency histograms in memory and sends them every few seconds: tiny, cheap, and kept for months.",
          "Graph the **RED** numbers for every service: **R**ate, **E**rrors, **D**uration. Payments' p99 jumped from 300 ms to 1.9 s at 09:02, exactly when tickets started. That took 15 minutes to see.",
        ],
        my: [
          "Log တွေက request တစ်ခုချင်းကို ဖော်ပြတယ်၊ **metric** တွေက service တစ်ခုလုံးကို ဖော်ပြတယ်။ Service တစ်ခုချင်းက counter နဲ့ latency histogram တွေကို memory ထဲ ထားပြီး စက္ကန့် အနည်းငယ်တိုင်း ပို့တယ် — သေးတယ်၊ ဈေးပေါ်တယ်၊ လပေါင်းများစွာ ထားတယ်။",
          "Service တိုင်းအတွက် **RED** ဂဏန်းတွေကို graph ဆွဲပါ — **R**ate၊ **E**rrors၊ **D**uration။ Payments ရဲ့ p99 က 09:02 မှာ 300 ms ကနေ ၁.၉ s ကို ခုန်တက်သွားတယ် — ticket တွေ စလာတဲ့ အချိန်နဲ့ တိတိကျကျ ကိုက်တယ်။ မြင်ဖို့ မိနစ် ၁၅ ကြာတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "For resources (disks, pools, queues) use USE instead: Utilisation, Saturation, Errors. Saturation (how much is waiting) warns earliest.",
        my: "Resource (disk၊ pool၊ queue) တွေအတွက် USE ကို သုံးပါ — Utilisation၊ Saturation၊ Errors။ Saturation (ဘယ်လောက် စောင့်နေလဲ) က အစောဆုံး သတိပေးတယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "RED metrics per service",
          my: "Service အလိုက် RED metric",
        },
      ],
    },
    {
      kind: "solution",
      title: { en: "Distributed traces", my: "Distributed trace" },
      short: { en: "Traces", my: "Trace" },
      metrics: tiles(2100, 3),
      sceneState: { visible: [...all], mode: "tracing", extras: crowd },
      tags: [
        {
          anchor: "svc2",
          tone: "bad",
          en: "span: 1,840 of 2,100 ms",
          my: "span: 2,100 ms ထဲက 1,840",
        },
      ],
      panel: {
        title: { en: "TRACE 7f3e", my: "TRACE 7f3e" },
        lines: [
          { en: "API          ██████████████ 2100 ms" },
          { en: " Orders      █████████████  2010 ms" },
          { en: "  orders db  █              40 ms" },
          {
            en: "  Payments   ████████████   1840 ms",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "A **trace** follows one request through every service. Each hop records a **span**: which service, what it did, when it started and how long it took, all tagged with the same trace ID. Put together, they show where the time went.",
          "One look at a slow trace: of 2,100 ms, Payments took 1,840. Not the database, not Orders. Diagnosis takes three minutes. Tools like OpenTelemetry add tracing to most frameworks with little code.",
        ],
        my: [
          "**Trace** က request တစ်ခုကို service တိုင်းမှာ လိုက်တယ်။ Hop တစ်ခုချင်းက **span** တစ်ခု မှတ်တယ် — ဘယ် service၊ ဘာလုပ်လဲ၊ ဘယ်အချိန် စလဲ၊ ဘယ်လောက် ကြာလဲ၊ အားလုံး trace ID တူတူ tag တပ်ထားတယ်။ ပေါင်းလိုက်ရင် အချိန် ဘယ်မှာ ကုန်လဲ ပြတယ်။",
          "နှေးတဲ့ trace တစ်ခုကို တစ်ချက်ကြည့်လိုက် — 2,100 ms ထဲက Payments က 1,840 ယူတယ်။ Database မဟုတ်၊ Orders မဟုတ်။ ရောဂါရှာတာ သုံးမိနစ်ပဲ ကြာတယ်။ OpenTelemetry လို tool တွေက framework အများစုကို code နည်းနည်းနဲ့ tracing ထည့်ပေးတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Metrics tell you something is wrong; traces tell you where; logs tell you why.",
        my: "Metric က တစ်ခုခု မှားနေတယ်လို့ ပြောတယ်၊ trace က ဘယ်မှာလဲ ပြောတယ်၊ log က ဘာကြောင့်လဲ ပြောတယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Tracing across services",
          my: "Service ကျော် tracing",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "Connect the three", my: "သုံးခုကို ချိတ်" },
      short: { en: "Correlate", my: "ချိတ်ဆက်" },
      metrics: tiles(2100, 3),
      sceneState: { visible: [...all], mode: "tracing", extras: crowd },
      panel: {
        title: { en: "ONE CLICK TO THE NEXT", my: "တစ်ချက်နှိပ် နောက်တစ်ခုဆီ" },
        lines: [
          { en: "p99 spike on the graph", my: "graph ပေါ်က p99 တက်" },
          { en: "→ example trace from that minute", my: "→ အဲ့မိနစ်က ဥပမာ trace" },
          { en: "→ slow span in Payments", my: "→ Payments ထဲက နှေးတဲ့ span" },
          {
            en: '→ its logs: "bank API 1.8 s"',
            my: '→ သူ့ log: "bank API 1.8 s"',
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The three signals are most useful **joined up**. Put the trace ID in every log line, and attach example trace IDs to latency metrics. Then a spike on a graph leads to a slow trace from that minute, which leads to the exact log lines.",
          "Here, Payments' logs say it's waiting on the bank's API, which slowed down at 09:02. The fix isn't in your code at all: it's a timeout and a fallback message, from the last lesson.",
        ],
        my: [
          "Signal သုံးခုက **ချိတ်ဆက်ထားမှ** အသုံးဝင်ဆုံးပဲ။ Log line တိုင်းမှာ trace ID ထည့်ပြီး latency metric တွေမှာ ဥပမာ trace ID တွေ တွဲထားပါ။ ဒါဆို graph ပေါ်က spike တစ်ခုက အဲ့မိနစ်က နှေးတဲ့ trace ဆီ ဦးတည်ပြီး အဲ့ဒါက log line အတိအကျဆီ ဦးတည်တယ်။",
          "ဒီမှာ Payments ရဲ့ log က ဘဏ် API ကို စောင့်နေတယ်လို့ ပြောတယ်၊ ဘဏ် API က 09:02 မှာ နှေးသွားတယ်။ ပြင်ရမှာ ကိုယ့် code ထဲမှာ လုံးဝ မဟုတ်ဘူး — ပြီးခဲ့တဲ့ lesson က timeout နဲ့ fallback message ပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Propagate trace context everywhere, including through queues and events, or traces break at every async hop.",
        my: "Trace context ကို queue နဲ့ event တွေ အပါအဝင် နေရာတိုင်း ဆက်ပေးပါ၊ မဟုတ်ရင် async hop တိုင်းမှာ trace ပြတ်မယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Alert on what users feel", my: "User ခံစားရတာကို alert" },
      short: { en: "SLOs", my: "SLO" },
      metrics: tiles(2100, 3),
      sceneState: { visible: [...all], mode: "metricsflow", extras: crowd },
      panel: {
        title: { en: "CHECKOUT SLO", my: "CHECKOUT SLO" },
        lines: [
          {
            en: "99.5% of checkouts < 1 s, per 30 days",
            my: "ရက် ၃၀ မှာ checkout 99.5% < 1 s",
          },
          {
            en: "error budget: 0.5% ≈ 3.6 h",
            my: "error budget: 0.5% ≈ ၃.၆ နာရီ",
          },
          {
            en: "page if burning 10× too fast",
            my: "၁၀ ဆ မြန်မြန် ကုန်ရင် page",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          'Alerts on causes ("CPU above 80%") wake people for things users never feel, and miss problems that don\'t show up as CPU. Alert on **symptoms** instead: the slow or failed requests users actually experience.',
          "Write that down as a **service level objective** (SLO), such as 99.5% of checkouts under 1 second over 30 days. The 0.5% left over is an **error budget**. Page someone when it's burning much faster than it should; open a ticket for slow burns.",
        ],
        my: [
          'အကြောင်းရင်းပေါ် alert ("CPU 80% ကျော်") က user တွေ ဘယ်တော့မှ မခံစားရတဲ့ ကိစ္စတွေအတွက် လူတွေကို နိုးစေပြီး CPU အဖြစ် မပေါ်တဲ့ ပြဿနာတွေကို လွတ်သွားစေတယ်။ အဲ့အစား **လက္ခဏာ** ပေါ် alert လုပ်ပါ — user တွေ တကယ် ကြုံရတဲ့ နှေးတဲ့ ဒါမှမဟုတ် fail တဲ့ request တွေ။',
          "အဲ့ဒါကို **service level objective** (SLO) အဖြစ် ချရေးပါ — ဥပမာ ရက် ၃၀ မှာ checkout ရဲ့ 99.5% က ၁ စက္ကန့်အောက်။ ကျန်တဲ့ 0.5% က **error budget**။ သင့်တာထက် အများကြီး ပိုမြန်မြန် ကုန်နေရင် တစ်ယောက်ယောက်ကို page လုပ်၊ နှေးနှေး ကုန်ရင် ticket ဖွင့်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Every alert that pages someone should mean users are hurting now and a human must act. Anything else trains people to ignore alerts.",
        my: "တစ်ယောက်ယောက်ကို page လုပ်တဲ့ alert တိုင်းက user တွေ အခု ထိခိုက်နေပြီး လူတစ်ယောက် လုပ်ဆောင်ရမယ် ဆိုတာ ဖြစ်သင့်တယ်။ ကျန်တာက alert တွေကို လျစ်လျူရှုဖို့ လူတွေကို လေ့ကျင့်ပေးတာပဲ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Dashboards that answer", my: "ဖြေပေးတဲ့ dashboard" },
      short: { en: "Dashboards", my: "Dashboard" },
      metrics: tiles(2100, 3),
      sceneState: { visible: [...all], mode: "metricsflow", extras: crowd },
      panel: {
        title: { en: "PAYMENTS DASHBOARD", my: "PAYMENTS DASHBOARD" },
        lines: [
          {
            en: "1. SLO status and budget left",
            my: "၁. SLO status နဲ့ ကျန် budget",
          },
          { en: "2. RED for the service", my: "၂. Service ရဲ့ RED" },
          { en: "3. RED for each dependency", my: "၃. Dependency တစ်ခုချင်း RED" },
          {
            en: "4. pools, queues: saturation",
            my: "၄. pool၊ queue: saturation",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          'A good dashboard answers "is it us, and if so where?" in under a minute. Put the SLO at the top, then the service\'s own RED graphs, then one row per **dependency** it calls, then resources like connection pools and queues.',
          "Keep every service's dashboard in the same layout, so the on-call engineer can read a service they've never seen before.",
        ],
        my: [
          'Dashboard ကောင်းက "ငါတို့လား၊ ဟုတ်ရင် ဘယ်မှာလဲ?" ကို တစ်မိနစ်အောက်မှာ ဖြေပေးတယ်။ အပေါ်ဆုံးမှာ SLO၊ ပြီးရင် service ကိုယ်ပိုင် RED graph တွေ၊ ပြီးရင် သူခေါ်တဲ့ **dependency** တစ်ခုစီကို row တစ်ခုစီ၊ ပြီးမှ connection pool နဲ့ queue လို resource တွေ ထားပါ။',
          "Service တိုင်းရဲ့ dashboard ကို layout တူတူ ထားပါ၊ ဒါမှ on-call engineer က တစ်ခါမှ မမြင်ဖူးတဲ့ service ကိုတောင် ဖတ်နိုင်မယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Graph each dependency from the caller's side too. A dependency's own dashboard can look fine while the network between you is the problem.",
        my: "Dependency တစ်ခုချင်းကို ခေါ်သူဘက်ကလည်း graph ဆွဲပါ။ ကြားက network က ပြဿနာ ဖြစ်နေတုန်း dependency ကိုယ်ပိုင် dashboard က ကောင်းနေသလို ပေါ်နိုင်တယ်။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "Telemetry isn't free", my: "Telemetry အလကား မဟုတ်" },
      short: { en: "Costs", my: "ကုန်ကျ" },
      metrics: tiles(2100, 3),
      sceneState: { visible: [...all], mode: "logs", extras: crowd },
      panel: {
        title: { en: "KEEPING IT AFFORDABLE", my: "တတ်နိုင်အောင် ထိန်း" },
        lines: [
          {
            en: "traces: keep 1%, plus every slow or failed",
            my: "trace: 1% ထား၊ နှေး/fail တိုင်း ထား",
          },
          {
            en: "logs: info in prod, debug on demand",
            my: "log: prod မှာ info၊ debug လိုမှ",
          },
          {
            en: "metric labels: never user_id",
            my: "metric label: user_id ဘယ်တော့မှ မထည့်",
            highlight: true,
          },
          {
            en: "retention: 7 d logs, 13 mo metrics",
            my: "ထိန်းချိန်: log ၇ ရက်၊ metric ၁၃ လ",
          },
        ],
      },
      body: {
        en: [
          "Every request producing log lines and spans adds up: at 10,000 requests a second, telemetry can cost more than the servers it describes. **Sample** traces: keep a small fraction of normal ones but **every** slow or failed one (tail sampling).",
          "Watch metric **cardinality**: a label such as user_id turns one time series into millions. Keep logs at info level, and set retention by how far back you really look.",
        ],
        my: [
          "Request တိုင်းက log line နဲ့ span တွေ ထုတ်တာ စုလာတယ် — တစ်စက္ကန့် request ၁၀,၀၀၀ မှာ telemetry က သူဖော်ပြတဲ့ server တွေထက် ပိုကုန်နိုင်တယ်။ Trace တွေကို **sample** လုပ်ပါ — ပုံမှန်ဟာတွေရဲ့ အစိတ်အပိုင်း သေးသေးလေးကို ထားပြီး နှေးတဲ့ ဒါမှမဟုတ် fail တဲ့ဟာ **တိုင်း** ကို ထားပါ (tail sampling)။",
          "Metric **cardinality** ကို သတိထားပါ — user_id လို label က time series တစ်ခုကို သန်းချီ ဖြစ်စေတယ်။ Log တွေကို info level မှာ ထားပြီး တကယ် ဘယ်လောက် နောက်ပြန်ကြည့်လဲ အလိုက် retention သတ်မှတ်ပါ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Telemetry pipelines fail too. Make sure losing the log shipper never blocks or slows the application itself.",
        my: "Telemetry pipeline တွေလည်း fail တယ်။ Log shipper ဆုံးရှုံးတာက application ကိုယ်တိုင်ကို ဘယ်တော့မှ မပိတ်ဆို့၊ မနှေးစေအောင် သေချာပါစေ။",
      },
    },
    {
      kind: "technique",
      title: { en: "From page to fix", my: "Page ကနေ ပြင်ဆင်ချက်ဆီ" },
      short: { en: "On call", my: "On call" },
      metrics: tiles(450, 3),
      sceneState: { visible: [...all], mode: "tracing", extras: crowd },
      panel: {
        title: { en: "THE ROUTINE", my: "လုပ်ရိုးလုပ်စဉ်" },
        lines: [
          {
            en: "1. SLO alert pages on-call",
            my: "၁. SLO alert က on-call ကို page",
          },
          {
            en: "2. dashboard: which service?",
            my: "၂. dashboard: ဘယ် service?",
          },
          { en: "3. trace: which hop?", my: "၃. trace: ဘယ် hop?" },
          { en: "4. logs: why?", my: "၄. log: ဘာကြောင့်?" },
          {
            en: "5. mitigate first, then fix, then postmortem",
            my: "၅. အရင်လျှော့၊ ပြီးမှ ပြင်၊ ပြီးမှ postmortem",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Put it together into a routine. The SLO alert pages the on-call engineer. The dashboard shows which service; a trace shows which hop; logs show why. The first goal is to **mitigate**: roll back, fail over, or switch on a fallback. The real fix comes after users are fine.",
          "Afterwards, write a blameless **postmortem**: what happened, how it was found, and what would have found it sooner. Often the answer is one more metric or one better alert.",
        ],
        my: [
          "အားလုံးကို လုပ်ရိုးလုပ်စဉ် တစ်ခုအဖြစ် ပေါင်းပါ။ SLO alert က on-call engineer ကို page လုပ်တယ်။ Dashboard က ဘယ် service လဲ ပြတယ်၊ trace က ဘယ် hop လဲ ပြတယ်၊ log က ဘာကြောင့်လဲ ပြတယ်။ ပထမ ရည်မှန်းချက်က **လျှော့ချ** ဖို့ပဲ — rollback၊ failover ဒါမှမဟုတ် fallback ဖွင့်။ တကယ့် ပြင်ဆင်ချက်က user တွေ အဆင်ပြေပြီးမှ လာတယ်။",
          "ပြီးရင် အပြစ်မတင်တဲ့ **postmortem** ရေးပါ — ဘာဖြစ်ခဲ့လဲ၊ ဘယ်လို ရှာတွေ့ခဲ့လဲ၊ ဘာက ပိုစော ရှာတွေ့နိုင်ခဲ့မလဲ။ အဖြေက metric တစ်ခု ထပ်ထည့်တာ ဒါမှမဟုတ် alert ကောင်းကောင်း တစ်ခု ဖြစ်လေ့ရှိတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Keep a short runbook per alert: what it means, the first three things to check, and how to mitigate. Written at 3 pm, read at 3 am.",
        my: "Alert တစ်ခုချင်းအတွက် runbook တိုတို ထားပါ — ဘာကို ဆိုလိုလဲ၊ ပထမ စစ်ရမယ့် အရာ သုံးခု၊ ဘယ်လို လျှော့ချမလဲ။ ညနေ ၃ နာရီမှာ ရေး၊ မနက် ၃ နာရီမှာ ဖတ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "Observability", my: "Observability" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(450, 3),
      sceneState: { visible: [...all], mode: "tracing", extras: crowd },
      body: {
        en: [
          "See inside, without guessing:",
          {
            list: [
              "**Structured logs** with request IDs describe single events; never log secrets.",
              "**Metrics** (RED for services, USE for resources) show the health of the whole system, cheaply.",
              "**Traces** follow one request across services and show where the time goes.",
              "**Connect** them with trace IDs, and alert on **SLOs**, the symptoms users feel.",
              "**Sample** and limit cardinality to control cost, and practise the routine: alert, dashboard, trace, logs, mitigate.",
            ],
          },
        ],
        my: [
          "ခန့်မှန်းမနေဘဲ အထဲကို မြင်ရအောင် —",
          {
            list: [
              "Request ID ပါ **structured log** တွေက event တစ်ခုချင်းကို ဖော်ပြတယ်၊ secret တွေကို ဘယ်တော့မှ log မလုပ်ပါနဲ့။",
              "**Metric** တွေ (service အတွက် RED၊ resource အတွက် USE) က system တစ်ခုလုံးရဲ့ ကျန်းမာရေးကို ဈေးပေါ်ပေါ်နဲ့ ပြတယ်။",
              "**Trace** တွေက request တစ်ခုကို service ကျော်ပြီး လိုက်ပြီး အချိန် ဘယ်မှာ ကုန်လဲ ပြတယ်။",
              "Trace ID နဲ့ သူတို့ကို **ချိတ်ဆက်** ပြီး user ခံစားရတဲ့ လက္ခဏာ **SLO** ပေါ် alert လုပ်ပါ။",
              "ကုန်ကျစရိတ် ထိန်းဖို့ **sample** လုပ်ပြီး cardinality ကန့်သတ်ပါ၊ လုပ်ရိုးလုပ်စဉ်ကို လေ့ကျင့်ပါ — alert၊ dashboard၊ trace၊ log၊ လျှော့ချ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next section: Architecture. It starts with Monolith vs Microservices, where everything you've learned about calls between services starts to matter a lot.",
        my: "နောက် section — Architecture။ Monolith vs Microservices နဲ့ စမယ် — service ကြား call တွေအကြောင်း သင်ခဲ့သမျှ အရမ်းအရေးကြီးလာတဲ့ နေရာ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Checkout is slow for some users. Which tool shows which service the time goes to?",
        my: "User တချို့အတွက် checkout နှေးနေတယ်။ အချိန် ဘယ် service မှာ ကုန်လဲ ဘယ် tool က ပြလဲ?",
      },
      choices: [
        { en: "A user survey", my: "User survey" },
        { en: "A CPU graph", my: "CPU graph" },
        { en: "The error log only", my: "Error log သက်သက်" },
        { en: "A distributed trace", my: "Distributed trace" },
      ],
      answer: 3,
      why: {
        en: "A trace follows one request across services, with a timed span for each hop.",
        my: "Trace က request တစ်ခုကို service တွေ ဖြတ်ပြီး လိုက်တယ်၊ ခုန်ကူးတိုင်းအတွက် အချိန်မှတ်ထားတဲ့ span ပါတယ်။",
      },
    },
    {
      prompt: {
        en: "What should wake someone up at night?",
        my: "ညဘက် ဘာက လူကို နှိုးသင့်လဲ?",
      },
      choices: [
        {
          en: "An SLO burning too fast: a symptom users feel",
          my: "SLO အရမ်းမြန်မြန် လောင်နေ — user ခံစားရတဲ့ လက္ခဏာ",
        },
        { en: "CPU above 80% on one host", my: "Host တစ်ခုမှာ CPU 80% ကျော်" },
        { en: "Any log line with WARN", my: "WARN ပါတဲ့ log line တိုင်း" },
        { en: "A deploy finishing", my: "Deploy ပြီးတာ" },
      ],
      answer: 0,
      why: {
        en: "Alert on what users experience. Causes like CPU belong on dashboards, used during diagnosis.",
        my: "User တွေ ခံစားရတာပေါ် alert လုပ်ပါ။ CPU လို အကြောင်းရင်းတွေက dashboard ပေါ်မှာ၊ diagnose လုပ်တုန်း သုံးဖို့။",
      },
    },
    {
      prompt: {
        en: "Your metrics bill explodes after adding a user_id label. Why?",
        my: "user_id label ထည့်ပြီးနောက် metrics bill ပေါက်ကွဲသွားတယ်။ ဘာကြောင့်လဲ?",
      },
      choices: [
        { en: "Metrics can't have labels", my: "Metric တွေ label မရှိနိုင်လို့" },
        { en: "Labels are charged by length", my: "Label တွေကို အရှည်နဲ့ ငွေတောင်းလို့" },
        { en: "user_id is a secret", my: "user_id က secret ဖြစ်လို့" },
        {
          en: "High cardinality: one time series per user",
          my: "High cardinality — user တစ်ယောက် time series တစ်ခု",
        },
      ],
      answer: 3,
      why: {
        en: "Every distinct label value creates a new series. Keep per-user detail in logs and traces, which can be sampled.",
        my: "Label value မတူတိုင်း series အသစ် ဖြစ်တယ်။ User အလိုက် အသေးစိတ်ကို sample လုပ်နိုင်တဲ့ log နဲ့ trace ထဲ ထားပါ။",
      },
    },
  ],
} satisfies LessonInput;
