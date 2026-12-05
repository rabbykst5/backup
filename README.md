# Daily Website Backup Tracker

Google Sheet-এ তারিখ ও ওয়েবসাইট ধরে Source Code, Database এবং GitHub Push-এর ব্যাকআপ-অবস্থা রাখার Apps Script ওয়েব অ্যাপ। ডার্ক ড্যাশবোর্ডে এক ক্লিকে আজকের অবস্থা সেভ, মাসিক ক্যালেন্ডার ও বিস্তারিত লগ দেখা যায়। অ্যাপের **+ ওয়েবসাইট যোগ** বাটন থেকে নতুন সাইট যোগ করা যায়; নামটি Sheet-এর `Projects` ট্যাবে সংরক্ষিত হয়। **ওয়েবসাইট ম্যানেজ** থেকে delete করলে নিশ্চিতকরণের পর সাইট ও তার সব backup history স্থায়ীভাবে মুছে যায়। একই তারিখ ও ওয়েবসাইটে আবার সংরক্ষণ করলে আগের এন্ট্রিটি আপডেট হবে। মাস নির্বাচন করে CSV ডাউনলোড করা যাবে।

## আপনার সাইট/প্রজেক্টের তালিকা

- pos.rsbdsoft.com
- My-Kushtia-Apps
- Swastipur-Islamia-Dakhil-Madrasa
- My-Kushtia-Admin-Larave
- Electroxen.com
- mcnetworkbd.com
- TV-Remote
- pos.rragrosolutions.com

## Google Sheet ও ওয়েব অ্যাপ চালু করা

1. Google Drive-এ নতুন Google Sheet তৈরি করুন, যেমন `Daily Backup Tracker`।
2. Sheet খুলে **Extensions → Apps Script** নির্বাচন করুন।
3. Apps Script-এর `Code.gs` ফাইলে এই repository-র [`Code.gs`](./Code.gs) কোড কপি করে Save করুন।
4. Apps Script editor-এ **+ → HTML** চাপুন, ফাইলের নাম `Index` দিন ( `.html` নিজে যোগ হবে)। তারপর [`Index.html`](./Index.html)-এর সম্পূর্ণ কোড কপি করে Save করুন।
5. উপরের function তালিকা থেকে `setupBackupSheet` নির্বাচন করে **Run** চাপুন। প্রথমবার Google-এর permission চাইলে নিজের অ্যাকাউন্ট দিয়ে অনুমতি দিন। Script-টি শুধু যুক্ত এই Sheet-এর access চায়। Sheet-এ `BackupLog` এবং `Projects` নামে ট্যাব তৈরি হবে।
6. **Deploy → New deployment → Select type → Web app** খুলুন।
7. **Execute as**-এ `Me` নির্বাচন করুন। **Who has access**-এ `Only myself` রাখুন, অথবা প্রয়োজন হলে শুধু অনুমোদিত ব্যবহারকারীদের প্রবেশাধিকার দিন। Backup হিসাবেও অননুমোদিত কাউকে প্রবেশাধিকার দেবেন না।
8. **Deploy** চাপুন, অনুমতি নিশ্চিত করুন, তারপর তৈরি হওয়া Web app URL বুকমার্ক করুন।
9. URL খুলে **+ ওয়েবসাইট যোগ** দিয়ে প্রয়োজনীয় সাইট যোগ করুন। নতুন নাম `Projects` ট্যাবে স্বয়ংক্রিয়ভাবে সেভ হবে।
10. আজকের সাইটগুলোর পাশে **Code**, **DB** বা **GitHub** চাপলে সঙ্গে সঙ্গে সেভ হয়। পুরোনো দিনের জন্য মাসিক ক্যালেন্ডারের ঘরে চাপ দিয়ে স্ট্যাটাস/নোট আপডেট করুন।
11. মাসিক হিসাব দেখতে মাস নির্বাচন করুন। **CSV ডাউনলোড** দিয়ে রিপোর্ট নামিয়ে GitHub repository-তে নিজে upload/commit করুন।

## কোড পরিবর্তন করে আবার প্রকাশ

Apps Script-এ কোড বদলে Save করার পর **Deploy → Manage deployments → Edit → New version → Deploy** করুন। একই Web app URL ব্যবহার করা যাবে।

## নোট

- Google Sheet-ই মূল ডাটাবেস; CSV হলো মাসিক রিপোর্টের ডাউনলোড কপি।
- এই অ্যাপ শুধু কোন ব্যাকআপ নেওয়া হয়েছে তা নথিভুক্ত করে। সার্ভার থেকে স্বয়ংক্রিয়ভাবে source code বা database backup নেয় না।
- প্রথমে `Only myself` access দিয়ে ব্যবহার পরীক্ষা করুন। অন্য কাউকে ব্যবহার করতে দিলে কেবল প্রয়োজনীয় Google অ্যাকাউন্টে সীমিত রাখুন।
