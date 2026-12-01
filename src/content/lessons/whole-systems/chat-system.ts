import type { LessonInput } from "@/lib/content/schema";

/**
 * Design a chat system: estimates, why polling fails, connection gateways,
 * routing between gateways through a session registry, storing and ordering
 * messages, offline push, group chats, and reconnect, receipts and presence.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

/** Delivery latency and peak requests: "?" until known. */
function tiles(p95?: number, rps?: number): Metrics {
  return [
    p95 === undefined
      ? { id: "p95", value: "unknown" }
      : { id: "p95", value: p95, unit: "ms" },
    rps === undefined
      ? { id: "peakRps", value: "unknown" }
      : { id: "peakRps", value: rps, unit: "req/s" },
  ];
}

const core = ["users", "lb", "app", "db"] as const;
const routed = ["users", "lb", "app", "app2", "cache", "db"] as const;
const full = [...routed, "queue", "worker"] as const;
const crowd = { users: 10000000 };

export default {
  slug: "chat-system",
  section: "whole-systems",
  order: 4,
  minutes: 13,
  level: "advanced",
  title: { en: "Design a Chat System", my: "Chat System ဒီဇိုင်းဆွဲမယ်" },
  summary: {
    en: "Messages delivered in real time, in order, to people who may be offline: connection gateways, session routing, message storage, push, groups and sync.",
    my: "Message တွေကို real time၊ အစဉ်လိုက်၊ offline ဖြစ်နေနိုင်တဲ့ လူတွေဆီ ပို့ — connection gateway၊ session routing၊ message သိမ်းဆည်းမှု၊ push၊ group နဲ့ sync။",
  },
  learn: [
    {
      unlockAtStep: 4,
      en: "Why chat needs open connections",
      my: "Chat မှာ ဘာလို့ connection ဖွင့်ထားရလဲ",
    },
    {
      unlockAtStep: 5,
      en: "Routing between gateways",
      my: "Gateway တွေကြား routing",
    },
    {
      unlockAtStep: 6,
      en: "Storing and ordering messages",
      my: "Message သိမ်းနည်းနဲ့ အစဉ်စီနည်း",
    },
    {
      unlockAtStep: 8,
      en: "Offline users and group chats",
      my: "Offline user နဲ့ group chat",
    },
    {
      unlockAtStep: 9,
      en: "Sync, receipts and presence",
      my: "Sync၊ receipt နဲ့ presence",
    },
  ],
  scene: {
    nodes: ["users", "lb", "app", "app2", "cache", "db", "queue", "worker"],
    layout: {
      users: { x: 90, y: 322 },
      lb: { x: 215, y: 210 },
      app: { x: 360, y: 170 },
      app2: { x: 330, y: 40 },
      cache: { x: 520, y: 40, tag: { x: 0, y: 85 } },
      db: { x: 530, y: 185 },
      queue: { x: 440, y: 300 },
      worker: { x: 590, y: 300, tag: { x: -60, y: -60 } },
    },
    panel: "top-left",
    names: {
      app: { en: "Gateway 1", my: "Gateway 1" },
      app2: { en: "Gateway 2", my: "Gateway 2" },
      cache: { en: "Sessions", my: "Sessions" },
      db: { en: "messages", my: "messages" },
      queue: { en: "push", my: "push" },
      worker: { en: "Notifier", my: "Notifier" },
    },
    legend: {
      request: { en: "message", my: "message" },
      response: { en: "delivered", my: "ရောက်ပြီ" },
      lookup: { en: "session lookup", my: "session ရှာ" },
      fill: { en: "stored", my: "သိမ်းပြီ" },
      notfound: { en: "nothing / offline", my: "ဘာမှမရှိ / offline" },
      handshake: { en: "push notification", my: "push notification" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Instant, in order, never lost",
        my: "ချက်ချင်း၊ အစဉ်လိုက်၊ ဘယ်တော့မှ မပျောက်",
      },
      short: { en: "The problem", my: "ပြဿနာ" },
      metrics: tiles(),
      sceneState: { visible: [...core], mode: "chatsend", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: '"on my way" → arrives now',
          my: '"လာနေပြီ" → အခုချက်ချင်း ရောက်',
        },
      ],
      body: {
        en: [
          "A chat app looks simple: type a message, your friend sees it. But people expect three things at once. Messages appear **instantly**, they arrive **in the order** they were sent, and they're **never lost**, even if the friend's phone is off.",
          "And unlike a web page, the server has to talk first: it must push a message to someone who didn't ask for anything.",
        ],
        my: [
          "Chat app က ကြည့်ရတာ ရိုးရိုးလေး — message ရိုက်၊ သူငယ်ချင်း မြင်။ ဒါပေမဲ့ လူတွေက အရာ သုံးခုကို တစ်ပြိုင်နက် မျှော်လင့်တယ်။ Message တွေ **ချက်ချင်း** ပေါ်ရမယ်၊ ပို့တဲ့ **အစဉ်အတိုင်း** ရောက်ရမယ်၊ သူငယ်ချင်း ဖုန်းပိတ်ထားရင်တောင် **ဘယ်တော့မှ မပျောက်ရ**။",
          "ပြီးတော့ web page နဲ့ မတူဘဲ server က အရင် စပြောရတယ် — ဘာမှ မတောင်းထားတဲ့ သူဆီ message ကို push လုပ်ရတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Chat is mostly a delivery problem: getting a small message to the right open connection, fast, exactly once in the user's eyes.",
        my: "Chat ဆိုတာ အများအားဖြင့် ပို့ဆောင်ရေး ပြဿနာ — message သေးသေးလေးကို မှန်ကန်တဲ့ ဖွင့်ထားတဲ့ connection ဆီ မြန်မြန်၊ user မျက်စိထဲမှာ တစ်ခါတည်း ရောက်အောင်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Requirements and estimates", my: "Requirement နဲ့ estimate" },
      short: { en: "Estimates", my: "Estimate" },
      metrics: tiles(undefined, 100000),
      sceneState: { visible: [...core], mode: "chatsend", extras: crowd },
      panel: {
        title: { en: "NAPKIN MATH", my: "NAPKIN MATH" },
        lines: [
          {
            en: "50 M daily users, 10 M online at peak",
            my: "တစ်ရက် user 50 M၊ peak မှာ online 10 M",
          },
          {
            en: "40 msgs/user/day → 2 B/day, peak ~100,000/s",
            my: "user တစ်ယောက် တစ်ရက် msg 40 → 2 B၊ peak ~100,000/s",
          },
          {
            en: "2 B × 200 B ≈ 400 GB/day",
            my: "2 B × 200 B ≈ တစ်ရက် 400 GB",
          },
          {
            en: "delivery < 200 ms when online",
            my: "online ဆိုရင် 200 ms အောက် ရောက်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**Functional**: one-to-one and group chats, history on every device, delivered and read receipts, online status, notifications when offline. **Non-functional**: delivery in under 200 ms to someone online, messages in order within a chat, nothing lost once the sender sees it sent.",
          "Ten million people online at once means **ten million open connections**. About **100,000 messages a second** at peak, and **400 GB** of new history every day. Unlike a feed, reads and writes are roughly equal: almost every message is written once and read once or a few times.",
        ],
        my: [
          "**Functional** — တစ်ယောက်နဲ့တစ်ယောက်နဲ့ group chat၊ device တိုင်းမှာ history၊ ရောက်ပြီ ဖတ်ပြီ receipt၊ online status၊ offline ဆိုရင် notification။ **Non-functional** — online ဖြစ်နေသူဆီ 200 ms အောက် ရောက်၊ chat တစ်ခုအတွင်း message တွေ အစဉ်လိုက်၊ ပို့သူက ပို့ပြီးလို့ မြင်ပြီးတာနဲ့ ဘာမှ မပျောက်။",
          "လူ ဆယ်သန်း တစ်ပြိုင်နက် online ဆိုတာ **ဖွင့်ထားတဲ့ connection ဆယ်သန်း**။ Peak မှာ **တစ်စက္ကန့် message ၁၀၀,၀၀၀** လောက်၊ နေ့တိုင်း history အသစ် **400 GB**။ Feed နဲ့ မတူဘဲ read နဲ့ write က အတူတူလောက်ပဲ — message တိုင်းကို တစ်ခါ ရေးပြီး တစ်ခါ ဒါမှမဟုတ် အနည်းငယ် ဖတ်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "The unusual number here is connections, not requests. It decides how the front of the system is built.",
        my: "ဒီမှာ ထူးခြားတဲ့ ကိန်းက request မဟုတ်ဘဲ connection။ System ရှေ့ပိုင်းကို ဘယ်လို တည်ဆောက်မလဲ ဆုံးဖြတ်တယ်။",
      },
    },
    {
      kind: "problem",
      title: { en: "Asking again and again", my: "ထပ်ခါထပ်ခါ မေး" },
      short: { en: "Polling", my: "Polling" },
      metrics: tiles(2500, 2000000),
      sceneState: { visible: [...core], mode: "chatpoll", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: '95% of polls: "nothing new"',
          my: 'poll ရဲ့ 95%: "အသစ် မရှိ"',
        },
      ],
      body: {
        en: [
          'Plain HTTP only answers questions, so the simplest client **polls**: every five seconds, "anything new?" Ten million clients polling every five seconds is **two million requests a second**, and almost all of them answer "no".',
          "Worse, a message waits on average half the polling interval before anyone asks for it. Poll faster for speed and the wasted load grows; poll slower and chat feels sluggish.",
        ],
        my: [
          'သာမန် HTTP က မေးခွန်းကိုပဲ ဖြေတော့ အရိုးရှင်းဆုံး client က **poll** လုပ်တယ် — ငါးစက္ကန့်တိုင်း "အသစ် ရှိလား?"။ Client ဆယ်သန်းက ငါးစက္ကန့်တိုင်း poll ရင် **တစ်စက္ကန့် request နှစ်သန်း**၊ အားလုံးနီးပါးက "မရှိဘူး" လို့ ဖြေတယ်။',
          "ပိုဆိုးတာက message တစ်ခုက တစ်ယောက်ယောက် မမေးခင် ပျမ်းမျှ polling interval ရဲ့ တစ်ဝက် စောင့်ရတယ်။ မြန်ချင်လို့ ပိုမြန်မြန် poll ရင် ဖြုန်းတဲ့ load များလာ၊ ပိုနှေးနှေး poll ရင် chat က လေးလံသလို ခံစားရတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Polling trades latency against waste, and loses on both at this scale.",
        my: "Polling က latency နဲ့ ဖြုန်းတီးမှုကို လဲလှယ်တယ်၊ ဒီ scale မှာ နှစ်ဖက်လုံး ရှုံးတယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "Keep the line open", my: "လိုင်းကို ဖွင့်ထား" },
      short: { en: "Gateways", my: "Gateway" },
      metrics: tiles(100, 100000),
      sceneState: { visible: [...core], mode: "chatsend", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "good",
          en: "~500,000 open sockets each",
          my: "တစ်ခုစီ open socket ~500,000",
        },
      ],
      body: {
        en: [
          "Instead, each client opens one **WebSocket** and keeps it open, as in the Real-time lesson. Messages flow both ways the moment they exist; the only idle traffic is a tiny heartbeat every half minute.",
          "The servers holding these connections are **chat gateways**. They're stateful, since each connection lives on one machine, so they do little else: authenticate, receive, deliver. A tuned gateway holds hundreds of thousands of connections, so about twenty serve ten million people.",
        ],
        my: [
          "အဲ့အစား client တစ်ခုချင်းက **WebSocket** တစ်ခု ဖွင့်ပြီး ဖွင့်ထားတယ်၊ Real-time lesson ထဲကလိုပဲ။ Message တွေ ရှိလာတာနဲ့ နှစ်ဖက်စလုံး စီးဆင်းတယ်၊ အလကား traffic ဆိုလို့ နာရီဝက်မိနစ်တိုင်း heartbeat သေးသေးလေးပဲ ရှိတယ်။",
          "ဒီ connection တွေကို ကိုင်ထားတဲ့ server တွေက **chat gateway** တွေ။ Connection တစ်ခုချင်းက machine တစ်လုံးပေါ်မှာ နေတော့ stateful ဖြစ်တယ်၊ ဒါကြောင့် တခြား သိပ်မလုပ်ဘူး — authenticate၊ လက်ခံ၊ ပို့။ ကောင်းကောင်း tune ထားတဲ့ gateway က connection သိန်းချီ ကိုင်နိုင်တော့ နှစ်ဆယ်လောက်က လူ ဆယ်သန်းကို ဆောင်ရွက်ပေးနိုင်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Keep stateful connection handling thin and separate. Business logic lives in stateless services behind the gateways.",
        my: "Stateful connection ကိုင်တဲ့ အပိုင်းကို ပါးပါးလေး သီးခြား ထားပါ။ Business logic က gateway နောက်က stateless service တွေထဲ နေတယ်။",
      },
      changes: [
        { sign: "-", en: "Polling", my: "Polling" },
        { sign: "+", en: "WebSocket gateways", my: "WebSocket gateway" },
      ],
    },
    {
      kind: "technique",
      title: { en: "Which gateway is Bob on?", my: "Bob က ဘယ် gateway မှာလဲ?" },
      short: { en: "Routing", my: "Routing" },
      metrics: tiles(100, 100000),
      sceneState: { visible: [...routed], mode: "chatroute", extras: crowd },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "bob → gateway 2",
          my: "bob → gateway 2",
        },
      ],
      body: {
        en: [
          "With twenty gateways, Alice and Bob are usually connected to different ones. When Bob connects, his gateway records **bob → gateway 2** in a fast **session registry**, with an expiry refreshed by heartbeats.",
          "When Alice sends, gateway 1 stores the message, looks Bob up, and forwards it to gateway 2, which pushes it down Bob's connection. Many systems put a pub/sub channel per user or per gateway in between, so gateways never need to know each other's addresses.",
        ],
        my: [
          "Gateway နှစ်ဆယ်ဆိုတော့ Alice နဲ့ Bob က များသောအားဖြင့် မတူတဲ့ gateway တွေမှာ ချိတ်ထားကြတယ်။ Bob ချိတ်လိုက်တဲ့အခါ သူ့ gateway က မြန်တဲ့ **session registry** ထဲမှာ **bob → gateway 2** လို့ မှတ်တယ်၊ heartbeat တွေနဲ့ သက်တမ်းတိုးတဲ့ expiry ပါတယ်။",
          "Alice ပို့ရင် gateway 1 က message ကို သိမ်း၊ Bob ကို ရှာ၊ gateway 2 ဆီ forward လုပ်တယ်၊ gateway 2 က Bob ရဲ့ connection ထဲ push လုပ်တယ်။ System အများအပြားက user တစ်ယောက်ချင်း ဒါမှမဟုတ် gateway တစ်ခုချင်းအတွက် pub/sub channel ကို ကြားမှာ ထားတယ်၊ gateway တွေ တစ်ခုနဲ့တစ်ခု လိပ်စာ သိစရာ မလိုအောင်။",
        ],
      },
      callout: {
        kind: "good",
        en: "When a gateway dies, its entries expire and its clients reconnect elsewhere, re-registering as they go.",
        my: "Gateway တစ်ခု သေရင် သူ့ entry တွေ expire ဖြစ်ပြီး သူ့ client တွေက တခြားမှာ ပြန်ချိတ်၊ ချိတ်ရင်း ပြန် register လုပ်တယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "More gateways + session registry",
          my: "Gateway ပိုများ + session registry",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Storing messages in order", my: "Message တွေကို အစဉ်လိုက် သိမ်း" },
      short: { en: "Storage", my: "Storage" },
      metrics: tiles(100, 100000),
      sceneState: { visible: [...routed], mode: "chatroute", extras: crowd },
      panel: {
        title: { en: "messages", my: "messages" },
        lines: [
          {
            en: "partition key: chat_id",
            my: "partition key: chat_id",
          },
          {
            en: "sort key: seq (per chat, increasing)",
            my: "sort key: seq (chat အလိုက်၊ တက်သွား)",
            highlight: true,
          },
          {
            en: "client_msg_id → dedupe retries",
            my: "client_msg_id → retry ထပ်တာ ဖယ်",
          },
          { en: "sender, body, sent_at" },
        ],
      },
      body: {
        en: [
          "Messages are stored **before** they're delivered, so a crash can't lose one. The natural shape is one partition per chat, sorted by a **sequence number** that increases within that chat. Loading history is one range read: the latest fifty in chat 123.",
          "Clocks on phones and servers disagree, so order comes from the sequence, assigned by whoever owns that chat's partition. The client also sends its own message id; if it retries after a timeout, the duplicate is recognised and dropped.",
        ],
        my: [
          "Message တွေကို မပို့ခင် **အရင်** သိမ်းတယ်၊ crash တစ်ခုက ဘာမှ မပျောက်စေနိုင်အောင်။ သဘာဝကျတဲ့ ပုံစံက chat တစ်ခုကို partition တစ်ခု၊ အဲ့ chat အတွင်း တက်သွားတဲ့ **sequence number** နဲ့ စီထားတာ။ History load လုပ်တာ range read တစ်ခါပဲ — chat 123 ထဲက နောက်ဆုံး ငါးဆယ်။",
          "ဖုန်းနဲ့ server တွေရဲ့ နာရီ မတူကြတော့ အစဉ်က sequence ကနေ လာတယ်၊ အဲ့ chat ရဲ့ partition ပိုင်ရှင်က ပေးတယ်။ Client ကလည်း သူ့ကိုယ်ပိုင် message id ပို့တယ်၊ timeout ပြီးလို့ retry လုပ်ရင် ထပ်နေတာကို သိပြီး ဖယ်လိုက်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Order is only promised within a chat. That's what users notice, and it lets every chat be stored and sequenced independently.",
        my: "အစဉ်ကို chat တစ်ခုအတွင်းမှာပဲ ကတိပေးတယ်။ User တွေ သတိထားမိတာ အဲ့ဒါပဲ၊ ပြီးတော့ chat တိုင်းကို သီးခြား သိမ်းပြီး sequence ပေးနိုင်စေတယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "When Bob is offline", my: "Bob offline ဖြစ်နေရင်" },
      short: { en: "Offline", my: "Offline" },
      metrics: tiles(100, 100000),
      sceneState: { visible: [...full], mode: "chatoffline", extras: crowd },
      tags: [
        {
          anchor: "worker",
          tone: "note",
          en: "push via Apple / Google",
          my: "Apple / Google ကနေ push",
        },
      ],
      body: {
        en: [
          "If the registry has no session for Bob, he's offline. The message is already stored, so nothing is lost; gateway 1 drops a job on a queue, and a **notifier** sends a push notification through Apple's or Google's push service.",
          "When Bob opens the app, it connects, registers, and fetches what he missed from storage. The notification only tells him there's something to fetch.",
        ],
        my: [
          "Registry မှာ Bob အတွက် session မရှိရင် သူ offline။ Message က သိမ်းပြီးသားဆိုတော့ ဘာမှ မပျောက်ဘူး — gateway 1 က queue ပေါ် job တစ်ခု ချ၊ **notifier** က Apple ဒါမှမဟုတ် Google ရဲ့ push service ကနေ push notification ပို့တယ်။",
          "Bob app ဖွင့်ရင် ချိတ်၊ register လုပ်ပြီး လွတ်သွားတာတွေကို storage ကနေ ယူတယ်။ Notification က ယူစရာ ရှိတယ် ဆိုတာကိုပဲ ပြောတာ။",
        ],
      },
      callout: {
        kind: "good",
        en: "Push services are best-effort and rate-limited. Treat a notification as a hint, never as the delivery itself.",
        my: "Push service တွေက best-effort ပဲ၊ rate-limit လည်း ရှိတယ်။ Notification ကို hint အဖြစ်ပဲ ယူပါ၊ ပို့ဆောင်မှု ကိုယ်တိုင် အဖြစ် ဘယ်တော့မှ မယူပါနဲ့။",
      },
      changes: [
        {
          sign: "+",
          en: "Push queue + notifier",
          my: "Push queue + notifier",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: { en: "Group chats", my: "Group chat" },
      short: { en: "Groups", my: "Group" },
      metrics: tiles(120, 100000),
      sceneState: { visible: [...full], mode: "chatgroup", extras: crowd },
      panel: {
        title: { en: "GROUP SIZE DECIDES", my: "GROUP SIZE က ဆုံးဖြတ်" },
        lines: [
          {
            en: "store once, deliver to each member",
            my: "တစ်ခါ သိမ်း၊ member တစ်ယောက်ချင်းဆီ ပို့",
          },
          {
            en: "small (≤ 500): push to every online member",
            my: "သေး (≤ 500): online member တိုင်းဆီ push",
          },
          {
            en: "huge channels: members pull on open",
            my: "channel ကြီး: ဖွင့်မှ member တွေ pull",
            highlight: true,
          },
          {
            en: "notify mentions, not every message",
            my: "message တိုင်း မဟုတ်ဘဲ mention ကိုပဲ notify",
          },
        ],
      },
      body: {
        en: [
          "A group message is **stored once**, in the group's partition, then delivered to every member: look up each member's gateway and forward, push to the offline ones. For a family chat of ten, that's cheap.",
          "It's the news feed's fan-out again. A channel with a million members can't push every message to everyone, so large groups switch to pull: clients fetch new messages when they open the channel, and notifications go only to mentions.",
        ],
        my: [
          "Group message ကို group ရဲ့ partition ထဲမှာ **တစ်ခါပဲ သိမ်း** ပြီး member တိုင်းဆီ ပို့တယ် — member တစ်ယောက်ချင်းရဲ့ gateway ကို ရှာပြီး forward၊ offline ဖြစ်နေသူတွေကို push။ လူ ဆယ်ယောက် မိသားစု chat အတွက်ဆို ဈေးပေါ်တယ်။",
          "ဒါ news feed ရဲ့ fan-out ပြန်ဖြစ်လာတာပဲ။ Member တစ်သန်း ရှိတဲ့ channel က message တိုင်းကို လူတိုင်းဆီ push မလုပ်နိုင်ဘူး၊ ဒါကြောင့် group ကြီးတွေက pull ကို ပြောင်းတယ် — channel ဖွင့်တဲ့အခါ client တွေက message အသစ် ယူ၊ notification ကို mention တွေဆီပဲ ပို့။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Without a size limit, one busy group can flood every gateway. Cap push delivery, and switch big groups to pull.",
        my: "Size ကန့်သတ်ချက် မရှိရင် အလုပ်များတဲ့ group တစ်ခုက gateway တိုင်းကို ရေလျှံစေနိုင်တယ်။ Push ပို့တာကို ကန့်သတ်ပြီး group ကြီးတွေကို pull ပြောင်းပါ။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Sync, receipts and presence",
        my: "Sync၊ receipt နဲ့ presence",
      },
      short: { en: "Sync", my: "Sync" },
      metrics: tiles(120, 100000),
      sceneState: { visible: [...full], mode: "chatsync", extras: crowd },
      panel: {
        title: { en: "ON RECONNECT", my: "ပြန်ချိတ်ရင်" },
        lines: [
          {
            en: "client: last seen seq 41 → fetch 42+",
            my: "client: နောက်ဆုံး မြင်တာ seq 41 → 42+ ယူ",
            highlight: true,
          },
          {
            en: "✓ stored  ✓✓ delivered  read: seq acks",
            my: "✓ သိမ်းပြီ  ✓✓ ရောက်ပြီ  ဖတ်ပြီ: seq ack",
          },
          {
            en: "presence: heartbeat 30 s, TTL 90 s",
            my: "presence: heartbeat 30 s၊ TTL 90 s",
          },
          {
            en: "show friends' status lazily",
            my: "သူငယ်ချင်း status ကို လိုမှ ပြ",
          },
        ],
      },
      body: {
        en: [
          "Phones drop connections all the time: tunnels, lifts, switching networks. On reconnect, the client says the **last sequence number** it saw in each chat and fetches everything after it. The same mechanism syncs a new laptop or tablet.",
          "**Receipts** are small messages too: one tick when the server stored it, two when Bob's device acknowledged it, read when Bob's app reports the highest sequence he's seen. **Presence** (online, last seen) comes from heartbeats, and is fetched for the friends on screen, not broadcast to everyone.",
        ],
        my: [
          "ဖုန်းတွေက connection ကို အမြဲ ပြတ်တတ်တယ် — ဥမင်၊ ဓာတ်လှေကား၊ network ပြောင်း။ ပြန်ချိတ်ရင် client က chat တစ်ခုချင်းမှာ မြင်ခဲ့တဲ့ **နောက်ဆုံး sequence number** ကို ပြောပြီး အဲ့နောက်က အားလုံးကို ယူတယ်။ Laptop ဒါမှမဟုတ် tablet အသစ်ကို sync လုပ်တာလည်း နည်းတူတူပဲ။",
          "**Receipt** တွေကလည်း message သေးသေးလေးတွေပဲ — server သိမ်းပြီးရင် အမှန်ခြစ် တစ်ခု၊ Bob ရဲ့ device က ack လုပ်ရင် နှစ်ခု၊ Bob မြင်ခဲ့တဲ့ အမြင့်ဆုံး sequence ကို သူ့ app က report လုပ်ရင် ဖတ်ပြီ။ **Presence** (online၊ နောက်ဆုံး မြင်ခဲ့ချိန်) က heartbeat တွေကနေ လာပြီး လူတိုင်းဆီ broadcast မလုပ်ဘဲ screen ပေါ်က သူငယ်ချင်းတွေအတွက်ပဲ ယူတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Sequence numbers do triple duty: ordering, catching up after a reconnect, and read receipts.",
        my: "Sequence number တွေက အလုပ် သုံးခု လုပ်တယ် — အစဉ်စီတာ၊ ပြန်ချိတ်ပြီး နောက်ကျန်တာ လိုက်ယူတာ၊ read receipt။",
      },
    },
    {
      kind: "recap",
      title: { en: "Chat system", my: "Chat System" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(120, 100000),
      sceneState: { visible: [...full], mode: "chatsync", extras: crowd },
      body: {
        en: [
          "Fast, ordered, never lost:",
          {
            list: [
              "**Open connections** through thin, stateful **gateways**, not polling.",
              "A **session registry** routes each message to the recipient's gateway.",
              "Messages **stored first**, partitioned by chat, ordered by a **per-chat sequence**, deduplicated by client id.",
              "**Offline** users get a push hint; **groups** push when small, pull when huge.",
              "**Sync** from the last seen sequence; **receipts** and **presence** are small messages too.",
            ],
          },
        ],
        my: [
          "မြန်၊ အစဉ်လိုက်၊ ဘယ်တော့မှ မပျောက် —",
          {
            list: [
              "Polling မဟုတ်ဘဲ ပါးပါးလေး stateful **gateway** တွေကနေ **connection ဖွင့်ထား**။",
              "**Session registry** က message တစ်ခုချင်းကို လက်ခံသူရဲ့ gateway ဆီ route လုပ်တယ်။",
              "Message တွေကို **အရင် သိမ်း**၊ chat အလိုက် partition၊ **chat တစ်ခုချင်းရဲ့ sequence** နဲ့ စီ၊ client id နဲ့ ထပ်တာ ဖယ်။",
              "**Offline** user တွေ push hint ရ၊ **group** တွေ သေးရင် push၊ ကြီးရင် pull။",
              "နောက်ဆုံး မြင်ခဲ့တဲ့ sequence ကနေ **sync**၊ **receipt** နဲ့ **presence** ကလည်း message သေးသေးလေးတွေပဲ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "That's the last lesson. Pick an app you use every day and design it with the same path: requirements, estimates, API, data, boxes, deep dives.",
        my: "ဒါ နောက်ဆုံး lesson ပဲ။ နေ့တိုင်း သုံးတဲ့ app တစ်ခု ရွေးပြီး လမ်းတူတူနဲ့ design လုပ်ကြည့်ပါ — requirement၊ estimate၊ API၊ data၊ box၊ deep dive။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Gateway 1 receives Alice's message for Bob. How does it find Bob?",
        my: "Gateway 1 က Bob အတွက် Alice ရဲ့ message ကို လက်ခံတယ်။ Bob ကို ဘယ်လို ရှာလဲ?",
      },
      choices: [
        { en: "It emails Bob", my: "Bob ကို email ပို့" },
        { en: "It asks every gateway", my: "Gateway တိုင်းကို မေး" },
        { en: "Bob polls every gateway", my: "Bob က gateway တိုင်းကို poll" },
        {
          en: "It looks Bob up in a session registry that maps users to gateways",
          my: "User ကို gateway နဲ့ တွဲမှတ်ထားတဲ့ session registry ထဲမှာ Bob ကို ရှာ",
        },
      ],
      answer: 3,
      why: {
        en: "Each gateway registers its connected users with an expiry refreshed by heartbeats; senders look recipients up there.",
        my: "Gateway တစ်ခုချင်းက ချိတ်ထားတဲ့ user တွေကို heartbeat နဲ့ သက်တမ်းတိုးတဲ့ expiry နဲ့ register လုပ်တယ်၊ ပို့သူတွေက လက်ခံသူကို အဲ့မှာ ရှာတယ်။",
      },
    },
    {
      prompt: {
        en: "Phone and server clocks disagree. What keeps messages in order within a chat?",
        my: "ဖုန်းနဲ့ server နာရီတွေ မတူကြဘူး။ Chat တစ်ခုအတွင်း message တွေကို ဘာက အစဉ်တကျ ထားလဲ?",
      },
      choices: [
        { en: "Message length", my: "Message အရှည်" },
        { en: "The phone's timestamp", my: "ဖုန်းရဲ့ timestamp" },
        { en: "Alphabetical order", my: "အက္ခရာစဉ်" },
        {
          en: "A sequence number per chat, assigned by the server",
          my: "Server ပေးတဲ့ chat တစ်ခုချင်းရဲ့ sequence number",
        },
      ],
      answer: 3,
      why: {
        en: "One increasing sequence per chat gives a single order, and lets clients fetch everything after the last one they saw.",
        my: "Chat တစ်ခုကို တက်သွားတဲ့ sequence တစ်ခုက အစဉ် တစ်ခုတည်း ပေးပြီး client တွေကို မြင်ခဲ့တဲ့ နောက်ဆုံးဟာ နောက်က အားလုံးကို ယူနိုင်စေတယ်။",
      },
    },
    {
      prompt: {
        en: "Bob's phone is off. How does Alice's message still reach him?",
        my: "Bob ရဲ့ ဖုန်း ပိတ်ထားတယ်။ Alice ရဲ့ message က သူ့ဆီ ဘယ်လို ရောက်မလဲ?",
      },
      choices: [
        { en: "Alice must resend later", my: "Alice က နောက်မှ ပြန်ပို့ရမယ်" },
        { en: "It's lost", my: "ပျောက်သွားတယ်" },
        {
          en: "It's stored first; a push notification hints, and Bob's app syncs on reconnect",
          my: "အရင် သိမ်းထားတယ်၊ push notification က hint ပေးပြီး Bob ရဲ့ app က ပြန်ချိတ်ရင် sync",
        },
        {
          en: "The gateway holds it in memory for a week",
          my: "Gateway က memory ထဲ တစ်ပတ် ကိုင်ထား",
        },
      ],
      answer: 2,
      why: {
        en: "Storage is the source of truth; the notification only tells Bob there's something to fetch.",
        my: "Storage က အမှန်တရား source ပဲ၊ notification က ယူစရာ ရှိတယ် ဆိုတာကိုပဲ Bob ကို ပြောတယ်။",
      },
    },
  ],
} satisfies LessonInput;
