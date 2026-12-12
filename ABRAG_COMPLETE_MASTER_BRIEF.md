# منصة وتطبيق «أبراج» (`abrag.net`) — الملف المرجعي الشامل للنشر والمتاجر (Master Technical & Launch Brief)

- **اسم المشروع والمنصة:** أبراج (`abrag.net`)
- **اسم التطبيق الرسمي للنشر في المتاجر:** `أبراج | حظك اليوم توافق الابراج` *(ملاحظة تقنية مهمة لحدود المتاجر: هذه الصيغة 31 حرفاً؛ بينما الحد الأقصى الصارم لاسم التطبيق في Google Play وApple App Store هو **30 حرفاً**، لذا يُستخدم `أبراج| حظك اليوم توافق الابراج` = 30 حرفاً بالضبط، أو `أبراج | حظك اليوم توافق ابراج` = 29 حرفاً، مع استخدام العنوان الفرعي في App Store: `توافق الأبراج وقراءة الفنجان` = 28 حرفاً).*
- **معرّف الحزمة (Package ID / Bundle ID):** `com.abrag.app`
- **المستودع الرسمي على GitHub:** `https://github.com/drahmedelgarhy/falak-observatory` (الفروع: `main` للكود المصدري · `gh-pages` للنسخة المنشورة)
- **المعاينة الحية الحالية:** `https://drahmedelgarhy.github.io/falak-observatory/`
- **مجلد النسخة الكاملة على Google Drive:** `https://drive.google.com/drive/folders/1A9_oHHSO7PYdEuzL2hszADtklGYINhBM`
- **حساب المالك والإدارة (Owner Admin):** `ahmed.elgarhy10@gmail.com` (اسم العرض المعتمد: **`Ahmed Elgarhy`** بعلامة توثيق زرقاء فقط بدون أي ألقاب إضافية).

---

## 1. البنية التقنية والبرمجية (Architecture & Tech Stack)

- **الإطار البرمجي:** Next.js `16.4.6` (App Router + Turbopack + Static Export `output: "export"` + `trailingSlash: true`) + React `19.3.0` + TypeScript `5`.
- **تطبيقات الموبايل الأصلية:** Capacitor `8.6.3` (`@capacitor/android`, `@capacitor/haptics`, `@capacitor/local-notifications`, `@capacitor/network`, `@capacitor/share`, `@capacitor/splash-screen`, `@capacitor/status-bar`). مشروع الأندرويد موجود ومُجهّز داخل `android/`.
- **الخطوط والهوية البصرية:**
  - خط **تطبيق المسلم (`elmuslim.app`)** التايبوغرافي العربي النظيف والمقروء.
  - **3 نسخ ألوان متكاملة** عبر زر احترافي منسدل في الهيدر:
    1. **الأزرق الملكي الليلي (`dark`)** — Royal Sapphire & Gold
    2. **الأزرق النهاري (`light`)** — Daylight Pearl & Royal Cobalt
    3. **الأوبسيديان الذهبي ثلاثي الأبعاد (`obsidian`)** — Carved Obsidian & 24K Gold
  - **شعار 3D زجاجي مرسوم خصيصاً:** أيقونة حرف `A` ثلاثية الأبعاد بمدارات فلكية + كلمة «أبراج» مرسومة خصيصاً (`public/images/abrag-emblem-3d-glass.webp` و`public/images/abrag-wordmark-3d-glass.webp` و`public/images/app-icon.png`).
  - **سياسة الهوية الصارمة:**
    - **0% تنبؤ مستقبلي / 0% ادعاءات غيبية:** جميع الأبراج والمقالات والاستوديوهات ترفيهية وثقافية وتطوير ذات ونصائح يومية عملية فقط (متوافقة تماماً مع سياسات Google Play وApple App Store وGoogle AdSense).
    - **صفر رموز ذكاء اصطناعي (No AI Sparkles):** لا تُستخدم أي أيقونات نجوم ذكاء اصطناعي في الواجهات أو صفحة تسجيل الدخول أو الاستوديوهات.

---

## 2. البنية الخلفية على Firebase (مفعّلة وشغالة حياً بالكامل)

