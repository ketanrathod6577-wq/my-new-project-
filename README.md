# StudentStay

StudentStay is a responsive Next.js and Supabase platform for discovering student accommodation near colleges and universities, with role-aware student, property-owner and administrator accounts.

## Requirements

- Node.js 20.9 or newer
- npm
- A Supabase project with email/password authentication enabled

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase and authentication setup

1. Create a Supabase project and enable **Authentication → Providers → Email**. Decide whether email confirmation is required; StudentStay supports confirmation before the user session is established.
2. In **Project Settings → API**, copy the Project URL and publishable/anon key into `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. Configure Supabase Auth **Site URL** and allowed redirect URLs for the local URL and deployed application URL, including `/auth/callback`.
4. For a new database, run `supabase/schema.sql` once, then apply `supabase/migrations/001_...sql` through `005_auth_profile_security.sql` in numeric order. For an existing database already using the earlier migrations, apply only migrations not yet applied, in order. Never rerun the initial schema over an existing database.
5. Create the first administrator role through a trusted, authenticated database administration process. Public signup only creates student or owner accounts; users cannot register themselves as admins.
6. Never put a Supabase service-role/secret key in a `NEXT_PUBLIC_*` variable or browser code.

The app uses Supabase email/password Auth through `@supabase/ssr`, server actions and HTTP-only session cookies refreshed by middleware. Email-confirmation callbacks exchange the one-time authorization code on the server. Profiles are keyed by the Supabase Auth user ID, and database RLS restricts profile access to the account owner and administrators. Role changes are protected by database triggers and narrow RPCs.

## Account flows

- Students register at `/sign-up`, sign in at `/sign-in`, and use the protected `/dashboard`.
- Property owners register at `/sign-up?role=owner` or use the owner registration toggle. Sign-in is shared; authenticated role sends owners to `/owner`.
- Administrators use the same sign-in page and are routed to `/admin`; admin role assignment is never available from public forms.
- Authenticated users can edit name, phone, college and city at `/profile`. Email and role are read-only there.
- Sign out uses Supabase Auth and clears the server session.

## Existing features

- StudentStay royal-blue-and-white responsive homepage
- Approved-listings-only browse and property detail pages
- City, college, accommodation, rent, gender, meal and amenity filters
- Student saved listings and owner enquiries
- Owner listing submission, editing and photo upload
- Admin listing verification workflow
- Supabase PostgreSQL schema, migrations, Row Level Security and storage policies

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Deploy

Import the repository into Vercel, configure the three public environment values above, configure Supabase Auth URLs for the production domain, and apply pending migrations before deploying. Public values contain no service-role secret; database access remains governed by RLS.
