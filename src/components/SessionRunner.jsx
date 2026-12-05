import { useEffect, useMemo, useState } from 'react'
import {
  Check, ChevronDown, ChevronUp, Dumbbell, Clock, AlertTriangle,
  CheckCircle2, Info, Repeat, Save
} from 'lucide-react'
import { Modal, Chip, ProgressBar, Rating } from './ui.jsx'
import ExerciseDetail from './ExerciseDetail.jsx'
import { sessions as sessionsApi } from '../lib/api.js'
import { categoryName } from '../data/categories.js'
import { useToast } from './Toast.jsx'

export default function SessionRunner({ open, onClose, plan, session, week = 1, studentId, onComplete, readOnly = false }) {
  const { success, error } = useToast()
  const [done, setDone] = useState({})
  const [expanded, setExpanded] = useState(null)
  const [detail, setDetail] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ duration: plan?.minutesPerSession || 60, rpe: 6, quality: 4, pain: false, painNotes: '', notes: '' })
  const [records, setRecords] = useState({})

  useEffect(() => {
    if (!open) return
    setDone({}); setRecords({}); setExpanded(null)
    setForm({ duration: session?.duration || plan?.minutesPerSession || 60, rpe: 6, quality: 4, pain: false, painNotes: '', notes: '' })
  }, [open, session, plan])

  const items = useMemo(() => (session?.blocks || []).flatMap((b, bi) =>
    b.items.map((i, ii) => ({ ...i, blockTitle: b.title, blockType: b.type, key: `${b.type}-${bi}-${ii}` }))), [session])
  const total = items.length
  const completedCount = Object.values(done).filter(Boolean).length
  const pct = total ? (completedCount / total) * 100 : 0

  const toggle = (key) => setDone(d => ({ ...d, [key]: !d[key] }))
  const setRec = (key, patch) => setRecords(r => ({ ...r, [key]: { ...(r[key] || {}), ...patch } }))

  const submit = async () => {
    setSaving(true)
    try {
      await sessionsApi.log({
        planId: plan.id, dayIndex: session.dayIndex, week, studentId,
        status: 'concluida',
        durationMin: form.duration, rpe: form.rpe, quality: form.quality,
        pain: form.pain, painNotes: form.painNotes, notes: form.notes,
        records: items.map((it) => {
          const r = records[it.key] || {}
          return {
            exerciseDbId: it.exercise?.dbId,
            setsDone: r.setsDone, repsDone: r.repsDone, accuracy: r.accuracy,
            time: r.time, distance: r.distance, load: r.load,
            difficulty: r.difficulty, notes: r.notes
          }
        })
      })
      success('Sessão registrada. Seu histórico foi atualizado.')
      onComplete?.()
      onClose?.()
    } catch (e) {
      error(e.message)
    } finally { setSaving(false) }
  }

  if (!session) return null

  return (
    <>
      <Modal open={open} onClose={onClose} size="lg"
        title={session.title}
        subtitle={`Semana ${week} · ${session.duration} min · ${total} exercícios · RPE médio ${session.avgRpe}`}
        icon={Dumbbell}
        footer={readOnly ? <button className="btn btn-vp-ghost" onClick={onClose}>Fechar</button> : <>
          <button className="btn btn-vp-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-vp-green" onClick={submit} disabled={saving || completedCount === 0}>
            <Save size={16} className="me-2" />{saving ? 'Salvando…' : 'Concluir e registrar'}
          </button>
        </>}>
        {!readOnly && (
          <div className="mb-4">
            <ProgressBar value={pct} label="Progresso da sessão" right={`${completedCount}/${total}`} />
            <div className="small text-muted-2 mt-2">
              Marque cada exercício executado. Você pode registrar séries, repetições e dificuldade.
            </div>
          </div>
        )}

        {(session.blocks || []).map((block, bi) => (
          <div className="mb-4" key={block.title}>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div className="vp-eyebrow">{block.title}</div>
              <Chip>{block.items.length} itens</Chip>
            </div>
            <div className="d-grid gap-2">
              {block.items.map((it, ii) => {
                const k = `${block.type}-${bi}-${ii}`
                const isDone = !!done[k]
                const rec = records[k] || {}
                const ex = it.exercise
                return (
                  <div key={k} className="vp-panel" style={{ borderColor: isDone ? 'rgba(34,197,94,.35)' : undefined }}>
                    <div className="d-flex align-items-center gap-2 p-2 px-3">
                      {!readOnly && (
                        <button className={`btn btn-sm ${isDone ? 'btn-vp-green' : 'btn-vp-ghost'}`} style={{ width: 34, height: 34 }}
                          onClick={() => toggle(k)} aria-label={isDone ? 'Desmarcar' : 'Marcar como concluído'}>
                          {isDone ? <Check size={15} strokeWidth={3} /> : <Check size={15} className="opacity-25" />}
                        </button>
                      )}
                      <button className="btn p-0 text-start flex-grow-1" onClick={() => setDetail(ex)} style={{ color: 'inherit' }}>
                        <div className="small fw-semibold">{ex?.name || 'Exercício'}</div>
                        <div className="d-flex flex-wrap gap-2 text-muted-2" style={{ fontSize: '.72rem' }}>
                          <span>{ex ? categoryName(ex.category) : '—'}</span>
                          <span className="d-flex align-items-center gap-1"><Repeat size={11} /> {it.sets}×{it.reps}</span>
                          <span className="d-flex align-items-center gap-1"><Clock size={11} /> {it.estimatedMin} min</span>
                          <span>descanso {it.rest}</span>
                        </div>
                      </button>
                      {!readOnly && (
                        <button className="btn btn-sm btn-icon btn-vp-ghost" onClick={() => setExpanded(expanded === k ? null : k)} aria-label="Registrar execução">
                          {expanded === k ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      )}
                    </div>
                    {expanded === k && !readOnly && (
                      <div className="px-3 pb-3 pt-1" style={{ borderTop: '1px solid var(--vp-line)' }}>
                        <div className="row g-2 mt-2">
                          <div className="col-6 col-md-3">
                            <label className="form-label" style={{ fontSize: '.72rem' }}>Séries feitas</label>
                            <input type="number" min="0" className="form-control form-control-sm" value={rec.setsDone || ''}
                              onChange={e => setRec(k, { setsDone: e.target.value })} placeholder={String(it.sets)} />
                          </div>
                          <div className="col-6 col-md-3">
                            <label className="form-label" style={{ fontSize: '.72rem' }}>Repetições</label>
                            <input type="number" min="0" className="form-control form-control-sm" value={rec.repsDone || ''}
                              onChange={e => setRec(k, { repsDone: e.target.value })} />
                          </div>
                          <div className="col-6 col-md-3">
                            <label className="form-label" style={{ fontSize: '.72rem' }}>Acertos</label>
                            <input type="number" min="0" className="form-control form-control-sm" value={rec.accuracy || ''}
                              onChange={e => setRec(k, { accuracy: e.target.value })} />
                          </div>
                          <div className="col-6 col-md-3">
                            <label className="form-label" style={{ fontSize: '.72rem' }}>Dificuldade (1-5)</label>
                            <input type="number" min="1" max="5" className="form-control form-control-sm" value={rec.difficulty || ''}
                              onChange={e => setRec(k, { difficulty: e.target.value })} />
                          </div>
                          <div className="col-12">
                            <label className="form-label" style={{ fontSize: '.72rem' }}>Observação do exercício</label>
                            <input className="form-control form-control-sm" value={rec.notes || ''}
                              onChange={e => setRec(k, { notes: e.target.value })} placeholder="Ex.: consegui 8 de 10 no alvo" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}

        {!readOnly && (
          <div className="vp-card p-3 mt-2">
            <div className="vp-eyebrow mb-3">Como foi a sessão?</div>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="dur">Duração real (min)</label>
                <input id="dur" type="number" min="1" className="form-control" value={form.duration}
                  onChange={e => setForm({ ...form, duration: e.target.value })} />
              </div>
              <div className="col-md-6">
                <Rating label="Qualidade da execução" value={form.quality} onChange={v => setForm({ ...form, quality: v })} />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="rpe">Esforço percebido (RPE 1-10): <b>{form.rpe}</b></label>
                <input id="rpe" type="range" min="1" max="10" step="1" className="form-range" value={form.rpe}
                  onChange={e => setForm({ ...form, rpe: Number(e.target.value) })} />
                <div className="d-flex justify-content-between text-muted-2" style={{ fontSize: '.68rem' }}>
                  <span>Muito leve</span><span>Moderado</span><span>Máximo</span>
                </div>
              </div>
              <div className="col-12">
                <div className="form-check">
                  <input className="form-check-input" type="checkbox" id="pain" checked={form.pain}
                    onChange={e => setForm({ ...form, pain: e.target.checked })} />
                  <label className="form-check-label small" htmlFor="pain">Senti dor ou desconforto durante o treino</label>
                </div>
                {form.pain && (
                  <div className="mt-2">
                    <textarea className="form-control form-control-sm" rows={2} value={form.painNotes}
                      onChange={e => setForm({ ...form, painNotes: e.target.value })}
                      placeholder="Onde e em que momento? Essa informação é privada e ajusta o próximo ciclo." />
                    <div className="form-text d-flex align-items-center gap-1 mt-1">
                      <Info size={12} /> Este campo é visível apenas para você e administradores.
                    </div>
                  </div>
                )}
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="notes">Observações gerais</label>
                <textarea id="notes" className="form-control" rows={2} value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  placeholder="Sensações, dificuldades, o que melhorar na próxima sessão…" />
              </div>
            </div>
            {completedCount < total && (
              <div className="vp-alert vp-alert-warn mt-3">
                <AlertTriangle size={16} className="mt-1 flex-shrink-0" />
                <div className="small">{total - completedCount} exercício(s) não marcado(s). Você pode registrar mesmo assim — a adesão será calculada pelo que foi concluído.</div>
              </div>
            )}
          </div>
        )}

        {readOnly && (
          <div className="vp-alert vp-alert-info">
            <CheckCircle2 size={16} className="mt-1 flex-shrink-0" />
            <div className="small">Visualização do treino atribuído. Somente o professor altera a estrutura deste plano.</div>
          </div>
        )}
      </Modal>

      <ExerciseDetail exercise={detail} open={!!detail} onClose={() => setDetail(null)} />
    </>
  )
}
