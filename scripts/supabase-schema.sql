-- =====================================================================
-- QYLC 2026 — Schéma Supabase complet
-- Tables, RLS, trigger anti-triche, fonctions RPC, buckets Storage.
-- Idempotent : ré-exécutable sans danger.
-- =====================================================================

-- ---------------------------------------------------------------------
-- TABLES
-- ---------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  is_staff boolean not null default false,
  full_name text not null default ''
);

create table if not exists public.candidatures (
  id bigint generated always as identity primary key,
  full_name text not null,
  age smallint not null check (age between 12 and 22),
  gender text not null check (gender in ('F','M','A')),
  phone text not null,
  email text not null,
  city text not null,
  zone text not null check (zone in ('urbaine','rurale')),
  compassion_center text not null default '',
  project_title text not null,
  axis text not null check (axis in ('leadership','entrepreneuriat','digital','environnement')),
  participation_type text not null default 'individuel' check (participation_type in ('individuel','equipe')),
  team_members text not null default '',
  problem_statement text not null,
  proposed_solution text not null,
  beneficiaries_count integer not null check (beneficiaries_count >= 0),
  video_link text not null,
  project_file text,
  accepts_rules boolean not null check (accepts_rules = true),
  status text not null default 'recue' check (status in ('recue','preselection','finaliste','laureat','non_retenue')),
  created_at timestamptz not null default now(),
  photo text,
  rank smallint check (rank between 1 and 5),
  edition smallint not null default 4
);

create table if not exists public.contact_messages (
  id bigint generated always as identity primary key,
  full_name text not null,
  email text not null,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- HELPER : is_staff() (security definer pour éviter la récursion RLS)
-- ---------------------------------------------------------------------

create or replace function public.is_staff() returns boolean
language sql security definer stable set search_path = public as
$$ select coalesce((select p.is_staff from public.profiles p where p.id = auth.uid()), false) $$;

-- ---------------------------------------------------------------------
-- TRIGGER anti-triche : force les valeurs serveur à l'insertion publique
-- ---------------------------------------------------------------------

create or replace function public.force_candidature_defaults() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.status := 'recue';
  new.rank := null;
  new.photo := null;
  new.edition := 4;
  return new;
end;
$$;

drop trigger if exists trg_force_candidature_defaults on public.candidatures;
create trigger trg_force_candidature_defaults
  before insert on public.candidatures
  for each row execute function public.force_candidature_defaults();

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.candidatures enable row level security;
alter table public.contact_messages enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());

drop policy if exists "candidatures_public_insert" on public.candidatures;
create policy "candidatures_public_insert" on public.candidatures
  for insert with check (true);

drop policy if exists "candidatures_staff_select" on public.candidatures;
create policy "candidatures_staff_select" on public.candidatures
  for select using (public.is_staff());

drop policy if exists "messages_public_insert" on public.contact_messages;
create policy "messages_public_insert" on public.contact_messages
  for insert with check (true);

drop policy if exists "messages_staff_select" on public.contact_messages;
create policy "messages_staff_select" on public.contact_messages
  for select using (public.is_staff());

-- Pas de policy UPDATE : toute modification passe par les RPC ci-dessous.

-- ---------------------------------------------------------------------
-- RPC publiques (palmarès)
-- ---------------------------------------------------------------------

create or replace function public.get_laureate_editions() returns json
language sql security definer stable set search_path = public as $$
  with eds as (
    select distinct edition from public.candidatures where status = 'laureat'
    union select 4
  )
  select coalesce(json_agg(json_build_object(
    'edition', e.edition,
    'has_results', exists (
      select 1 from public.candidatures c
      where c.status = 'laureat' and c.rank = 1 and c.edition = e.edition
    )
  ) order by e.edition desc), '[]'::json)
  from eds e;
$$;

create or replace function public.get_laureates(p_edition int) returns json
language sql security definer stable set search_path = public as $$
  select json_build_object(
    'edition', p_edition,
    'winners', (
      select json_agg(json_build_object(
        'axis_slug', a.slug,
        'winner', (
          select json_build_object(
            'id', c.id, 'full_name', c.full_name, 'project_title', c.project_title,
            'city', c.city, 'photo', c.photo
          )
          from public.candidatures c
          where c.axis = a.slug and c.status = 'laureat' and c.rank = 1 and c.edition = p_edition
          order by c.created_at desc limit 1
        )
      ) order by a.ord)
      from (values ('leadership',1),('entrepreneuriat',2),('digital',3),('environnement',4)) as a(slug, ord)
    ),
    'results_announced', exists (
      select 1 from public.candidatures c
      where c.status = 'laureat' and c.rank = 1 and c.edition = p_edition
    )
  );
