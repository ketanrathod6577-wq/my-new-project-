# StudentStay

A Next.js and Supabase platform for discovering student accommodation near colleges and universities.

## Requirements

- Node.js 20.9 or newer
- npm
- A Supabase project

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com/).
2. Open **Project Settings → API** and copy the Project URL and publishable/anon key.
3. Add them to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

4. In **SQL Editor**, run `supabase/schema.sql`.
5. If you have an existing database from an earlier setup, run `supabase/migrations/001_add_campus_search.sql` instead of rerunning the full schema.
6. Add approved test properties through a trusted SQL or owner/admin workflow before testing discovery. New listings default to `pending` and public browsing only displays `approved` listings.
7. Never place a `service_role` or secret key in a `NEXT_PUBLIC_*` variable or browser code.

## Implemented so far

- Responsive StudentStay homepage
- Supabase browser and server client foundations
- Database-backed accommodation browse page
- City, college, type, budget and gender filters
- Meal, Wi-Fi, AC and laundry filter links
- Approved-listings-only security behavior
- Property detail page
- PostgreSQL schema, RLS and verification-ready status workflow
- Storage setup for owner property photos

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Deploy to Vercel

1. Import this GitHub repository.
2. Select the `copilot/studentstay-phase-1` branch or merge it after testing.
3. Add the two public Supabase environment variables.
4. Configure Supabase Auth redirect URLs before adding sign-in workflows.
5. Deploy.

## Next development phase

Implement Supabase registration/login, role setup, saved properties and student enquiries. Authentication pages must use Supabase Auth and server-side session checks; never rely only on frontend role checks.
