import type { LessonInput } from "@/lib/content/schema";

/**
 * CI/CD & Deployments: from Friday-night manual deploys to shipping many
 * times a day. Continuous integration, one immutable artifact, continuous
 * delivery, rolling deploys, canaries with automatic rollback, feature
 * flags, and database migrations that don't break old code.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(deploys: number, errors: number, lead: number): Metrics {
  return [
    { id: "deploys", value: deploys, health: deploys >= 1 ? "ok" : "warn" },
    {
      id: "errors",
      value: errors,
      unit: "%",
      health: errors === 0 ? "ok" : errors <= 1 ? "warn" : "bad",
    },
    {
      id: "leadTime",
      value: lead,
      unit: "h",
      health: lead <= 4 ? "ok" : lead <= 48 ? "warn" : "bad",
    },
  ];
}

const traffic = ["users", "lb", "app", "app2", "app3"] as const;
const crowd = { users: 30000 };

export default {
  slug: "ci-cd",
  section: "shipping",
  order: 2,
  minutes: 12,
  level: "intermediate",
  title: { en: "CI/CD & Deployments", my: "CI/CD နှင့် Deployment" },
  summary: {
    en: "Ship small changes often and safely. Continuous integration, one artifact for every environment, rolling and canary deploys, automatic rollback, feature flags and safe migrations.",
    my: "ပြောင်းလဲမှု သေးသေးလေးတွေကို ခဏခဏ လုံလုံခြုံခြုံ ship မယ်။ Continuous integration၊ environment တိုင်းအတွက် artifact တစ်ခု၊ rolling နဲ့ canary deploy၊ အလိုအလျောက် rollback၊ feature flag နဲ့ လုံခြုံတဲ့ migration။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Continuous integration",
      my: "Continuous integration",
    },
    {
      unlockAtStep: 3,
      en: "Build once, deploy everywhere",
      my: "တစ်ခါ build၊ နေရာတိုင်း deploy",
    },
    {
      unlockAtStep: 6,
      en: "Rolling and canary deploys",
      my: "Rolling နဲ့ canary deploy",
    },
    {
      unlockAtStep: 8,
      en: "Feature flags",
      my: "Feature flag",
    },
    {
      unlockAtStep: 9,
      en: "Migrations that don't break old code",
      my: "Code ဟောင်း မပျက်စေတဲ့ migration",
    },
  ],
  scene: {
    nodes: [
      "users",
      "lb",
      "app",
      "app2",
      "app3",
      "client",
      "worker",
      "blob",
      "monitor",
      "cache",
    ],
    layout: {
      users: { x: 110, y: 110 },
      lb: { x: 245, y: 195 },
      app: { x: 400, y: 95 },
      app2: { x: 420, y: 200, tag: { x: 0, y: 62 } },
      app3: { x: 440, y: 305, tag: { x: 105, y: 20 } },
      client: { x: 80, y: 330 },
      worker: { x: 210, y: 330 },
      blob: { x: 310, y: 330 },
      monitor: { x: 575, y: 200 },
      cache: { x: 575, y: 75 },
    },
    panel: "bottom-left",
    names: {
      client: { en: "Developer", my: "Developer" },
      worker: { en: "CI", my: "CI" },
      blob: { en: "Registry", my: "Registry" },
      cache: { en: "Flags", my: "Flags" },
      app: { en: "Server 1", my: "Server 1" },
      app2: { en: "Server 2", my: "Server 2" },
      app3: { en: "Server 3", my: "Server 3" },
    },
    legend: {
      fill: { en: "code / image / new path", my: "code / image / လမ်းသစ်" },
      handshake: { en: "check passed", my: "check pass" },
      lookup: { en: "metrics / flag check", my: "metric / flag စစ်" },
      error: { en: "failed request", my: "fail တဲ့ request" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Friday-night deploys", my: "သောကြာညနေ deploy" },
      short: { en: "By hand", my: "လက်နဲ့" },
      metrics: tiles(0.2, 8, 336),
      sceneState: {
        visible: ["client", "app", "app2", "app3"],
        mode: "manualdeploy",
      },
      tags: [
        {
          anchor: "client",
          tone: "bad",
          en: "ssh, copy, restart, hope",
          my: "ssh၊ copy၊ restart၊ မျှော်လင့်",
        },
      ],
      body: {
        en: [
          "Once a fortnight, an engineer stays late on Friday, copies the new build to each server over SSH, and restarts them one by one. A step gets missed on server 3, the restarts drop requests, and the release has **two weeks of changes** in it, so when something breaks, nobody knows which change did it.",
          "Releases are rare because they're painful, and painful because they're rare and big.",
        ],
        my: [
          "နှစ်ပတ်တစ်ခါ engineer တစ်ယောက်က သောကြာညနေ နောက်ကျအောင် နေပြီး build အသစ်ကို SSH ကနေ server တစ်လုံးချင်းဆီ ကူး၊ တစ်လုံးချင်း restart လုပ်တယ်။ Server 3 မှာ အဆင့်တစ်ခု လွတ်သွားတယ်၊ restart တွေက request တွေကို ပြုတ်ကျစေတယ်၊ release ထဲမှာ **နှစ်ပတ်စာ ပြောင်းလဲမှု** ပါတော့ တစ်ခုခု ပျက်ရင် ဘယ်ပြောင်းလဲမှုကြောင့်လဲ ဘယ်သူမှ မသိဘူး။",
          "နာကျင်လို့ release တွေ ရှားတယ်၊ ရှားပြီး ကြီးလို့ နာကျင်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Small, frequent deploys are safer than big, rare ones: each carries less change, so problems are smaller and easy to trace.",
        my: "သေးပြီး ခဏခဏ deploy တာက ကြီးပြီး ရှားတာထက် ပိုလုံခြုံတယ် — တစ်ခုချင်းမှာ ပြောင်းလဲမှု နည်းတော့ ပြဿနာတွေ သေးပြီး လိုက်ရှာရ လွယ်တယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "Continuous integration", my: "Continuous integration" },
      short: { en: "CI", my: "CI" },
      metrics: tiles(0.5, 3, 120),
      sceneState: { visible: ["client", "worker", "blob"], mode: "pipeline" },
      panel: {
        title: { en: "ON EVERY PUSH", my: "PUSH တိုင်း" },
        lines: [
          { en: "lint → typecheck → unit tests" },
          { en: "→ integration tests → build" },
          {
            en: "red build blocks the merge",
            my: "build နီရင် merge ကို ပိတ်",
            highlight: true,
          },
          { en: "target: under 10 minutes", my: "ပစ်မှတ်: ၁၀ မိနစ်အောက်" },
        ],
      },
      body: {
        en: [
          "**Continuous integration** (CI) means every change is merged into the main branch often, at least daily, and every push automatically runs the checks: lint, types, the test pyramid from the last lesson, and a build.",
          "A failing check blocks the merge, so main is always in a working state. Keep the pipeline under about ten minutes, or people start batching changes to avoid waiting, and you're back to big releases.",
        ],
        my: [
          "**Continuous integration** (CI) ဆိုတာ ပြောင်းလဲမှုတိုင်းကို main branch ထဲ ခဏခဏ (အနည်းဆုံး နေ့တိုင်း) merge လုပ်ပြီး push တိုင်းမှာ check တွေကို အလိုလို run တာပဲ — lint၊ type၊ ပြီးခဲ့တဲ့ lesson က test pyramid နဲ့ build။",
          "Check fail ရင် merge ကို ပိတ်ထားတော့ main က အမြဲ အလုပ်လုပ်တဲ့ အခြေအနေမှာ ရှိနေတယ်။ Pipeline ကို ၁၀ မိနစ်လောက်အောက် ထားပါ၊ မဟုတ်ရင် လူတွေ စောင့်ရမှာ ရှောင်ဖို့ ပြောင်းလဲမှုတွေ စုလာပြီး release ကြီးတွေဆီ ပြန်ရောက်မယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Short-lived branches, merged within a day or two, avoid painful merges and keep CI meaningful.",
        my: "တစ်ရက် နှစ်ရက်အတွင်း merge လုပ်တဲ့ သက်တမ်းတို branch တွေက နာကျင်တဲ့ merge တွေကို ရှောင်ပြီး CI ကို အဓိပ္ပာယ်ရှိအောင် ထားတယ်။",
      },
      changes: [{ sign: "+", en: "CI on every push", my: "Push တိုင်း CI" }],
    },
    {
      kind: "technique",
      title: {
        en: "Build once, deploy everywhere",
        my: "တစ်ခါ build၊ နေရာတိုင်း deploy",
      },
      short: { en: "Artifact", my: "Artifact" },
      metrics: tiles(1, 2, 48),
      sceneState: { visible: ["client", "worker", "blob"], mode: "pipeline" },
      tags: [
        {
          anchor: "blob",
          tone: "good",
          en: "orders:2026.12.01-7f3e2a",
          my: "orders:2026.12.01-7f3e2a",
        },
      ],
      body: {
        en: [
          "CI produces **one artifact**, usually a container image, tagged with the commit it came from, and stores it in a **registry**. Staging and production run that exact same image. Only configuration differs, supplied at run time.",
          "You never rebuild for production, so what you tested is what you ship. Rolling back means running the previous image, which is still there.",
        ],
        my: [
          "CI က **artifact တစ်ခု** ထုတ်တယ် — များသောအားဖြင့် container image၊ သူ့ commit နဲ့ tag တပ်ပြီး **registry** ထဲ သိမ်းတယ်။ Staging နဲ့ production က image တူတူ အတိအကျကို run တယ်။ Run ချိန်မှာ ပေးတဲ့ configuration ပဲ ကွာတယ်။",
          "Production အတွက် ဘယ်တော့မှ ပြန် build မလုပ်တော့ test လုပ်ခဲ့တာ ship တာပဲ။ Rollback လုပ်တာက ရှိနေဆဲ image ဟောင်းကို run တာပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Immutable artifacts plus environment-specific config is the foundation of every safe deployment technique that follows.",
        my: "မပြောင်းတဲ့ artifact နဲ့ environment အလိုက် config က နောက်လာမယ့် လုံခြုံတဲ့ deploy နည်းလမ်း တိုင်းရဲ့ အုတ်မြစ်ပဲ။",
      },
      changes: [
        {
          sign: "+",
          en: "Versioned image in a registry",
          my: "Registry ထဲက version ပါ image",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Continuous delivery", my: "Continuous delivery" },
      short: { en: "CD", my: "CD" },
      metrics: tiles(4, 1, 6),
      sceneState: { visible: [...traffic], mode: "serving", extras: crowd },
      panel: {
        title: { en: "THE PIPELINE CONTINUES", my: "PIPELINE ဆက်သွား" },
        lines: [
          { en: "merge → build image", my: "merge → image build" },
          {
            en: "→ deploy to staging, run smoke tests",
            my: "→ staging ကို deploy၊ smoke test run",
          },
          {
            en: "→ deploy to production (auto or one click)",
            my: "→ production ကို deploy (auto ဒါမှမဟုတ် တစ်ချက်နှိပ်)",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**Continuous delivery** (CD) extends the pipeline past the tests: every merged change is deployed to staging, smoke-tested, and made ready for production at the push of a button. **Continuous deployment** goes one step further and releases automatically.",
          "Deploys become boring and routine: four a day, each a handful of commits. The time from a merged change to production drops from two weeks to a few hours.",
        ],
        my: [
          "**Continuous delivery** (CD) က pipeline ကို test တွေ ကျော်ပြီး ဆက်တိုးတယ် — merge လုပ်တဲ့ ပြောင်းလဲမှုတိုင်းကို staging ကို deploy၊ smoke test လုပ်ပြီး ခလုတ်တစ်ချက်နဲ့ production အတွက် အဆင်သင့် လုပ်ထားတယ်။ **Continuous deployment** က တစ်ဆင့် ထပ်သွားပြီး အလိုလို release လုပ်တယ်။",
          "Deploy တွေ ပျင်းစရာ၊ ပုံမှန် ဖြစ်လာတယ် — တစ်ရက် လေးခါ၊ တစ်ခုချင်းမှာ commit အနည်းငယ်။ Merge လုပ်တဲ့ ပြောင်းလဲမှုကနေ production အထိ အချိန် နှစ်ပတ်ကနေ နာရီ အနည်းငယ်ကို ကျသွားတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Keep the steps in the pipeline as code in the repository, reviewed like any other change.",
        my: "Pipeline ထဲက အဆင့်တွေကို တခြား ပြောင်းလဲမှုတွေလို review လုပ်ပြီး repository ထဲမှာ code အဖြစ် ထားပါ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Rolling deploys", my: "Rolling deploy" },
      short: { en: "Rolling", my: "Rolling" },
      metrics: tiles(4, 0, 6),
      sceneState: {
        visible: [...traffic, "blob"],
        mode: "rolling",
        down: ["app2"],
        extras: crowd,
      },
      tags: [
        {
          anchor: "app2",
          tone: "note",
          en: "drained, updating to v42",
          my: "drain ပြီး v42 ကို update",
        },
      ],
      body: {
        en: [
          "Replace servers **one at a time**: take one out of the balancer, let it finish its requests, start the new version, wait for its health check, put it back, then move to the next. Users always have servers to talk to.",
          "During the rollout, old and new versions run side by side, so every change must work with both: an API change that new servers send must still be understood by old ones.",
        ],
        my: [
          "Server တွေကို **တစ်လုံးချင်း** အစားထိုးပါ — balancer ထဲက တစ်လုံး ထုတ်၊ request တွေ ပြီးအောင် စောင့်၊ version အသစ် စ၊ health check ကို စောင့်၊ ပြန်ထည့်၊ ပြီးမှ နောက်တစ်လုံး။ User တွေမှာ ပြောစရာ server အမြဲ ရှိတယ်။",
          "Rollout အတွင်း version ဟောင်းနဲ့ အသစ် ဘေးချင်းယှဉ် run တော့ ပြောင်းလဲမှုတိုင်း နှစ်ခုလုံးနဲ့ အလုပ်လုပ်ရမယ် — server အသစ်တွေ ပို့တဲ့ API ပြောင်းလဲမှုကို server ဟောင်းတွေလည်း နားလည်ရမယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "A rolling deploy still sends everyone to the new version within minutes. If it's broken, everyone sees it before you notice.",
        my: "Rolling deploy က မိနစ်ပိုင်းအတွင်း လူတိုင်းကို version အသစ်ဆီ ပို့တုန်းပဲ။ ပျက်နေရင် ကိုယ် သတိမထားမိခင် လူတိုင်း မြင်ရမယ်။",
      },
      changes: [
        { sign: "~", en: "One server at a time", my: "Server တစ်လုံးချင်း" },
      ],
    },
    {
      kind: "solution",
      title: { en: "Canary releases", my: "Canary release" },
      short: { en: "Canary", my: "Canary" },
      metrics: tiles(10, 0, 3),
      sceneState: {
        visible: [...traffic, "monitor"],
        mode: "canary",
        extras: crowd,
      },
      tags: [
        {
          anchor: "app3",
          tone: "note",
          en: "v42 gets 10% of traffic",
          my: "v42 က traffic 10% ရ",
        },
      ],
      body: {
        en: [
          "A **canary** gives the new version a **small slice** of real traffic first: one server, 10% of users. Monitoring compares its error rate and latency with the old version's. If they match after ten minutes, widen to 50%, then 100%.",
          "A bad release now hurts a tenth of users for a few minutes, instead of everyone. Like the canary in a coal mine, it warns you before the damage spreads.",
        ],
        my: [
          "**Canary** က version အသစ်ကို တကယ့် traffic ရဲ့ **အပိုင်းသေးသေးလေး** ကို အရင်ပေးတယ် — server တစ်လုံး၊ user 10%။ Monitoring က သူ့ error rate နဲ့ latency ကို version ဟောင်းနဲ့ နှိုင်းယှဉ်တယ်။ ဆယ်မိနစ်ကြာ ကိုက်ညီရင် 50%၊ ပြီးမှ 100% ကို ချဲ့။",
          "Release ဆိုးတစ်ခုက အခု လူတိုင်း မဟုတ်ဘဲ user ဆယ်ပုံတစ်ပုံကို မိနစ်အနည်းငယ်ပဲ ထိခိုက်တယ်။ ကျောက်မီးသွေးမိုင်းထဲက canary ငှက်လိုပဲ ပျက်စီးမှု မပြန့်ခင် သတိပေးတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Blue-green is the other common pattern: run the new version as a full second copy and switch all traffic at once, keeping the old copy for instant rollback.",
        my: "Blue-green က အသုံးများတဲ့ နောက်ပုံစံ — version အသစ်ကို ဒုတိယ copy အပြည့်အဖြစ် run ပြီး traffic အားလုံးကို တစ်ပြိုင်နက် ပြောင်း၊ ချက်ချင်း rollback ဖို့ copy ဟောင်းကို ထား။",
      },
      changes: [
        {
          sign: "+",
          en: "10% canary watched by monitoring",
          my: "Monitoring စောင့်ကြည့်တဲ့ 10% canary",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Roll back automatically", my: "အလိုအလျောက် rollback" },
      short: { en: "Rollback", my: "Rollback" },
      metrics: tiles(10, 2, 3),
      sceneState: {
        visible: [...traffic, "monitor"],
        mode: "rollback",
        extras: crowd,
      },
      tags: [
        {
          anchor: "app3",
          tone: "bad",
          en: "errors 2% vs 0.1% → roll back",
          my: "error 2% vs 0.1% → rollback",
        },
      ],
      body: {
        en: [
          "This time the canary's error rate jumps from 0.1% to 2%. Nobody needs to be watching: the deploy system compares the canary to the baseline, sees it's worse, and **rolls back** by itself, sending traffic back to the old version within a minute.",
          "Automatic rollback works because the old image is still in the registry and every change was small. The engineer gets a message the next morning, not a page at 2 am.",
        ],
        my: [
          "ဒီတစ်ခါ canary ရဲ့ error rate က 0.1% ကနေ 2% ကို ခုန်တက်တယ်။ ဘယ်သူမှ စောင့်ကြည့်နေစရာ မလိုဘူး — deploy system က canary ကို baseline နဲ့ နှိုင်းယှဉ်ပြီး ဆိုးနေတာ မြင်တော့ ကိုယ်တိုင် **rollback** လုပ်ပြီး တစ်မိနစ်အတွင်း traffic ကို version ဟောင်းဆီ ပြန်ပို့တယ်။",
          "Image ဟောင်းက registry ထဲမှာ ရှိနေဆဲပြီး ပြောင်းလဲမှုတိုင်း သေးလို့ အလိုအလျောက် rollback အလုပ်ဖြစ်တယ်။ Engineer က မနက် ၂ နာရီ page မဟုတ်ဘဲ နောက်နေ့မနက် message ရတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Decide the rollback criteria before the deploy: which metrics, how much worse, over how long. Then let the system enforce them.",
        my: "Deploy မလုပ်ခင် rollback စံနှုန်းတွေ ဆုံးဖြတ်ထားပါ — ဘယ် metric၊ ဘယ်လောက် ဆိုး၊ ဘယ်လောက် ကြာ။ ပြီးမှ system ကို အကောင်အထည်ဖော်ခိုင်းပါ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Separate deploy from release", my: "Deploy နဲ့ release ကို ခွဲ" },
      short: { en: "Flags", my: "Flag" },
      metrics: tiles(20, 0, 2),
      sceneState: {
        visible: ["users", "lb", "app", "cache"],
        mode: "flags",
        extras: crowd,
      },
      panel: {
        title: { en: "FLAG: new_checkout", my: "FLAG: new_checkout" },
        lines: [
          { en: "staff           on", my: "ဝန်ထမ်း         on" },
          { en: "beta testers    on", my: "beta tester     on" },
          {
            en: "everyone else   20% → 100%",
            my: "ကျန်လူတိုင်း     20% → 100%",
            highlight: true,
          },
          {
            en: "kill switch: off for all in 1 s",
            my: "kill switch: ၁ s နဲ့ အကုန် off",
          },
        ],
      },
      body: {
        en: [
          "**Feature flags** separate shipping code from turning it on. The new checkout is deployed, but hidden behind a flag: on for staff first, then 20% of users, then everyone. If something's wrong, flip it off in a second, with no deploy.",
          "Unfinished work can be merged to main behind a flag, which keeps branches short. Remove flags once a feature is fully released, or they pile up into confusing old switches.",
        ],
        my: [
          "**Feature flag** တွေက code ship တာနဲ့ ဖွင့်တာကို ခွဲတယ်။ Checkout အသစ်ကို deploy လုပ်ပြီးပြီ၊ ဒါပေမဲ့ flag နောက်မှာ ဖုံးထားတယ် — အရင် ဝန်ထမ်းတွေအတွက် on၊ ပြီးရင် user 20%၊ ပြီးမှ လူတိုင်း။ တစ်ခုခု မှားနေရင် deploy မလုပ်ဘဲ တစ်စက္ကန့်နဲ့ off လိုက်ပါ။",
          "မပြီးသေးတဲ့ အလုပ်ကို flag နောက်မှာ main ထဲ merge လုပ်လို့ရတော့ branch တွေ တိုနေတယ်။ Feature ကို အပြည့် release ပြီးရင် flag တွေကို ဖယ်ပါ၊ မဟုတ်ရင် ရှုပ်ထွေးတဲ့ switch ဟောင်းတွေ စုလာမယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Every flag doubles the paths through the code. Give each one an owner and an expiry date.",
        my: "Flag တိုင်းက code ထဲက လမ်းကြောင်းတွေကို နှစ်ဆ လုပ်တယ်။ တစ်ခုချင်းကို ပိုင်ရှင်နဲ့ သက်တမ်းကုန်ရက် ပေးပါ။",
      },
      changes: [{ sign: "+", en: "Feature flags", my: "Feature flag" }],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Migrations in two directions",
        my: "ဦးတည်ချက် နှစ်ဘက် migration",
      },
      short: { en: "Migrations", my: "Migration" },
      metrics: tiles(20, 0, 2),
      sceneState: { visible: [...traffic], mode: "serving", extras: crowd },
      panel: {
        title: {
          en: "RENAME A COLUMN SAFELY",
          my: "COLUMN နာမည် လုံလုံခြုံခြုံ ပြောင်း",
        },
        lines: [
          {
            en: "1. add new column (old code ignores it)",
            my: "၁. column အသစ် ထည့် (code ဟောင်း လျစ်လျူရှု)",
          },
          {
            en: "2. write both, backfill old rows",
            my: "၂. နှစ်ခုလုံး ရေး၊ row ဟောင်း ဖြည့်",
          },
          { en: "3. read the new column", my: "၃. column အသစ်ကို ဖတ်" },
          {
            en: "4. later: drop the old column",
            my: "၄. နောက်မှ: column ဟောင်း ဖျက်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Code rolls out gradually, but the database is shared by old and new versions at once. A migration that renames a column breaks every old server mid-rollout, and makes rollback impossible.",
          "Use **expand and contract**: add first (old code keeps working), migrate data and switch reads in later deploys, and only remove the old column once no running version uses it. Each step is safe to roll back.",
        ],
        my: [
          "Code က တဖြည်းဖြည်း rollout ဖြစ်တယ်၊ ဒါပေမဲ့ database ကို version ဟောင်းနဲ့ အသစ် တစ်ပြိုင်နက် မျှသုံးတယ်။ Column နာမည်ပြောင်းတဲ့ migration က rollout အလယ်မှာ server ဟောင်း တိုင်းကို ပျက်စေပြီး rollback ကို မဖြစ်နိုင်အောင် လုပ်တယ်။",
          "**Expand and contract** ကို သုံးပါ — အရင် ထည့် (code ဟောင်း ဆက်အလုပ်လုပ်)၊ နောက် deploy တွေမှာ data ရွှေ့ပြီး read ကို ပြောင်း၊ run နေတဲ့ version တစ်ခုမှ မသုံးတော့မှ column ဟောင်းကို ဖယ်။ အဆင့်တိုင်း rollback လုပ်လို့ လုံခြုံတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Never deploy a code change and the schema change it depends on in one step. Schema first, compatible both ways.",
        my: "Code ပြောင်းလဲမှုနဲ့ သူမှီခိုတဲ့ schema ပြောင်းလဲမှုကို တစ်ဆင့်တည်းမှာ ဘယ်တော့မှ မ deploy ပါနဲ့။ Schema အရင်၊ နှစ်ဘက်လုံး ကိုက်ညီအောင်။",
      },
    },
    {
      kind: "recap",
      title: { en: "CI/CD & deployments", my: "CI/CD နှင့် deployment" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(20, 0, 2),
      sceneState: {
        visible: [...traffic, "monitor"],
        mode: "canary",
        extras: crowd,
      },
      body: {
        en: [
          "Ship small, ship often, ship safely:",
          {
            list: [
              "**CI** runs every check on every push and keeps main always working.",
              "Build **one immutable artifact** and promote it through every environment.",
              "**Rolling** deploys replace servers one at a time; old and new versions must coexist.",
              "**Canaries** expose a small slice first, with **automatic rollback** on bad metrics.",
              "**Feature flags** separate deploy from release, and **expand-and-contract** keeps migrations safe.",
            ],
          },
        ],
        my: [
          "သေးသေးလေး ship၊ ခဏခဏ ship၊ လုံလုံခြုံခြုံ ship —",
          {
            list: [
              "**CI** က push တိုင်းမှာ check တိုင်း run ပြီး main ကို အမြဲ အလုပ်လုပ်အောင် ထားတယ်။",
              "**မပြောင်းတဲ့ artifact တစ်ခု** build ပြီး environment တိုင်းကို ဖြတ်ပြီး ရာထူးတိုးပါ။",
              "**Rolling** deploy က server တွေကို တစ်လုံးချင်း အစားထိုးတယ်၊ version ဟောင်းနဲ့ အသစ် အတူရှိနိုင်ရမယ်။",
              "**Canary** က အပိုင်းသေးသေးလေးကို အရင်ဖွင့်ပြီး metric ဆိုးရင် **အလိုအလျောက် rollback** လုပ်တယ်။",
              "**Feature flag** က deploy နဲ့ release ကို ခွဲတယ်၊ **expand-and-contract** က migration တွေကို လုံခြုံအောင် ထားတယ်။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Last section: Whole Systems. It starts with HLD & LLD: how to design a whole system, from boxes to code.",
        my: "နောက်ဆုံး section — System အပြည့်အစုံ။ HLD & LLD နဲ့ စမယ် — box တွေကနေ code အထိ system တစ်ခုလုံးကို ဘယ်လို design လုပ်မလဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Why build one artifact and promote it, instead of rebuilding for each environment?",
        my: "Environment တစ်ခုချင်းအတွက် ပြန် build မလုပ်ဘဲ artifact တစ်ခု build ပြီး promote ဘာလို့ လုပ်လဲ?",
      },
      choices: [
        {
          en: "What you tested is exactly what you ship",
          my: "Test လုပ်ခဲ့တာ အတိအကျကို ship လုပ်လို့",
        },
        { en: "Builds are expensive to store", my: "Build တွေ သိမ်းရ ဈေးကြီးလို့" },
        { en: "Environments can't build", my: "Environment တွေ build မလုပ်နိုင်လို့" },
        { en: "It's required by law", my: "ဥပဒေက လိုအပ်လို့" },
      ],
      answer: 0,
      why: {
        en: "Rebuilding can pull different dependencies or settings. An immutable artifact removes that whole class of surprise.",
        my: "ပြန် build ရင် dependency ဒါမှမဟုတ် setting မတူတာ ယူမိနိုင်တယ်။ ပြောင်းမရတဲ့ artifact က အဲ့လို အံ့အားသင့်မှု အမျိုးအစား တစ်ခုလုံးကို ဖယ်တယ်။",
      },
    },
    {
      prompt: {
        en: "A canary gets 5% of traffic and its error rate doubles. What should happen?",
        my: "Canary က traffic 5% ရပြီး error rate နှစ်ဆ တက်တယ်။ ဘာဖြစ်သင့်လဲ?",
      },
      choices: [
        { en: "Restart the database", my: "Database restart" },
        { en: "Push it to 100% quickly", my: "100% ကို မြန်မြန် တွန်း" },
        { en: "Wait a week", my: "တစ်ပတ် စောင့်" },
        { en: "Automatic rollback", my: "Automatic rollback" },
      ],
      answer: 3,
      why: {
        en: "The point of a canary is a small blast radius plus a fast, automatic way back.",
        my: "Canary ရဲ့ ရည်ရွယ်ချက်က ထိခိုက်မှု အကွာအဝေး သေးသေးနဲ့ မြန်ပြီး အလိုအလျောက် ပြန်လှည့်နိုင်တာပဲ။",
      },
    },
    {
      prompt: {
        en: "You need to rename a column without downtime. What's the safe pattern?",
        my: "Downtime မရှိဘဲ column တစ်ခု နာမည်ပြောင်းရမယ်။ လုံခြုံတဲ့ pattern က ဘာလဲ?",
      },
      choices: [
        {
          en: "Use a feature flag on the database",
          my: "Database ပေါ်မှာ feature flag သုံး",
        },
        { en: "Rename it during the deploy", my: "Deploy လုပ်တုန်း နာမည်ပြောင်း" },
        { en: "Stop all traffic", my: "Traffic အားလုံး ရပ်" },
        {
          en: "Expand and contract: add the new column, write both, backfill, switch reads, then drop the old",
          my: "Expand and contract — column အသစ် ထည့်၊ နှစ်ခုလုံး ရေး၊ backfill၊ read ပြောင်း၊ ပြီးမှ အဟောင်း ဖျက်",
        },
      ],
      answer: 3,
      why: {
        en: "During a rolling deploy old and new code run together, so every step must work with both versions.",
        my: "Rolling deploy လုပ်နေတုန်း code ဟောင်းနဲ့ အသစ် အတူ run တော့ အဆင့်တိုင်း version နှစ်ခုလုံးနဲ့ အလုပ်လုပ်ရမယ်။",
      },
    },
  ],
} satisfies LessonInput;
