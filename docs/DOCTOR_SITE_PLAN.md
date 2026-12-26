# Care.IO: ডাক্তার অ্যাপয়েন্টমেন্ট সাইটের মাস্টার প্ল্যান

তারিখ: ২৪ ডিসেম্বর ২০২৬
অবস্থা: **অনুমোদিত (২৪ ডিসেম্বর ২০২৬)।** ধরন "গ", payment SSLCommerz ও Stripe দুটোই। হোম পেজের প্রথম ৩টা নমুনা (২৫ ডিসেম্বর) বাতিল, ডিজাইনের দিক এখনো ঠিক হয়নি।

"আমার প্রস্তাব" লেখা জায়গাগুলো আপনি বদলাতে পারেন।

---

## ১. ডাক্তার সাইট কেমন হয়

সব ডাক্তার বুকিং সাইটের মূল কাজ একটাই: **রোগী ডাক্তার খোঁজে → খালি সময় দেখে → বুক করে → ডাক্তার দেখায়।**

পার্থক্য হলো ডাক্তাররা কোথা থেকে আসে:

| | ক. এক ক্লিনিক | খ. খোলা মার্কেটপ্লেস | গ. ক্লিনিক + আবেদন (আমার প্রস্তাব) |
|---|---|---|---|
| ডাক্তার কারা | ক্লিনিকের ১০-১২ জন | দেশের যে কোনো ডাক্তার | ক্লিনিকের ডাক্তার, নতুনরা আবেদন করতে পারে |
| কে যোগ করে | শুধু অ্যাডমিন | ডাক্তার নিজে | ডাক্তার আবেদন করে, অ্যাডমিন অনুমোদন দেয় |
| কোথায় বসে | এক ঠিকানা | হাজারো চেম্বার | এক ঠিকানা |
| টাকা কার কাছে যায় | ক্লিনিক | প্ল্যাটফর্ম, পরে প্রতি ডাক্তারকে ভাগ | ক্লিনিক |
| কঠিন অংশ | কম | কমিশন, payout, ভুয়া ডাক্তার, অনেক চেম্বার | মাঝারি |

### কেন "গ"
- আপনার দুটো ভাবনাই থাকে: ডাক্তার নিজে রেজিস্ট্রেশন করতে পারে, আবার সবাই এক ক্লিনিকে বসে।
- কমিশন আর payout-এর জটিলতা নেই। এগুলোই মার্কেটপ্লেসের সবচেয়ে কঠিন অংশ।
- যাচাই ছাড়া কেউ "ডাক্তার" হয়ে সাইটে আসতে পারে না।
- পরে মার্কেটপ্লেস বানাতে চাইলে booking, schedule আর role-এর কাজ আবার ব্যবহার করা যাবে।

**এই প্ল্যানের বাকি অংশ "গ" ধরে লেখা।**

---

## ২. কে কে ব্যবহার করবে (Role)

| Role | কে | কীভাবে তৈরি হয় |
|---|---|---|
| **Guest** | login ছাড়া যে কেউ | লাগে না |
| **Patient** | রোগী | নিজে রেজিস্টার করে |
| **Doctor** | অনুমোদিত ডাক্তার | আবেদন করে, অ্যাডমিন অনুমোদন দেয় |
| **Receptionist** | ক্লিনিকের ডেস্কের লোক | অ্যাডমিন invite পাঠায় |
| **Admin** | ক্লিনিকের মালিক বা ম্যানেজার | প্রথমজন script দিয়ে, পরে অন্য অ্যাডমিন বানায় |

### কে কী করতে পারবে

