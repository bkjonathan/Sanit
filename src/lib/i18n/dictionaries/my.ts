import type { Dictionary } from "./en";

/**
 * Myanmar dictionary. Natural spoken-tech Burmese: technical terms stay in
 * English inside Burmese sentences. Drafts — the owner reviews these.
 */
export const my: Dictionary = {
  meta: {
    siteName: "Scale Notes",
    description:
      "System design ကို animation နဲ့ တစ်ဆင့်ချင်း ရှင်းပြထားတဲ့ အင်္ဂလိပ်/မြန်မာ interactive course။",
  },
  common: {
    skipToContent: "Content ဆီ တန်းသွားမယ်",
    backHome: "Home ကို ပြန်သွားမယ်",
  },
  locale: {
    label: "ဘာသာစကား",
    self: "မြန်မာ",
    names: { en: "English", my: "မြန်မာ" },
  },
  theme: {
    label: "Theme",
    names: {
      system: "System အတိုင်း",
      paper: "စက္ကူ",
      night: "ညဘက်",
      blueprint: "Blueprint",
      terminal: "Terminal",
      contrast: "Contrast မြင့်",
    },
  },
  home: {
    tagline: "System design ကို တစ်ဆင့်ချင်း လေ့လာကြမယ်။",
    placeholder: "Course ကို တည်ဆောက်နေဆဲပါ။ Lesson တွေ မကြာခင် ဒီမှာ ပေါ်လာပါမယ်။",
  },
  course: {
    sections: {
      foundations: "အခြေခံ",
      scaling: "Scale လုပ်ခြင်း",
      "data-storage": "Data နှင့် Storage",
      communication: "ဆက်သွယ်ခြင်း",
      reliability: "ယုံကြည်စိတ်ချရမှု",
      architecture: "Architecture",
      security: "လုံခြုံရေး",
      shipping: "Ship လုပ်ခြင်း",
      "whole-systems": "System အပြည့်အစုံ",
    },
    levels: {
      beginner: "အခြေခံ",
      intermediate: "အလယ်အလတ်",
      advanced: "အဆင့်မြင့်",
    },
    comingSoon: "မကြာခင် လာမယ်",
    overview: "Course တစ်ခုလုံး",
  },
  lesson: {
    stepTitle: "အဆင့် {n}",
    stepOf: "{total} ဆင့်ထဲက အဆင့် {n}",
    minutes: "{n} မိနစ်",
    steps: "{n} ဆင့်",
    lessonOf: "သင်ခန်းစာ {n} ({total} ခုထဲက)",
    breadcrumb: "လမ်းကြောင်း",
    inLesson: "ဒီသင်ခန်းစာမှာ",
    stepsNav: "သင်ခန်းစာ အဆင့်များ",
    kinds: {
      problem: "ပြဿနာ",
      insight: "သတိပြုမိချက်",
      solution: "ဖြေရှင်းနည်း",
      technique: "နည်းစနစ်",
      tradeoff: "အပေးအယူ",
      recap: "အနှစ်ချုပ်",
    },
    callouts: {
      watch: "သတိထားရန်",
      key: "အဓိက အယူအဆ",
      good: "သိထားသင့်တာ",
      next: "နောက်သင်ခန်းစာ",
    },
    changed: "ဘာပြောင်းသွားလဲ",
    changeSigns: { "+": "ထည့်", "-": "ဖယ်", "~": "ပြောင်း" },
    learn: "သင်ယူရမယ့် အရာများ",
    back: "နောက်သို့",
    next: "ရှေ့ဆက်: {step}",
    nextLesson: "နောက်သင်ခန်းစာ: {title}",
    complete: "သင်ခန်းစာ ပြီးပါပြီ",
    hint: {
      step: "အဆင့်ပြောင်း",
      replay: "ပြန်ကြည့်",
      pause: "ခဏရပ်",
      space: "Space",
    },
  },
  scene: {
    diagram: "System ပုံ: {nodes}",
    nodes: {
      users: "User တွေ",
      client: "Client",
      app: "App Server",
      cache: "Cache",
      db: "Database",
      lb: "Load balancer",
      cdn: "CDN",
      queue: "Queue",
      worker: "Worker",
      replica: "Replica",
      shard: "Shard",
      crawler: "crawler",
      admin: "Admin",
    },
    cacheDetail: "memory ထဲမှာ",
    usersCount: "user {n}",
    dbCaption: "database",
    tagsLabel: "ပုံပေါ်က မှတ်ချက်တွေ",
    legend: {
      label: "Packet အရောင်များ",
      request: "request",
      response: "အဖြေ (response)",
      miss: "cache miss",
      fill: "cache ဖြည့် / write",
      invalidate: "ဖျက် (invalidate)",
      notfound: "မတွေ့ (not found)",
    },
    controls: {
      replay: "ပြန်ကြည့်",
      pause: "ခဏရပ်",
    },
    metrics: {
      p95: "P95 ကြာချိန်",
      hitRate: "Cache hit rate",
      dbCpu: "Database CPU",
      data: "ပြနေတဲ့ data",
    },
    metricWords: {
      fresh: "အသစ်",
      stale: "ဟောင်း",
    },
  },
  notFound: {
    title: "စာမျက်နှာ ရှာမတွေ့ပါ",
    body: "ဒီစာမျက်နှာ မရှိပါဘူး၊ ဒါမှမဟုတ် နေရာပြောင်းသွားပါပြီ။",
  },
};
