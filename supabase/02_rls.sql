-- ============================================================
-- VOLLEY PERFORMANCE — 02 SEGURANÇA (RLS)
-- Princípios:
--  • atleta vê apenas os próprios dados (+ dados liberados pelo professor)
--  • professor vê apenas alunos com vínculo ATIVO em suas turmas
--  • independente/assistido vê apenas os próprios planos
--  • exercícios oficiais só são alterados por administradores
--  • dados de saúde (pain_notes) NUNCA são expostos a professores
-- ============================================================

alter table public.profiles            enable row level security;
alter table public.account_types        enable row level security;
alter table public.athlete_profiles     enable row level security;
alter table public.teachers             enable row level security;
alter table public.classes              enable row level security;
alter table public.class_members        enable row level security;
alter table public.invitations          enable row level security;
alter table public.exercises            enable row level security;
alter table public.custom_exercises     enable row level security;
alter table public.training_plans       enable row level security;
alter table public.training_days        enable row level security;
alter table public.training_exercises   enable row level security;
alter table public.workout_sessions     enable row level security;
alter table public.exercise_records     enable row level security;
alter table public.evaluations          enable row level security;
alter table public.evaluation_results   enable row level security;
alter table public.goals                enable row level security;
alter table public.feedback             enable row level security;
alter table public.notifications        enable row level security;
alter table public.ai_recommendations   enable row level security;

-- limpa políticas antigas para permitir reexecução
do $$ declare r record;
begin
  for r in select schemaname, tablename, policyname from pg_policies where schemaname='public' loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

-- ------------------------------ PROFILES ------------------------------
create policy "profiles: ler próprio, alunos e professores vinculados"
on public.profiles for select to authenticated
using (
  id = auth.uid()
  or public.is_admin()
  or public.teacher_has_student(auth.uid(), id)
  or exists (
    select 1 from public.classes c
    join public.class_members cm on cm.class_id = c.id
    where c.teacher_id = profiles.id and cm.student_id = auth.uid() and cm.status = 'ativo'
  )
);

create policy "profiles: criar próprio perfil"
on public.profiles for insert to authenticated
with check (id = auth.uid());

create policy "profiles: atualizar próprio perfil"
on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid());

create policy "profiles: admin gerencia"
on public.profiles for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- impede auto-promoção a administrador
create or replace function public.prevent_role_escalation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_admin(auth.uid()) then
    raise exception 'Alteração de papel não permitida';
  end if;
  if new.account_type = 'admin' and not public.is_admin(auth.uid()) then
    raise exception 'Modalidade administrativa não permitida';
  end if;
  return new;
end $$;
drop trigger if exists trg_profiles_role_guard on public.profiles;
create trigger trg_profiles_role_guard
before update on public.profiles
for each row execute function public.prevent_role_escalation();

-- --------------------------- ACCOUNT TYPES ---------------------------
create policy "account_types: leitura pública autenticada"
on public.account_types for select to authenticated using (true);
create policy "account_types: admin gerencia"
on public.account_types for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- --------------------------- ATHLETE PROFILES ------------------------
create policy "athlete_profiles: próprio atleta"
on public.athlete_profiles for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "athlete_profiles: admin"
on public.athlete_profiles for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Visão sanitizada para professores (sem dados de saúde / notas privadas)
create or replace view public.athlete_training_context
with (security_invoker = false) as
select ap.user_id, ap.position, ap.level, ap.experience, ap.competitive,
       ap.days_per_week, ap.minutes_per_day, ap.available_days, ap.preferred_time,
       ap.partner_mode, ap.locations, ap.equipment, ap.objectives,
       ap.height_cm, ap.weight_kg, ap.has_coach,
       case when public.is_admin() or ap.user_id = auth.uid()
            then ap.limitations else null end as limitations_detail,
       ap.updated_at
from public.athlete_profiles ap
where ap.user_id = auth.uid()
   or public.teacher_has_student(auth.uid(), ap.user_id)
   or public.is_admin();
grant select on public.athlete_training_context to authenticated;

-- ------------------------------- TEACHERS ----------------------------
create policy "teachers: diretório autenticado"
on public.teachers for select to authenticated using (true);
create policy "teachers: gerenciar próprio"
on public.teachers for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "teachers: admin"
on public.teachers for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- -------------------------------- CLASSES ----------------------------
create policy "classes: professor e membros"
on public.classes for select to authenticated
using (
  teacher_id = auth.uid() or public.is_admin()
  or exists (select 1 from public.class_members cm
             where cm.class_id = classes.id and cm.student_id = auth.uid() and cm.status = 'ativo')
);
create policy "classes: professor cria"
on public.classes for insert to authenticated
with check (teacher_id = auth.uid() or public.is_admin());
create policy "classes: professor atualiza"
on public.classes for update to authenticated
using (teacher_id = auth.uid() or public.is_admin())
with check (teacher_id = auth.uid() or public.is_admin());
create policy "classes: professor exclui"
on public.classes for delete to authenticated
using (teacher_id = auth.uid() or public.is_admin());

