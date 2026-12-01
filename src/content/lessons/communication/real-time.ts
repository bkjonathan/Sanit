import type { LessonInput } from "@/lib/content/schema";

/**
 * Real-time Updates: a live football-scores and chat app. Polling, long
 * polling, server-sent events and WebSockets; connections pinned to servers
 * and a pub/sub backplane; the cost of many open connections; reconnect
 * storms and missed messages; and choosing.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(delay: number, rps: number, conns: number): Metrics {
  return [
    {
      id: "delay",
      value: delay,
      unit: "ms",
      health: delay <= 200 ? "ok" : delay <= 1000 ? "warn" : "bad",
    },
    {
      id: "throughput",
      value: rps,
      unit: "req/s",
      health: rps <= 2000 ? "ok" : rps <= 10000 ? "warn" : "bad",
    },
    { id: "conns", value: conns },
  ];
}

const servers = ["client", "users", "app", "app2"] as const;
const crowd = { users: 50000 };

export default {
  slug: "real-time",
  section: "communication",
  order: 4,
  minutes: 12,
  level: "intermediate",
  title: { en: "Real-time Updates", my: "Real-time Update များ" },
  summary: {
    en: "Get news to users' screens the moment it happens. Polling, long polling, server-sent events and WebSockets, and what it takes to hold 50,000 connections open.",
    my: "သတင်းကို ဖြစ်တဲ့ချိန်မှာပဲ user screen ဆီ ရောက်အောင် လုပ်မယ်။ Polling၊ long polling၊ server-sent event နဲ့ WebSocket၊ connection ၅၀,၀၀၀ ကို ဖွင့်ထားဖို့ ဘာလိုလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Polling and long polling",
      my: "Polling နဲ့ long polling",
    },
    {
      unlockAtStep: 4,
      en: "Server-sent events and WebSockets",
      my: "Server-sent event နဲ့ WebSocket",
    },
    {
      unlockAtStep: 6,
      en: "A pub/sub backplane across servers",
      my: "Server တွေကြား pub/sub backplane",
    },
    {
      unlockAtStep: 8,
      en: "Reconnects and missed messages",
      my: "Reconnect နဲ့ လွတ်သွားတဲ့ message",
    },
    {
      unlockAtStep: 9,
      en: "Choosing a technique",
      my: "နည်းလမ်း ရွေးခြင်း",
    },
  ],
  scene: {
    nodes: ["client", "users", "app", "app2", "cache"],
    layout: {
      client: { x: 85, y: 325 },
      users: { x: 520, y: 320 },
      app: { x: 220, y: 185 },
      app2: { x: 430, y: 185 },
      cache: { x: 325, y: 65 },
    },
    panel: "top-left",
    names: {
      client: { en: "User A", my: "User A" },
      users: { en: "Other fans", my: "တခြား ပရိသတ်" },
      app: { en: "Server 1", my: "Server 1" },
      app2: { en: "Server 2", my: "Server 2" },
      cache: { en: "Pub/sub", my: "Pub/sub" },
    },
    legend: {
      notfound: { en: "nothing new", my: "အသစ် မရှိ" },
      response: { en: "update", my: "update" },
      fill: { en: "chat message", my: "chat message" },
      handshake: { en: "reconnect", my: "reconnect" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Asking again and again", my: "ထပ်ခါထပ်ခါ မေး" },
      short: { en: "Polling", my: "Polling" },
      metrics: tiles(1000, 25000, 0),
      sceneState: { visible: [...servers], mode: "polling", extras: crowd },
      tags: [
        {
          anchor: "app2",
          tone: "bad",
          en: "85% of answers: nothing new",
          my: "အဖြေရဲ့ 85%: အသစ် မရှိ",
        },
      ],
      body: {
        en: [
          'A football app shows live scores and a match chat. The simplest approach: every client asks "anything new?" every **2 seconds**. With 50,000 fans watching, that\'s **25,000 requests a second**, and 85% of the answers are "no".',
          "It's also slow to feel: a goal can wait up to 2 seconds before a client's next poll notices it, a second on average. Poll faster and the load goes up; poll slower and the news arrives later.",
        ],
        my: [
          'ဘောလုံး app တစ်ခုက live ရလဒ်နဲ့ ပွဲ chat ကို ပြတယ်။ အရိုးရှင်းဆုံးနည်း — client တိုင်းက **၂ စက္ကန့်** တိုင်း "အသစ်ရှိလား?" လို့ မေးတယ်။ ပရိသတ် ၅၀,၀၀၀ ကြည့်နေရင် **တစ်စက္ကန့် request ၂၅,၀၀၀**၊ အဖြေရဲ့ 85% က "မရှိဘူး"။',
          "ခံစားရတာလည်း နှေးတယ် — goal တစ်ခုက client ရဲ့ နောက် poll သိတဲ့အထိ ၂ စက္ကန့်အထိ စောင့်ရနိုင်တယ်၊ ပျမ်းမျှ တစ်စက္ကန့်။ ပိုမြန်မြန် poll ရင် load တက်တယ်၊ ပိုနှေးနှေး poll ရင် သတင်း နောက်ကျတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Polling is fine when updates are rare and a delay is acceptable, like checking an export's status every 10 seconds. It's simple and works everywhere.",
        my: "Update ရှားပြီး နောက်ကျတာ လက်ခံနိုင်ရင် polling က အဆင်ပြေတယ် — export status ကို ၁၀ စက္ကန့်တိုင်း စစ်တာမျိုး။ ရိုးရှင်းပြီး နေရာတိုင်း အလုပ်လုပ်တယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Long polling", my: "Long polling" },
      short: { en: "Long poll", my: "Long poll" },
      metrics: tiles(100, 1700, 50000),
      sceneState: { visible: [...servers], mode: "longpoll", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "holds the request until news",
          my: "သတင်းရတဲ့အထိ request ကို ကိုင်ထား",
        },
      ],
      body: {
        en: [
          "Long polling keeps the same request but changes the answer. The server **holds** the request open until something happens, or 30 seconds pass, then responds. The client immediately asks again.",
          "News now arrives within about 100 ms, and requests drop to one per update per client. But every waiting client ties up an open connection on the server, and each update still costs a full request and response.",
        ],
        my: [
          "Long polling က request တူတူကို ထားပေမဲ့ အဖြေကို ပြောင်းတယ်။ Server က တစ်ခုခု ဖြစ်တဲ့အထိ ဒါမှမဟုတ် စက္ကန့် ၃၀ ကျော်တဲ့အထိ request ကို **ဖွင့်ကိုင်ထား** ပြီးမှ ဖြေတယ်။ Client က ချက်ချင်း ထပ်မေးတယ်။",
          "အခု သတင်းက 100 ms လောက်အတွင်း ရောက်တယ်၊ request တွေက client တစ်ယောက် update တစ်ခုကို တစ်ခုစီပဲ ကျသွားတယ်။ ဒါပေမဲ့ စောင့်နေတဲ့ client တိုင်းက server ပေါ်မှာ ဖွင့်ထားတဲ့ connection တစ်ခု ယူထားတယ်၊ update တိုင်း request နဲ့ response အပြည့် ကုန်တုန်းပဲ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Proxies and load balancers often cut idle requests after 30 to 60 seconds. Keep the hold shorter than their timeout.",
        my: "Proxy နဲ့ load balancer တွေက idle request တွေကို စက္ကန့် ၃၀ ကနေ ၆၀ ကြာရင် ဖြတ်လေ့ရှိတယ်။ ကိုင်ထားတဲ့ အချိန်ကို သူတို့ timeout ထက် တိုအောင် ထားပါ။",
      },
      changes: [
        {
          sign: "~",
          en: "Poll every 2 s → hold until news",
          my: "၂ s တိုင်း poll → သတင်းရတဲ့အထိ ကိုင်",
        },
      ],
    },
    {
      kind: "solution",
      title: { en: "Server-sent events", my: "Server-sent event" },
      short: { en: "SSE", my: "SSE" },
      metrics: tiles(50, 50, 50000),
      sceneState: { visible: [...servers], mode: "sse", extras: crowd },
      panel: {
        title: { en: "text/event-stream", my: "text/event-stream" },
        lines: [
          { en: "id: 1041" },
          { en: 'data: {"goal":"YGN United","min":67}' },
          { en: "id: 1042", highlight: true },
        ],
      },
      body: {
        en: [
          "**Server-sent events** (SSE) keep one HTTP response open and stream events down it, one after another, for as long as the client is watching. No new request per update: the server just **writes**.",
          "SSE is plain HTTP, works through most proxies, and browsers reconnect automatically. It's one-way, server to client, which is exactly what scores, notifications and dashboards need.",
        ],
        my: [
          "**Server-sent event** (SSE) က HTTP response တစ်ခုကို ဖွင့်ထားပြီး client ကြည့်နေသရွေ့ event တွေကို တစ်ခုပြီးတစ်ခု အဲ့ဒီကနေ stream လုပ်တယ်။ Update တိုင်း request အသစ် မလိုဘူး — server က **ရေးရုံ** ပဲ။",
          "SSE က ရိုးရိုး HTTP ပဲ၊ proxy အများစုကို ဖြတ်လို့ရတယ်၊ browser တွေက အလိုလို reconnect လုပ်တယ်။ တစ်လမ်းသွားပဲ — server ကနေ client — ရလဒ်၊ notification နဲ့ dashboard လိုတာ အတိအကျပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Most real-time features only need to push from server to client. Reach for SSE before WebSockets.",
        my: "Real-time feature အများစုက server ကနေ client ကိုပဲ push လုပ်ဖို့ လိုတယ်။ WebSocket မတိုင်ခင် SSE ကို အရင် သုံးကြည့်ပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "One open stream per client",
          my: "Client တစ်ယောက် stream တစ်ခု",
        },
      ],
    },
    {
      kind: "solution",
      title: { en: "WebSockets", my: "WebSocket" },
      short: { en: "WebSocket", my: "WebSocket" },
      metrics: tiles(50, 50, 50000),
      sceneState: { visible: [...servers], mode: "websocket", extras: crowd },
      tags: [
        {
          anchor: "client",
          tone: "good",
          en: "sends and receives on one socket",
          my: "socket တစ်ခုတည်းမှာ ပို့ရော ရရော",
        },
      ],
      body: {
        en: [
          "The match chat needs messages **both ways**, often and small. A **WebSocket** starts as an HTTP request, upgrades, and becomes a long-lived two-way channel: either side can send a message at any time with only a few bytes of overhead.",
          "That fits chat, multiplayer games and collaborative editing. The cost: it's no longer plain HTTP, so caching, some proxies and your usual request logging don't apply, and you design your own message protocol on top.",
        ],
        my: [
          "ပွဲ chat မှာ message တွေ **နှစ်လမ်းသွား**၊ ခဏခဏ၊ သေးသေးလေးတွေ လိုတယ်။ **WebSocket** က HTTP request အဖြစ် စ၊ upgrade လုပ်ပြီး ကြာကြာ ဖွင့်ထားတဲ့ နှစ်လမ်းသွား channel ဖြစ်သွားတယ် — ဘယ်ဘက်ကမဆို ဘယ်အချိန်မဆို byte အနည်းငယ်ပဲ ပိုကုန်ပြီး message ပို့နိုင်တယ်။",
          "Chat၊ multiplayer game နဲ့ အတူ ပြင်တဲ့ editor တွေနဲ့ ကိုက်တယ်။ ပေးရတာ — ရိုးရိုး HTTP မဟုတ်တော့တော့ caching၊ proxy တချို့ နဲ့ ပုံမှန် request logging မသက်ဆိုင်တော့ဘူး၊ အပေါ်မှာ ကိုယ်ပိုင် message protocol ကို design လုပ်ရတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Send heartbeats (ping/pong) every 20–30 seconds. Without them, a silently dead connection looks open for minutes.",
        my: "စက္ကန့် ၂၀–၃၀ တိုင်း heartbeat (ping/pong) ပို့ပါ။ မပို့ရင် တိတ်တိတ်လေး သေနေတဲ့ connection က မိနစ်ပိုင်းကြာ ဖွင့်နေသလို ပေါ်နေမယ်။",
      },
    },
    {
      kind: "problem",
      title: {
        en: "Connections live on one server",
        my: "Connection က server တစ်လုံးပေါ်မှာ နေ",
      },
      short: { en: "Pinned", my: "ချိတ်မိ" },
      metrics: tiles(50, 50, 50000),
      sceneState: { visible: [...servers], mode: "websocket", extras: crowd },
      tags: [
        {
          anchor: "app2",
          tone: "bad",
          en: "never hears User A's message",
          my: "User A ရဲ့ message ကို ဘယ်တော့မှ မကြား",
        },
      ],
      body: {
        en: [
          "50,000 connections need several servers. User A's socket is open to **server 1**; most fans are connected to **server 2**. When A sends a chat message, server 1 receives it, but the fans who should see it are on a different machine.",
          "Unlike a normal request, a socket can't be balanced afresh each time. It **stays** on the server it connected to, so every server must somehow learn about every message.",
        ],
        my: [
          "Connection ၅၀,၀၀၀ အတွက် server အများကြီး လိုတယ်။ User A ရဲ့ socket က **server 1** ကို ဖွင့်ထားတယ်၊ ပရိသတ် အများစုက **server 2** နဲ့ ချိတ်ထားတယ်။ A က chat message ပို့ရင် server 1 ရတယ်၊ ဒါပေမဲ့ မြင်ရမယ့် ပရိသတ်တွေက တခြားစက်မှာ ရှိနေတယ်။",
          "ရိုးရိုး request နဲ့ မတူဘဲ socket တစ်ခုကို အကြိမ်တိုင်း အသစ် balance လုပ်လို့ မရဘူး။ ချိတ်ခဲ့တဲ့ server မှာပဲ **နေ** တယ်၊ ဒါကြောင့် server တိုင်းက message တိုင်းအကြောင်း တစ်နည်းနည်းနဲ့ သိရမယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Real-time servers are stateful by nature: they hold connections. Keep everything else about them stateless.",
        my: "Real-time server တွေက မွေးရာပါ stateful — connection တွေကို ကိုင်ထားတယ်။ ကျန်တဲ့ အရာအားလုံးကိုတော့ stateless ထားပါ။",
      },
    },
    {
      kind: "solution",
      title: { en: "A pub/sub backplane", my: "Pub/sub backplane" },
      short: { en: "Backplane", my: "Backplane" },
      metrics: tiles(60, 50, 50000),
      sceneState: {
        visible: [...servers, "cache"],
        mode: "backplane",
        extras: crowd,
      },
      tags: [
        {
          anchor: "cache",
          tone: "good",
          en: "channel: match-412",
          my: "channel: match-412",
        },
      ],
      body: {
        en: [
          "Connect the servers through a **pub/sub backplane**, such as Redis pub/sub or NATS. Every server subscribes to the channels its clients care about, like match-412. When server 1 receives A's message, it **publishes** it; every subscribed server receives it and forwards it to its own sockets.",
          "Servers stay unaware of each other, and you can add more of them freely. The backplane adds about 10 ms.",
        ],
        my: [
          "Server တွေကို Redis pub/sub ဒါမှမဟုတ် NATS လို **pub/sub backplane** နဲ့ ချိတ်ပါ။ Server တိုင်းက ကိုယ့် client တွေ ဂရုစိုက်တဲ့ channel (match-412 လို) ကို subscribe လုပ်တယ်။ Server 1 က A ရဲ့ message ရရင် **publish** လုပ်တယ်၊ subscribe လုပ်ထားတဲ့ server တိုင်း ရပြီး ကိုယ့် socket တွေဆီ ဆက်ပို့တယ်။",
          "Server တွေ အချင်းချင်း မသိဘဲ နေနိုင်ပြီး လွတ်လွတ်လပ်လပ် ထပ်ထည့်နိုင်တယ်။ Backplane က 10 ms လောက် ထပ်တိုးတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Managed services (Pusher, Ably, AWS AppSync, Firebase) run the connections and the backplane for you, which is often the right call.",
        my: "Managed service တွေ (Pusher၊ Ably၊ AWS AppSync၊ Firebase) က connection နဲ့ backplane ကို ကိုယ့်အစား run ပေးတယ်၊ များသောအားဖြင့် မှန်တဲ့ ရွေးချယ်မှုပဲ။",
      },
      changes: [
        { sign: "+", en: "Pub/sub backplane", my: "Pub/sub backplane" },
      ],
    },
    {
      kind: "tradeoff",
      title: {
        en: "Many open connections",
        my: "ဖွင့်ထားတဲ့ connection အများကြီး",
      },
      short: { en: "Capacity", my: "Capacity" },
      metrics: tiles(60, 50, 50000),
      sceneState: {
        visible: [...servers, "cache"],
        mode: "backplane",
        extras: crowd,
      },
      panel: {
        title: { en: "PER SERVER", my: "SERVER တစ်လုံးကို" },
        lines: [
          {
            en: "~20 KB memory per idle socket",
            my: "idle socket တစ်ခု memory ~20 KB",
          },
          { en: "50,000 sockets ≈ 1 GB", my: "socket ၅၀,၀၀၀ ≈ 1 GB" },
          { en: "raise the open-file limit", my: "open-file limit ကို မြှင့်" },
          {
            en: "goal at 67': 50,000 sends at once",
            my: "၆၇ မိနစ် goal: တစ်ပြိုင်နက် ပို့ ၅၀,၀၀၀",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Idle connections are cheap but not free: memory, a file descriptor each, and heartbeats. The real test is a **burst**: a goal makes every server send to every one of its sockets in the same second. Size servers for that fan-out moment, not the quiet average.",
          "Load balancers must allow connection upgrades and long-lived connections, and you balance by **connections**, not requests, because one socket can last for hours.",
        ],
        my: [
          "Idle connection တွေက ဈေးပေါ်ပေမဲ့ အလကား မဟုတ်ဘူး — memory၊ တစ်ခုချင်း file descriptor တစ်ခု၊ heartbeat။ တကယ့် စမ်းသပ်မှုက **burst** ပဲ — goal တစ်ခုက server တိုင်းကို ကိုယ့် socket တိုင်းဆီ တစ်စက္ကန့်တည်းမှာ ပို့ခိုင်းတယ်။ Server တွေကို တိတ်ဆိတ်တဲ့ ပျမ်းမျှအတွက် မဟုတ်ဘဲ အဲ့ fan-out အခိုက်အတန့်အတွက် size လုပ်ပါ။",
          "Load balancer တွေက connection upgrade နဲ့ ကြာကြာဖွင့်ထားတဲ့ connection တွေကို ခွင့်ပြုရမယ်၊ socket တစ်ခုက နာရီချီ ကြာနိုင်တော့ request အလိုက် မဟုတ်ဘဲ **connection** အလိုက် balance လုပ်ရမယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Separate real-time servers from your API servers, so a burst of socket traffic never slows ordinary requests.",
        my: "Real-time server တွေကို API server တွေနဲ့ ခွဲထားပါ၊ ဒါမှ socket traffic burst တစ်ခုက ရိုးရိုး request တွေကို ဘယ်တော့မှ မနှေးစေမယ်။",
      },
    },
    {
      kind: "problem",
      title: {
        en: "Everyone reconnects at once",
        my: "လူတိုင်း တစ်ပြိုင်နက် reconnect",
      },
      short: { en: "Reconnects", my: "Reconnect" },
      metrics: tiles(50, 18000, 50000),
      sceneState: { visible: [...servers], mode: "reconnect", extras: crowd },
      tags: [
        {
          anchor: "app2",
          tone: "bad",
          en: "deploy: 40,000 handshakes",
          my: "deploy: handshake ၄၀,၀၀၀",
        },
      ],
      body: {
        en: [
          "Deploying server 2 closes 40,000 sockets at once, and all those clients reconnect **in the same second**, along with TLS handshakes and auth checks. That stampede can knock over the servers that are still running.",
          "Clients should wait a **random** short delay before reconnecting (jitter), and back off further if the reconnect fails. Deploys should drain servers gradually, closing connections in batches.",
        ],
        my: [
          "Server 2 ကို deploy လုပ်တာက socket ၄၀,၀၀၀ ကို တစ်ပြိုင်နက် ပိတ်လိုက်တယ်၊ အဲ့ client အားလုံး TLS handshake နဲ့ auth စစ်တာတွေနဲ့အတူ **တစ်စက္ကန့်တည်းမှာ** reconnect လုပ်ကြတယ်။ အဲ့ stampede က ဆက် run နေတဲ့ server တွေကိုတောင် လဲကျစေနိုင်တယ်။",
          "Client တွေက reconnect မလုပ်ခင် **random** delay ခဏ (jitter) စောင့်သင့်တယ်၊ reconnect fail ရင် ပိုပြီး backoff လုပ်သင့်တယ်။ Deploy တွေက server တွေကို တဖြည်းဖြည်း drain လုပ်ပြီး connection တွေကို အစုလိုက် ပိတ်သင့်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Any client behaviour that's triggered at the same moment for everyone needs randomness, or it becomes a self-inflicted attack.",
        my: "လူတိုင်းအတွက် တစ်ချိန်တည်းမှာ ဖြစ်ပေါ်တဲ့ client behaviour မှန်သမျှ random လိုတယ်၊ မဟုတ်ရင် ကိုယ့်ကိုယ်ကို တိုက်ခိုက်သလို ဖြစ်သွားမယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Don't lose messages", my: "Message မပျောက်စေနဲ့" },
      short: { en: "Resume", my: "ပြန်ဆက်" },
      metrics: tiles(50, 50, 50000),
      sceneState: { visible: [...servers], mode: "sse", extras: crowd },
      panel: {
        title: { en: "RESUME AFTER RECONNECT", my: "RECONNECT ပြီး ပြန်ဆက်" },
        lines: [
          { en: "client: Last-Event-ID: 1041" },
          {
            en: "server: replay 1042, 1043 from log",
            my: "server: log ကနေ 1042, 1043 replay",
          },
          {
            en: "then continue live",
            my: "ပြီးရင် live ဆက်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "While a client was reconnecting, a goal happened. Pushes are fire-and-forget, so that update is simply **missed**. Give every event a sequence number. On reconnect the client says the last one it saw (SSE does this with Last-Event-ID), and the server **replays** what came after from a short-lived log.",
          "For anything that must never be missed, like a bank alert, treat the real-time channel as a fast hint, and keep the authoritative data in a store the app can re-read.",
        ],
        my: [
          "Client reconnect လုပ်နေတုန်း goal တစ်ခု ဖြစ်သွားတယ်။ Push တွေက ပို့ပြီးရင် မေ့လိုက်တာမို့ အဲ့ update က ဒီအတိုင်း **လွတ်သွား** တယ်။ Event တိုင်းကို sequence နံပါတ် ပေးပါ။ Reconnect လုပ်တဲ့အခါ client က နောက်ဆုံး မြင်ခဲ့တာကို ပြောတယ် (SSE က Last-Event-ID နဲ့ လုပ်တယ်)၊ server က အဲ့နောက်က ဟာတွေကို သက်တမ်းတို log ကနေ **replay** လုပ်တယ်။",
          "ဘယ်တော့မှ မလွတ်ရမယ့် အရာ (bank alert လို) အတွက် real-time channel ကို မြန်တဲ့ အရိပ်အမြွက် အဖြစ်ပဲ သဘောထားပြီး အာဏာပိုင် data ကို app ပြန်ဖတ်လို့ရတဲ့ store မှာ ထားပါ။",
        ],
      },
      callout: {
        kind: "good",
        en: "For phones that are closed or offline, use push notifications (APNs, FCM): the operating system delivers them, not your socket.",
        my: "ပိတ်ထားတဲ့ ဒါမှမဟုတ် offline ဖုန်းတွေအတွက် push notification (APNs၊ FCM) သုံးပါ — ကိုယ့် socket မဟုတ်ဘဲ OS က ပို့ပေးတယ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "Real-time updates", my: "Real-time update များ" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(60, 50, 50000),
      sceneState: {
        visible: [...servers, "cache"],
        mode: "backplane",
        extras: crowd,
      },
      body: {
        en: [
          "From asking to being told:",
          {
            list: [
              "**Polling** is simple but slow and wasteful; **long polling** holds each request until there's news.",
              "**Server-sent events** stream updates server to client over plain HTTP: the default for feeds and notifications.",
              "**WebSockets** carry messages both ways: chat, games, collaboration.",
              "Connections pin clients to servers; a **pub/sub backplane** spreads messages to every server.",
              "Plan for bursts, reconnect with **jitter**, and **resume** from the last event ID so nothing is missed.",
            ],
          },
        ],
        my: [
          "မေးနေရာကနေ ပြောပြခံရတဲ့ဆီ —",
          {
            list: [
              "**Polling** က ရိုးရှင်းပေမဲ့ နှေးပြီး ဖြုန်းတီးတယ်၊ **long polling** က request တစ်ခုချင်းကို သတင်းရတဲ့အထိ ကိုင်ထားတယ်။",
              "**Server-sent event** က ရိုးရိုး HTTP ပေါ်မှာ server ကနေ client ကို update တွေ stream လုပ်တယ် — feed နဲ့ notification အတွက် default။",
              "**WebSocket** က message တွေကို နှစ်လမ်းသွား သယ်တယ် — chat၊ game၊ အတူတကွ လုပ်ငန်း။",
              "Connection တွေက client ကို server နဲ့ ချိတ်ထားတယ်၊ **pub/sub backplane** က message တွေကို server တိုင်းဆီ ဖြန့်တယ်။",
              "Burst အတွက် စီစဉ်၊ **jitter** နဲ့ reconnect လုပ်၊ ဘာမှ မလွတ်အောင် နောက်ဆုံး event ID ကနေ **ပြန်ဆက်**။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next section: Reliability. It starts with Redundancy & Failover: keeping the whole system up when parts of it fail.",
        my: "နောက် section — ယုံကြည်စိတ်ချရမှု။ Redundancy & Failover နဲ့ စမယ် — အစိတ်အပိုင်းတွေ fail နေတုန်း system တစ်ခုလုံးကို ဆက်တက်နေအောင် ထားနည်း။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A live scoreboard only needs updates from server to browser. What's the simplest good choice?",
        my: "Live scoreboard က server ကနေ browser ဆီ update ပဲ လိုတယ်။ အရိုးရှင်းဆုံး ရွေးချယ်မှု ကောင်း ဘာလဲ?",
      },
      choices: [
        { en: "A WebSocket per score", my: "Score တစ်ခုကို WebSocket တစ်ခု" },
        { en: "Polling every 100 ms", my: "100 ms တိုင်း polling" },
        { en: "Email", my: "Email" },
        { en: "Server-sent events", my: "Server-sent events" },
      ],
      answer: 3,
      why: {
        en: "SSE streams one way over plain HTTP, with built-in reconnect. Save WebSockets for two-way traffic.",
        my: "SSE က သာမန် HTTP ပေါ်မှာ တစ်လမ်းသွား stream လုပ်ပြီး reconnect ပါပြီးသား။ WebSocket ကို နှစ်လမ်းသွား traffic အတွက် ချန်ထားပါ။",
      },
    },
    {
      prompt: {
        en: "Alice is connected to server A and Bob to server B. How does Alice's message reach Bob?",
        my: "Alice က server A မှာ၊ Bob က server B မှာ ချိတ်ထားတယ်။ Alice ရဲ့ message က Bob ဆီ ဘယ်လို ရောက်လဲ?",
      },
      choices: [
        { en: "Via DNS", my: "DNS ကနေ" },
        { en: "It can't", my: "မရောက်နိုင်" },
        { en: "Bob polls server A", my: "Bob က server A ကို poll" },
        {
          en: "Through a pub/sub backplane that every server listens to",
          my: "Server တိုင်း နားထောင်တဲ့ pub/sub backplane ကနေ",
        },
      ],
      answer: 3,
      why: {
        en: "Connections pin clients to servers, so servers share messages through a backplane and deliver locally.",
        my: "Connection တွေက client ကို server နဲ့ ချည်ထားတော့ server တွေက backplane ကနေ message မျှပြီး ကိုယ့်ဆီမှာ ပို့တယ်။",
      },
    },
    {
      prompt: {
        en: "A server restarts and 50,000 clients reconnect. How do you avoid a stampede and missed messages?",
        my: "Server restart ဖြစ်ပြီး client 50,000 ပြန်ချိတ်တယ်။ Stampede နဲ့ message လွတ်တာကို ဘယ်လို ရှောင်မလဲ?",
      },
      choices: [
        { en: "Reconnect all at once", my: "အားလုံး တစ်ပြိုင်နက် ပြန်ချိတ်" },
        {
          en: "Reconnect with jitter and resume from the last event ID",
          my: "Jitter နဲ့ ပြန်ချိတ်ပြီး နောက်ဆုံး event ID ကနေ ဆက်",
        },
        { en: "Never reconnect", my: "ဘယ်တော့မှ မချိတ်" },
        { en: "Reload the page", my: "Page ကို reload" },
      ],
      answer: 1,
      why: {
        en: "Random delays spread the reconnects; the last event ID lets the server send what each client missed.",
        my: "Random delay တွေက ပြန်ချိတ်တာကို ဖြန့်ပေးတယ်၊ နောက်ဆုံး event ID က client တစ်ခုချင်း လွတ်သွားတာကို server က ပို့နိုင်စေတယ်။",
      },
    },
  ],
} satisfies LessonInput;
