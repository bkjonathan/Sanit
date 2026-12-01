import type { LessonInput } from "@/lib/content/schema";

/**
 * Files & Media: a cooking-video app. Uploads stop going through the app
 * servers (signed URLs, parts), processing moves to a worker, metadata lives
 * in the database, and a CDN serves photos and video segments. Plus safety
 * and storage costs.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(busy: number, upload: number, hit?: number): Metrics {
  return [
    {
      id: "busy",
      value: busy,
      unit: "%",
      health: busy < 60 ? "ok" : busy < 85 ? "warn" : "bad",
    },
    {
      id: "uploadTime",
      value: upload,
      unit: "s",
      health: upload <= 30 ? "ok" : "warn",
    },
    ...(hit === undefined
      ? []
      : [
          {
            id: "hitRate" as const,
            value: hit,
            unit: "%",
            health: hit >= 85 ? ("ok" as const) : ("warn" as const),
          },
        ]),
  ];
}

const upload = ["users", "app", "blob"] as const;
const pipeline = ["users", "app", "db", "blob", "queue", "worker"] as const;
const serving = ["users", "cdn", "blob"] as const;
const crowd = { users: 200000 };

export default {
  slug: "files-media",
  section: "data-storage",
  order: 11,
  minutes: 12,
  level: "intermediate",
  title: { en: "Files & Media", my: "File နှင့် Media" },
  summary: {
    en: "Photos and videos don't belong in your database or on your app servers. Upload straight to object storage, process in the background, and serve from a CDN.",
    my: "ဓာတ်ပုံနဲ့ video တွေက database ထဲ၊ app server ပေါ်မှာ မနေသင့်ဘူး။ Object storage ဆီ တိုက်ရိုက် upload လုပ်၊ နောက်ကွယ်မှာ process လုပ်၊ CDN ကနေ ပေး။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "Direct uploads with signed URLs",
      my: "Signed URL နဲ့ တိုက်ရိုက် upload",
    },
    {
      unlockAtStep: 3,
      en: "Resumable, multi-part uploads",
      my: "ဆက်လုပ်လို့ရတဲ့ အပိုင်းလိုက် upload",
    },
    {
      unlockAtStep: 4,
      en: "Processing media in the background",
      my: "Media ကို နောက်ကွယ်မှာ process လုပ်နည်း",
    },
    {
      unlockAtStep: 7,
      en: "Streaming video in segments",
      my: "Video ကို segment လိုက် stream လုပ်နည်း",
    },
    {
      unlockAtStep: 8,
      en: "Keeping uploads safe",
      my: "Upload တွေကို လုံခြုံအောင် ထားနည်း",
    },
  ],
  scene: {
    nodes: ["users", "app", "db", "cdn", "blob", "queue", "worker"],
    layout: {
      users: { x: 95, y: 322 },
      app: { x: 250, y: 165 },
      db: { x: 120, y: 75 },
      cdn: { x: 270, y: 340 },
      blob: { x: 450, y: 330 },
      queue: { x: 430, y: 195 },
      worker: { x: 575, y: 240 },
    },
    legend: {
      fill: { en: "file data", my: "file data" },
      error: { en: "failed part", my: "fail တဲ့ အပိုင်း" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: {
        en: "Uploads through the app server",
        my: "App server ကနေ upload",
      },
      short: { en: "Through app", my: "App ကနေ" },
      metrics: tiles(92, 40),
      sceneState: {
        visible: [...upload],
        mode: "uploadthrough",
        extras: crowd,
      },
      tags: [
        {
          anchor: "app",
          tone: "bad",
          en: "40 s per 50 MB video",
          my: "50 MB video တစ်ခု 40 s",
        },
      ],
      body: {
        en: [
          "A cooking app lets people upload recipe videos, around 50 MB each. The upload goes **through the app server**, which receives the whole file and then forwards it to storage. On a phone connection that's 40 seconds of a server holding a connection, memory and a worker thread.",
          "A few hundred uploads at dinner time and the app servers are 92% busy doing nothing but moving bytes, while page requests queue behind them.",
        ],
        my: [
          "ဟင်းချက် app တစ်ခုက ဟင်းချက်နည်း video တွေ upload လုပ်ခွင့်ပေးတယ်၊ တစ်ခု 50 MB လောက်။ Upload က **app server ကို ဖြတ်** သွားတယ် — file တစ်ခုလုံးကို လက်ခံပြီးမှ storage ဆီ ဆက်ပို့တယ်။ ဖုန်း connection နဲ့ဆို server တစ်လုံးက connection၊ memory နဲ့ worker thread ကို စက္ကန့် ၄၀ ကိုင်ထားရတယ်။",
          "ညစာချိန် upload ရာချီလောက်နဲ့ app server တွေ byte ရွှေ့တာကလွဲပြီး ဘာမှ မလုပ်ဘဲ 92% busy ဖြစ်နေပြီ၊ page request တွေ နောက်မှာ တန်းစီနေရတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Storing the files in the database is worse still: they bloat backups, crowd the cache and make replication slow.",
        my: "File တွေကို database ထဲ သိမ်းတာ ပိုဆိုးသေးတယ် — backup တွေ ဖောင်းကား၊ cache ကို နေရာလု၊ replication ကို နှေးစေတယ်။",
      },
    },
    {
      kind: "solution",
      title: { en: "Upload straight to storage", my: "Storage ဆီ တိုက်ရိုက် upload" },
      short: { en: "Signed URL", my: "Signed URL" },
      metrics: tiles(12, 25),
      sceneState: { visible: [...upload], mode: "presigned", extras: crowd },
      panel: {
        title: { en: "SIGNED UPLOAD URL", my: "SIGNED UPLOAD URL" },
        lines: [
          { en: "PUT https://media…/v/8c21d.mp4" },
          { en: "?expires=600&size≤200MB" },
          { en: "&type=video/mp4&sig=…", highlight: true },
        ],
      },
      body: {
        en: [
          'Instead, the app server only hands out permission. The client asks "I want to upload a video"; the app checks the user may, picks a file name, and returns a **signed URL**: an address in object storage that allows one upload, for ten minutes, up to 200 MB.',
          "The client then sends the bytes **straight to storage**. The app server's part takes milliseconds. Storage is built to absorb millions of uploads, and the app servers drop to 12% busy.",
        ],
        my: [
          'အဲ့အစား app server က ခွင့်ပြုချက်ကိုပဲ ပေးတယ်။ Client က "video upload လုပ်ချင်တယ်" လို့ မေးတယ်၊ app က user ကို ခွင့်ပြုလား စစ်၊ file နာမည် ရွေးပြီး **signed URL** ပြန်ပေးတယ် — ဆယ်မိနစ်အတွင်း 200 MB အထိ upload တစ်ခါ ခွင့်ပြုတဲ့ object storage ထဲက လိပ်စာ။',
          "ပြီးမှ client က byte တွေကို **storage ဆီ တိုက်ရိုက်** ပို့တယ်။ App server ရဲ့ အပိုင်းက millisecond ပိုင်းပဲ။ Storage က upload သန်းချီကို ခံဖို့ တည်ဆောက်ထားတာ၊ app server တွေ 12% busy ကို ကျသွားတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "The app decides who may upload what; storage moves the bytes. Keep those two jobs apart.",
        my: "ဘယ်သူ ဘာ upload လုပ်ခွင့်ရှိလဲ app က ဆုံးဖြတ်တယ်၊ byte တွေကို storage က ရွှေ့တယ်။ အဲ့ အလုပ်နှစ်ခုကို ခွဲထားပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "Signed upload URLs",
          my: "Signed upload URL",
        },
        {
          sign: "-",
          en: "File bytes through the app",
          my: "App ကနေ file byte တွေ",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Upload in parts", my: "အပိုင်းလိုက် upload" },
      short: { en: "Parts", my: "အပိုင်း" },
      metrics: tiles(12, 27),
      sceneState: { visible: [...upload], mode: "chunked", extras: crowd },
      tags: [
        {
          anchor: "blob",
          tone: "note",
          en: "part 3 failed → resend part 3",
          my: "အပိုင်း ၃ fail → ၃ ကိုပဲ ပြန်ပို့",
        },
      ],
      body: {
        en: [
          "Phones lose signal in lifts and tunnels. If a 50 MB upload fails at 90%, starting over is miserable. **Multi-part** (resumable) uploads split the file into parts, say 8 MB each, uploaded separately and joined at the end.",
          "A failed part is simply sent again. Parts can also go in parallel on a good connection, and an upload can resume after the app is closed and reopened.",
        ],
        my: [
          "ဓာတ်လှေကားနဲ့ ဥမင်ထဲမှာ ဖုန်း signal ပျောက်တတ်တယ်။ 50 MB upload တစ်ခု 90% မှာ fail ရင် အစကနေ ပြန်စရတာ စိတ်ပျက်စရာ။ **Multi-part** (resumable) upload တွေက file ကို အပိုင်းတွေ (ဥပမာ 8 MB စီ) ခွဲ၊ သီးခြားစီ upload လုပ်ပြီး အဆုံးမှာ ပြန်ဆက်တယ်။",
          "Fail တဲ့ အပိုင်းကို ပြန်ပို့ရုံပဲ။ Connection ကောင်းရင် အပိုင်းတွေကို တစ်ပြိုင်နက် ပို့လို့ရတယ်၊ app ပိတ်ပြီး ပြန်ဖွင့်တာတောင် upload ကို ဆက်လုပ်နိုင်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Object stores support multi-part uploads natively. Set a lifecycle rule to delete parts of uploads that were never finished.",
        my: "Object store တွေက multi-part upload ကို မူလကတည်းက support လုပ်တယ်။ မပြီးဆုံးခဲ့တဲ့ upload တွေရဲ့ အပိုင်းတွေ ဖျက်ဖို့ lifecycle rule တစ်ခု ထားပါ။",
      },
    },
    {
      kind: "technique",
      title: {
        en: "Process in the background",
        my: "နောက်ကွယ်မှာ process လုပ်",
      },
      short: { en: "Worker", my: "Worker" },
      metrics: tiles(12, 25),
      sceneState: { visible: [...pipeline], mode: "processing", extras: crowd },
      tags: [
        {
          anchor: "worker",
          tone: "good",
          en: "720p, 360p, thumbnail",
          my: "720p၊ 360p၊ thumbnail",
        },
      ],
      body: {
        en: [
          "A raw phone video is too big to stream and the wrong shape for every screen. When the upload completes, storage sends an **event** to a queue. A **worker** picks it up, downloads the original, makes a 720p and a 360p version and a thumbnail, and writes them back to storage.",
          'This takes a minute or two, and nobody waits for it: the user sees "processing…" and gets a notification when it\'s ready. Busy evenings just make the queue longer, and you add workers to catch up.',
        ],
        my: [
          "ဖုန်းက video အကြမ်းက stream လုပ်ဖို့ ကြီးလွန်းပြီး screen တိုင်းနဲ့ မကိုက်ဘူး။ Upload ပြီးတာနဲ့ storage က queue ဆီ **event** တစ်ခု ပို့တယ်။ **Worker** တစ်လုံးက ယူပြီး original ကို download၊ 720p နဲ့ 360p version နဲ့ thumbnail လုပ်ပြီး storage ထဲ ပြန်ရေးတယ်။",
          'ဒါက တစ်မိနစ် နှစ်မိနစ် ကြာတယ်၊ ဘယ်သူမှ မစောင့်ဘူး — user က "processing…" ကို မြင်ပြီး အဆင်သင့်ဖြစ်ရင် notification ရတယ်။ လူများတဲ့ ညနေတွေမှာ queue ရှည်လာရုံပဲ၊ မီအောင် worker ထပ်ထည့်တယ်။',
        ],
      },
      callout: {
        kind: "next",
        en: "Queues and workers get their own lesson, Message Queues: retries, ordering and what happens when a job fails.",
        my: "Queue နဲ့ worker တွေအတွက် Message Queues lesson သီးသန့် ရှိတယ် — retry၊ အစီအစဉ်နဲ့ job fail ရင် ဘာဖြစ်လဲ။",
      },
      changes: [
        {
          sign: "+",
          en: "Queue + worker for processing",
          my: "Process အတွက် queue + worker",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Metadata in the database",
        my: "Metadata ကို database ထဲ",
      },
      short: { en: "Metadata", my: "Metadata" },
      metrics: tiles(12, 25),
      sceneState: { visible: [...pipeline], mode: "processing", extras: crowd },
      panel: {
        title: { en: "videos TABLE", my: "videos TABLE" },
        lines: [
          { en: "id         8c21d…" },
          { en: "owner_id   4821" },
          { en: "key        v/8c21d/original.mp4" },
          {
            en: "status     processing → ready",
            highlight: true,
          },
          { en: "size, duration, created_at" },
        ],
      },
      body: {
        en: [
          'The bytes live in storage; everything you **query** lives in the database: who owns the video, its title, its storage keys, its duration, and above all its **status**. The row is created as "uploading" when the signed URL is issued, moves to "processing", and finally to "ready".',
          "The app only shows videos whose status is ready, so viewers never hit a half-processed file, and a worker that crashes leaves a clear trail of what still needs doing.",
        ],
        my: [
          'Byte တွေက storage မှာ နေတယ်၊ **query** လုပ်မယ့် အရာမှန်သမျှက database မှာ နေတယ် — video ဘယ်သူ ပိုင်လဲ၊ ခေါင်းစဉ်၊ storage key တွေ၊ ကြာချိန်၊ အထူးသဖြင့် သူ့ **status**။ Signed URL ထုတ်တုန်း row ကို "uploading" အဖြစ် ဖန်တီး၊ "processing" ကို ရွှေ့၊ နောက်ဆုံး "ready" ကို ရွှေ့တယ်။',
          "App က status ready ဖြစ်တဲ့ video တွေကိုပဲ ပြတော့ ကြည့်သူတွေ process တစ်ဝက်ပဲ ပြီးတဲ့ file ကို ဘယ်တော့မှ မတိုးဘူး၊ crash ဖြစ်တဲ့ worker က ဘာကျန်သေးလဲ ဆိုတာ ရှင်းရှင်းလင်းလင်း ချန်ထားခဲ့တယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Name stored files by ID, never by the user's file name, and never reuse a key: a changed file gets a new key, which keeps CDN caching simple.",
        my: "သိမ်းတဲ့ file ကို user ရဲ့ file နာမည်နဲ့ မဟုတ်ဘဲ ID နဲ့ နာမည်ပေးပါ၊ key ကို ဘယ်တော့မှ ပြန်မသုံးပါနဲ့ — ပြောင်းတဲ့ file က key အသစ်ရတော့ CDN caching ရိုးရှင်းနေမယ်။",
      },
    },
    {
      kind: "technique",
      title: { en: "Serve from the edge", my: "Edge ကနေ ပေး" },
      short: { en: "CDN", my: "CDN" },
      metrics: tiles(10, 25, 94),
      sceneState: { visible: [...serving], mode: "servecdn", extras: crowd },
      tags: [
        {
          anchor: "cdn",
          tone: "good",
          en: "94% served here",
          my: "94% ဒီကနေ ပေး",
        },
      ],
      body: {
        en: [
          "Photos and videos are read far more than they're written, and every file is immutable once processed. That's the perfect case for a **CDN**: viewers fetch from a nearby edge, and only the first request for a file in each region reaches storage.",
          "Storage is cheap to keep files in but charges for every byte sent out. Serving through the CDN cuts that bill, as well as the latency.",
        ],
        my: [
          "ဓာတ်ပုံနဲ့ video တွေကို ရေးတာထက် ဖတ်တာ အဆများစွာ ပိုများပြီး process ပြီးရင် file တိုင်း မပြောင်းတော့ဘူး။ ဒါက **CDN** အတွက် ပြီးပြည့်စုံတဲ့ ကိစ္စပဲ — ကြည့်သူတွေ အနီးက edge ကနေ ယူတယ်၊ region တစ်ခုချင်းမှာ file တစ်ခုအတွက် ပထမ request ပဲ storage ကို ရောက်တယ်။",
          "Storage မှာ file သိမ်းထားတာ ဈေးပေါ်ပေမဲ့ အပြင်ကို ပို့တဲ့ byte တိုင်း ပိုက်ဆံ ယူတယ်။ CDN ကနေ ပေးတာက latency ရော အဲ့ bill ရော လျှော့ပေးတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Make thumbnails in a few fixed sizes. Arbitrary sizes on request (?w=317) create endless variants that never hit the cache.",
        my: "Thumbnail တွေကို size ပုံသေ အနည်းငယ်နဲ့ လုပ်ပါ။ Request အလိုက် ကြိုက်တဲ့ size (?w=317) က cache ကို ဘယ်တော့မှ မ hit တဲ့ မျိုးကွဲ အဆုံးမရှိ ဖြစ်စေတယ်။",
      },
      changes: [
        { sign: "+", en: "CDN in front of storage", my: "Storage ရှေ့မှာ CDN" },
      ],
    },
    {
      kind: "technique",
      title: { en: "Video in segments", my: "Segment လိုက် video" },
      short: { en: "Streaming", my: "Streaming" },
      metrics: tiles(10, 25, 97),
      sceneState: { visible: [...serving], mode: "segments", extras: crowd },
      panel: {
        title: { en: "HLS PLAYLIST", my: "HLS PLAYLIST" },
        lines: [
          { en: "360p  seg-001.ts  seg-002.ts …" },
          { en: "720p  seg-001.ts  seg-002.ts …" },
          {
            en: "player picks quality per segment",
            my: "player က segment တိုင်း quality ရွေး",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Long videos aren't sent as one file. The worker cuts each version into **segments** of a few seconds and writes a playlist (HLS or DASH). The player downloads segments one after another, just ahead of what's playing.",
          "Because every segment exists in several qualities, the player can switch per segment: 720p on wifi, 360p on a weak signal, without stopping. Segments are small, immutable files, which is exactly what CDNs cache best.",
        ],
        my: [
          "Video ရှည်တွေကို file တစ်ခုတည်းအဖြစ် မပို့ဘူး။ Worker က version တစ်ခုချင်းကို စက္ကန့်အနည်းငယ်စီ **segment** တွေ ဖြတ်ပြီး playlist (HLS ဒါမှမဟုတ် DASH) ရေးတယ်။ Player က ဖွင့်နေတာထက် နည်းနည်းရှေ့ကနေ segment တွေကို တစ်ခုပြီး တစ်ခု download လုပ်တယ်။",
          "Segment တိုင်း quality အမျိုးမျိုးနဲ့ ရှိတော့ player က segment အလိုက် ပြောင်းနိုင်တယ် — wifi မှာ 720p၊ signal အားနည်းရင် 360p၊ မရပ်ဘဲ။ Segment တွေက သေးပြီး မပြောင်းတဲ့ file တွေ၊ CDN တွေ အကောင်းဆုံး cache လုပ်တဲ့ အမျိုးအစားပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "Adaptive bitrate streaming keeps video playing on bad networks by lowering quality instead of buffering.",
        my: "Adaptive bitrate streaming က network ဆိုးရင် buffer မလုပ်ဘဲ quality လျှော့ပြီး video ကို ဆက်ဖွင့်ထားပေးတယ်။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "Never trust an upload", my: "Upload ကို ဘယ်တော့မှ မယုံနဲ့" },
      short: { en: "Safety", my: "လုံခြုံရေး" },
      metrics: tiles(12, 25),
      sceneState: { visible: [...pipeline], mode: "processing", extras: crowd },
      panel: {
        title: { en: 'BEFORE "READY"', my: '"READY" မတိုင်ခင်' },
        lines: [
          {
            en: "size and type limits in the URL",
            my: "URL ထဲမှာ size နဲ့ type ကန့်သတ်",
          },
          {
            en: "check real content, not the name",
            my: "နာမည် မဟုတ်ဘဲ တကယ့် content စစ်",
          },
          { en: "scan for malware", my: "malware scan" },
          {
            en: "private files: signed, expiring GETs",
            my: "private file: သက်တမ်းရှိ signed GET",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Anything users upload is hostile until proven otherwise. A file named cake.mp4 may be an executable, a huge decompression bomb, or a perfectly valid video that crashes your decoder. Limit size and type in the signed URL, then let the worker **check the real content**, scan it, and only then mark it ready.",
          "Not every file is public. Private files, like ID documents or paid courses, stay in a private bucket and are served with **short-lived signed download URLs**, issued only after checking the viewer may see them.",
        ],
        my: [
          "User upload လုပ်တဲ့ အရာမှန်သမျှကို မသက်သေပြမချင်း ရန်လိုတယ်လို့ သဘောထားပါ။ cake.mp4 လို့ နာမည်ပေးထားတဲ့ file က executable ဖြစ်နိုင်တယ်၊ ကြီးမားတဲ့ decompression bomb ဖြစ်နိုင်တယ်၊ ဒါမှမဟုတ် decoder ကို crash စေတဲ့ မှန်ကန်တဲ့ video တစ်ခု ဖြစ်နိုင်တယ်။ Signed URL မှာ size နဲ့ type ကန့်သတ်ပြီး worker က **တကယ့် content ကို စစ်**၊ scan လုပ်ပြီးမှ ready လို့ မှတ်ပါ။",
          "File တိုင်း public မဟုတ်ဘူး။ ID စာရွက်၊ ပိုက်ဆံပေးရတဲ့ course လို private file တွေက private bucket ထဲမှာ နေပြီး ကြည့်သူ ကြည့်ခွင့်ရှိကြောင်း စစ်ပြီးမှ ထုတ်ပေးတဲ့ **သက်တမ်းတို signed download URL** နဲ့ ပေးတယ်။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Serve user uploads from a separate domain, so a malicious file can never run scripts with your main site's cookies.",
        my: "User upload တွေကို domain သီးခြားကနေ ပေးပါ၊ ဒါမှ အန္တရာယ်ရှိတဲ့ file က main site ရဲ့ cookie တွေနဲ့ script ဘယ်တော့မှ မ run နိုင်မယ်။",
      },
    },
    {
      kind: "tradeoff",
      title: { en: "Storage keeps growing", my: "Storage က ကြီးထွားနေ" },
      short: { en: "Costs", my: "ကုန်ကျစရိတ်" },
      metrics: tiles(10, 25, 97),
      sceneState: { visible: [...serving], mode: "servecdn", extras: crowd },
      panel: {
        title: { en: "STORAGE CLASSES", my: "STORAGE CLASS" },
        lines: [
          { en: "hot       new, often viewed", my: "hot       အသစ်၊ ခဏခဏ ကြည့်" },
          {
            en: "cool      > 30 days, rarely",
            my: "cool      ရက် ၃၀ ကျော်၊ ရှားရှား",
          },
          {
            en: "archive   > 1 year, hours to fetch",
            my: "archive   ၁ နှစ်ကျော်၊ ယူဖို့ နာရီချီ",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Media only accumulates. Most videos are watched in their first week and almost never after. Storage services offer **cheaper classes** for rarely read data, and **lifecycle rules** move files there automatically, say to cool storage after 30 days and to archive after a year.",
          "Also delete what you don't need: originals once processed versions exist (if you're sure), abandoned uploads, and old versions. At petabyte scale, these rules are a large part of the bill.",
        ],
        my: [
          "Media က စုလာရုံပဲ။ Video အများစုကို ပထမ ရက်သတ္တပတ်မှာ ကြည့်ပြီး နောက်ပိုင်း သိပ်မကြည့်တော့ဘူး။ Storage service တွေက ရှားရှားပါးပါး ဖတ်တဲ့ data အတွက် **ဈေးပိုပေါတဲ့ class** တွေ ပေးတယ်၊ **lifecycle rule** တွေက file တွေကို အလိုလို ရွှေ့ပေးတယ် — ဥပမာ ရက် ၃၀ ကြာရင် cool storage၊ တစ်နှစ်ကြာရင် archive။",
          "မလိုတာတွေကိုလည်း ဖျက်ပါ — process လုပ်ပြီး version တွေ ရှိရင် original တွေ (သေချာရင်)၊ စွန့်ထားတဲ့ upload တွေ၊ version ဟောင်းတွေ။ Petabyte scale မှာ ဒီ rule တွေက bill ရဲ့ အစိတ်အပိုင်း အကြီးကြီး ဖြစ်တယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Napkin math again: 1 M uploads a day × 50 MB × 3 versions is about 150 TB a month. Lifecycle rules decide what that costs.",
        my: "Napkin math ပြန်သုံး — တစ်ရက် upload ၁ သန်း × 50 MB × version ၃ ခု ဆိုရင် တစ်လ 150 TB လောက်။ အဲ့ဒါ ဘယ်လောက် ကုန်မလဲ ဆိုတာ lifecycle rule တွေက ဆုံးဖြတ်တယ်။",
      },
    },
    {
      kind: "recap",
      title: { en: "Files & media", my: "File နှင့် media" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(10, 25, 97),
      sceneState: { visible: [...pipeline], mode: "processing", extras: crowd },
      body: {
        en: [
          "Keep bytes away from your servers and your database:",
          {
            list: [
              "The app hands out **signed URLs**; clients upload **straight to object storage**, in resumable **parts**.",
              "A storage event starts **background processing** on workers: versions, thumbnails, video segments.",
              "The **database** holds metadata and status; files are named by ID and never overwritten.",
              "A **CDN** serves the immutable results; video streams as small **segments** at adaptive quality.",
              "Validate and scan every upload, keep private files behind expiring URLs, and let **lifecycle rules** control storage costs.",
            ],
          },
        ],
        my: [
          "Byte တွေကို server နဲ့ database နဲ့ ဝေးဝေး ထား —",
          {
            list: [
              "App က **signed URL** ထုတ်ပေးတယ်၊ client တွေက ဆက်လုပ်လို့ရတဲ့ **အပိုင်း** လိုက် **object storage ဆီ တိုက်ရိုက်** upload လုပ်တယ်။",
              "Storage event က worker တွေပေါ်မှာ **နောက်ကွယ် process** ကို စတယ် — version၊ thumbnail၊ video segment။",
              "**Database** က metadata နဲ့ status ကို ကိုင်တယ်၊ file တွေကို ID နဲ့ နာမည်ပေးပြီး ဘယ်တော့မှ overwrite မလုပ်ဘူး။",
              "**CDN** က မပြောင်းတဲ့ ရလဒ်တွေကို ပေးတယ်၊ video က adaptive quality နဲ့ **segment** သေးသေးလေးတွေ အဖြစ် stream ဖြစ်တယ်။",
              "Upload တိုင်းကို စစ်ပြီး scan လုပ်၊ private file တွေကို သက်တမ်းရှိ URL နောက်မှာ ထား၊ storage ကုန်ကျစရိတ်ကို **lifecycle rule** တွေနဲ့ ထိန်း။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next section: Communication. It starts with REST, RPC & GraphQL: how services and clients talk to each other.",
        my: "နောက် section — ဆက်သွယ်ခြင်း။ REST, RPC & GraphQL နဲ့ စမယ် — service တွေနဲ့ client တွေ တစ်ခုနဲ့တစ်ခု ဘယ်လို ပြောကြလဲ။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "Why hand out signed URLs instead of streaming uploads through the app servers?",
        my: "App server ကနေ upload ကို ဖြတ်မပို့ဘဲ signed URL ဘာလို့ ပေးလဲ?",
      },
      choices: [
        { en: "App servers can't read files", my: "App server တွေ file မဖတ်နိုင်လို့" },
        { en: "Signed URLs are faster to type", my: "Signed URL ရိုက်ရ ပိုမြန်လို့" },
        {
          en: "Clients upload straight to object storage, so app servers stay free",
          my: "Client တွေ object storage ဆီ တိုက်ရိုက် upload လုပ်တော့ app server တွေ အားနေလို့",
        },
        { en: "It hides the file size", my: "File size ကို ဖုံးလို့" },
      ],
      answer: 2,
      why: {
        en: "Big uploads tie up app servers for minutes. A short-lived signed URL lets storage take the bytes directly.",
        my: "Upload ကြီးတွေက app server ကို မိနစ်ချီ ချုပ်ထားတယ်။ သက်တမ်းတို signed URL က storage ကို byte တွေ တိုက်ရိုက် ယူခွင့်ပေးတယ်။",
      },
    },
    {
      prompt: {
        en: "Where should thumbnails and video versions be made?",
        my: "Thumbnail နဲ့ video version တွေကို ဘယ်မှာ လုပ်သင့်လဲ?",
      },
      choices: [
        {
          en: "In the user's request, before responding",
          my: "Response မပြန်ခင် user ရဲ့ request ထဲမှာ",
        },
        {
          en: "On background workers started by a storage event",
          my: "Storage event က စတဲ့ background worker တွေပေါ်မှာ",
        },
        { en: "In the database", my: "Database ထဲမှာ" },
        { en: "In the CDN", my: "CDN ထဲမှာ" },
      ],
      answer: 1,
      why: {
        en: "Processing is slow and can fail; doing it in the background keeps uploads fast and lets jobs retry.",
        my: "Processing က နှေးပြီး fail ဖြစ်နိုင်တယ်၊ background မှာ လုပ်တော့ upload တွေ မြန်နေပြီး job တွေ retry လုပ်နိုင်တယ်။",
      },
    },
    {
      prompt: {
        en: "How should video be delivered so it starts fast on any connection?",
        my: "ဘယ် connection မှာမဆို မြန်မြန် စဖို့ video ကို ဘယ်လို ပို့သင့်လဲ?",
      },
      choices: [
        { en: "One big file", my: "File ကြီး တစ်ခုတည်း" },
        {
          en: "Small segments at adaptive quality, from a CDN",
          my: "CDN ကနေ adaptive quality နဲ့ segment သေးသေးလေးတွေ",
        },
        { en: "Through the database", my: "Database ကနေ" },
        { en: "By email", my: "Email နဲ့" },
      ],
      answer: 1,
      why: {
        en: "The player fetches a few seconds at a time and switches quality as bandwidth changes.",
        my: "Player က တစ်ခါမှာ စက္ကန့် အနည်းငယ်စာ ယူပြီး bandwidth ပြောင်းသလို quality ပြောင်းတယ်။",
      },
    },
  ],
} satisfies LessonInput;
