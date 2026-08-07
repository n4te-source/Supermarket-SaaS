-- Ensure RLS is on, then allow each user to read their own row.
-- Without this policy, an authenticated user cannot even see their
-- own business_id, which is why useBusinessId() was hanging forever.

alter table users enable row level security;

create policy "Users can read their own row"
on users
for select
using (auth.uid() = id);
