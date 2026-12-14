/*
# AI-Driven Learning Platform — core schema

1. New Tables
- `users`: app learners. `id` (uuid, pk), `name` (text, not null), `phone` (text, not null, unique per name combo enforced in app logic), `created_at` (timestamptz). Sign-in is name+phone based (no Supabase auth, this is a demo platform), so `users` is a plain table.
- `categories`: top-level learning areas. `id` (uuid, pk), `name` (text, unique, not null), `created_at`.
- `sub_categories`: topics inside a category. `id` (uuid, pk), `name` (text, not null), `category_id` (uuid, fk -> categories, on delete cascade), `created_at`.
- `prompts`: one learning request + generated lesson. `id` (uuid, pk), `user_id` (uuid, fk -> users, on delete cascade), `category_id` (uuid, fk -> categories), `sub_category_id` (uuid, fk -> sub_categories), `prompt` (text, not null), `response` (text, not null), `created_at` (timestamptz). A user can have many prompts — this is the learning history.

2. Modified Tables
- none.

3. Security
- RLS enabled on all four tables.
- This app has no Supabase-auth sign-in screen (sign-in is name+phone against the `users` table), so every request runs as `anon`. All policies target `anon, authenticated`.
- `users`: readable by anyone (needed for admin dashboard + sign-in lookup), insertable by anyone (registration). No updates/deletes from the client.
- `categories` / `sub_categories`: read-only for the client (admin seeds them), insertable as well so new categories can be managed.
- `prompts`: insertable by anyone (submitting a lesson) and readable (history + admin dashboard). No client updates/deletes.

4. Grants
- SELECT/INSERT grants to `anon, authenticated` on all four tables — matching exactly what the frontend uses. No UPDATE/DELETE grants.
- No sequences: all ids are uuid with `gen_random_uuid()` defaults.

5. Notes
- Foreign keys cascade from prompts -> users, so deleting a user removes their history.
- Indexes on `prompts.user_id` and `prompts.created_at` for history queries, and on `sub_categories.category_id` for dependent fetches.
*/

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sub_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES categories(id),
  sub_category_id uuid NOT NULL REFERENCES sub_categories(id),
  prompt text NOT NULL,
  response text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_prompts_user_id ON prompts(user_id);
CREATE INDEX IF NOT EXISTS idx_prompts_created_at ON prompts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sub_categories_category_id ON sub_categories(category_id);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE sub_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON users TO anon, authenticated;
GRANT SELECT, INSERT ON categories TO anon, authenticated;
GRANT SELECT, INSERT ON sub_categories TO anon, authenticated;
GRANT SELECT, INSERT ON prompts TO anon, authenticated;

DROP POLICY IF EXISTS "users_select" ON users;
CREATE POLICY "users_select" ON users FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "users_insert" ON users;
CREATE POLICY "users_insert" ON users FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "categories_select" ON categories;
CREATE POLICY "categories_select" ON categories FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "categories_insert" ON categories;
CREATE POLICY "categories_insert" ON categories FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "sub_categories_select" ON sub_categories;
CREATE POLICY "sub_categories_select" ON sub_categories FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "sub_categories_insert" ON sub_categories;
CREATE POLICY "sub_categories_insert" ON sub_categories FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "prompts_select" ON prompts;
CREATE POLICY "prompts_select" ON prompts FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "prompts_insert" ON prompts;
CREATE POLICY "prompts_insert" ON prompts FOR INSERT TO anon, authenticated WITH CHECK (true);
