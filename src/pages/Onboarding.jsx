import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users, ClipboardList, Dumbbell, Sparkles, ArrowRight, ArrowLeft, Check, Copy,
  KeyRound, AlertTriangle, PartyPopper, Trophy, ShieldCheck
} from 'lucide-react'
import { ACCOUNT_TYPES, POSITIONS, LEVELS, OBJECTIVES, WEEKDAYS } from '../data/categories.js'
import { profiles, classes } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Card, ChoiceCard, Chip } from '../components/ui.jsx'
import { useToast } from '../components/Toast.jsx'

const ICONS = { Users, ClipboardList, Dumbbell, Sparkles }

export default function Onboarding() {
  const { user, profile, setProfile, reload } = useAuth()
  const nav = useNavigate()
  const { success, error: toastError } = useToast()
  const [step, setStep] = useState('choose')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  // aluno
  const [code, setCode] = useState('')
  const [joinResult, setJoinResult] = useState(null)
  // professor
  const [klass, setKlass] = useState({ name: '', level: 'iniciante', description: '' })
  const [createdClass, setCreatedClass] = useState(null)
  // independente
  const [quick, setQuick] = useState({
    position: 'universal', level: 'intermediario', daysPerWeek: 3, minutesPerDay: 60,
    objectives: ['completo'], availableDays: [1, 3, 5]
  })

  const finish = async (type) => {
    await profiles.setAccountType(user.id, type)
    await reload()
  }

  const handleContinue = () => {
    if (!selected) return
    setErr('')
    setStep(selected)
  }

  const submitAluno = async (skip = false) => {
    setErr('')
    if (!skip && code.trim().length < 4) { setErr('Digite o código de convite fornecido pelo seu professor.'); return }
    setLoading(true)
    try {
      let result = null
      if (!skip) {
        result = await classes.join(code)
        if (!result.ok) {
          const messages = {
            codigo_invalido: 'Código não encontrado. Confira com seu professor e tente novamente.',
            convite_esgotado: 'Este convite já atingiu o limite de usos.',
            professor_da_turma: 'Você é o professor desta turma.',
            turma_indisponivel: 'Esta turma não está disponível.'
          }
          throw new Error(messages[result.error] || 'Não foi possível usar este código.')
        }
        setJoinResult(result)
      }
      await finish('aluno')
      if (result) {
        success(result.status === 'ativo' ? 'Vinculação ativa.' : 'Solicitação enviada ao professor.')
        setTimeout(() => nav('/app', { replace: true }), 1400)
      } else {
        nav('/app', { replace: true })
      }
    } catch (e) {
      setErr(e.message)
    } finally { setLoading(false) }
  }

  const submitProfessor = async () => {
    setErr('')
    if (klass.name.trim().length < 3) { setErr('Dê um nome à sua primeira turma (mínimo 3 caracteres).'); return }
    setLoading(true)
    try {
      const row = await classes.create(klass)
      setCreatedClass(row)
      await finish('professor')
      success('Turma criada.')
    } catch (e) { setErr(e.message) } finally { setLoading(false) }
  }

  const submitIndependente = async () => {
    setErr('')
    setLoading(true)
    try {
      await profiles.saveAthlete(user.id, {
        position: quick.position, level: quick.level,
        days_per_week: Number(quick.daysPerWeek), minutes_per_day: Number(quick.minutesPerDay),
        available_days: quick.availableDays, objectives: quick.objectives,
        locations: ['Quadra'], equipment: ['Bola de voleibol'], partner_mode: 'sozinho',
        preferred_time: 'noite'
      })
      await finish('independente')
      nav('/app', { replace: true })
    } catch (e) { setErr(e.message) } finally { setLoading(false) }
  }

  const startAssistido = async () => {
    setLoading(true)
    try {
      await finish('assistido')
      nav('/app/questionario', { replace: true })
    } catch (e) { setErr(e.message) } finally { setLoading(false) }
  }

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); success('Código copiado.') }
    catch { toastError('Não foi possível copiar. Selecione e copie manualmente.') }
  }

  if (createdClass) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-3">
        <Card className="vp-card-pad text-center" style={{ maxWidth: 520, width: '100%' }}>
          <div className="vp-kpi-icon green mx-auto mb-3" style={{ width: 56, height: 56 }}><PartyPopper size={26} /></div>
          <h1 className="h4 mb-2">Turma criada com sucesso</h1>
          <p className="text-muted-2 small mb-4">Compartilhe este código com seus atletas. Eles solicitam a vinculação e você aprova.</p>
          <div className="vp-panel p-3 mb-3">
            <div className="vp-eyebrow mb-2">Código de convite</div>
            <div className="vp-display fs-2 vp-mono">{createdClass.invite_code}</div>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-vp-ghost flex-grow-1" onClick={() => copy(createdClass.invite_code)}><Copy size={15} className="me-2" /> Copiar</button>
            <button className="btn btn-vp flex-grow-1" onClick={() => nav('/app/professor/turmas', { replace: true })}>Ir para o painel <ArrowRight size={16} className="ms-1" /></button>
          </div>
        </Card>
      </div>
    )
  }

  if (joinResult) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-3">
        <Card className="vp-card-pad text-center" style={{ maxWidth: 480, width: '100%' }}>
          <div className="vp-kpi-icon green mx-auto mb-3" style={{ width: 56, height: 56 }}>
            {joinResult.status === 'ativo' ? <Check size={26} /> : <KeyRound size={26} />}
          </div>
          <h1 className="h4 mb-2">{joinResult.status === 'ativo' ? 'Vinculação ativa' : 'Solicitação enviada'}</h1>
          <p className="text-muted-2 small mb-0">
            {joinResult.status === 'ativo'
              ? `Você já faz parte da turma ${joinResult.class_name || ''}.`
              : `Aguardando aprovação do professor da turma ${joinResult.class_name || ''}. Você será avisado quando for aceito.`}
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-vh-100 p-3 p-md-5">
      <div className="mx-auto" style={{ maxWidth: 1000 }}>
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div className="vp-brand p-0">
            <span className="vp-brand-mark"><Trophy size={20} /></span>
            <span>
              <span className="vp-brand-name d-block">VOLLEY</span>
              <span className="vp-brand-sub d-block">PERFORMANCE</span>
            </span>
          </div>
          <Chip icon={ShieldCheck}>Conta: {profile?.email}</Chip>
        </div>

        {step === 'choose' && (
          <>
            <div className="text-center mb-4">
              <div className="vp-eyebrow mb-2">Primeiro acesso</div>
              <h1 className="vp-display fs-2 mb-2">Como você vai usar a plataforma?</h1>
              <p className="text-muted-2 mb-0">Escolha uma modalidade. Você poderá alterar depois nas configurações.</p>
            </div>
            <div className="row g-3 mb-4">
              {ACCOUNT_TYPES.map(t => {
                const Icon = ICONS[t.icon] || Users
                return (
                  <div className="col-md-6" key={t.id}>
                    <button type="button" onClick={() => setSelected(t.id)} aria-pressed={selected === t.id}
                      className={`vp-card p-4 w-100 text-start h-100 ${selected === t.id ? '' : 'vp-card-hover'}`}
                      style={{
                        borderColor: selected === t.id ? 'rgba(36,123,255,.75)' : undefined,
                        background: selected === t.id ? 'linear-gradient(160deg,rgba(36,123,255,.16),rgba(18,23,30,.98))' : undefined,
                        color: 'inherit'
                      }}>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="vp-feature-icon"><Icon size={21} /></div>
                        <span className={`vp-choice-check ${selected === t.id ? 'selected' : ''}`}
                          style={selected === t.id ? { background: 'var(--vp-blue)', borderColor: 'var(--vp-blue)', color: '#fff' } : {}}>
                          <Check size={13} strokeWidth={3} />
                        </span>
                      </div>
                      <div className="vp-eyebrow mb-1">{t.tagline}</div>
                      <h2 className="h5 mb-2">{t.name}</h2>
                      <p className="small text-muted-2 mb-3" style={{ lineHeight: 1.6 }}>{t.desc}</p>
                      <div className="d-flex flex-wrap gap-1">
                        {t.highlights.map(h => <Chip key={h}>{h}</Chip>)}
                      </div>
                    </button>
                  </div>
                )
              })}
            </div>
            <div className="d-flex justify-content-between align-items-center gap-3">
              <span className="small text-muted-2">Você pode alterar a modalidade depois em Configurações.</span>
              <button className="btn btn-vp btn-lg flex-shrink-0" disabled={!selected} onClick={handleContinue}>
                Continuar <ArrowRight size={17} className="ms-1" />
              </button>
            </div>
          </>
        )}

        {step !== 'choose' && (
          <Card className="vp-card-pad" style={{ maxWidth: 720, margin: '0 auto' }}>
            <button className="btn btn-sm btn-vp-ghost mb-3" onClick={() => { setStep('choose'); setErr('') }}>
              <ArrowLeft size={14} className="me-1" /> Voltar
            </button>

            {err && (
              <div className="vp-alert vp-alert-danger mb-3">
                <AlertTriangle size={17} className="mt-1 flex-shrink-0" /><div className="small">{err}</div>
              </div>
            )}

            {step === 'aluno' && (
              <>
                <h2 className="h4 mb-2">Entrar em uma turma</h2>
                <p className="text-muted-2 small mb-4">
                  Informe o código de convite que seu professor compartilhou. Sua vinculação será
                  enviada para aprovação — os treinos aparecem após o aceite.
                </p>
                <label className="form-label" htmlFor="invite">Código de convite</label>
                <div className="vp-input-icon mb-4">
                  <KeyRound size={16} />
                  <input id="invite" className="form-control vp-mono text-uppercase" style={{ letterSpacing: '.2em' }}
                    value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="ABC123" maxLength={8} />
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <button className="btn btn-vp flex-grow-1" disabled={loading} onClick={() => submitAluno(false)}>
                    {loading ? 'Enviando…' : 'Solicitar vinculação'}
                  </button>
                  <button className="btn btn-vp-ghost" disabled={loading} onClick={() => submitAluno(true)}>Não tenho código</button>
                </div>
                <div className="vp-alert vp-alert-info mt-4">
                  <div className="small">
                    O professor controla a estrutura dos treinos. Você executa, registra resultados e
                    recebe feedback — sem alterar unilateralmente o plano atribuído.
                  </div>
                </div>
              </>
            )}

            {step === 'professor' && (
              <>
                <h2 className="h4 mb-2">Criar sua primeira turma</h2>
                <p className="text-muted-2 small mb-4">
                  Uma turma gera um código de convite exclusivo. Você aprova cada atleta antes
                  que ele visualize os treinamentos.
                </p>
                <div className="mb-3">
                  <label className="form-label" htmlFor="cname">Nome da turma</label>
                  <input id="cname" className="form-control" value={klass.name}
                    onChange={e => setKlass({ ...klass, name: e.target.value })} placeholder="Ex.: Sub-17 — Masculino" />
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="clevel">Nível predominante</label>
                    <select id="clevel" className="form-select" value={klass.level}
                      onChange={e => setKlass({ ...klass, level: e.target.value })}>
                      {LEVELS.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="cdesc">Descrição (opcional)</label>
                    <input id="cdesc" className="form-control" value={klass.description}
                      onChange={e => setKlass({ ...klass, description: e.target.value })} placeholder="Objetivo do grupo" />
                  </div>
                </div>
                <button className="btn btn-vp w-100" disabled={loading} onClick={submitProfessor}>
                  {loading ? 'Criando…' : 'Criar turma e gerar código'}
                </button>
              </>
            )}

            {step === 'independente' && (
              <>
                <h2 className="h4 mb-2">Seu perfil de treino</h2>
                <p className="text-muted-2 small mb-4">
                  Esses dados personalizam a biblioteca e as sugestões. Você monta seus próprios treinos.
                </p>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="pos">Posição</label>
                    <select id="pos" className="form-select" value={quick.position}
                      onChange={e => setQuick({ ...quick, position: e.target.value })}>
                      {POSITIONS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="lvl">Nível</label>
                    <select id="lvl" className="form-select" value={quick.level}
                      onChange={e => setQuick({ ...quick, level: e.target.value })}>
                      {LEVELS.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label" htmlFor="dpw">Dias por semana</label>
                    <select id="dpw" className="form-select" value={quick.daysPerWeek}
                      onChange={e => setQuick({ ...quick, daysPerWeek: Number(e.target.value) })}>
                      {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label" htmlFor="mpd">Minutos por sessão</label>
                    <select id="mpd" className="form-select" value={quick.minutesPerDay}
                      onChange={e => setQuick({ ...quick, minutesPerDay: Number(e.target.value) })}>
                      {[30, 45, 60, 75, 90].map(n => <option key={n} value={n}>{n} min</option>)}
                    </select>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="form-label">Objetivos</label>
                  <div className="d-flex flex-wrap gap-2">
                    {OBJECTIVES.slice(0, 8).map(o => {
                      const on = quick.objectives.includes(o.id)
                      return (
                        <button key={o.id} type="button"
                          className={`btn btn-sm ${on ? 'btn-vp' : 'btn-vp-ghost'}`}
                          onClick={() => setQuick({
                            ...quick,
                            objectives: on ? quick.objectives.filter(x => x !== o.id) : [...quick.objectives, o.id]
                          })}>{o.name}</button>
                      )
                    })}
                  </div>
                </div>
                <button className="btn btn-vp w-100" disabled={loading} onClick={submitIndependente}>
                  {loading ? 'Salvando…' : 'Entrar na plataforma'}
                </button>
              </>
            )}

            {step === 'assistido' && (
              <>
                <h2 className="h4 mb-2">Treinador inteligente</h2>
                <p className="text-muted-2 small mb-4">
                  Um questionário em 5 etapas coleta posição, nível, disponibilidade, estrutura,
                  objetivos e condições de treino. O programa é gerado por regras sobre a
                  biblioteca oficial — sem exercícios inventados.
                </p>
                <ul className="list-unstyled d-grid gap-2 mb-4">
                  {[
                    'Ciclo de 4 a 6 semanas com semana de recuperação',
                    'Sessões que cabem no seu tempo real',
                    'Avaliações específicas para a sua posição',
                    'Adaptação a partir do RPE, dor e qualidade registrados'
                  ].map(t => (
                    <li key={t} className="d-flex gap-2 small text-muted-2">
                      <Check size={16} className="text-success flex-shrink-0 mt-1" />{t}
                    </li>
                  ))}
                </ul>
                <button className="btn btn-vp w-100 btn-lg" disabled={loading} onClick={startAssistido}>
                  {loading ? 'Preparando…' : 'Começar questionário'} <ArrowRight size={17} className="ms-1" />
                </button>
              </>
            )}
          </Card>
        )}
      </div>
    </div>
  )
}
