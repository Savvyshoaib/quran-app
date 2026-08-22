-- Phase 2 schema: per-user synced data mirroring the local Zustand stores
-- (store/bookmarkStore.ts, progressStore.ts, prefsStore.ts). Every table is
-- owner-only via RLS — a user can only ever read/write their own rows.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookmark_collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  collection_id uuid references public.bookmark_collections (id) on delete set null,
  surah_number smallint not null,
  surah_name text not null,
  ayah_number smallint not null,
  arabic_preview text,
  translation_preview text,
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, surah_number, ayah_number)
);

create table if not exists public.reading_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  last_surah_number smallint,
  last_surah_name text,
  last_ayah_number smallint,
  streak_count integer not null default 0,
  last_active_date date,
  ayahs_read_today integer not null default 0,
  total_ayahs_read integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.reading_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  surah_number smallint not null,
  surah_name text not null,
  ayah_number smallint not null,
  read_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  app_language text not null default 'en',
  translation_language text not null default 'en-sahih',
  reciter_id text not null default 'alafasy',
  arabic_scale_index smallint not null default 2,
  translation_scale_index smallint not null default 1,
  line_spacing text not null default 'normal',
  view_mode text not null default 'arabic-translation',
  daily_ayah_goal integer not null default 10,
  daily_time_goal_minutes integer not null default 15,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.bookmark_collections enable row level security;
alter table public.bookmarks enable row level security;
alter table public.reading_progress enable row level security;
alter table public.reading_history enable row level security;
alter table public.user_preferences enable row level security;

create policy "profiles: owner read" on public.profiles for select using (auth.uid() = id);
create policy "profiles: owner write" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles: owner update" on public.profiles for update using (auth.uid() = id);

create policy "collections: owner all" on public.bookmark_collections for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "bookmarks: owner all" on public.bookmarks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "progress: owner all" on public.reading_progress for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "history: owner all" on public.reading_history for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "prefs: owner all" on public.user_preferences for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create a profile row on signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
