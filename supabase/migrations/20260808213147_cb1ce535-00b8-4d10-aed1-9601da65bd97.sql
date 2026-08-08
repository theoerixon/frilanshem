CREATE POLICY "Freelancers manage own cv files"
ON storage.objects FOR ALL TO authenticated
USING (bucket_id = 'cv-files' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'cv-files' AND (storage.foldername(name))[1] = auth.uid()::text);