-- ----------------------------- CLASS MEMBERS -------------------------
create policy "class_members: ver próprios vínculos e da turma"
on public.class_members for select to authenticated
using (
  student_id = auth.uid() or public.is_class_teacher(class_id) or public.is_admin()
);
create policy "class_members: aluno solicita entrada"
on public.class_members for insert to authenticated
with check (
  (student_id = auth.uid() and status = 'pendente')
  or public.is_class_teacher(class_id) or public.is_admin()
);
create policy "class_members: professor aprova/gerencia"
on public.class_members for update to authenticated
using (public.is_class_teacher(class_id) or public.is_admin())
with check (public.is_class_teacher(class_id) or public.is_admin());
create policy "class_members: sair da turma ou remover"
on public.class_members for delete to authenticated
using (student_id = auth.uid() or public.is_class_teacher(class_id) or public.is_admin());

-- ------------------------------ INVITATIONS --------------------------
create policy "invitations: convite ativo é consultável"
on public.invitations for select to authenticated
using (active = true and (expires_at is null or expires_at > now()) or public.is_class_teacher(class_id) or public.is_admin());
create policy "invitations: professor cria"
on public.invitations for insert to authenticated
with check (public.is_class_teacher(class_id) or public.is_admin());
create policy "invitations: professor gerencia"
on public.invitations for update to authenticated
using (public.is_class_teacher(class_id) or public.is_admin())
with check (public.is_class_teacher(class_id) or public.is_admin());
create policy "invitations: professor exclui"
on public.invitations for delete to authenticated
using (public.is_class_teacher(class_id) or public.is_admin());

-- ------------------------------- EXERCISES ---------------------------
create policy "exercises: aprovados visíveis a todos"
on public.exercises for select to authenticated
using (
  status = 'aprovado' or owner_id = auth.uid() or public.is_admin()
);
create policy "exercises: criar próprio (não oficial)"
on public.exercises for insert to authenticated
with check ((owner_id = auth.uid() and is_official = false) or public.is_admin());
create policy "exercises: editar próprio"
on public.exercises for update to authenticated
using ((owner_id = auth.uid() and is_official = false) or public.is_admin())
with check ((owner_id = auth.uid() and is_official = false) or public.is_admin());
create policy "exercises: excluir próprio"
on public.exercises for delete to authenticated
using ((owner_id = auth.uid() and is_official = false) or public.is_admin());

-- Custom exercises (biblioteca pessoal)
create policy "custom_exercises: dono"
on public.custom_exercises for all to authenticated
using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "custom_exercises: admin"
on public.custom_exercises for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- ---------------------------- TRAINING PLANS -------------------------
create policy "plans: dono, aluno atribuído, professor ou admin"
on public.training_plans for select to authenticated
using (
  owner_id = auth.uid() or teacher_id = auth.uid() or student_id = auth.uid()
  or public.is_admin()
  or (class_id is not null and public.is_class_teacher(class_id))
);
create policy "plans: criar com vínculo válido"
on public.training_plans for insert to authenticated
with check (
  owner_id = auth.uid()
  and (
    student_id is null or student_id = auth.uid()
    or public.teacher_has_student(auth.uid(), student_id)
    or public.is_admin()
  )
);
create policy "plans: dono/professor atualiza"
on public.training_plans for update to authenticated
using (owner_id = auth.uid() or teacher_id = auth.uid() or public.is_admin())
with check (owner_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());
create policy "plans: dono/professor exclui"
on public.training_plans for delete to authenticated
using (owner_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());

-- ------------------------- DAYS / EXERCISES (plano) -------------------
create policy "training_days: leitura conforme plano"
on public.training_days for select to authenticated
using (exists (
  select 1 from public.training_plans p where p.id = training_days.plan_id
  and (p.owner_id = auth.uid() or p.teacher_id = auth.uid() or p.student_id = auth.uid() or public.is_admin())
));
create policy "training_days: dono/professor escreve"
on public.training_days for all to authenticated
using (exists (
  select 1 from public.training_plans p where p.id = training_days.plan_id
  and (p.owner_id = auth.uid() or p.teacher_id = auth.uid() or public.is_admin())
))
with check (exists (
  select 1 from public.training_plans p where p.id = training_days.plan_id
  and (p.owner_id = auth.uid() or p.teacher_id = auth.uid() or public.is_admin())
));

create policy "training_exercises: leitura conforme plano"
on public.training_exercises for select to authenticated
using (exists (
  select 1 from public.training_days d
  join public.training_plans p on p.id = d.plan_id
  where d.id = training_exercises.training_day_id
  and (p.owner_id = auth.uid() or p.teacher_id = auth.uid() or p.student_id = auth.uid() or public.is_admin())
));
create policy "training_exercises: dono/professor escreve"
on public.training_exercises for all to authenticated
using (exists (
  select 1 from public.training_days d
  join public.training_plans p on p.id = d.plan_id
  where d.id = training_exercises.training_day_id
  and (p.owner_id = auth.uid() or p.teacher_id = auth.uid() or public.is_admin())
))
with check (exists (
  select 1 from public.training_days d
  join public.training_plans p on p.id = d.plan_id
  where d.id = training_exercises.training_day_id
  and (p.owner_id = auth.uid() or p.teacher_id = auth.uid() or public.is_admin())
));

