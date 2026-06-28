/*
# Add Notifications Table + Storage Bucket

1. New Tables
   - `notifications`
     - `id` (uuid, PK)
     - `user_id` (uuid, references profiles — the recipient)
     - `actor_id` (uuid, references profiles — who triggered it)
     - `type` (text) — 'like' | 'comment' | 'follow'
     - `post_id` (uuid, nullable, references posts)
     - `read` (boolean, default false)
     - `created_at` (timestamptz)

2. Security
   - RLS enabled; users can only read/update their own notifications.
   - Actor insert policy: authenticated users can insert notifications targeting others.

3. Storage
   - Creates a public 'posts' bucket for post image uploads.

4. Indexes
   - Index on user_id + created_at for fast notification feed queries.
*/

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('like', 'comment', 'follow')),
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_notifications" ON notifications;
CREATE POLICY "insert_notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = actor_id);

DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_notifications" ON notifications;
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);

-- Storage bucket for post images
INSERT INTO storage.buckets (id, name, public)
VALUES ('posts', 'posts', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to posts bucket
DROP POLICY IF EXISTS "posts_storage_insert" ON storage.objects;
CREATE POLICY "posts_storage_insert" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'posts');

DROP POLICY IF EXISTS "posts_storage_select" ON storage.objects;
CREATE POLICY "posts_storage_select" ON storage.objects FOR SELECT
  TO authenticated, anon USING (bucket_id = 'posts');

DROP POLICY IF EXISTS "posts_storage_delete" ON storage.objects;
CREATE POLICY "posts_storage_delete" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'posts' AND auth.uid()::text = (storage.foldername(name))[1]);
