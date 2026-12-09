# StudentStay

A Next.js app foundation for StudentStay, a student accommodation discovery platform. The repository currently includes the brand homepage, responsive design foundation, project configuration and an initial Supabase schema with role-based access and listing verification safeguards.

## Requirements

- Node.js 20.9 or newer
- npm
- A Supabase project (optional for the homepage; needed for database-backed features)

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The homepage works without Supabase credentials. Browse currently shows a clear in-progress state; listing discovery and filters are the next implementation phase, so the homepage preview cards should not be treated as live inventory.

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com/).
2. In **Project Settings → API**, copy the Project URL and the publishable key (or legacy anon key) into `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   ```

3. Open **SQL Editor**, paste `supabase/schema.sql`, and run it.
4. Configure Auth email sign-in and your redirect URLs in **Authentication → URL Configuration** before enabling account workflows.
5. Never put a Supabase `service_role` or secret key in a `NEXT_PUBLIC_*` variable or browser code. Privileged admin workflows must be performed on trusted server code.
6. The schema creates new accounts as students and requires a trusted admin process to promote owners. Do not assign admin roles through signup metadata.

The initial SQL includes profiles, accommodation listings, images, amenities, saved properties, enquiries, reviews, verification requests, indexes, Row Level Security and storage policies. Review it against your project's operational requirements before a production launch. Business-sensitive actions should also be validated server-side; RLS is defense in depth, not a substitute for application checks.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Deploy to Vercel

1. Import the GitHub repository into [Vercel](https://vercel.com/).
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the Vercel project environment settings.
3. Deploy the branch and verify the production URL and Supabase Auth redirect URLs.

## Project layout

```text
src/app/            Next.js App Router pages and global styles
supabase/schema.sql Initial PostgreSQL tables, policies and storage setup
.env.example       Public environment variable names (no secrets)
```

## Development roadmap

1. Project foundation and responsive homepage (current)
2. Supabase client setup and database-backed accommodation search
3. Property detail pages, search filters and image galleries
4. Student and owner authentication/profile workflows
5. Saved stays and enquiries
6. Owner listing management and secure photo uploads
7. Admin verification and moderation
8. Testing, accessibility, security review and production deployment

Listings shown on the homepage are illustrative design previews only. They are not database records and are not represented as genuinely verified inventory.
