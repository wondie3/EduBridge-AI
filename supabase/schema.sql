-- EduBridge AI: database schema for a fresh Supabase project.
--
-- Run this once in the Supabase SQL Editor.
--
-- Every table has row level security, so a signed-in student can only read and change
-- their own rows. Every user_id column is "on delete cascade", so deleting a user
-- (the "Delete my account" feature) deletes all of their data too.

-- ---------------------------------------------------------------------------
-- Library files (the text of uploaded files, not the original files)
-- ---------------------------------------------------------------------------
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  file_name text check (file_name is null or char_length(file_name) <= 200),
  mime_type text check (mime_type is null or char_length(mime_type) <= 100),
  size_bytes integer check (size_bytes is null or size_bytes >= 0),
  content text not null check (char_length(content) between 40 and 40000),
  char_count integer not null,
  truncated boolean not null default false,
  subject text check (subject is null or char_length(subject) between 1 and 60),
  created_at timestamptz not null default now()
);

create index documents_user_created_idx on public.documents (user_id, created_at desc);

alter table public.documents enable row level security;

create policy "Users read their own documents" on public.documents
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add their own documents" on public.documents
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their own documents" on public.documents
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete their own documents" on public.documents
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.documents to authenticated;

-- ---------------------------------------------------------------------------
-- Quiz history
-- ---------------------------------------------------------------------------
create table public.quiz_attempts (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  score numeric(6, 2) not null check (score >= 0),
  total integer not null check (total between 1 and 100),
  topics jsonb not null default '{}'::jsonb,
  subject text check (subject is null or char_length(subject) between 1 and 60),
  attempted_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (score <= total)
);

create index quiz_attempts_user_time_idx on public.quiz_attempts (user_id, attempted_at desc);

alter table public.quiz_attempts enable row level security;

create policy "Users read their own attempts" on public.quiz_attempts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add their own attempts" on public.quiz_attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users delete their own attempts" on public.quiz_attempts
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, delete on public.quiz_attempts to authenticated;

-- ---------------------------------------------------------------------------
-- Saved notes
-- ---------------------------------------------------------------------------
create table public.saved_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  mode text not null check (mode in ('short', 'detailed', 'exam')),
  content jsonb not null check (octet_length(content::text) <= 200000),
  subject text check (subject is null or char_length(subject) between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index saved_notes_user_updated_idx on public.saved_notes (user_id, updated_at desc);

alter table public.saved_notes enable row level security;

create policy "Users read their own notes" on public.saved_notes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add their own notes" on public.saved_notes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their own notes" on public.saved_notes
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete their own notes" on public.saved_notes
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.saved_notes to authenticated;

-- ---------------------------------------------------------------------------
-- Learning profile (one row per student)
-- ---------------------------------------------------------------------------
create table public.learning_profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  subjects jsonb not null default '[]'::jsonb,
  goals jsonb not null default '[]'::jsonb,
  weekly_days integer not null default 3 check (weekly_days between 1 and 7),
  language text not null default 'auto' check (language in ('auto', 'en', 'am')),
  updated_at timestamptz not null default now(),
  check (jsonb_typeof(subjects) = 'array'),
  check (jsonb_typeof(goals) = 'array'),
  check (octet_length(subjects::text) <= 4000),
  check (octet_length(goals::text) <= 12000)
  grant select on public.learning_profiles to service_role;
);

alter table public.learning_profiles enable row level security;

create policy "Users read their own profile" on public.learning_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add their own profile" on public.learning_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their own profile" on public.learning_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant select, insert, update on public.learning_profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Flashcard decks and cards (with spaced repetition state)
-- ---------------------------------------------------------------------------
create table public.flashcard_decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  created_at timestamptz not null default now()
);

create index flashcard_decks_user_idx on public.flashcard_decks (user_id, created_at desc);

create table public.flashcards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.flashcard_decks (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  position integer not null default 0,
  front text not null check (char_length(front) between 1 and 600),
  back text not null check (char_length(back) between 1 and 1200),
  topic text not null default '' check (char_length(topic) <= 80),
  ease real not null default 2.5 check (ease between 1.3 and 3.5),
  interval_days integer not null default 0 check (interval_days between 0 and 365),
  reps integer not null default 0 check (reps >= 0),
  lapses integer not null default 0 check (lapses >= 0),
  due_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index flashcards_deck_idx on public.flashcards (deck_id, position);
create index flashcards_due_idx on public.flashcards (user_id, due_at);

alter table public.flashcard_decks enable row level security;
alter table public.flashcards enable row level security;

create policy "Users read their own decks" on public.flashcard_decks
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add their own decks" on public.flashcard_decks
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their own decks" on public.flashcard_decks
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete their own decks" on public.flashcard_decks
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Users read their own cards" on public.flashcards
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add cards to their own decks" on public.flashcards
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.flashcard_decks d
      where d.id = deck_id and d.user_id = (select auth.uid())
    )
  );
create policy "Users update their own cards" on public.flashcards
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete their own cards" on public.flashcards
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.flashcard_decks to authenticated;
grant select, insert, update, delete on public.flashcards to authenticated;