| কাজ | Guest | Patient | Doctor | Receptionist | Admin |
|---|---|---|---|---|---|
| ডাক্তার ও খালি সময় দেখা | ✅ | ✅ | ✅ | ✅ | ✅ |
| অনলাইনে বুক করা | ❌ | নিজের ও পরিবারের | ❌ | ❌ | ❌ |
| ডেস্ক থেকে বুক করা | ❌ | ❌ | ❌ | ✅ | ✅ |
| অ্যাপয়েন্টমেন্ট দেখা | ❌ | নিজের | নিজের রোগীর | সব | সব |
| অ্যাপয়েন্টমেন্ট বাতিল | ❌ | নিজের, নিয়ম মেনে | নিজের, কারণসহ | ✅ | ✅ |
| "রোগী এসেছে" চিহ্ন দেওয়া | ❌ | ❌ | ❌ | ✅ | ✅ |
| ক্লিনিকে নগদ টাকা নেওয়া | ❌ | ❌ | ❌ | ✅ | ✅ |
| প্রেসক্রিপশন লেখা | ❌ | ❌ | নিজের রোগীর | ❌ | ❌ |
| প্রেসক্রিপশন পড়া | ❌ | নিজের | নিজের লেখা | ❌ | ❌ |
| সময়সূচি বদলানো | ❌ | ❌ | নিজের | ❌ | ✅ |
| ডাক্তার অনুমোদন | ❌ | ❌ | ❌ | ❌ | ✅ |
| আয়ের রিপোর্ট | ❌ | ❌ | নিজের | ❌ | সব |
| Refund, user block, settings | ❌ | ❌ | ❌ | ❌ | ✅ |

**দুটো কঠোর নিয়ম**
1. অ্যাডমিন আর receptionist রোগীর প্রেসক্রিপশন দেখতে পারবে না। এটা শুধু রোগী আর তার ডাক্তারের।
2. Role সবসময় সার্ভারে যাচাই হবে। শুধু button লুকানো সুরক্ষা নয়।

---

## ৩. প্রধান কাজের ধাপগুলো

### ৩.১ রোগীর বুকিং
```
ডাক্তার খোঁজা → প্রোফাইল → তারিখ ও সময় বাছা → login (না থাকলে)
→ কার জন্য (নিজে / পরিবার) + সমস্যা → payment বাছা
   ├─ ক্লিনিকে দেব  → সাথে সাথে Confirmed
   └─ অনলাইনে দেব  → slot ১০ মিনিট ধরে রাখা → টাকা এলে Confirmed
→ email + serial নম্বর → আগের দিন মনে করিয়ে দেওয়া
```
Login চাওয়া হবে সময় বাছার **পরে**। আগে চাইলে অনেকে চলে যায়।

### ৩.২ ডাক্তার যোগ দেওয়া
```
"ডাক্তার হিসেবে যোগ দিন" → account + email যাচাই
→ ফর্ম: BMDC নম্বর, ডিগ্রি, বিশেষত্ব, অভিজ্ঞতা, ছবি, সনদ
→ Pending → অ্যাডমিন BMDC সাইটে মিলিয়ে দেখে
→ কাগজ ঠিক থাকলে ২-৩টা সময় email করে → ডাক্তার একটা বেছে আসল সনদ নিয়ে দেখা করে
   ├─ Approved → doctor role → সময়সূচি দিলে সাইটে দেখায়
   └─ Rejected → কারণসহ email, ঠিক করে আবার আবেদন
```
সময়সূচি না দেওয়া পর্যন্ত ডাক্তার তালিকায় আসবে না।

### ৩.৩ ক্লিনিকের দিন
```
Receptionist: আজকের তালিকা → রোগী এলে Checked-in → নগদ নিলে Paid
Doctor: পরের রোগী → দেখা → প্রেসক্রিপশন → Completed
না এলে: No-show
```

### ৩.৪ ডাক্তার ছুটি নিলে
ছুটির দিনে আগের বুকিং থাকলে সাইট তালিকা দেখাবে। নিশ্চিত করলে সেগুলো বাতিল হবে, রোগীরা email পাবে, আর অনলাইনে দেওয়া টাকা refund-এর তালিকায় যাবে।

### ৩.৫ অ্যাপয়েন্টমেন্টের অবস্থা

| অবস্থা | মানে | এরপর যেতে পারে |
|---|---|---|
| `pending_payment` | slot ধরা, টাকা আসেনি | confirmed, expired, cancelled |
| `confirmed` | পাকা বুকিং | checked_in, cancelled, no_show |
| `checked_in` | রোগী ক্লিনিকে | completed, cancelled |
| `completed` | দেখানো শেষ | — |
| `cancelled` | বাতিল (কে ও কেন, লেখা থাকে) | — |
| `no_show` | রোগী আসেনি | — |
| `expired` | সময়মতো টাকা আসেনি | confirmed (শুধু ৬.৩-এর ক্ষেত্রে) |

