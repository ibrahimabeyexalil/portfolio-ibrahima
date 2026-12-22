create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table if not exists public.profil (
  id boolean primary key default true check (id),
  nom text not null,
  titre text not null,
  presentation text not null,
  photo_url text,
  email text,
  publie boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.competences (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  categorie text not null,
  description text,
  niveau smallint check (niveau between 1 and 5),
  ordre integer not null default 0,
  publie boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projets (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  slug text not null unique,
  description_courte text not null,
  description_longue text,
  mon_role text,
  annee smallint,
  categorie text not null,
  images text[] not null default '{}',
  technologies text[] not null default '{}',
  lien_demo text,
  lien_code text,
  publie boolean not null default false,
  ordre integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  poste text not null,
  organisation text not null,
  description text,
  date_debut date,
  date_fin date,
  en_cours boolean not null default false,
  ordre integer not null default 0,
  publie boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.liens_sociaux (
  id uuid primary key default gen_random_uuid(),
  plateforme text not null,
  url text not null,
  ordre integer not null default 0,
  publie boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  email text not null,
  sujet text not null,
  contenu text not null,
  lu boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.apparence (
  cle text primary key,
  valeur text not null,
  publie boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.ressources_externes (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  url text not null,
  plateforme text not null,
  module text not null,
  thematique text not null,
  competence text not null,
  description text,
  publie boolean not null default false,
  ordre integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  organisme text not null,
  description text,
  date_obtention date not null,
  fichier_path text not null unique,
  lien_verification text,
  publie boolean not null default false,
  ordre integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.seo (
  id uuid primary key default gen_random_uuid(),
  page text not null unique,
  titre text not null,
  description text not null,
  image_url text,
  indexable boolean not null default true,
  publie boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.profil enable row level security;
alter table public.competences enable row level security;
alter table public.projets enable row level security;
alter table public.experiences enable row level security;
alter table public.liens_sociaux enable row level security;
alter table public.messages enable row level security;
alter table public.apparence enable row level security;
alter table public.ressources_externes enable row level security;
alter table public.certifications enable row level security;
alter table public.seo enable row level security;

grant select on public.profil, public.competences, public.projets,
  public.experiences, public.liens_sociaux, public.apparence, public.seo
to anon, authenticated;
grant select on public.ressources_externes, public.certifications to authenticated;
revoke select on public.ressources_externes, public.certifications from anon;

grant insert, update, delete on public.profil, public.competences,
  public.projets, public.experiences, public.liens_sociaux, public.messages,
  public.apparence, public.seo, public.ressources_externes, public.certifications
to authenticated;
grant insert on public.messages to anon;
grant select on public.messages to authenticated;

drop policy if exists "Public can read published profile" on public.profil;
drop policy if exists "Admins can manage profile" on public.profil;
create policy "Public can read published profile"
on public.profil for select to anon, authenticated
using (publie);
create policy "Admins can manage profile"
on public.profil for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read published skills" on public.competences;
drop policy if exists "Admins can manage skills" on public.competences;
create policy "Public can read published skills"
on public.competences for select to anon, authenticated
using (publie);
create policy "Admins can manage skills"
on public.competences for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read published projects" on public.projets;
drop policy if exists "Admins can manage projects" on public.projets;
create policy "Public can read published projects"
on public.projets for select to anon, authenticated
using (publie);
create policy "Admins can manage projects"
on public.projets for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read published experiences" on public.experiences;
drop policy if exists "Admins can manage experiences" on public.experiences;
create policy "Public can read published experiences"
on public.experiences for select to anon, authenticated
using (publie);
create policy "Admins can manage experiences"
on public.experiences for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read published social links" on public.liens_sociaux;
drop policy if exists "Admins can manage social links" on public.liens_sociaux;
create policy "Public can read published social links"
on public.liens_sociaux for select to anon, authenticated
using (publie);
create policy "Admins can manage social links"
on public.liens_sociaux for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Admins can manage messages" on public.messages;
create policy "Admins can manage messages"
on public.messages for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));
drop policy if exists "Public can submit messages" on public.messages;
create policy "Public can submit messages"
on public.messages for insert to anon
with check (
  char_length(trim(nom)) between 2 and 100
  and char_length(email) between 3 and 254
  and email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+[.][A-Za-z]{2,}$'
  and char_length(trim(sujet)) between 2 and 150
  and char_length(trim(contenu)) between 10 and 5000
);

drop policy if exists "Public can read published appearance settings" on public.apparence;
drop policy if exists "Admins can manage appearance settings" on public.apparence;
create policy "Public can read published appearance settings"
on public.apparence for select to anon, authenticated
using (publie);
create policy "Admins can manage appearance settings"
on public.apparence for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read published external resources" on public.ressources_externes;
drop policy if exists "Admins can manage external resources" on public.ressources_externes;
create policy "Admins can manage external resources"
on public.ressources_externes for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read published certifications" on public.certifications;
drop policy if exists "Admins can manage certifications" on public.certifications;
create policy "Admins can manage certifications"
on public.certifications for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read published SEO settings" on public.seo;
drop policy if exists "Admins can manage SEO settings" on public.seo;
create policy "Public can read published SEO settings"
on public.seo for select to anon, authenticated
using (publie);
create policy "Admins can manage SEO settings"
on public.seo for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'certifications',
  'certifications',
  false,
  8388608,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

grant select on storage.objects to anon, authenticated;
grant insert, update, delete on storage.objects to authenticated;

drop policy if exists "Admins can manage certification files" on storage.objects;
create policy "Admins can manage certification files"
on storage.objects for all to authenticated
using (
  bucket_id = 'certifications'
  and (select public.is_admin())
)
with check (
  bucket_id = 'certifications'
  and (select public.is_admin())
);

drop policy if exists "Public can read published certification files" on storage.objects;
