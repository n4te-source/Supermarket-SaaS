-- REMINDERS
create table reminders (
  id uuid default gen_random_uuid() primary key,
  business_id uuid references businesses(id) on delete cascade,
  title varchar not null,
  type varchar check (type in ('supplier', 'market', 'restock')) not null,
  scheduled_at timestamp not null,
  notes varchar,
  completed boolean default false,
  created_at timestamp default now()
);

create index on reminders(business_id);
create index on reminders(scheduled_at);
create index on reminders(completed);
