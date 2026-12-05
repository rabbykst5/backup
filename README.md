# Daily Website Backup Tracker

GitHub Pages-এ tracker চালান; ডেটা আপনার Google Sheet-এ যাবে Apps Script-এর মাধ্যমে। Google Cloud OAuth, API key বা Picker লাগবে না। অ্যাপটি backup নিজে থেকে নেয় না—আপনি Code, DB, Website Files ও GitHub-এর কাজ সম্পন্ন হলে এখানে চিহ্নিত করবেন।

## ১. Google Sheet-এর Apps Script আপডেট করুন

1. যে Google Sheet-এ backup data রাখতে চান সেটি খুলুন।
2. **Extensions → Apps Script** নির্বাচন করুন।
3. Apps Script-এর `Code.gs` সম্পূর্ণভাবে repository-র [`Code.gs`](./Code.gs) দিয়ে প্রতিস্থাপন করে Save করুন।
4. `setupBackupSheet` function নির্বাচন করে **Run** চাপুন। অনুমতি চাইলে একই Google account দিয়ে অনুমোদন দিন। এতে `Projects` ও `BackupLog` tab তৈরি/প্রস্তুত হবে এবং Sheet ID Apps Script-এ সংরক্ষিত হবে।
5. আলাদা `Index.html` Apps Script-এ বানাবেন না; `doGet()`-এর bridge HTML `Code.gs`-এর ভেতরেই আছে।

## ২. Apps Script deployment আপডেট করুন

1. **Deploy → Manage deployments** খুলে আপনার বর্তমান web app-এর পাশে ✏️ **Edit** চাপুন।
2. **Version → New version** নির্বাচন করে **Deploy** চাপুন। নতুন deployment না বানালে বর্তমান deployment URL-ই থাকবে।
3. **Execute as: Me** এবং **Who has access: Only myself** রাখুন। নিরাপত্তার জন্য access `Anyone` করবেন না।
4. GitHub Pages খোলার browser-এ deployment-এর মালিক একই Google account-এ sign in থাকা চাই।
5. প্রথমবার সংযোগ না হলে `index.html`-এ থাকা deployment `/exec` URL নতুন tab-এ খুলে sign in/permission সম্পন্ন করুন; তারপর GitHub Pages tab reload করুন।

এই repository-র `index.html`-এ আপনার দেওয়া deployment URL আগে থেকেই বসানো আছে। নতুন deployment URL তৈরি করলে `APPS_SCRIPT_WEB_APP_URL`-এর মানও নতুন `/exec` URL দিয়ে বদলাবেন।

## ৩. GitHub Pages প্রকাশ করুন

1. lowercase `index.html` repository-র root-এ রাখুন এবং পরিবর্তনগুলো `main` branch-এ push করুন।
2. GitHub repository-তে **Settings → Pages** খুলে `main` branch এবং `/ (root)` নির্বাচন করুন।
3. প্রকাশিত URL `https://rabbykst5.github.io/backup/` খুলুন। কম্পিউটারের `file:///.../index.html` সরাসরি খুললে Google Sheet সংযোগ হবে না।
4. পেজে **Google Sheet সংযুক্ত হয়েছে** দেখালে ব্যবহার শুরু করুন। সংযোগ না হলে deployment নতুন version-এ publish হয়েছে কি না এবং সঠিক Google account-এ sign in আছেন কি না দেখুন।

Apps Script iframe শুধু `https://rabbykst5.github.io` origin-এর request গ্রহণ করে। অন্য/custom domain ব্যবহার করলে `index.html`-এর `APPS_SCRIPT_PARENT_ORIGIN` এবং `Code.gs`-এর `parentOrigin`—দুই জায়গাতেই শুধু origin-টি বদলাতে হবে।

## ব্যবহার

- **Code**, **DB**, **Files** ও **GitHub** বোতামে চাপ দিয়ে প্রতিদিনের অবস্থা সংরক্ষণ করুন। একই তারিখ ও সাইটে আবার সংরক্ষণ করলে আগের entry আপডেট হবে। পুরোনো `BackupLog`-এ `Website Files` কলামটি `setupBackupSheet` চালালে স্বয়ংক্রিয়ভাবে যোগ হবে।
- মাস নির্বাচন করে ক্যালেন্ডার ও activity log দেখুন; **CSV ডাউনলোড** দিয়ে রিপোর্ট নামান।
- **ওয়েবসাইট যোগ** থেকে নাম যোগ করুন। **ওয়েবসাইট ম্যানেজ** থেকে মুছলে নিশ্চিতকরণের পর সাইট ও তার backup history স্থায়ীভাবে মুছে যাবে।
- `Projects` tab-এ থাকা সাইটের নামই tracker-এ দেখাবে।

## কোনো code বদলালে

`Code.gs` বদলালে Apps Script-এ Save করে `setupBackupSheet` আবার Run করুন, তারপর **Manage deployments → Edit → New version → Deploy** করুন। `index.html` বদলালে সেটি GitHub-এ push করুন।