Payment-এর অবস্থা আলাদা থাকবে: `unpaid`, `paid`, `refund_pending`, `refunded`। এখনকার কোডে দুটো মিশে আছে, তাই Pending বুকিংয়েও "Amount Paid" দেখায়।

---

## ৪. পেজের তালিকা

### সবার জন্য
| পেজ | কী থাকবে |
|---|---|
| `/` | ডাক্তার খোঁজার বক্স, বিশেষত্ব, কয়েকজন ডাক্তার, কীভাবে কাজ করে, FAQ |
| `/doctors` | তালিকা; ফিল্টার: বিশেষত্ব, ফি, লিঙ্গ, কোন দিন খালি |
| `/doctors/[slug]` | ছবি, ডিগ্রি, BMDC নম্বর, অভিজ্ঞতা, ফি, খালি সময়, রিভিউ |
| `/specialties/[slug]` | এক বিশেষত্বের সব ডাক্তার (Google search-এর জন্য ভালো) |
| `/about`, `/contact` | ক্লিনিকের পরিচয়, ঠিকানা, map, ফোন |
| `/for-doctors` | ডাক্তারদের যোগ দেওয়ার পেজ |
| `/terms`, `/privacy`, `/refund-policy` | নিয়মকানুন; payment gateway সাধারণত এগুলো দেখতে চায় |

### Account
`/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`

### রোগী: `/patient`
- **Overview:** পরের অ্যাপয়েন্টমেন্ট
- **Appointments:** আসন্ন ও পুরোনো, বাতিল, সময় বদল, রসিদ
- **Prescriptions:** দেখা ও print
- **Family:** পরিবারের সদস্য
- **Settings:** প্রোফাইল, password

### ডাক্তার: `/doctor`
- **Today:** আজকের রোগীর তালিকা
- **Appointments:** ক্যালেন্ডার ও তালিকা
- **Schedule:** সাপ্তাহিক সময়, ছুটি
- **Patients:** নিজের দেখা রোগী ও পুরোনো প্রেসক্রিপশন
- **Earnings:** নিজের আয়
- **Profile:** পরিচয়, ছবি। BMDC নম্বর বা ডিগ্রি বদলালে আবার অনুমোদন লাগবে

### Receptionist: `/desk`
- **Today:** সব ডাক্তারের আজকের তালিকা, check-in, নগদ নেওয়া
- **New booking:** ফোনে বা সরাসরি আসা রোগীর জন্য

### অ্যাডমিন: `/admin`
- **Overview:** আজকের সংখ্যা, আয়, চার্ট
- **Doctor applications:** অনুমোদন বা বাতিল
- **Doctors, Specialties, Appointments, Payments ও refunds**
- **Users:** staff invite, block
- **Reviews:** খারাপ ভাষার রিভিউ লুকানো
- **Settings:** ক্লিনিকের তথ্য, বাতিলের নিয়ম
- **Audit log:** কে কখন কী বদলেছে

---

## ৫. Tech stack

| কাজ | কী দিয়ে | কেন |
|---|---|---|
| Frontend + backend | Next.js 16, TypeScript | আপনার সিদ্ধান্ত; patched version-এ তুলতে হবে |
| Database | MongoDB + Mongoose | আপনি জানেন, এখানে আছে; দরকারি transaction ও unique index আছে |
| Login ও role | **Better Auth** (নতুন) | session, email যাচাই, password reset, role, block, login limit তৈরি অবস্থায় পাওয়া যায় |
| Input যাচাই | **Zod** (নতুন) | প্রতিটা form ও API-তে একই নিয়ম |
| UI | Tailwind 4, shadcn/ui, lucide | আছে |
| চার্ট | Recharts | আছে |
| Payment | **SSLCommerz** (নতুন) + **Stripe** (আছে, নতুন করে লেখা হবে) | রোগী নিজে বেছে নেবে: SSLCommerz-এ bKash, Nagad ও দেশি কার্ড, Stripe-এ বিদেশি কার্ড। দুটোই test mode-এ |
| ছবি | Cloudinary | key আগে থেকেই `.env`-এ আছে |
| Email | **Resend** (নতুন) | সহজ API; আসল email-এর জন্য নিজের domain লাগবে |
| Test | **Vitest + Playwright** (নতুন) | বুকিং ও payment-এর ভুল ধরতে |
| Error tracking | **Sentry** (নতুন, শেষ ধাপে) | লাইভে সমস্যা হলে জানতে |
| Hosting | Vercel + MongoDB Atlas | Vercel এখনই চলছে |

