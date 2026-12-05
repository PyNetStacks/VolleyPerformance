import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  User, Save, ShieldCheck, GraduationCap, Users, MessageSquare, Info, Lock,
  MapPin, Dumbbell, Target, Activity
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { profiles, classes, feedback as feedbackApi } from '../lib/api.js'
import { POSITIONS, LEVELS, OBJECTIVES, EQUIPMENT, LOCATIONS, WEEKDAYS, accountTypeName, objectiveName, positionName, levelName } from '../data/categories.js'
import { Card, PageHeader, Avatar, Chip, SectionTitle, Loader, DataRow, Modal } from '../components/ui.jsx'
import { useToast } from '../components/Toast.jsx'
import { fmtDate } from '../lib/metrics.js'

export default function Profile() {
  const { user, profile, reload, setProfile } = useAuth()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ first_name: '', last_name: '' })
  const [ath, setAth] = useState({
    position: 'universal', level: 'intermediario', height_cm: '', experience: 'menos-1',
    competitive: 'nao', days_per_week: 3, minutes_per_day: 60, available_days: [1, 3, 5],
    preferred_time: 'noite', partner_mode: 'sozinho', locations: ['Quadra'],
    equipment: ['Bola de voleibol'], objectives: ['completo'], limitations: '', pain_notes: '',
    has_coach: false
  })
  const [teacherForm, setTeacherForm] = useState({ bio: '', certification: '', specialties: '' })
  const [memberships, setMemberships] = useState([])
  const [feedback, setFeedback] = useState([])
  const [painOpen, setPainOpen] = useState(false)

  useEffect(() => {
    (async () => {
      if (!profile) return
      setForm({ first_name: profile.first_name || '', last_name: profile.last_name || '' })
      const [a, t, m, f] = await Promise.all([
        profiles.athlete(user.id),
        profiles.teacher(user.id),
        classes.myMemberships(),
        feedbackApi.listFor(user.id)
      ])
      if (a) setAth({
        position: a.position || 'universal', level: a.level || 'intermediario',
        height_cm: a.height_cm || '', experience: a.experience || 'menos-1', competitive: a.competitive || 'nao',
        days_per_week: a.days_per_week || 3, minutes_per_day: a.minutes_per_day || 60,
        available_days: a.available_days || [1, 3, 5], preferred_time: a.preferred_time || 'noite',
        partner_mode: a.partner_mode || 'sozinho', locations: a.locations || ['Quadra'],
        equipment: a.equipment || ['Bola de voleibol'], objectives: a.objectives || ['completo'],
        limitations: a.limitations || '', pain_notes: a.pain_notes || '', has_coach: !!a.has_coach
      })
      if (t) setTeacherForm({ bio: t.bio || '', certification: t.certification || '', specialties: (t.specialties || []).join(', ') })
      setMemberships(m)
      setFeedback(f)
      setLoading(false)
    })()
  }, [profile, user])

  const isAthlete = ['aluno', 'independente', 'assistido'].includes(profile?.account_type)
  const isTeacher = profile?.account_type === 'professor' || profile?.role === 'admin'

  const toggle = (key, val) => setAth(a => ({ ...a, [key]: a[key].includes(val) ? a[key].filter(x => x !== val) : [...a[key], val] }))

  const savePersonal = async () => {
    if (!form.first_name.trim()) { error('O nome não pode ficar vazio.'); return }
    setSaving(true)
    try {
      const p = await profiles.update(user.id, { first_name: form.first_name.trim(), last_name: form.last_name.trim() })
      setProfile(p)
      success('Dados pessoais atualizados.')
    } catch (e) { error(e.message) } finally { setSaving(false) }
  }

  const saveAthlete = async () => {
    setSaving(true)
    try {
      await profiles.saveAthlete(user.id, {
        ...ath,
        height_cm: ath.height_cm ? Number(ath.height_cm) : null,
        days_per_week: Number(ath.days_per_week), minutes_per_day: Number(ath.minutes_per_day)
      })
      success('Perfil esportivo atualizado. Ele será usado nos próximos planos.')
      await reload()
    } catch (e) { error(e.message) } finally { setSaving(false) }
  }

  const saveTeacher = async () => {
    setSaving(true)
    try {
      await profiles.saveTeacher(user.id, {
        bio: teacherForm.bio, certification: teacherForm.certification,
        specialties: teacherForm.specialties.split(',').map(s => s.trim()).filter(Boolean)
      })
      success('Perfil de professor atualizado.')
    } catch (e) { error(e.message) } finally { setSaving(false) }
  }

  if (loading) return <Loader label="Carregando seu perfil…" />

  return (
    <>
      <PageHeader eyebrow="Perfil" title="Seus dados" subtitle="Informações usadas para personalizar treinos, metas e recomendações." icon={User} />

      <div className="row g-3">
        <div className="col-lg-4">
          <Card className="vp-card-pad mb-3">
            <div className="d-flex align-items-center gap-3 mb-3">
              <Avatar profile={profile} size="lg" />
              <div>
                <div className="h6 mb-1">{profile.first_name} {profile.last_name}</div>
                <div className="small text-muted-2">{profile.email}</div>
                <div className="mt-2 d-flex flex-wrap gap-1">
                  <Chip tone="blue">{accountTypeName(profile.account_type)}</Chip>
                  {profile.role === 'admin' && <Chip tone="amber" icon={ShieldCheck}>Admin</Chip>}
                </div>
              </div>
            </div>
            <div className="row g-2">
              <div className="col-6">
                <label className="form-label" htmlFor="fn">Nome</label>
                <input id="fn" className="form-control" value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} />
              </div>
              <div className="col-6">
                <label className="form-label" htmlFor="ln">Sobrenome</label>
                <input id="ln" className="form-control" value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} />
              </div>
            </div>
            <div className="mt-2">
              <label className="form-label">E-mail</label>
              <input className="form-control" value={profile.email || ''} disabled />
              <div className="form-text">Para alterar o e-mail, use as configurações da conta.</div>
            </div>
            <button className="btn btn-vp w-100 mt-3" onClick={savePersonal} disabled={saving}>
              <Save size={16} className="me-2" />Salvar dados pessoais
            </button>
          </Card>

          <Card className="vp-card-pad">
            <SectionTitle title="Vínculos" subtitle={profile.account_type === 'aluno' ? 'Suas turmas e professores' : 'Turmas que você conduz'} />
            {profile.account_type === 'aluno' ? (
              memberships.length === 0 ? (
                <div className="small text-muted-2">Nenhuma turma vinculada. Use o código do seu professor na tela de vinculação.</div>
              ) : memberships.map(m => (
                <div className="vp-panel p-3 mb-2" key={m.id}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <div className="small fw-semibold">{m.class?.name}</div>
                      <div className="text-muted-2" style={{ fontSize: '.72rem' }}>
                        Prof. {m.teacher?.first_name || '—'} {m.teacher?.last_name || ''}
                      </div>
                    </div>
                    <Chip tone={m.status === 'ativo' ? 'green' : m.status === 'pendente' ? 'amber' : ''}>{m.status}</Chip>
                  </div>
                  {m.status === 'pendente' && <div className="small text-muted-2 mt-2">Aguardando aprovação do professor.</div>}
                </div>
              ))
            ) : (
              <Link to="/app/professor/turmas" className="btn btn-vp-ghost btn-sm w-100">Gerenciar turmas e códigos</Link>
            )}
            {profile.account_type === 'aluno' && (
              <div className="d-flex gap-2 mt-2">
                <Link to="/onboarding" className="btn btn-vp-ghost btn-sm w-100">Informar novo código</Link>
              </div>
            )}
          </Card>
        </div>

        <div className="col-lg-8">
          {isAthlete && (
            <Card className="vp-card-pad mb-3">
              <SectionTitle title="Perfil esportivo" subtitle="Esses dados alimentam o gerador de programas e a biblioteca" />
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Posição</label>
                  <select className="form-select" value={ath.position} onChange={e => setAth({ ...ath, position: e.target.value })}>
                    {POSITIONS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Nível</label>
                  <select className="form-select" value={ath.level} onChange={e => setAth({ ...ath, level: e.target.value })}>
                    {LEVELS.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Altura (cm)</label>
                  <input type="number" className="form-control" value={ath.height_cm} onChange={e => setAth({ ...ath, height_cm: e.target.value })} placeholder="Opcional" />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Tempo de prática</label>
                  <select className="form-select" value={ath.experience} onChange={e => setAth({ ...ath, experience: e.target.value })}>
                    <option value="menos-1">Menos de 1 ano</option>
                    <option value="1-3">1 a 3 anos</option>
                    <option value="3-5">3 a 5 anos</option>
                    <option value="5-10">5 a 10 anos</option>
                    <option value="10+">Mais de 10 anos</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Experiência competitiva</label>
                  <select className="form-select" value={ath.competitive} onChange={e => setAth({ ...ath, competitive: e.target.value })}>
                    <option value="nao">Nenhuma</option>
                    <option value="escolar">Escolar / amador</option>
                    <option value="federado">Federado</option>
                    <option value="nacional">Nacional / internacional</option>
                  </select>
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label">Dias/semana</label>
                  <select className="form-select" value={ath.days_per_week} onChange={e => setAth({ ...ath, days_per_week: Number(e.target.value) })}>
                    {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label">Minutos/sessão</label>
                  <select className="form-select" value={ath.minutes_per_day} onChange={e => setAth({ ...ath, minutes_per_day: Number(e.target.value) })}>
                    {[30, 45, 60, 75, 90, 120].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Horário preferido</label>
                  <select className="form-select" value={ath.preferred_time} onChange={e => setAth({ ...ath, preferred_time: e.target.value })}>
                    <option value="manha">Manhã</option><option value="tarde">Tarde</option><option value="noite">Noite</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label">Dias disponíveis</label>
                  <div className="d-flex flex-wrap gap-2">
                    {WEEKDAYS.map((d, i) => (
                      <button key={i} type="button" className={`btn btn-sm ${ath.available_days.includes(i) ? 'btn-vp' : 'btn-vp-ghost'}`}
                        onClick={() => toggle('available_days', i)}>{d}</button>
                    ))}
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label">Onde você treina</label>
                  <div className="d-flex flex-wrap gap-2">
                    {LOCATIONS.map(l => (
                      <button key={l} type="button" className={`btn btn-sm ${ath.locations.includes(l) ? 'btn-vp' : 'btn-vp-ghost'}`}
                        onClick={() => toggle('locations', l)}><MapPin size={12} className="me-1" />{l}</button>
                    ))}
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label">Equipamentos disponíveis</label>
                  <div className="d-flex flex-wrap gap-2">
                    {EQUIPMENT.map(eq => (
                      <button key={eq} type="button" className={`btn btn-sm ${ath.equipment.includes(eq) ? 'btn-vp' : 'btn-vp-ghost'}`}
                        onClick={() => toggle('equipment', eq)}>{eq}</button>
                    ))}
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label">Objetivos</label>
                  <div className="d-flex flex-wrap gap-2">
                    {OBJECTIVES.map(o => (
                      <button key={o.id} type="button" className={`btn btn-sm ${ath.objectives.includes(o.id) ? 'btn-vp' : 'btn-vp-ghost'}`}
                        onClick={() => toggle('objectives', o.id)}>{o.name}</button>
                    ))}
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Limitações físicas (opcional)</label>
                  <textarea className="form-control" rows={2} value={ath.limitations} onChange={e => setAth({ ...ath, limitations: e.target.value })}
                    placeholder="Ex.: mobilidade limitada de tornozelo" />
                </div>
                <div className="col-md-6">
                  <label className="form-label d-flex align-items-center gap-1"><Lock size={13} /> Dor ou lesão atual (privado)</label>
                  <textarea className="form-control" rows={2} value={ath.pain_notes} onChange={e => setAth({ ...ath, pain_notes: e.target.value })}
                    placeholder="Visível apenas para você" />
                  <div className="form-text">Usado apenas para adaptar o treino com segurança. Professores não veem este campo.</div>
                </div>
              </div>
              <button className="btn btn-vp mt-3" onClick={saveAthlete} disabled={saving}>
                <Save size={16} className="me-2" />Salvar perfil esportivo
              </button>
            </Card>
          )}

          {isTeacher && (
            <Card className="vp-card-pad mb-3">
              <SectionTitle title="Perfil de professor" subtitle="Aparece para alunos vinculados" />
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label">Bio</label>
                  <textarea className="form-control" rows={3} value={teacherForm.bio} onChange={e => setTeacherForm({ ...teacherForm, bio: e.target.value })}
                    placeholder="Formação, experiência com categorias, filosofia de treino…" />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Certificação</label>
                  <input className="form-control" value={teacherForm.certification} onChange={e => setTeacherForm({ ...teacherForm, certification: e.target.value })} placeholder="Ex.: CREF, curso técnico" />
                  <label className="form-label mt-3">Especialidades</label>
                  <input className="form-control" value={teacherForm.specialties} onChange={e => setTeacherForm({ ...teacherForm, specialties: e.target.value })} placeholder="Base, juvenil, levantadores" />
                  <div className="form-text">Separe por vírgulas.</div>
                </div>
              </div>
              <button className="btn btn-vp mt-3" onClick={saveTeacher} disabled={saving}>
                <Save size={16} className="me-2" />Salvar perfil de professor
              </button>
            </Card>
          )}

          <Card className="vp-card-pad">
            <SectionTitle title="Feedbacks recebidos" subtitle={feedback.length ? `${feedback.length} mensagem(ns)` : 'Nenhum feedback ainda'} />
            {feedback.length === 0 && (
              <div className="small text-muted-2">Seu professor pode enviar observações após acompanhar seus registros de treino.</div>
            )}
            {feedback.map(f => (
              <div className="p-3 rounded-3 mb-2" key={f.id} style={{ background: 'rgba(255,255,255,.025)', border: '1px solid var(--vp-line)' }}>
                <div className="d-flex justify-content-between mb-1">
                  <span className="small fw-semibold">{f.teacher?.first_name || 'Treinador'} {f.teacher?.last_name || ''}</span>
                  <span className="text-muted-2" style={{ fontSize: '.68rem' }}>{fmtDate(f.created_at)}</span>
                </div>
                <div className="small text-muted-2" style={{ lineHeight: 1.6 }}>{f.message}</div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </>
  )
}
