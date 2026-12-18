# Snooker Club Manager

A Progressive Web App (PWA) for snooker club management - real-time table tracking, hourly billing with 15-min increments, snack ordering, and daily revenue reports.

## Features

- **Real-time Table Dashboard** - See all tables at a glance (free/occupied/maintenance)
- **Session Management** - Start/pause/resume/end sessions with live timer
- **Smart Billing** - Hourly rate + 15-min increments after first hour
- **Snack/Order System** - Add items to tables, auto-calculate totals
- **Multi-payment Support** - Cash, UPI, Card, Wallet
- **Daily Revenue Reports** - Auto-generated with payment breakdown
- **PWA Ready** - Install on mobile, tablet, desktop; works offline
- **Multi-device Sync** - Real-time updates across all devices via Supabase

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Realtime + Auth)
- **State**: Zustand + TanStack Query
- **Charts**: Recharts
- **PWA**: next-pwa with Workbox

## Quick Start

### 1. Clone & Install

```bash
git clone <your-repo>
cd snooker-club-system
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the schema from `supabase-schema.sql`
3. Get your project URL and anon key from Settings > API
4. Copy `.env.example` to `.env.local` and fill in your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. First-time Setup

1. Sign up with email/password
2. Enter Club ID (or create new club)
3. Configure tables and hourly rate
4. Start managing!

## Deployment (Free Tier)

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy - automatic HTTPS, CDN, PWA support

### Supabase Free Tier Limits

- 500MB database
- 2GB bandwidth/month
- 50K monthly active users
- Realtime included

Perfect for single-club deployment!

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # Main dashboard (protected)
│   ├── login/page.tsx     # Authentication
│   ├── providers.tsx      # React Query + Supabase providers
│   └── supabase-provider.tsx # Auth context
├── components/
│   ├── ui/                # Reusable UI components (shadcn-style)
│   ├── Dashboard.tsx      # Main dashboard with tabs
│   ├── TableCard.tsx      # Individual table display
│   ├── SessionDetailModal.tsx # Session management modal
│   ├── SnackPickerModal.tsx   # Add snacks to session
│   ├── LoginForm.tsx      # Auth form
│   └── ClubSetup.tsx      # First-time club configuration
├── lib/
│   ├── api.ts             # Supabase API functions
│   ├── supabase.ts        # Supabase client
│   ├── stores.ts          # Zustand stores
│   ├── types.ts           # TypeScript types
│   ├── utils.ts           # Helper functions
│   └── database.types.ts  # Generated DB types
└── public/
    ├── manifest.json      # PWA manifest
    └── icons/             # PWA icons
```

## Billing Logic

```
First 60 minutes: Full hourly rate
Each additional 15 minutes: 1/4 of hourly rate (rounded up)

Example: ₹200/hour
- 45 min  = ₹200
- 60 min  = ₹200
- 75 min  = ₹250 (200 + 50)
- 90 min  = ₹300 (200 + 100)
- 2 hours = ₹400
```

## Customization

### Theming
Edit `primary_color` in club settings or modify Tailwind config.

### Adding Menu Categories
Update `menu_category` enum in schema and `categories` array in `SnackPickerModal.tsx`.

### Receipt Printing
Connect a Bluetooth thermal printer via Web Bluetooth API (Chrome/Edge).

## Multi-Club Support

The system supports multiple clubs - each club gets isolated data via RLS policies. To deploy for a new club:

1. Create new Supabase project (or use same with new club record)
2. Deploy separate Vercel project with club-specific env vars
3. Or build a SaaS version with club selection on login

## License

MIT - Free to use, modify, and sell to clients.

## Support

For customization inquiries or deployment help, check the code comments or create an issue.