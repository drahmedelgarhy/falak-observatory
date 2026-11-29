# دليل تحويل منصة «فَلَك» إلى تطبيق أصلي لمتاجر Android و iOS و Huawei AppGallery

تم تصميم منصة «فَلَك» منذ السطر الأول بنواة موحدة (Next.js App Router + Capacitor + Native Bridge) لضمان **القبول السلس** في جميع المتاجر الثلاثة دون الوقوع في رفض `WebView Wrapper`.

---

## 1. تهيئة Capacitor وبناء حزم الجوال

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npm install @capacitor/push-notifications @capacitor/camera @capacitor/share @capacitor/status-bar
npx cap add android
npx cap add ios
npx cap sync
```

> ملف الإعدادات جاهز بالكامل في `capacitor.config.ts` وطبقة الربط الأصلية في `src/lib/native-bridge.ts`.

---

## 2. النشر على Google Play (Android — حزمة AAB)
1. أضف ملف `google-services.json` داخل `android/app/` لتفعيل **Firebase Cloud Messaging (FCM)** للإشعارات اليومية الساعة 8 صباحاً.
2. اربط **Google AdMob** (معرف التطبيق في `.env`: `NEXT_PUBLIC_ADMOB_ANDROID_ID`).
3. أنشئ حزمة الإنتاج الموقّعة (`app-release.aab`) عبر Android Studio أو Gradle:
   ```bash
   cd android && ./gradlew bundlePlayStoreRelease
   ```
4. تصنيف المتجر: `Lifestyle` أو `Entertainment` مع تنويه الترفيه الثقافي المدمج في واجهة التطبيق.

---

## 3. النشر على Apple App Store (iOS — حزمة IPA)
1. افتح مشروع Xcode عبر `npx cap open ios`.
2. فعّل قدرات **Push Notifications (APNs)** و **Camera Usage Description** (لقراءة الفنجان) داخل `Info.plist`:
   - `NSCameraUsageDescription`: «نستخدم الكاميرا لالتقاط صورة فنجان القهوة وتقديم قراءة رمزية ترفيهية.»
3. تأكد من الإبقاء على ميزات التطبيق الأصلية المفعّلة في المنصة (التخزين بدون إنترنت `Offline Cache`، التنبيهات المخصصة للبرج، التوليد الفوري لبطاقات الستوري، وتحليل الفنجان بالكاميرا) لتجاوز قاعدة **Apple Guideline 4.2 (Minimum Functionality)** بنجاح.

---

## 4. النشر على Huawei AppGallery (أجهزة هواوي بدون خدمات Google — HMS Core)
> [!IMPORTANT]
> أجهزة هواوي الحديثة لا تحتوي على Google Play Services؛ لذلك يجب بناء نكهة (`flavor`) مخصصة بـ **Huawei HMS Core**.

1. أنشئ التطبيق في **AppGallery Connect** وحمّل ملف `agconnect-services.json` داخل `android/app/src/appGallery/`.
2. أضف **Huawei Push Kit** (`com.huawei.hms:push`) و **Huawei Ads Kit** (`com.huawei.hms:ads-lite`) في `build.gradle` للنكهة `appGallery`.
3. يتعرف `src/lib/native-bridge.ts` تلقائياً على `window.HuaweiHMS` ويرسل الـ Token إلى `/api/push/subscribe` بنوع `platform: "huawei_hms"`.
4. ابنِ نسخة AppGallery:
   ```bash
   cd android && ./gradlew bundleAppGalleryRelease
   ```

---

## 5. تشغيل مصنع الـ 100,000 مقالة يومياً (Safe Drip Cron)
أضف مفتاح `GEMINI_API_KEY` في `.env` وجدول Cron Job يومي على السيرفر:
```cron
# تحديث حظك اليوم للأبراج الـ 12 الساعة 00:01 يومياً
1 0 * * * node /path/to/falak/scripts/batch-content-factory.mjs --daily-horoscopes

# نشر تدريجي آمن لـ 50 مقالة SEO يومياً من طابور الـ 100K (يرتفع تدريجياً إلى 250/يوم مع نمو الأرشفة)
0 4 * * * node /path/to/falak/scripts/batch-content-factory.mjs --run=50 --category=all --provider=gemini
```
