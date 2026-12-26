# Care.IO

A clinic site where patients book and pay for doctor visits. Patients, doctors, the front desk and admins each get their own dashboard.

The site is being rebuilt. The first version, a caregiving service, is kept on the `old-care-io` branch.

**Live:** https://care-io-psi.vercel.app/

## Where things are

| Folder | What's in it |
|---|---|
| `src/` | The site |
| `design/` | Approved designs for every page. Kept on the owner's computer, not in git |
| `docs/DOCTOR_SITE_PLAN.md` | What the site does, its rules, and the phases (in Bangla) |
| `docs/DESIGN_PLAN.md` | The list of designs and the decisions behind them (in Bangla) |

**Done so far:** Phase 0 (a clean start) and Phase 1 (colors, fonts, buttons, forms, the public and dashboard frames). Phase 2 (accounts and the four roles) is written and waits for a check on a real database. Phase 3 has started: doctors apply at `/for-doctors/apply`, admins approve them and manage specialties, and doctors set their hours. Visitors can search doctors at `/doctors` and see free times; booking itself is Phase 4. Home, About, Contact and For doctors are built from the approved designs; clinic details in `src/lib/clinic.ts` are samples.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, MongoDB with Mongoose, Better Auth for sign-in.

## Run it

You need Node.js 20.12 or newer and a MongoDB database. MongoDB Atlas is easiest: sign-up uses transactions, which a plain local MongoDB doesn’t have.

```bash
npm install
cp .env.example .env   # then fill in MONGO_URI and BETTER_AUTH_SECRET
npm run dev
```

Open http://localhost:3000. While developing, http://localhost:3000/kit shows every button, form and dashboard frame in one place; it doesn’t exist on the live site. Before you merge, run:

```bash
npm run lint
npm test
npm run build
```

The database tests are skipped unless `TEST_MONGO_URI` points at a MongoDB with transactions. They empty its `care-io-test` database.

## Accounts

Patients register themselves. Admins invite front desk staff and other admins on `/admin/users`. To make the first admin, register on the site, open the link in the email, then run:

```bash
npm run make-admin -- you@example.com
```

Without `RESEND_API_KEY`, emails are printed in the terminal while developing. The live site can’t create accounts until it’s set.

Every page, action and data function behind a sign-in starts with `requireRole()` from `src/server/auth.ts`. A page for the wrong role is a 404.

## Branches

Each feature gets its own branch, such as `feature/login`. When it's finished and checked, it's merged into `main`.

## Author

Md Ziaul Hoque Arafat: [GitHub](https://github.com/ziaulhoquearafat), [LinkedIn](https://www.linkedin.com/in/ziaul-hoque-arafat/), [mdarafat3167@gmail.com](mailto:mdarafat3167@gmail.com)
