-- Add phone column to users
alter table users add column phone varchar;

-- Update trigger to also store phone from signup metadata
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_business_id uuid;
begin
  insert into businesses (name)
  values (coalesce(new.raw_user_meta_data->>'business_name', 'My Business'))
  returning id into new_business_id;

  insert into users (id, business_id, name, email, phone, role)
  values (
    new.id,
    new_business_id,
    coalesce(new.raw_user_meta_data->>'owner_name', ''),
    new.email,
    new.raw_user_meta_data->>'phone',
    'owner'
  );

  return new;
end;
$$;
