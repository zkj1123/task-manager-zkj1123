-- ============================================================
-- 练习二：任务管理系统 数据库建表 SQL
-- 操作：Supabase 项目 → 左侧 SQL Editor → New query → 粘贴本文件全部内容 → Run
-- 看到 "Success. No rows returned" 即表示成功。
-- ============================================================

-- 1. 创建任务表
create table if not exists tasks (
  id bigint generated always as identity primary key,
  title text not null,                          -- 任务标题
  priority text not null default '中',          -- 优先级：高 / 中 / 低
  completed boolean not null default false,     -- 完成状态：false 未完成，true 已完成
  created_at timestamptz not null default now() -- 创建时间
);

-- 2. 开启行级安全（RLS）
alter table tasks enable row level security;

-- 3. 课堂演示用：允许匿名读写（正式项目不要这样写，应按登录用户授权）
drop policy if exists "allow anonymous read" on tasks;
drop policy if exists "allow anonymous insert" on tasks;
drop policy if exists "allow anonymous update" on tasks;
drop policy if exists "allow anonymous delete" on tasks;

create policy "allow anonymous read"   on tasks for select using (true);
create policy "allow anonymous insert" on tasks for insert with check (true);
create policy "allow anonymous update" on tasks for update using (true);
create policy "allow anonymous delete" on tasks for delete using (true);
