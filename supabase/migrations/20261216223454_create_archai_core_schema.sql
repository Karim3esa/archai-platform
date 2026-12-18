/*
# ArchAI core schema: profiles, projects, project files, analyses, designs, chat messages

1. New Tables
- `profiles` — public user profile per auth user.
  - `id` (uuid, PK, references auth.users, on delete cascade)
  - `full_name` (text)
  - `role` (text, 'user' or 'admin', default 'user')
  - `locale` (text, default 'ar')
  - `created_at`, `updated_at`
- `projects` — an architectural project owned by a user.
  - `id` (uuid, PK)
  - `user_id` (uuid, not null, default auth.uid(), FK auth.users cascade)
  - `name` (text, not null)
  - `description` (text) — project goals
  - `building_type` (text, e.g. residential/villa/commercial/office/mixed)
  - `style` (text: modern/minimalist/classic/luxury/contemporary)
  - `width_m`, `length_m`, `height_m` (numeric, building dimensions in meters)
  - `floors` (integer, default 1)
  - `status` (text: draft/analyzing/analyzed/generating/complete)
  - `is_demo` (boolean, default false) — demo/sample projects labeled in UI
  - `created_at`, `updated_at`
- `project_files` — uploaded files (sketches, floor plans, images, CAD/PDF).
  - `id` (uuid, PK)
  - `project_id` (uuid, FK projects cascade)
  - `user_id` (uuid, default auth.uid())
  - `file_name`, `file_type`, `file_size`, `storage_path`
  - `created_at`
- `analyses` — AI analysis results for a project.
  - `id` (uuid, PK)
  - `project_id` (uuid, FK projects cascade)
  - `user_id` (uuid, default auth.uid())
  - `model` (text)
  - `summary` (text)
  - `result` (jsonb) — structured analysis cards (layout, rooms, lighting, ventilation, facade, etc.)
  - `created_at`
- `designs` — generated design concepts/variations for a project.
  - `id` (uuid, PK)
  - `project_id` (uuid, FK projects cascade)
  - `user_id` (uuid, default auth.uid())
  - `title` (text)
  - `style` (text)
  - `prompt` (text)
  - `image_url` (text) — generated concept image URL (storage or provider URL)
  - `notes` (text)
  - `created_at`
- `chat_messages` — chatbot conversation scoped to a project (or project null for general chat).
  - `id` (uuid, PK)
  - `project_id` (uuid, nullable, FK projects cascade)
  - `user_id` (uuid, default auth.uid())
  - `role` (text: 'user' | 'assistant')
  - `content` (text)
  - `created_at`

2. Security
- RLS enabled on all six tables.
- Grants: SELECT/INSERT/UPDATE/DELETE to `authenticated` on all tables; SELECT/INSERT on chat via authenticated.
- Owner-scoped policies: users can only see/modify rows where `user_id = auth.uid()`.
- `profiles` rows are keyed by id (equals auth.uid()).
- Child tables (project_files, analyses, designs, chat_messages) scoped through parent project ownership where project_id is present.
- `service_role` granted on all tables for edge functions (bypasses RLS but needs grants).
- Admin policies: admins (role='admin' in profiles) may list all projects and profiles for the admin dashboard via a `is_admin()` helper using app metadata.
- `updated_at` auto-update trigger on profiles and projects.

3. Notes
- Storage bucket for project files is managed separately via the storage API from the app.
- Demo projects carry `is_demo = true` and are labeled in the UI.
*/
