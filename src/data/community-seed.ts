export type CommunityMediaType = "text" | "photo" | "reel_youtube" | "reel_video";

export interface CommunityMember {
  uid: string;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string;
  bio: string;
  signSlug: string;
  risingSignSlug: string;
  isAdmin: boolean;
  verified: boolean;
  joinedAt: string;
  friends: string[]; // array of member usernames
}

export interface CommunityComment {
  id: string;
  authorUid: string;
  authorUsername: string;
  authorName: string;
  authorAvatar: string;
  authorIsAdmin?: boolean;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  slug: string;
  authorUid: string;
  authorUsername: string;
  authorName: string;
  authorEmail: string;
  authorAvatar: string;
  authorSignSlug: string;
  authorIsAdmin: boolean;
  titleAr: string;
  caption: string;
  mediaType: CommunityMediaType;
  imageUrl?: string;
  youtubeId?: string;
  youtubeUrl?: string;
  videoUrl?: string; // Firebase Storage HTTPS URL or idb:// local vault ref (Admin ONLY)
  signSlug: string;
  tags: string[];
  likesCount: number;
  likedBy: string[]; // usernames or uids
  comments: CommunityComment[];
  createdAt: string;
}

export interface FriendRequestRecord {
  id: string;
  fromUsername: string;
  toUsername: string;
  status: "pending" | "accepted";
  createdAt: string;
}

export const SEED_MEMBERS: CommunityMember[] = [
  {
    uid: "admin-ahmed-elgarhy",
    username: "ahmedelgarhy",
    displayName: "أحمد الجارحي — مؤسس أبراج",
    email: "ahmed.elgarhy10@gmail.com",
    avatarUrl: "/images/abrag-emblem-3d-glass.webp",
    bio: "مؤسس منصة أبراج (abrag.net) ✨ نشارككم يومياً ريلز فلكية حصرية، أسرار الأبراج الثقافية، ونصائح طاقة عملية 100% بدون أي تنبؤات مستقبلية.",
    signSlug: "leo",
    risingSignSlug: "sagittarius",
    isAdmin: true,
    verified: true,
    joinedAt: "2026-01-01T10:00:00Z",
    friends: ["sara_leo", "omar_scorpio", "nadia_libra", "karim_aquarius"],
  },
  {
    uid: "member-sara-leo",
    username: "sara_leo",
    displayName: "سارة المنصور",
    email: "sara.leo@community.abrag.net",
    avatarUrl: "/images/zodiac/leo.webp",
    bio: "من مواليد برج الأسد ♌ شغوفة بالتصوير، تحليل شخصيات الأبراج، وتنسيق ألوان الطاقة اليومية.",
    signSlug: "leo",
    risingSignSlug: "libra",
    isAdmin: false,
    verified: false,
    joinedAt: "2026-03-14T14:20:00Z",
    friends: ["ahmedelgarhy", "nadia_libra", "mariam_pisces"],
  },
  {
    uid: "member-omar-scorpio",
    username: "omar_scorpio",
    displayName: "عمر الشريف",
    email: "omar.scorpio@community.abrag.net",
    avatarUrl: "/images/zodiac/scorpio.webp",
    bio: "برج العقرب ♏ أحب النقاشات العميقة، القهوة التركية المسائية، واكتشاف نقاط التوافق بين الأبراج المائية والترابية.",
    signSlug: "scorpio",
    risingSignSlug: "capricorn",
    isAdmin: false,
    verified: false,
    joinedAt: "2026-04-02T18:45:00Z",
    friends: ["ahmedelgarhy", "karim_aquarius", "youssef_aries"],
  },
  {
    uid: "member-nadia-libra",
    username: "nadia_libra",
    displayName: "نادية السالم",
    email: "nadia.libra@community.abrag.net",
    avatarUrl: "/images/zodiac/libra.webp",
    bio: "برج الميزان ♎ أبحث دائماً عن الجمال والتوازن في العلاقات، وأشارك خواطر يومية لمحبي الأبراج الهوائية.",
    signSlug: "libra",
    risingSignSlug: "gemini",
    isAdmin: false,
    verified: false,
    joinedAt: "2026-05-11T09:15:00Z",
    friends: ["ahmedelgarhy", "sara_leo"],
  },
  {
    uid: "member-karim-aquarius",
    username: "karim_aquarius",
    displayName: "كريم الدالي",
    email: "karim.aquarius@community.abrag.net",
    avatarUrl: "/images/zodiac/aquarius.webp",
    bio: "برج الدلو ♒ أفكار خارج الصندوق، علم الفلك المرئي، وتصوير السماء ليلاً.",
    signSlug: "aquarius",
    risingSignSlug: "aries",
    isAdmin: false,
    verified: false,
    joinedAt: "2026-06-19T20:10:00Z",
    friends: ["ahmedelgarhy", "omar_scorpio"],
  },
  {
    uid: "member-mariam-pisces",
    username: "mariam_pisces",
    displayName: "مريم الحوت",
    email: "mariam.pisces@community.abrag.net",
    avatarUrl: "/images/zodiac/pisces.webp",
    bio: "برج الحوت ♓ فنانة تشكيلية ومهتمة بعلم رموز الأحلام التراثية وقراءة الفنجان الثقافية.",
    signSlug: "pisces",
    risingSignSlug: "cancer",
    isAdmin: false,
    verified: false,
    joinedAt: "2026-07-08T11:30:00Z",
    friends: ["sara_leo"],
  },
  {
    uid: "member-youssef-aries",
    username: "youssef_aries",
    displayName: "يوسف الحمل",
    email: "youssef.aries@community.abrag.net",
    avatarUrl: "/images/zodiac/aries.webp",
    bio: "برج الحمل ♈ طاقة نارية، رياضة صباحية، وحماس دائم لتحقيق الأهداف اليومية.",
    signSlug: "aries",
    risingSignSlug: "leo",
    isAdmin: false,
    verified: false,
    joinedAt: "2026-08-22T07:50:00Z",
    friends: ["omar_scorpio"],
  },
];