**বাদ যাবে:** `jsonwebtoken`, `bcryptjs`। `sweetalert2`-এর জায়গায় shadcn-এর dialog ও toast।

**কেন PostgreSQL নয়:** এই ধরনের ডাটায় সেটাও খুব ভালো। কিন্তু নতুন জিনিস শেখার খরচ আছে, আর এই মাপের সাইটে MongoDB যথেষ্ট।

---

## ৬. ভেতরের নকশা

### ৬.১ কোডের গঠন
```
src/
  app/
    (public)/   (auth)/
    patient/    doctor/    desk/    admin/      ← প্রতিটার layout-এ role যাচাই
    api/payments/ipn/   api/cron/reminders/
  server/                                      ← শুধু সার্ভারে চলে
    auth.ts          requireRole()
    appointments.ts  schedule.ts  doctors.ts  payments.ts  prescriptions.ts  ...
  models/            Mongoose model
  lib/validation/    Zod schema
  components/        ui/ থাকবে, বাকি নতুন
```
- পেজ সরাসরি `server/`-এর function দিয়ে ডাটা পড়বে।
- Form জমা হবে Server Action দিয়ে।
- API route থাকবে শুধু বাইরের কারও জন্য: payment gateway, cron। Login-এর কোনো public API নেই, যাতে চেষ্টার সীমা এড়ানো না যায়।
- **ডাটা ছোঁয়া প্রতিটা function প্রথমে `requireRole()` ডাকবে।** `proxy.ts` শুধু login পেজে পাঠাবে, আসল পাহারা দেবে না। Next.js-এর guide-ও এটাই বলে।

### ৬.২ Database

| Collection | মূল তথ্য |
|---|---|
| `user`, `session`, `account`, `verification` | Better Auth নিজে চালায়; user-এ `role`, `phone` |
| `patientProfiles` | userId, members[] (নিজে ও পরিবার: নাম, জন্মতারিখ, লিঙ্গ, রক্তের গ্রুপ, allergy) |
| `doctorProfiles` | userId, slug, bmdcNo (unique), degrees, specialtyIds, bio, photo, fee, status (pending/approved/rejected/suspended) |
| `specialties` | নাম, slug, icon |
| `schedules` | doctorId, সপ্তাহের দিন, শুরু, শেষ, slot কত মিনিট |
| `timeOffs` | doctorId, শুরু, শেষ, কারণ |
| `appointments` | doctorId, patientUserId (ডেস্কের বুকিংয়ে না-ও থাকতে পারে), রোগীর নাম ও ফোনের কপি, startAt, endAt, serial, fee-এর কপি, status, `active`, holdUntil, source (online/desk), বাতিলের তথ্য |
| `payments` | appointmentId, provider (sslcommerz/stripe/cash), tranId (unique), amount, method, status, gateway-র তথ্য |
| `prescriptions` | appointmentId (unique), সমস্যা, পরীক্ষা, ওষুধ[], পরামর্শ, follow-up তারিখ |
| `reviews` | appointmentId (unique), rating, লেখা, hidden |
| `auditLogs` | কে, কী, কোনটা, কখন |

**জরুরি সিদ্ধান্ত**
- **Fee-এর কপি:** ডাক্তার পরে ফি বদলালেও পুরোনো বুকিংয়ের দাম বদলাবে না।
- **সময়:** database-এ UTC, দেখানো ও হিসাব সব `Asia/Dhaka`-য়।
- **টাকা:** পূর্ণ সংখ্যায়, পয়সা হিসেবে (৫০০ টাকা = 50000)।
- **NID নেওয়া হবে না।** অ্যাপয়েন্টমেন্টের জন্য লাগে না, আর রাখলে ঝুঁকি বাড়ে।
- **মুছে ফেলা নয়:** ডাক্তার বাদ দিলে `suspended` হবে, যাতে পুরোনো ইতিহাস না ভাঙে।

