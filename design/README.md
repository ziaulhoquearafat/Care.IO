# Care.IO design

Approved designs, one folder per artifact. Look here while writing the site; nothing in this folder ships.

| Folder | Pages | Artifact |
|---|---|---|
| `system/` | Colors, type, spacing and 28 components | https://claude.ai/artifact/SJDHSETACCF75oH8Nm5d14 |
| `pages/home/` | `/` | https://claude.ai/artifact/MDeDHUVWHUwQXpEMdaDMNn |
| `pages/doctors/` | `/doctors`, `/specialties/[slug]` | https://claude.ai/artifact/8uQCbXsDTth6VvEKzuZUYx |
| `pages/doctor/` | `/doctors/[slug]` | https://claude.ai/artifact/28XsooLNS8DP8vZswfc6KG |
| `pages/booking/` | Booking, payment, ticket and their failures | https://claude.ai/artifact/RahrShqgGD9RntL4C3f4D3 |
| `pages/about/` | `/about`, `/contact` | https://claude.ai/artifact/Sjmo1qMmJNjpWtLyucygxj |
| `pages/join/` | `/for-doctors`, application form and its status | https://claude.ai/artifact/QbKJ4fuabBGUgYbPuQhcg5 |
| `pages/account/` | Sign in, register, verify, reset password | https://claude.ai/artifact/AbmVjpH4Wvidwbj2SnpowQ |
| `pages/legal/` | Terms, privacy, refunds, 404, error, offline | https://claude.ai/artifact/DSdoU3ohUu4wPLwTGzTwJJ |
| `pages/patient/` | `/patient`: home, visits, prescriptions, family, settings | https://claude.ai/artifact/Kr1YBHip89JwmJbG8xXhz7 |
| `pages/practice/` | `/doctor`: today, week, hours, patients, earnings, profile | https://claude.ai/artifact/9zfxsZUpY6M3rnxzeGVPB1 |
| `pages/desk/` | `/desk`: today, new booking | https://claude.ai/artifact/Et3HRBjuR9hRHm8af5YzEu |
| `pages/admin/` | `/admin`: today, visits, doctors, payments, refunds, applications, reviews, users, specialties, settings, audit log | https://claude.ai/artifact/Aud2Qi6JMAuD4c2yaANNjY |
| `pages/mail/` | 18 emails (`emails/*.html`) and 4 printed papers | https://claude.ai/artifact/UWyVxXvQvT57uuUMy6MisZ |

- Read `system/README.md` first. Values come from `system/tokens.css`; `system/shadcn-mapping.md` says how they map to shadcn/ui.
- Each page folder carries a copy of `tokens.css` so it opens by itself. The one in `system/` is the original: change that, then copy it.
- Open any `index.html` or `preview.html` in a browser.
- All pages share one sample clinic: twelve doctors and one Saturday, 26 December 2026. `clinic.js` in `home/` and `admin/` is `data.js` (and `day.js`) wrapped so its names don't clash.
- The full list and order are in `docs/DESIGN_PLAN.md`.
