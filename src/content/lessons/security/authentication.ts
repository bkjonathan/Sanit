import type { LessonInput } from "@/lib/content/schema";

/**
 * Authentication: proving who a user is. Passwords and how to store them,
 * sessions vs tokens, credential stuffing, MFA, identity providers with
 * OpenID Connect, passkeys, and the weak spots: logout and recovery.
 * Burmese is natural spoken-tech Burmese; the owner reviews it.
 */

type Metrics = LessonInput["steps"][number]["metrics"];

function tiles(takeovers: number, p95: number): Metrics {
  return [
    {
      id: "takeovers",
      value: takeovers,
      health: takeovers === 0 ? "ok" : takeovers <= 5 ? "warn" : "bad",
    },
    {
      id: "p95",
      value: p95,
      unit: "ms",
      health: p95 < 300 ? "ok" : p95 < 800 ? "warn" : "bad",
    },
  ];
}

const base = ["client", "app", "db"] as const;

export default {
  slug: "authentication",
  section: "security",
  order: 1,
  minutes: 12,
  level: "intermediate",
  title: { en: "Authentication", my: "Authentication" },
  summary: {
    en: "Prove who a user is, and keep proving it on every request. Storing passwords, sessions and tokens, stopping stolen passwords, MFA, identity providers and passkeys.",
    my: "User ဘယ်သူလဲ ဆိုတာ သက်သေပြပြီး request တိုင်းမှာ ဆက်သက်သေပြမယ်။ Password သိမ်းနည်း၊ session နဲ့ token၊ ခိုးထားတဲ့ password ကို တားနည်း၊ MFA၊ identity provider နဲ့ passkey။",
  },
  learn: [
    {
      unlockAtStep: 2,
      en: "How to store passwords",
      my: "Password ကို ဘယ်လို သိမ်းမလဲ",
    },
    {
      unlockAtStep: 4,
      en: "Sessions vs tokens",
      my: "Session နဲ့ token",
    },
    {
      unlockAtStep: 6,
      en: "Credential stuffing and MFA",
      my: "Credential stuffing နဲ့ MFA",
    },
    {
      unlockAtStep: 7,
      en: "Signing in with an identity provider",
      my: "Identity provider နဲ့ sign in",
    },
    {
      unlockAtStep: 8,
      en: "Passkeys",
      my: "Passkey",
    },
  ],
  scene: {
    nodes: ["client", "crawler", "app", "db", "cache", "svc"],
    layout: {
      client: { x: 85, y: 320 },
      crawler: { x: 85, y: 150 },
      app: { x: 270, y: 210 },
      db: { x: 430, y: 320 },
      cache: { x: 420, y: 85 },
      svc: { x: 560, y: 205 },
    },
    panel: "top-left",
    names: {
      client: { en: "Browser", my: "Browser" },
      crawler: { en: "bot", my: "bot" },
      app: { en: "API", my: "API" },
      db: { en: "users db", my: "users db" },
      cache: { en: "Sessions", my: "Sessions" },
      svc: { en: "Identity provider", my: "Identity provider" },
    },
    legend: {
      fill: { en: "credentials", my: "credentials" },
      handshake: { en: "verify / sign", my: "စစ် / sign" },
      lookup: { en: "lookup / challenge", my: "lookup / challenge" },
      error: { en: "refused", my: "ငြင်း" },
    },
  },
  steps: [
    {
      kind: "problem",
      title: { en: "Who is this?", my: "ဒါ ဘယ်သူလဲ" },
      short: { en: "Passwords", my: "Password" },
      metrics: tiles(40, 220),
      sceneState: { visible: [...base], mode: "login" },
      tags: [
        {
          anchor: "db",
          tone: "bad",
          en: "old table: password in plain text",
          my: "table ဟောင်း: password ကို plain text",
        },
      ],
      body: {
        en: [
          "A savings app lets people log in with an email and password. **Authentication** is the first job: proving that this request really comes from the account's owner. The password travels over HTTPS and the API compares it with what's stored.",
          "The app's first version stored passwords as plain text. Then a backup leaked. Because people reuse passwords, attackers didn't just get into this app: 40 accounts a month were taken over, here and elsewhere.",
        ],
        my: [
          "Saving app တစ်ခုက email နဲ့ password နဲ့ login ဝင်ခွင့်ပေးတယ်။ **Authentication** က ပထမ အလုပ်ပဲ — ဒီ request က account ပိုင်ရှင်ဆီက တကယ် လာတာ သက်သေပြတာ။ Password က HTTPS ပေါ်က သွားပြီး API က သိမ်းထားတာနဲ့ နှိုင်းယှဉ်တယ်။",
          "App ရဲ့ ပထမ version က password တွေကို plain text အဖြစ် သိမ်းခဲ့တယ်။ အဲ့နောက် backup တစ်ခု ပေါက်ကြားသွားတယ်။ လူတွေ password ကို ထပ်ခါထပ်ခါ သုံးကြတော့ တိုက်ခိုက်သူတွေ ဒီ app ထဲပဲ မဟုတ်ဘူး — ဒီမှာရော တခြားမှာရော တစ်လ account ၄၀ ခိုးယူခံရတယ်။",
        ],
      },
      callout: {
        kind: "key",
        en: "Assume your database will leak one day. Design so that a leak doesn't hand out working passwords.",
        my: "ကိုယ့် database တစ်နေ့ ပေါက်ကြားမယ်လို့ ယူဆပါ။ ပေါက်ကြားရင် အလုပ်လုပ်တဲ့ password တွေ မပေးမိအောင် design လုပ်ပါ။",
      },
    },
    {
      kind: "solution",
      title: { en: "Store slow hashes", my: "နှေးတဲ့ hash ကို သိမ်း" },
      short: { en: "Hashing", my: "Hashing" },
      metrics: tiles(12, 300),
      sceneState: { visible: [...base], mode: "login" },
      panel: {
        title: {
          en: "STORE, NEVER THE PASSWORD",
          my: "PASSWORD ကို ဘယ်တော့မှ မသိမ်း",
        },
        lines: [
          { en: "argon2id(password, salt) → hash" },
          { en: "salt: random, per user", my: "salt: user တစ်ယောက်ချင်း random" },
          {
            en: "tuned to ~250 ms per check",
            my: "စစ်တိုင်း ~250 ms ကြာအောင် ချိန်",
            highlight: true,
          },
          {
            en: "✗ plain text  ✗ MD5  ✗ SHA-256",
            my: "✗ plain text  ✗ MD5  ✗ SHA-256",
          },
        ],
      },
      body: {
        en: [
          "Never store a password. Store a **slow, salted hash** made with an algorithm built for it (argon2id, bcrypt or scrypt). At login, hash what was typed the same way and compare. A random **salt** per user means identical passwords get different hashes.",
          '"Slow" is the point: about a quarter of a second per check is nothing for a user logging in, but makes guessing billions of passwords from a leaked table impractical. Fast hashes like SHA-256 can be tried billions of times a second.',
        ],
        my: [
          "Password ကို ဘယ်တော့မှ မသိမ်းပါနဲ့။ အဲ့ဒီအတွက် လုပ်ထားတဲ့ algorithm (argon2id၊ bcrypt ဒါမှမဟုတ် scrypt) နဲ့ လုပ်ထားတဲ့ **နှေးပြီး salt ပါတဲ့ hash** ကို သိမ်းပါ။ Login ဝင်တဲ့အခါ ရိုက်ထည့်တာကို အဲ့နည်းအတိုင်း hash လုပ်ပြီး နှိုင်းယှဉ်ပါ။ User တစ်ယောက်ချင်း random **salt** ကြောင့် password တူတွေ hash မတူဘူး။",
          '"နှေး" တာက အဓိကပဲ — စစ်တိုင်း စက္ကန့်ရဲ့ လေးပုံတစ်ပုံလောက်က login ဝင်တဲ့ user အတွက် ဘာမှ မဟုတ်ဘူး၊ ဒါပေမဲ့ ပေါက်ကြားတဲ့ table ကနေ password ဘီလီယံချီ ခန့်မှန်းဖို့ လက်တွေ့မကျအောင် လုပ်တယ်။ SHA-256 လို မြန်တဲ့ hash တွေကို တစ်စက္ကန့် ဘီလီယံချီ စမ်းလို့ရတယ်။',
        ],
      },
      callout: {
        kind: "good",
        en: "Use your framework's password library rather than calling a hash function yourself. It handles salts, parameters and upgrades.",
        my: "Hash function ကို ကိုယ်တိုင် မခေါ်ဘဲ ကိုယ့် framework ရဲ့ password library ကို သုံးပါ။ Salt၊ parameter နဲ့ upgrade တွေကို ကိုင်တွယ်ပေးတယ်။",
      },
      changes: [
        {
          sign: "~",
          en: "Plain text → argon2id hashes",
          my: "Plain text → argon2id hash",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Stay logged in: sessions", my: "Login ဝင်ထားဆဲ — session" },
      short: { en: "Sessions", my: "Session" },
      metrics: tiles(12, 120),
      sceneState: { visible: [...base, "cache"], mode: "sessioncookie" },
      panel: {
        title: { en: "SESSION COOKIE", my: "SESSION COOKIE" },
        lines: [
          { en: "Set-Cookie: sid=9f2c…;" },
          { en: "  HttpOnly; Secure;" },
          { en: "  SameSite=Lax; Max-Age=86400", highlight: true },
        ],
      },
      body: {
        en: [
          "Users shouldn't type their password on every click. After login, the API creates a **session**: a random ID stored server-side with the user's details, sent to the browser in a cookie. Each request brings the cookie, and the API looks the session up.",
          "Mark the cookie **HttpOnly** (scripts can't read it), **Secure** (HTTPS only) and **SameSite** (not sent on most cross-site requests). Logging out simply deletes the session.",
        ],
        my: [
          "User တွေ click တိုင်း password မရိုက်သင့်ဘူး။ Login ပြီးရင် API က **session** တစ်ခု ဖန်တီးတယ် — user အချက်အလက်နဲ့ server ဘက်မှာ သိမ်းထားတဲ့ random ID တစ်ခု၊ browser ဆီ cookie နဲ့ ပို့တယ်။ Request တိုင်း cookie ပါလာပြီး API က session ကို ရှာတယ်။",
          "Cookie ကို **HttpOnly** (script တွေ မဖတ်နိုင်)၊ **Secure** (HTTPS သီးသန့်) နဲ့ **SameSite** (cross-site request အများစုမှာ မပို့) လို့ မှတ်ပါ။ Logout က session ကို ဖျက်ရုံပဲ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Create a new session ID at login. Reusing one set before login lets an attacker who planted it ride along (session fixation).",
        my: "Login မှာ session ID အသစ် ဖန်တီးပါ။ Login မတိုင်ခင် သတ်မှတ်ထားတာကို ပြန်သုံးရင် အဲ့ဒါကို ထည့်ထားတဲ့ တိုက်ခိုက်သူက လိုက်ပါလို့ရတယ် (session fixation)။",
      },
      changes: [
        {
          sign: "+",
          en: "Session store + secure cookie",
          my: "Session store + secure cookie",
        },
      ],
    },
    {
      kind: "technique",
      title: { en: "Tokens for apps and APIs", my: "App နဲ့ API အတွက် token" },
      short: { en: "Tokens", my: "Token" },
      metrics: tiles(12, 90),
      sceneState: { visible: [...base, "svc"], mode: "tokencheck" },
      panel: {
        title: { en: "ACCESS + REFRESH", my: "ACCESS + REFRESH" },
        lines: [
          {
            en: "access token  signed, 15 min",
            my: "access token  sign ထား၊ ၁၅ မိနစ်",
          },
          {
            en: "  checked by signature, no lookup",
            my: "  signature နဲ့ စစ်၊ ရှာစရာမလို",
          },
          {
            en: "refresh token stored, 30 days, revocable",
            my: "refresh token သိမ်းထား၊ ရက် ၃၀၊ ရုပ်သိမ်းနိုင်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Mobile apps and APIs often use **tokens** instead: a signed access token (often a JWT) carrying the user ID and an expiry. Any service with the public key can check it, without a lookup, which suits many services.",
          "Tokens can't easily be revoked, so keep access tokens **short-lived** (minutes) and pair them with a **refresh token** that's stored server-side and can be revoked on logout or suspicion.",
        ],
        my: [
          "Mobile app နဲ့ API တွေက အဲ့အစား **token** တွေ သုံးလေ့ရှိတယ် — user ID နဲ့ သက်တမ်းကုန်ချိန် ပါတဲ့ sign ထားတဲ့ access token (များသောအားဖြင့် JWT)။ Public key ရှိတဲ့ ဘယ် service မဆို ရှာစရာမလိုဘဲ စစ်နိုင်တယ်၊ service အများကြီးနဲ့ ကိုက်တယ်။",
          "Token တွေကို အလွယ်တကူ ရုပ်သိမ်းလို့ မရတော့ access token တွေကို **သက်တမ်းတို** (မိနစ်ပိုင်း) ထားပြီး server ဘက်မှာ သိမ်းထား၊ logout ဒါမှမဟုတ် သံသယရှိရင် ရုပ်သိမ်းလို့ရတဲ့ **refresh token** နဲ့ တွဲပါ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "Don't put tokens in localStorage on the web: any injected script can read them. HttpOnly cookies are safer for browsers.",
        my: "Web မှာ token တွေကို localStorage ထဲ မထည့်ပါနဲ့ — ထိုးသွင်းထားတဲ့ ဘယ် script မဆို ဖတ်နိုင်တယ်။ Browser အတွက် HttpOnly cookie က ပိုလုံခြုံတယ်။",
      },
    },
    {
      kind: "problem",
      title: { en: "Stolen passwords, at scale", my: "ခိုးထားတဲ့ password၊ အစုလိုက်" },
      short: { en: "Stuffing", my: "Stuffing" },
      metrics: tiles(6, 120),
      sceneState: {
        visible: [...base, "crawler"],
        mode: "stuffing",
      },
      tags: [
        {
          anchor: "crawler",
          tone: "bad",
          en: "trying 2 M leaked pairs",
          my: "ပေါက်ကြားတဲ့ အတွဲ ၂ သန်း စမ်း",
        },
      ],
      body: {
        en: [
          "Even with perfect hashing here, people reuse passwords from **other** sites that leaked. Bots try millions of known email and password pairs against your login: **credential stuffing**. A small percentage work.",
          "Rate limits per account and per IP, and checking new passwords against known breach lists, cut that down. But some stolen passwords will always be correct.",
        ],
        my: [
          "ဒီမှာ hashing ပြီးပြည့်စုံတာတောင် လူတွေက ပေါက်ကြားခဲ့တဲ့ **တခြား** site တွေက password တွေကို ပြန်သုံးကြတယ်။ Bot တွေက သိပြီးသား email နဲ့ password အတွဲ သန်းချီကို ကိုယ့် login ပေါ်မှာ စမ်းကြတယ် — **credential stuffing**။ ရာခိုင်နှုန်း အနည်းငယ် အလုပ်ဖြစ်တယ်။",
          "Account အလိုက်၊ IP အလိုက် rate limit နဲ့ password အသစ်တွေကို သိပြီးသား breach စာရင်းနဲ့ စစ်တာက အဲ့ဒါကို လျှော့ပေးတယ်။ ဒါပေမဲ့ ခိုးထားတဲ့ password တချို့က အမြဲ မှန်နေမှာပဲ။",
        ],
      },
      callout: {
        kind: "key",
        en: "A correct password only proves someone knows it. For anything valuable, require a second proof.",
        my: "မှန်တဲ့ password က တစ်ယောက်ယောက် သိတယ် ဆိုတာကိုပဲ သက်သေပြတယ်။ တန်ဖိုးရှိတဲ့ အရာမှန်သမျှအတွက် ဒုတိယ သက်သေ တောင်းပါ။",
      },
    },
    {
      kind: "solution",
      title: { en: "A second factor", my: "ဒုတိယ factor" },
      short: { en: "MFA", my: "MFA" },
      metrics: tiles(1, 300),
      sceneState: { visible: [...base], mode: "mfa" },
      panel: {
        title: { en: "SECOND FACTORS", my: "ဒုတိယ FACTOR များ" },
        lines: [
          {
            en: "SMS code      better than nothing",
            my: "SMS code      ဘာမှမရှိတာထက် ကောင်း",
          },
          { en: "app code (TOTP) good", my: "app code (TOTP) ကောင်း" },
          {
            en: "passkey / security key  best",
            my: "passkey / security key  အကောင်းဆုံး",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "**Multi-factor authentication** asks for something you know (the password) and something you have (your phone or a security key). A bot holding a leaked password can't produce the six-digit code from the user's authenticator app.",
          "Takeovers drop from six a month to about one. Require MFA for risky actions like new devices, payouts and changing the email address, even if you don't require it at every login.",
        ],
        my: [
          "**Multi-factor authentication** က သိတဲ့အရာ (password) နဲ့ ကိုင်ထားတဲ့အရာ (ဖုန်း ဒါမှမဟုတ် security key) နှစ်ခုလုံး တောင်းတယ်။ ပေါက်ကြားတဲ့ password ကိုင်ထားတဲ့ bot က user ရဲ့ authenticator app ထဲက ဂဏန်း ခြောက်လုံး code ကို မထုတ်နိုင်ဘူး။",
          "ခိုးယူခံရတာ တစ်လ ၆ ကနေ ၁ လောက် ကျသွားတယ်။ Login တိုင်းမှာ မတောင်းရင်တောင် device အသစ်၊ ငွေထုတ်ယူ၊ email ပြောင်းတာလို အန္တရာယ်ရှိတဲ့ လုပ်ဆောင်ချက်တွေအတွက် MFA တောင်းပါ။",
        ],
      },
      callout: {
        kind: "watch",
        en: "SMS codes can be stolen by SIM swapping, and any code can be phished by a fake login page. Prefer app codes or passkeys.",
        my: "SMS code တွေကို SIM swap နဲ့ ခိုးလို့ရတယ်၊ code မှန်သမျှကို အတု login page နဲ့ phish လုပ်လို့ရတယ်။ App code ဒါမှမဟုတ် passkey ကို ဦးစားပေးပါ။",
      },
      changes: [
        {
          sign: "+",
          en: "MFA with an authenticator app",
          my: "Authenticator app နဲ့ MFA",
        },
      ],
    },
    {
      kind: "technique",
      title: {
        en: "Let an identity provider do it",
        my: "Identity provider ကို လုပ်ခိုင်း",
      },
      short: { en: "OIDC", my: "OIDC" },
      metrics: tiles(1, 400),
      sceneState: { visible: [...base, "svc"], mode: "oidc" },
      panel: {
        title: { en: "OPENID CONNECT", my: "OPENID CONNECT" },
        lines: [
          {
            en: "1. browser → provider: sign in",
            my: "၁. browser → provider: sign in",
          },
          {
            en: "2. provider → browser: one-time code",
            my: "၂. provider → browser: တစ်ခါသုံး code",
          },
          {
            en: "3. API ↔ provider: code → tokens",
            my: "၃. API ↔ provider: code → token",
          },
          {
            en: "4. API reads who it is from the ID token",
            my: "၄. API က ID token ကနေ ဘယ်သူလဲ ဖတ်",
            highlight: true,
          },
        ],
      },
      body: {
        en: [
          "Building login well is a lot of work: hashing, MFA, recovery, breach detection. Many apps hand it to an **identity provider** (Google, Microsoft, Auth0, Keycloak) using **OpenID Connect**, built on OAuth 2.",
          "The browser signs in at the provider, comes back with a one-time code, and your API exchanges that code, server to server, for tokens saying who the user is. Your app never sees the password at all.",
        ],
        my: [
          "Login ကို ကောင်းကောင်း တည်ဆောက်တာ အလုပ်များတယ် — hashing၊ MFA၊ recovery၊ breach စစ်ဆေးမှု။ App အများကြီးက **OpenID Connect** (OAuth 2 ပေါ် တည်ဆောက်ထား) သုံးပြီး **identity provider** (Google၊ Microsoft၊ Auth0၊ Keycloak) ဆီ လွှဲပေးကြတယ်။",
          "Browser က provider မှာ sign in ဝင်ပြီး တစ်ခါသုံး code နဲ့ ပြန်လာတယ်၊ ကိုယ့် API က အဲ့ code ကို server ချင်း user ဘယ်သူလဲ ပြောတဲ့ token တွေနဲ့ လဲတယ်။ ကိုယ့် app က password ကို လုံးဝ မမြင်ရဘူး။",
        ],
      },
      callout: {
        kind: "key",
        en: 'OAuth 2 is about granting access; OpenID Connect adds identity on top. For "sign in with…", you want OIDC.',
        my: 'OAuth 2 က access ပေးတာအကြောင်းပဲ၊ OpenID Connect က အပေါ်မှာ identity ထပ်ထည့်တယ်။ "…နဲ့ sign in" အတွက် OIDC လိုတယ်။',
      },
    },
    {
      kind: "solution",
      title: { en: "Passkeys", my: "Passkey" },
      short: { en: "Passkeys", my: "Passkey" },
      metrics: tiles(0, 250),
      sceneState: { visible: [...base], mode: "passkey" },
      tags: [
        {
          anchor: "client",
          tone: "good",
          en: "signs with a key that never leaves",
          my: "အပြင်မထွက်တဲ့ key နဲ့ sign",
        },
      ],
      body: {
        en: [
          "**Passkeys** (WebAuthn) replace the password. At sign-up, the device creates a key pair and gives the site only the **public key**. To log in, the site sends a random challenge; the device signs it after a fingerprint or face check, and the site verifies the signature.",
          "There's nothing to leak (the server holds only public keys) and nothing to phish: the device only signs for the real site's domain. Takeovers fall to almost zero.",
        ],
        my: [
          "**Passkey** (WebAuthn) တွေက password ကို အစားထိုးတယ်။ Sign up လုပ်တဲ့အခါ device က key pair တစ်ခု ဖန်တီးပြီး site ကို **public key** ပဲ ပေးတယ်။ Login ဝင်ဖို့ site က random challenge တစ်ခု ပို့တယ်၊ device က လက်ဗွေ ဒါမှမဟုတ် မျက်နှာ စစ်ပြီးမှ sign လုပ်တယ်၊ site က signature ကို စစ်တယ်။",
          "ပေါက်ကြားစရာ ဘာမှ မရှိဘူး (server က public key ပဲ ကိုင်ထားတယ်)၊ phish လုပ်စရာလည်း မရှိဘူး — device က တကယ့် site ရဲ့ domain အတွက်ပဲ sign လုပ်တယ်။ ခိုးယူခံရတာ သုည နီးပါး ကျသွားတယ်။",
        ],
      },
      callout: {
        kind: "good",
        en: "Offer passkeys alongside passwords at first, and let people move over as their devices support them.",
        my: "အစပိုင်းမှာ password နဲ့ ဘေးချင်းယှဉ် passkey ပေးပါ၊ device တွေ support လုပ်လာသလို လူတွေကို ပြောင်းခွင့်ပေးပါ။",
      },
      changes: [{ sign: "+", en: "Passkey sign-in", my: "Passkey sign-in" }],
    },
    {
      kind: "tradeoff",
      title: { en: "The weak edges", my: "အားနည်းတဲ့ အစွန်းများ" },
      short: { en: "Edges", my: "အစွန်း" },
      metrics: tiles(0, 250),
      sceneState: { visible: [...base, "cache"], mode: "sessioncookie" },
      panel: {
        title: { en: "OFTEN FORGOTTEN", my: "မေ့လေ့ရှိတာ" },
        lines: [
          {
            en: "account recovery = a login path",
            my: "account recovery = login လမ်းကြောင်း",
            highlight: true,
          },
          {
            en: "log out everywhere after a reset",
            my: "reset ပြီးရင် နေရာတိုင်း logout",
          },
          {
            en: "idle and absolute session expiry",
            my: "idle နဲ့ absolute session သက်တမ်း",
          },
          {
            en: 'same error for "no user" and "wrong password"',
            my: '"user မရှိ" နဲ့ "password မှား" error တူတူ',
          },
        ],
      },
      body: {
        en: [
          'Attackers go around strong logins, not through them. **Account recovery** is a second way in: if "forgot password" only needs access to an email or a support call, that\'s your real security level. Protect it as carefully as login.',
          "After a password reset, end every other session. Expire idle sessions, and give long sessions an absolute limit. And don't reveal which emails have accounts through different error messages.",
        ],
        my: [
          'တိုက်ခိုက်သူတွေက ခိုင်မာတဲ့ login ကို ဖြတ်မဝင်ဘဲ ပတ်ဝင်ကြတယ်။ **Account recovery** က ဒုတိယ ဝင်ပေါက်ပဲ — "password မေ့သွား" က email access ဒါမှမဟုတ် support call ပဲ လိုရင် အဲ့ဒါ ကိုယ့် တကယ့် လုံခြုံရေး အဆင့်ပဲ။ Login လောက် ဂရုတစိုက် ကာကွယ်ပါ။',
          "Password reset ပြီးရင် တခြား session အားလုံးကို အဆုံးသတ်ပါ။ Idle session တွေကို သက်တမ်းကုန်စေပြီး ရှည်တဲ့ session တွေကို absolute limit ပေးပါ။ Error message မတူတာတွေကနေ ဘယ် email မှာ account ရှိလဲ မဖော်ပြပါနဲ့။",
        ],
      },
      callout: {
        kind: "next",
        en: "Authentication says who someone is. What they're allowed to do is Authorization, next.",
        my: "Authentication က တစ်ယောက်ယောက် ဘယ်သူလဲ ပြောတယ်။ သူ ဘာလုပ်ခွင့်ရှိလဲ ဆိုတာ Authorization — နောက်တစ်ခုပဲ။",
      },
    },
    {
      kind: "recap",
      title: { en: "Authentication", my: "Authentication" },
      short: { en: "Recap", my: "အနှစ်ချုပ်" },
      metrics: tiles(0, 250),
      sceneState: { visible: [...base], mode: "passkey" },
      body: {
        en: [
          "Prove it once, carry it safely, and make it hard to steal:",
          {
            list: [
              "Store passwords as **slow, salted hashes** (argon2id, bcrypt), never plain text or fast hashes.",
              "Keep users signed in with **sessions** in HttpOnly, Secure cookies, or **short-lived tokens** plus revocable refresh tokens.",
              "Stop credential stuffing with rate limits and breach checks, and require **MFA** for anything valuable.",
              "Consider an **identity provider** with OpenID Connect, and offer **passkeys**, which can't be leaked or phished.",
              "Guard account recovery as carefully as login, and end sessions after resets.",
            ],
          },
        ],
        my: [
          "တစ်ခါ သက်သေပြ၊ လုံလုံခြုံခြုံ သယ်၊ ခိုးရ ခက်အောင် လုပ် —",
          {
            list: [
              "Password တွေကို plain text ဒါမှမဟုတ် မြန်တဲ့ hash နဲ့ ဘယ်တော့မှ မဟုတ်ဘဲ **နှေးပြီး salt ပါတဲ့ hash** (argon2id၊ bcrypt) အဖြစ် သိမ်းပါ။",
              "HttpOnly၊ Secure cookie ထဲက **session** တွေ ဒါမှမဟုတ် ရုပ်သိမ်းလို့ရတဲ့ refresh token နဲ့ **သက်တမ်းတို token** တွေနဲ့ user တွေကို login ဝင်ထားစေပါ။",
              "Rate limit နဲ့ breach စစ်ဆေးမှုနဲ့ credential stuffing ကို တားပြီး တန်ဖိုးရှိတာမှန်သမျှအတွက် **MFA** တောင်းပါ။",
              "OpenID Connect နဲ့ **identity provider** ကို စဉ်းစားပြီး ပေါက်ကြားလို့ phish လုပ်လို့ မရတဲ့ **passkey** တွေ ပေးပါ။",
              "Account recovery ကို login လောက် ဂရုတစိုက် ကာကွယ်ပြီး reset ပြီးရင် session တွေ အဆုံးသတ်ပါ။",
            ],
          },
        ],
      },
      callout: {
        kind: "next",
        en: "Next: Authorization. Now that you know who's asking, decide what they may see and do.",
        my: "နောက်တစ်ခု — Authorization။ ဘယ်သူ မေးနေလဲ သိပြီဆိုတော့ သူ ဘာမြင်ခွင့်၊ ဘာလုပ်ခွင့် ရှိလဲ ဆုံးဖြတ်မယ်။",
      },
    },
  ],
  practice: [
    {
      prompt: {
        en: "How should passwords be stored?",
        my: "Password တွေကို ဘယ်လို သိမ်းသင့်လဲ?",
      },
      choices: [
        { en: "As SHA-256 hashes", my: "SHA-256 hash" },
        { en: "Encrypted with one key", my: "Key တစ်ခုနဲ့ encrypt" },
        {
          en: "As slow, salted hashes such as argon2id or bcrypt",
          my: "argon2id ဒါမှမဟုတ် bcrypt လို နှေးပြီး salt ပါ hash",
        },
        {
          en: "In plain text, in a safe database",
          my: "လုံခြုံတဲ့ database ထဲ plain text",
        },
      ],
      answer: 2,
      why: {
        en: "Slow hashes make guessing leaked hashes expensive; salts stop one guess cracking every matching password.",
        my: "နှေးတဲ့ hash တွေက ပေါက်ကြားတဲ့ hash တွေကို ခန့်မှန်းတာကို ဈေးကြီးစေတယ်၊ salt က ခန့်မှန်းချက် တစ်ခုက တူတဲ့ password အားလုံးကို မဖောက်နိုင်အောင် တားတယ်။",
      },
    },
    {
      prompt: {
        en: "Attackers try leaked email/password pairs from other sites. What helps most?",
        my: "Attacker တွေက တခြား site တွေက ပေါက်ကြားတဲ့ email/password တွဲတွေကို စမ်းတယ်။ ဘာက အများဆုံး ကူညီလဲ?",
      },
      choices: [
        { en: "Hiding the login page", my: "Login page ကို ဝှက်" },
        { en: "Longer session cookies", my: "Session cookie ပိုရှည်" },
        {
          en: "MFA, plus rate limits and breached-password checks",
          my: "MFA နဲ့ rate limit၊ ပေါက်ကြားပြီးသား password စစ်ဆေးမှု",
        },
        { en: "Changing the font", my: "Font ပြောင်း" },
      ],
      answer: 2,
      why: {
        en: "Credential stuffing uses correct passwords, so a second factor is what stops it; limits and breach checks slow it down.",
        my: "Credential stuffing က password မှန်တွေ သုံးတော့ ဒုတိယ factor က တားတာ၊ limit နဲ့ breach check က နှေးစေတယ်။",
      },
    },
    {
      prompt: {
        en: "Why are passkeys stronger than passwords?",
        my: "Passkey တွေက password ထက် ဘာလို့ ပိုခိုင်လဲ?",
      },
      choices: [
        { en: "They expire every day", my: "နေ့တိုင်း expire ဖြစ်လို့" },
        { en: "They're longer passwords", my: "Password ပိုရှည်လို့" },
        { en: "They're stored on the server", my: "Server ပေါ်မှာ သိမ်းလို့" },
        {
          en: "The private key never leaves the device and is bound to the real site",
          my: "Private key က device ကနေ ဘယ်တော့မှ မထွက်ဘဲ site အစစ်နဲ့ ချည်ထားလို့",
        },
      ],
      answer: 3,
      why: {
        en: "The server only holds a public key, so there's nothing to leak, and a fake site can't get a valid signature.",
        my: "Server မှာ public key ပဲ ရှိတော့ ပေါက်ကြားစရာ မရှိဘူး၊ site အတုက မှန်ကန်တဲ့ signature မရနိုင်ဘူး။",
      },
    },
  ],
} satisfies LessonInput;
