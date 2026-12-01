import type { LessonInput } from "@/lib/content/schema";

/**
 * REST, RPC & GraphQL: a food-ordering app's home screen needs data from
 * three services. REST and its round trips, GraphQL and its costs, gRPC
 * between services, versioning, idempotent retries, and choosing.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(trips: number, kb: number, ready: number): Metrics {
  return [
    {
      id: "longTrips",
      value: trips,
      health: trips <= 1 ? "ok" : trips <= 2 ? "warn" : "bad",
    },
    {
      id: "payload",
      value: kb,
      unit: "KB",
      health: kb <= 30 ? "ok" : kb <= 100 ? "warn" : "bad",
    },
    {
      id: "pageLoad",
      value: ready,
      unit: "ms",
      health: ready <= 800 ? "ok" : ready <= 1600 ? "warn" : "bad",
    },
  ];
}

const all = ["client", "app", "svc", "svc2", "svc3"] as const;

export default {
  slug: "rest-rpc-graphql",
  section: "communication",
  order: 1,
  minutes: 12,
  level: "beginner",
  title: { en: "REST, RPC & GraphQL", my: "REST၊ RPC နှင့် GraphQL" },
  summary: {
    en: "Three ways for clients and services to ask each other for data. What each is good at, what each costs, and how to keep calls safe to retry.",
    my: "Client နဲ့ service တွေ တစ်ခုကို တစ်ခု data တောင်းဖို့ နည်းလမ်း သုံးမျိုး။ တစ်ခုချင်း ဘာမှာ တော်လဲ၊ ဘာကုန်ကျလဲ၊ call တွေကို retry လုပ်လို့ လုံခြုံအောင် ဘယ်လို ထားမလဲ။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "What makes an API RESTful",
      my: "API တစ်ခုကို RESTful ဖြစ်စေတာ ဘာလဲ",
    },
    {
      unlockAtStep: 4,
      en: "How GraphQL fetches a whole screen at once",
      my: "GraphQL က screen တစ်ခုလုံးကို တစ်ခါတည်း ဘယ်လို ယူလဲ",
    },
    {
      unlockAtStep: 6,
      en: "RPC between services",
      my: "Service တွေကြား RPC",
    },
    {
      unlockAtStep: 7,
      en: "Changing an API without breaking clients",
      my: "Client တွေ မပျက်အောင် API ပြောင်းနည်း",
    },
    {
      unlockAtStep: 8,
      en: "Idempotency keys for safe retries",
      my: "လုံခြုံတဲ့ retry အတွက် idempotency key",
    },
  ],
  scene: {
    nodes: ["client", "app", "svc", "svc2", "svc3"],
    layout: {
      client: { x: 85, y: 330 },
      app: { x: 255, y: 210 },
      svc: { x: 470, y: 90 },
      svc2: { x: 530, y: 215 },
      svc3: { x: 470, y: 340 },
    },
    panel: "top-left",
    names: {
      client: { en: "Mobile app", my: "Mobile app" },
      app: { en: "API", my: "API" },
      svc: { en: "Users", my: "Users" },
      svc2: { en: "Orders", my: "Orders" },
      svc3: { en: "Restaurants", my: "Restaurants" },
    },
    legend: {
      fill: { en: "POST (create)", my: "POST (ဖန်တီး)" },
      handshake: { en: "duplicate ignored", my: "ထပ်နေလို့ လျစ်လျူရှု" },
      error: { en: "answer lost", my: "အဖြေ ပျောက်" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "One screen, three calls", my: "Screen တစ်ခု၊ call သုံးခု" },
      short: { en: "Chatty", my: "Call များ" },
      metrics: tiles(3, 180, 2400),
      sceneState: { visible: [...all], mode: "restmany" },
      tags: [
        {
          anchor: "client",
          tone: "bad",
          en: "3 × 700 ms on 4G",
          my: "4G မှာ 3 × 700 ms",
        },
      ],
      body: {
        en: [
          "A food-ordering app's home screen shows the user's name, their last orders, and nearby restaurants. The API offers one endpoint per thing: /users/42, /users/42/orders and /restaurants?near=…. The app calls them **one after another**, because each needs data from the one before.",
          "On a phone network each round trip costs about 700 ms, so the screen takes **2.4 seconds**. And each endpoint returns everything it knows: 40 user fields, full order details, every restaurant photo URL. That's 180 KB for a screen that shows 14 KB of it.",
        ],
        my: [
          "အစားအသောက် မှာတဲ့ app ရဲ့ home screen က user နာမည်၊ နောက်ဆုံး order တွေနဲ့ အနီးက ဆိုင်တွေကို ပြတယ်။ API က အရာတစ်ခုစီအတွက် endpoint တစ်ခုစီ ပေးတယ် — /users/42၊ /users/42/orders နဲ့ /restaurants?near=…။ App က အဲ့ဒါတွေကို **တစ်ခုပြီးမှ တစ်ခု** ခေါ်တယ်၊ တစ်ခုချင်းက ရှေ့ကဟာရဲ့ data လိုလို့ပဲ။",
          "ဖုန်း network ပေါ်မှာ round trip တစ်ခု 700 ms လောက် ကုန်တော့ screen က **၂.၄ စက္ကန့်** ကြာတယ်။ Endpoint တစ်ခုချင်းက သိသမျှ အကုန် ပြန်ပေးတယ် — user field ၄၀၊ order အသေးစိတ် အပြည့်၊ ဆိုင်တိုင်းရဲ့ ဓာတ်ပုံ URL။ 14 KB ပဲ ပြတဲ့ screen အတွက် 180 KB။",
        ],
      },
      callout: {
        kind: "key",
        en: "On mobile, the number of round trips matters more than the size of each one. Design screens around as few calls as possible.",
        my: "Mobile မှာ round trip တစ်ခုချင်းရဲ့ size ထက် အရေအတွက်က ပိုအရေးကြီးတယ်။ Screen တွေကို call အနည်းဆုံးနဲ့ design လုပ်ပါ။",
      },
    },
    {
      kind: "insight",
      title: { en: "What REST is", my: "REST ဆိုတာ ဘာလဲ" },
      short: { en: "REST", my: "REST" },
      metrics: tiles(3, 180, 2400),
      sceneState: { visible: [...all], mode: "restmany" },
      panel: {
        title: { en: "REST", my: "REST" },
        lines: [
          { en: "GET    /orders/918   read", my: "GET    /orders/918   ဖတ်" },
          {
            en: "POST   /orders       create",
            my: "POST   /orders       ဖန်တီး",
          },
          {
            en: "PUT    /orders/918   replace",
            my: "PUT    /orders/918   အစားထိုး",
          },
          { en: "DELETE /orders/918   remove", my: "DELETE /orders/918   ဖျက်" },
          {
            en: "200 ok · 404 missing · 503 retry later",
            my: "200 ok · 404 မရှိ · 503 နောက်မှ retry",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**REST** models an API as **resources** at URLs, changed with standard HTTP verbs, answered with standard status codes. Anyone who knows HTTP can guess how it works, any tool can call it, and GET responses can be cached by browsers and CDNs for free.",
          "That simplicity is why most public APIs are REST. Its weakness is the shape: the server decides what each resource returns, and the client assembles screens from several of them.",
        ],
        my: [
          "**REST** က API ကို URL တွေမှာ ရှိတဲ့ **resource** တွေ အဖြစ် ပုံဖော်တယ်၊ စံ HTTP verb တွေနဲ့ ပြောင်းပြီး စံ status code တွေနဲ့ ဖြေတယ်။ HTTP သိတဲ့ ဘယ်သူမဆို ဘယ်လို အလုပ်လုပ်လဲ ခန့်မှန်းနိုင်တယ်၊ ဘယ် tool ကမဆို ခေါ်နိုင်တယ်၊ GET response တွေကို browser နဲ့ CDN တွေက အလကား cache လုပ်ပေးနိုင်တယ်။",
          "Public API အများစု REST ဖြစ်တာ ဒီရိုးရှင်းမှုကြောင့်ပဲ။ သူ့အားနည်းချက်က ပုံစံပဲ — resource တစ်ခုချင်း ဘာပြန်ပေးမလဲ server က ဆုံးဖြတ်တယ်၊ client က အဲ့ဒါ အများကြီးကနေ screen တွေကို စုဆောင်းရတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: 'Use status codes honestly. A 200 with {"error": …} inside breaks every retry, cache and monitor that trusts HTTP.',
        my: 'Status code ကို ရိုးရိုးသားသား သုံးပါ။ ထဲမှာ {"error": …} ပါတဲ့ 200 က HTTP ကို ယုံတဲ့ retry၊ cache၊ monitor တိုင်းကို ပျက်စေတယ်။',
      },
    },
    {
      kind: "technique",
      title: {
        en: "Fix REST first: shape the endpoints",
        my: "REST ကို အရင်ပြင် — endpoint ပုံဖော်",
      },
      short: { en: "Shape", my: "ပုံဖော်" },
      metrics: tiles(1, 30, 1000),
      sceneState: { visible: [...all], mode: "graphql" },
      panel: {
        title: { en: "BETTER REST", my: "ပိုကောင်းတဲ့ REST" },
        lines: [
          { en: "GET /home?fields=name,orders" },
          { en: "  &expand=orders.restaurant" },
          {
            en: "one call per screen (a BFF)",
            my: "screen တစ်ခု call တစ်ခု (BFF)",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Before switching technology, try reshaping. Let clients pick **fields** and **expand** related resources, or add one endpoint per screen. A small **backend for frontend** (BFF) service that gathers what each app screen needs is a very common pattern.",
          "The home screen becomes one call of 30 KB, ready in about a second. The cost: the server team now maintains screen-shaped endpoints that change whenever the app's design does.",
        ],
        my: [
          "နည်းပညာ မပြောင်းခင် ပုံပြန်ဖော်ကြည့်ပါ။ Client တွေကို **field** ရွေးခွင့်၊ ဆက်စပ် resource တွေကို **expand** လုပ်ခွင့် ပေး၊ ဒါမှမဟုတ် screen တစ်ခုစီအတွက် endpoint တစ်ခုစီ ထည့်။ App screen တစ်ခုချင်း လိုတာကို စုပေးတဲ့ **backend for frontend** (BFF) service သေးသေးလေးက အရမ်းအသုံးများတဲ့ pattern ပဲ။",
          "Home screen က 30 KB ပါတဲ့ call တစ်ခုတည်း ဖြစ်သွားပြီး တစ်စက္ကန့်လောက်နဲ့ အဆင်သင့်ဖြစ်တယ်။ ပေးရတာက — server အဖွဲ့က app design ပြောင်းတိုင်း ပြောင်းရမယ့် screen ပုံ endpoint တွေကို ထိန်းရပြီ။",
        ],
      },
      callout: {
        kind: "key",
        en: 'Most "REST is too chatty" problems are solved by better endpoint design, not a new protocol.',
        my: '"REST က call များလွန်းတယ်" ပြဿနာ အများစုကို protocol အသစ်နဲ့ မဟုတ်ဘဲ endpoint design ကောင်းကောင်းနဲ့ ဖြေရှင်းလို့ရတယ်။',
      },
    },
    {
      kind: "solution",
      title: { en: "GraphQL: ask for the shape", my: "GraphQL — ပုံစံကို တောင်း" },
      short: { en: "GraphQL", my: "GraphQL" },
      metrics: tiles(1, 14, 900),
      sceneState: { visible: [...all], mode: "graphql" },
      panel: {
        title: { en: "ONE QUERY", my: "QUERY တစ်ခု" },
        lines: [
          { en: "{ me { name" },
          { en: "    orders(last: 3) { total" },
          { en: "      restaurant { name } } }" },
          {
            en: "  nearby(km: 2) { name, eta } }",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**GraphQL** turns that idea into a standard. The server publishes a typed **schema** of everything it can return; the client sends one **query** that names exactly the fields the screen needs, across users, orders and restaurants.",
          "The API resolves each part, asking the services **in parallel**, and returns only what was asked: one round trip and 14 KB. When the app's design changes, the app changes its query, with no new endpoint needed.",
        ],
        my: [
          "**GraphQL** က အဲ့အယူအဆကို စံတစ်ခု ဖြစ်အောင် လုပ်တယ်။ Server က ပြန်ပေးနိုင်သမျှ အကုန်ရဲ့ type ပါ **schema** ကို ထုတ်ပြန်ထားတယ်၊ client က screen လိုတဲ့ field တွေကို user၊ order နဲ့ ဆိုင် ကျော်ပြီး အတိအကျ နာမည်တပ်တဲ့ **query** တစ်ခု ပို့တယ်။",
          "API က အပိုင်းတစ်ခုချင်းကို ဖြေရှင်းတယ်၊ service တွေကို **တစ်ပြိုင်နက်** မေးပြီး တောင်းတာကိုပဲ ပြန်ပေးတယ် — round trip တစ်ခု၊ 14 KB။ App design ပြောင်းရင် app က query ကို ပြောင်းရုံပဲ၊ endpoint အသစ် မလိုဘူး။",
        ],
      },
      callout: {
        kind: "good",
        en: "GraphQL shines when many different clients (web, iOS, Android, partners) need different shapes of the same data.",
        my: "Client အမျိုးမျိုး (web၊ iOS၊ Android၊ partner) က data တူတူကို ပုံစံမတူ လိုတဲ့အခါ GraphQL က ထူးချွန်တယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "3 REST calls → 1 GraphQL query",
          my: "REST call ၃ ခု → GraphQL query ၁ ခု",
        },
      ],
    },
    {
      kind: "tradeoff",
      title: { en: "What GraphQL costs", my: "GraphQL က ဘာကုန်ကျလဲ" },
      short: { en: "N+1", my: "N+1" },
      metrics: tiles(1, 14, 1700),
      sceneState: { visible: [...all], mode: "nplusone" },
      tags: [
        {
          anchor: "svc3",
          tone: "bad",
          en: "one lookup per order",
          my: "order တစ်ခုကို lookup တစ်ခု",
        },
      ],
      body: {
        en: [
          "Flexibility moves the work to the server. A naive resolver fetches the orders, then **one restaurant per order**: the N+1 problem. The fix is batching (a DataLoader collects the IDs and makes one call).",
          "Clients can also write very expensive queries, so you need depth and cost limits. Caching is harder, because every query is a POST with a different body, so CDNs can't help unless you use persisted queries. And errors come back inside a 200.",
        ],
        my: [
          "ပြောင်းလွယ်မှုက အလုပ်ကို server ဆီ ရွှေ့တယ်။ ရိုးရိုး resolver က order တွေကို ယူပြီး **order တစ်ခုကို ဆိုင်တစ်ခု** ယူတယ် — N+1 ပြဿနာ။ ဖြေရှင်းနည်းက batching (DataLoader က ID တွေ စုပြီး call တစ်ခုတည်း လုပ်တယ်)။",
          "Client တွေက အရမ်းကုန်တဲ့ query တွေကိုလည်း ရေးနိုင်တော့ depth နဲ့ cost ကန့်သတ်ချက် လိုတယ်။ Query တိုင်းက body မတူတဲ့ POST ဖြစ်တော့ caching ပိုခက်တယ်၊ persisted query မသုံးရင် CDN က မကူညီနိုင်ဘူး။ Error တွေကလည်း 200 ထဲမှာ ပြန်လာတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "A public GraphQL endpoint without query cost limits is an easy way for anyone to make your database do enormous work.",
        my: "Query cost ကန့်သတ်ချက် မရှိတဲ့ public GraphQL endpoint က ဘယ်သူမဆို database ကို အလုပ်အကြီးကြီး လုပ်ခိုင်းနိုင်တဲ့ လွယ်တဲ့ နည်းလမ်းပဲ။",
      },
    },
    {
      kind: "technique",
      title: { en: "RPC between services", my: "Service တွေကြား RPC" },
      short: { en: "gRPC", my: "gRPC" },
      metrics: tiles(1, 14, 850),
      sceneState: { visible: [...all], mode: "rpc" },
      panel: {
        title: { en: "orders.proto", my: "orders.proto" },
        lines: [
          { en: "service Orders {" },
          { en: "  rpc Recent(UserId)" },
          { en: "    returns (OrderList); }", highlight: true },
          { en: "message UserId { int64 id = 1; }" },
        ],
      },
      body: {
        en: [
          "Inside the data centre the trade-offs change. Services call each other thousands of times a second, both sides belong to your company, and nobody needs to read the traffic in a browser. **RPC** (remote procedure call) makes a call to another service look like a function call.",
          "**gRPC** is the common choice: the contract is written in a .proto file, client and server code is generated from it, messages are compact binary, and calls share long-lived HTTP/2 connections. It's typed, fast, and supports streaming.",
        ],
        my: [
          "Data center အတွင်းမှာ trade-off တွေ ပြောင်းသွားတယ်။ Service တွေက တစ်စက္ကန့် ထောင်ချီ အချင်းချင်း ခေါ်တယ်၊ နှစ်ဘက်လုံး ကိုယ့် company ပိုင်တယ်၊ traffic ကို browser ထဲမှာ ဖတ်ဖို့ ဘယ်သူမှ မလိုဘူး။ **RPC** (remote procedure call) က တခြား service ကို ခေါ်တာကို function call လို ဖြစ်စေတယ်။",
          "အသုံးများတဲ့ ရွေးချယ်မှုက **gRPC** — contract ကို .proto file မှာ ရေး၊ client နဲ့ server code ကို အဲ့ဒါကနေ generate လုပ်၊ message တွေက ကျစ်လျစ်တဲ့ binary၊ call တွေက အကြာကြီး ဖွင့်ထားတဲ့ HTTP/2 connection တွေကို မျှသုံးတယ်။ Type ပါတယ်၊ မြန်တယ်၊ streaming ကို support လုပ်တယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "An RPC looks like a function call but isn't one: it can be slow, time out, or fail halfway. Every call needs a timeout.",
        my: "RPC က function call လို ပုံပေါ်ပေမဲ့ မဟုတ်ဘူး — နှေးနိုင်တယ်၊ timeout ဖြစ်နိုင်တယ်၊ တစ်ဝက်မှာ fail နိုင်တယ်။ Call တိုင်းမှာ timeout လိုတယ်။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Change without breaking",
        my: "မပျက်စေဘဲ ပြောင်း",
      },
      short: { en: "Versioning", my: "Versioning" },
      metrics: tiles(1, 14, 850),
      sceneState: { visible: [...all], mode: "rpc" },
      panel: {
        title: { en: "SAFE VS BREAKING", my: "လုံခြုံ နဲ့ ပျက်စေ" },
        lines: [
          {
            en: "add an optional field      ✓",
            my: "optional field ထည့်      ✓",
          },
          {
            en: "add an endpoint / method   ✓",
            my: "endpoint / method ထည့်   ✓",
          },
          {
            en: "rename or remove a field   ✗",
            my: "field နာမည်ပြောင်း/ဖျက်   ✗",
            highlight: true,
          },
          {
            en: "change a field's type      ✗",
            my: "field ရဲ့ type ပြောင်း    ✗",
          },
        ],
      },
      body: {
        en: [
          "Old app versions stay on phones for years, and services deploy at different times, so an API must keep working for **old and new clients at once**. Additive changes are safe: new optional fields, new endpoints. Renaming, removing or retyping a field breaks someone.",
          "When you must break, run **two versions** side by side (/v1 and /v2, or a new RPC method), move clients over, watch the old one's traffic fall to zero, then remove it.",
        ],
        my: [
          "App version ဟောင်းတွေက ဖုန်းပေါ်မှာ နှစ်ချီ ကျန်နေတယ်၊ service တွေက မတူတဲ့ အချိန်တွေမှာ deploy လုပ်ကြတယ်၊ ဒါကြောင့် API က **client ဟောင်းနဲ့ အသစ် နှစ်မျိုးလုံးအတွက် တစ်ပြိုင်နက်** အလုပ်လုပ်ရမယ်။ ထပ်ထည့်တဲ့ ပြောင်းလဲမှုတွေက လုံခြုံတယ် — optional field အသစ်၊ endpoint အသစ်။ Field နာမည်ပြောင်း၊ ဖျက်၊ type ပြောင်းရင် တစ်ယောက်ယောက်ကို ပျက်စေတယ်။",
          "မဖြစ်မနေ ပျက်စေရမယ်ဆိုရင် **version နှစ်ခု** (/v1 နဲ့ /v2၊ ဒါမှမဟုတ် RPC method အသစ်) ကို ဘေးချင်းယှဉ် run၊ client တွေကို ရွှေ့၊ အဟောင်းရဲ့ traffic သုည ကျတာ ကြည့်ပြီးမှ ဖယ်ပါ။",
        ],
      },
      callout: {
        kind: "good",
        en: "In protobuf, never reuse a field number. Retire it with reserved, so old messages can't be misread.",
        my: "Protobuf မှာ field နံပါတ်ကို ဘယ်တော့မှ ပြန်မသုံးပါနဲ့။ Message ဟောင်းတွေ မှားဖတ်မိခြင်း မရှိအောင် reserved နဲ့ အနားပေးပါ။",
      },
    },
    {
      kind: "technique",
      title: { en: "Safe to retry", my: "Retry လုပ်လို့ လုံခြုံ" },
      short: { en: "Idempotency", my: "Idempotency" },
      metrics: tiles(2, 2, 2800),
      sceneState: { visible: [...all], mode: "retrypost" },
      tags: [
        {
          anchor: "svc2",
          tone: "good",
          en: "key seen → same order returned",
          my: "key မြင်ပြီး → order တူတူ ပြန်ပေး",
        },
      ],
      panel: {
        title: { en: "POST /orders", my: "POST /orders" },
        lines: [
          { en: "Idempotency-Key: 7f3e-…" },
          {
            en: "1st: create order 918",
            my: "ပထမ: order 918 ဖန်တီး",
          },
          {
            en: "retry: return order 918",
            my: "retry: order 918 ကိုပဲ ပြန်ပေး",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The user taps Order. The order is created, but the answer is lost on a flaky network. The app can't tell if the order went through. Retrying a plain POST would **charge the user twice**.",
          "GET, PUT and DELETE are **idempotent**: doing them twice has the same effect as once. Make POST safe too: the app sends a unique **idempotency key** with the request, and the service remembers keys it has processed, returning the original result instead of acting again.",
        ],
        my: [
          "User က Order နှိပ်တယ်။ Order ဖန်တီးပြီးပြီ၊ ဒါပေမဲ့ network မကောင်းလို့ အဖြေ ပျောက်သွားတယ်။ Order ရောက်သွားလား app က မသိနိုင်ဘူး။ ရိုးရိုး POST ကို retry လုပ်ရင် **user ဆီက နှစ်ခါ ငွေဖြတ်** မိမယ်။",
          "GET၊ PUT နဲ့ DELETE တွေက **idempotent** — နှစ်ခါ လုပ်လည်း တစ်ခါ လုပ်တာနဲ့ ရလဒ်တူတူပဲ။ POST ကိုလည်း လုံခြုံအောင် လုပ်ပါ — app က request နဲ့အတူ unique **idempotency key** တစ်ခု ပို့တယ်၊ service က process လုပ်ပြီးသား key တွေကို မှတ်ထားပြီး ထပ်မလုပ်ဘဲ မူလ ရလဒ်ကို ပြန်ပေးတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Networks lose answers, so clients will retry. Every write that matters should be safe to receive twice.",
        my: "Network တွေက အဖြေတွေကို ပျောက်စေတယ်၊ ဒါကြောင့် client တွေ retry လုပ်ကြမယ်။ အရေးကြီးတဲ့ write တိုင်းကို နှစ်ခါ လက်ခံရလည်း လုံခြုံအောင် ထားပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "Idempotency-Key on POST /orders",
          my: "POST /orders မှာ Idempotency-Key",
        },
      ],
    },
    {
      kind: "insight",
      title: { en: "Which one where", my: "ဘယ်မှာ ဘာသုံးမလဲ" },
      short: { en: "Choosing", my: "ရွေးနည်း" },
      metrics: tiles(1, 14, 850),
      sceneState: { visible: [...all], mode: "rpc" },
      panel: {
        title: { en: "THIS APP", my: "ဒီ APP" },
        lines: [
          {
            en: "partners' public API  → REST",
            my: "partner public API  → REST",
          },
          {
            en: "mobile + web screens  → GraphQL / BFF",
            my: "mobile + web screen → GraphQL / BFF",
          },
          {
            en: "service to service    → gRPC",
            my: "service ချင်း       → gRPC",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "These aren't rivals; most companies use all three. **REST** for public APIs, where simplicity, caching and familiar tools matter most. **GraphQL** or a BFF in front of your own apps, where screens change often and round trips are expensive. **gRPC** between internal services, where speed and typed contracts matter.",
          "Whichever you choose, the same rules hold: few round trips over slow networks, timeouts on every call, additive changes, and retries that are safe.",
        ],
        my: [
          "ဒါတွေက ပြိုင်ဘက်တွေ မဟုတ်ဘူး၊ company အများစုက သုံးမျိုးလုံး သုံးကြတယ်။ ရိုးရှင်းမှု၊ caching နဲ့ ရင်းနှီးတဲ့ tool တွေ အရေးကြီးဆုံး public API အတွက် **REST**။ Screen တွေ ခဏခဏ ပြောင်းပြီး round trip ဈေးကြီးတဲ့ ကိုယ့် app တွေရှေ့မှာ **GraphQL** ဒါမှမဟုတ် BFF။ မြန်နှုန်းနဲ့ type ပါ contract အရေးကြီးတဲ့ internal service တွေကြား **gRPC**။",
          "ဘာရွေးရွေး စည်းမျဉ်းတွေ တူတူပဲ — နှေးတဲ့ network ပေါ်မှာ round trip နည်းနည်း၊ call တိုင်းမှာ timeout၊ ထပ်ထည့်တဲ့ ပြောင်းလဲမှု၊ လုံခြုံတဲ့ retry။",
        ],
      },
      callout: {
        kind: "next",
        en: "All three are request-and-wait. Next: Message Queues, for work that shouldn't make anyone wait.",
        my: "သုံးမျိုးလုံးက request-ပြီး-စောင့် ပုံစံ။ နောက်တစ်ခု — Message Queues၊ ဘယ်သူ့ကိုမှ မစောင့်ခိုင်းသင့်တဲ့ အလုပ်တွေအတွက်။",
      },
    },
    {
      kind: "recap",
      title: { en: "REST, RPC & GraphQL", my: "REST၊ RPC နှင့် GraphQL" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(1, 14, 850),
      sceneState: { visible: [...all], mode: "graphql" },
      body: {
        en: [
          "Three ways to ask, one set of rules:",
          {
            list: [
              "**REST**: resources, HTTP verbs and status codes; simple and cacheable, but screens may need many calls.",
              "Shape endpoints first (fields, expand, a **BFF**) before changing protocol.",
              "**GraphQL**: one typed query per screen; watch N+1 resolvers, query costs and caching.",
              "**gRPC** between services: generated, typed, binary and fast; always set timeouts.",
              "Make only **additive** changes, version when you must, and use **idempotency keys** so retries are safe.",
            ],
          },
        ],
        my: [
          "မေးနည်း သုံးမျိုး၊ စည်းမျဉ်း တစ်စု —",
          {
            list: [
              "**REST** — resource၊ HTTP verb နဲ့ status code၊ ရိုးရှင်းပြီး cache လုပ်လို့ရတယ်၊ ဒါပေမဲ့ screen တွေက call အများကြီး လိုနိုင်တယ်။",
              "Protocol မပြောင်းခင် endpoint တွေကို အရင် ပုံဖော် (field၊ expand၊ **BFF**)။",
              "**GraphQL** — screen တစ်ခုကို type ပါ query တစ်ခု၊ N+1 resolver၊ query cost နဲ့ caching ကို သတိထား။",
              "Service တွေကြား **gRPC** — generate လုပ်ထား၊ type ပါ၊ binary၊ မြန်တယ်၊ timeout အမြဲ ထား။",
              "**ထပ်ထည့်တဲ့** ပြောင်းလဲမှုပဲ လုပ်၊ မဖြစ်မနေမှ version ခွဲ၊ retry လုံခြုံအောင် **idempotency key** သုံး။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Message Queues. Hand work to a queue, answer the user now, and let workers catch up.",
        my: "နောက်တစ်ခု — Message Queues။ အလုပ်ကို queue ဆီ လွှဲ၊ user ကို အခုဖြေ၊ worker တွေကို နောက်မှ မီလာစေ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "A mobile screen makes eight REST calls to render. What's a good first step before changing protocol?",
        my: "Mobile screen တစ်ခု render ဖို့ REST call ရှစ်ခါ ခေါ်တယ်။ Protocol မပြောင်းခင် ပထမ လုပ်သင့်တာ ဘာလဲ?",
      },
      choices: [
        {
          en: "Shape the endpoints: fields, expand, or a backend-for-frontend",
          my: "Endpoint ကို ပုံဖော် — field၊ expand ဒါမှမဟုတ် backend-for-frontend",
        },
        { en: "Switch to gRPC in the browser", my: "Browser မှာ gRPC ပြောင်း" },
        { en: "Add more app servers", my: "App server ထပ်ထည့်" },
        { en: "Remove HTTPS", my: "HTTPS ဖယ်" },
      ],
      answer: 0,
      why: {
        en: "Most chattiness is an endpoint design problem. Shape what the screen needs before reaching for a new protocol.",
        my: "Call များတာ အများစုက endpoint design ပြဿနာ။ Protocol အသစ် မယူခင် screen လိုတာကို ပုံဖော်ပါ။",
      },
    },
    {
      prompt: {
        en: "A GraphQL query for 50 posts triggers 50 separate author lookups. What's this, and the usual fix?",
        my: "Post 50 အတွက် GraphQL query က author lookup 50 ခါ သီးခြား ဖြစ်စေတယ်။ ဒါ ဘာလဲ၊ ပုံမှန် ဖြေရှင်းနည်းက?",
      },
      choices: [
        {
          en: "N+1; batch the lookups with a loader",
          my: "N+1 — loader နဲ့ lookup တွေကို batch လုပ်",
        },
        { en: "A deadlock; add locks", my: "Deadlock — lock ထည့်" },
        { en: "Normal; nothing to fix", my: "ပုံမှန်ပဲ၊ ပြင်စရာ မရှိ" },
        { en: "Replication lag", my: "Replication lag" },
      ],
      answer: 0,
      why: {
        en: "Each resolver fetching on its own makes N+1 queries. A data loader collects them into one batched call.",
        my: "Resolver တစ်ခုချင်း ကိုယ့်ဘာသာ ယူရင် query N+1 ဖြစ်တယ်။ Data loader က အဲ့တွေကို batch call တစ်ခါ စုပေးတယ်။",
      },
    },
    {
      prompt: {
        en: "A client retries POST /payments after a timeout. What stops a double charge?",
        my: "Timeout ပြီးနောက် client က POST /payments ကို retry လုပ်တယ်။ နှစ်ခါ ဖြတ်မိတာကို ဘာက တားလဲ?",
      },
      choices: [
        { en: "Using PUT instead of GET", my: "GET အစား PUT" },
        { en: "A longer timeout", my: "Timeout ပိုရှည်" },
        {
          en: "An idempotency key the server remembers",
          my: "Server မှတ်ထားတဲ့ idempotency key",
        },
        { en: "gRPC", my: "gRPC" },
      ],
      answer: 2,
      why: {
        en: "The server stores the result under the key; a retry with the same key gets the stored result instead of a new charge.",
        my: "Server က key အောက်မှာ ရလဒ်ကို သိမ်းတယ်၊ key တူတူနဲ့ retry ဆိုရင် ငွေအသစ် မဖြတ်ဘဲ သိမ်းထားတဲ့ ရလဒ်ကို ရတယ်။",
      },
    },
  ],
} satisfies LessonInput;