$$;

-- ---------------------------------------------------------------------
-- RPC staff
-- ---------------------------------------------------------------------

create or replace function public.get_dashboard_stats() returns json
language plpgsql security definer stable set search_path = public as $$
declare result json;
begin
  if not public.is_staff() then
    raise exception 'Accès refusé';
  end if;

  select json_build_object(
    'stats', (
      select json_build_object(
        'total', count(*),
        'recue', count(*) filter (where status = 'recue'),
        'preselection', count(*) filter (where status = 'preselection'),
        'finaliste', count(*) filter (where status = 'finaliste'),
        'laureat', count(*) filter (where status = 'laureat')
      ) from public.candidatures where edition = 4
    ),
    'by_axis', (
      select json_agg(json_build_object(
        'axis_slug', a.slug, 'axis_label', a.label,
        'count', (select count(*) from public.candidatures c where c.edition = 4 and c.axis = a.slug)
      ) order by a.ord)
      from (values
        ('leadership','Leadership & Impact Social',1),
        ('entrepreneuriat','Innovation Économique & Entrepreneuriat',2),
        ('digital','Technologie & Transformation Digitale',3),
        ('environnement','Environnement, Culture & Durabilité',4)
      ) as a(slug, label, ord)
    ),
    'unread_messages', (select count(*) from public.contact_messages where not is_read),
    'total_messages', (select count(*) from public.contact_messages),
    'recent_candidatures', (
      select coalesce(json_agg(row_to_json(t)), '[]'::json) from (
        select id, project_title, full_name, axis, edition, status, created_at
        from public.candidatures where edition = 4 order by created_at desc limit 5
      ) t
    ),
    'recent_messages', (
      select coalesce(json_agg(row_to_json(t)), '[]'::json) from (
        select id, full_name, email, subject, is_read, created_at
        from public.contact_messages order by created_at desc limit 5
      ) t
    )
  ) into result;

  return result;
end;
$$;

create or replace function public.review_candidature(
  p_id bigint, p_status text, p_rank int default null, p_photo text default null
) returns json
language plpgsql security definer set search_path = public as $$
declare updated public.candidatures;
begin
  if not public.is_staff() then
    raise exception 'Accès refusé';
  end if;
  if p_status not in ('recue','preselection','finaliste','laureat','non_retenue') then
    raise exception 'Statut invalide';
  end if;
  if p_rank is not null and (p_rank < 1 or p_rank > 5) then
    raise exception 'Rang invalide';
  end if;

  update public.candidatures set
    status = p_status,
    rank = p_rank,
    photo = coalesce(p_photo, photo)
  where id = p_id
  returning * into updated;

  if updated.id is null then
    raise exception 'Candidature introuvable';
  end if;

  return row_to_json(updated);
end;
$$;

create or replace function public.mark_message_read(p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
declare updated public.contact_messages;
begin
  if not public.is_staff() then
    raise exception 'Accès refusé';
  end if;

  update public.contact_messages set is_read = true where id = p_id
  returning * into updated;

  if updated.id is null then
    raise exception 'Message introuvable';
  end if;

  return row_to_json(updated);
end;
$$;

-- ---------------------------------------------------------------------
-- STORAGE : buckets + policies
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('laureats-photos', 'laureats-photos', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('candidatures-dossiers', 'candidatures-dossiers', false)
on conflict (id) do nothing;

drop policy if exists "dossiers_public_upload" on storage.objects;
create policy "dossiers_public_upload" on storage.objects
  for insert with check (bucket_id = 'candidatures-dossiers');

drop policy if exists "dossiers_staff_read" on storage.objects;
create policy "dossiers_staff_read" on storage.objects
  for select using (bucket_id = 'candidatures-dossiers' and public.is_staff());

drop policy if exists "photos_staff_upload" on storage.objects;
create policy "photos_staff_upload" on storage.objects
  for insert with check (bucket_id = 'laureats-photos' and public.is_staff());

drop policy if exists "photos_public_read" on storage.objects;
create policy "photos_public_read" on storage.objects
  for select using (bucket_id = 'laureats-photos');
