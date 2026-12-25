# Care.IO: ডিজাইনের প্ল্যান

তারিখ: ২৫ ডিসেম্বর ২০২৬
অবস্থা: ডিজাইনের দিক **"Cinematic premium"** ঠিক হয়েছে (হোম ও অ্যাডমিন ড্যাশবোর্ড দেখে অনুমোদন)। তালিকা আর ধাপ অনুমোদিত (২৫ ডিসেম্বর)। ধাপ ১ শেষ। ধাপ ২ শেষ। ধাপ ৩ শেষ। ধাপ ৪ শেষ। ধাপ ৫ শেষ। ধাপ ৬-এর মেলানো শেষ (২৬ ডিসেম্বর); সিদ্ধান্তগুলো চূড়ান্ত, ডিজাইনেও বসানো। কোড শুরু হয়নি।

নিয়ম: আগে সব ডিজাইন, তারপর কোড। কোড লেখার সময় `design/` ফোল্ডার দেখে লেখা হবে।

## সব আর্টিফ্যাক্ট (১৪টা)

| # | আর্টিফ্যাক্ট | ভেতরে কী থাকবে | অবস্থা |
|---|---|---|---|
| 1 | **Design system** | রং (light ও dark), font, spacing, button, form, badge, card, table, dialog, toast, সময় বাছার calendar, header/footer, ড্যাশবোর্ডের কাঠামো, loading/empty/error, motion-এর নিয়ম | তৈরি: https://claude.ai/artifact/SJDHSETACCF75oH8Nm5d14 |
| 2 | **Home** | ১৯ সেকশন | তৈরি: https://claude.ai/artifact/MDeDHUVWHUwQXpEMdaDMNn |
| 3 | **Doctors list** | `/doctors` ফিল্টারসহ, `/specialties/[slug]`, কিছু না পাওয়া গেলে | তৈরি: https://claude.ai/artifact/8uQCbXsDTth6VvEKzuZUYx |
| 4 | **Doctor profile** | `/doctors/[slug]`: পরিচয়, BMDC, ফি, খালি সময়, রিভিউ | তৈরি: https://claude.ai/artifact/28XsooLNS8DP8vZswfc6KG |
| 5 | **Booking ও payment** | কার জন্য, সমস্যা, payment বাছা, ১০ মিনিটের সময় ধরা, সফল, ব্যর্থ, সময় শেষ | তৈরি: https://claude.ai/artifact/RahrShqgGD9RntL4C3f4D3 |
| 6 | **About ও Contact** | `/about`, `/contact` | তৈরি: https://claude.ai/artifact/Sjmo1qMmJNjpWtLyucygxj |
| 7 | **For doctors** | `/for-doctors`, আবেদন ফর্ম, আবেদনের অবস্থা | তৈরি: https://claude.ai/artifact/QbKJ4fuabBGUgYbPuQhcg5 |
| 8 | **Account** | login, register, verify email, forgot password, reset password | তৈরি: https://claude.ai/artifact/AbmVjpH4Wvidwbj2SnpowQ |
| 9 | **নিয়মকানুন ও error** | Terms, Privacy, Refund policy, 404, error | তৈরি: https://claude.ai/artifact/DSdoU3ohUu4wPLwTGzTwJJ |
| 10 | **Patient dashboard** | Overview, Appointments, Prescriptions, Family, Settings | তৈরি: https://claude.ai/artifact/Kr1YBHip89JwmJbG8xXhz7 |
| 11 | **Doctor dashboard** | Today, Appointments, Schedule, Patients, Earnings, Profile, প্রেসক্রিপশন লেখা | তৈরি: https://claude.ai/artifact/9zfxsZUpY6M3rnxzeGVPB1 |
| 12 | **Reception desk** | Today, New booking | তৈরি: https://claude.ai/artifact/Et3HRBjuR9hRHm8af5YzEu |
| 13 | **Admin dashboard** | Today, Visits, Doctors, Payments, Refunds, Applications, Reviews, Users, Specialties, Settings, Audit log | তৈরি: https://claude.ai/artifact/Aud2Qi6JMAuD4c2yaANNjY |
| 14 | **Email ও print** | ১৮টা email; প্রেসক্রিপশন, রসিদ, ticket ও cash sheet-এর print | তৈরি: https://claude.ai/artifact/UWyVxXvQvT57uuUMy6MisZ |

## ধাপ

প্রতিটা ধাপ শেষে আপনি দেখবেন। ঠিক বললে তবেই পরের ধাপ।

1. **Design system** (#1)। হোম ও ড্যাশবোর্ড থেকে রং, font আর component তুলে এক জায়গায়। সাথে ওই দুটো light-এ খুলবে, আর light/dark বাটন স্পষ্ট হবে।
2. **রোগীর বুকিংয়ের পথ** (#3, #4, #5)। সাইটের সবচেয়ে দরকারি অংশ।
3. **বাকি public পেজ** (#6, #7, #8, #9)
4. **তিনটা ড্যাশবোর্ড** (#10, #11, #12)
5. **Admin-এর বাকি অংশ, email ও print** (#13, #14)
6. **মিলিয়ে দেখা।** সব পেজে একই রং, font, header; প্রতিটা role-এর পেজ আছে কি না। তারপর কোড: `DOCTOR_SITE_PLAN.md`-এর Phase 0। ওই প্ল্যানের Phase 1-এর রং বাছাই তখন আর লাগবে না।

## কোডের আগের সিদ্ধান্ত (চূড়ান্ত, ২৬ ডিসেম্বর)

| # | প্রশ্ন | সিদ্ধান্ত |
|---|---|---|
| 1 | ৬ ঘণ্টার কম বাকি থাকলে | সময় বদল বা টাকা ফেরত, কোনোটাই নয় |
| 2 | ১৪ দিনের ভেতর আবার এলে | অর্ধেক ফি, সাইট নিজে বসায়। নিয়ম `DOCTOR_SITE_PLAN.md`-এর ৬.৬-এ |
| 3 | আজকের সময় | শুধু Front desk-এ; online কাল থেকে ৭ দিন |
| 4 | ডাক্তারের আবেদন | কাগজ দেখা → ২-৩টা সময় পাঠানো → দেখা করা → অনুমোদন |
| 5 | SMS | পরে; শুরুতে শুধু email |
| 6 | Contact form | ক্লিনিকের email-এ যায় |

## প্রতিটা আর্টিফ্যাক্টে যা থাকতেই হবে

- Light ও dark, শুরুতে light, বদলানোর স্পষ্ট বাটন
- ফোন ও কম্পিউটার
- শুধু design system-এর রং ও component
- Public পেজে GSAP motion; ড্যাশবোর্ডে কম, কারণ সেখানে মানুষ সারাদিন কাজ করে
- Loading, খালি আর error অবস্থা, যেখানে লাগে
- ইংরেজি লেখা, নমুনা ডেটা, বানানো রিভিউ নয়

## `design/` ফোল্ডার

আর্টিফ্যাক্ট অনুমোদন হলেই তার ফাইল এখানে আসবে, সব শেষ হওয়ার অপেক্ষা নয়।

```
design/
  README.md          কোন ফাইল কোন পেজের, আর নিয়মগুলো
  system/            tokens.css, component, motion
  pages/home/        প্রতিটা আর্টিফ্যাক্টের নিজের ফোল্ডার
  pages/admin/
  ...
```

এগুলো দেখে দেখে কোড লেখার নমুনা, সাইটের অংশ নয়। তাই lint, type check আর build থেকে `design/` বাদ থাকবে। কোডে রং আসবে `tokens.css` থেকে।