export const SEED_POSTS: CommunityPost[] = [
  {
    id: "post-reel-abrag-lunar-guide",
    slug: "reel-lunar-phases-energy-guide-abrag",
    authorUid: "admin-ahmed-elgarhy",
    authorUsername: "ahmedelgarhy",
    authorName: "أحمد الجارحي — مؤسس أبراج",
    authorEmail: "ahmed.elgarhy10@gmail.com",
    authorAvatar: "/images/abrag-emblem-3d-glass.webp",
    authorSignSlug: "leo",
    authorIsAdmin: true,
    titleAr: "ريلز أبراج الرسمي: كيف توظّف أطوار القمر لتنظيم طاقتك الأسبوعية؟",
    caption:
      "فيديو ريلز حصري من إدارة منصة أبراج 🎬✨ اكتشف الفرق بين طاقة الهلال المتزايد للبدايات الجديدة وطاقة البدر لإغلاق المهام المعلّقة — محتوى ثقافي عملي 100% بدون أي تنبؤات مستقبلية. شاركنا برجك في التعليقات!",
    mediaType: "reel_youtube",
    youtubeId: "libKVRa01L8",
    youtubeUrl: "https://www.youtube.com/watch?v=libKVRa01L8",
    imageUrl: "/images/lunar-macro.jpg",
    signSlug: "leo",
    tags: ["ريلز_أبراج", "أطوار_القمر", "برج_الأسد", "طاقة_اليوم"],
    likesCount: 284,
    likedBy: ["sara_leo", "omar_scorpio", "nadia_libra", "karim_aquarius"],
    comments: [
      {
        id: "c-101",
        authorUid: "member-sara-leo",
        authorUsername: "sara_leo",
        authorName: "سارة المنصور",
        authorAvatar: "/images/zodiac/leo.webp",
        text: "فكرة الريلز داخل مجتمع أبراج رائعة جداً! فعلاً تنظيم المهام مع بداية كل أسبوع بيفرق جداً في طاقة الأسد ♌✨",
        createdAt: "2026-12-10T18:15:00Z",
      },
      {
        id: "c-102",
        authorUid: "member-karim-aquarius",
        authorUsername: "karim_aquarius",
        authorName: "كريم الدالي",
        authorAvatar: "/images/zodiac/aquarius.webp",
        text: "محتوى راقي ومبني على الثقافة الفلكية الحقيقية بلا مبالغة 👌",
        createdAt: "2026-12-10T19:02:00Z",
      },
    ],
    createdAt: "2026-12-10T17:30:00Z",
  },
  {
    id: "post-reel-abrag-zodiac-elements",
    slug: "reel-four-zodiac-elements-harmony-abrag",
    authorUid: "admin-ahmed-elgarhy",
    authorUsername: "ahmedelgarhy",
    authorName: "أحمد الجارحي — مؤسس أبراج",
    authorEmail: "ahmed.elgarhy10@gmail.com",
    authorAvatar: "/images/abrag-emblem-3d-glass.webp",
    authorSignSlug: "leo",
    authorIsAdmin: true,
    titleAr: "ريلز أبراج: سر التناغم بين العناصر الأربعة (ناري، ترابي، هوائي، مائي)",
    caption:
      "هل تساءلت يوماً لماذا تنسجم بعض الأبراج من أول لقاء؟ 🌌 في هذا الريلز السريع نشرح فلسفة العناصر الأربعة في تحليل الشخصيات وكيف تفهم شريكك أو صديقك بذكاء عاطفي أعلى.",
    mediaType: "reel_youtube",
    youtubeId: "0rHUDWjR5gg",
    youtubeUrl: "https://www.youtube.com/watch?v=0rHUDWjR5gg",
    imageUrl: "/images/hero-astrolabe.jpg",
    signSlug: "libra",
    tags: ["ريلز_أبراج", "توافق_الأبراج", "العناصر_الأربعة"],
    likesCount: 196,
    likedBy: ["nadia_libra", "mariam_pisces", "youssef_aries"],
    comments: [
      {
        id: "c-103",
        authorUid: "member-nadia-libra",
        authorUsername: "nadia_libra",
        authorName: "نادية السالم",
        authorAvatar: "/images/zodiac/libra.webp",
        text: "التكامل بين الهوائي والناري فعلاً حقيقي! أكثر صداقاتي الناجحة مع برج الأسد والقوس ♎🔥",
        createdAt: "2026-12-10T21:10:00Z",
      },
    ],
    createdAt: "2026-12-10T15:00:00Z",
  },
  {
    id: "post-sara-leo-morning-coffee",
    slug: "leo-morning-ritual-obsidian-theme-review",
    authorUid: "member-sara-leo",
    authorUsername: "sara_leo",
    authorName: "سارة المنصور",
    authorEmail: "sara.leo@community.abrag.net",
    authorAvatar: "/images/zodiac/leo.webp",
    authorSignSlug: "leo",
    authorIsAdmin: false,
    titleAr: "طقوس صباح برج الأسد مع قهوة اليوم ونسخة الأوبسيديان الذهبية",
    caption:
      "صباح الخير على مجتمع أبراج ☀️ اليوم بدأت يومي بقراءة نصيحة برج الأسد مع فنجان القهوة، ونسخة الأوبسيديان والذهب الجديدة في الموقع خيالية بمعنى الكلمة! من هنا من مواليد الأسد وشاركنا أفضل عادة صباحية عنده؟ ♌💛",
    mediaType: "photo",
    imageUrl: "/images/studio-coffee.jpg",
    signSlug: "leo",
    tags: ["برج_الأسد", "قهوة_الصباح", "مجتمع_أبراج"],
    likesCount: 94,
    likedBy: ["ahmedelgarhy", "nadia_libra"],
    comments: [
      {
        id: "c-201",
        authorUid: "admin-ahmed-elgarhy",
        authorUsername: "ahmedelgarhy",
        authorName: "أحمد الجارحي — مؤسس أبراج",
        authorAvatar: "/images/abrag-emblem-3d-glass.webp",
        authorIsAdmin: true,
        text: "صباح النور يا سارة! يسعدنا جداً أن نسخة الأوبسيديان نالت إعجابك ✨👑",
        createdAt: "2026-12-11T08:40:00Z",
      },
    ],
    createdAt: "2026-12-11T08:15:00Z",
  },
  {
    id: "post-omar-scorpio-loyalty",
    slug: "scorpio-personality-loyalty-deep-friendship",
    authorUid: "member-omar-scorpio",
    authorUsername: "omar_scorpio",
    authorName: "عمر الشريف",
    authorEmail: "omar.scorpio@community.abrag.net",
    authorAvatar: "/images/zodiac/scorpio.webp",
    authorSignSlug: "scorpio",
    authorIsAdmin: false,
    titleAr: "لماذا يُساء فهم برج العقرب؟ حقيقة الوفاء والهدوء خلف الغموض",
    caption:
      "كثيرون يظنون أن برج العقرب غامض أو صعب المراس، لكن الحقيقة أن العقرب لا يمنح ثقته بسهولة؛ وحين يثق بشخص يصبح أوفى صديق وسند له مدى الحياة ♏🖤. هل تتفقون مع هذه الصفة في مواليد العقرب؟",
    mediaType: "text",
    signSlug: "scorpio",
    tags: ["برج_العقرب", "صفات_الأبراج", "الصداقة"],
    likesCount: 128,
    likedBy: ["karim_aquarius", "youssef_aries", "ahmedelgarhy"],
    comments: [
      {
        id: "c-202",
        authorUid: "member-mariam-pisces",
        authorUsername: "mariam_pisces",
        authorName: "مريم الحوت",
        authorAvatar: "/images/zodiac/pisces.webp",
        text: "أوافقك 100%! أقرب صديقة لي برج العقرب ووفاؤها لا يُقدّر بثمن ♓♏",
        createdAt: "2026-12-11T10:05:00Z",
      },
    ],
    createdAt: "2026-12-11T09:30:00Z",
  },
  {
    id: "post-nadia-libra-balance-photo",
    slug: "libra-aesthetic-harmony-daily-mindset",
    authorUid: "member-nadia-libra",
    authorUsername: "nadia_libra",
    authorName: "نادية السالم",
    authorEmail: "nadia.libra@community.abrag.net",
    authorAvatar: "/images/zodiac/libra.webp",
    authorSignSlug: "libra",
    authorIsAdmin: false,
    titleAr: "كيف يحافظ برج الميزان على سلامه الداخلي وسط ضغوط الأسبوع؟",
    caption:
      "أهم درس تعلمته كـ برج الميزان ♎ أن قول «لا» بلطف ليس أنانية، بل هو سر الحفاظ على التوازن الذي نحبه! شاركوني طريقتكم في استعادة هدوئكم بعد يوم عمل طويل 🌙✨",
    mediaType: "photo",
    imageUrl: "/images/editorial-lead.jpg",
    signSlug: "libra",
    tags: ["برج_الميزان", "التوازن_النفسي", "الأبراج_الهوائية"],
    likesCount: 83,
    likedBy: ["sara_leo", "ahmedelgarhy"],
    comments: [],
    createdAt: "2026-12-11T11:20:00Z",
  },
  {
    id: "post-karim-aquarius-sky",
    slug: "aquarius-night-sky-astronomy-club-friends",
    authorUid: "member-karim-aquarius",
    authorUsername: "karim_aquarius",
    authorName: "كريم الدالي",
    authorEmail: "karim.aquarius@community.abrag.net",
    authorAvatar: "/images/zodiac/aquarius.webp",
    authorSignSlug: "aquarius",
    authorIsAdmin: false,
    titleAr: "رصد السماء الليلة وتجمّع محبي الفلك في مجتمع أبراج",
    caption:
      "القمر الليلة في مشهد فلكي بديع 🌌✨ أي شخص مهتم برصد الكواكب أو من مواليد الأبراج الهوائية (الدلو، الجوزاء، الميزان) يسعدني إضافته كصديق هنا لنتشارك صور السماء ومناقشات الأبراج اليومية!",
    mediaType: "photo",
    imageUrl: "/images/dreams-night.jpg",
    signSlug: "aquarius",
    tags: ["برج_الدلو", "خريطة_السماء", "صداقات_أبراج"],
    likesCount: 71,
    likedBy: ["omar_scorpio"],
    comments: [],
    createdAt: "2026-12-11T12:45:00Z",
  },
  {
    id: "post-mariam-pisces-dreams",
    slug: "pisces-cultural-dream-symbols-discussion",
    authorUid: "member-mariam-pisces",
    authorUsername: "mariam_pisces",
    authorName: "مريم الحوت",
    authorEmail: "mariam.pisces@community.abrag.net",
    authorAvatar: "/images/zodiac/pisces.webp",
    authorSignSlug: "pisces",
    authorIsAdmin: false,
    titleAr: "أجمل رموز الأحلام التي تكررت مع مواليد الأبراج المائية",
    caption:
      "كمواليد برج الحوت ♓ أحب دائماً قراءة المعاني الثقافية والنفسية للرموز مثل البحر والمفتاح والمطر في موسوعة أبراج. ما هو أكثر رمز شعرتم أنه يعكس حالتكم الإيجابية مؤخراً؟",
    mediaType: "text",
    signSlug: "pisces",
    tags: ["برج_الحوت", "موسوعة_الرموز", "الأبراج_المائية"],
    likesCount: 64,
    likedBy: ["sara_leo"],
    comments: [],
    createdAt: "2026-12-11T14:00:00Z",
  },
  {
    id: "post-youssef-aries-motivation",
    slug: "aries-fire-energy-career-focus-tips",
    authorUid: "member-youssef-aries",
    authorUsername: "youssef_aries",
    authorName: "يوسف الحمل",
    authorEmail: "youssef.aries@community.abrag.net",
    authorAvatar: "/images/zodiac/aries.webp",
    authorSignSlug: "aries",
    authorIsAdmin: false,
    titleAr: "قاعدة الـ 3 أهداف اليومية لأصحاب الأبراج النارية (الحمل، الأسد، القوس)",
    caption:
      "حماسنا في برج الحمل ♈🔥 أحياناً يخلّينا نفتح 10 مشاريع في وقت واحد! جرّبت هذا الأسبوع ألتزم بـ 3 أهداف فقط في اليوم، وكانت النتيجة إنجازاً مضاعفاً وراحة ذهنية رائعة. جربوها وشاركوني النتيجة!",
    mediaType: "text",
    signSlug: "aries",
    tags: ["برج_الحمل", "الأبراج_النارية", "تطوير_الذات"],
    likesCount: 59,
    likedBy: ["omar_scorpio", "ahmedelgarhy"],
    comments: [],
    createdAt: "2026-12-11T16:10:00Z",
  },
];

