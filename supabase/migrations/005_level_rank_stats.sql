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
