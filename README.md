# Care.IO

A full-stack caregiving booking site. Families find care for a baby, an elderly parent or someone who is ill, choose the hours or days they need, and pay online.

**Live site:** [care-io-psi.vercel.app](https://care-io-psi.vercel.app/)

## Features

**For families**

- Register and sign in with email and password
- Browse services in three groups: Baby Care, Elderly Service and Sick People Service
- Book by the hour or by the day, with a location picked from division, district, city and area
- See the total cost before booking, then pay by card with Stripe
- Follow each booking and its status in My Bookings
- Update name and contact number on the profile page
- Light and dark mode, on phone and desktop

**For admins**

- Revenue for today, the last 7 days and all time
- A 7-day sales chart and the latest bookings
- Add, edit and delete services

## Tech stack

| Part | Built with |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui, next-themes |
| Animation | Framer Motion |
| Database | MongoDB with Mongoose |
| Sign-in | JSON Web Tokens in an HTTP-only cookie, bcryptjs |
| Payment | Stripe Payment Element |
| Charts | Recharts |
| Hosting | Vercel |

## Run it on your computer

You need Node.js 20.9 or newer, a MongoDB database and a Stripe account with test keys.

1. Clone the project and install the packages:

   ```bash
   git clone https://github.com/ziaulhoquearafat/Care.IO.git
   cd Care.IO
   npm install
   ```

2. Create a file named `.env` in the project folder:

   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=a_long_random_text
   STRIPE_SECRET_KEY=sk_test_your_key
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
   ```

3. Start the site and open [localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

### Make an admin

Every new account is a normal user. To make one an admin, open the `users` collection in MongoDB, change that account's `role` to `admin`, then sign out and sign in again. The dashboard is at `/admin-dashboard`.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site for development |
| `npm run build` | Builds it for production |
| `npm start` | Runs the production build |
| `npm run lint` | Checks the code with ESLint |

## Project structure

```
src/
  app/
    (public)/     home, about, services
    (auth)/       login, register
    (private)/    booking, my bookings, profile, admin dashboard
    api/          sign-in, services, bookings, payments, analytics
  components/     page sections, forms and shared parts
  lib/            database connection and helpers
  models/         User, Service, Booking
  data/           locations a service can be booked in
```

## Pages

| Page | Who it is for |
|---|---|
| `/` , `/about` | Everyone |
| `/service`, `/service/[id]` | Everyone |
| `/login`, `/register` | Everyone |
| `/booking/[id]`, `/my-bookings`, `/profile` | Signed-in users |
| `/admin-dashboard`, `/admin-dashboard/services` | Admins |

## Author

**Md Ziaul Hoque Arafat**, Full-Stack Developer (MERN / Next.js)

- Email: [mdarafat3167@gmail.com](mailto:mdarafat3167@gmail.com)
- LinkedIn: [ziaul-hoque-arafat](https://www.linkedin.com/in/ziaul-hoque-arafat/)
- GitHub: [ziaulhoquearafat](https://github.com/ziaulhoquearafat)
