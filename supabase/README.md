# StudentStay Supabase setup

Apply `schema.sql` to a new Supabase project. For an existing installation, apply the SQL files in `migrations/` in numeric order after the initial schema.

The initial schema creates the public `property-images` storage bucket, limits uploads to JPG, PNG, and WebP files up to 5 MB, and installs storage policies that restrict uploads to an owner's user-ID folder. The application uploads to that bucket using the path `<owner-user-id>/<property-id>/<random-file-name>`.

Migration `003_atomic_admin_review_and_storage.sql` synchronizes the bucket settings and creates the `review_property` RPC. Admin approval/rejection calls this function so the property status and its pending verification request are updated together. The function checks the caller's admin role using the authenticated Supabase session.

Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the application environment. Do not expose a service-role key to the browser or use it for user-facing server actions.
