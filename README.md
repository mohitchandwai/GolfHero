# GolfHero 🏌️

> **Where every swing changes lives** — Golf performance tracking, monthly prize draws, and charitable giving in one subscription platform.

---

## 🚀 Quick Start (Local Development)

### 1. Clone & Install
```bash
git clone <your-repo>
cd golfhero
npm install
```

### 2. Set Up Environment Variables
```bash
cp .env.example .env.local
```
Fill in all values in `.env.local` (see Environment Variables section below).

### 3. Set Up Supabase Database
1. Create a **new Supabase project** at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the full contents of `supabase-schema.sql`
3. Copy your Project URL and anon key into `.env.local`

### 4. Set Up Stripe
1. Create a Stripe account and get your API keys
2. Create two products/prices:
   - **Monthly**: £9.99/month recurring
   - **Yearly**: £99.99/year recurring
3. Add price IDs to `.env.local`
4. Set up webhook endpoint (see Stripe Webhooks below)

### 5. Run Locally
```bash
npm run dev
```
Visit `http://localhost:3000`

---

## 🌐 Deployment to Vercel

### 1. Create New Vercel Account
Use a **new** Vercel account (not personal/existing), per PRD requirements.

### 2. Deploy
```bash
npm install -g vercel
vercel --prod
```
Or connect via [vercel.com/new](https://vercel.com/new) → Import Git Repository.

### 3. Set Environment Variables in Vercel
Go to **Project Settings → Environment Variables** and add all variables from `.env.example`.

### 4. Configure Stripe Webhook for Production
1. In Stripe Dashboard → Webhooks → Add endpoint
2. URL: `https://your-vercel-domain.vercel.app/api/subscription/webhook`
3. Events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Copy the **Webhook Signing Secret** → add as `STRIPE_WEBHOOK_SECRET` in Vercel

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `STRIPE_MONTHLY_PRICE_ID` | Stripe price ID for monthly plan |
| `STRIPE_YEARLY_PRICE_ID` | Stripe price ID for yearly plan |
| `NEXT_PUBLIC_APP_URL` | Full URL of deployed app (e.g. `https://golfhero.vercel.app`) |
| `JWT_SECRET` | Random secret ≥32 chars for JWT signing |
| `SMTP_HOST` | SMTP server host |
| `SMTP_PORT` | SMTP server port (usually 587) |
| `SMTP_USER` | SMTP username/email |
| `SMTP_PASS` | SMTP password or app password |
| `EMAIL_FROM` | From address for system emails |

---

## 🧪 Test Credentials

After running the schema SQL:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@golfhero.com` | `Admin@123` |
| User | Create via Sign Up | Your choice |

> ⚠️ **Change the admin password immediately after first login.**

---

## 📋 Testing Checklist

- [ ] **User signup & login** — `/signup` → `/login`
- [ ] **Subscription flow** — Settings page → Subscribe (monthly & yearly via Stripe)
- [ ] **Score entry** — Dashboard → My Scores → Add 5 scores, test rolling logic (6th replaces 1st)
- [ ] **Draw system** — Admin → Draw Management → Create draw → Simulate → Publish
- [ ] **Charity selection** — Signup step 3 + Dashboard → My Charity
- [ ] **Winner verification** — Draw results → Submit proof → Admin → Winners → Approve
- [ ] **Payout tracking** — Admin → Winners → Mark as Paid
- [ ] **User dashboard** — All modules visible and functional
- [ ] **Admin panel** — Full control: users, draws, charities, winners, reports
- [ ] **Data accuracy** — Score rolling logic, prize pool splits (40/35/25%), jackpot rollover
- [ ] **Responsive design** — Test on mobile and desktop
- [ ] **Error handling** — Duplicate date score, invalid score range, wrong password

---

## 🏗️ Architecture

```
golfhero/
├── src/
│   ├── components/
│   │   ├── DashboardLayout.tsx   # User dashboard sidebar + layout
│   │   └── AdminLayout.tsx       # Admin panel sidebar + layout
│   ├── lib/
│   │   ├── supabase.ts           # Supabase client
│   │   ├── auth.ts               # JWT + bcrypt helpers
│   │   ├── stripe.ts             # Stripe client + checkout helpers
│   │   ├── email.ts              # Nodemailer email templates
│   │   ├── draw.ts               # Draw engine (random + algorithmic)
│   │   └── middleware.ts         # API route auth middleware
│   ├── pages/
│   │   ├── index.tsx             # Public homepage
│   │   ├── login.tsx             # Login page
│   │   ├── signup.tsx            # 3-step signup (details → plan → charity)
│   │   ├── charities.tsx         # Public charity directory
│   │   ├── dashboard/
│   │   │   ├── index.tsx         # User dashboard overview
│   │   │   ├── scores.tsx        # Score entry/edit/delete
│   │   │   ├── draws.tsx         # Draw results + winner proof upload
│   │   │   ├── charity.tsx       # Charity management + donations
│   │   │   └── settings.tsx      # Profile + subscription + password
│   │   ├── admin/
│   │   │   ├── index.tsx         # Admin overview
│   │   │   ├── users.tsx         # User management
│   │   │   ├── draws.tsx         # Draw creation, simulation, publish
│   │   │   ├── winners.tsx       # Winner verification + payout
│   │   │   ├── charities.tsx     # Charity CRUD
│   │   │   └── reports.tsx       # Analytics + charts
│   │   └── api/                  # Next.js API routes
│   └── styles/
│       └── globals.css           # Global styles + design tokens
├── supabase-schema.sql           # Full DB schema + seed data
├── vercel.json                   # Vercel deployment config
└── .env.example                  # Environment variable template
```

---

## 🎨 Design System

The UI deliberately avoids traditional golf aesthetics. Instead:
- **Dark-first** design with `#070712` / `#0f0f1e` / `#1a1a2e` backgrounds
- **Brand green** (`#22c55e`) for primary CTAs and success states
- **Gold** (`#f59e0b`) for prize/jackpot elements
- **Playfair Display** for headings (editorial, premium feel)
- **DM Sans** for body text (clean, modern)
- Animated floating draw balls, gradient borders, glowing orbs

---

## 📐 Key Business Logic

### Score Rolling
- Users can hold a maximum of 5 scores at any time
- Adding a 6th score **automatically removes the oldest** entry
- Only **one score per date** is permitted (duplicate date → error)
- Score range: **1–45** (Stableford format)

### Draw Engine
- **Random mode**: Standard lottery-style 5 unique numbers (1–45)
- **Algorithmic mode**: Weighted random based on most-frequent user scores
- Users need ≥5 scores + active subscription to be eligible
- **Match 3** = 25% pool | **Match 4** = 35% pool | **Match 5** = 40% pool (jackpot)
- Jackpot **rolls over** to next month if no 5-match winner
- Admin can **simulate** before officially publishing

### Prize Pool Splits
| Match | Pool Share | Rollover |
|---|---|---|
| 5-Number Match | 40% | ✅ Yes (Jackpot) |
| 4-Number Match | 35% | ❌ No |
| 3-Number Match | 25% | ❌ No |

### Charity Contributions
- Minimum **10%** of subscription fee goes to chosen charity
- Users can increase percentage (slider: 10–100%)
- Independent manual donations also supported
- Contributions tracked in `charity_contributions` table

---

## 🔒 Security

- Passwords hashed with **bcrypt** (12 rounds)
- Authentication via **HttpOnly JWT cookies** (7-day expiry)
- All authenticated API routes protected by `withAuth` middleware
- Admin routes additionally check `role === 'admin'`
- Stripe webhooks verified with signing secret
- Supabase service role key only used server-side

---

*Built for Digital Heroes — Trainee Selection Process*
"# GolfHero" 
