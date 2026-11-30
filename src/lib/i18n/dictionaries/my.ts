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
    previewLink: "Lesson player ကို ကြိုကြည့်မယ်",
  },
  lesson: {
    stepTitle: "အဆင့် {n}",
    stepOf: "{total} ဆင့်ထဲက အဆင့် {n}",
    minutes: "{n} မိနစ်",
    placeholder: "Lesson player ကို မကြာခင် ထည့်ပေးပါမယ်။",
  },
  notFound: {
    title: "စာမျက်နှာ ရှာမတွေ့ပါ",
    body: "ဒီစာမျက်နှာ မရှိပါဘူး၊ ဒါမှမဟုတ် နေရာပြောင်းသွားပါပြီ။",
  },
};