-- --------------------------- WORKOUT SESSIONS ------------------------
create policy "sessions: atleta, professor do aluno e admin"
on public.workout_sessions for select to authenticated
using (
  student_id = auth.uid() or public.teacher_has_student(auth.uid(), student_id) or public.is_admin()
);
create policy "sessions: atleta registra própria sessão"
on public.workout_sessions for insert to authenticated
with check (
  student_id = auth.uid()
  or public.teacher_has_student(auth.uid(), student_id)
  or public.is_admin()
);
create policy "sessions: atleta atualiza própria sessão"
on public.workout_sessions for update to authenticated
using (student_id = auth.uid() or public.teacher_has_student(auth.uid(), student_id) or public.is_admin())
with check (student_id = auth.uid() or public.teacher_has_student(auth.uid(), student_id) or public.is_admin());
create policy "sessions: atleta exclui própria sessão"
on public.workout_sessions for delete to authenticated
using (student_id = auth.uid() or public.is_admin());

-- --------------------------- EXERCISE RECORDS ------------------------
create policy "records: atleta e professor do aluno"
on public.exercise_records for select to authenticated
using (student_id = auth.uid() or public.teacher_has_student(auth.uid(), student_id) or public.is_admin());
create policy "records: atleta registra"
on public.exercise_records for insert to authenticated
with check (student_id = auth.uid() or public.is_admin());
create policy "records: atleta edita"
on public.exercise_records for update to authenticated
using (student_id = auth.uid() or public.is_admin())
with check (student_id = auth.uid() or public.is_admin());
create policy "records: atleta exclui"
on public.exercise_records for delete to authenticated
using (student_id = auth.uid() or public.is_admin());

-- ----------------------------- EVALUATIONS ---------------------------
create policy "evaluations: atleta, professor e admin"
on public.evaluations for select to authenticated
using (student_id = auth.uid() or public.teacher_has_student(auth.uid(), student_id) or public.is_admin());
create policy "evaluations: criar com vínculo"
on public.evaluations for insert to authenticated
with check (
  created_by = auth.uid()
  and (student_id = auth.uid() or public.teacher_has_student(auth.uid(), student_id) or public.is_admin())
);
create policy "evaluations: editar própria/atribuída"
on public.evaluations for update to authenticated
using ((created_by = auth.uid() and student_id = auth.uid())
       or public.teacher_has_student(auth.uid(), student_id) or public.is_admin())
with check (student_id = auth.uid() or public.teacher_has_student(auth.uid(), student_id) or public.is_admin());
create policy "evaluations: excluir"
on public.evaluations for delete to authenticated
using (student_id = auth.uid() or public.is_admin());

create policy "eval_results: conforme avaliação"
on public.evaluation_results for select to authenticated
using (exists (
  select 1 from public.evaluations e where e.id = evaluation_results.evaluation_id
  and (e.student_id = auth.uid() or public.teacher_has_student(auth.uid(), e.student_id) or public.is_admin())
));
create policy "eval_results: escrever conforme avaliação"
on public.evaluation_results for all to authenticated
using (exists (
  select 1 from public.evaluations e where e.id = evaluation_results.evaluation_id
  and (e.student_id = auth.uid() or public.teacher_has_student(auth.uid(), e.student_id) or public.is_admin())
))
with check (exists (
  select 1 from public.evaluations e where e.id = evaluation_results.evaluation_id
  and (e.student_id = auth.uid() or public.teacher_has_student(auth.uid(), e.student_id) or public.is_admin())
));

-- --------------------------------- GOALS -----------------------------
create policy "goals: próprio usuário"
on public.goals for all to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

-- ------------------------------- FEEDBACK ----------------------------
create policy "feedback: professor e aluno"
on public.feedback for select to authenticated
using (teacher_id = auth.uid() or student_id = auth.uid() or public.is_admin());
create policy "feedback: professor envia"
on public.feedback for insert to authenticated
with check (teacher_id = auth.uid() and public.teacher_has_student(auth.uid(), student_id));
create policy "feedback: atualizar leitura"
on public.feedback for update to authenticated
using (teacher_id = auth.uid() or student_id = auth.uid() or public.is_admin())
with check (teacher_id = auth.uid() or student_id = auth.uid() or public.is_admin());
create policy "feedback: professor exclui"
on public.feedback for delete to authenticated
using (teacher_id = auth.uid() or public.is_admin());

-- ---------------------------- NOTIFICATIONS --------------------------
create policy "notifications: próprio usuário"
on public.notifications for all to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

-- -------------------------- AI RECOMMENDATIONS -----------------------
create policy "ai_recommendations: próprio usuário"
on public.ai_recommendations for all to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

-- ------------------------------- GRANTS ------------------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.account_types to anon;
revoke all on public.athlete_profiles from anon;
