-- Migration: Add Food, Alcohol, Venues tables
-- Run this in Supabase SQL Editor if you already ran the original schema.sql
-- (Dashboard > SQL Editor > New Query > paste this > click Run)

-- ============================================================
-- 1. NEW TABLES
-- ============================================================

create table food (
  id uuid primary key default gen_random_uuid(),
  item text not null default '',
  event text not null default 'Reception',
  vendor text not null default '',
  servings numeric not null default 0,
  cost_per_head numeric not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table alcohol (
  id uuid primary key default gen_random_uuid(),
  item text not null default '',
  brand text not null default '',
  qty numeric not null default 0,
  unit text not null default 'Bottles',
  price_per_unit numeric not null default 0,
  event text not null default 'Reception',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table venues (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  location text not null default '',
  capacity numeric not null default 0,
  cost_per_day numeric not null default 0,
  catering text not null default 'In-house',
  parking text not null default 'Yes',
  accommodation text not null default 'No',
  visited boolean not null default false,
  rating numeric not null default 0,
  pros text not null default '',
  cons text not null default '',
  contact text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- ============================================================
-- 2. ROW LEVEL SECURITY
-- ============================================================

alter table food enable row level security;
create policy "food_all" on food for all using (true) with check (true);

alter table alcohol enable row level security;
create policy "alcohol_all" on alcohol for all using (true) with check (true);

alter table venues enable row level security;
create policy "venues_all" on venues for all using (true) with check (true);

-- ============================================================
-- 3. SEED DATA
-- ============================================================

-- Food items
insert into food (item, event) values
  ('Starters / Appetisers', 'Reception'),
  ('Main Course', 'Reception'),
  ('Desserts', 'Reception'),
  ('Snacks / Chaat', 'Sangeet'),
  ('Biryani / Rice', 'Reception'),
  ('Live Counters', 'Reception');

-- Alcohol items
insert into alcohol (item, qty, unit, event) values
  ('Whisky', 0, 'Bottles', 'Reception'),
  ('Vodka', 0, 'Bottles', 'Reception'),
  ('Beer', 0, 'Cases', 'Reception'),
  ('Wine (Red)', 0, 'Bottles', 'Reception'),
  ('Wine (White)', 0, 'Bottles', 'Reception'),
  ('Rum', 0, 'Bottles', 'Sangeet'),
  ('Mixers / Soft Drinks', 0, 'Cases', 'Reception'),
  ('Bartender Service', 1, 'Service', 'Reception');

-- One blank venue row
insert into venues (name) values ('');

-- New todo items
insert into todos (task, priority) values
  ('Shortlist venues', 'High'),
  ('Visit shortlisted venues', 'High'),
  ('Finalise food menu', 'Medium'),
  ('Finalise alcohol order', 'Medium');

-- Remove Catering from budget (food is now tracked in its own tab)
delete from budget where category = 'Catering';
