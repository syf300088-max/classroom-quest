create extension if not exists "pgcrypto";

create type public.user_role as enum ('student', 'teacher');
create type public.question_type as enum ('single_choice', 'multiple_choice', 'true_false', 'short_answer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.user_role not null default 'student',
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  created_at timestamptz not null default now()
);

create table public.levels (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.levels(id) on delete cascade,
  type public.question_type not null default 'single_choice',
  prompt text not null,
  image_url text,
  options jsonb not null default '[]'::jsonb,
  correct_answer text not null,
  explanation text not null default '',
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  level_id uuid not null references public.levels(id) on delete cascade,
  score numeric(5,2) not null,
  total_questions integer not null,
  correct_count integer not null,
  answers jsonb not null,
  created_at timestamptz not null default now()
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid references public.courses(id) on delete set null,
  level_id uuid references public.levels(id) on delete set null,
  content text not null,
  created_at timestamptz not null default now()
);

insert into storage.buckets (id, name, public)
values ('question-images', 'question-images', true)
on conflict (id) do update set public = true;

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.levels enable row level security;
alter table public.questions enable row level security;
alter table public.attempts enable row level security;
alter table public.feedback enable row level security;

create or replace function public.is_teacher()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'teacher'
  );
$$;

create policy "profiles_select_self_or_teacher"
on public.profiles for select
using (auth.uid() = id or public.is_teacher());

create policy "profiles_insert_self"
on public.profiles for insert
with check (auth.uid() = id);

create policy "profiles_update_self"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "courses_read_authenticated"
on public.courses for select
using (auth.role() = 'authenticated');

create policy "courses_teacher_write"
on public.courses for all
using (teacher_id = auth.uid() and public.is_teacher())
with check (teacher_id = auth.uid() and public.is_teacher());

create policy "levels_read_authenticated"
on public.levels for select
using (auth.role() = 'authenticated');

create policy "levels_teacher_write"
on public.levels for all
using (
  public.is_teacher()
  and exists (select 1 from public.courses where courses.id = levels.course_id and courses.teacher_id = auth.uid())
)
with check (
  public.is_teacher()
  and exists (select 1 from public.courses where courses.id = levels.course_id and courses.teacher_id = auth.uid())
);

create policy "questions_read_authenticated"
on public.questions for select
using (auth.role() = 'authenticated');

create policy "questions_teacher_write"
on public.questions for all
using (
  public.is_teacher()
  and exists (
    select 1
    from public.levels
    join public.courses on courses.id = levels.course_id
    where levels.id = questions.level_id and courses.teacher_id = auth.uid()
  )
)
with check (
  public.is_teacher()
  and exists (
    select 1
    from public.levels
    join public.courses on courses.id = levels.course_id
    where levels.id = questions.level_id and courses.teacher_id = auth.uid()
  )
);

create policy "attempts_student_insert"
on public.attempts for insert
with check (student_id = auth.uid());

create policy "attempts_student_or_teacher_read"
on public.attempts for select
using (
  student_id = auth.uid()
  or (
    public.is_teacher()
    and exists (
      select 1
      from public.levels
      join public.courses on courses.id = levels.course_id
      where levels.id = attempts.level_id and courses.teacher_id = auth.uid()
    )
  )
);

create policy "feedback_student_insert"
on public.feedback for insert
with check (student_id = auth.uid());

create policy "feedback_student_or_teacher_read"
on public.feedback for select
using (
  student_id = auth.uid()
  or (
    public.is_teacher()
    and (
      course_id is null
      or exists (select 1 from public.courses where courses.id = feedback.course_id and courses.teacher_id = auth.uid())
    )
  )
);

create policy "question_images_public_read"
on storage.objects for select
using (bucket_id = 'question-images');

create policy "question_images_teacher_insert"
on storage.objects for insert
with check (bucket_id = 'question-images' and public.is_teacher());

create policy "question_images_teacher_update"
on storage.objects for update
using (bucket_id = 'question-images' and public.is_teacher())
with check (bucket_id = 'question-images' and public.is_teacher());

create policy "question_images_teacher_delete"
on storage.objects for delete
using (bucket_id = 'question-images' and public.is_teacher());

create index courses_teacher_id_idx on public.courses(teacher_id);
create index levels_course_id_idx on public.levels(course_id);
create index questions_level_id_idx on public.questions(level_id);
create index attempts_student_id_idx on public.attempts(student_id);
create index attempts_level_id_idx on public.attempts(level_id);
create unique index attempts_student_level_once_idx on public.attempts(student_id, level_id);
create index feedback_course_id_idx on public.feedback(course_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'student')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.get_level_rank(p_level_id uuid)
returns table (
  level_id uuid,
  student_id uuid,
  score numeric,
  rank_position bigint,
  total_students bigint
)
language sql
security definer
set search_path = public
as $$
  with ranked as (
    select
      attempts.level_id,
      attempts.student_id,
      attempts.score,
      rank() over (order by attempts.score desc, attempts.created_at asc) as rank_position,
      count(*) over () as total_students
    from public.attempts
    where attempts.level_id = p_level_id
  )
  select
    ranked.level_id,
    ranked.student_id,
    ranked.score,
    ranked.rank_position,
    ranked.total_students
  from ranked
  where ranked.student_id = auth.uid();
$$;
