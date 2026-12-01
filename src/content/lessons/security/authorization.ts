import type { LessonInput } from "@/lib/content/schema";

/**
 * Authorization: an invoicing app where any signed-in user could read any
 * invoice. Ownership checks, roles, attributes and relationships, a central
 * policy engine, enforcing at every layer, least privilege for services,
 * and auditing decisions.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(exposed: number, p95: number): Metrics {
  return [
    {
      id: "exposed",
      value: exposed,
      health: exposed === 0 ? "ok" : "bad",
    },
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 200 ? "ok" : p95 < 500 ? "warn" : "bad",
    },
  ];
}

const direct = ["client", "app", "db"] as const;
const withPolicy = [...direct, "svc"] as const;
const all = ["client", "lb", "app", "db", "svc"] as const;

export default {
  slug: "authorization",
  section: "security",
  order: 2,
  minutes: 11,
  level: "intermediate",
  title: { en: "Authorization", my: "Authorization" },
  summary: {
    en: "Decide what each user may see and do, on every request. Ownership checks, roles, attributes and relationships, central policies, and checking at every layer.",
    my: "User တစ်ယောက်ချင်း ဘာမြင်ခွင့်၊ ဘာလုပ်ခွင့် ရှိလဲ request တိုင်းမှာ ဆုံးဖြတ်မယ်။ Ownership check၊ role၊ attribute နဲ့ relationship၊ central policy နဲ့ layer တိုင်းမှာ စစ်တာ။",
  },
  learn: [
    {
      unlockAtStep: 1,
      en: "Insecure direct object references",
      my: "Insecure direct object reference",
    },
    {
      unlockAtStep: 3,
      en: "Ownership checks",
      my: "Ownership check",
    },
    {
      unlockAtStep: 5,
      en: "Roles, attributes and relationships",
      my: "Role၊ attribute နဲ့ relationship",
    },
    {
      unlockAtStep: 6,
      en: "Central policy engines",
      my: "Central policy engine",
    },
    {
      unlockAtStep: 8,
      en: "Least privilege for services",
      my: "Service တွေအတွက် least privilege",
    },
  ],
  scene: {
    nodes: ["client", "lb", "app", "db", "svc"],
    layout: {
      client: { x: 85, y: 320 },
      lb: { x: 205, y: 215 },
      app: { x: 360, y: 150 },
      db: { x: 500, y: 100 },
      svc: { x: 520, y: 300 },
    },
    panel: "top-left",
    names: {
      client: { en: "Bob", my: "Bob" },
      lb: { en: "Gateway", my: "Gateway" },
      app: { en: "Invoices API", my: "Invoices API" },
      db: { en: "invoices db", my: "invoices db" },
      svc: { en: "Policy", my: "Policy" },
    },
    legend: {
      lookup: { en: "policy check", my: "policy စစ်" },
      notfound: { en: "not found (not yours)", my: "မတွေ့ (ကိုယ့်ဟာ မဟုတ်)" },
      error: { en: "denied", my: "ငြင်း" },
      handshake: { en: "token check", my: "token စစ်" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Change one number", my: "ဂဏန်း တစ်လုံး ပြောင်း" },
      short: { en: "IDOR", my: "IDOR" },
      metrics: tiles(80000, 90),
      sceneState: { visible: [...direct], mode: "idor" },
      tags: [
        {
          anchor: "client",
          tone: "bad",
          en: "/invoices/1042 → Alice's invoice",
          my: "/invoices/1042 → Alice ရဲ့ invoice",
        },
      ],
      body: {
        en: [
          "Bob logs into an invoicing app and opens /invoices/1041, his own. Curious, he types 1042 instead and sees **another company's invoice**: their address, their prices, their bank details. The API checked that Bob was logged in, but never checked **whose invoice it was**.",
          "This is an **insecure direct object reference**, one of the most common serious bugs on the web. A short script can walk through all 80,000 invoices.",
        ],
        my: [
          "Bob က invoicing app တစ်ခုကို login ဝင်ပြီး ကိုယ့်ဟာ /invoices/1041 ကို ဖွင့်တယ်။ စပ်စုပြီး 1042 ရိုက်ကြည့်တော့ **တခြား ကုမ္ပဏီရဲ့ invoice** ကို မြင်ရတယ် — သူတို့ လိပ်စာ၊ ဈေးနှုန်း၊ ဘဏ်အချက်အလက်။ API က Bob login ဝင်ထားလား စစ်တယ်၊ ဒါပေမဲ့ **ဘယ်သူ့ invoice လဲ** ဆိုတာ ဘယ်တော့မှ မစစ်ဘူး။",
          "ဒါကို **insecure direct object reference** လို့ ခေါ်တယ်၊ web ပေါ်က အဖြစ်အများဆုံး အလေးအနက် bug တွေထဲက တစ်ခုပဲ။ Script တိုတိုလေး တစ်ခုက invoice ၈၀,၀၀၀ လုံးကို လျှောက်ကြည့်နိုင်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: 'Authentication answers "who are you?". Authorization answers "may you do this, to this record?", and it must be asked every time.',
        my: 'Authentication က "မင်း ဘယ်သူလဲ?" ကို ဖြေတယ်။ Authorization က "ဒီ record ကို ဒါလုပ်ခွင့် ရှိလား?" ကို ဖြေတယ်၊ အကြိမ်တိုင်း မေးရမယ်။',
      },
    },
    {
      kind: "insight",
      title: { en: "Deny by default", my: "Default အနေနဲ့ ငြင်း" },
      short: { en: "Default deny", my: "Default deny" },
      metrics: tiles(80000, 90),
      sceneState: { visible: [...direct], mode: "idor" },
      panel: {
        title: { en: "EVERY REQUEST", my: "REQUEST တိုင်း" },
        lines: [
          { en: "who:     Bob (from the token)", my: "ဘယ်သူ:  Bob (token ကနေ)" },
          { en: "action:  read", my: "လုပ်ဆောင်ချက်: read" },
          { en: "object:  invoice 1042", my: "object:  invoice 1042" },
          {
            en: "allowed only if a rule says so",
            my: "rule က ခွင့်ပြုမှပဲ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Every authorization decision has the same parts: **who** is asking, what **action**, on which **object**. The safe default is **deny**: nothing is allowed unless a rule explicitly allows it.",
          "And the check happens on the **server**, for every request. Hiding a button in the app isn't security, because anyone can call the API directly, exactly as Bob just did.",
        ],
        my: [
          "Authorization ဆုံးဖြတ်ချက်တိုင်းမှာ အပိုင်းတွေ တူတယ် — **ဘယ်သူ** မေးနေလဲ၊ ဘယ် **လုပ်ဆောင်ချက်**၊ ဘယ် **object** ပေါ်မှာ။ လုံခြုံတဲ့ default က **ငြင်း** တာပဲ — rule တစ်ခုက ရှင်းရှင်းလင်းလင်း ခွင့်မပြုမချင်း ဘာမှ ခွင့်မပြုဘူး။",
          "စစ်ဆေးမှုကို **server** ပေါ်မှာ request တိုင်းအတွက် လုပ်ရမယ်။ App ထဲမှာ ခလုတ် ဖျောက်ထားတာက security မဟုတ်ဘူး၊ ဘယ်သူမဆို API ကို တိုက်ရိုက် ခေါ်နိုင်တယ်၊ Bob ခုလေး လုပ်ခဲ့သလိုပဲ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "IDs that are hard to guess (UUIDs) slow attackers down but don't replace the check. Leaked links and logs expose IDs too.",
        my: "ခန့်မှန်းရခက်တဲ့ ID (UUID) တွေက တိုက်ခိုက်သူကို နှေးစေတယ်၊ ဒါပေမဲ့ စစ်ဆေးမှုကို အစားမထိုးဘူး။ ပေါက်ကြားတဲ့ link နဲ့ log တွေကလည်း ID တွေကို ဖော်ပြတယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "Check ownership", my: "ပိုင်ဆိုင်မှု စစ်" },
      short: { en: "Ownership", my: "ပိုင်ဆိုင်မှု" },
      metrics: tiles(0, 90),
      sceneState: { visible: [...direct], mode: "ownercheck" },
      panel: {
        title: { en: "SCOPE THE QUERY", my: "QUERY ကို ကန့်သတ်" },
        lines: [
          { en: "SELECT * FROM invoices" },
          { en: "WHERE id = 1042" },
          { en: "  AND company_id = :caller_company", highlight: true },
          { en: "→ no row: 404 Not Found", my: "→ row မရှိ: 404 Not Found" },
        ],
      },
      body: {
        en: [
          "The simplest fix: make every query **scoped to the caller**. The invoice is fetched by its ID **and** the caller's company. Someone else's invoice simply isn't found, and the API returns **404**, not 403, so it doesn't even confirm the invoice exists.",
          "Put the scoping in one place, like a repository method that always takes the caller's tenant, so a forgotten check can't slip into a new endpoint.",
        ],
        my: [
          "အရိုးရှင်းဆုံး ပြင်နည်း — query တိုင်းကို **ခေါ်သူနဲ့ ကန့်သတ်** ပါ။ Invoice ကို သူ့ ID **နဲ့** ခေါ်သူရဲ့ ကုမ္ပဏီနဲ့ ယူတယ်။ တခြားသူရဲ့ invoice ကို ရှာမတွေ့ရုံပဲ၊ API က 403 မဟုတ်ဘဲ **404** ပြန်ပေးတယ်၊ ဒါကြောင့် invoice ရှိကြောင်းတောင် အတည်မပြုဘူး။",
          "ကန့်သတ်မှုကို နေရာတစ်ခုမှာ ထားပါ — ခေါ်သူရဲ့ tenant ကို အမြဲ ယူတဲ့ repository method လို — ဒါမှ မေ့သွားတဲ့ စစ်ဆေးမှုက endpoint အသစ်ထဲ မဝင်မိမယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Write a test for every endpoint that tries another tenant's ID and expects 404. It catches regressions forever.",
        my: "Endpoint တိုင်းအတွက် တခြား tenant ရဲ့ ID ကို စမ်းပြီး 404 မျှော်တဲ့ test တစ်ခု ရေးပါ။ Regression တွေကို အမြဲ ဖမ်းပေးတယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Queries scoped to the caller's company",
          my: "ခေါ်သူရဲ့ ကုမ္ပဏီနဲ့ ကန့်သတ်ထားတဲ့ query",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Roles", my: "Role" },
      short: { en: "RBAC", my: "RBAC" },
      metrics: tiles(0, 90),
      sceneState: { visible: [...direct], mode: "ownercheck" },
      panel: {
        title: { en: "ROLES → PERMISSIONS", my: "ROLE → PERMISSION" },
        lines: [
          { en: "viewer      invoices:read" },
          { en: "accountant  invoices:read, write" },
          {
            en: "admin       … + users:manage",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          'Inside a company, not everyone may do everything. **Role-based access control** (RBAC) groups permissions into roles, such as viewer, accountant and admin, and assigns roles to users. The code checks a permission ("invoices:write"), never a role name directly.',
          'RBAC is easy to understand and audit, and covers most business apps. It struggles when the rule depends on the data itself, like "managers may approve invoices under $5,000 in their own department".',
        ],
        my: [
          'ကုမ္ပဏီ အတွင်းမှာ လူတိုင်း အကုန်လုပ်ခွင့် မရှိဘူး။ **Role-based access control** (RBAC) က permission တွေကို role (viewer၊ accountant၊ admin) တွေအဖြစ် အုပ်စုဖွဲ့ပြီး user တွေကို role ပေးတယ်။ Code က role နာမည်ကို တိုက်ရိုက် မစစ်ဘဲ permission ("invoices:write") ကို စစ်တယ်။',
          'RBAC က နားလည်ရ၊ audit လုပ်ရ လွယ်ပြီး business app အများစုကို လွှမ်းခြုံတယ်။ Rule က data ကိုယ်တိုင်ပေါ် မူတည်တဲ့အခါ ရုန်းကန်ရတယ် — "manager တွေက ကိုယ့်ဌာနထဲက $5,000 အောက် invoice တွေကို approve လုပ်ခွင့်ရှိ" လိုမျိုး။',
        ],
      },
      callout: {
        kind: "key",
        en: 'Check permissions, not roles: if (can(user, "invoices:write")), not if (user.role === "admin"). Roles change; permissions keep code stable.',
        my: 'Role မဟုတ်ဘဲ permission ကို စစ်ပါ — if (user.role === "admin") မဟုတ်ဘဲ if (can(user, "invoices:write"))။ Role တွေ ပြောင်းတယ်၊ permission တွေက code ကို တည်ငြိမ်အောင် ထားတယ်။',
      },
    },
    {
      kind: "technique",
      title: {
        en: "Attributes and relationships",
        my: "Attribute နဲ့ relationship",
      },
      short: { en: "ABAC / ReBAC", my: "ABAC / ReBAC" },
      metrics: tiles(0, 110),
      sceneState: { visible: [...withPolicy], mode: "policy" },
      panel: {
        title: { en: "RICHER RULES", my: "ပိုကြွယ်ဝတဲ့ RULE" },
        lines: [
          {
            en: "ABAC: role=manager AND dept=invoice.dept",
            my: "ABAC: role=manager AND dept=invoice.dept",
          },
          { en: "      AND invoice.total < 5000" },
          {
            en: "ReBAC: user —member→ team —owns→ doc",
            my: "ReBAC: user —member→ team —owns→ doc",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**Attribute-based** rules (ABAC) combine facts about the user, the object and the context: department, amount, time of day, country. **Relationship-based** rules (ReBAC) follow links: a user may edit a document if they're in a team that was given access to its folder.",
          "Google Docs-style sharing is ReBAC. These rules are powerful, but scattered across code they're impossible to review. They belong in one place.",
        ],
        my: [
          "**Attribute အခြေခံ** rule (ABAC) တွေက user၊ object နဲ့ context အကြောင်း အချက်တွေကို ပေါင်းတယ် — ဌာန၊ ပမာဏ၊ အချိန်၊ နိုင်ငံ။ **Relationship အခြေခံ** rule (ReBAC) တွေက ချိတ်ဆက်မှုတွေကို လိုက်တယ် — user တစ်ယောက်က document ရဲ့ folder ကို access ပေးထားတဲ့ team ထဲမှာ ရှိရင် ပြင်ခွင့်ရှိတယ်။",
          "Google Docs ပုံစံ sharing က ReBAC ပဲ။ ဒီ rule တွေ အစွမ်းထက်တယ်၊ ဒါပေမဲ့ code တစ်လျှောက် ပြန့်ကျဲနေရင် review လုပ်ဖို့ မဖြစ်နိုင်ဘူး။ နေရာတစ်ခုတည်းမှာ ရှိသင့်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Start with ownership plus RBAC. Add attributes or relationships only when a real rule needs them.",
        my: "Ownership နဲ့ RBAC နဲ့ စပါ။ တကယ့် rule တစ်ခုက လိုမှ attribute ဒါမှမဟုတ် relationship ထည့်ပါ။",
      },
    },
    {
      kind: "solution",
      title: { en: "One place for policy", my: "Policy အတွက် နေရာတစ်ခု" },
      short: { en: "Policy engine", my: "Policy engine" },
      metrics: tiles(0, 110),
      sceneState: { visible: [...withPolicy], mode: "policy" },
      tags: [
        {
          anchor: "svc",
          tone: "good",
          en: "allow? Bob, approve, inv 1041",
          my: "ခွင့်ပြု? Bob၊ approve၊ inv 1041",
        },
      ],
      body: {
        en: [
          'Move the rules into a **policy engine** (Open Policy Agent, Cedar, or a Zanzibar-style service like OpenFGA). Services ask a simple question, "may Bob approve invoice 1041?", and **enforce** the yes or no. The rules live in one reviewed, tested, versioned place.',
          "Decisions take a millisecond or two, often from a library or sidecar next to the service. Changing a rule no longer means changing every service.",
        ],
        my: [
          'Rule တွေကို **policy engine** (Open Policy Agent၊ Cedar ဒါမှမဟုတ် OpenFGA လို Zanzibar ပုံစံ service) ထဲ ရွှေ့လိုက်ပါ။ Service တွေက ရိုးရိုး မေးခွန်း "Bob က invoice 1041 ကို approve လုပ်ခွင့်ရှိလား?" ကို မေးပြီး yes ဒါမှမဟုတ် no ကို **အကောင်အထည်ဖော်** တယ်။ Rule တွေက review လုပ်ထား၊ test လုပ်ထား၊ version ထားတဲ့ နေရာတစ်ခုတည်းမှာ နေတယ်။',
          "ဆုံးဖြတ်ချက်တွေက millisecond တစ်ခု နှစ်ခုပဲ ကြာတယ်၊ များသောအားဖြင့် service ဘေးက library ဒါမှမဟုတ် sidecar ကနေ။ Rule ပြောင်းဖို့ service တိုင်းကို ပြောင်းစရာ မလိုတော့ဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Separate the decision (the policy engine) from the enforcement (each service). Services must still refuse when the answer is no or the engine is unreachable.",
        my: "ဆုံးဖြတ်ချက် (policy engine) နဲ့ အကောင်အထည်ဖော်မှု (service တစ်ခုချင်း) ကို ခွဲပါ။ အဖြေက no ဖြစ်ရင် ဒါမှမဟုတ် engine ကို မရောက်နိုင်ရင် service တွေက ငြင်းရမယ်။",
      },
      changes: [
        { sign: "+", en: "Central policy engine", my: "Central policy engine" },
      ],
    },
    {
      kind: "technique",
      title: { en: "Check at every layer", my: "Layer တိုင်းမှာ စစ်" },
      short: { en: "Layers", my: "Layer" },
      metrics: tiles(0, 120),
      sceneState: { visible: [...all], mode: "layered" },
      tags: [
        {
          anchor: "lb",
          tone: "note",
          en: "valid token? right scope?",
          my: "token မှန်လား? scope မှန်လား?",
        },
      ],
      body: {
        en: [
          "Check at more than one layer. The **gateway** rejects requests without a valid token, or with the wrong scope (a read-only API key trying to write), before they reach any service. Each **service** then makes the fine-grained decision about the specific record.",
          'Defense in depth: if one layer has a bug, the next still stops the request. And internal service-to-service calls get checked too, because "inside the network" isn\'t a permission.',
        ],
        my: [
          "Layer တစ်ခုထက် ပိုပြီး စစ်ပါ။ **Gateway** က token မှန် မပါတဲ့ ဒါမှမဟုတ် scope မှားနေတဲ့ (read-only API key က write လုပ်ဖို့ ကြိုးစားတာ) request တွေကို ဘယ် service မှ မရောက်ခင် ငြင်းတယ်။ ပြီးမှ **service** တစ်ခုချင်းက သတ်သတ်မှတ်မှတ် record အကြောင်း အသေးစိတ် ဆုံးဖြတ်တယ်။",
          'Defense in depth — layer တစ်ခုမှာ bug ရှိရင် နောက်တစ်ခုက request ကို ဆက်တားတယ်။ Service ချင်း internal call တွေကိုလည်း စစ်ပါ၊ "network အတွင်းမှာ" ဆိုတာ permission မဟုတ်ဘူး။',
        ],
      },
      callout: {
        kind: "watch",
        en: "A gateway can't know whether invoice 1042 is Bob's. Record-level checks must live in the service that owns the data.",
        my: "Gateway က invoice 1042 က Bob ရဲ့ဟာလား မသိနိုင်ဘူး။ Record အဆင့် စစ်ဆေးမှုတွေက data ပိုင်တဲ့ service ထဲမှာ ရှိရမယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Gateway token and scope checks",
          my: "Gateway token နဲ့ scope စစ်ဆေးမှု",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Least privilege for machines",
        my: "စက်တွေအတွက် least privilege",
      },
      short: { en: "Least privilege", my: "Least privilege" },
      metrics: tiles(0, 120),
      sceneState: { visible: [...all], mode: "layered" },
      panel: {
        title: { en: "EACH SERVICE GETS", my: "SERVICE တစ်ခုချင်း ရတာ" },
        lines: [
          { en: "its own database user", my: "ကိုယ်ပိုင် database user" },
          { en: "only the tables it owns", my: "ကိုယ်ပိုင်တဲ့ table တွေပဲ" },
          {
            en: "only the cloud permissions it uses",
            my: "သုံးတဲ့ cloud permission ပဲ",
          },
          {
            en: "short-lived credentials",
            my: "သက်တမ်းတို credential",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Services and jobs are principals too. If the Invoices API connects to the database as a superuser, a bug in it can read every table. Give each service its **own credentials** with only the permissions it needs: its own tables, read-only where possible.",
          "Then a compromised service is contained. The same applies to cloud permissions, CI pipelines and support staff tools: grant the least access that does the job.",
        ],
        my: [
          "Service နဲ့ job တွေလည်း principal တွေပဲ။ Invoices API က database ကို superuser အဖြစ် ချိတ်ရင် သူ့ထဲက bug တစ်ခုက table တိုင်းကို ဖတ်နိုင်တယ်။ Service တစ်ခုချင်းကို လိုတဲ့ permission တွေပဲ ပါတဲ့ **ကိုယ်ပိုင် credential** ပေးပါ — ကိုယ့် table တွေ၊ ဖြစ်နိုင်ရင် read-only။",
          "ဒါဆို ချိုးဖောက်ခံရတဲ့ service ကို ကန့်သတ်ထားနိုင်တယ်။ Cloud permission၊ CI pipeline နဲ့ support ဝန်ထမ်း tool တွေမှာလည်း အတူတူပဲ — အလုပ်ဖြစ်ရုံ အနည်းဆုံး access ကိုပဲ ပေးပါ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Least privilege limits the blast radius. Assume something will be compromised, and decide how far it can reach.",
        my: "Least privilege က blast radius ကို ကန့်သတ်တယ်။ တစ်ခုခု ချိုးဖောက်ခံရမယ်လို့ ယူဆပြီး ဘယ်လောက်အထိ ရောက်နိုင်လဲ ဆုံးဖြတ်ပါ။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "Fast, and on the record", my: "မြန်ပြီး မှတ်တမ်းတင်" },
      short: { en: "Audit", my: "Audit" },
      metrics: tiles(0, 120),
      sceneState: { visible: [...all], mode: "layered" },
      panel: {
        title: { en: "AUDIT LOG LINE", my: "AUDIT LOG LINE" },
        lines: [
          { en: "09:14 bob@acme  approve  inv/1041" },
          {
            en: "  decision: allow  rule: dept-manager",
            my: "  ဆုံးဖြတ်: allow  rule: dept-manager",
          },
          {
            en: "09:15 bob@acme  read  inv/1042  deny",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          'Authorization runs on every request, so it must be fast: cache decisions briefly, load the caller\'s roles once per request, and batch checks for lists ("which of these 50 invoices may Bob see?").',
          "Also record **who did what, and why it was allowed**, in an audit log. When a customer asks who changed their invoice, or a regulator asks who viewed health data, you need the answer. Repeated denials, like Bob's, are worth an alert.",
        ],
        my: [
          'Authorization က request တိုင်းမှာ run တော့ မြန်ရမယ် — ဆုံးဖြတ်ချက်တွေကို ခဏ cache လုပ်၊ ခေါ်သူရဲ့ role တွေကို request တစ်ခုကို တစ်ခါပဲ load လုပ်၊ list တွေအတွက် စစ်ဆေးမှုတွေကို batch လုပ် ("ဒီ invoice ၅၀ ထဲက ဘယ်ဟာတွေကို Bob မြင်ခွင့်ရှိလဲ?")။',
          "**ဘယ်သူ ဘာလုပ်ခဲ့လဲ၊ ဘာကြောင့် ခွင့်ပြုခဲ့လဲ** ကို audit log ထဲမှာလည်း မှတ်ပါ။ Customer က သူ့ invoice ကို ဘယ်သူ ပြင်လဲ မေးရင်၊ ဒါမှမဟုတ် regulator က ကျန်းမာရေး data ကို ဘယ်သူ ကြည့်လဲ မေးရင် အဖြေ လိုတယ်။ Bob လို ထပ်ခါထပ်ခါ ငြင်းခံရတာတွေကို alert လုပ်ထိုက်တယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Cached permissions delay revocation. Keep the cache short, and clear it when someone's role is removed.",
        my: "Cache လုပ်ထားတဲ့ permission တွေက ရုပ်သိမ်းတာကို နောက်ကျစေတယ်။ Cache ကို တိုတိုထားပြီး တစ်ယောက်ယောက်ရဲ့ role ဖယ်ရင် ရှင်းပါ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Authorization", my: "Authorization" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(0, 120),
      sceneState: { visible: [...all], mode: "layered" },
      body: {
        en: [
          "Who may do what, to which record, checked every time:",
          {
            list: [
              "Check **on the server, on every request, deny by default**; hiding buttons isn't security.",
              "**Scope queries to the caller** to stop insecure direct object references; return 404 for others' records.",
              "Use **roles** (RBAC) for most apps; add **attributes** or **relationships** when rules depend on the data.",
              "Keep rules in a **policy engine**; services enforce its decisions, at the gateway and at the record.",
              "Give services **least privilege**, and keep an **audit log** of decisions.",
            ],
          },
        ],
        my: [
          "ဘယ်သူ ဘာကို ဘယ် record ပေါ် လုပ်ခွင့်ရှိလဲ၊ အကြိမ်တိုင်း စစ် —",
          {
            list: [
              "**Server ပေါ်မှာ၊ request တိုင်း၊ default အနေနဲ့ ငြင်း** — ခလုတ်ဖျောက်တာ security မဟုတ်ဘူး။",
              "Insecure direct object reference ကို တားဖို့ **query တွေကို ခေါ်သူနဲ့ ကန့်သတ်** ပါ၊ တခြားသူရဲ့ record ကို 404 ပြန်ပေးပါ။",
              "App အများစုအတွက် **role** (RBAC) သုံး၊ rule တွေ data ပေါ် မူတည်ရင် **attribute** ဒါမှမဟုတ် **relationship** ထည့်။",
              "Rule တွေကို **policy engine** ထဲ ထား၊ service တွေက gateway နဲ့ record အဆင့်မှာ သူ့ဆုံးဖြတ်ချက်ကို အကောင်အထည်ဖော်တယ်။",
              "Service တွေကို **least privilege** ပေးပြီး ဆုံးဖြတ်ချက်တွေရဲ့ **audit log** ထားပါ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Encryption & Secrets. Protect data in transit and at rest, and keep keys and passwords out of your code.",
        my: "နောက်တစ်ခု — Encryption & Secrets။ သွားနေတဲ့ data နဲ့ သိမ်းထားတဲ့ data ကို ကာကွယ်ပြီး key နဲ့ password တွေကို code ထဲက ထုတ်ထားမယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "GET /invoices/1042 returns someone else's invoice if you change the number. What's the bug?",
        my: "Number ပြောင်းလိုက်ရင် GET /invoices/1042 က တခြားသူ invoice ကို ပြန်ပေးတယ်။ Bug က ဘာလဲ?",
      },
      choices: [
        {
          en: "An insecure direct object reference: the query isn't scoped to the caller",
          my: "Insecure direct object reference — query ကို caller နဲ့ ကန့်သတ်မထား",
        },
        { en: "Slow database", my: "Database နှေး" },
        { en: "Missing HTTPS", my: "HTTPS မပါ" },
        { en: "Too many invoices", my: "Invoice များလွန်း" },
      ],
      answer: 0,
      why: {
        en: "Look records up within what the caller owns, and return 404 for anything else so IDs reveal nothing.",
        my: "Caller ပိုင်တာထဲမှာပဲ record တွေ ရှာပြီး တခြားဟာ မှန်သမျှ 404 ပြန်ပါ၊ ID တွေက ဘာမှ မဖော်ပြအောင်။",
      },
    },
    {
      prompt: {
        en: "The Delete button is hidden for non-admins. Is the endpoint safe?",
        my: "Admin မဟုတ်သူတွေအတွက် Delete button ကို ဝှက်ထားတယ်။ Endpoint က လုံခြုံလား?",
      },
      choices: [
        { en: "Yes, hidden is enough", my: "လုံခြုံတယ်၊ ဝှက်ထားရင် လုံလောက်" },
        {
          en: "No: the server must check on every request",
          my: "မလုံခြုံဘူး — server က request တိုင်းမှာ စစ်ရမယ်",
        },
        { en: "Only on mobile", my: "Mobile မှာပဲ" },
        { en: "Only with HTTPS", my: "HTTPS နဲ့မှ" },
      ],
      answer: 1,
      why: {
        en: "Anyone can call the API directly. Authorization belongs on the server, denying by default.",
        my: "ဘယ်သူမဆို API ကို တိုက်ရိုက် ခေါ်နိုင်တယ်။ Authorization က server ပေါ်မှာ ရှိရမယ်၊ default က ငြင်း။",
      },
    },
    {
      prompt: {
        en: '"Editors may edit documents in their own team." Roles alone can\'t express this. What fits?',
        my: '"Editor တွေက ကိုယ့် team ထဲက document တွေကို ပြင်နိုင်တယ်။" Role သက်သက်နဲ့ မဖော်ပြနိုင်ဘူး။ ဘာကိုက်လဲ?',
      },
      choices: [
        { en: "No checks", my: "စစ်ဆေးမှု မရှိ" },
        { en: "More roles, one per document", my: "Document တစ်ခုကို role တစ်ခု" },
        { en: "Hard-coded user IDs", my: "Hard-code လုပ်ထားတဲ့ user ID" },
        {
          en: "Attributes or relationships (ABAC / ReBAC), evaluated by a policy engine",
          my: "Policy engine က စစ်တဲ့ attribute ဒါမှမဟုတ် relationship (ABAC / ReBAC)",
        },
      ],
      answer: 3,
      why: {
        en: "When rules depend on the data, check attributes or relationships, with the rules kept in one policy engine.",
        my: "စည်းမျဉ်းတွေ data ပေါ် မူတည်ရင် attribute ဒါမှမဟုတ် relationship ကို စစ်ပါ၊ စည်းမျဉ်းတွေကို policy engine တစ်ခုထဲ ထားပါ။",
      },
    },
  ],
} satisfies LessonInput;