### ৬.৩ সবচেয়ে কঠিন অংশ: এক slot দুজনকে না দেওয়া
দুই রোগী একই মুহূর্তে একই slot চাপলে শুধু "খালি আছে কি না" দেখা যথেষ্ট নয়, দুজনই খালি দেখবে।

1. খালি slot = সাপ্তাহিক সময় − ছুটি − চালু বুকিং − পার হওয়া সময়। Slot আলাদা করে জমা থাকবে না।
2. চালু বুকিংয়ে `active: true` থাকবে; বাতিল বা expired হলে উঠে যাবে।
3. `doctorId + startAt`-এ unique index, শুধু `active: true` হলে। তাই দ্বিতীয়জনকে **database নিজেই** আটকাবে।
4. দ্বিতীয়জন দেখবে "এই সময়টা এইমাত্র বুক হয়ে গেছে", সাথে কাছের খালি সময়।
5. ১০ মিনিটের hold পার হলে পরের জন বুক করার সময়ই পুরোনোটা expired হবে। ঘন ঘন cron লাগবে না।
6. Hold শেষ হওয়ার পর টাকা এলে: slot খালি থাকলে আবার confirmed, না থাকলে refund-এর তালিকায়।
7. ডাক্তার slot-এর মাপ বদলালে নতুন slot পুরোনো বুকিংয়ের সাথে overlap করতে পারে। বুকিংয়ের সময় সার্ভার overlap-ও দেখবে।

### ৬.৪ Payment-এর নিয়ম
1. দাম সবসময় database থেকে আসে, browser থেকে কখনো নয়।
2. SSLCommerz সার্ভারকে জানায় (IPN)। সার্ভার তাদের Validation API-তে আবার জিজ্ঞেস করে। Stripe জানায় webhook-এ, সার্ভার তার signature যাচাই করে।
3. `tranId`, টাকার পরিমাণ ও currency মিললে তবেই Paid।
4. একই খবর দুবার এলেও একবারই কাজ হবে।
5. রোগী payment-এর পর ব্রাউজার বন্ধ করলেও বুকিং confirmed হবে।
6. এক বুকিংয়ে একটাই সফল payment। রোগী দুই gateway-তেই টাকা দিয়ে ফেললে দ্বিতীয়টা refund-এর তালিকায় যাবে।

### ৬.৫ বাতিল ও refund
| কে, কখন | ফল |
|---|---|
| রোগী, ৬ ঘণ্টা বা তার আগে | পুরো refund |
| রোগী, ৬ ঘণ্টার কম সময় | refund নেই |
| ডাক্তার বা ক্লিনিক, যে কোনো সময় | পুরো refund |
| রোগী আসেনি | refund নেই |

শুরুতে অ্যাডমিন SSLCommerz বা Stripe panel থেকে refund দিয়ে সাইটে চিহ্ন দেবে। সময় বদল একবার বিনা খরচে, সেটাও ৬ ঘণ্টা বা তার আগে।

### ৬.৬ আবার এলে অর্ধেক ফি
- একই রোগী, একই ডাক্তার, পুরো ফি দেওয়া visit-এর দিন থেকে ১৪ দিনের মধ্যে।
- শুধু শেষ হওয়া visit গোনা হবে। বাতিল বা না-আসা visit নয়।
- অর্ধেক ফির visit থেকে নতুন ১৪ দিন শুরু হবে না।
- দাম ঠিক হবে বুকিংয়ের সময়, সার্ভারে; পরে visit সরালে বদলাবে না। Online ও desk-এ একই হিসাব।
- দিন ও শতাংশ Admin-এর Settings থেকে আসবে।

### ৬.৭ নিরাপত্তা
- Email যাচাই ছাড়া বুকিং নয়।
- Login, register, password reset-এ চেষ্টার সীমা। সীমার হিসাব database-এ থাকবে, কারণ Vercel-এ memory ভাগ হয়ে যায়।
- User-কে আসল error নয়, সাধারণ বার্তা; বিস্তারিত শুধু log-এ। Log-এ রোগের তথ্য নয়।
- URL-এ অন্যের ID বসালে 404।
- ডাক্তারের ছবি public, কিন্তু সনদ private link-এ।
- অনুমোদন, refund, role বদল audit log-এ।
- নিয়মিত backup।