- **Firebase Project ID:** `abrag-70837` (Project Number: `413852969391`)
- **Web App ID:** `1:413852969391:web:40561f216a28a52a51e75a`
- **الملف المصدري للإعدادات:** `src/lib/firebase.ts`
- **الخدمات المفعّلة والمفحوصة حياً:**
  1. **Firebase Authentication:** تسجيل الدخول عبر **Google Sign-In** + **Email/Password** مع النطاقات المصرح بها (`abrag.net`, `www.abrag.net`, `drahmedelgarhy.github.io`, `abrag-70837.firebaseapp.com`, `localhost`).
  2. **Cloud Firestore (`(default)`):** قواعد أمان مشدّدة منشورة (`firestore.rules` + `firestore.indexes.json`) تفصل بيانات العضو الخاصة (`users/{uid}`) عن الملفات العامة (`users_public/{uid}` بدون أي PII)، وتدعم المنشورات (`posts`), التعليقات، الصداقات، حفظ المنشورات، وبوابة رفع الريلز والفيديو الحصرية لحساب الإدارة (`ahmed.elgarhy10@gmail.com`).
  3. **Firebase AI Logic (`gemini-developer-api`):** مفعّل رسمياً على تطبيق الويب باستخدام أحدث النماذج المجانية على باقة Spark (`gemini-3.5-flash-lite` واحتياطي `gemini-3.8-flash`).
  4. **Firebase App Check (`Fraud Defense / reCAPTCHA Enterprise`):** مسجّل ومفعّل (Status: Registered) بمفتاح الموقع العام `6Lf2JUYuAAAAAG7SxQvvDptv1JgnQPrQRt6XPov5` للنطاقات `drahmedelgarhy.github.io` و`abrag.net` و`www.abrag.net` مع `useLimitedUseAppCheckTokens: true`.
     - **ملاحظة مهمة لتطبيقات Android وiOS:** عند إضافة تطبيق Android (`com.abrag.app`) وتطبيق iOS (`com.abrag.app`) داخل مشروع `abrag-70837` في Firebase Console، يجب تسجيل:
       - **Play Integrity** لتطبيق Android في Firebase App Check.
       - **App Attest** لتطبيق iOS في Firebase App Check.

---

## 3. المزايا والأقسام الكاملة داخل المنصة (667+ صفحة مفهرسة)

1. **الرئيسية الذكية بتجربتين منفصلتين (`src/app/page.tsx`):**
   - **الكمبيوتر (`>= 1025px`):** واجهة المرصد الفلكي الفاخرة بالدائرة الزجاجية ثلاثية الأبعاد الدوّارة ببطء (360° Crystal Wheel) مع 12 ميدالية زجاجية 3D وتفاصيل الساعات الذهبية والمؤشرات اليومية.
   - **الهاتف والتابلت (`<= 1024px` — `src/components/MobileAppHome.tsx`):** واجهة تطبيق أصلية بالكامل تفتح مباشرة على تحية شخصية + شريط الأبراج الـ 12 الفوري (مع زر «كل الأبراج 12» بشبكة `4×3` للهاتف و`6×2` للتابلت) + بطاقة حظك اليوم المضغوطة بدون زحام نصوص (ملخص سطرين + 3 حلقات KPI دائرية + قراءة صوتية) + شبكة Bento سريعة + شريط استوديوهات + آخر 3 مقالات + **شريط سفلي عائم زجاجي** يضم (`الرئيسية · حظك اليوم · المجتمع · التوافق · ملفي`).
2. **صفحات الأبراج الشاملة (12 موسوعة كاملة — `/horoscope/[sign]`):** ملف متكامل لكل برج (الصفات، المميزات، العيوب، الرجل، المرأة، الحب، الزواج، العمل، الأسرار، التوافق، حظك اليوم/الأسبوعي/الشهري/السنوي) مهيأ بأعلى معايير السيو.
3. **نظام النشر التلقائي اليومي الساعة 10:00 مساءً بتوقيت القاهرة (`scripts/daily-10pm-publisher.mjs` + `.github/workflows/daily-10pm-publish.yml`):**
   - ينشر يومياً تلقائياً 15 مقالاً جديداً (مقالة شاملة لحظك اليوم + 12 مقالة منفردة لكل برج + مقالتين عامتين عن الأبراج) بدون تدخل يدوي.
4. **موسوعة توافق الأبراج الكاملة (144 ثنائياً — `/compatibility` و`/compatibility/[pair]`):** حاسبة توافق تفاعلية + 144 صفحة مستقلة للتوافق في الحب والزواج والعمل.
5. **المحرك البصري الهجين الحقيقي للاستوديوهات الثلاثة (`src/lib/hybrid-vision.ts` + `src/lib/on-device-vision.ts`):**
   - **استوديو قراءة الفنجان (`/coffee-reading`):** يقرأ خطوط وتشكيلات البن الفعلية في القاع والوسط والحافة عبر `Gemini 3.5 Flash-Lite Vision` ويرفض الصور التي لا تحتوي على فنجان، مع احتياطي `Canvas` محلي مجاني للأبد + موسوعة رموز الفنجان.
   - **استوديو ملامح الوجه (`/face-reading`):** يميّز بدقة هل الشخص **مبتسم أم غير مبتسم (`0%–100%`)** وشكل الوجه ونظرة العين عبر `Gemini Vision` + احتياطي `MediaPipe FaceLandmarker` (478 نقطة + 52 Blendshape) ويرفض الصور التي لا تحتوي على وجه.
   - **استوديو قراءة كف اليد (`/palm-reading`):** يقرأ اليد اليمنى/اليسرى وخطوط الكف الأربعة الفعلية عبر `Gemini Vision` + احتياطي `MediaPipe HandLandmarker` (21 مفصلاً + ماسح Sobel) ويرفض الصور التي لا تحتوي على كف مفتوح.
   - **بوابة الحد اليومي واشتراكات المتاجر الجاهزة (`src/lib/vision-quota.ts` + `src/lib/abrag-config.ts`):** متغير واحد `VISION_SUBSCRIPTION_CONFIG.enforceDailyLimit` جاهز للتحويل إلى `true` فور ربط اشتراكات Google Play Billing وApple StoreKit (`abrag_vip_monthly` و`abrag_vip_yearly`).
