# دليل تثبيت ونشر تطبيق «أبراج» (`com.abrag.app`) على Android و Google Play و Huawei AppGallery

تم تجهيز مشروع الأندرويد الأصلي بالكامل داخل مجلد `android/` باستخدام **Capacitor + Android SDK + OpenJDK 21** مع أيقونة التطبيق الفاخرة (`1024×1024`) وشاشة البداية (Splash Screen) والعمل الكامل بدون إنترنت (Offline-First Bundle يضم أكثر من **625 صفحة** ودفتر الأحلام وبطاقة اليوم 3D والإشعارات اليومية المحلية).

---

## 1. التجربة الفورية على هاتفك الأندرويد (APK جاهز اليوم)
- ملف الـ APK الجاهز للتثبيت المباشر موجود بعد البناء في:
  - `android/app/build/outputs/apk/debug/app-debug.apk`
  - (وكذلك نسخة مُجهّزة في مجلد المخرجات `releases/abrag-android-debug.apk`)
- على هاتفك الأندرويد: افتح الملف -> فعّل «تثبيت التطبيقات من مصادر غير معروفة» -> ثبّت وجرّب التطبيق كاملاً بدون إنترنت!

---

## 2. الرفع الرسمي على Google Play Console (حزمة AAB)
- حزمة الإنتاج جاهزة في:
  - `android/app/build/outputs/bundle/release/app-release.aab`
- لتوقيعها بمفتاحك الشخصي الدائم (Upload Keystore) قبل الرفع لمتجر Google Play:
  ```bash
  keytool -genkey -v -keystore abrag-upload-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias abrag
  ```
  ثم أضف `signingConfigs` في `android/app/build.gradle` ونفّذ:
  ```bash
  cd android && ./gradlew bundleRelease
  ```
- **الروابط القانونية الإلزامية جاهزة داخل الموقع والتطبيق:**
  - سياسة الخصوصية: `/privacy/`
  - شروط الاستخدام وإخلاء المسؤولية الثقافي/الترفيهي: `/terms/`
  - من نحن وفريق التحرير: `/about/`
- **تصنيف المتجر المقترح:** `Lifestyle` أو `Entertainment` (التوقعات وقراءة الفنجان لأغراض الترفيه الثقافي فقط).

---

## 3. تفعيل الإعلانات والربح (AdMob + Huawei Ads + VIP)
1. جميع مساحات الإعلانات (`src/components/AdBannerSlot.tsx`) تختفي تلقائياً عند تفعيل باقة **VIP بلس (`/vip`)**.
2. لربط **Google AdMob** (متجر Google Play):
   - ثبّت `@capacitor-community/admob` وأضف `ADMOB_APP_ID` في `android/app/src/main/AndroidManifest.xml`.
3. لربط **Huawei AppGallery (HMS Core + Push Kit + Huawei Ads)**:
   - أنشئ التطبيق بمعرف الحزمة `com.abrag.app` في AppGallery Connect وأضف `agconnect-services.json` داخل `android/app/`.
   - طبقة الربط `src/lib/native-bridge.ts` تتعرف تلقائياً على `window.HuaweiHMS`.

---

## 4. إعادة بناء وتحديث التطبيق بعد أي تعديل مستقبلي على الموقع
```bash
NEXT_PUBLIC_BASE_PATH="" node scripts/build-gh-pages.mjs
npx cap sync android
cd android && ./gradlew assembleDebug bundleRelease
```
