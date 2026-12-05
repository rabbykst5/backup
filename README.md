# Daily Website Backup Tracker

GitHub Pages-এ চলা এই tracker Google Sheets-এ প্রতিদিনের Source Code, Database এবং GitHub Push backup-এর অবস্থা রাখে। ওয়েবসাইটের তালিকা যোগ/মুছতে, তারিখ ও মাস ধরে হিসাব দেখতে, এবং মাসিক CSV ডাউনলোড করতে পারবেন। কোনো backup নিজে থেকে নেয় না—কোনটি নেওয়া হয়েছে সেটি শুধু নথিভুক্ত করে।

## ১. Google Sheet তৈরি করুন

1. একটি Google Sheet তৈরি করুন।
2. Sheet খুলে **Extensions → Apps Script** নির্বাচন করুন।
3. Apps Script-এর `Code.gs`-এ repository-র [`Code.gs`](./Code.gs) কোড রাখুন।
4. `setupBackupSheet` function নির্বাচন করে **Run** চাপুন এবং অনুমতি দিন। এতে `BackupLog` ও `Projects` tab তৈরি হবে এবং খালি `Projects` tab-এ প্রাথমিক সাইটগুলো যোগ হবে।
5. Apps Script-এ ওয়েব অ্যাপ deploy করবেন না। এই পদ্ধতিতে Apps Script শুধু Sheet প্রস্তুত করার জন্য; tracker চলবে GitHub Pages-এ। `Index.html` Apps Script-এ তৈরি করার দরকার নেই।

আগে থেকে `Projects` ও `BackupLog` tab-সহ Sheet থাকলে আবার setup চালানোর প্রয়োজন নেই।

## ২. Google Cloud OAuth ও Picker সেটআপ করুন

1. [Google Cloud Console](https://console.cloud.google.com/) থেকে একটি project তৈরি বা নির্বাচন করুন।
2. **APIs & Services → Library** থেকে **Google Sheets API** এবং **Google Picker API** চালু করুন।
3. **Google Auth Platform**-এ OAuth consent screen সম্পন্ন করুন। Audience `External` হলে **Test users**-এ আপনার Google account যোগ করুন। Testing mode-এ শুধু যোগ করা test user-রাই সংযোগ করতে পারবে।
4. **Credentials → Create credentials → OAuth client ID** থেকে **Web application** তৈরি করুন। **Authorized JavaScript origins**-এ দিন:

   ```text
   https://rabbykst5.github.io
   ```

   Redirect URI লাগবে না। আপনার GitHub Pages custom domain থাকলে তার origin-ও যোগ করুন।
5. একটি API key তৈরি করুন। **Application restrictions**-এ Websites/HTTP referrers দিয়ে `https://rabbykst5.github.io/*` যোগ করুন, এবং **API restrictions**-এ শুধু **Google Picker API** অনুমোদন করুন.
6. Google Cloud project-এর **Project number**-ও নোট করুন.

## ৩. পেজে public configuration বসান

`index.html`-এর উপরের JavaScript অংশে এই তিনটি placeholder নিজের মান দিয়ে বদলান:

```js
var GOOGLE_CLIENT_ID = 'PASTE_GOOGLE_OAUTH_CLIENT_ID';
var GOOGLE_API_KEY = 'PASTE_GOOGLE_API_KEY';
var GOOGLE_CLOUD_PROJECT_NUMBER = 'PASTE_GOOGLE_CLOUD_PROJECT_NUMBER';
```

OAuth client ID, restricted API key এবং project number পেজে public থাকবে—এগুলো secret নয়। **OAuth client secret কখনো `index.html`-এ দেবেন না।** API key-এর referrer ও API restrictions ঠিক রাখুন।

## ৪. GitHub Pages প্রকাশ করুন

1. lowercase `index.html` repository-র root-এ রাখুন।
2. পরিবর্তনগুলো `main` branch-এ push করুন।
3. GitHub repository-তে **Settings → Pages** খুলে `main` branch এবং `/ (root)` নির্বাচন করুন।
4. প্রকাশিত পেজ খুলুন: `https://rabbykst5.github.io/backup/`।
5. **Google Sheet যুক্ত করুন** চাপুন, Google account দিয়ে অনুমতি দিন, তারপর Picker থেকে তৈরি করা Sheet নির্বাচন করুন।

প্রথম সংযোগের পরে Sheet ID এই browser-এ মনে রাখা হবে। অন্য Sheet ব্যবহার করতে **Sheet বদলান** চাপুন। একই browser profile ব্যবহার করলে মাসিক তথ্য পরেরবারও পাওয়া যাবে।

## ব্যবহার

- **Code**, **DB** ও **GitHub** বোতামে চাপ দিয়ে প্রতিদিনের অবস্থা সংরক্ষণ করুন। একই তারিখ ও সাইটে আবার সংরক্ষণ করলে আগের entry আপডেট হবে।
- মাস নির্বাচন করে ক্যালেন্ডার ও activity log দেখুন; **CSV ডাউনলোড** দিয়ে রিপোর্ট নামান।
- **ওয়েবসাইট যোগ** থেকে নাম যোগ করুন। **ওয়েবসাইট ম্যানেজ** থেকে মুছলে নিশ্চিতকরণের পর সাইট ও তার backup history স্থায়ীভাবে মুছে যাবে।
- `Projects` tab-এ থাকা সাইটের নামই tracker-এ দেখাবে।

Google access-এ `drive.file` scope ব্যবহৃত হয়; Picker-এ নির্বাচিত Sheet-টিতেই tracker কাজ করে। Google Cloud project-এর API quota বা consent-screen settings পরিবর্তিত হলে সংযোগে প্রভাব পড়তে পারে।
