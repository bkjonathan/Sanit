import type { LessonInput } from "@/lib/content/schema";

/**
 * Design a news feed: estimates, fan-out on read vs on write, cached feeds,
 * the celebrity problem and the hybrid, ranking, and media with pagination.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

/** Feed load latency and writes per post: "?" until known. */
function tiles(p95?: number, fanout?: number): Metrics {
  return [
    p95 === undefined
      ? { id: "p95", value: "unknown" }
      : { id: "p95", value: p95, unit: "ms" },
    fanout === undefined
      ? { id: "fanout", value: "unknown" }
      : { id: "fanout", value: fanout },
  ];
}

const core = ["users", "lb", "app", "db"] as const;
const push = ["users", "lb", "app", "db", "cache", "queue", "worker"] as const;
const crowd = { users: 300000000 };

export default {
  slug: "news-feed",
  section: "whole-systems",
  order: 3,
  minutes: 12,
  level: "advanced",
  title: { en: "Design a News Feed", my: "News Feed ဒီဇိုင်းဆွဲမယ်" },
  summary: {
    en: "Millions of feeds, each built from everyone a person follows: fan-out on read or on write, the celebrity problem, the hybrid, ranking and media.",
    my: "Feed သန်းချီ၊ တစ်ခုချင်းကို လူတစ်ယောက် follow လုပ်တဲ့သူ အားလုံးကနေ တည်ဆောက် — fan-out on read လား on write လား၊ celebrity ပြဿနာ၊ hybrid၊ ranking နဲ့ media။",
  },
  learn: [
    {
      unlockAtStep: 3,
      en: "Why building feeds on read is slow",
      my: "Read လုပ်မှ feed တည်ဆောက်ရင် ဘာလို့ နှေးလဲ",
    },
    {
      unlockAtStep: 5,
      en: "Fan-out on write and cached feeds",
      my: "Fan-out on write နဲ့ cache ထဲက feed",
    },
    {
      unlockAtStep: 7,
      en: "The celebrity problem and the hybrid",
      my: "Celebrity ပြဿနာနဲ့ hybrid",
    },
    {
      unlockAtStep: 8,
      en: "Ranking a feed",
      my: "Feed ကို ranking လုပ်နည်း",
    },
    {
      unlockAtStep: 9,
      en: "Media and pagination",
      my: "Media နဲ့ pagination",
    },
  ],
  scene: {
    nodes: ["users", "cdn", "lb", "app", "cache", "db", "queue", "worker"],
    layout: {
      users: { x: 90, y: 322 },
      cdn: { x: 255, y: 345 },
      lb: { x: 215, y: 210 },
      app: { x: 360, y: 140 },
      db: { x: 400, y: 30, tag: { x: -175, y: 15 } },
      cache: { x: 565, y: 120 },
      queue: { x: 430, y: 290 },
      worker: { x: 585, y: 260, tag: { x: -70, y: 85 } },
    },
    panel: "top-left",
    names: {
      app: { en: "Feed API", my: "Feed API" },
      cache: { en: "Feed cache", my: "Feed cache" },
      db: { en: "posts db", my: "posts db" },
      queue: { en: "new posts", my: "new posts" },
      worker: { en: "Fan-out", my: "Fan-out" },
    },
    legend: {
      fill: { en: "new post / feed entry", my: "post အသစ် / feed entry" },
      lookup: { en: "gather / followers", my: "စုဆောင်း / follower" },
      handshake: { en: "merge + rank", my: "ပေါင်း + rank" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Everyone you follow, in one list",
        my: "Follow လုပ်တဲ့သူ အားလုံး၊ list တစ်ခုထဲ",
      },
      short: { en: "The problem", my: "ပြဿနာ" },
      metrics: tiles(),
      sceneState: { visible: [...core], mode: "feedpull", extras: crowd },
      tags: [
        {
          anchor: "app",
          tone: "note",
          en: "the latest from 500 people, sorted",
          my: "လူ ၅၀၀ ဆီက နောက်ဆုံး post တွေ၊ စီပြီး",
        },
      ],
      body: {
        en: [
          "Open a social app and the first thing you see is your **feed**: recent posts from everyone you follow, newest or most interesting first. Each person's feed is different, and it should load in a blink.",
          "With hundreds of millions of users each following hundreds of accounts, building those feeds is one of the hardest read problems in everyday software.",
        ],
        my: [
          "Social app တစ်ခု ဖွင့်လိုက်ရင် ပထမဆုံး မြင်ရတာ ကိုယ့် **feed** — ကိုယ် follow လုပ်တဲ့သူ အားလုံးဆီက post အသစ်တွေ၊ အသစ်ဆုံး ဒါမှမဟုတ် စိတ်ဝင်စားစရာ အကောင်းဆုံး အရင်။ လူတစ်ယောက်ချင်းရဲ့ feed မတူဘူး၊ မျက်တောင်တစ်ခတ်အတွင်း load ဖြစ်သင့်တယ်။",
          "User သန်းရာချီ၊ တစ်ယောက်ချင်းက account ရာချီကို follow လုပ်တော့ အဲ့ feed တွေ တည်ဆောက်တာ နေ့စဉ်သုံး software ထဲမှာ အခက်ဆုံး read ပြဿနာတွေထဲက တစ်ခုပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "The core question: do we build a feed when someone reads it, or when someone writes a post?",
        my: "အဓိက မေးခွန်း — feed ကို တစ်ယောက်ယောက် ဖတ်တဲ့အချိန် တည်ဆောက်မလား၊ post ရေးတဲ့အချိန် တည်ဆောက်မလား?",
      },
    },
    {
      kind: "technique",
      title: { en: "Requirements and estimates", my: "Requirement နဲ့ estimate" },
      short: { en: "Estimates", my: "Estimate" },
      metrics: tiles(),
      sceneState: { visible: [...core], mode: "feedpull", extras: crowd },
      panel: {
        title: { en: "NAPKIN MATH", my: "NAPKIN MATH" },
        lines: [
          {
            en: "300 M daily users × 10 loads ≈ 35,000/s",
            my: "တစ်ရက် user 300 M × load 10 ≈ 35,000/s",
          },
          {
            en: "50 M posts/day ≈ 600/s",
            my: "တစ်ရက် post 50 M ≈ 600/s",
          },
          {
            en: "avg 500 followers per user",
            my: "user တစ်ယောက် follower ပျမ်းမျှ 500",
          },
          {
            en: "feed < 200 ms; seconds-stale is fine",
            my: "feed < 200 ms; စက္ကန့်ပိုင်း ဟောင်းတာ ရတယ်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**Functional**: post text and media; follow people; see a feed of their posts; scroll back through it. **Non-functional**: the feed loads in under 200 ms, posts are never lost, and a new post may take a few seconds to appear. That last one is a gift: it allows eventual consistency.",
          "The numbers: about **35,000 feed loads a second** against **600 new posts a second**. Reads outnumber writes sixty to one, and every read touches hundreds of people's posts.",
        ],
        my: [
          "**Functional** — စာနဲ့ media post တင်၊ လူတွေကို follow၊ သူတို့ post တွေရဲ့ feed ကြည့်၊ နောက်ကို scroll ပြန်ဆင်း။ **Non-functional** — feed က 200 ms အောက် load ဖြစ်ရမယ်၊ post တွေ ဘယ်တော့မှ မပျောက်ရ၊ post အသစ်တစ်ခု ပေါ်လာဖို့ စက္ကန့် အနည်းငယ် ကြာလို့ ရတယ်။ နောက်ဆုံး တစ်ခုက လက်ဆောင်ပဲ — eventual consistency ကို ခွင့်ပြုတယ်။",
          "ကိန်းဂဏန်းတွေ — **တစ်စက္ကန့် feed load ၃၅,၀၀၀** လောက်၊ **post အသစ် ၆၀၀** နဲ့ ယှဉ်ရင်။ Read က write ထက် ခြောက်ဆယ်ဆ များပြီး read တိုင်းက လူရာချီရဲ့ post တွေကို ထိတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: '"A few seconds late is fine" is the requirement that makes the whole design possible. Always ask how fresh data must be.',
        my: '"စက္ကန့် အနည်းငယ် နောက်ကျတာ ရတယ်" ဆိုတဲ့ requirement က design တစ်ခုလုံး ဖြစ်နိုင်အောင် လုပ်ပေးတာ။ Data ဘယ်လောက် လတ်ဆတ်ရမလဲ အမြဲ မေးပါ။',
      },
    },
    {
      kind: "problem",
      title: { en: "Building the feed on read", my: "Read လုပ်မှ feed တည်ဆောက်" },
      short: { en: "Fan-out on read", my: "Fan-out on read" },
      metrics: tiles(900, 1),
      sceneState: { visible: [...core], mode: "feedpull", extras: crowd },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "500 lookups per feed load",
          my: "feed load တစ်ခါ lookup ၅၀၀",
        },
      ],
      body: {
        en: [
          "The obvious design is **fan-out on read** (pull): when you open the app, find everyone you follow, fetch each one's recent posts, merge and sort. Posting is cheap: one write.",
          "But every feed load now gathers from about 500 people. At 35,000 loads a second that's millions of lookups a second, and the slowest of 500 lookups sets the pace. Feeds take close to a second, and the database is drowning.",
        ],
        my: [
          "သိသာတဲ့ design က **fan-out on read** (pull) — app ဖွင့်တဲ့အခါ ကိုယ် follow လုပ်တဲ့သူ အားလုံးကို ရှာ၊ တစ်ယောက်ချင်းရဲ့ post အသစ်တွေ ယူ၊ ပေါင်းပြီး စီ။ Post တင်တာ ဈေးပေါ်တယ် — write တစ်ခါ။",
          "ဒါပေမဲ့ feed load တိုင်းက လူ ၅၀၀ လောက်ဆီက စုရတယ်။ တစ်စက္ကန့် load ၃၅,၀၀၀ ဆိုတော့ တစ်စက္ကန့် lookup သန်းချီ၊ lookup ၅၀၀ ထဲက အနှေးဆုံးက အရှိန်ကို သတ်မှတ်တယ်။ Feed တွေ တစ်စက္ကန့်နီးပါး ကြာပြီး database က ရေနစ်နေတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Pull does the expensive work on the path that runs sixty times more often. That's the wrong way round for this system.",
        my: "Pull က ဈေးကြီးတဲ့ အလုပ်ကို ခြောက်ဆယ်ဆ ပိုခဏခဏ run တဲ့ လမ်းပေါ်မှာ လုပ်တယ်။ ဒီ system အတွက် ပြောင်းပြန် ဖြစ်နေတယ်။",
      },
    },
    {
      kind: "solution",
      title: {
        en: "Building the feed on write",
        my: "Write လုပ်တုန်း feed တည်ဆောက်",
      },
      short: { en: "Fan-out on write", my: "Fan-out on write" },
      metrics: tiles(30, 500),
      sceneState: { visible: [...push], mode: "feedpush", extras: crowd },
      tags: [
        {
          anchor: "worker",
          tone: "good",
          en: "1 post → 500 feed entries",
          my: "post 1 → feed entry 500",
        },
      ],
      body: {
        en: [
          "Flip it: **fan-out on write** (push). When someone posts, save the post, then drop an event on a queue. A **fan-out worker** looks up the poster's followers and adds the post's id to the front of each follower's feed, kept as a short list in a cache.",
          "Writing gets more expensive, about 500 small writes per post, but they happen in the background, and there are sixty times fewer posts than reads.",
        ],
        my: [
          "ပြောင်းပြန်လှန်လိုက် — **fan-out on write** (push)။ တစ်ယောက်ယောက် post တင်ရင် post ကို သိမ်း၊ ပြီးရင် queue ပေါ် event တစ်ခု ချ။ **Fan-out worker** က post တင်သူရဲ့ follower တွေကို ရှာပြီး follower တစ်ယောက်ချင်းရဲ့ feed ရှေ့ဆုံးမှာ post id ကို ထည့်တယ် — cache ထဲမှာ list တိုတိုလေး အဖြစ် ထားတယ်။",
          "Write က ပိုဈေးကြီးလာတယ်၊ post တစ်ခုကို write သေးသေး ၅၀၀ လောက်၊ ဒါပေမဲ့ နောက်ကွယ်မှာ ဖြစ်တာ၊ post က read ထက် ခြောက်ဆယ်ဆ နည်းတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Skip followers who haven't opened the app in weeks. Build their feed on read if they ever come back.",
        my: "ရက်သတ္တပတ်ချီ app မဖွင့်တဲ့ follower တွေကို ကျော်ပါ။ ပြန်လာရင် သူတို့ feed ကို read လုပ်မှ တည်ဆောက်ပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "Queue + fan-out worker + feed cache",
          my: "Queue + fan-out worker + feed cache",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Reading a feed", my: "Feed ဖတ်နည်း" },
      short: { en: "Cached reads", my: "Cache read" },
      metrics: tiles(30, 500),
      sceneState: {
        visible: [...push],
        mode: "feedread",
        hitRate: 0.97,
        extras: crowd,
      },
      panel: {
        title: { en: "FEED CACHE", my: "FEED CACHE" },
        lines: [
          { en: "feed:{user} → [post ids, newest first]" },
          {
            en: "keep the latest ~800 ids",
            my: "နောက်ဆုံး id ~800 ပဲ ထား",
          },
          {
            en: "hydrate: ids → posts (also cached)",
            my: "hydrate: id → post (cache ထဲမှာလည်း)",
          },
          {
            en: "one read, not 500",
            my: "read တစ်ခါ၊ ၅၀၀ မဟုတ်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Now a feed load is **one cache read**: the list of post ids, newest first. The app then **hydrates** them: fetches the posts, authors and like counts, which are themselves cached because popular posts are read by many.",
          "Each list keeps only the latest few hundred ids, so the cache stays bounded. On a rare miss, say a returning user, the feed is rebuilt from the database the slow way, once.",
        ],
        my: [
          "အခု feed load က **cache read တစ်ခါ** — post id list၊ အသစ်ဆုံး အရင်။ ပြီးရင် app က အဲ့တွေကို **hydrate** လုပ်တယ် — post၊ author နဲ့ like အရေအတွက် ယူတယ်၊ လူကြိုက်များတဲ့ post တွေကို လူအများ ဖတ်ကြတော့ အဲ့တွေလည်း cache ထဲ ရှိတယ်။",
          "List တစ်ခုချင်းက နောက်ဆုံး id ရာဂဏန်းပဲ ထားတော့ cache က အကန့်အသတ်နဲ့ နေတယ်။ ခဏခဏ မဖြစ်တဲ့ miss မှာ၊ ဥပမာ ပြန်လာတဲ့ user၊ feed ကို database ကနေ နှေးတဲ့ နည်းနဲ့ တစ်ခါ ပြန်တည်ဆောက်တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Store ids in the feed, not whole posts. An edited or deleted post then changes in one place, not in 500 feeds.",
        my: "Feed ထဲမှာ post အပြည့် မဟုတ်ဘဲ id ကို သိမ်းပါ။ ဒါဆို ပြင်တဲ့ ဒါမှမဟုတ် ဖျက်တဲ့ post က feed ၅၀၀ မှာ မဟုတ်ဘဲ နေရာ တစ်ခုတည်းမှာ ပြောင်းတယ်။",
      },
    },
    {
      kind: "problem",
      title: { en: "The celebrity problem", my: "Celebrity ပြဿနာ" },
      short: { en: "Celebrities", my: "Celebrity" },
      metrics: tiles(30, 50000000),
      sceneState: { visible: [...push], mode: "feedpush", extras: crowd },
      tags: [
        {
          anchor: "worker",
          tone: "bad",
          en: "1 post → 50 M writes",
          my: "post 1 → write 50 M",
        },
      ],
      body: {
        en: [
          "Averages hide the problem. A pop star with **50 million followers** posts, and the worker must write 50 million feed entries. Even at 100,000 writes a second that takes over eight minutes, and the queue backs up behind it.",
          "Meanwhile fans refresh, wondering where the post is. Push works beautifully for ordinary accounts and terribly for the few with huge followings.",
        ],
        my: [
          "ပျမ်းမျှက ပြဿနာကို ဖုံးထားတယ်။ **Follower သန်း ၅၀** ရှိတဲ့ pop star တစ်ယောက် post တင်ရင် worker က feed entry သန်း ၅၀ ရေးရတယ်။ တစ်စက္ကန့် write ၁၀၀,၀၀၀ နဲ့တောင် ရှစ်မိနစ်ကျော် ကြာပြီး queue က နောက်မှာ ပိတ်ဆို့နေမယ်။",
          "အဲ့အချိန်မှာ fan တွေက post ဘယ်မှာလဲ ဆိုပြီး refresh လုပ်နေကြတယ်။ Push က သာမန် account တွေအတွက် အရမ်းကောင်းပြီး follower အများကြီး ရှိတဲ့ အနည်းစုအတွက် အရမ်းဆိုးတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Design for the distribution, not the average. A few extreme accounts can dominate the load.",
        my: "ပျမ်းမျှ အတွက် မဟုတ်ဘဲ distribution အတွက် design လုပ်ပါ။ အစွန်းရောက် account အနည်းငယ်က load ကို လွှမ်းမိုးနိုင်တယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "The hybrid", my: "Hybrid" },
      short: { en: "Hybrid", my: "Hybrid" },
      metrics: tiles(45, 500),
      sceneState: {
        visible: [...push],
        mode: "hybrid",
        hitRate: 0.97,
        extras: crowd,
      },
      tags: [
        {
          anchor: "db",
          tone: "good",
          en: "+ a few celebrities, merged at read",
          my: "+ celebrity အနည်းငယ်၊ read မှာ ပေါင်း",
        },
      ],
      body: {
        en: [
          "Combine both. Ordinary accounts are **pushed**: their posts fan out as before. Accounts above a threshold, say 100,000 followers, are **pulled**: their posts are not fanned out at all.",
          "When you load your feed, the app reads your precomputed list and, alongside it, fetches the recent posts of the handful of celebrities you follow, then merges the two. A few extra reads per load instead of millions of writes per post.",
        ],
        my: [
          "နှစ်ခုလုံး ပေါင်းသုံး။ သာမန် account တွေကို **push** — သူတို့ post တွေ အရင်လို fan out ဖြစ်တယ်။ Threshold ကျော်တဲ့ account တွေ၊ ဥပမာ follower ၁၀၀,၀၀၀ ကျော်တွေကို **pull** — သူတို့ post တွေကို လုံးဝ fan out မလုပ်ဘူး။",
          "Feed load လုပ်တဲ့အခါ app က ကြိုတွက်ထားတဲ့ list ကို ဖတ်ပြီး အဲ့ဘေးမှာ ကိုယ် follow လုပ်တဲ့ celebrity လက်တစ်ဆုပ်စာရဲ့ post အသစ်တွေကို ယူ၊ နှစ်ခုကို ပေါင်းတယ်။ Post တစ်ခုကို write သန်းချီ အစား load တစ်ခါကို read အနည်းငယ်ပဲ ပိုတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Real systems are often hybrids: each half of the design handles the case it's good at.",
        my: "တကယ့် system တွေက hybrid တွေ ဖြစ်လေ့ရှိတယ် — design တစ်ဝက်ချင်းက သူတော်တဲ့ case ကို ကိုင်တယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Celebrities pulled at read time",
          my: "Celebrity တွေကို read အချိန် pull",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Ranking", my: "Ranking" },
      short: { en: "Ranking", my: "Ranking" },
      metrics: tiles(45, 500),
      sceneState: {
        visible: [...push],
        mode: "hybrid",
        hitRate: 0.97,
        extras: crowd,
      },
      panel: {
        title: { en: "RANK AT READ TIME", my: "READ အချိန် RANK" },
        lines: [
          {
            en: "candidates: ~500 recent ids",
            my: "candidate: id အသစ် ~500",
          },
          {
            en: "score: closeness, likes, age, type",
            my: "score: ရင်းနှီးမှု၊ like၊ အသက်၊ အမျိုးအစား",
          },
          { en: "return the top 20", my: "ထိပ်ဆုံး 20 ပြန်ပေး" },
          {
            en: "cheap: hundreds, not millions",
            my: "ဈေးပေါ်: ရာချီ၊ သန်းချီ မဟုတ်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Most feeds aren't purely chronological. The fan-out step gathers **candidates**; at read time the app **scores** each one, using how close you are to the author, how much engagement the post has, its age and type, and returns the best twenty.",
          "Scoring a few hundred candidates is fast. The heavy machine learning happens offline, producing the model and features the scorer reads.",
        ],
        my: [
          "Feed အများစုက အချိန်အစဉ် သက်သက် မဟုတ်ဘူး။ Fan-out အဆင့်က **candidate** တွေကို စုတယ်၊ read အချိန်မှာ app က တစ်ခုချင်းကို **score** ပေးတယ် — author နဲ့ ဘယ်လောက် ရင်းနှီးလဲ၊ post မှာ engagement ဘယ်လောက်ရှိလဲ၊ အသက်နဲ့ အမျိုးအစား — ပြီးရင် အကောင်းဆုံး နှစ်ဆယ်ကို ပြန်ပေးတယ်။",
          "Candidate ရာဂဏန်းကို score ပေးတာ မြန်တယ်။ လေးလံတဲ့ machine learning က offline မှာ ဖြစ်ပြီး scorer ဖတ်တဲ့ model နဲ့ feature တွေကို ထုတ်ပေးတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Separate gathering candidates from ranking them. Each can change on its own: new sources, new models.",
        my: "Candidate စုတာနဲ့ rank လုပ်တာကို ခွဲထားပါ။ တစ်ခုချင်း သီးခြား ပြောင်းနိုင်တယ် — source အသစ်၊ model အသစ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Media and paging", my: "Media နဲ့ paging" },
      short: { en: "Media", my: "Media" },
      metrics: tiles(45, 500),
      sceneState: {
        visible: [...push, "cdn"],
        mode: "feedmedia",
        hitRate: 0.97,
        extras: crowd,
      },
      tags: [
        {
          anchor: "cdn",
          tone: "good",
          en: "photos + video from the edge",
          my: "ဓာတ်ပုံ + video ကို edge ကနေ",
        },
      ],
      body: {
        en: [
          "Feeds are mostly pictures and video, far bigger than the text. They're uploaded to object storage and served through a **CDN**; the feed only carries their URLs. The app servers never touch the bytes.",
          "Scrolling uses **cursor pagination**: each page returns a cursor, the last post's position, and the next request asks for posts after it. Unlike page numbers, new posts arriving at the top don't shift or duplicate what you've already seen.",
        ],
        my: [
          "Feed တွေက အများစု ဓာတ်ပုံနဲ့ video၊ စာထက် အများကြီး ကြီးတယ်။ Object storage ထဲ upload လုပ်ပြီး **CDN** ကနေ ပေးတယ်၊ feed က သူတို့ URL ကိုပဲ သယ်တယ်။ App server တွေက byte တွေကို ဘယ်တော့မှ မထိဘူး။",
          "Scroll လုပ်တာ **cursor pagination** သုံးတယ် — page တစ်ခုချင်းက cursor တစ်ခု၊ နောက်ဆုံး post ရဲ့ နေရာကို ပြန်ပေးပြီး နောက် request က အဲ့နောက်က post တွေကို တောင်းတယ်။ Page number နဲ့ မတူဘဲ ထိပ်မှာ post အသစ်တွေ ရောက်လာလည်း ကြည့်ပြီးသားတွေ ရွှေ့မသွား၊ ထပ်မလာဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "Big bytes go to the edge, small ids go through the system. Keep the two paths separate.",
        my: "Byte အကြီးတွေ edge ကို သွား၊ id အသေးတွေ system ကို ဖြတ်။ လမ်းနှစ်ခုကို ခွဲထားပါ။",
      },
      changes: [{ sign: "+", en: "CDN for media", my: "Media အတွက် CDN" }],
    },
    {
      kind: "recap",
      title: { en: "News feed", my: "News Feed" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(45, 500),
      sceneState: {
        visible: [...push, "cdn"],
        mode: "feedmedia",
        hitRate: 0.97,
        extras: crowd,
      },
      body: {
        en: [
          "Where the work happens is the whole design:",
          {
            list: [
              "**Fan-out on read** is cheap to write and slow to read: hundreds of lookups per feed.",
              "**Fan-out on write** precomputes each feed as a cached list of ids: one read per load, work moved to the background.",
              "**Celebrities** break push; the **hybrid** pulls their posts at read time and merges them.",
              "**Rank** a few hundred candidates at read time; train models offline.",
              "**Media** through the CDN; **cursor pagination** for stable scrolling.",
            ],
          },
        ],
        my: [
          "အလုပ် ဘယ်မှာ ဖြစ်လဲ ဆိုတာ design တစ်ခုလုံးပဲ —",
          {
            list: [
              "**Fan-out on read** က write ဈေးပေါ်ပြီး read နှေးတယ် — feed တစ်ခုကို lookup ရာချီ။",
              "**Fan-out on write** က feed တစ်ခုချင်းကို cache ထဲက id list အဖြစ် ကြိုတွက်တယ် — load တစ်ခါ read တစ်ခါ၊ အလုပ်ကို နောက်ကွယ် ရွှေ့တယ်။",
              "**Celebrity** တွေက push ကို ချိုးတယ်၊ **hybrid** က သူတို့ post တွေကို read အချိန် pull လုပ်ပြီး ပေါင်းတယ်။",
              "Read အချိန်မှာ candidate ရာဂဏန်းကို **rank**၊ model တွေကို offline မှာ train။",
              "**Media** ကို CDN ကနေ၊ scroll တည်ငြိမ်ဖို့ **cursor pagination**။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Design a Chat System. Messages delivered in real time, in order, to people who may be offline.",
        my: "နောက်တစ်ခု — Chat System ကို design လုပ်ပါ။ Message တွေကို real time၊ အစဉ်လိုက်၊ offline ဖြစ်နေနိုင်တဲ့ လူတွေဆီ ပို့။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "What is fan-out on write?",
        my: "Fan-out on write ဆိုတာ ဘာလဲ?",
      },
      choices: [
        {
          en: "Building each feed when it's opened",
          my: "Feed ဖွင့်တဲ့အခါမှ တည်ဆောက်",
        },
        {
          en: "When someone posts, push the post's id into each follower's cached feed",
          my: "တစ်ယောက်ယောက် post တင်ရင် follower တစ်ယောက်ချင်းရဲ့ cache ထဲက feed ထဲ post id ကို ထည့်",
        },
        {
          en: "Writing posts to many databases",
          my: "Post တွေကို database အများကြီးဆီ ရေး",
        },
        { en: "Sending emails to followers", my: "Follower တွေဆီ email ပို့" },
      ],
      answer: 1,
      why: {
        en: "The work moves to the background at write time, so reading a feed becomes one cache read.",
        my: "အလုပ်က write အချိန်မှာ နောက်ကွယ်ကို ရွှေ့သွားတော့ feed ဖတ်တာ cache read တစ်ခါ ဖြစ်သွားတယ်။",
      },
    },
    {
      prompt: {
        en: "A user with 50 million followers posts. Why is pure fan-out on write a problem?",
        my: "Follower သန်း ၅၀ ရှိတဲ့ user တစ်ယောက် post တင်တယ်။ Fan-out on write သက်သက်က ဘာလို့ ပြဿနာလဲ?",
      },
      choices: [
        {
          en: "It means 50 million writes for one post, taking minutes",
          my: "Post တစ်ခုအတွက် write သန်း ၅၀၊ မိနစ်ချီ ကြာ",
        },
        { en: "Celebrities can't post", my: "Celebrity တွေ post မတင်နိုင်" },
        { en: "Followers can't read", my: "Follower တွေ မဖတ်နိုင်" },
        { en: "It isn't a problem", my: "ပြဿနာ မဟုတ်" },
      ],
      answer: 0,
      why: {
        en: "The hybrid skips fan-out for huge accounts and merges their recent posts in at read time.",
        my: "Hybrid က account ကြီးတွေအတွက် fan-out ကို ကျော်ပြီး သူတို့ post အသစ်တွေကို read အချိန်မှာ ပေါင်းထည့်တယ်။",
      },
    },
    {
      prompt: {
        en: "Why use cursor pagination rather than page numbers for a feed?",
        my: "Feed အတွက် page number မဟုတ်ဘဲ cursor pagination ဘာလို့ သုံးလဲ?",
      },
      choices: [
        {
          en: "Page numbers are deprecated",
          my: "Page number က deprecated ဖြစ်လို့",
        },
        { en: "Cursors are shorter", my: "Cursor က ပိုတိုလို့" },
        {
          en: "New posts at the top don't shift or repeat what you've already seen",
          my: "ထိပ်မှာ post အသစ်တွေ ရောက်လာလည်း ကြည့်ပြီးသားတွေ ရွှေ့မသွား၊ ထပ်မလာ",
        },
        { en: "It hides old posts", my: "Post ဟောင်းတွေကို ဝှက်လို့" },
      ],
      answer: 2,
      why: {
        en: "The cursor marks the last item seen, so the next page starts exactly after it, whatever arrived since.",
        my: "Cursor က မြင်ခဲ့တဲ့ နောက်ဆုံး item ကို မှတ်ထားတော့ နောက် page က ဘာရောက်လာလာ အဲ့နောက်ကနေ အတိအကျ စတယ်။",
      },
    },
  ],
} satisfies LessonInput;