6. **المجتمع التفاعلي الهادئ وبروفايل إنستغرام والريلز (`/community` و`/profile` و`/login`):**
   - فييد هادئ بنمط Facebook/Threads بدون أي منشورات وهمية وبدون قائمة أبراج منسدلة.
   - بروفايل شبيه بإنستغرام يدعم تعديل الصورة الشخصية والاسم والنبذة (Bio) وإضافة حتى 5 روابط قابلة للنقر، وإضافة الأصدقاء.
   - رفع الصور والنصوص متاح للأعضاء، ورفع الفيديو وروابط يوتيوب كريلز حصري لحساب الإدارة `Ahmed Elgarhy` فقط.
   - صفحة `/login` احترافية بتسجيل دخول Google + البريد الإلكتروني بدون أي رموز ذكاء اصطناعي.
7. **موسوعة تفسير الأحلام (`/dreams`) + أشهر علماء الأبراج (`/astrologers`) + 366 صفحة لمواليد كل يوم (`/birthdays/[mmdd]`) + استوديو بطاقة الستوري 3D (`/tools#story-card`) + صفحة VIP (`/vip`) + الصفحات القانونية (`/about`, `/privacy`, `/terms`).**

---

## 4. بنية السيو وخرائط الموقع (SEO, Sitemaps & Google Sitelinks)

- **خريطة الموقع (`src/app/sitemap.ts` -> `/sitemap.xml`):** تولّد تلقائياً جميع الروابط الـ 667+ (الرئيسية، 6 أقسام كبرى، 12 برجاً، 144 توافقاً، 366 يوم ميلاد، مقالات يومية وعامة، رموز الأحلام والفنجان، علماء الأبراج).
  - **ملاحظة حاسمة قبل النشر على الدومين الرسمي `abrag.net`:**
    1. عند النشر على الدومين الرسمي `https://abrag.net`، يجب البناء بـ `NEXT_PUBLIC_BASE_PATH=""` و`NEXT_PUBLIC_SITE_URL="https://abrag.net"` (بدون `/falak-observatory`).
    2. راجع `src/app/sitemap.ts` وتأكد أن `SITE_URL` يشير إلى `https://abrag.net` بدون أي روابط قديمة مكسورة (بما في ذلك التأكد من أن مسارات المجتمع في `sitemap.ts` تقتصر على المسارات الصالحة فقط مثل `/community` و`/community/member/ahmedelgarhy`، لأن `SEED_POSTS` فارغة حالياً).
    3. ملف `src/app/robots.ts` (`/robots.txt`) مفتوح لمحركات البحث ومحركات الإجابة بالذكاء الاصطناعي (`Googlebot`, `Bingbot`, `Applebot`, `OAI-SearchBot`, `PerplexityBot`) ويحظر فقط `/api/` و`/admin` ويشير مباشرة إلى `https://abrag.net/sitemap.xml`.
- **بنية Google Sitelinks (على غرار `nalx.app`):**
  - مخطط JSON-LD موحّد (`@graph`) في `src/app/layout.tsx` يضم `Organization` + `WebSite` مع `SearchAction` + `ItemList` من 6 عناصر `SiteNavigationElement` للأقسام الرئيسية الستة (`/daily-horoscopes`, `/compatibility`, `/community`, `/dreams`, `/coffee-reading`, `/astrologers`).
  - كل قسم من الأقسام الستة مزوّد بـ `canonical` + `BreadcrumbList` + `CollectionPage` / `Article`.

---

## 5. أوامر التشغيل والبناء السريعة على جهاز الديسك توب

```bash
# 1. تثبيت الحزم
npm install

# 2. البناء للدومين الرسمي abrag.net (بدون basePath)
NEXT_PUBLIC_BASE_PATH="" NEXT_PUBLIC_SITE_URL="https://abrag.net" GITHUB_PAGES=1 npm run build

# 3. مزامنة وبناء أندرويد (Google Play AAB)
npx cap sync android
cd android && ./gradlew bundleRelease

# 4. إضافة وبناء iOS (Apple App Store عبر Xcode على Mac)
npm install @capacitor/ios
npx cap add ios
npx cap sync ios
npx cap open ios
```
