alter type public.question_type add value if not exists 'multiple_choice';

alter table public.questions
add column if not exists image_url text;