---

## ৭. চেহারা (UI)

- **ভাব:** শান্ত, পরিষ্কার, বিশ্বাসযোগ্য। বয়স্ক রোগীর জন্য বড় লেখা; এখনকার অনেক লেখা ৯-১০px, সেগুলো বেশি ছোট।
- **রং:** ঠিক হয়ে গেছে, `design/system/tokens.css`-এ আছে।
- **মোবাইল আগে:** বেশিরভাগ রোগী ফোন থেকে আসবে ধরে নিচ্ছি।
- **ভাষা:** শুরুতে ইংরেজি। বাংলা পরে।
- **সৎ তথ্য:** বানানো রিভিউ বা "500+ Happy Families" থাকবে না। রিভিউ শুধু দেখানো শেষ করা রোগী দিতে পারবে।

---

## ৮. ধাপে ধাপে কাজ

প্রতিটা ধাপ শেষে একটা চালু জিনিস থাকবে, যেটা আপনি নিজে দেখে পরের ধাপে যেতে বলবেন।

### Phase 0: পরিষ্কার শুরু ✅
- পুরোনো সাইট `old-care-io` branch-এ থাকবে। প্রতি ফিচারে আলাদা branch, শেষে `main`-এ merge; push করবেন আপনি
- পুরোনো booking, service, payment ও auth কোড মুছে ফেলা
- Next.js ও Mongoose update, ঠিক `.env.example` ও README
- নতুন নামের database
- **শেষ হলে:** খালি সাইট build হয়, type check ও lint পরিষ্কার

### Phase 1: ডিজাইন ও কাঠামো ✅
- `design/`-এর রং ও চেহারা অনুযায়ী font, button, form, table, dialog
- Public layout ও dashboard layout
- **শেষ হলে:** ফোন ও কম্পিউটারে চেহারা দেখা যায়

### Phase 2: Login ও role
- রেজিস্টার, login, email যাচাই, password reset
- ৪টা role, `requireRole()`, প্রথম অ্যাডমিন script, staff invite
- **শেষ হলে:** test প্রমাণ করে যে এক role অন্য role-এর পেজ ও ডাটা পায় না

### Phase 3: ডাক্তার
- বিশেষত্ব, আবেদন, অনুমোদন, প্রোফাইল
- সাপ্তাহিক সময়সূচি ও ছুটি
- ডাক্তারের তালিকা, ফিল্টার, প্রোফাইল পেজ
- Home পেজ (GSAP motion সহ), About, Contact, For doctors
- **শেষ হলে:** আবেদন করা ডাক্তার অনুমোদনের পর খালি সময়সহ সাইটে দেখায়

### Phase 4: বুকিং (সাইটের হৃদয়)
- Slot হিসাব, বুকিং, ক্লিনিকে payment
- পরিবারের সদস্য, বাতিল, সময় বদল
- Receptionist-এর ডেস্ক, ডাক্তারের আজকের তালিকা
- Confirmation email
- **শেষ হলে:** একসাথে ২০টা request দিলে এক slot-এ ঠিক ১টা বুকিং হয়

> **এখানে প্রথম ব্যবহারযোগ্য সংস্করণ।** একটা ক্লিনিক এতেই চলতে পারে।

### Phase 5: অনলাইন payment
- SSLCommerz sandbox: IPN ও Validation API
- Stripe test mode: Checkout ও webhook। BDT-তেই চার্জ করা যায় কি না শুরুতে যাচাই করতে হবে
- রোগীর পছন্দের পর্দা, রসিদ, refund-এর তালিকা
- **শেষ হলে:** ভুল পরিমাণ, দুবার খবর আর দেরিতে আসা টাকার test পাস

### Phase 6: চিকিৎসার অংশ
- প্রেসক্রিপশন লেখা, দেখা, print
- রোগীর আগের ইতিহাস (নিজের ডাক্তারের জন্য)
- **শেষ হলে:** অন্য ডাক্তার বা অ্যাডমিন প্রেসক্রিপশন খুলতে পারে না

