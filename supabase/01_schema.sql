-- ============================================================
-- VOLLEY PERFORMANCE — 01 SCHEMA
-- Execute no SQL Editor do Supabase, nesta ordem:
--   01_schema.sql  →  02_rls.sql  →  03_seed_exercises.sql
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------- tipos auxiliares -------------------------
do $$ begin
  create type account_type as enum ('aluno','professor','independente','assistido','admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type exercise_status as enum ('pendente','aprovado','rejeitado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type plan_source as enum ('professor','independente','assistido');
exception when duplicate_object then null; end $$;

do $$ begin
  create type member_status as enum ('pendente','ativo','removido');
exception when duplicate_object then null; end $$;

do $$ begin
  create type session_status as enum ('pendente','em_andamento','concluida','pulada');
exception when duplicate_object then null; end $$;

-- ------------------------------ perfis ------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  email text,
  account_type account_type,
  role text not null default 'user' check (role in ('user','admin')),
  avatar_url text,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.account_types (
  id text primary key,
  name text not null,
  description text,
  sort_order int not null default 0
);

create table if not exists public.athlete_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  birth_date date,
  height_cm numeric(5,1),
  weight_kg numeric(5,1),
  position text check (position in ('levantador','oposto','ponteiro','central','libero','universal')),
  level text check (level in ('iniciante','intermediario','avancado')),
  experience text,
  competitive text,
  days_per_week int check (days_per_week between 1 and 7),
  minutes_per_day int check (minutes_per_day between 15 and 240),
  available_days int[] default '{}',
  preferred_time text,
  partner_mode text,
  locations text[] default '{}',
  equipment text[] default '{}',
  objectives text[] default '{}',
  limitations text,
  -- dado sensível: visível apenas para o próprio atleta (e admin, mediante auditoria)
  pain_notes text,
  has_coach boolean default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.teachers (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  bio text,
  specialties text[] default '{}',
  certification text,
  accepting_students boolean not null default true,
  created_at timestamptz not null default now()
);

-- -------------------------- turmas e convites -----------------------
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  level text,
  invite_code text not null unique,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists classes_teacher_idx on public.classes(teacher_id);

create table if not exists public.class_members (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status member_status not null default 'pendente',
  requested_by uuid references public.profiles(id) on delete set null,
  joined_at timestamptz,
  created_at timestamptz not null default now(),
  unique (class_id, student_id)
);
create index if not exists class_members_student_idx on public.class_members(student_id);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  code text not null unique,
  created_by uuid references public.profiles(id) on delete set null,
  expires_at timestamptz,
  max_uses int default 50,
  uses int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- --------------------------- exercícios ----------------------------
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  owner_id uuid references public.profiles(id) on delete set null,
  is_official boolean not null default false,
  status exercise_status not null default 'aprovado',
  name text not null,
  description text,
  category text not null,
  positions text[] default '{}',
  level text check (level in ('iniciante','intermediario','avancado')),
  objective text,
  capacity text,
  muscles text,
  equipment text[] default '{}',
  locations text[] default '{}',
  sets text,
  reps text,
  duration_min int,
  rest text,
  intensity text,
  start_position text,
  steps text[] default '{}',
  errors text[] default '{}',
  corrections text[] default '{}',
  easier text,
  harder text,
  safety text,
  media_url text,
  source text,
  validated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists exercises_category_idx on public.exercises(category);
create index if not exists exercises_status_idx on public.exercises(status);

create table if not exists public.custom_exercises (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  based_on uuid references public.exercises(id) on delete set null,
  name text not null,
  category text not null,
  level text,
  positions text[] default '{}',
  objective text,
  equipment text[] default '{}',
  locations text[] default '{}',
  sets text,
  reps text,
  duration_min int,
  rest text,
  instructions text,
  errors text,
  safety text,
  media_url text,
  visibility text not null default 'privado' check (visibility in ('privado','turma')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists custom_exercises_owner_idx on public.custom_exercises(owner_id);

-- ---------------------------- planos -------------------------------
create table if not exists public.training_plans (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  teacher_id uuid references public.profiles(id) on delete set null,
  student_id uuid references public.profiles(id) on delete cascade,
  class_id uuid references public.classes(id) on delete set null,
  name text not null,
  source plan_source not null default 'independente',
  position text,
  level text,
  weeks int not null default 4,
  days_per_week int not null default 3,
  minutes_per_session int not null default 60,
  status text not null default 'ativo' check (status in ('rascunho','ativo','arquivado')),
  objectives text[] default '{}',
  intensity_distribution jsonb default '{}'::jsonb,
  methodology_notes text[] default '{}',
  safety_notice text[] default '{}',
  profile_snapshot jsonb default '{}'::jsonb,
  generated_by text,
  plan_meta jsonb default '{}'::jsonb,
  is_template boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists plans_owner_idx on public.training_plans(owner_id);
create index if not exists plans_student_idx on public.training_plans(student_id);
create index if not exists plans_teacher_idx on public.training_plans(teacher_id);

create table if not exists public.training_days (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.training_plans(id) on delete cascade,
  week int not null default 1,
  day_index int not null check (day_index between 0 and 6),
  title text not null,
  focus text,
  duration_min int,
  notes text,
  created_at timestamptz not null default now(),
  unique (plan_id, week, day_index)
);
create index if not exists training_days_plan_idx on public.training_days(plan_id);

create table if not exists public.training_exercises (
  id uuid primary key default gen_random_uuid(),
  training_day_id uuid not null references public.training_days(id) on delete cascade,
  exercise_id uuid references public.exercises(id) on delete restrict,
  custom_exercise_id uuid references public.custom_exercises(id) on delete restrict,
  position_order int not null default 0,
  block text default 'main',
  sets text,
  reps text,
  duration_min int,
  rest text,
  intensity text,
  notes text,
  prescription jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  check (exercise_id is not null or custom_exercise_id is not null)
);
create index if not exists training_exercises_day_idx on public.training_exercises(training_day_id);

-- ------------------------ execução e registros ----------------------
create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid references public.training_plans(id) on delete set null,
  training_day_id uuid references public.training_days(id) on delete set null,
  student_id uuid not null references public.profiles(id) on delete cascade,
  week int not null default 1,
  day_index int,
  scheduled_date date,
  status session_status not null default 'pendente',
  started_at timestamptz,
  completed_at timestamptz,
  duration_min int,
  perceived_rpe int check (perceived_rpe between 1 and 10),
  quality int check (quality between 1 and 5),
  pain boolean not null default false,
  pain_notes text,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists sessions_student_idx on public.workout_sessions(student_id);
create index if not exists sessions_date_idx on public.workout_sessions(scheduled_date);

create table if not exists public.exercise_records (
  id uuid primary key default gen_random_uuid(),
  workout_session_id uuid not null references public.workout_sessions(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id uuid references public.exercises(id) on delete set null,
  custom_exercise_id uuid references public.custom_exercises(id) on delete set null,
  sets_done int,
  reps_done int,
  accuracy numeric(5,1),
  time_s numeric(6,1),
  distance_m numeric(6,1),
  load_kg numeric(5,1),
  difficulty int check (difficulty between 1 and 5),
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists records_session_idx on public.exercise_records(workout_session_id);

-- ---------------------------- avaliações ---------------------------
create table if not exists public.evaluations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  teacher_id uuid references public.profiles(id) on delete set null,
  name text not null,
  type text not null default 'inicial' check (type in ('inicial','periodica','final','livre')),
  performed_on date not null default current_date,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists evaluations_student_idx on public.evaluations(student_id);

create table if not exists public.evaluation_results (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  test_id text not null,
  value numeric(10,2),
  unit text,
  notes text
);
create index if not exists eval_results_eval_idx on public.evaluation_results(evaluation_id);

-- ------------------------- metas / feedback -------------------------
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid references public.training_plans(id) on delete set null,
  title text not null,
  metric text,
  baseline numeric,
  target numeric,
  current numeric,
  unit text,
  due_date date,
  status text not null default 'em_andamento' check (status in ('em_andamento','alcancada','perdida','cancelada')),
  created_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid references public.training_plans(id) on delete set null,
  workout_session_id uuid references public.workout_sessions(id) on delete set null,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists feedback_student_idx on public.feedback(student_id);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  type text default 'info',
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications(user_id);

create table if not exists public.ai_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid references public.training_plans(id) on delete cascade,
  source text not null default 'regras' check (source in ('regras','ia')),
  summary text,
  payload jsonb default '{}'::jsonb,
  status text not null default 'sugerida' check (status in ('sugerida','aceita','descartada')),
  created_at timestamptz not null default now()
);

-- ----------------------------- funções ------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

do $$ declare t text;
begin
  foreach t in array array['profiles','athlete_profiles','classes','exercises','custom_exercises','training_plans']
  loop
    execute format('drop trigger if exists trg_%s_updated on public.%I', t, t);
    execute format('create trigger trg_%s_updated before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- Cria o perfil automaticamente quando um usuário se cadastra
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, first_name, last_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'first_name',''),
    coalesce(new.raw_user_meta_data->>'last_name',''),
    new.email
  ) on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Helpers usados pelas políticas RLS
create or replace function public.is_admin(uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = uid and p.role = 'admin');
$$;

create or replace function public.teacher_has_student(tid uuid, sid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.class_members cm
    join public.classes c on c.id = cm.class_id
    where c.teacher_id = tid and cm.student_id = sid and cm.status = 'ativo'
  );
$$;

create or replace function public.is_class_teacher(cid uuid, uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.classes c where c.id = cid and c.teacher_id = uid);
$$;

create or replace function public.shares_class(uid1 uuid, uid2 uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.class_members a
    join public.class_members b on a.class_id = b.class_id
    where a.student_id = uid1 and b.student_id = uid2
      and a.status = 'ativo' and b.status = 'ativo'
  );
$$;

-- ============================================================
-- FUNÇÕES DE NEGÓCIO (SECURITY DEFINER)
-- ============================================================

-- Entrar em uma turma usando o código de convite.
-- Necessário porque o aluno ainda não é membro e a RLS bloquearia a leitura.
create or replace function public.claim_invite(p_code text, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_inv public.invitations;
  v_class public.classes;
  v_teacher text;
  v_status member_status := 'pendente';
  v_existing public.class_members;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'error', 'nao_autenticado');
  end if;

  select * into v_inv from public.invitations
   where code = upper(trim(p_code)) and active = true
     and (expires_at is null or expires_at > now())
   limit 1;

  if v_inv.id is null then
    -- aceita também o código da própria turma (invite_code)
    select c.* into v_class from public.classes c
     where c.invite_code = upper(trim(p_code)) and c.archived = false limit 1;
    if v_class.id is null then
      return jsonb_build_object('ok', false, 'error', 'codigo_invalido');
    end if;
    v_inv := null;
  else
    select * into v_class from public.classes where id = v_inv.class_id and archived = false;
    if v_class.id is null then
      return jsonb_build_object('ok', false, 'error', 'turma_indisponivel');
    end if;
    if v_inv.max_uses is not null and v_inv.uses >= v_inv.max_uses then
      return jsonb_build_object('ok', false, 'error', 'convite_esgotado');
    end if;
  end if;

  if v_class.teacher_id = auth.uid() then
    return jsonb_build_object('ok', false, 'error', 'professor_da_turma');
  end if;

  select * into v_existing from public.class_members
   where class_id = v_class.id and student_id = auth.uid() limit 1;

  if v_existing.id is not null then
    if v_existing.status = 'ativo' then
      return jsonb_build_object('ok', true, 'status', 'ativo', 'class_id', v_class.id, 'class_name', v_class.name);
    end if;
    update public.class_members
       set status = 'pendente', requested_by = auth.uid()
     where id = v_existing.id;
  else
    insert into public.class_members (class_id, student_id, status, requested_by)
    values (v_class.id, auth.uid(), 'pendente', auth.uid());
  end if;

  if v_inv.id is not null then
    update public.invitations set uses = uses + 1 where id = v_inv.id;
  end if;

  select coalesce(first_name || ' ' || last_name, 'Professor') into v_teacher
    from public.profiles where id = v_class.teacher_id;

  insert into public.notifications (user_id, title, body, type, link)
  values (v_class.teacher_id, 'Nova solicitação de vinculação',
          coalesce((select first_name || ' ' || last_name from public.profiles where id = auth.uid()), 'Um atleta')
          || ' solicitou entrada na turma ' || v_class.name || '.', 'invite', '/professor/turmas');

  return jsonb_build_object('ok', true, 'status', 'pendente', 'class_id', v_class.id,
                            'class_name', v_class.name, 'teacher_name', v_teacher);
end $$;

grant execute on function public.claim_invite(text, text) to authenticated;

-- Exclusão da própria conta (remove o usuário de auth; o cascade limpa os dados)
create or replace function public.delete_my_account()
returns boolean language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Não autenticado'; end if;
  if public.is_admin(v_uid) then
    raise exception 'Contas administrativas devem ser removidas por outro administrador';
  end if;
  delete from auth.users where id = v_uid;
  return true;
end $$;

grant execute on function public.delete_my_account() to authenticated;

-- Estatísticas gerais (apenas admin)
create or replace function public.admin_stats()
returns jsonb language plpgsql security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_admin(auth.uid()) then raise exception 'Acesso restrito'; end if;
  select jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'students', (select count(*) from public.profiles where account_type in ('aluno','independente','assistido')),
    'teachers', (select count(*) from public.profiles where account_type = 'professor'),
    'classes', (select count(*) from public.classes),
    'plans', (select count(*) from public.training_plans),
    'sessions', (select count(*) from public.workout_sessions where status = 'concluida'),
    'pending_exercises', (select count(*) from public.exercises where status = 'pendente')
  ) into result;
  return result;
end $$;

grant execute on function public.admin_stats() to authenticated;
