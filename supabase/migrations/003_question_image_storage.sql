insert into storage.buckets (id, name, public)
values ('question-images', 'question-images', true)
on conflict (id) do update set public = true;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'question_images_public_read'
  ) then
    create policy "question_images_public_read"
    on storage.objects for select
    using (bucket_id = 'question-images');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'question_images_teacher_insert'
  ) then
    create policy "question_images_teacher_insert"
    on storage.objects for insert
    with check (bucket_id = 'question-images' and public.is_teacher());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'question_images_teacher_update'
  ) then
    create policy "question_images_teacher_update"
    on storage.objects for update
    using (bucket_id = 'question-images' and public.is_teacher())
    with check (bucket_id = 'question-images' and public.is_teacher());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'question_images_teacher_delete'
  ) then
    create policy "question_images_teacher_delete"
    on storage.objects for delete
    using (bucket_id = 'question-images' and public.is_teacher());
  end if;
end;
$$;