### Phase 7: অ্যাডমিন, রিভিউ, reminder
- আয় ও বুকিংয়ের রিপোর্ট, audit log
- রিভিউ
- আগের দিন reminder email

### Phase 8: লাইভে যাওয়া
- SEO, sitemap, Terms, Privacy, Refund পেজ
- পুরো বুকিংয়ের Playwright test, প্রতি push-এ অটো test
- Sentry, backup ফিরিয়ে আনার মহড়া
- Accessibility ও মোবাইলে গতি
- তারপর `main`-এ merge

---

## ৯. এখন যা বানাব না

- ভিডিও কল, chat
- মোবাইল app
- অনেক ক্লিনিক, কমিশন, payout
- SMS (খরচ আছে; email-এর পর যোগ করা সহজ)
- ওষুধ বিক্রি, ল্যাব টেস্ট বুকিং
- রোগীর রিপোর্ট upload
- AI দিয়ে রোগ নির্ণয়

লাইভের পর মানুষ যেটা চাইবে, সেটা আগে।

---

## ১০. আপনাকে যা করতে হবে

| কী | কখন |
|---|---|
| পুরোনো database-এর backup, তারপর মুছে ফেলা | Phase 0-এর পর |
| MongoDB Atlas-এ নতুন database | Phase 0 |
| Resend account | Phase 2 |
| SSLCommerz sandbox account, Stripe-এর test key ও webhook secret | Phase 5 |
| আসল SSLCommerz account (ব্যবসার কাগজপত্র লাগবে) | Phase 8 |
| আসল Stripe account (বাংলাদেশে নিবন্ধিত ব্যবসা সাধারণত খুলতে পারে না; না হলে Stripe test mode-এই থাকবে) | Phase 8 |
| Domain | Phase 8 |

**নিজের কম্পিউটারের MongoDB নিয়ে:** transaction-এর জন্য সেটা "replica set" হিসেবে চালাতে হয়। Atlas-এ এটা আগে থেকেই থাকে, তাই development-এও Atlas সহজ।

---

## ১১. ঝুঁকি

- **`main`-এ push করলে লাইভ সাইট বদলে যেতে পারে।** সব কাজ আলাদা branch-এ।
- **রোগীর তথ্য সংবেদনশীল।** আসল রোগী নেওয়ার আগে স্থানীয় আইন আর BMDC-র নিয়ম একজন জানা মানুষকে দিয়ে দেখিয়ে নিন। এই প্ল্যান আইনি পরামর্শ নয়।
- **BMDC যাচাই হাতে করতে হবে।** তাদের কোনো public API পাইনি।

---

## ১২. আপনার সিদ্ধান্ত

| # | প্রশ্ন | আমার প্রস্তাব |
|---|---|---|
| ১ | **সাইটের ধরন** (বাকি সব এর ওপর দাঁড়িয়ে) | ✅ গ: ক্লিনিক + ডাক্তারের আবেদন |
| ২ | Payment | ✅ ক্লিনিকে নগদ + SSLCommerz + Stripe, রোগী বাছবে |
| ৩ | ভাষা | ✅ আগে ইংরেজি |
| ৪ | বাতিলের সময়সীমা | ✅ ৬ ঘণ্টা; সময় বদলেরও একই সীমা |
| ৫ | NID | ✅ নেওয়া হবে না |

---

## সূত্র
- [DocTime সম্পর্কে](https://sourceforge.net/app/doctime/iphone/): দেশি সাইটে খোঁজা, ফিল্টার, payment কেমন
- [BMDC](https://www.bmdc.org.bd/)
- [SSLCommerz v4 docs](https://developer.sslcommerz.com/doc/v4/)
- [Better Auth: MongoDB adapter](https://github.com/better-auth/better-auth/blob/main/docs/content/docs/adapters/mongo.mdx), [admin plugin](https://github.com/better-auth/better-auth/blob/main/docs/content/docs/plugins/admin.mdx)
- [MongoDB partial index](https://www.mongodb.com/docs/manual/core/index-partial/)
- Next.js guide: `node_modules/next/dist/docs/01-app/02-guides/authentication.md`
