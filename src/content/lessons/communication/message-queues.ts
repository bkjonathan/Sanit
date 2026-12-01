import type { LessonInput } from "@/lib/content/schema";

/**
 * Message Queues: a signup that waits on a slow email provider. A queue lets
 * the app answer now and a worker do the job later. Spikes become backlog,
 * more workers drain it, acknowledgements survive crashes, consumers must be
 * idempotent, poison jobs go to a dead-letter queue, and ordering and
 * monitoring need care.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(p95: number, depth: number, age?: number): Metrics {
  return [
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 200 ? "ok" : p95 < 1000 ? "warn" : "bad",
    },
    {
      id: "depth",
      value: depth,
      health: depth < 100 ? "ok" : depth < 2000 ? "warn" : "bad",
    },
    ...(age === undefined
      ? []
      : [
          {
            id: "age" as const,
            value: age,
            unit: "s",
            health:
              age < 30
                ? ("ok" as const)
                : age < 300
                  ? ("warn" as const)
                  : ("bad" as const),
          },
        ]),
  ];
}

const one = ["users", "app", "queue", "worker", "svc"] as const;
const two = [...one, "worker2"] as const;
const crowd = { users: 25000 };

export default {
  slug: "message-queues",
  section: "communication",
  order: 2,
  minutes: 12,
  level: "intermediate",
  title: { en: "Message Queues", my: "Message Queue များ" },
  summary: {
    en: "Answer the user now and do the slow work later. How a queue absorbs spikes, survives crashed workers, and what you must handle: duplicates, poison messages and order.",
    my: "User ကို အခုဖြေ၊ နှေးတဲ့ အလုပ်ကို နောက်မှလုပ်။ Queue က spike တွေကို ဘယ်လို ခံပေးလဲ၊ crash ဖြစ်တဲ့ worker ကို ဘယ်လို ကျော်ဖြတ်လဲ၊ ကိုင်တွယ်ရမယ့် အရာတွေ — duplicate၊ poison message နဲ့ အစီအစဉ်။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Producers, queues and consumers",
      my: "Producer၊ queue နဲ့ consumer",
    },
    {
      unlockAtStep: 4,
      en: "Absorbing spikes and scaling workers",
      my: "Spike ခံပြီး worker တိုးနည်း",
    },
    {
      unlockAtStep: 5,
      en: "Acknowledgements and at-least-once delivery",
      my: "Acknowledgement နဲ့ at-least-once delivery",
    },
    {
      unlockAtStep: 7,
      en: "Retries and dead-letter queues",
      my: "Retry နဲ့ dead-letter queue",
    },
    {
      unlockAtStep: 8,
      en: "Ordering with partitions",
      my: "Partition နဲ့ အစီအစဉ် ထိန်းနည်း",
    },
  ],
  scene: {
    nodes: ["users", "app", "queue", "worker", "worker2", "svc", "store"],
    layout: {
      users: { x: 95, y: 322 },
      app: { x: 210, y: 245 },
      queue: { x: 365, y: 210 },
      worker: { x: 525, y: 120 },
      worker2: { x: 560, y: 245 },
      svc: { x: 330, y: 60 },
      store: { x: 450, y: 335 },
    },
    panel: "top-left",
    names: {
      svc: { en: "Email service", my: "Email service" },
      store: { en: "Dead letters", my: "Dead letters" },
    },
    legend: {
      fill: { en: "job", my: "job" },
      handshake: { en: "ack (done)", my: "ack (ပြီးပြီ)" },
      error: { en: "worker failed", my: "worker fail" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "The user waits for the email",
        my: "User က email ကို စောင့်နေရ",
      },
      short: { en: "Waiting", my: "စောင့်နေ" },
      metrics: tiles(3100, 0),
      sceneState: {
        visible: ["users", "app", "svc"],
        mode: "syncwork",
        extras: crowd,
      },
      tags: [
        {
          anchor: "svc",
          tone: "bad",
          en: "2–3 s per email",
          my: "email တစ်စောင် ၂–၃ s",
        },
      ],
      body: {
        en: [
          "When someone signs up, the app creates the account, then calls an external **email service** to send a welcome email, and only then answers. The email service takes two to three seconds, so signup takes over three.",
          "Worse, when the email provider has an outage, **signups fail**, even though the account itself was fine. A slow, optional side task is holding the important one hostage.",
        ],
        my: [
          "တစ်ယောက်ယောက် sign up လုပ်ရင် app က account ဖန်တီး၊ ပြီးရင် welcome email ပို့ဖို့ အပြင်က **email service** ကို ခေါ်ပြီးမှ ဖြေတယ်။ Email service က ၂ ကနေ ၃ စက္ကန့် ကြာတော့ sign up က ၃ စက္ကန့် ကျော်တယ်။",
          "ပိုဆိုးတာက email provider ပျက်နေတဲ့အခါ account ကိုယ်တိုင် အဆင်ပြေရဲ့သားနဲ့ **sign up တွေ fail** တယ်။ နှေးပြီး မဖြစ်မနေ မလိုတဲ့ ဘေးအလုပ်က အရေးကြီးတဲ့ အလုပ်ကို ဓားစာခံ လုပ်ထားသလိုပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Ask of every step in a request: must the user wait for this? If not, it doesn't belong in the request.",
        my: "Request ထဲက အဆင့်တိုင်းကို မေးပါ — user က ဒါကို စောင့်ရမှာလား? မဟုတ်ရင် request ထဲမှာ မပါသင့်ဘူး။",
      },
    },
    {
      kind: "solution",
      title: { en: "Put it on a queue", my: "Queue ပေါ် တင်လိုက်" },
      short: { en: "Queue", my: "Queue" },
      metrics: tiles(80, 2, 1),
      sceneState: { visible: [...one], mode: "enqueue", extras: crowd },
      tags: [
        {
          anchor: "worker",
          tone: "good",
          en: "sends the email later",
          my: "email ကို နောက်မှ ပို့",
        },
      ],
      body: {
        en: [
          'Instead, the app creates the account, puts a small **message** on a **queue** ("send welcome email to user 4821"), and answers right away, in 80 ms. A separate **worker** takes messages off the queue and sends the emails.',
          "The app is the **producer**, the worker the **consumer**, and neither needs the other to be up at the same moment. If the email service is down, messages simply wait until it's back.",
        ],
        my: [
          'အဲ့အစား app က account ဖန်တီး၊ **queue** ပေါ် **message** သေးသေးလေး တစ်ခု ("user 4821 ကို welcome email ပို့") တင်ပြီး 80 ms နဲ့ ချက်ချင်း ဖြေတယ်။ သီးခြား **worker** တစ်ခုက queue ပေါ်က message တွေကို ယူပြီး email ပို့တယ်။',
          "App က **producer**၊ worker က **consumer**၊ နှစ်ခုလုံး တစ်ချိန်တည်း တက်နေဖို့ မလိုဘူး။ Email service ကျနေရင် message တွေက ပြန်လာတဲ့အထိ စောင့်နေရုံပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Common queues: RabbitMQ, Amazon SQS, Google Pub/Sub, Redis streams, and Kafka (a log you can also read as a queue).",
        my: "အသုံးများတဲ့ queue တွေ — RabbitMQ၊ Amazon SQS၊ Google Pub/Sub၊ Redis stream နဲ့ Kafka (queue လို ဖတ်လို့ရတဲ့ log)။",
      },
      changes: [
        { sign: "+", en: "Queue + email worker", my: "Queue + email worker" },
        {
          sign: "~",
          en: "Signup answers in 80 ms",
          my: "Sign up 80 ms နဲ့ ဖြေ",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "A queue absorbs spikes", my: "Queue က spike ကို ခံပေး" },
      short: { en: "Backlog", my: "Backlog" },
      metrics: tiles(80, 4200, 180),
      sceneState: {
        visible: [...one],
        mode: "backlog",
        extras: { users: 250000 },
      },
      tags: [
        {
          anchor: "queue",
          tone: "note",
          en: "4,200 waiting, nothing lost",
          my: "၄,၂၀၀ စောင့်နေ၊ ဘာမှ မပျောက်",
        },
      ],
      body: {
        en: [
          "A TV ad runs and signups jump tenfold for twenty minutes. Before, that spike would have hit the email provider directly and failed. Now signups still answer in 80 ms, and messages **pile up in the queue**: 4,200 waiting, the oldest three minutes old.",
          "The worker keeps going at its own steady pace. The queue turns a spike the system can't handle into a **backlog** it works through, as long as the backlog doesn't grow forever.",
        ],
        my: [
          "TV ကြော်ငြာ ထွက်လာပြီး sign up တွေ မိနစ် ၂၀ ကြာ ဆယ်ဆ ခုန်တက်တယ်။ အရင်ဆို အဲ့ spike က email provider ကို တိုက်ရိုက် ထိပြီး fail မှာ။ အခုတော့ sign up တွေ 80 ms နဲ့ ဆက်ဖြေနေပြီး message တွေ **queue ထဲမှာ စုလာ** တယ် — ၄,၂၀၀ စောင့်နေ၊ အဟောင်းဆုံးက ၃ မိနစ်ရှိပြီ။",
          "Worker က ကိုယ့်နှုန်းအတိုင်း တည်တည်ငြိမ်ငြိမ် ဆက်လုပ်နေတယ်။ Queue က system မခံနိုင်တဲ့ spike ကို တဖြည်းဖြည်း ရှင်းလို့ရတဲ့ **backlog** ဖြစ်အောင် ပြောင်းပေးတယ် — backlog က အဆုံးမရှိ မကြီးသရွေ့ပေါ့။",
        ],
      },
      callout: {
        kind: "watch",
        en: "If messages arrive faster than workers finish, on average, the queue grows without limit. A queue buys time; it doesn't add capacity.",
        my: "ပျမ်းမျှအားဖြင့် worker တွေ ပြီးတာထက် message တွေ ပိုမြန်မြန် ဝင်လာရင် queue က အကန့်အသတ်မရှိ ကြီးမယ်။ Queue က အချိန်ကို ဝယ်ပေးတာ၊ capacity ကို မတိုးပေးဘူး။",
      },
    },
    {
      kind: "technique",
      title: { en: "Add workers", my: "Worker ထပ်ထည့်" },
      short: { en: "Scale out", my: "Scale out" },
      metrics: tiles(80, 300, 12),
      sceneState: {
        visible: [...two],
        mode: "drain",
        extras: { users: 250000 },
      },
      tags: [
        {
          anchor: "worker2",
          tone: "good",
          en: "same queue, twice the rate",
          my: "queue တူတူ၊ နှုန်း နှစ်ဆ",
        },
      ],
      body: {
        en: [
          "Workers that share a queue split its messages: each message goes to **one** of them. Start a second worker and the backlog drains twice as fast. Autoscale on queue depth, and workers appear when the backlog grows and leave when it's empty.",
          "This is the same scale-out idea as web servers, applied to background work, and it only works if workers are stateless and interchangeable.",
        ],
        my: [
          "Queue တစ်ခုကို မျှသုံးတဲ့ worker တွေက message တွေကို ခွဲယူကြတယ် — message တစ်ခုချင်းက **တစ်လုံး** ဆီပဲ ရောက်တယ်။ ဒုတိယ worker စလိုက်ရင် backlog က နှစ်ဆ မြန်မြန် ကျသွားတယ်။ Queue depth နဲ့ autoscale လုပ်ပါ၊ backlog ကြီးလာရင် worker တွေ ပေါ်လာပြီး ဗလာဖြစ်ရင် ထွက်သွားမယ်။",
          "ဒါ web server တွေမှာ သုံးခဲ့တဲ့ scale out အယူအဆ တူတူကို နောက်ကွယ် အလုပ်မှာ သုံးတာပဲ၊ worker တွေ stateless ဖြစ်ပြီး အလဲအလှယ် လုပ်လို့ရမှ အလုပ်ဖြစ်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Separate queues for separate jobs: a flood of thumbnail jobs shouldn't delay password-reset emails.",
        my: "အလုပ်မတူရင် queue ခွဲပါ — thumbnail job တွေ ရေလျှံသလို ဝင်လာတာက password-reset email တွေကို မနှောင့်နှေးစေသင့်ဘူး။",
      },
      changes: [{ sign: "+", en: "Worker 2", my: "Worker 2" }],
    },
    {
      kind: "problem",
      title: {
        en: "A worker dies mid-job",
        my: "အလုပ်လုပ်နေတုန်း worker သေသွား",
      },
      short: { en: "Crash", my: "Crash" },
      metrics: tiles(80, 5, 1),
      sceneState: { visible: [...two], mode: "redeliver", extras: crowd },
      tags: [
        {
          anchor: "worker",
          tone: "bad",
          en: "crashed before ack",
          my: "ack မပေးခင် crash",
        },
        {
          anchor: "worker2",
          tone: "good",
          en: "gets the same job",
          my: "job တူတူ ရ",
        },
      ],
      body: {
        en: [
          "Worker 1 takes a message and crashes halfway. If taking a message deleted it, that email would be **gone**. So queues don't delete on delivery. The message becomes invisible for a while, and the worker must **acknowledge** it when the job is done.",
          "No ack within the timeout, say 30 seconds? The queue makes the message visible again and **redelivers** it to another worker. No job is lost to a crash.",
        ],
        my: [
          "Worker 1 က message တစ်ခု ယူပြီး တစ်ဝက်မှာ crash ဖြစ်သွားတယ်။ Message ယူတာနဲ့ ဖျက်လိုက်ရင် အဲ့ email **ပျောက်** သွားမှာ။ ဒါကြောင့် queue တွေက ပို့တာနဲ့ မဖျက်ဘူး။ Message က ခဏ မမြင်ရအောင် ဖြစ်သွားပြီး job ပြီးရင် worker က **acknowledge** လုပ်ရတယ်။",
          "Timeout (ဥပမာ စက္ကန့် ၃၀) အတွင်း ack မရဘူးလား? Queue က message ကို ပြန်မြင်ရအောင် လုပ်ပြီး တခြား worker ဆီ **ပြန်ပို့** တယ်။ Crash ကြောင့် ဘယ် job မှ မပျောက်ဘူး။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Set the visibility timeout longer than a job really takes, or slow jobs get handed to a second worker while the first is still working.",
        my: "Visibility timeout ကို job တကယ်ကြာတာထက် ပိုရှည်အောင် ထားပါ၊ မဟုတ်ရင် နှေးတဲ့ job တွေကို ပထမ worker လုပ်နေတုန်း ဒုတိယ worker ဆီ လွှဲမိမယ်။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "At least once means duplicates",
        my: "At least once ဆိုတာ duplicate ရှိမယ်",
      },
      short: { en: "Idempotent", my: "Idempotent" },
      metrics: tiles(80, 5, 1),
      sceneState: { visible: [...two], mode: "redeliver", extras: crowd },
      panel: {
        title: { en: "IDEMPOTENT CONSUMER", my: "IDEMPOTENT CONSUMER" },
        lines: [
          { en: "job id: welcome-4821" },
          {
            en: "already in sent_emails? → ack, skip",
            my: "sent_emails ထဲ ရှိပြီလား? → ack၊ ကျော်",
          },
          {
            en: "else send, record, ack",
            my: "မရှိရင် ပို့၊ မှတ်၊ ack",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Redelivery has a catch. What if worker 1 **had** sent the email and crashed just before its ack? Worker 2 sends it again. Queues promise **at-least-once** delivery: every message arrives, some more than once.",
          "So make consumers **idempotent**: give each job an ID, record what's been done, and skip a job you've already completed. It's the same idea as the idempotency keys in the last lesson.",
        ],
        my: [
          "ပြန်ပို့တာမှာ ပြဿနာ တစ်ခု ရှိတယ်။ Worker 1 က email **ပို့ပြီးသွား** ပြီး ack မပေးခင် crash ဖြစ်ခဲ့ရင်ကော? Worker 2 က ထပ်ပို့မယ်။ Queue တွေက **at-least-once** delivery ကို ကတိပေးတယ် — message တိုင်း ရောက်မယ်၊ တချို့ တစ်ခါထက် ပိုရောက်မယ်။",
          "ဒါကြောင့် consumer တွေကို **idempotent** ဖြစ်အောင် လုပ်ပါ — job တစ်ခုချင်းကို ID ပေး၊ ဘာပြီးပြီလဲ မှတ်ထား၊ ပြီးပြီးသား job ကို ကျော်။ ပြီးခဲ့တဲ့ lesson က idempotency key နဲ့ အယူအဆ တူတူပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: '"Exactly once" delivery doesn\'t exist across a network. Exactly-once effects come from at-least-once delivery plus idempotent handling.',
        my: 'Network ကျော်ပြီး "exactly once" delivery ဆိုတာ မရှိဘူး။ Exactly-once ရလဒ်က at-least-once delivery နဲ့ idempotent ကိုင်တွယ်မှု ပေါင်းမှ ရတယ်။',
      },
    },
    {
      kind: "technique",
      title: {
        en: "Retries and the dead-letter queue",
        my: "Retry နဲ့ dead-letter queue",
      },
      short: { en: "Dead letters", my: "Dead letter" },
      metrics: tiles(80, 5, 1),
      sceneState: {
        visible: [...two, "store"],
        mode: "deadletter",
        extras: crowd,
      },
      tags: [
        {
          anchor: "store",
          tone: "note",
          en: "failed 3 times → set aside",
          my: "၃ ခါ fail → ဘေးဖယ်",
        },
      ],
      body: {
        en: [
          "Some messages fail every time: an address that doesn't exist, a bug in the template. Redelivered forever, a **poison message** wastes workers and blocks the queue. So count attempts, wait longer between them (**backoff**: 10 s, 1 min, 10 min), and after a limit move the message to a **dead-letter queue**.",
          "The dead-letter queue is where a person looks: fix the bug, then replay the messages. Alert when it isn't empty.",
        ],
        my: [
          "Message တချို့က အကြိမ်တိုင်း fail တယ် — မရှိတဲ့ address၊ template ထဲက bug။ အမြဲ ပြန်ပို့နေရင် **poison message** က worker တွေကို အလဟဿ ဖြစ်စေပြီး queue ကို ပိတ်ဆို့တယ်။ ဒါကြောင့် ကြိုးစားတဲ့ အကြိမ်ကို ရေတွက်၊ ကြားမှာ ပိုကြာကြာ စောင့် (**backoff** — ၁၀ s၊ ၁ မိနစ်၊ ၁၀ မိနစ်)၊ ကန့်သတ်ချက် ရောက်ရင် message ကို **dead-letter queue** ဆီ ရွှေ့။",
          "Dead-letter queue က လူတစ်ယောက် ကြည့်ရမယ့် နေရာ — bug ပြင်ပြီး message တွေကို ပြန် replay လုပ်။ ဗလာ မဟုတ်ရင် alert ပေးပါ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Retry only what might succeed later (timeouts, 503s). A 400 Bad Request will fail the same way every time, so send it straight to dead letters.",
        my: "နောက်မှ အောင်မြင်နိုင်တာ (timeout၊ 503) ကိုပဲ retry လုပ်ပါ။ 400 Bad Request က အကြိမ်တိုင်း တူတူ fail မှာမို့ dead letter ဆီ တန်းပို့ပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "Dead-letter queue after 3 attempts",
          my: "၃ ကြိမ်ပြီးရင် dead-letter queue",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: { en: "Order isn't guaranteed", my: "အစီအစဉ်ကို အာမမခံ" },
      short: { en: "Ordering", my: "အစီအစဉ်" },
      metrics: tiles(80, 300, 12),
      sceneState: { visible: [...two], mode: "drain", extras: crowd },
      panel: {
        title: { en: "PARTITION BY USER", my: "USER အလိုက် PARTITION" },
        lines: [
          { en: "user 4821 → partition 2 → worker 2" },
          { en: "user 1177 → partition 0 → worker 1" },
          {
            en: "one user's messages stay in order",
            my: "user တစ်ယောက်ရဲ့ message တွေ အစီအစဉ်တကျ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          'With two workers, "account created" and "account deleted" for the same user can be processed **out of order**: the slower worker finishes the earlier message last. Retries and redelivery reorder things too.',
          "When order matters per user or per order, use a **partitioned** queue like a Kafka topic or SQS FIFO with group IDs: messages with the same key go to the same partition and are handled one at a time, in order, while different keys still run in parallel.",
        ],
        my: [
          'Worker နှစ်လုံးနဲ့ဆို user တူတူအတွက် "account created" နဲ့ "account deleted" ကို **အစီအစဉ်မှား** process လုပ်မိနိုင်တယ် — နှေးတဲ့ worker က အရင် message ကို နောက်ဆုံးမှ ပြီးတယ်။ Retry နဲ့ redelivery ကလည်း အစီအစဉ် ပြောင်းစေတယ်။',
          "User တစ်ယောက်ချင်း ဒါမှမဟုတ် order တစ်ခုချင်းအလိုက် အစီအစဉ် အရေးကြီးရင် **partition** လုပ်ထားတဲ့ queue (Kafka topic ဒါမှမဟုတ် group ID ပါတဲ့ SQS FIFO) ကို သုံးပါ — key တူတဲ့ message တွေ partition တူဆီ သွားပြီး တစ်ခုချင်း အစီအစဉ်အတိုင်း ကိုင်တွယ်ခံရတယ်၊ key မတူတာတွေကတော့ တစ်ပြိုင်နက် ဆက် run တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Most work doesn't need global order. Ask which messages must stay in order relative to each other, and make that the partition key.",
        my: "အလုပ်အများစုက global order မလိုဘူး။ ဘယ် message တွေ အချင်းချင်း အစီအစဉ်အတိုင်း ရှိရမလဲ မေးပြီး အဲ့ဒါကို partition key လုပ်ပါ။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "Watch the queue", my: "Queue ကို စောင့်ကြည့်" },
      short: { en: "Monitoring", my: "စောင့်ကြည့်" },
      metrics: tiles(80, 4200, 180),
      sceneState: { visible: [...one], mode: "backlog", extras: crowd },
      panel: {
        title: { en: "ALERT ON", my: "ALERT ပေးရမယ့် အချိန်" },
        lines: [
          { en: "oldest message > 5 min", my: "အဟောင်းဆုံး message > ၅ မိနစ်" },
          { en: "depth growing for 15 min", my: "depth ၁၅ မိနစ် ဆက်တိုး" },
          {
            en: "dead letters > 0",
            my: "dead letter > 0",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Async work fails **quietly**. The user got their 80 ms answer; nobody notices that welcome emails stopped going out two days ago because the worker was stuck. A queue needs its own dashboard.",
          "Watch the **age of the oldest message** more than the depth: a deep queue that's draining is fine, while a short queue whose oldest message is an hour old means something is stuck.",
        ],
        my: [
          "Async အလုပ်တွေက **တိတ်တိတ်လေး** fail တယ်။ User က 80 ms အဖြေ ရသွားပြီ၊ worker ပိတ်မိနေလို့ welcome email တွေ နှစ်ရက်ကတည်းက ရပ်နေတာ ဘယ်သူမှ မသိဘူး။ Queue မှာ ကိုယ်ပိုင် dashboard လိုတယ်။",
          "Depth ထက် **အဟောင်းဆုံး message ရဲ့ အသက်** ကို ပိုကြည့်ပါ — ကျနေတဲ့ နက်တဲ့ queue က အဆင်ပြေတယ်၊ အဟောင်းဆုံး message တစ်နာရီ ရှိနေတဲ့ တိုတဲ့ queue ကတော့ တစ်ခုခု ပိတ်မိနေတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Give queues a size or age limit and a plan for hitting it: reject new work, shed low-priority messages, or add workers. Unbounded queues fill disks.",
        my: "Queue တွေကို size ဒါမှမဟုတ် age ကန့်သတ်ချက် ပေးပြီး ရောက်ရင် ဘာလုပ်မလဲ အစီအစဉ် ထားပါ — အလုပ်သစ် ငြင်း၊ ဦးစားပေး နိမ့်တဲ့ message ဖယ်၊ ဒါမှမဟုတ် worker ထည့်။ အကန့်အသတ်မဲ့ queue တွေက disk ပြည့်စေတယ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "Message queues", my: "Message queue များ" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(80, 2, 1),
      sceneState: { visible: [...two], mode: "drain", extras: crowd },
      body: {
        en: [
          "Answer now, work later, lose nothing:",
          {
            list: [
              "A **producer** puts messages on a **queue**; **consumers** (workers) take them; neither waits for the other.",
              "Queues turn spikes into **backlog**; add workers to drain it, and alert on the oldest message's age.",
              "Messages are deleted only on **ack**; a crashed worker's message is **redelivered**.",
              "Delivery is **at least once**, so make consumers idempotent.",
              "Retry with backoff, park **poison messages** in a dead-letter queue, and **partition** by key when order matters.",
            ],
          },
        ],
        my: [
          "အခုဖြေ၊ နောက်မှလုပ်၊ ဘာမှ မပျောက်စေနဲ့ —",
          {
            list: [
              "**Producer** က message တွေကို **queue** ပေါ် တင်တယ်၊ **consumer** (worker) တွေ ယူတယ်၊ ဘယ်သူမှ ဘယ်သူ့ကိုမှ မစောင့်ဘူး။",
              "Queue တွေက spike ကို **backlog** ဖြစ်အောင် ပြောင်းတယ်၊ ရှင်းဖို့ worker ထည့်၊ အဟောင်းဆုံး message ရဲ့ အသက်ကို alert ထား။",
              "Message တွေကို **ack** ရမှပဲ ဖျက်တယ်၊ crash ဖြစ်တဲ့ worker ရဲ့ message ကို **ပြန်ပို့** တယ်။",
              "Delivery က **at least once**၊ ဒါကြောင့် consumer တွေကို idempotent ဖြစ်အောင် လုပ်။",
              "Backoff နဲ့ retry လုပ်၊ **poison message** တွေကို dead-letter queue မှာ ထား၊ အစီအစဉ် အရေးကြီးရင် key နဲ့ **partition** လုပ်။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Pub/Sub & Events. A queue hands each message to one worker. What if several services all need to hear about it?",
        my: "နောက်တစ်ခု — Pub/Sub & Events။ Queue က message တစ်ခုကို worker တစ်လုံးဆီပဲ ပေးတယ်။ Service အများကြီးက အဲ့ဒါကို ကြားဖို့ လိုရင်ကော?",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A worker crashes halfway through a message. What happens to that message?",
        my: "Worker က message တစ်ခုကို တစ်ဝက်လောက်မှာ crash ဖြစ်တယ်။ အဲ့ message ဘာဖြစ်မလဲ?",
      },
      choices: [
        {
          en: "It's redelivered, because it was never acked",
          my: "Ack မလုပ်ရသေးလို့ ပြန်ပို့တယ်",
        },
        { en: "It's lost", my: "ပျောက်သွားတယ်" },
        { en: "It's marked done", my: "ပြီးပြီလို့ မှတ်တယ်" },
        { en: "The queue stops", my: "Queue ရပ်သွားတယ်" },
      ],
      answer: 0,
      why: {
        en: "Messages are deleted only on ack, so another worker gets it again. That's why consumers must be idempotent.",
        my: "Message တွေကို ack မှပဲ ဖျက်တော့ တခြား worker က ပြန်ရတယ်။ ဒါကြောင့် consumer တွေ idempotent ဖြစ်ရမယ်။",
      },
    },
    {
      prompt: {
        en: "One malformed message fails every time and keeps being retried. What should happen to it?",
        my: "ပုံမမှန်တဲ့ message တစ်ခု အမြဲ fail ပြီး retry လုပ်နေတယ်။ အဲ့ဒါကို ဘာလုပ်သင့်လဲ?",
      },
      choices: [
        { en: "Retry forever", my: "အမြဲ retry" },
        { en: "Delete the whole queue", my: "Queue တစ်ခုလုံး ဖျက်" },
        {
          en: "Move it to a dead-letter queue after a few tries",
          my: "အကြိမ်အနည်းငယ်ပြီးရင် dead-letter queue ဆီ ရွှေ့",
        },
        { en: "Restart the producer", my: "Producer ကို restart" },
      ],
      answer: 2,
      why: {
        en: "A poison message blocks progress and wastes work. Park it where someone can inspect and replay it.",
        my: "Poison message က တိုးတက်မှုကို ပိတ်ပြီး အလုပ် ဖြုန်းတယ်။ တစ်ယောက်ယောက် စစ်ပြီး replay လုပ်နိုင်တဲ့ နေရာမှာ ထားပါ။",
      },
    },
    {
      prompt: {
        en: "Which metric best tells you a queue's consumers are falling behind?",
        my: "Queue ရဲ့ consumer တွေ နောက်ကျနေတာကို ဘယ် metric က အကောင်းဆုံး ပြောလဲ?",
      },
      choices: [
        { en: "CPU of the producer", my: "Producer CPU" },
        { en: "The number of producers", my: "Producer အရေအတွက်" },
        { en: "Message size", my: "Message size" },
        { en: "The age of the oldest message", my: "အဟောင်းဆုံး message ရဲ့ အသက်" },
      ],
      answer: 3,
      why: {
        en: "Depth alone can mislead; the oldest message's age says how late the work really is. Alert on it.",
        my: "Depth တစ်ခုတည်းက လွဲစေနိုင်တယ်၊ အဟောင်းဆုံး message ရဲ့ အသက်က အလုပ် တကယ် ဘယ်လောက် နောက်ကျလဲ ပြောတယ်။ အဲ့ဒါပေါ် alert လုပ်ပါ။",
      },
    },
  ],
} satisfies LessonInput;
