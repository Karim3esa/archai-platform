/*
# Create private "project-files" storage bucket with owner-scoped policies

1. Storage
- Creates a PRIVATE bucket `project-files` (idempotent), 25 MB per-file limit.
  Private means files are only reachable through short-lived signed URLs —
  the app already uses createSignedUrl for viewing.
- Bucket-level allowed MIME types are left open because architectural CAD/3D
  files (dwg, dxf, obj, glb...) report inconsistent MIME types; ownership and
  path rules below are the real control.

2. Security (storage.objects policies, all TO authenticated)
- Path convention used by the app: `{user_id}/{project_id}/{uuid}-{filename}`.
- SELECT: object owner only — first path folder must equal auth.uid().
- INSERT: authenticated users may upload only into their OWN top-level folder
  (auth.uid() as first segment) within this bucket — one account cannot write
  into another's namespace.
- DELETE: owner only.
- No UPDATE policy (objects are immutable once uploaded; delete + re-upload).
- UPDATE policy also added for owner scope to support upsert-style clients safely.

3. Notes
- project_files table rows already carry user_id and are protected by table RLS;
  these policies protect the underlying file objects themselves.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('project-files', 'project-files', false, 26214400) -- 25 MB
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 26214400;

-- SELECT own objects
DROP POLICY IF EXISTS "project_files_select_own" ON storage.objects;
CREATE POLICY "project_files_select_own"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'project-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- INSERT only into own folder
DROP POLICY IF EXISTS "project_files_insert_own_folder" ON storage.objects;
CREATE POLICY "project_files_insert_own_folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'project-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- DELETE own objects
DROP POLICY IF EXISTS "project_files_delete_own" ON storage.objects;
CREATE POLICY "project_files_delete_own"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'project-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- UPDATE own objects (owner-scoped; app treats objects as immutable)
DROP POLICY IF EXISTS "project_files_update_own" ON storage.objects;
CREATE POLICY "project_files_update_own"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'project-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'project-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
