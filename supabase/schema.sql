-- Wedding Planner Database Schema
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- ============================================================
-- 1. TABLES
-- ============================================================

create table budget (
  id uuid primary key default gen_random_uuid(),
  category text not null default '',
  estimated numeric not null default 0,
  actual numeric not null default 0,
  paid numeric not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now()
);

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

create table guests (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  side text not null default 'Bride',
  rsvp text not null default 'Pending',
  plus_one boolean not null default false,
  meal text not null default 'Standard',
  table_name text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table vendors (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'Venue',
  name text not null default '',
  contact text not null default '',
  email text not null default '',
  cost numeric not null default 0,
  deposit_paid boolean not null default false,
  status text not null default 'Researching',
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

create table timeline (
  id uuid primary key default gen_random_uuid(),
  date text not null default '',
  event text not null default '',
  location text not null default '',
  time text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table todos (
  id uuid primary key default gen_random_uuid(),
  task text not null default '',
  due text not null default '',
  assignee text not null default '',
  priority text not null default 'Medium',
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 2. ROW LEVEL SECURITY (allow anon full CRUD - auth is via password cookie)
-- ============================================================

alter table budget enable row level security;
create policy "budget_all" on budget for all using (true) with check (true);

alter table food enable row level security;
create policy "food_all" on food for all using (true) with check (true);

alter table alcohol enable row level security;
create policy "alcohol_all" on alcohol for all using (true) with check (true);

alter table guests enable row level security;
create policy "guests_all" on guests for all using (true) with check (true);

alter table vendors enable row level security;
create policy "vendors_all" on vendors for all using (true) with check (true);

alter table venues enable row level security;
create policy "venues_all" on venues for all using (true) with check (true);

alter table timeline enable row level security;
create policy "timeline_all" on timeline for all using (true) with check (true);

alter table todos enable row level security;
create policy "todos_all" on todos for all using (true) with check (true);

-- ============================================================
-- 3. SEED DATA
-- ============================================================

-- Budget categories (no Catering - food is tracked in its own tab)
insert into budget (category) values
  ('Venue'), ('Photography'), ('Videography'),
  ('Flowers & Decor'), ('Music / DJ'), ('Attire (Bride)'), ('Attire (Groom)'),
  ('Invitations'), ('Transport'), ('Cake / Desserts'), ('Jewellery / Rings'),
  ('Mehndi / Sangeet'), ('Miscellaneous');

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

-- Timeline events
insert into timeline (event) values
  ('Engagement Party'), ('Mehndi'), ('Sangeet'),
  ('Wedding Ceremony'), ('Reception');

-- To-Do items
insert into todos (task, priority) values
  ('Set wedding date', 'High'),
  ('Finalise budget', 'High'),
  ('Shortlist venues', 'High'),
  ('Visit shortlisted venues', 'High'),
  ('Book venue', 'High'),
  ('Send save-the-dates', 'Medium'),
  ('Book photographer', 'Medium'),
  ('Order invitations', 'Medium'),
  ('Book caterer', 'Medium'),
  ('Finalise food menu', 'Medium'),
  ('Finalise alcohol order', 'Medium'),
  ('Arrange transport', 'Low'),
  ('Plan honeymoon', 'Low');

-- One blank guest row
insert into guests (name) values ('');

-- One blank vendor row
insert into vendors (name) values ('');

-- One blank venue row
insert into venues (name) values ('');
