/*
# Tighten table grants to least privilege

1. What this does
- The learning-platform tables (`users`, `categories`, `sub_categories`, `prompts`)
  were granted full CRUD (SELECT, INSERT, UPDATE, DELETE) to `anon` and `authenticated`.
- The application only ever reads and inserts rows — it never updates or deletes
  anything through the Data API.

2. Security changes
- Revoke the unused UPDATE and DELETE privileges from `anon` and `authenticated`
  on all four tables, leaving only SELECT and INSERT.
- Row Level Security stays enabled with the existing SELECT/INSERT policies;
  no data is changed.

3. Notes
- Revoking privileges does not touch any data; it only narrows what the API
  roles are allowed to do.
*/

REVOKE UPDATE, DELETE ON users FROM anon, authenticated;
REVOKE UPDATE, DELETE ON categories FROM anon, authenticated;
REVOKE UPDATE, DELETE ON sub_categories FROM anon, authenticated;
REVOKE UPDATE, DELETE ON prompts FROM anon, authenticated;