export const SEED_FRIEND_REQUESTS: FriendRequestRecord[] = [
  {
    id: "fr-mariam-to-admin",
    fromUsername: "mariam_pisces",
    toUsername: "ahmedelgarhy",
    status: "pending",
    createdAt: "2026-12-11T15:00:00Z",
  },
  {
    id: "fr-youssef-to-admin",
    fromUsername: "youssef_aries",
    toUsername: "ahmedelgarhy",
    status: "pending",
    createdAt: "2026-12-11T16:30:00Z",
  },
];

export function getSeedPostBySlug(slug: string): CommunityPost | undefined {
  return SEED_POSTS.find((p) => p.slug === slug);
}

export function getSeedMemberByUsername(username: string): CommunityMember | undefined {
  return SEED_MEMBERS.find((m) => m.username.toLowerCase() === username.toLowerCase());
}

export function getCommunityPostHref(slug: string): string {
  return getSeedPostBySlug(slug) ? `/community/post/${slug}` : `/community/post?slug=${encodeURIComponent(slug)}`;
}

export function getCommunityMemberHref(username: string): string {
  return getSeedMemberByUsername(username)
    ? `/community/member/${username}`
    : `/community/member?u=${encodeURIComponent(username)}`;
}

/** Extracts clean 11-char YouTube Video ID from standard, shorts, embed, or youtu.be URLs */
export function parseYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = url.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split("/").filter(Boolean);
      if ((parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live") && parts[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}
