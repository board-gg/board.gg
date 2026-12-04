-- board.gg 스킬 사전 스키마
-- Supabase SQL Editor에서 실행하세요.

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category text not null,              -- categories.ts의 id (예: 'beginner-trick')
  title_kr text not null,              -- 트릭 한글 이름
  title_en text,                       -- 트릭 영문 이름
  provider text not null,              -- 제공자
  description text not null default '',-- 스킬 설명
  tip text not null default '',        -- 스킬 팁
  video_url text,                      -- 튜토리얼 영상 URL (최대 30초)
  created_at timestamptz not null default now()
);

alter table public.skills enable row level security;

create policy "skills 읽기" on public.skills for select using (true);
create policy "skills 추가" on public.skills for insert with check (true);

-- (선택) 30초 튜토리얼 영상 업로드용 버킷
-- insert into storage.buckets (id, name, public) values ('skill-videos', 'skill-videos', true);
