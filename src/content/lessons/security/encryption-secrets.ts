import type { LessonInput } from "@/lib/content/schema";

/**
 * Encryption & Secrets: a payments app. Encrypt in transit (TLS at the edge,
 * mutual TLS inside), at rest, and with envelope encryption through a key
 * service; then keep secrets out of code with a vault, rotation and leak
 * detection.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(hops: number, exposed: number): Metrics {
  return [
    {
      id: "plainHops",
      value: hops,
      health: hops === 0 ? "ok" : hops === 1 ? "warn" : "bad",
    },
    { id: "exposed", value: exposed, health: exposed === 0 ? "ok" : "bad" },
  ];
}

const path = ["client", "lb", "app"] as const;

export default {
  slug: "encryption-secrets",
  section: "security",
  order: 3,
  minutes: 12,
  level: "intermediate",
  title: { en: "Encryption & Secrets", my: "Encryption နှင့် Secret များ" },
  summary: {
    en: "Protect data on the wire and on disk, and keep keys and passwords out of your code. TLS, mutual TLS, encryption at rest, key services, and secrets managers.",
    my: "Wire ပေါ်က data နဲ့ disk ပေါ်က data ကို ကာကွယ်ပြီး key နဲ့ password တွေကို code ထဲက ထုတ်ထားမယ်။ TLS၊ mutual TLS၊ encryption at rest၊ key service နဲ့ secrets manager။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "TLS for data in transit",
      my: "သွားနေတဲ့ data အတွက် TLS",
    },
    {
      unlockAtStep: 3,
      en: "Mutual TLS inside the system",
      my: "System အတွင်း mutual TLS",
    },
    {
      unlockAtStep: 5,
      en: "Encryption at rest and envelope encryption",
      my: "Encryption at rest နဲ့ envelope encryption",
    },
    {
      unlockAtStep: 7,
      en: "Secrets managers",
      my: "Secrets manager",
    },
    {
      unlockAtStep: 8,
      en: "Rotation and leak detection",
      my: "Rotation နဲ့ leak ရှာဖွေခြင်း",
    },
  ],
  scene: {
    nodes: ["client", "crawler", "lb", "app", "db", "store"],
    layout: {
      client: { x: 85, y: 320 },
      crawler: { x: 120, y: 160 },
      lb: { x: 245, y: 230 },
      app: { x: 400, y: 160 },
      db: { x: 520, y: 290 },
      store: { x: 520, y: 70 },
    },
    panel: "top-left",
    names: {
      client: { en: "Phone", my: "Phone" },
      crawler: { en: "listener", my: "listener" },
      lb: { en: "TLS edge", my: "TLS edge" },
      app: { en: "API", my: "API" },
      db: { en: "payments db", my: "payments db" },
      store: { en: "Vault / KMS", my: "Vault / KMS" },
    },
    legend: {
      error: { en: "readable copy", my: "ဖတ်လို့ရတဲ့ copy" },
      handshake: { en: "TLS / encrypt", my: "TLS / encrypt" },
      lookup: { en: "key / secret", my: "key / secret" },
      fill: { en: "sensitive data", my: "sensitive data" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Anyone on the wifi can read it",
        my: "Wifi ပေါ်က ဘယ်သူမဆို ဖတ်နိုင်",
      },
      short: { en: "Plain text", my: "Plain text" },
      metrics: tiles(3, 0),
      sceneState: { visible: [...path, "crawler"], mode: "sniff" },
      tags: [
        {
          anchor: "crawler",
          tone: "bad",
          en: "reads card numbers in transit",
          my: "သွားနေတဲ့ card နံပါတ်တွေ ဖတ်",
        },
      ],
      body: {
        en: [
          "A small payments app still has one old endpoint on plain **HTTP**. A customer pays from a café's wifi, and anyone on that network, or any router along the way, can **read and change** the request: card numbers, session cookies, everything.",
          "Data crosses many networks you don't control. Unless it's encrypted, assume it's being read.",
        ],
        my: [
          "Payments app သေးသေးလေး တစ်ခုမှာ ရိုးရိုး **HTTP** ပေါ်က endpoint ဟောင်း တစ်ခု ကျန်နေသေးတယ်။ Customer တစ်ယောက်က ကော်ဖီဆိုင် wifi ကနေ ငွေပေးတယ်၊ အဲ့ network ပေါ်က ဘယ်သူမဆို၊ ဒါမှမဟုတ် လမ်းတစ်လျှောက်က ဘယ် router မဆို request ကို **ဖတ်ပြီး ပြင်နိုင်** တယ် — card နံပါတ်၊ session cookie၊ အကုန်။",
          "Data က ကိုယ် မထိန်းချုပ်တဲ့ network အများကြီးကို ဖြတ်တယ်။ Encrypt မလုပ်ထားရင် ဖတ်နေတယ်လို့ ယူဆပါ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Encryption protects data in two places: in transit (on networks) and at rest (on disks and in backups). You need both.",
        my: "Encryption က data ကို နေရာ နှစ်ခုမှာ ကာကွယ်တယ် — in transit (network ပေါ်) နဲ့ at rest (disk နဲ့ backup ထဲ)။ နှစ်ခုလုံး လိုတယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "TLS everywhere at the edge", my: "Edge မှာ နေရာတိုင်း TLS" },
      short: { en: "TLS", my: "TLS" },
      metrics: tiles(2, 0),
      sceneState: { visible: [...path, "crawler"], mode: "tlsedge" },
      tags: [
        {
          anchor: "crawler",
          tone: "good",
          en: "sees only scrambled bytes",
          my: "ရှုပ်ထွေးနေတဲ့ byte တွေပဲ မြင်",
        },
      ],
      panel: {
        title: { en: "HTTPS DONE RIGHT", my: "HTTPS ကို မှန်မှန် လုပ်" },
        lines: [
          {
            en: "TLS 1.3, certificates auto-renewed",
            my: "TLS 1.3၊ certificate အလိုလို သက်တမ်းတိုး",
          },
          { en: "HTTP → 301 to HTTPS", my: "HTTP → HTTPS ကို 301" },
          {
            en: "Strict-Transport-Security: max-age=…",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**TLS** (the S in HTTPS) encrypts the connection and proves, through a certificate, that the phone is talking to the real server. The listener now sees only scrambled bytes and can't change them unnoticed.",
          "Redirect all HTTP to HTTPS, send **HSTS** so browsers never try plain HTTP again, and automate certificate renewal. Expired certificates cause real outages.",
        ],
        my: [
          "**TLS** (HTTPS ထဲက S) က connection ကို encrypt လုပ်ပြီး ဖုန်းက တကယ့် server နဲ့ ပြောနေတာ certificate နဲ့ သက်သေပြတယ်။ Listener က အခု ရှုပ်ထွေးနေတဲ့ byte တွေပဲ မြင်ရပြီး သတိမထားမိအောင် မပြင်နိုင်တော့ဘူး။",
          "HTTP အားလုံးကို HTTPS ဆီ redirect လုပ်၊ browser တွေ ရိုးရိုး HTTP ကို ဘယ်တော့မှ ထပ်မစမ်းအောင် **HSTS** ပို့၊ certificate သက်တမ်းတိုးတာကို automate လုပ်ပါ။ Certificate သက်တမ်းကုန်တာက တကယ့် outage တွေ ဖြစ်စေတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "TLS 1.3 adds almost no latency after the first handshake. There's no performance excuse left for plain HTTP.",
        my: "ပထမ handshake ပြီးရင် TLS 1.3 က latency ဘာမှ မထပ်တိုးသလောက်ပဲ။ ရိုးရိုး HTTP အတွက် performance ဆင်ခြေ မကျန်တော့ဘူး။",
      },
      changes: [
        { sign: "+", en: "HTTPS only, with HSTS", my: "HTTPS သီးသန့်၊ HSTS နဲ့" },
      ],
    },
    {
      kind: "technique",
      title: { en: "Encrypt inside too", my: "အတွင်းမှာလည်း encrypt" },
      short: { en: "mTLS", my: "mTLS" },
      metrics: tiles(0, 0),
      sceneState: { visible: [...path, "db"], mode: "mtls" },
      tags: [
        {
          anchor: "app",
          tone: "good",
          en: "both sides show certificates",
          my: "နှစ်ဘက်လုံး certificate ပြ",
        },
      ],
      body: {
        en: [
          "TLS used to stop at the load balancer, with plain traffic inside the data centre. But attackers who get inside, or a misrouted cloud network, can read that traffic too. **Zero trust** means encrypting every hop.",
          "With **mutual TLS** (mTLS), both sides present certificates, so the API knows the call really comes from the edge, not from anything else on the network. Service meshes can do this for every service automatically.",
        ],
        my: [
          "အရင်က TLS က load balancer မှာ ရပ်ပြီး data center အတွင်းမှာ ရိုးရိုး traffic ဖြစ်ခဲ့တယ်။ ဒါပေမဲ့ အတွင်းရောက်လာတဲ့ တိုက်ခိုက်သူတွေ ဒါမှမဟုတ် လမ်းမှား route လုပ်ထားတဲ့ cloud network က အဲ့ traffic ကိုလည်း ဖတ်နိုင်တယ်။ **Zero trust** ဆိုတာ hop တိုင်းကို encrypt လုပ်တာပဲ။",
          "**Mutual TLS** (mTLS) နဲ့ နှစ်ဘက်လုံး certificate ပြတော့ call က network ပေါ်က တခြား တစ်ခုခုဆီက မဟုတ်ဘဲ edge ဆီက တကယ် လာတာ API သိတယ်။ Service mesh တွေက service တိုင်းအတွက် ဒါကို အလိုလို လုပ်ပေးနိုင်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Encrypt the database connection too. Most drivers support TLS; turn it on and verify the server's certificate.",
        my: "Database connection ကိုလည်း encrypt လုပ်ပါ။ Driver အများစုက TLS ကို support လုပ်တယ်၊ ဖွင့်ပြီး server certificate ကို စစ်ပါ။",
      },
      changes: [
        { sign: "+", en: "mTLS between services", my: "Service ကြား mTLS" },
      ],
    },
    {
      kind: "technique",
      title: { en: "Encrypt at rest", my: "Encryption at rest" },
      short: { en: "At rest", my: "At rest" },
      metrics: tiles(0, 0),
      sceneState: { visible: ["app", "db"], mode: "atrest" },
      body: {
        en: [
          "Data on disk needs protecting too: a decommissioned drive, a stolen laptop, a backup copied to the wrong bucket. **Encryption at rest** encrypts disks, database files and backups, usually with a setting in your cloud or database.",
          "It's cheap and should be on everywhere. But be clear what it protects against: lost or stolen storage. Anyone who can **query** the running database still sees plain data.",
        ],
        my: [
          "Disk ပေါ်က data ကိုလည်း ကာကွယ်ဖို့ လိုတယ် — ပယ်ဖျက်လိုက်တဲ့ drive၊ ခိုးခံရတဲ့ laptop၊ bucket မှားထဲ ကူးမိတဲ့ backup။ **Encryption at rest** က disk၊ database file နဲ့ backup တွေကို encrypt လုပ်တယ်၊ များသောအားဖြင့် cloud ဒါမှမဟုတ် database ထဲက setting တစ်ခုနဲ့ပဲ။",
          "ဈေးပေါ်ပြီး နေရာတိုင်း ဖွင့်ထားသင့်တယ်။ ဒါပေမဲ့ ဘာကို ကာကွယ်လဲ ရှင်းရှင်းလင်းလင်း သိထားပါ — ပျောက်တဲ့ ဒါမှမဟုတ် ခိုးခံရတဲ့ storage။ Run နေတဲ့ database ကို **query** လုပ်နိုင်တဲ့ ဘယ်သူမဆို ရိုးရိုး data ကို မြင်နေဆဲပဲ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "For the most sensitive fields, like card numbers or national IDs, add application-level encryption, or don't store them at all (use a tokenisation service).",
        my: "Card နံပါတ် ဒါမှမဟုတ် မှတ်ပုံတင် နံပါတ်လို အထိခိုက်ရလွယ်ဆုံး field တွေအတွက် application အဆင့် encryption ထပ်ထည့်ပါ၊ ဒါမှမဟုတ် လုံးဝ မသိမ်းပါနဲ့ (tokenisation service သုံး)။",
      },
      changes: [
        {
          sign: "+",
          en: "Encrypted disks and backups",
          my: "Encrypt လုပ်ထားတဲ့ disk နဲ့ backup",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Keys in a key service", my: "Key ကို key service ထဲ" },
      short: { en: "Envelope", my: "Envelope" },
      metrics: tiles(0, 0),
      sceneState: { visible: ["app", "db", "store"], mode: "envelope" },
      panel: {
        title: { en: "ENVELOPE ENCRYPTION", my: "ENVELOPE ENCRYPTION" },
        lines: [
          {
            en: "data key   encrypts the record",
            my: "data key   record ကို encrypt",
          },
          {
            en: "master key encrypts the data key",
            my: "master key data key ကို encrypt",
          },
          {
            en: "master key never leaves the KMS",
            my: "master key က KMS ကနေ ဘယ်တော့မှ မထွက်",
            highlight: true,
          },
          {
            en: "store: ciphertext + wrapped data key",
            my: "သိမ်း: ciphertext + ထုပ်ထားတဲ့ data key",
          },
        ],
      },
      body: {
        en: [
          "Encryption is only as safe as its keys. Keep master keys in a **key management service** (KMS) or hardware security module, where they can be used but never read out, and every use is logged.",
          "With **envelope encryption**, the app asks the KMS for a fresh data key, encrypts the record with it locally, and stores the data key only in wrapped (encrypted) form beside the data. Revoking access to the master key makes all that data unreadable.",
        ],
        my: [
          "Encryption က သူ့ key တွေလောက်ပဲ လုံခြုံတယ်။ Master key တွေကို **key management service** (KMS) ဒါမှမဟုတ် hardware security module ထဲမှာ ထားပါ — အဲ့ဒီမှာ သုံးလို့ရပေမဲ့ ဘယ်တော့မှ ထုတ်ဖတ်လို့ မရဘူး၊ သုံးတိုင်း log ရှိတယ်။",
          "**Envelope encryption** နဲ့ app က KMS ဆီ data key အသစ် တောင်း၊ အဲ့ဒါနဲ့ record ကို local မှာ encrypt လုပ်ပြီး data key ကို ထုပ်ထားတဲ့ (encrypt လုပ်ထားတဲ့) ပုံစံနဲ့ပဲ data ဘေးမှာ သိမ်းတယ်။ Master key ဆီ access ကို ရုပ်သိမ်းလိုက်ရင် အဲ့ data အားလုံး ဖတ်မရတော့ဘူး။",
        ],
      },
      callout: {
        kind: "good",
        en: "Never write your own cryptography. Use your platform's KMS and well-known libraries with their default, modern settings.",
        my: "ကိုယ်ပိုင် cryptography ကို ဘယ်တော့မှ မရေးပါနဲ့။ Platform ရဲ့ KMS နဲ့ နာမည်ကြီး library တွေကို သူတို့ default ခေတ်မီ setting တွေနဲ့ သုံးပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "Key management service",
          my: "Key management service",
        },
      ],
    },
    {
      kind: "problem",
      title: { en: "A key in the code", my: "Code ထဲက key" },
      short: { en: "Leaked", my: "ပေါက်ကြား" },
      metrics: tiles(0, 12000),
      sceneState: { visible: [...path, "db", "crawler"], mode: "leakedkey" },
      tags: [
        {
          anchor: "crawler",
          tone: "bad",
          en: "found the key on a public repo",
          my: "public repo ပေါ်မှာ key တွေ့",
        },
      ],
      body: {
        en: [
          "A developer pasted the payment provider's API key into a config file and pushed it to a repository that later became public. Within hours, a bot scanning public code found it and used it, **as the company**, to pull 12,000 customer records.",
          "Encryption didn't help: the attacker never broke anything. They simply had a valid **secret**. Secrets in code end up in repositories, build logs, screenshots and laptops.",
        ],
        my: [
          "Developer တစ်ယောက်က payment provider ရဲ့ API key ကို config file ထဲ ကူးထည့်ပြီး နောက်မှ public ဖြစ်သွားတဲ့ repository ကို push လုပ်ခဲ့တယ်။ နာရီပိုင်းအတွင်း public code ကို scan လုပ်နေတဲ့ bot က တွေ့ပြီး **ကုမ္ပဏီ အဖြစ်** သုံးကာ customer record ၁၂,၀၀၀ ကို ထုတ်ယူသွားတယ်။",
          "Encryption က မကူညီနိုင်ဘူး — တိုက်ခိုက်သူက ဘာမှ မဖျက်ခဲ့ဘူး။ မှန်ကန်တဲ့ **secret** ကို ကိုင်ထားရုံပဲ။ Code ထဲက secret တွေက repository၊ build log၊ screenshot နဲ့ laptop တွေထဲ ရောက်သွားတတ်တယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Deleting the commit doesn't help; the key is in the history and probably already copied. A leaked secret must be revoked and replaced at once.",
        my: "Commit ကို ဖျက်တာ မကူညီဘူး — key က history ထဲမှာ ရှိပြီး ကူးယူပြီးသား ဖြစ်နိုင်တယ်။ ပေါက်ကြားတဲ့ secret ကို ချက်ချင်း ရုပ်သိမ်းပြီး အစားထိုးရမယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "A secrets manager", my: "Secrets manager" },
      short: { en: "Vault", my: "Vault" },
      metrics: tiles(0, 0),
      sceneState: { visible: [...path, "store"], mode: "vault" },
      tags: [
        {
          anchor: "store",
          tone: "good",
          en: "API proves its identity, gets 1-hour creds",
          my: "API က identity သက်သေပြ၊ ၁ နာရီ cred ရ",
        },
      ],
      body: {
        en: [
          "Keep secrets in a **secrets manager** (HashiCorp Vault, AWS Secrets Manager, GCP Secret Manager). At start-up the API proves its own identity, through its cloud role, and fetches the secrets it's allowed. Nothing secret is in the code, the image or the repository.",
          "Better still, ask for **short-lived** credentials: a database login valid for one hour, created on demand. A leaked one expires before it's useful.",
        ],
        my: [
          "Secret တွေကို **secrets manager** (HashiCorp Vault၊ AWS Secrets Manager၊ GCP Secret Manager) ထဲမှာ ထားပါ။ စတဲ့အခါ API က ကိုယ့် identity ကို cloud role ကနေ သက်သေပြပြီး ခွင့်ရှိတဲ့ secret တွေကို ယူတယ်။ Code၊ image ဒါမှမဟုတ် repository ထဲမှာ secret ဘာမှ မရှိဘူး။",
          "ဒီထက် ပိုကောင်းတာက **သက်တမ်းတို** credential တောင်းပါ — လိုမှ ဖန်တီးတဲ့ တစ်နာရီ အသုံးဝင်တဲ့ database login။ ပေါက်ကြားတဲ့ဟာက အသုံးမဝင်ခင် သက်တမ်းကုန်သွားမယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Environment variables are better than code, but they leak into logs, crash reports and child processes. A secrets manager is better still.",
        my: "Environment variable တွေက code ထက် ကောင်းတယ်၊ ဒါပေမဲ့ log၊ crash report နဲ့ child process တွေထဲ ပေါက်ကြားတတ်တယ်။ Secrets manager က ပိုကောင်းသေးတယ်။",
      },
      changes: [
        { sign: "+", en: "Secrets manager", my: "Secrets manager" },
        { sign: "-", en: "Keys in config files", my: "Config file ထဲက key" },
      ],
    },
    {
      kind: "technique",
      title: { en: "Rotate and watch", my: "Rotate လုပ်ပြီး စောင့်ကြည့်" },
      short: { en: "Rotation", my: "Rotation" },
      metrics: tiles(0, 0),
      sceneState: { visible: [...path, "store"], mode: "vault" },
      panel: {
        title: { en: "SECRET HYGIENE", my: "SECRET သန့်ရှင်းမှု" },
        lines: [
          { en: "rotate keys on a schedule", my: "key တွေကို အချိန်ဇယားနဲ့ rotate" },
          { en: "practise emergency rotation", my: "အရေးပေါ် rotation ကို လေ့ကျင့်" },
          {
            en: "secret scanning in CI and repos",
            my: "CI နဲ့ repo မှာ secret scan",
          },
          {
            en: "each service: only its own secrets",
            my: "service တစ်ခုချင်း: ကိုယ့် secret ပဲ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Assume every secret will leak eventually, and make that cheap. **Rotate** keys regularly, and rehearse an emergency rotation, so replacing a key is a routine task rather than a scramble.",
          "Run **secret scanning** on every push and in CI to catch keys before they're merged. And give each service access only to its own secrets, so one compromised service can't read them all.",
        ],
        my: [
          "Secret တိုင်း နောက်ဆုံးမှာ ပေါက်ကြားမယ်လို့ ယူဆပြီး အဲ့ဒါကို ဈေးပေါ်အောင် လုပ်ပါ။ Key တွေကို ပုံမှန် **rotate** လုပ်ပြီး အရေးပေါ် rotation ကို အစမ်းလေ့ကျင့်ပါ၊ ဒါမှ key အစားထိုးတာက ရှုပ်ယှက်ခတ်တာ မဟုတ်ဘဲ ပုံမှန် အလုပ် ဖြစ်မယ်။",
          "Merge မလုပ်ခင် key တွေကို ဖမ်းဖို့ push တိုင်းမှာ၊ CI မှာ **secret scanning** run ပါ။ Service တစ်ခုချင်းကို ကိုယ့် secret တွေကိုပဲ access ပေးပါ၊ ဒါမှ ချိုးဖောက်ခံရတဲ့ service တစ်ခုက အကုန်လုံးကို မဖတ်နိုင်မယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Code hosts and cloud providers scan public repositories for their own key formats and revoke them. Use providers that do, and still scan yourself.",
        my: "Code host နဲ့ cloud provider တွေက ကိုယ်ပိုင် key format တွေအတွက် public repository တွေကို scan လုပ်ပြီး ရုပ်သိမ်းတယ်။ အဲ့လို လုပ်တဲ့ provider တွေ သုံးပြီး ကိုယ်တိုင်လည်း scan ဆက်လုပ်ပါ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Encryption & secrets", my: "Encryption နှင့် secret များ" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(0, 0),
      sceneState: { visible: [...path, "store"], mode: "vault" },
      body: {
        en: [
          "Scramble the data, guard the keys:",
          {
            list: [
              "**TLS** everywhere users connect, with HSTS and automatic certificate renewal.",
              "**Mutual TLS** between services and to the database: no plain hop inside.",
              "**Encryption at rest** for disks and backups; extra protection for the most sensitive fields.",
              "Keys in a **KMS** with envelope encryption; never write your own crypto.",
              "Secrets in a **secrets manager**, short-lived where possible, rotated regularly, and scanned for in code.",
            ],
          },
        ],
        my: [
          "Data ကို ရှုပ်ထွေးအောင် လုပ်၊ key တွေကို စောင့်ရှောက် —",
          {
            list: [
              "User ချိတ်ဆက်တဲ့ နေရာတိုင်းမှာ HSTS နဲ့ အလိုလို certificate သက်တမ်းတိုးတဲ့ **TLS**။",
              "Service တွေကြားနဲ့ database ဆီ **mutual TLS** — အတွင်းမှာ ရိုးရိုး hop မရှိ။",
              "Disk နဲ့ backup အတွက် **encryption at rest**၊ အထိခိုက်ရလွယ်ဆုံး field တွေအတွက် အပို ကာကွယ်မှု။",
              "Envelope encryption နဲ့ **KMS** ထဲက key၊ ကိုယ်ပိုင် crypto ကို ဘယ်တော့မှ မရေး။",
              "Secret တွေကို **secrets manager** ထဲ — ဖြစ်နိုင်ရင် သက်တမ်းတို၊ ပုံမှန် rotate၊ code ထဲမှာ scan။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next section: Shipping. It starts with Testing: how to change a system with confidence.",
        my: "နောက် section — Ship လုပ်ခြင်း။ Testing နဲ့ စမယ် — system ကို ယုံကြည်မှုနဲ့ ဘယ်လို ပြောင်းမလဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Traffic between your own services stays inside the data centre. Should it be encrypted?",
        my: "ကိုယ့် service တွေကြား traffic က data centre အတွင်းမှာပဲ ရှိတယ်။ Encrypt လုပ်သင့်လား?",
      },
      choices: [
        { en: "Only on weekends", my: "စနေ တနင်္ဂနွေမှပဲ" },
        { en: "No, inside is safe", my: "မလုပ်ပါနဲ့၊ အတွင်းက လုံခြုံတယ်" },
        {
          en: "Yes, with mutual TLS: no plain hop inside",
          my: "လုပ်သင့်တယ်၊ mutual TLS နဲ့ — အတွင်းမှာ plain hop မရှိ",
        },
        { en: "Only for images", my: "ဓာတ်ပုံအတွက်ပဲ" },
      ],
      answer: 2,
      why: {
        en: "Attackers who get inside read plain traffic easily. mTLS encrypts it and proves which service is calling.",
        my: "အတွင်း ရောက်လာတဲ့ attacker တွေက plain traffic ကို လွယ်လွယ် ဖတ်တယ်။ mTLS က encrypt လုပ်ပြီး ဘယ် service ခေါ်နေလဲ သက်သေပြတယ်။",
      },
    },
    {
      prompt: {
        en: "What is envelope encryption?",
        my: "Envelope encryption ဆိုတာ ဘာလဲ?",
      },
      choices: [
        {
          en: "Data is encrypted with a data key, which is itself encrypted by a master key in a KMS",
          my: "Data ကို data key နဲ့ encrypt၊ အဲ့ data key ကို KMS ထဲက master key က encrypt",
        },
        { en: "Emailing keys in envelopes", my: "Key တွေကို စာအိတ်ထဲ email ပို့" },
        {
          en: "Encrypting twice with the same key",
          my: "Key တူတူနဲ့ နှစ်ခါ encrypt",
        },
        { en: "Zipping files", my: "File တွေ zip" },
      ],
      answer: 0,
      why: {
        en: "The master key never leaves the KMS, and rotating it means re-wrapping small data keys, not re-encrypting all data.",
        my: "Master key က KMS ကနေ ဘယ်တော့မှ မထွက်ဘူး၊ rotate လုပ်တာက data အားလုံး ပြန် encrypt မဟုတ်ဘဲ data key သေးသေးတွေကို ပြန်ထုပ်ရုံပဲ။",
      },
    },
    {
      prompt: {
        en: "A database password was committed to a public repo. What's the first thing to do?",
        my: "Database password တစ်ခု public repo ထဲ commit ဖြစ်သွားတယ်။ ပထမဆုံး ဘာလုပ်မလဲ?",
      },
      choices: [
        { en: "Nothing", my: "ဘာမှ" },
        { en: "Delete the commit and hope", my: "Commit ဖျက်ပြီး မျှော်လင့်" },
        { en: "Make the repo private", my: "Repo ကို private လုပ်" },
        { en: "Rotate the secret immediately", my: "Secret ကို ချက်ချင်း rotate" },
      ],
      answer: 3,
      why: {
        en: "Assume it's already been copied. Rotate it, then clean history and add secret scanning to stop the next one.",
        my: "Copy ကူးပြီးသားလို့ ယူဆပါ။ Rotate လုပ်၊ ပြီးရင် history ရှင်းပြီး နောက်တစ်ခါ မဖြစ်အောင် secret scanning ထည့်ပါ။",
      },
    },
  ],
} satisfies LessonInput;
