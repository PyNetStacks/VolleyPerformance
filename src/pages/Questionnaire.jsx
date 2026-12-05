import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles, ArrowLeft, ArrowRight, Check, User, MapPin, CalendarDays, Target,
  ShieldAlert, HeartPulse, Loader2, Info, Lock
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { profiles, plans as plansApi, athleteContexts } from '../lib/api.js'
import { generatePlan } from '../lib/generator.js'
import { POSITIONS, LEVELS, OBJECTIVES, EQUIPMENT, LOCATIONS, WEEKDAYS, WEEKDAYS_LONG } from '../data/categories.js'
import { Card, PageHeader, Chip, ProgressBar, ChoiceCard, Modal } from '../components/ui.jsx'
import { useToast } from '../components/Toast.jsx'

const STEPS = [
  { id: 1, title: 'Você e o voleibol', icon: User },
  { id: 2, title: 'Sua posição', icon: Target },
  { id: 3, title: 'Disponibilidade', icon: CalendarDays },
  { id: 4, title: 'Estrutura', icon: MapPin },
  { id: 5, title: 'Objetivos e condições', icon: Sparkles }
]

export default function Questionnaire() {
  const { user, profile } = useAuth()
  const nav = useNavigate()
  const { success, error } = useToast()
  const [step, setStep] = useState(1)
  const [errors, setErrors] = useState({})
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [form, setForm] = useState({
    name: '', age: '', height: '', experience: 'menos-1', competitive: 'nao', level: 'intermediario',
    position: 'universal',
    daysPerWeek: 3, minutesPerDay: 60, availableDays: [1, 3, 5], preferredTime: 'noite', partner: 'sozinho',
    locations: ['Quadra'], equipment: ['Bola de voleibol'],
    objectives: ['completo'],
    limitations: '', pain: '', hasCoach: 'nao', notes: '', consent: false
  })

  useEffect(() => {
    (async () => {
      const ctxs = await athleteContexts([user.id])
      const a = ctxs[0]
      setForm(f => ({
        ...f,
        name: profile?.first_name ? `${profile.first_name} ${profile.last_name || ''}`.trim() : '',
        age: a?.birth_date ? String(new Date().getFullYear() - new Date(a.birth_date).getFullYear()) : f.age,
        height: a?.height_cm || f.height,
        experience: a?.experience || f.experience,
        competitive: a?.competitive || f.competitive,
        level: a?.level || f.level,
        position: a?.position || f.position,
        daysPerWeek: a?.days_per_week || f.daysPerWeek,
        minutesPerDay: a?.minutes_per_day || f.minutesPerDay,
        availableDays: a?.available_days?.length ? a.available_days : f.availableDays,
        preferredTime: a?.preferred_time || f.preferredTime,
        partner: a?.partner_mode || f.partner,
        locations: a?.locations?.length ? a.locations : f.locations,
        equipment: a?.equipment?.length ? a.equipment : f.equipment,
        objectives: a?.objectives?.length ? a.objectives : f.objectives,
        limitations: a?.limitations || '',
        hasCoach: a?.has_coach ? 'sim' : 'nao'
      }))
    })()
  }, [user, profile])

  const toggle = (key, val) => setForm(f => ({ ...f, [key]: f[key].includes(val) ? f[key].filter(x => x !== val) : [...f[key], val] }))

  const validate = () => {
    const e = {}
    if (step === 1) {
      if (!form.age || Number(form.age) < 8 || Number(form.age) > 90) e.age = 'Informe uma idade entre 8 e 90 anos.'
      if (!form.level) e.level = 'Escolha seu nível atual.'
    }
    if (step === 2 && !form.position) e.position = 'Escolha uma posição.'
    if (step === 3) {
      if (!form.availableDays.length) e.availableDays = 'Selecione ao menos um dia disponível.'
      if (form.availableDays.length < Number(form.daysPerWeek)) {
        e.availableDays = `Você indicou ${form.daysPerWeek} dias por semana — selecione pelo menos ${form.daysPerWeek} dias.`
      }
    }
    if (step === 4) {
      if (!form.locations.length) e.locations = 'Selecione ao menos um local de treino.'
      if (!form.equipment.length) e.equipment = 'Selecione ao menos uma opção de equipamento (ou "nenhum").'
    }
    if (step === 5) {
      if (!form.objectives.length) e.objectives = 'Selecione pelo menos um objetivo.'
      if (!form.consent) e.consent = 'É necessário autorizar o uso dos dados para gerar o plano.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => { if (validate()) { setStep(s => Math.min(5, s + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) } }
  const back = () => { setErrors({}); setStep(s => Math.max(1, s - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  const finish = async () => {
    if (!validate()) return
    setGenerating(true); setProgress(8)
    const stages = [22, 38, 55, 72, 88]
    stages.forEach((p, i) => setTimeout(() => setProgress(p), 260 * (i + 1)))
    try {
      const plan = generatePlan({
        ...form,
        age: Number(form.age), height: form.height ? Number(form.height) : null,
        daysPerWeek: Number(form.daysPerWeek), minutesPerDay: Number(form.minutesPerDay),
        hasCoach: form.hasCoach === 'sim'
      })
      await profiles.saveAthlete(user.id, {
        position: form.position, level: form.level, experience: form.experience, competitive: form.competitive,
        height_cm: form.height ? Number(form.height) : null, days_per_week: Number(form.daysPerWeek),
        minutes_per_day: Number(form.minutesPerDay), available_days: form.availableDays,
        preferred_time: form.preferredTime, partner_mode: form.partner, locations: form.locations,
        equipment: form.equipment, objectives: form.objectives, limitations: form.limitations,
        pain_notes: form.pain, has_coach: form.hasCoach === 'sim'
      })
      const row = await plansApi.saveGenerated(plan, { source: 'assistido', studentId: user.id })
      setProgress(100)
      setResult({ plan, row })
      success('Programa gerado e salvo.')
    } catch (e) {
      error(e.message)
      setGenerating(false)
    }
  }

  const months = useMemo(() => form.daysPerWeek, [form.daysPerWeek])

  if (generating && !result) {
    return (
      <div className="min-vh-50 d-flex align-items-center justify-content-center py-5">
        <Card className="vp-card-pad text-center" style={{ maxWidth: 520, width: '100%' }}>
          <Loader2 size={30} className="text-primary mb-3" style={{ animation: 'spin 1s linear infinite' }} />
          <h1 className="h5 mb-2">Montando seu programa</h1>
          <p className="small text-muted-2 mb-4">
            Aplicando regras de posição, nível, tempo disponível, equipamentos e recuperação
            sobre a biblioteca oficial de exercícios.
          </p>
          <ProgressBar value={progress} label="Etapas" right={`${progress}%`} />
          <div className="d-flex flex-column gap-1 mt-3 text-start small text-muted-2">
            {['Filtrando exercícios compatíveis', 'Distribuindo blocos por sessão', 'Aplicando progressão de 4 semanas', 'Agendando avaliações'].map((t, i) => (
              <div key={t} className="d-flex align-items-center gap-2">
                {progress > (i + 1) * 22 ? <Check size={13} className="text-success" /> : <span style={{ width: 13, height: 13, borderRadius: 99, border: '1px solid var(--vp-line-strong)', display: 'inline-block' }} />}
                {t}
              </div>
            ))}
          </div>
          <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
        </Card>
      </div>
    )
  }

  return (
    <>
      <PageHeader eyebrow="Treinador inteligente" title="Questionário de personalização" icon={Sparkles}
        subtitle="Cinco etapas para gerar um ciclo específico para você. Leva cerca de 3 minutos." />

      <div className="row g-3">
        <div className="col-lg-4">
          <Card className="vp-card-pad mb-3">
            <ProgressBar value={(step / 5) * 100} label={`Etapa ${step} de 5`} />
            <div className="mt-3 d-grid gap-1">
              {STEPS.map(s => (
                <button key={s.id} className={`vp-nav-link w-100 border-0 ${step === s.id ? 'active' : ''}`} onClick={() => s.id < step && setStep(s.id)}
                  style={{ background: step === s.id ? undefined : 'transparent', cursor: s.id <= step ? 'pointer' : 'default', opacity: s.id <= step ? 1 : .5 }}>
                  <s.icon size={16} />
                  <span>{s.title}</span>
                  {s.id < step && <Check size={14} className="ms-auto text-success" />}
                </button>
              ))}
            </div>
          </Card>

          <Card className="vp-card-pad">
            <div className="d-flex gap-2 align-items-start">
              <Info size={17} className="text-primary mt-1 flex-shrink-0" />
              <div className="small text-muted-2" style={{ lineHeight: 1.6 }}>
                O programa é montado por <b>regras determinísticas</b> sobre a biblioteca oficial.
                Nenhuma IA é simulada: se um serviço de IA estiver configurado, ele apenas
                seleciona e explica exercícios existentes.
              </div>
            </div>
          </Card>
        </div>

        <div className="col-lg-8">
          <Card className="vp-card-pad">
            {errors && Object.keys(errors).length > 0 && (
              <div className="vp-alert vp-alert-danger mb-3">
                <ShieldAlert size={17} className="mt-1 flex-shrink-0" />
                <div className="small">{Object.values(errors)[0]}</div>
              </div>
            )}

            {step === 1 && (
              <>
                <h2 className="h5 mb-3">Informações pessoais e esportivas</h2>
                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label">Nome</label>
                    <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Como você quer ser chamado" />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Idade</label>
                    <input type="number" className="form-control" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} placeholder="anos" />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Altura (cm) — opcional</label>
                    <input type="number" className="form-control" value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} placeholder="Ex.: 178" />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Tempo de prática</label>
                    <select className="form-select" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })}>
                      <option value="menos-1">Menos de 1 ano</option>
                      <option value="1-3">1 a 3 anos</option>
                      <option value="3-5">3 a 5 anos</option>
                      <option value="5-10">5 a 10 anos</option>
                      <option value="10+">Mais de 10 anos</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Experiência competitiva</label>
                    <select className="form-select" value={form.competitive} onChange={e => setForm({ ...form, competitive: e.target.value })}>
                      <option value="nao">Nenhuma</option>
                      <option value="escolar">Escolar / amador</option>
                      <option value="federado">Federado</option>
                      <option value="nacional">Nacional / internacional</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Nível atual</label>
                    <div className="d-grid gap-2">
                      {LEVELS.map(l => (
                        <ChoiceCard key={l.id} selected={form.level === l.id} onClick={() => setForm({ ...form, level: l.id })}
                          title={l.name} description={l.desc} />
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="h5 mb-2">Qual é a sua posição?</h2>
                <p className="small text-muted-2 mb-3">Cada posição tem uma metodologia própria de prioridades, volumes e avaliações.</p>
                <div className="row g-2">
                  {POSITIONS.map(p => (
                    <div className="col-md-6" key={p.id}>
                      <ChoiceCard selected={form.position === p.id} onClick={() => setForm({ ...form, position: p.id })}
                        title={p.name} description={{
                          levantador: 'Precisão, distribuição, leitura de bloqueio e reação.',
                          oposto: 'Potência de ataque e saque, bloqueio e transição.',
                          ponteiro: 'Recepção, ataque, defesa e volume de jogo.',
                          central: 'Bloqueio, tempo de salto e ataque de primeiro tempo.',
                          libero: 'Recepção, defesa, deslocamento e leitura.',
                          universal: 'Base equilibrada para múltiplas funções.'
                        }[p.id]} meta={<Chip>{p.short}</Chip>} />
                    </div>
                  ))}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className="h5 mb-3">Sua disponibilidade real</h2>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Dias por semana</label>
                    <select className="form-select" value={form.daysPerWeek}
                      onChange={e => setForm({ ...form, daysPerWeek: Number(e.target.value) })}>
                      {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} dias</option>)}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Minutos por sessão</label>
                    <select className="form-select" value={form.minutesPerDay}
                      onChange={e => setForm({ ...form, minutesPerDay: Number(e.target.value) })}>
                      {[30, 45, 60, 75, 90, 120].map(n => <option key={n} value={n}>{n} min</option>)}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Horário preferido</label>
                    <select className="form-select" value={form.preferredTime} onChange={e => setForm({ ...form, preferredTime: e.target.value })}>
                      <option value="manha">Manhã</option><option value="tarde">Tarde</option><option value="noite">Noite</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Quais dias? ({form.availableDays.length} selecionado(s))</label>
                    <div className="d-flex flex-wrap gap-2">
                      {WEEKDAYS.map((d, i) => (
                        <button key={i} type="button" className={`btn btn-sm ${form.availableDays.includes(i) ? 'btn-vp' : 'btn-vp-ghost'}`}
                          onClick={() => toggle('availableDays', i)}>{WEEKDAYS_LONG[i]}</button>
                      ))}
                    </div>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Você treina…</label>
                    <div className="d-flex flex-wrap gap-2">
                      {[
                        { id: 'sozinho', label: 'Sozinho' },
                        { id: 'parceiro', label: 'Com parceiro(s)' },
                        { id: 'equipe', label: 'Com a equipe' }
                      ].map(o => (
                        <button key={o.id} type="button" className={`btn btn-sm ${form.partner === o.id ? 'btn-vp' : 'btn-vp-ghost'}`}
                          onClick={() => setForm({ ...form, partner: o.id })}>{o.label}</button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="vp-alert vp-alert-info mt-3">
                  <Info size={16} className="mt-1 flex-shrink-0" />
                  <div className="small">Você poderá ajustar isso depois no perfil. O programa considera os dias marcados para distribuir as sessões.</div>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <h2 className="h5 mb-3">Onde e com o que você treina</h2>
                <label className="form-label">Locais disponíveis</label>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {LOCATIONS.map(l => (
                    <button key={l} type="button" className={`btn btn-sm ${form.locations.includes(l) ? 'btn-vp' : 'btn-vp-ghost'}`}
                      onClick={() => toggle('locations', l)}><MapPin size={12} className="me-1" />{l}</button>
                  ))}
                </div>
                <label className="form-label">Equipamentos</label>
                <div className="d-flex flex-wrap gap-2">
                  {EQUIPMENT.map(eq => (
                    <button key={eq} type="button" className={`btn btn-sm ${form.equipment.includes(eq) ? 'btn-vp' : 'btn-vp-ghost'}`}
                      onClick={() => toggle('equipment', eq)}>{eq}</button>
                  ))}
                </div>
                <div className="vp-alert vp-alert-info mt-3">
                  <Info size={16} className="mt-1 flex-shrink-0" />
                  <div className="small">
                    Somente exercícios compatíveis com seus locais e equipamentos entram no plano.
                    Se marcar “Nenhum equipamento adicional”, o gerador usa apenas opções com peso corporal e parede.
                  </div>
                </div>
              </>
            )}

            {step === 5 && (
              <>
                <h2 className="h5 mb-3">Objetivos e condições de treino</h2>
                <label className="form-label">Objetivos (selecione vários)</label>
                <div className="d-flex flex-wrap gap-2 mb-4">
                  {OBJECTIVES.map(o => (
                    <button key={o.id} type="button" className={`btn btn-sm ${form.objectives.includes(o.id) ? 'btn-vp' : 'btn-vp-ghost'}`}
                      onClick={() => toggle('objectives', o.id)}>{o.name}</button>
                  ))}
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Possui acompanhamento de treinador?</label>
                    <select className="form-select" value={form.hasCoach} onChange={e => setForm({ ...form, hasCoach: e.target.value })}>
                      <option value="nao">Não</option><option value="sim">Sim</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Limitações físicas (opcional)</label>
                    <textarea className="form-control" rows={2} value={form.limitations} onChange={e => setForm({ ...form, limitations: e.target.value })}
                      placeholder="Ex.: mobilidade limitada de tornozelo direito" />
                  </div>
                  <div className="col-12">
                    <label className="form-label d-flex align-items-center gap-1"><HeartPulse size={14} /> Dores ou lesões atuais (opcional e privado)</label>
                    <textarea className="form-control" rows={2} value={form.pain} onChange={e => setForm({ ...form, pain: e.target.value })}
                      placeholder="Ex.: dor no ombro direito ao sacar" />
                    <div className="form-text d-flex align-items-center gap-1">
                      <Lock size={12} /> Visível apenas para você. Usado para remover exercícios de risco do plano.
                    </div>
                  </div>
                </div>

                <div className="form-check mt-4">
                  <input className="form-check-input" type="checkbox" id="consent" checked={form.consent}
                    onChange={e => setForm({ ...form, consent: e.target.checked })} />
                  <label className="form-check-label small text-muted-2" htmlFor="consent">
                    Autorizo o uso dessas informações para gerar e ajustar meu programa de treinamento.
                    Entendo que o plano não substitui acompanhamento médico ou fisioterapêutico.
                  </label>
                </div>
              </>
            )}

            <div className="d-flex justify-content-between mt-4 pt-3" style={{ borderTop: '1px solid var(--vp-line)' }}>
              <button className="btn btn-vp-ghost" onClick={back} disabled={step === 1}>
                <ArrowLeft size={16} className="me-1" />Voltar
              </button>
              {step < 5
                ? <button className="btn btn-vp" onClick={next}>Continuar <ArrowRight size={16} className="ms-1" /></button>
                : <button className="btn btn-vp btn-lg" onClick={finish}><Sparkles size={17} className="me-2" />Gerar meu programa</button>}
            </div>
          </Card>
        </div>
      </div>

      <Modal open={!!result} onClose={() => nav('/app/treino')} title="Programa pronto" icon={Sparkles}
        subtitle={result ? `${result.plan.name} · ${result.plan.weeks} semanas · ${result.plan.daysPerWeek} dias/semana` : ''}
        footer={<>
          <button className="btn btn-vp-ghost" onClick={() => { setResult(null); nav('/app/treino') }}>Ver plano</button>
          <button className="btn btn-vp" onClick={() => { setResult(null); nav(`/app/treino/${result.row.id}`) }}>Começar agora</button>
        </>}>
        {result && (
          <>
            <div className="d-flex flex-wrap gap-2 mb-3">
              <Chip tone="green">{result.plan.weeklySchedule.length} sessões/semana</Chip>
              <Chip tone="blue">{result.plan.minutesPerSession} min por sessão</Chip>
              <Chip>{result.plan.weeklySchedule.reduce((n, s) => n + s.exerciseCount, 0)} exercícios</Chip>
            </div>
            <p className="small text-muted-2" style={{ lineHeight: 1.65 }}>{result.plan.summary}</p>
            {result.plan.safetyNotice?.length > 0 && (
              <div className="vp-alert vp-alert-warn">
                <ShieldAlert size={16} className="mt-1 flex-shrink-0" />
                <div className="small">
                  <b>Adaptações de segurança aplicadas</b>
                  <ul className="mb-0 mt-1" style={{ paddingLeft: '1rem' }}>
                    {result.plan.safetyNotice.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </>
        )}
      </Modal>
    </>
  )
}
