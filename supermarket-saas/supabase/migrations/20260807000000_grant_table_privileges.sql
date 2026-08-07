-- The earlier schema reset (drop schema public cascade / create schema public)
-- only granted privileges on the schema itself, not on tables created
-- afterward by migrations. This grants real CRUD access to the
-- `authenticated` role on every existing table/sequence/function, and
-- sets default privileges so future tables/migrations don't hit this
-- same problem again.

grant usage on schema public to anon, authenticated, service_role;

grant all on all tables in schema public to authenticated, service_role;
grant all on all sequences in schema public to authenticated, service_role;
grant all on all functions in schema public to authenticated, service_role;

alter default privileges in schema public grant all on tables to authenticated, service_role;
alter default privileges in schema public grant all on sequences to authenticated, service_role;
alter default privileges in schema public grant all on functions to authenticated, service_role;
