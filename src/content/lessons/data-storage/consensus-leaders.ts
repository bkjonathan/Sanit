import type { LessonInput } from "@/lib/content/schema";

/**
 * Consensus & Leaders: five members that must agree on one leader and one
 * order of writes. Split brain without agreement, majorities, heartbeats,
 * replicated writes, elections and terms, partitions, and the cost of all
 * this. Raft-style throughout. A = shard, B = shard2, C = shard3,
 * D = replica, E = replica2.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(term: number, acks: number, up: number): Metrics {
  return [
    { id: "term", value: term },
    {
      id: "acks",
      value: acks,
      unit: "/5",
      health: acks >= 3 ? "ok" : "bad",
    },
    {
      id: "uptime",
      value: up,
      unit: "%",
      health: up >= 99 ? "ok" : up >= 50 ? "warn" : "bad",
    },
  ];
}

const all = [
  "app",
  "shard",
  "shard2",
  "shard3",
  "replica",
  "replica2",
] as const;
const split: [["shard", "replica2"], ["shard2", "shard3"]] = [
  ["shard", "replica2"],
  ["shard2", "shard3"],
];

export default {
  slug: "consensus-leaders",
  section: "data-storage",
  order: 9,
  minutes: 13,
  level: "advanced",
  title: { en: "Consensus & Leaders", my: "Consensus နှင့် Leader" },
  summary: {
    en: "How a group of machines agrees on one leader and one order of writes, even while some of them fail: majorities, heartbeats, elections and terms.",
    my: "စက်တစ်စုက တချို့ fail နေတုန်းမှာတောင် leader တစ်ယောက်နဲ့ write အစီအစဉ် တစ်ခုကို ဘယ်လို သဘောတူကြလဲ — majority၊ heartbeat၊ election နဲ့ term။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Why majorities prevent split brain",
      my: "Majority က split brain ကို ဘာလို့ ကာကွယ်လဲ",
    },
    {
      unlockAtStep: 4,
      en: "How a leader commits a write",
      my: "Leader က write ကို ဘယ်လို commit လုပ်လဲ",
    },
    {
      unlockAtStep: 6,
      en: "Elections and terms",
      my: "Election နဲ့ term",
    },
    {
      unlockAtStep: 7,
      en: "What happens in a partition",
      my: "Partition ဖြစ်ရင် ဘာဖြစ်လဲ",
    },
    {
      unlockAtStep: 9,
      en: "Using etcd or ZooKeeper instead of building it",
      my: "ကိုယ်တိုင် မဆောက်ဘဲ etcd ဒါမှမဟုတ် ZooKeeper သုံးနည်း",
    },
  ],
  scene: {
    nodes: ["app", "shard", "shard2", "shard3", "replica", "replica2"],
    layout: {
      app: { x: 100, y: 95 },
      shard: { x: 420, y: 75 },
      shard2: { x: 560, y: 190 },
      shard3: { x: 500, y: 330 },
      replica: { x: 330, y: 330 },
      replica2: { x: 285, y: 190 },
    },
    panel: "bottom-left",
    names: {
      app: { en: "Client", my: "Client" },
      shard: { en: "Node A", my: "Node A" },
      shard2: { en: "Node B", my: "Node B" },
      shard3: { en: "Node C", my: "Node C" },
      replica: { en: "Node D", my: "Node D" },
      replica2: { en: "Node E", my: "Node E" },
    },
    legend: {
      handshake: { en: "heartbeat", my: "heartbeat" },
      fill: { en: "write / log entry", my: "write / log entry" },
      lookup: { en: "election timeout", my: "election timeout" },
      request: { en: "vote request", my: "vote တောင်း" },
      response: { en: "ack / vote", my: "ack / vote" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Two leaders", my: "Leader နှစ်ယောက်" },
      short: { en: "Split brain", my: "Split brain" },
      metrics: tiles(3, 1, 100),
      sceneState: { visible: [...all], mode: "splitbrain", cut: split },
      tags: [
        {
          anchor: "shard",
          tone: "bad",
          en: '"I\'m the leader"',
          my: '"ငါ leader"',
        },
        {
          anchor: "shard3",
          tone: "bad",
          en: '"No, I am"',
          my: '"မဟုတ်ဘူး ငါ"',
        },
      ],
      body: {
        en: [
          "Five machines hold copies of a config store, and one of them, the **leader**, takes all writes. The network splits A and B away from C, D and E. C can't reach A, assumes it died, and **promotes itself**. Now A and C both accept writes.",
          'Each side happily commits changes the other never sees. This is the **split brain** from the Replication lesson, and a simple "if the leader is silent, take over" rule causes it every time the network hiccups.',
        ],
        my: [
          "စက်ငါးလုံးက config store တစ်ခုရဲ့ copy တွေ ကိုင်ထားပြီး တစ်လုံးက — **leader** — write အားလုံးကို ယူတယ်။ Network က A နဲ့ B ကို C၊ D၊ E နဲ့ ခွဲလိုက်တယ်။ C က A ကို မရောက်နိုင်တော့ သေပြီလို့ ယူဆပြီး **ကိုယ့်ကိုယ်ကို ရာထူးတိုး** လိုက်တယ်။ အခု A ရော C ရော write လက်ခံနေကြတယ်။",
          'ဘက်တစ်ဘက်ချင်းက တစ်ဖက်က ဘယ်တော့မှ မမြင်ရမယ့် ပြောင်းလဲမှုတွေကို ပျော်ပျော်ကြီး commit လုပ်နေကြတယ်။ ဒါ Replication lesson က **split brain** ပဲ၊ "leader တိတ်နေရင် ငါယူမယ်" ဆိုတဲ့ ရိုးရိုး rule က network ထစ်တိုင်း ဒါကို ဖြစ်စေတယ်။',
        ],
      },
      callout: {
        kind: "key",
        en: "From the inside, a dead leader and an unreachable leader look exactly the same. The rule for taking over has to be safe in both cases.",
        my: "အထဲကနေ ကြည့်ရင် သေနေတဲ့ leader နဲ့ မရောက်နိုင်တဲ့ leader က အတူတူပဲ။ ရာထူးယူတဲ့ rule က နှစ်မျိုးလုံးမှာ လုံခြုံရမယ်။",
      },
    },
    {
      kind: "insight",
      title: { en: "Majorities overlap", my: "Majority တွေ ထပ်နေ" },
      short: { en: "Majority", my: "Majority" },
      metrics: tiles(3, 5, 100),
      sceneState: { visible: [...all], mode: "heartbeat" },
      panel: {
        title: { en: "MAJORITY OF 5 = 3", my: "၅ ရဲ့ MAJORITY = ၃" },
        lines: [
          { en: "{A, B, C} and {C, D, E}" },
          {
            en: "always share at least one member",
            my: "အနည်းဆုံး တစ်ယောက် အမြဲ တူ",
          },
          {
            en: "→ only one side can ever decide",
            my: "→ တစ်ဘက်ပဲ ဆုံးဖြတ်နိုင်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "The fix is a rule: nothing counts, not a leader and not a write, unless a **majority** of members agree. With five members that's three. Any two majorities of five **must share a member**, and that member won't vote for two different things.",
          "So at most one leader can ever win, and the side of a partition with fewer than three members can't decide anything. Agreeing this way, despite failures, is called **consensus**. Raft and Paxos are the best-known algorithms for it.",
        ],
        my: [
          "ဖြေရှင်းနည်းက rule တစ်ခုပဲ — member တွေရဲ့ **majority** သဘောမတူမချင်း ဘာမှ (leader လည်း မဟုတ်၊ write လည်း မဟုတ်) အတည်မဖြစ်ဘူး။ Member ငါးယောက်မှာ အဲ့ဒါ သုံးယောက်။ ငါးယောက်ရဲ့ majority နှစ်ခုက **member တစ်ယောက် မဖြစ်မနေ တူရမယ်**၊ အဲ့ member က မတူတဲ့ အရာ နှစ်ခုကို vote မပေးဘူး။",
          "ဒါကြောင့် leader တစ်ယောက်ထက် ပိုမနိုင်ဘူး၊ partition ရဲ့ member သုံးယောက်အောက် ဘက်က ဘာမှ ဆုံးဖြတ်လို့ မရဘူး။ Failure တွေ ရှိနေတာတောင် ဒီလို သဘောတူတာကို **consensus** လို့ ခေါ်တယ်။ Raft နဲ့ Paxos က အကျော်ကြားဆုံး algorithm တွေ။",
        ],
      },
      callout: {
        kind: "key",
        en: "With 2f + 1 members, a cluster keeps working while f of them are down: 3 survive 1 failure, 5 survive 2.",
        my: "Member 2f + 1 ရှိရင် f ယောက် ကျနေတုန်း cluster ဆက်အလုပ်လုပ်တယ် — ၃ ယောက်က ၁ ယောက် fail ခံ၊ ၅ ယောက်က ၂ ယောက် ခံ။",
      },
    },
    {
      kind: "technique",
      title: { en: "A leader and its heartbeats", my: "Leader နဲ့ heartbeat" },
      short: { en: "Heartbeats", my: "Heartbeat" },
      metrics: tiles(3, 5, 100),
      sceneState: { visible: [...all], mode: "heartbeat" },
      tags: [
        {
          anchor: "shard",
          tone: "good",
          en: "leader · term 3",
          my: "leader · term 3",
        },
      ],
      body: {
        en: [
          'In Raft, one member is the **leader** for a numbered period called a **term**. It sends every follower a small **heartbeat** every 50 to 150 ms: "I\'m still here, still term 3." Followers reply.',
          "Each follower also runs an **election timer**, randomised between, say, 300 and 500 ms. Every heartbeat resets it. A follower only starts an election if its timer runs out, meaning it has heard nothing from a leader for a while.",
        ],
        my: [
          'Raft မှာ member တစ်ယောက်က **term** လို့ခေါ်တဲ့ နံပါတ်တပ်ထားတဲ့ ကာလတစ်ခုအတွက် **leader** ဖြစ်တယ်။ သူက 50 ကနေ 150 ms တိုင်း follower တိုင်းကို **heartbeat** သေးသေးလေး ပို့တယ် — "ငါ ရှိသေးတယ်၊ term 3 ပဲ"။ Follower တွေ ပြန်ဖြေတယ်။',
          "Follower တစ်ယောက်ချင်းမှာ **election timer** လည်း run နေတယ်၊ ဥပမာ 300 ကနေ 500 ms ကြား random။ Heartbeat တိုင်းက အဲ့ဒါကို reset လုပ်တယ်။ Timer ကုန်မှ — leader ဆီက ခဏကြာ ဘာမှ မကြားရမှ — follower က election စတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "The random timeouts matter: followers rarely time out together, so one usually starts an election before the others and wins cleanly.",
        my: "Random timeout တွေက အရေးကြီးတယ် — follower တွေ တစ်ပြိုင်နက် timeout ဖြစ်ဖို့ ရှားတော့ တစ်ယောက်က ကျန်သူတွေထက် အရင် election စပြီး သန့်သန့်ရှင်းရှင်း နိုင်လေ့ရှိတယ်။",
      },
      changes: [
        {
          sign: "+",
          en: "Heartbeats every 100 ms",
          my: "100 ms တိုင်း heartbeat",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Committing a write", my: "Write ကို commit လုပ်ခြင်း" },
      short: { en: "Commit", my: "Commit" },
      metrics: tiles(3, 5, 100),
      sceneState: { visible: [...all], mode: "replicate" },
      tags: [
        {
          anchor: "shard",
          tone: "good",
          en: "3 of 5 have it → committed",
          my: "၅ ထဲက ၃ မှာ ရှိ → commit",
        },
      ],
      body: {
        en: [
          "A client sends a write to the leader. The leader appends it to its **log**, sends the new entry to every follower, and waits. Once a **majority** (itself plus two followers) has stored it, the entry is **committed**: the leader applies it and answers the client.",
          "Slow followers catch up later, and the commit doesn't wait for them. Because every committed entry is on a majority, any future leader, which also needs a majority, is guaranteed to have it.",
        ],
        my: [
          "Client က write တစ်ခုကို leader ဆီ ပို့တယ်။ Leader က အဲ့ဒါကို သူ့ **log** ထဲ ထည့်၊ entry အသစ်ကို follower တိုင်းဆီ ပို့ပြီး စောင့်တယ်။ **Majority** (သူကိုယ်တိုင် + follower နှစ်ယောက်) က သိမ်းပြီးတာနဲ့ entry က **commit** ဖြစ်ပြီ — leader က apply လုပ်ပြီး client ကို ဖြေတယ်။",
          "နှေးတဲ့ follower တွေ နောက်မှ မီလာမယ်၊ commit က သူတို့ကို မစောင့်ဘူး။ Commit ဖြစ်ပြီးသား entry တိုင်း majority ပေါ်မှာ ရှိတော့ နောက် leader ဘယ်သူဖြစ်ဖြစ် (သူလည်း majority လိုတယ်) အဲ့ဒါ ရှိနေမှာ သေချာတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "A replicated log gives every member the same writes in the same order. Apply them in order and every copy ends up identical.",
        my: "Replicated log က member တိုင်းကို write တူတူကို အစီအစဉ်တူတူ ပေးတယ်။ အစီအစဉ်အတိုင်း apply လုပ်ရင် copy တိုင်း တူတူ ဖြစ်သွားမယ်။",
      },
    },
    {
      kind: "problem",
      title: { en: "The leader dies", my: "Leader သေသွား" },
      short: { en: "Silence", my: "တိတ်ဆိတ်" },
      metrics: tiles(3, 0, 0),
      sceneState: { visible: [...all], mode: "heartbeat", down: ["shard"] },
      tags: [
        {
          anchor: "shard2",
          tone: "note",
          en: "no heartbeat for 400 ms…",
          my: "400 ms ကြာ heartbeat မရ…",
        },
      ],
      body: {
        en: [
          "Node A loses power. Heartbeats stop. For a few hundred milliseconds **nothing can be written**: the followers don't know yet that anything is wrong, and the client's writes to A go nowhere.",
          "This short gap is the price of safety. A follower waits for its election timer rather than jumping in at the first missed heartbeat, because a single slow packet looks the same as a dead leader.",
        ],
        my: [
          "Node A မီးပြတ်သွားတယ်။ Heartbeat တွေ ရပ်သွားတယ်။ Millisecond ရာအနည်းငယ်ကြာ **ဘာမှ ရေးလို့ မရဘူး** — follower တွေ တစ်ခုခု မှားနေမှန်း မသိသေးဘူး၊ client ရဲ့ A ဆီ write တွေ ဘယ်ကိုမှ မရောက်ဘူး။",
          "ဒီ ကွက်လပ်တိုလေးက လုံခြုံမှုအတွက် ပေးရတဲ့ ဈေးပဲ။ Follower က ပထမ heartbeat လွတ်တာနဲ့ ခုန်မဝင်ဘဲ election timer ကို စောင့်တယ်၊ packet တစ်ခု နှေးတာနဲ့ leader သေတာ တူတူပဲ ပေါ်လို့ပဲ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Make the timeout too short and slow networks trigger needless elections; too long and every real failure means a longer write outage.",
        my: "Timeout ကို တိုလွန်းရင် network နှေးတာနဲ့ မလိုအပ်တဲ့ election တွေ ဖြစ်မယ်၊ ရှည်လွန်းရင် တကယ့် failure တိုင်း write outage ပိုကြာမယ်။",
      },
      changes: [{ sign: "-", en: "Node A (leader)", my: "Node A (leader)" }],
    },
    {
      kind: "solution",
      title: { en: "An election", my: "Election" },
      short: { en: "Election", my: "Election" },
      metrics: tiles(4, 4, 100),
      sceneState: { visible: [...all], mode: "election", down: ["shard"] },
      tags: [
        {
          anchor: "shard2",
          tone: "good",
          en: "3 votes → leader, term 4",
          my: "vote ၃ → leader၊ term 4",
        },
      ],
      body: {
        en: [
          "B's timer runs out first. It moves to **term 4**, votes for itself, and asks the others for votes. Each member votes **at most once per term**, and only for a candidate whose log is at least as up to date as its own, so a candidate missing committed writes can't win.",
          "C, D and E vote yes. With three votes out of five, B is leader for term 4 and starts sending heartbeats. Writes resume, typically under a second after A died.",
        ],
        my: [
          "B ရဲ့ timer အရင်ကုန်တယ်။ **Term 4** ကို ပြောင်း၊ ကိုယ့်ကိုယ်ကို vote ပေးပြီး ကျန်သူတွေဆီ vote တောင်းတယ်။ Member တစ်ယောက်ချင်းက **term တစ်ခုမှာ တစ်ခါပဲ** vote ပေးတယ်၊ log က ကိုယ့်ထက် အနည်းဆုံး update ဖြစ်တဲ့ candidate ကိုပဲ ပေးတယ်၊ ဒါကြောင့် commit ဖြစ်ပြီးသား write တွေ လွတ်နေတဲ့ candidate မနိုင်နိုင်ဘူး။",
          "C၊ D၊ E က yes ပေးတယ်။ ငါးယောက်ထဲက vote သုံးခုနဲ့ B က term 4 အတွက် leader ဖြစ်ပြီး heartbeat စပို့တယ်။ Write တွေ ပြန်စတယ်၊ ပုံမှန်အားဖြင့် A သေပြီး တစ်စက္ကန့်အောက်ပဲ။",
        ],
      },
      callout: {
        kind: "good",
        en: "If two candidates split the votes, nobody wins that term. Timers expire again at random, and the next round almost always produces a leader.",
        my: "Candidate နှစ်ယောက်က vote ခွဲယူမိရင် အဲ့ term မှာ ဘယ်သူမှ မနိုင်ဘူး။ Timer တွေ random ပြန်ကုန်ပြီး နောက်တစ်ကြိမ်မှာ leader ထွက်လာတာ များတယ်။",
      },
      changes: [
        { sign: "~", en: "Term 3 → 4", my: "Term 3 → 4" },
        { sign: "+", en: "Node B leads", my: "Node B က lead" },
      ],
    },
    {
      kind: "tradeoff",
      title: { en: "A partition, safely", my: "Partition — လုံလုံခြုံခြုံ" },
      short: { en: "Partition", my: "Partition" },
      metrics: tiles(5, 2, 60),
      sceneState: { visible: [...all], mode: "minority", cut: split },
      tags: [
        {
          anchor: "shard",
          tone: "bad",
          en: "only 2 of 5: can't commit",
          my: "၅ ထဲက ၂ ပဲ: commit မရ",
        },
        {
          anchor: "shard3",
          tone: "good",
          en: "3 of 5: leads term 5",
          my: "၅ ထဲက ၃: term 5 ကို lead",
        },
      ],
      body: {
        en: [
          "Replay the opening scene with consensus. A, now back and leading, is cut off with only B. Its writes reach just two members, **never a majority**, so they're never committed and the client gets an error. On the other side, C, D and E elect C for term 5 and carry on.",
          "When the network heals, A sees term 5, realises it's out of date, **steps down** and throws away its uncommitted entries. No write that a client was told succeeded is lost.",
        ],
        my: [
          "အစက ဇာတ်ကွက်ကို consensus နဲ့ ပြန်ကြည့်။ ပြန်တက်လာပြီး lead နေတဲ့ A က B တစ်ယောက်တည်းနဲ့ ဖြတ်တောက်ခံရတယ်။ သူ့ write တွေ member နှစ်ယောက်ပဲ ရောက်တယ်၊ **majority ဘယ်တော့မှ မရဘူး**၊ ဒါကြောင့် commit မဖြစ်ဘဲ client က error ရတယ်။ ဟိုဘက်မှာ C၊ D၊ E က term 5 အတွက် C ကို ရွေးပြီး ဆက်လုပ်တယ်။",
          "Network ပြန်ကောင်းတဲ့အခါ A က term 5 ကို မြင်တော့ ကိုယ် ခေတ်နောက်ကျနေမှန်း သိပြီး **ရာထူးက ဆင်း** ကာ commit မဖြစ်တဲ့ entry တွေကို ပစ်လိုက်တယ်။ Client ကို အောင်မြင်တယ်လို့ ပြောခဲ့တဲ့ write တစ်ခုမှ မပျောက်ဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: "This is CP from the last lesson: the minority side gives up availability so the system never holds two truths.",
        my: "ဒါ ပြီးခဲ့တဲ့ lesson က CP ပဲ — system မှာ အမှန် နှစ်ခု ဘယ်တော့မှ မရှိအောင် minority ဘက်က availability ကို စွန့်တယ်။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "What consensus costs", my: "Consensus က ဘာကုန်ကျလဲ" },
      short: { en: "Costs", my: "ကုန်ကျ" },
      metrics: tiles(5, 5, 100),
      sceneState: { visible: [...all], mode: "replicate" },
      panel: {
        title: { en: "CLUSTER SIZE", my: "CLUSTER SIZE" },
        lines: [
          { en: "3 nodes → survives 1 failure", my: "node ၃ → fail ၁ ခံ" },
          { en: "4 nodes → still only 1", my: "node ၄ → ၁ ပဲ ခံ" },
          {
            en: "5 nodes → survives 2",
            my: "node ၅ → ၂ ခံ",
            highlight: true,
          },
          {
            en: "7 nodes → 3, but slower writes",
            my: "node ၇ → ၃၊ write ပိုနှေး",
          },
        ],
      },
      body: {
        en: [
          "Every write waits for a majority, so its latency is at least one **round trip to the second-fastest follower**. In one data centre that's under a millisecond. Spread across regions for safety, it's tens of milliseconds per write.",
          "Use an **odd number** of members: four survive one failure, just like three, but need more votes. Five is the common sweet spot. More members mean more safety and slower, chattier writes.",
        ],
        my: [
          "Write တိုင်း majority ကို စောင့်ရတော့ latency က အနည်းဆုံး **ဒုတိယ အမြန်ဆုံး follower ဆီ round trip တစ်ခု** ကြာတယ်။ Data center တစ်ခုအတွင်း millisecond တစ်ခုအောက်ပဲ။ လုံခြုံဖို့ region အများကြီး ဖြန့်ထားရင် write တစ်ခုကို millisecond ဆယ်ချီ ကြာတယ်။",
          "Member အရေအတွက်ကို **မ ဂဏန်း** သုံးပါ — လေးယောက်က သုံးယောက်လိုပဲ fail တစ်ခုပဲ ခံနိုင်ပြီး vote ပိုလိုတယ်။ ငါးယောက်က အသုံးများတဲ့ အကောင်းဆုံး အရေအတွက်။ Member ပိုများလေ လုံခြုံလေ၊ write ပိုနှေးပြီး စကားပိုများလေပဲ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Consensus is for small, critical data: who leads, config, locks, metadata. Don't put every user write through it unless you need that guarantee.",
        my: "Consensus က သေးပြီး အရေးကြီးတဲ့ data အတွက် — ဘယ်သူ lead လဲ၊ config၊ lock၊ metadata။ အဲ့ အာမခံချက် မလိုရင် user write တိုင်းကို ဒီကနေ မဖြတ်ပါနဲ့။",
      },
    },
    {
      kind: "insight",
      title: { en: "Don't build it yourself", my: "ကိုယ်တိုင် မဆောက်နဲ့" },
      short: { en: "Use etcd", my: "etcd သုံး" },
      metrics: tiles(5, 5, 100),
      sceneState: { visible: [...all], mode: "heartbeat" },
      panel: {
        title: { en: "READY-MADE CONSENSUS", my: "အဆင်သင့် CONSENSUS" },
        lines: [
          { en: "etcd, Consul  (Raft)" },
          { en: "ZooKeeper     (ZAB)" },
          {
            en: "inside: CockroachDB, Kafka, Spanner",
            my: "အထဲမှာ: CockroachDB၊ Kafka၊ Spanner",
          },
          {
            en: "use: leader election, locks, config",
            my: "သုံး: leader election၊ lock၊ config",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Consensus algorithms are famously hard to get right; correct implementations took years of testing. You'll almost always **use** one, not write one. A small etcd, Consul or ZooKeeper cluster gives your services leader election, distributed locks and shared config.",
          "One more safeguard: when a leader acts on something outside the cluster, like writing to storage, it should include its **term** as a **fencing token**. Storage that has seen term 5 rejects anything from term 4, so a stale leader that wakes up late can't do damage.",
        ],
        my: [
          "Consensus algorithm တွေက မှန်အောင် လုပ်ရ ခက်တာ နာမည်ကြီးတယ်၊ မှန်ကန်တဲ့ implementation တွေက test လုပ်တာ နှစ်ချီ ကြာခဲ့တယ်။ ကိုယ်တိုင် ရေးမယ့်အစား အမြဲလိုလို **သုံး** ရမှာပဲ။ etcd၊ Consul ဒါမှမဟုတ် ZooKeeper cluster သေးသေးလေး တစ်ခုက service တွေကို leader election၊ distributed lock နဲ့ shared config ပေးတယ်။",
          "နောက်ထပ် ကာကွယ်နည်း တစ်ခု — leader က cluster အပြင်က တစ်ခုခု (storage ကို ရေးတာလို) လုပ်တဲ့အခါ သူ့ **term** ကို **fencing token** အဖြစ် ထည့်ပို့သင့်တယ်။ Term 5 ကို မြင်ပြီးသား storage က term 4 ဆီက ဘာကိုမဆို ငြင်းတယ်၊ ဒါကြောင့် နောက်ကျမှ နိုးလာတဲ့ leader ဟောင်းက ဘာမှ မပျက်စီးစေနိုင်ဘူး။",
        ],
      },
      callout: {
        kind: "good",
        en: "Leader election in your app can be a few lines: everyone tries to take a lease key in etcd; whoever holds it leads, and renews it while alive.",
        my: "App ထဲက leader election က code အနည်းငယ်ပဲ ဖြစ်နိုင်တယ် — လူတိုင်း etcd ထဲက lease key ကို ယူဖို့ ကြိုးစား၊ ကိုင်ထားသူက lead လုပ်ပြီး အသက်ရှင်သရွေ့ သက်တမ်းတိုးတယ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "Consensus & leaders", my: "Consensus နှင့် leader" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(5, 5, 100),
      sceneState: { visible: [...all], mode: "replicate" },
      body: {
        en: [
          "Agreement that survives failures:",
          {
            list: [
              '"Take over when the leader is silent" causes **split brain**, because silent and dead look the same.',
              "Require a **majority** for every decision: two majorities always overlap, so only one side can decide.",
              "A **leader** sends heartbeats; a write is **committed** once a majority has it in its log.",
              "When heartbeats stop, a follower starts an **election** in a new **term**; old leaders step down when they see a higher term.",
              "Use an odd-sized cluster, keep consensus for small critical data, and use **etcd or ZooKeeper** rather than writing your own.",
            ],
          },
        ],
        my: [
          "Failure တွေကို ကျော်ဖြတ်နိုင်တဲ့ သဘောတူညီချက် —",
          {
            list: [
              '"Leader တိတ်နေရင် ငါယူမယ်" က **split brain** ဖြစ်စေတယ်၊ တိတ်နေတာနဲ့ သေနေတာ တူတူ ပေါ်လို့ပဲ။',
              "ဆုံးဖြတ်ချက်တိုင်းအတွက် **majority** လိုအပ်ပါစေ — majority နှစ်ခုက အမြဲ ထပ်နေတော့ တစ်ဘက်ပဲ ဆုံးဖြတ်နိုင်တယ်။",
              "**Leader** က heartbeat ပို့တယ်၊ majority ရဲ့ log ထဲ ရောက်တာနဲ့ write က **commit** ဖြစ်တယ်။",
              "Heartbeat ရပ်ရင် follower က **term** အသစ်မှာ **election** စတယ်၊ leader ဟောင်းတွေက term ပိုမြင့်တာ မြင်ရင် ဆင်းတယ်။",
              "Cluster ကို မ ဂဏန်း size ထား၊ consensus ကို သေးပြီး အရေးကြီးတဲ့ data အတွက်ပဲ သုံး၊ ကိုယ်တိုင် မရေးဘဲ **etcd ဒါမှမဟုတ် ZooKeeper** သုံး။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Transactions & Isolation. Back to a single database: what happens when two requests change the same rows at the same moment.",
        my: "နောက်တစ်ခု — Transactions & Isolation။ Database တစ်ခုတည်းဆီ ပြန်သွားမယ် — request နှစ်ခုက row တူတွေကို တစ်ချိန်တည်း ပြောင်းရင် ဘာဖြစ်လဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: 'Why does "take over when the leader goes silent" cause split brain?',
        my: '"Leader တိတ်သွားရင် ဝင်ယူ" က ဘာလို့ split brain ဖြစ်စေလဲ?',
      },
      choices: [
        { en: "Leaders never go silent", my: "Leader တွေ ဘယ်တော့မှ မတိတ်" },
        {
          en: "Silent and dead look the same from outside",
          my: "အပြင်ကကြည့်ရင် တိတ်နေတာနဲ့ သေနေတာ တူတူပဲ",
        },
        { en: "Heartbeats are too fast", my: "Heartbeat အရမ်းမြန်လို့" },
        { en: "It doesn't", my: "မဖြစ်ဘူး" },
      ],
      answer: 1,
      why: {
        en: "A leader cut off by the network is still alive and may keep acting. Now there are two.",
        my: "Network ဖြတ်ခံရတဲ့ leader က အသက်ရှင်နေဆဲပြီး ဆက်လုပ်နိုင်တယ်။ အခု နှစ်ယောက် ဖြစ်သွားပြီ။",
      },
    },
    {
      prompt: {
        en: "A five-node cluster splits 3 and 2. Which side can elect a leader and commit writes?",
        my: "Node ငါးခု cluster က 3 နဲ့ 2 ကွဲသွားတယ်။ ဘယ်ဘက်က leader ရွေးပြီး write commit လုပ်နိုင်လဲ?",
      },
      choices: [
        { en: "Both", my: "နှစ်ဘက်လုံး" },
        { en: "Neither", my: "ဘယ်ဘက်မှ" },
        { en: "The side with 2", my: "2 ဘက်" },
        { en: "The side with 3, a majority", my: "3 ဘက် — majority" },
      ],
      answer: 3,
      why: {
        en: "Every decision needs a majority, and two majorities always overlap, so only one side can ever decide.",
        my: "ဆုံးဖြတ်ချက်တိုင်း majority လိုပြီး majority နှစ်ခု အမြဲ ထပ်နေတော့ ဘက်တစ်ဘက်ပဲ ဆုံးဖြတ်နိုင်တယ်။",
      },
    },
    {
      prompt: {
        en: "Your team wants consensus for leader election. What's the sensible move?",
        my: "Leader election အတွက် team က consensus လိုချင်တယ်။ သင့်တော်တဲ့ လုပ်ရပ် ဘာလဲ?",
      },
      choices: [
        {
          en: "Write a Raft implementation from scratch",
          my: "Raft ကို အစကနေ ကိုယ်တိုင်ရေး",
        },
        { en: "Pick the oldest server", my: "အဟောင်းဆုံး server ကို ရွေး" },
        { en: "Use a cron job", my: "Cron job သုံး" },
        { en: "Use etcd or ZooKeeper", my: "etcd ဒါမှမဟုတ် ZooKeeper သုံး" },
      ],
      answer: 3,
      why: {
        en: "Consensus is notoriously hard to get right. Proven systems handle elections, leases and small critical data for you.",
        my: "Consensus ကို မှန်အောင်လုပ်ရတာ နာမည်ကြီးလောက်အောင် ခက်တယ်။ သက်သေပြပြီးသား system တွေက election၊ lease နဲ့ အရေးကြီး data သေးသေးကို ကိုင်ပေးတယ်။",
      },
    },
  ],
} satisfies LessonInput;
