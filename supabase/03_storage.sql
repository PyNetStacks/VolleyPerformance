-- ============================================================
-- VOLLEY PERFORMANCE — 03 STORAGE
-- Buckets: exercise-media (público, leitura) e avatars (privado por usuário)
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('exercise-media','exercise-media', true, 26214400, array['image/jpeg','image/png','image/webp','video/mp4','video/webm']),
  ('avatars','avatars', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public;

-- leitura pública de mídias de exercício
drop policy if exists "exercise-media: leitura pública" on storage.objects;
create policy "exercise-media: leitura pública"
on storage.objects for select to public
using (bucket_id = 'exercise-media');

-- upload apenas por usuários autenticados, em pasta própria
drop policy if exists "exercise-media: upload autenticado" on storage.objects;
create policy "exercise-media: upload autenticado"
on storage.objects for insert to authenticated
with check (bucket_id = 'exercise-media' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "exercise-media: gestão do próprio arquivo" on storage.objects;
create policy "exercise-media: gestão do próprio arquivo"
on storage.objects for update to authenticated
using (bucket_id = 'exercise-media' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "exercise-media: exclusão do próprio arquivo" on storage.objects;
create policy "exercise-media: exclusão do próprio arquivo"
on storage.objects for delete to authenticated
using (bucket_id = 'exercise-media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- avatares
drop policy if exists "avatars: leitura pública" on storage.objects;
create policy "avatars: leitura pública"
on storage.objects for select to public
using (bucket_id = 'avatars');

drop policy if exists "avatars: upload próprio" on storage.objects;
create policy "avatars: upload próprio"
on storage.objects for insert to authenticated
with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars: atualização própria" on storage.objects;
create policy "avatars: atualização própria"
on storage.objects for update to authenticated
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars: exclusão própria" on storage.objects;
create policy "avatars: exclusão própria"
on storage.objects for delete to authenticated
using (bucket_id = 'avatars' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
