# XionAI: تطبيق الموبايل (Android) وتطبيق البي سي (Windows)

الموقع كله جوه `www/` وهو المصدر الوحيد. أي تعديل في `www/index.html` بيظهر في الموقع وفي التطبيقين.

## البناء (من غير ما تحمّل حاجة على جهازك)
1. ارفع المشروع ده على repo في GitHub.
2. من تاب **Actions** اختار **Build XionAI apps** واضغط **Run workflow**.
3. بعد دقايق هتلاقي في **Artifacts**: ملف `XionAI-x.y.z.apk` وملفات `XionAI-x.y.z-x64.exe` (Installer + Portable).
4. لو عملت tag بالشكل `v1.0.1` الملفات بتتحط لوحدها في **Releases**.

رقم النسخة بييجي من `"version"` في `package.json`. غيّره قبل كل إصدار جديد.

## مفتاح توقيع الأندرويد (مهم عشان التحديثات)
من غير مفتاح ثابت الـ APK بيتوقّع بمفتاح مؤقت، والتحديث مش هيتثبّت فوق النسخة القديمة. اعمل المفتاح مرة واحدة:
```
keytool -genkeypair -v -keystore xionai.keystore -alias xionai -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 xionai.keystore      # انسخ الناتج
```
وحطه في GitHub > Settings > Secrets and variables > Actions:
`ANDROID_KEYSTORE_B64` و `ANDROID_KEYSTORE_PASSWORD` و `ANDROID_KEY_ALIAS` و `ANDROID_KEY_PASSWORD`.
**احتفظ بملف الـ keystore في مكان آمن. لو ضاع مش هتعرف تحدّث التطبيق.**

## تحديثات الأندرويد
ما اتغيرش: التطبيق بيسأل `/api/version` من الـ Worker (المتغيرات `APP_LATEST` و `APP_MIN` و `APP_URL`).
حط في `APP_URL` رابط ملف الـ APK من Releases.
تطبيق البي سي ما بيعرضش نافذة التحديث (لأنها لملف APK). لو عايز تحديث تلقائي للبي سي ده شغل منفصل.

## تجربة على جهازك (اختياري)
```
npm install
npm start          # يفتح نسخة البي سي
```
## الأيقونات
بتتعمل من اللوجو بـ `python3 scripts/make-icons.py` (محتاج Pillow و numpy). النتيجة موجودة جاهزة في `resources/` و `build/` و `android/`.
لو غيرت الأيقونة: شغّل الأمر ده وبعده `npx capacitor-assets generate --android`.

## الـ CORS
تطبيق البي سي بيشتغل من العنوان `xionai://app`، والـ Worker بيسمح بنطاقات معينة بس. عشان كده `electron/main.js` بيفتح الـ CORS للـ Worker جوه التطبيق بس، من غير ما تحتاج تعدّل `worker.js`.
لو غيرت رابط الـ Worker حدّث `API_HOST` في `electron/main.js` (أو حط متغير `XIONAI_API_HOST`).
