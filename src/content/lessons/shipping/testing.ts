import type { LessonInput } from "@/lib/content/schema";

/**
 * Testing: an orders service where a refactor broke refunds and customers
 * found it. The test pyramid, unit tests, integration tests with real
 * databases, fakes for outside services, contract tests, a few end-to-end
 * tests, and synthetic checks in production.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(minutes: number, escaped: number): Metrics {
  return [
    {
      id: "suiteTime",
      value: minutes,
      unit: "min",
      health: minutes <= 10 ? "ok" : minutes <= 20 ? "warn" : "bad",
    },
    {
      id: "escaped",
      value: escaped,
      health: escaped <= 1 ? "ok" : escaped <= 4 ? "warn" : "bad",
    },
  ];
}

export default {
  slug: "testing",
  section: "shipping",
  order: 1,
  minutes: 11,
  level: "beginner",
  title: { en: "Testing", my: "Testing" },
  summary: {
    en: "Change a system with confidence. What to test at each level, from fast unit tests to a few end-to-end journeys, and how to test the parts you don't own.",
    my: "System ကို ယုံကြည်မှုနဲ့ ပြောင်းမယ်။ မြန်တဲ့ unit test ကနေ end-to-end journey အနည်းငယ်အထိ အဆင့်တိုင်းမှာ ဘာကို test လုပ်မလဲ၊ ကိုယ်မပိုင်တဲ့ အပိုင်းတွေကို ဘယ်လို test လုပ်မလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "The test pyramid",
      my: "Test pyramid",
    },
    {
      unlockAtStep: 4,
      en: "Integration tests with real dependencies",
      my: "တကယ့် dependency နဲ့ integration test",
    },
    {
      unlockAtStep: 6,
      en: "Fakes and contract tests",
      my: "Fake နဲ့ contract test",
    },
    {
      unlockAtStep: 7,
      en: "Keeping end-to-end tests few and reliable",
      my: "End-to-end test ကို နည်းနည်းနဲ့ ယုံကြည်ရအောင် ထားနည်း",
    },
    {
      unlockAtStep: 8,
      en: "Testing in production safely",
      my: "Production မှာ လုံလုံခြုံခြုံ test လုပ်နည်း",
    },
  ],
  scene: {
    nodes: ["client", "monitor", "lb", "app", "db", "svc", "svc2"],
    layout: {
      client: { x: 85, y: 320 },
      monitor: { x: 100, y: 120 },
      lb: { x: 215, y: 225 },
      app: { x: 350, y: 165 },
      db: { x: 350, y: 320 },
      svc: { x: 535, y: 90 },
      svc2: { x: 545, y: 255 },
    },
    panel: "top-left",
    names: {
      client: { en: "Browser test", my: "Browser test" },
      monitor: { en: "Synthetic", my: "Synthetic" },
      lb: { en: "Front door", my: "Front door" },
      app: { en: "Orders", my: "Orders" },
      db: { en: "test db", my: "test db" },
      svc: { en: "Payments", my: "Payments" },
      svc2: { en: "Fake Payments", my: "Fake Payments" },
    },
    legend: {
      handshake: { en: "check passed", my: "check pass" },
      error: { en: "failure", my: "failure" },
      fill: { en: "fake answer", my: "fake အဖြေ" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Customers found the bug", my: "Customer တွေက bug ကို တွေ့" },
      short: { en: "Escaped", my: "လွတ်ထွက်" },
      metrics: tiles(0, 6),
      sceneState: {
        visible: ["client", "lb", "app", "db", "svc"],
        mode: "e2e",
      },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "refunds broken since Tuesday",
          my: "အင်္ဂါနေ့ကစပြီး refund ပျက်",
        },
      ],
      body: {
        en: [
          "A developer tidies up the refund code in the Orders service. It looks right, a reviewer agrees, and it ships. Three days later support notices that **partial refunds** now refund the full amount. Customers had found the bug first.",
          "Without tests, every change is a gamble, and the team starts to fear touching old code. That fear is what slowly makes a codebase rot.",
        ],
        my: [
          "Developer တစ်ယောက်က Orders service ထဲက refund code ကို သပ်ရပ်အောင် ပြင်တယ်။ မှန်ပုံရတယ်၊ reviewer က သဘောတူတယ်၊ ship လိုက်တယ်။ သုံးရက်ကြာတော့ support က **တစ်စိတ်တစ်ပိုင်း refund** တွေက ပမာဏ အပြည့် refund ဖြစ်နေတာ သတိထားမိတယ်။ Customer တွေက bug ကို အရင်တွေ့ခဲ့ကြတယ်။",
          "Test မရှိရင် ပြောင်းလဲမှုတိုင်းက လောင်းကစားပဲ၊ အဖွဲ့က code ဟောင်းကို ထိရမှာ ကြောက်လာတယ်။ အဲ့ကြောက်ရွံ့မှုက codebase ကို တဖြည်းဖြည်း ပုပ်စေတာပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Tests are what let you change code quickly. Their real product is confidence.",
        my: "Test တွေက code ကို မြန်မြန် ပြောင်းခွင့်ပေးတယ်။ သူတို့ရဲ့ တကယ့် ထုတ်ကုန်က ယုံကြည်မှုပဲ။",
      },
    },
    {
      kind: "insight",
      title: { en: "The test pyramid", my: "Test pyramid" },
      short: { en: "Pyramid", my: "Pyramid" },
      metrics: tiles(0, 6),
      sceneState: { visible: ["app"], mode: "unittests" },
      panel: {
        title: { en: "HOW MANY OF EACH", my: "တစ်မျိုးချင်း ဘယ်နှခု" },
        lines: [
          {
            en: "▲  end-to-end   tens     slow, flaky",
            my: "▲  end-to-end   ဆယ်ချီ   နှေး၊ flaky",
          },
          {
            en: "■  integration  hundreds  real deps",
            my: "■  integration  ရာချီ    တကယ့် dep",
          },
          {
            en: "█  unit         thousands  ms each",
            my: "█  unit         ထောင်ချီ   ms စီ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Not all tests cost the same. **Unit tests** check one piece of logic in milliseconds, so you can have thousands. **Integration tests** check pieces working with real dependencies like a database: slower, hundreds. **End-to-end** tests drive the whole system like a user: slow and fragile, so only tens.",
          "That shape is the **test pyramid**: a wide base of fast tests, a narrow top of slow ones. Most bugs should be caught at the bottom, where tests are cheapest to run and easiest to read.",
        ],
        my: [
          "Test တိုင်း ကုန်ကျစရိတ် မတူဘူး။ **Unit test** တွေက logic တစ်ခုကို millisecond ပိုင်းနဲ့ စစ်တော့ ထောင်ချီ ရှိနိုင်တယ်။ **Integration test** တွေက database လို တကယ့် dependency တွေနဲ့ အပိုင်းတွေ အလုပ်လုပ်တာ စစ်တယ် — ပိုနှေး၊ ရာချီ။ **End-to-end** test တွေက user လို system တစ်ခုလုံးကို မောင်းတယ် — နှေးပြီး ကျိုးလွယ်တော့ ဆယ်ချီပဲ။",
          "အဲ့ပုံစံက **test pyramid** ပဲ — မြန်တဲ့ test တွေရဲ့ ကျယ်တဲ့ အောက်ခြေ၊ နှေးတဲ့ ဟာတွေရဲ့ ကျဉ်းတဲ့ ထိပ်။ Bug အများစုကို run ရ အဈေးပေါ်ဆုံး၊ ဖတ်ရ အလွယ်ဆုံး အောက်ခြေမှာ ဖမ်းသင့်တယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "The upside-down pyramid, mostly end-to-end tests, is slow, flaky and hard to debug. Many teams drift into it without noticing.",
        my: "ပြောင်းပြန် pyramid (end-to-end test အများစု) က နှေး၊ flaky ပြီး debug လုပ်ရ ခက်တယ်။ အဖွဲ့ အများကြီး သတိမထားမိဘဲ အဲ့ဒီဆီ လွင့်သွားကြတယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Unit tests for the logic", my: "Logic အတွက် unit test" },
      short: { en: "Unit", my: "Unit" },
      metrics: tiles(1, 4),
      sceneState: { visible: ["app"], mode: "unittests" },
      panel: {
        title: { en: "refund.test.ts", my: "refund.test.ts" },
        lines: [
          {
            en: "refunds a partial amount            ✓",
            my: "တစ်စိတ်တစ်ပိုင်း refund            ✓",
          },
          {
            en: "never refunds more than was paid    ✓",
            my: "ပေးတာထက် ဘယ်တော့မှ ပို refund မပေး ✓",
          },
          {
            en: "refund after 90 days is rejected    ✓",
            my: "ရက် ၉၀ ကျော် refund ကို ငြင်း       ✓",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Write **unit tests** for business rules: given an order paid $40, a $15 refund leaves $25; you can never refund more than was paid; refunds after 90 days are rejected. Each runs in a millisecond with no database or network.",
          "Test **behaviour, not implementation**: call the public function and check the result. Tests tied to internal details break on every refactor, which makes people stop trusting them.",
        ],
        my: [
          "Business rule တွေအတွက် **unit test** ရေးပါ — $40 ပေးထားတဲ့ order မှာ $15 refund ဆိုရင် $25 ကျန်တယ်၊ ပေးတာထက် ဘယ်တော့မှ ပို refund မပေးရ၊ ရက် ၉၀ ကျော် refund ကို ငြင်းတယ်။ တစ်ခုချင်းက database ဒါမှမဟုတ် network မပါဘဲ millisecond တစ်ခုနဲ့ run တယ်။",
          "**Implementation မဟုတ်ဘဲ behaviour** ကို test လုပ်ပါ — public function ကို ခေါ်ပြီး ရလဒ်ကို စစ်ပါ။ အတွင်းပိုင်း အသေးစိတ်နဲ့ ချည်နှောင်ထားတဲ့ test တွေက refactor တိုင်း ကျိုးတော့ လူတွေ မယုံကြည်တော့ဘူး။",
        ],
      },
      callout: {
        kind: "good",
        en: "Every bug fix starts with a failing test that reproduces it. Then the same bug can never quietly come back.",
        my: "Bug fix တိုင်းကို အဲ့ bug ကို ပြန်ဖြစ်စေတဲ့ fail နေတဲ့ test နဲ့ စပါ။ ဒါဆို bug တူ တိတ်တိတ်လေး ဘယ်တော့မှ ပြန်မလာနိုင်ဘူး။",
      },
      changes: [
        {
          sign: "+",
          en: "Unit tests for refund rules",
          my: "Refund rule အတွက် unit test",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Integration tests, real database",
        my: "Integration test၊ တကယ့် database",
      },
      short: { en: "Integration", my: "Integration" },
      metrics: tiles(4, 3),
      sceneState: { visible: ["app", "db"], mode: "integration" },
      tags: [
        {
          anchor: "db",
          tone: "good",
          en: "real Postgres in a container",
          my: "container ထဲက တကယ့် Postgres",
        },
      ],
      body: {
        en: [
          "Many bugs live at the seams: a query with the wrong column, a missing index, a transaction that doesn't roll back. Mocking the database hides exactly those. **Integration tests** run the real code against a **real database**, started in a container for the test run.",
          "They take seconds rather than milliseconds, so test the important paths, not every branch. Reset the data between tests so they don't depend on each other.",
        ],
        my: [
          "Bug အများကြီးက ဆက်ကြောင်းတွေမှာ နေတယ် — column မှားတဲ့ query၊ index ပျောက်တာ၊ rollback မဖြစ်တဲ့ transaction။ Database ကို mock လုပ်တာက အဲ့ဒါတွေကို အတိအကျ ဖုံးထားတယ်။ **Integration test** တွေက တကယ့် code ကို test run အတွက် container ထဲမှာ စထားတဲ့ **တကယ့် database** နဲ့ run တယ်။",
          "Millisecond မဟုတ်ဘဲ စက္ကန့်ပိုင်း ကြာတော့ branch တိုင်း မဟုတ်ဘဲ အရေးကြီးတဲ့ လမ်းကြောင်းတွေကို test လုပ်ပါ။ Test တွေ တစ်ခုနဲ့တစ်ခု မမှီခိုအောင် test တွေကြား data ကို reset လုပ်ပါ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Mock what you don't own and can't run; use the real thing for what you do own, like your own database and queue.",
        my: "ကိုယ်မပိုင်ပြီး run လို့ မရတာကို mock လုပ်ပါ၊ ကိုယ်ပိုင်တာ (ကိုယ့် database၊ queue) အတွက် အစစ်ကို သုံးပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "Integration tests on a real database",
          my: "တကယ့် database ပေါ် integration test",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Fakes for outside services", my: "အပြင် service အတွက် fake" },
      short: { en: "Fakes", my: "Fake" },
      metrics: tiles(4, 2),
      sceneState: { visible: ["app", "db", "svc2"], mode: "faked" },
      tags: [
        {
          anchor: "svc2",
          tone: "good",
          en: 'can also answer "card declined"',
          my: '"card ငြင်း" လို့လည်း ဖြေနိုင်',
        },
      ],
      body: {
        en: [
          "You can't call the real payment provider from tests: it costs money, it's slow, and you can't make it fail on demand. Use a **fake**: a small stand-in that speaks the same API and returns whatever the test needs, including errors and timeouts.",
          "Now you can test the hard cases: card declined, provider times out, refund rejected. These are the cases the Reliability lessons said you must handle, and they're nearly impossible to trigger against the real thing.",
        ],
        my: [
          "Test တွေကနေ တကယ့် payment provider ကို ခေါ်လို့ မရဘူး — ပိုက်ဆံကုန်တယ်၊ နှေးတယ်၊ လိုချင်တဲ့အခါ fail အောင် မလုပ်နိုင်ဘူး။ **Fake** ကို သုံးပါ — API တူတူ ပြောပြီး test လိုတာ (error နဲ့ timeout အပါအဝင်) ကို ပြန်ပေးတဲ့ အစားထိုး သေးသေးလေး တစ်ခု။",
          "အခု ခက်တဲ့ ကိစ္စတွေကို test လုပ်နိုင်ပြီ — card ငြင်း၊ provider timeout၊ refund ငြင်း။ ဒါတွေက Reliability lesson တွေမှာ ကိုင်တွယ်ရမယ်လို့ ပြောခဲ့တဲ့ ကိစ္စတွေ၊ အစစ်နဲ့ဆို ဖြစ်အောင် လုပ်ဖို့ မဖြစ်နိုင်သလောက်ပဲ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "A fake is only as good as its likeness to the real service. When the real API changes and the fake doesn't, tests pass while production breaks.",
        my: "Fake က တကယ့် service နဲ့ တူသလောက်ပဲ ကောင်းတယ်။ တကယ့် API ပြောင်းပြီး fake မပြောင်းရင် production ပျက်နေတုန်း test တွေက pass နေမယ်။",
      },
      changes: [
        { sign: "+", en: "Fake payment provider", my: "Fake payment provider" },
      ],
    },
    {
      kind: "technique",
      title: { en: "Contract tests", my: "Contract test" },
      short: { en: "Contracts", my: "Contract" },
      metrics: tiles(5, 1),
      sceneState: { visible: ["app", "svc", "svc2"], mode: "contract" },
      panel: {
        title: { en: "THE CONTRACT", my: "CONTRACT" },
        lines: [
          { en: "POST /refunds {payment_id, amount}" },
          { en: "→ 201 {refund_id, status}" },
          { en: '→ 422 {code: "too_late"}' },
          {
            en: "checked against fake AND real",
            my: "fake ရော အစစ်ရော နဲ့ စစ်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**Contract tests** keep the fake honest. The Orders team writes down exactly which requests it sends and which responses it relies on. The same contract runs against the fake in Orders' tests, and against the real Payments service, or its sandbox, in Payments' pipeline.",
          "If Payments renames a field, their build fails before release, not Orders' production. Between your own services, this replaces many slow end-to-end tests.",
        ],
        my: [
          "**Contract test** တွေက fake ကို ရိုးသားအောင် ထားတယ်။ Orders အဖွဲ့က ဘယ် request တွေ ပို့လဲ၊ ဘယ် response တွေကို မှီခိုလဲ အတိအကျ ချရေးတယ်။ Contract တူတူကို Orders ရဲ့ test တွေမှာ fake နဲ့၊ Payments ရဲ့ pipeline မှာ တကယ့် Payments service (ဒါမှမဟုတ် sandbox) နဲ့ run တယ်။",
          "Payments က field နာမည် ပြောင်းရင် Orders ရဲ့ production မဟုတ်ဘဲ release မတိုင်ခင် သူတို့ build fail တယ်။ ကိုယ့် service တွေကြားမှာ ဒါက နှေးတဲ့ end-to-end test အများကြီးကို အစားထိုးတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Tools like Pact record consumer expectations and verify them against providers. An OpenAPI or protobuf schema checked in CI gives a lighter version.",
        my: "Pact လို tool တွေက consumer ရဲ့ မျှော်လင့်ချက်တွေကို မှတ်ပြီး provider တွေနဲ့ စစ်တယ်။ CI မှာ စစ်တဲ့ OpenAPI ဒါမှမဟုတ် protobuf schema က ပေါ့ပါးတဲ့ ပုံစံ ပေးတယ်။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "A few end-to-end tests", my: "End-to-end test အနည်းငယ်" },
      short: { en: "E2E", my: "E2E" },
      metrics: tiles(25, 1),
      sceneState: {
        visible: ["client", "lb", "app", "db", "svc"],
        mode: "e2e",
      },
      tags: [
        {
          anchor: "client",
          tone: "note",
          en: "failed: timeout (passes on retry)",
          my: "fail: timeout (retry မှာ pass)",
        },
      ],
      body: {
        en: [
          "**End-to-end tests** drive the real system through a browser: sign in, add to cart, pay, refund. They catch what nothing else can, like broken wiring between all the parts. But they're slow (minutes each), and **flaky**: a slow container or a timing issue fails them for no real reason.",
          "Keep only a handful, for the journeys that make money or would be a disaster to break. Fix or delete flaky tests quickly: a test that sometimes fails teaches everyone to ignore failures.",
        ],
        my: [
          "**End-to-end test** တွေက တကယ့် system ကို browser ကနေ မောင်းတယ် — sign in၊ cart ထဲထည့်၊ ငွေပေး၊ refund။ အပိုင်းအားလုံးကြား ဆက်သွယ်မှု ပျက်တာလို တခြားဘာမှ မဖမ်းနိုင်တာကို ဖမ်းတယ်။ ဒါပေမဲ့ နှေးတယ် (တစ်ခုကို မိနစ်ပိုင်း)၊ **flaky** ဖြစ်တယ် — နှေးတဲ့ container ဒါမှမဟုတ် timing ပြဿနာက တကယ့် အကြောင်းမရှိဘဲ fail စေတယ်။",
          "ပိုက်ဆံရှာပေးတဲ့ ဒါမှမဟုတ် ပျက်ရင် ကပ်ဆိုးဖြစ်မယ့် journey တွေအတွက် အနည်းငယ်ပဲ ထားပါ။ Flaky test တွေကို မြန်မြန် ပြင်ပါ ဒါမှမဟုတ် ဖျက်ပါ — တစ်ခါတလေ fail တဲ့ test က failure တွေကို လျစ်လျူရှုဖို့ လူတိုင်းကို သင်ပေးတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Retrying flaky tests automatically hides real intermittent bugs too. Track flakiness and treat it as a defect.",
        my: "Flaky test တွေကို အလိုလို retry လုပ်တာက တကယ့် ပေါ်လိုက်ပျောက်လိုက် bug တွေကိုလည်း ဖုံးတယ်။ Flakiness ကို ခြေရာခံပြီး defect အဖြစ် သဘောထားပါ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Keep testing in production", my: "Production မှာ ဆက် test" },
      short: { en: "Synthetic", my: "Synthetic" },
      metrics: tiles(12, 1),
      sceneState: {
        visible: ["monitor", "lb", "app", "db"],
        mode: "synthetic",
      },
      tags: [
        {
          anchor: "monitor",
          tone: "good",
          en: "test order every minute",
          my: "မိနစ်တိုင်း test order",
        },
      ],
      body: {
        en: [
          "No test environment matches production exactly. So keep checking after release: **synthetic checks** run a test customer through the key journey every minute in production, and alert when it fails. Pair them with gradual rollouts and feature flags, the topic of the next lesson.",
          "Testing before release reduces risk; watching after release catches what slipped through. Together they let a team ship many times a day.",
        ],
        my: [
          "ဘယ် test environment မှ production နဲ့ အတိအကျ မတူဘူး။ ဒါကြောင့် release ပြီးလည်း ဆက်စစ်ပါ — **synthetic check** တွေက production မှာ မိနစ်တိုင်း test customer တစ်ယောက်ကို အဓိက journey ကနေ run ပြီး fail ရင် alert ပေးတယ်။ တဖြည်းဖြည်း rollout နဲ့ feature flag တွေနဲ့ တွဲပါ — နောက် lesson ရဲ့ ခေါင်းစဉ်ပဲ။",
          "Release မတိုင်ခင် test လုပ်တာက အန္တရာယ်ကို လျှော့တယ်၊ release ပြီးမှ စောင့်ကြည့်တာက လွတ်ထွက်သွားတာကို ဖမ်းတယ်။ နှစ်ခုတွဲလိုက်ရင် အဖွဲ့တစ်ဖွဲ့ကို တစ်ရက် အကြိမ်များစွာ ship ခွင့်ပေးတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Mark synthetic traffic clearly (a test account, a header) so it never ships real parcels or skews business numbers.",
        my: "Synthetic traffic ကို ရှင်းရှင်းလင်းလင်း မှတ်ထားပါ (test account၊ header) — ဒါမှ တကယ့် ပါဆယ် ဘယ်တော့မှ မပို့မိ၊ business ဂဏန်းတွေ မလွဲမယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Synthetic checks in production",
          my: "Production မှာ synthetic check",
        },
      ],
    },
    {
      kind: "recap",
      title: { en: "Testing", my: "Testing" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(12, 1),
      sceneState: {
        visible: ["monitor", "lb", "app", "db"],
        mode: "synthetic",
      },
      body: {
        en: [
          "Confidence, cheaply:",
          {
            list: [
              "Follow the **pyramid**: many fast unit tests, fewer integration tests, a handful of end-to-end tests.",
              "**Unit-test** behaviour, and start every bug fix with a failing test.",
              "**Integration-test** against real dependencies you own; **fake** the ones you don't.",
              "Keep fakes honest with **contract tests** run on both sides.",
              "Fix or delete flaky tests, and keep checking in production with **synthetic checks**.",
            ],
          },
        ],
        my: [
          "ဈေးပေါ်ပေါ်နဲ့ ယုံကြည်မှု —",
          {
            list: [
              "**Pyramid** ကို လိုက်ပါ — မြန်တဲ့ unit test အများကြီး၊ integration test နည်းနည်း၊ end-to-end test အနည်းငယ်။",
              "Behaviour ကို **unit test** လုပ်ပြီး bug fix တိုင်းကို fail နေတဲ့ test နဲ့ စပါ။",
              "ကိုယ်ပိုင်တဲ့ တကယ့် dependency တွေနဲ့ **integration test** လုပ်၊ မပိုင်တာကို **fake** လုပ်ပါ။",
              "နှစ်ဘက်လုံးမှာ run တဲ့ **contract test** နဲ့ fake တွေကို ရိုးသားအောင် ထားပါ။",
              "Flaky test တွေကို ပြင် ဒါမှမဟုတ် ဖျက်ပြီး **synthetic check** နဲ့ production မှာ ဆက်စစ်ပါ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: CI/CD & Deployments. Run these tests on every change, then ship it safely, a little at a time.",
        my: "နောက်တစ်ခု — CI/CD & Deployments။ ဒီ test တွေကို ပြောင်းလဲမှုတိုင်းမှာ run ပြီး လုံလုံခြုံခြုံ တစ်နည်းနည်းချင်း ship မယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "What shape should a healthy test suite have?",
        my: "ကျန်းမာတဲ့ test suite က ဘယ်လို ပုံစံ ရှိသင့်လဲ?",
      },
      choices: [
        { en: "Only end-to-end tests", my: "End-to-end test ပဲ" },
        {
          en: "Many unit tests, fewer integration tests, a handful of end-to-end tests",
          my: "Unit test အများကြီး၊ integration test နည်းနည်း၊ end-to-end test လက်တစ်ဆုပ်",
        },
        { en: "Equal numbers of each", my: "အမျိုးအစားတိုင်း အရေအတွက် တူ" },
        {
          en: "No tests; test in production",
          my: "Test မရှိ၊ production မှာ test",
        },
      ],
      answer: 1,
      why: {
        en: "Fast, precise tests at the bottom; slow, broad ones at the top, few enough to stay reliable.",
        my: "အောက်ခြေမှာ မြန်ပြီး တိကျတဲ့ test တွေ၊ ထိပ်မှာ နှေးပြီး ကျယ်တဲ့ test တွေ၊ စိတ်ချရလောက်အောင် နည်းနည်းပဲ။",
      },
    },
    {
      prompt: {
        en: "Your service calls a payment provider. How should integration tests handle it?",
        my: "Service က payment provider ကို ခေါ်တယ်။ Integration test တွေက ဘယ်လို ကိုင်သင့်လဲ?",
      },
      choices: [
        { en: "Test only in production", my: "Production မှာပဲ test" },
        { en: "Charge real cards", my: "Card အစစ် ဖြတ်" },
        { en: "Skip the payment code", my: "Payment code ကို ကျော်" },
        {
          en: "Use a fake, kept honest by contract tests",
          my: "Contract test နဲ့ ရိုးသားအောင် ထိန်းထားတဲ့ fake သုံး",
        },
      ],
      answer: 3,
      why: {
        en: "Use real dependencies you own, and fake ones you don't; contract tests catch the fake drifting from reality.",
        my: "ကိုယ်ပိုင်တဲ့ dependency အစစ်တွေ သုံးပြီး မပိုင်တာတွေကို fake လုပ်ပါ၊ contract test က fake အစစ်နဲ့ ကွဲလာတာကို ဖမ်းတယ်။",
      },
    },
    {
      prompt: {
        en: "A test fails one run in twenty for no clear reason. What should you do?",
        my: "Test တစ်ခုက ထင်ရှားတဲ့ အကြောင်းမရှိဘဲ run နှစ်ဆယ်မှာ တစ်ခါ fail တယ်။ ဘာလုပ်သင့်လဲ?",
      },
      choices: [
        { en: "Fix it or delete it", my: "ပြင် ဒါမှမဟုတ် ဖျက်" },
        { en: "Retry it until it passes", my: "Pass မချင်း retry" },
        { en: "Ignore it", my: "လျစ်လျူရှု" },
        { en: "Add more like it", my: "အဲ့လိုမျိုး ထပ်ထည့်" },
      ],
      answer: 0,
      why: {
        en: "Flaky tests teach people to ignore red builds, which hides the real failures.",
        my: "Flaky test တွေက build နီတာကို လျစ်လျူရှုဖို့ လူတွေကို သင်ပေးတယ်၊ ဒါက တကယ့် failure တွေကို ဖုံးတယ်။",
      },
    },
  ],
} satisfies LessonInput;
