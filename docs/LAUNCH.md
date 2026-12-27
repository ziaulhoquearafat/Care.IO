# লাইভে যাওয়ার তালিকা

Code-এর কাজ শেষ। নিচের কাজগুলো আপনার হাতে। আসল রোগী নেওয়ার আগে সবগুলো শেষ হওয়া দরকার।

## ১. Vercel-এ environment variable
| নাম | কেন |
|---|---|
| `MONGO_URI` | database |
| `BETTER_AUTH_SECRET` | login। অন্তত ৩২ অক্ষর |
| `RESEND_API_KEY`, `MAIL_FROM` | ঐচ্ছিক। না দিলে account খোলা ও login চলবে, কিন্তু password ভুলে গেলে reset, staff invite, ticket আর reminder email যাবে না। Email যাচাই হয় না, তাই যে কেউ অন্যের ঠিকানা দিয়ে account খুলতে পারে |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | ডাক্তারের ছবি ও সনদ |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | না দিলে Stripe দেখাবে না |
| `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD` | না দিলে SSLCommerz দেখাবে না। আসল store হলে `SSLCOMMERZ_LIVE=true` |
| `CRON_SECRET` | আগের দিনের reminder |
| `SITE_URL` | নিজের domain হলে |

প্রতিটার বিবরণ `.env.example`-এ আছে।

## ২. বাইরের service
- [ ] Resend-এ নিজের domain verify করা
- [ ] Stripe webhook: `/api/payments/stripe`
- [ ] SSLCommerz IPN: `/api/payments/sslcommerz/ipn`
- [ ] Stripe account BDT নেয় কি না, test key দিয়ে দেখা
- [ ] প্রথম admin: register করে `npm run make-admin -- you@example.com`

## ৩. আসল তথ্য বসানো
- [ ] `src/lib/clinic.ts`-এর ফোন, ঠিকানা, সময় এখন নমুনা
- [ ] Terms, Privacy, Refunds একজন আইন জানা মানুষকে দেখানো। এগুলোতে আপনার পক্ষে প্রতিশ্রুতি আছে: ৩ কর্মদিবসে refund, বলার ৩০ দিনে account মোছা, ৭ দিনে অভিযোগের সমাধান, ১৫ মিনিট দেরির নিয়ম
- [ ] রোগীর তথ্য রাখার স্থানীয় আইন আর BMDC-র নিয়ম যাচাই

## ৪. লাইভে একবার হাতে পরীক্ষা
- [ ] Register, login, password ভুলে যাওয়া
- [ ] দুই gateway-তে একবার করে payment, তারপর cancel ও refund চিহ্ন
- [ ] Reminder: Vercel-এর Cron পেজ থেকে একবার চালিয়ে email আসে কি না

## ৫. Backup
- [ ] সপ্তাহে অন্তত একবার `npm run backup`, অথবা Atlas-এর paid backup
- [ ] আসল database-এর একটা backup নতুন নামে restore করে দেখা (নকল data দিয়ে মহড়া test-এ আছে)

## পরে
- **Sentry:** DSN পেলে বসানো হবে। এখন error Vercel-এর log-এ যায়।
- **Admin Settings:** বুকিংয়ের নিয়ম ও বন্ধের দিন বদলাতে এখন code বদলাতে হয়।
- Design-এর "Today by doctor" timeline ও "running late" বানানো হয়নি।
- পুরো Content-Security-Policy (script-এর নিয়ম) দেওয়া হয়নি।
