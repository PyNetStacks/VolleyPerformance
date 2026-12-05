import { writeFileSync } from 'node:fs'
import { OFFICIAL_EXERCISES } from '../src/data/exercises.js'
import { CATEGORIES } from '../src/data/categories.js'

const q = (v) => v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`
const arr = (a) => !a || !a.length ? `'{}'` : `array[${a.map(x => q(x)).join(',')}]`

const rows = OFFICIAL_EXERCISES.map(e => `(
  ${q(e.id)}, null, true, 'aprovado', ${q(e.name)}, ${q(e.objective)}, ${q(e.category)},
  ${arr(e.positions)}, ${q(e.level)}, ${q(e.objective)}, ${q(e.capacity)}, ${q(e.muscles)},
  ${arr(e.equipment)}, ${arr(e.locations)}, ${q(e.sets)}, ${q(e.reps)}, ${e.durationMin ?? e.duration ?? 10},
  ${q(e.rest)}, ${q(e.intensity)}, ${q(e.start)}, ${arr(e.steps)}, ${arr(e.errors)}, ${arr(e.corrections)},
  ${q(e.easier)}, ${q(e.harder)}, ${q(e.safety)}, null, ${q(e.source)}, ${q(e.validated_by)}
)`).join(',\n')

const sql = `-- ============================================================
-- VOLLEY PERFORMANCE — SEED DA BIBLIOTECA OFICIAL
-- Gerado automaticamente a partir de src/data/exercises.js
-- ${OFFICIAL_EXERCISES.length} exercícios • ${CATEGORIES.length} categorias
-- Reexecutável: usa upsert pelo slug.
-- ============================================================

insert into public.account_types (id, name, description, sort_order) values
  ('aluno','Aluno vinculado','Atleta vinculado a um professor ou turma.',1),
  ('professor','Professor / Treinador','Gerencia turmas, alunos e treinos.',2),
  ('independente','Atleta independente','Monta os próprios treinos.',3),
  ('assistido','Treinador inteligente','Programa gerado a partir do questionário.',4),
  ('admin','Administração','Acesso restrito à administração da plataforma.',99)
on conflict (id) do update set name = excluded.name, description = excluded.description, sort_order = excluded.sort_order;

insert into public.exercises
  (slug, owner_id, is_official, status, name, description, category, positions, level,
   objective, capacity, muscles, equipment, locations, sets, reps, duration_min, rest,
   intensity, start_position, steps, errors, corrections, easier, harder, safety, media_url, source, validated_by)
values
${rows}
on conflict (slug) do update set
  name = excluded.name, description = excluded.description, category = excluded.category,
  positions = excluded.positions, level = excluded.level, objective = excluded.objective,
  capacity = excluded.capacity, muscles = excluded.muscles, equipment = excluded.equipment,
  locations = excluded.locations, sets = excluded.sets, reps = excluded.reps,
  duration_min = excluded.duration_min, rest = excluded.rest, intensity = excluded.intensity,
  start_position = excluded.start_position, steps = excluded.steps, errors = excluded.errors,
  corrections = excluded.corrections, easier = excluded.easier, harder = excluded.harder,
  safety = excluded.safety, source = excluded.source, validated_by = excluded.validated_by,
  status = 'aprovado', is_official = true;
`
writeFileSync(new URL('../supabase/04_seed_exercises.sql', import.meta.url), sql)
console.log('seed gerado:', OFFICIAL_EXERCISES.length, 'exercícios')
