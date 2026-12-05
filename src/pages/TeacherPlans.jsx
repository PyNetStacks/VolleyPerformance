import { useEffect, useMemo, useState } from 'react'
import {
  ClipboardList, Plus, Sparkles, Trash2, Save, Send, Archive, ChevronDown, ChevronUp,
  Search, Dumbbell, ArrowLeft, Users, CheckCircle2, AlertTriangle
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import {
  plans as plansApi, teacher as teacherApi, exercises as exApi, classes as classesApi
} from '../lib/api.js'
import { generatePlan } from '../lib/generator.js'
import { OBJECTIVES, POSITIONS, LEVELS, WEEKDAYS_LONG, positionName, levelName, objectiveName } from '../data/categories.js'
import { Card, PageHeader, Loader, EmptyState, Chip, SectionTitle, Modal, Avatar, fullName, DataRow, ProgressBar } from '../components/ui.jsx'
import { useToast } from '../components/Toast.jsx'

export default function TeacherPlans() {
  const { user } = useAuth()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(true)
  const [rows, setRows] = useState([])
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [openPlan, setOpenPlan] = useState(null)
  const [newOpen, setNewOpen] = useState(false)
  const [mode, setMode] = useState('gerar')
  const [form, setForm] = useState({
    studentId: '', classId: '', name: '', position: 'universal', level: 'intermediario',
    weeks: 4, daysPerWeek: 3, minutesPerDay: 60, objectives: ['completo']
  })
  const [busy, setBusy] = useState(false)
  const [pickerFor, setPickerFor] = useState(null)
  const [allExercises, setAllExercises] = useState([])
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState({ exercise: null, sets: '3', reps: '10' })

  const load = async () => {
    setLoading(true)
    try {
      const [mine, st, cls] = await Promise.all([
        plansApi.list({ teacherId: user.id }),
        teacherApi.students(),
        classesApi.listMine()
      ])
      setRows(mine); setStudents(st); setClasses(cls)
      if (openPlan) {
        const fresh = mine.find(p => p.id === openPlan.id)
        setOpenPlan(fresh ? await plansApi.hydrate(fresh) : null)
      }
    } catch (e) { error(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [user])

  const studentById = useMemo(() => Object.fromEntries(students.map(s => [s.id, s])), [students])

  const open = async (row) => { setOpenPlan(await plansApi.hydrate(row)); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  const create = async () => {
    setBusy(true)
    try {
      const student = students.find(s => s.id === form.studentId)
      if (!student) throw new Error('Selecione o atleta que receberá o plano.')
      if (mode === 'gerar') {
        const ctx = student.context || {}
        const plan = generatePlan({
          name: fullName(student.profile),
          age: 20,
          position: form.position || ctx.position || 'universal',
          level: form.level || ctx.level || 'intermediario',
          experience: ctx.experience || '1-3',
          competitive: ctx.competitive || 'nao',
          daysPerWeek: Number(form.daysPerWeek),
          minutesPerDay: Number(form.minutesPerDay),
          availableDays: ctx.available_days?.length ? ctx.available_days : [1, 3, 5],
          preferredTime: ctx.preferred_time || 'noite',
          partner: ctx.partner_mode || 'sozinho',
          locations: ctx.locations?.length ? ctx.locations : ['Quadra'],
          equipment: ctx.equipment?.length ? ctx.equipment : ['Bola de voleibol'],
          objectives: form.objectives.length ? form.objectives : ['completo'],
          hasCoach: true
        }, { weeks: Number(form.weeks) })
        const row = await plansApi.saveGenerated(plan, { studentId: form.studentId, source: 'professor', classId: form.classId || null })
        success('Programa gerado e atribuído.')
        setNewOpen(false)
        await load()
        const fresh = (await plansApi.list({ teacherId: user.id })).find(p => p.id === row.id)
        if (fresh) open(fresh)
      } else {
        if (form.name.trim().length < 3) throw new Error('Dê um nome ao plano.')
        const row = await plansApi.createManual({
          name: form.name, level: form.level, position: form.position,
          weeks: Number(form.weeks), daysPerWeek: Number(form.daysPerWeek),
          minutesPerSession: Number(form.minutesPerDay), studentId: form.studentId,
          classId: form.classId || null, objectives: form.objectives
        })
        success('Plano criado como rascunho. Adicione exercícios e publique.')
        setNewOpen(false)
        await load()
        open(row)
      }
    } catch (e) { error(e.message) } finally { setBusy(false) }
  }

  const publish = async (plan) => {
    try { await plansApi.publish(plan.id); success('Plano publicado e visível ao atleta.'); load() } catch (e) { error(e.message) }
  }
  const archive = async (plan) => {
    if (!window.confirm('Arquivar este plano? O atleta deixa de vê-lo como ativo.')) return
    try { await plansApi.archive(plan.id); success('Plano arquivado.'); setOpenPlan(null); load() } catch (e) { error(e.message) }
  }
  const remove = async (plan) => {
    if (!window.confirm('Excluir definitivamente este plano?')) return
    try { await plansApi.remove(plan.id); success('Plano excluído.'); setOpenPlan(null); load() } catch (e) { error(e.message) }
  }

  const openPicker = async (session) => {
    setPickerFor(session)
    setQ('')
    if (!allExercises.length) setAllExercises(await exApi.all())
  }
  const addExercise = async () => {
    if (!adding.exercise) { error('Escolha um exercício.'); return }
    try {
      await plansApi.addItem(openPlan.id, pickerFor.dbId, {
        exerciseId: adding.exercise.id, sets: adding.sets, reps: adding.reps
      })
      success('Exercício adicionado ao dia.')
      setPickerFor(null); setAdding({ exercise: null, sets: '3', reps: '10' })
      const fresh = (await plansApi.list({ teacherId: user.id })).find(p => p.id === openPlan.id)
      setOpenPlan(await plansApi.hydrate(fresh))
    } catch (e) { error(e.message) }
  }
  const removeItem = async (item) => {
    try {
      await plansApi.removeItem(item.dbId)
      const fresh = (await plansApi.list({ teacherId: user.id })).find(p => p.id === openPlan.id)
      setOpenPlan(await plansApi.hydrate(fresh))
    } catch (e) { error(e.message) }
  }
  const updateItem = async (item, patch) => {
    try {
      await plansApi.updateItem(item.dbId, patch)
      const fresh = (await plansApi.list({ teacherId: user.id })).find(p => p.id === openPlan.id)
      setOpenPlan(await plansApi.hydrate(fresh))
    } catch (e) { error(e.message) }
  }

  const filteredExercises = useMemo(() => {
    const term = q.toLowerCase()
    return allExercises.filter(e => !term || `${e.name} ${e.category}`.toLowerCase().includes(term)).slice(0, 40)
  }, [allExercises, q])

  if (loading) return <Loader label="Carregando planos…" />

  if (openPlan) {
    return (
      <>
        <PageHeader eyebrow="Professor · plano" title={openPlan.name} icon={ClipboardList}
          subtitle={`${openPlan.studentId && studentById[openPlan.studentId] ? fullName(studentById[openPlan.studentId].profile) : 'Atleta'} · ${openPlan.weeks} semanas · ${openPlan.daysPerWeek} dias · ${openPlan.minutesPerSession} min`}
          actions={<>
            <button className="btn btn-vp-ghost" onClick={() => setOpenPlan(null)}><ArrowLeft size={16} className="me-2" />Voltar</button>
            {openPlan.status !== 'ativo' && <button className="btn btn-vp-green" onClick={() => publish(openPlan.dbRow || openPlan)}><Send size={16} className="me-2" />Publicar</button>}
            {openPlan.status === 'ativo' && <button className="btn btn-vp-ghost" onClick={() => archive(openPlan.dbRow || openPlan)}><Archive size={16} className="me-2" />Arquivar</button>}
          </>} />

        <div className="row g-3">
          <div className="col-lg-8">
            {openPlan.weeklySchedule.map(session => (
              <Card className="vp-card-pad mb-3" key={session.dayIndex}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <div className="vp-eyebrow">{WEEKDAYS_LONG[session.dayIndex]}</div>
                    <div className="fw-semibold">{session.title}</div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <Chip>{session.exerciseCount} exercícios</Chip>
                    <button className="btn btn-sm btn-vp" onClick={() => openPicker(session)}><Plus size={14} className="me-1" />Exercício</button>
                  </div>
                </div>
                {session.blocks.length === 0 && <div className="small text-muted-2">Nenhum exercício neste dia. Adicione pelo menos um antes de publicar.</div>}
                {session.blocks.map(b => (
                  <div key={b.title} className="mb-2">
                    <div className="vp-eyebrow mb-2" style={{ fontSize: '.6rem' }}>{b.title}</div>
                    {b.items.map(it => (
                      <div key={it.dbId} className="vp-panel p-2 px-3 mb-2">
                        <div className="d-flex align-items-start gap-2">
                          <div className="vp-kpi-icon flex-shrink-0" style={{ width: 32, height: 32 }}><Dumbbell size={14} /></div>
                          <div className="flex-grow-1 min-w-0">
                            <div className="small fw-semibold">{it.exercise?.name || 'Exercício'}</div>
                            <div className="d-flex flex-wrap gap-2 mt-1">
                              <div>
                                <div className="text-muted-2" style={{ fontSize: '.6rem' }}>séries</div>
                                <input className="form-control form-control-sm" style={{ width: 80 }} defaultValue={it.sets}
                                  onBlur={e => e.target.value !== it.sets && updateItem(it, { sets: e.target.value })} aria-label="Séries" />
                              </div>
                              <div>
                                <div className="text-muted-2" style={{ fontSize: '.6rem' }}>repetições</div>
                                <input className="form-control form-control-sm" style={{ width: 150 }} defaultValue={it.reps}
                                  onBlur={e => e.target.value !== it.reps && updateItem(it, { reps: e.target.value })} aria-label="Repetições" />
                              </div>
                              <div>
                                <div className="text-muted-2" style={{ fontSize: '.6rem' }}>descanso</div>
                                <input className="form-control form-control-sm" style={{ width: 110 }} defaultValue={it.rest}
                                  onBlur={e => e.target.value !== it.rest && updateItem(it, { rest: e.target.value })} aria-label="Descanso" />
                              </div>
                            </div>
                          </div>
                          <button className="btn btn-sm btn-icon btn-vp-danger" onClick={() => removeItem(it)} aria-label="Remover exercício"><Trash2 size={13} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </Card>
            ))}
          </div>

          <div className="col-lg-4">
            <Card className="vp-card-pad mb-3">
              <SectionTitle title="Resumo" />
              <DataRow label="Status" value={openPlan.status} />
              <DataRow label="Origem" value={openPlan.source} />
              <DataRow label="Posição" value={positionName(openPlan.position)} />
              <DataRow label="Nível" value={levelName(openPlan.level)} />
              <DataRow label="Sessões/semana" value={openPlan.weeklySchedule.length} />
              <div className="small text-muted-2 mt-3">
                Altere séries, repetições e descanso diretamente nos campos. A publicação libera o plano
                no painel do atleta — ele não pode alterar a estrutura.
              </div>
              <button className="btn btn-vp-danger btn-sm w-100 mt-3" onClick={() => remove(openPlan)}>Excluir plano</button>
            </Card>
          </div>
        </div>

        <Modal open={!!pickerFor} onClose={() => setPickerFor(null)} size="lg" title="Adicionar exercício" icon={Dumbbell}
          subtitle={pickerFor ? `Dia: ${WEEKDAYS_LONG[pickerFor.dayIndex]}` : ''}
          footer={<><button className="btn btn-vp-ghost" onClick={() => setPickerFor(null)}>Cancelar</button><button className="btn btn-vp" onClick={addExercise} disabled={!adding.exercise}>Adicionar</button></>}>
          <div className="vp-input-icon mb-3">
            <Search size={16} />
            <input className="form-control" placeholder="Buscar exercício…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <div className="row g-2 mb-3">
            <div className="col-6">
              <label className="form-label">Séries</label>
              <input className="form-control" value={adding.sets} onChange={e => setAdding({ ...adding, sets: e.target.value })} />
            </div>
            <div className="col-6">
              <label className="form-label">Repetições</label>
              <input className="form-control" value={adding.reps} onChange={e => setAdding({ ...adding, reps: e.target.value })} />
            </div>
          </div>
          <div style={{ maxHeight: 340, overflowY: 'auto' }}>
            {filteredExercises.map(e => (
              <button key={e.id} className={`vp-choice w-100 mb-2 ${adding.exercise?.id === e.id ? 'selected' : ''}`} onClick={() => setAdding(a => ({ ...a, exercise: e, sets: e.sets || a.sets, reps: e.reps || a.reps }))}>
                <div className="flex-grow-1">
                  <div className="small fw-semibold">{e.name}</div>
                  <div className="text-muted-2" style={{ fontSize: '.7rem' }}>{e.sets}×{e.reps} · {e.duration} min · {levelName(e.level)}</div>
                </div>
                {adding.exercise?.id === e.id && <CheckCircle2 size={16} className="text-primary" />}
              </button>
            ))}
          </div>
        </Modal>
      </>
    )
  }

  return (
    <>
      <PageHeader eyebrow="Professor" title="Planos de treino" icon={ClipboardList}
        subtitle="Gere programas por regras ou monte treinos manualmente, atribua a um atleta e acompanhe a execução."
        actions={<button className="btn btn-vp" onClick={() => setNewOpen(true)}><Plus size={16} className="me-2" />Novo plano</button>} />

      {rows.length === 0 ? (
        <Card className="vp-card-pad">
          <EmptyState icon={ClipboardList} title="Nenhum plano criado"
            description="Crie um programa por regras (rápido e específico) ou monte manualmente exercício por exercício."
            action={<button className="btn btn-vp" onClick={() => setNewOpen(true)}>Criar primeiro plano</button>} />
        </Card>
      ) : (
        <div className="row g-3">
          {rows.map(r => {
            const st = r.student_id ? studentById[r.student_id] : null
            return (
              <div className="col-md-6 col-xl-4" key={r.id}>
                <Card className="vp-card-pad h-100 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div className="small fw-semibold">{r.name}</div>
                    <Chip tone={r.status === 'ativo' ? 'green' : r.status === 'rascunho' ? 'amber' : ''}>{r.status}</Chip>
                  </div>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Avatar profile={st?.profile} />
                    <div>
                      <div className="small">{st ? fullName(st.profile) : 'Sem atleta'}</div>
                      <div className="text-muted-2" style={{ fontSize: '.7rem' }}>{r.weeks} semanas · {r.days_per_week} dias · {r.minutes_per_session} min</div>
                    </div>
                  </div>
                  <div className="d-flex flex-wrap gap-1 mb-3">
                    <Chip tone="blue">{positionName(r.position)}</Chip>
                    <Chip>{levelName(r.level)}</Chip>
                    <Chip>{r.source}</Chip>
                  </div>
                  <div className="mt-auto d-flex gap-2">
                    <button className="btn btn-vp btn-sm flex-grow-1" onClick={() => open(r)}>Abrir e editar</button>
                    {r.status !== 'ativo' && <button className="btn btn-sm btn-vp-green" onClick={() => publish(r)}>Publicar</button>}
                  </div>
                </Card>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={newOpen} onClose={() => setNewOpen(false)} size="lg" title="Novo plano de treino" icon={ClipboardList}
        subtitle="Atribua a um atleta vinculado a uma das suas turmas."
        footer={<><button className="btn btn-vp-ghost" onClick={() => setNewOpen(false)}>Cancelar</button><button className="btn btn-vp" onClick={create} disabled={busy}>{busy ? 'Criando…' : mode === 'gerar' ? 'Gerar e atribuir' : 'Criar e montar'}</button></>}>
        <div className="d-flex gap-2 mb-3">
          <button className={`btn btn-sm ${mode === 'gerar' ? 'btn-vp' : 'btn-vp-ghost'}`} onClick={() => setMode('gerar')}><Sparkles size={14} className="me-2" />Gerar por regras</button>
          <button className={`btn btn-sm ${mode === 'manual' ? 'btn-vp' : 'btn-vp-ghost'}`} onClick={() => setMode('manual')}><Dumbbell size={14} className="me-2" />Montar manualmente</button>
        </div>

        {students.length === 0 && (
          <div className="vp-alert vp-alert-warn mb-3">
            <AlertTriangle size={16} className="mt-1 flex-shrink-0" />
            <div className="small">Você ainda não tem atletas com vínculo ativo. Aprove as solicitações em Turmas antes de atribuir um plano.</div>
          </div>
        )}

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Atleta</label>
            <select className="form-select" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })}>
              <option value="">Selecione…</option>
              {students.map(s => <option key={s.id} value={s.id}>{fullName(s.profile)}</option>)}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Turma (opcional)</label>
            <select className="form-select" value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })}>
              <option value="">Sem turma</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          {mode === 'manual' && (
            <>
              <div className="col-md-6">
                <label className="form-label">Nome do plano</label>
                <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Bloco de base — 4 semanas" />
              </div>
            </>
          )}
          <div className="col-md-6">
            <label className="form-label">Posição do plano</label>
            <select className="form-select" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })}>
              {POSITIONS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Nível do plano</label>
            <select className="form-select" value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
              {LEVELS.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="col-4">
            <label className="form-label">Semanas</label>
            <select className="form-select" value={form.weeks} onChange={e => setForm({ ...form, weeks: e.target.value })}>
              {[3, 4, 6, 8].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="col-4">
            <label className="form-label">Dias/semana</label>
            <select className="form-select" value={form.daysPerWeek} onChange={e => setForm({ ...form, daysPerWeek: e.target.value })}>
              {[2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="col-4">
            <label className="form-label">Minutos/sessão</label>
            <select className="form-select" value={form.minutesPerDay} onChange={e => setForm({ ...form, minutesPerDay: e.target.value })}>
              {[30, 45, 60, 75, 90].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="col-12">
            <label className="form-label">Objetivos</label>
            <div className="d-flex flex-wrap gap-1">
              {OBJECTIVES.map(o => (
                <button key={o.id} type="button" className={`btn btn-sm ${form.objectives.includes(o.id) ? 'btn-vp' : 'btn-vp-ghost'}`}
                  onClick={() => setForm(f => ({ ...f, objectives: f.objectives.includes(o.id) ? f.objectives.filter(x => x !== o.id) : [...f.objectives, o.id] }))}>
                  {o.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  )
}
