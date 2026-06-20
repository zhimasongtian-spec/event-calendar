-- ============================================================
--  event-calendar  Supabase schema
--  Supabase の SQL Editor に貼り付けて実行してください
-- ============================================================

create table if not exists events (
  id          uuid primary key default gen_random_uuid(),
  name        text    not null,
  group_id    integer not null default 0,  -- 0=バドミントン部 1=テニス 2=読書 3=ボランティア
  date        date    not null,
  start_time  time    not null,
  end_time    time    not null,
  place       text    not null default '未定',
  capacity    integer not null default 20,
  created_at  timestamptz default now(),

  constraint end_after_start check (end_time > start_time)
);

create index if not exists events_date_idx on events (date);

-- RLS を有効化（anon キーで読み書きを許可）
alter table events enable row level security;

create policy "anon read"
  on events for select using (true);

create policy "anon insert"
  on events for insert with check (true);

create policy "anon delete"
  on events for delete using (true);

create policy "anon update"
  on events for update using (true);
