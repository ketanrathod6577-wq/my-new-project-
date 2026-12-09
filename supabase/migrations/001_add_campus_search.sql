-- Migration 001: add campus-discovery and listing availability fields.
alter table public.properties
  add column if not exists nearby_colleges text[] not null default '{}',
  add column if not exists available_from date;

create index if not exists properties_nearby_colleges_idx
  on public.properties using gin (nearby_colleges);

comment on column public.properties.nearby_colleges is
  'College or university names near this property. Used for student campus search.';
