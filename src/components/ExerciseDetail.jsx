import { useState } from 'react'
import {
  Clock, Repeat, Signal, Target, Dumbbell, MapPin, AlertTriangle, Wrench,
  ShieldCheck, ArrowDown, ArrowUp, ListChecks, Activity, PlayCircle
} from 'lucide-react'
import { Modal, Chip, DataRow } from './ui.jsx'
import { categoryName, levelName, positionName } from '../data/categories.js'

const Section = ({ icon: Icon, title, children, tone }) => (
  <div className="mb-4">
    <div className="d-flex align-items-center gap-2 mb-2">
      {Icon && <Icon size={16} className={tone === 'danger' ? 'text-danger' : tone === 'green' ? 'text-success' : 'text-primary'} />}
      <h3 className="h6 mb-0">{title}</h3>
    </div>
    {children}
  </div>
)

export default function ExerciseDetail({ exercise, open, onClose, onStart, actionLabel = 'Iniciar exercício' }) {
  const [tab, setTab] = useState('execucao')
  if (!exercise) return null

  return (
    <Modal open={open} onClose={onClose} size="lg" title={exercise.name}
      subtitle={`${categoryName(exercise.category)} · ${levelName(exercise.level)}${exercise.is_official ? ' · Biblioteca oficial' : ' · Exercício personalizado'}`}
      icon={Dumbbell}
      footer={<>
        <button className="btn btn-vp-ghost" onClick={onClose}>Fechar</button>
        {onStart && <button className="btn btn-vp" onClick={() => onStart(exercise)}>{actionLabel}</button>}
      </>}>
      <div className="vp-ex-thumb mb-4" style={{ aspectRatio: '21/9' }}>
        <div className="text-center">
          <PlayCircle size={38} className="text-primary opacity-50" />
          <div className="small text-muted-2 mt-2">
            {exercise.media_url
              ? <a href={exercise.media_url} target="_blank" rel="noreferrer">Abrir vídeo demonstrativo</a>
              : 'Vídeo demonstrativo ainda não anexado — o conteúdo técnico abaixo é completo.'}
          </div>
        </div>
        <span className="vp-ex-num">{categoryName(exercise.category)}</span>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <div className="vp-panel p-2 px-3 h-100">
            <div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>Séries</div>
            <div className="fw-bold vp-mono">{exercise.sets || '—'}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="vp-panel p-2 px-3 h-100">
            <div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>Repetições</div>
            <div className="fw-bold" style={{ fontSize: '.9rem' }}>{exercise.reps || '—'}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="vp-panel p-2 px-3 h-100">
            <div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>Descanso</div>
            <div className="fw-bold" style={{ fontSize: '.9rem' }}>{exercise.rest || '—'}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="vp-panel p-2 px-3 h-100">
            <div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>Duração</div>
            <div className="fw-bold vp-mono">{exercise.duration || '—'} min</div>
          </div>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-1 mb-4">
        <Chip tone="blue">{levelName(exercise.level)}</Chip>
        {exercise.intensity && <Chip icon={Signal}>{exercise.intensity}</Chip>}
        {(exercise.positions || []).map(p => <Chip key={p}>{positionName(p)}</Chip>)}
        {(exercise.equipment || []).map(e => <Chip key={e} icon={Dumbbell}>{e}</Chip>)}
        {(exercise.locations || []).map(l => <Chip key={l} icon={MapPin}>{l}</Chip>)}
      </div>

      <ul className="nav nav-pills gap-2 mb-3">
        {[
          { id: 'execucao', label: 'Execução' },
          { id: 'erros', label: 'Erros e correções' },
          { id: 'progressao', label: 'Progressão e segurança' }
        ].map(t => (
          <li className="nav-item" key={t.id}>
            <button className={`btn btn-sm ${tab === t.id ? 'btn-vp' : 'btn-vp-ghost'}`} onClick={() => setTab(t.id)}>{t.label}</button>
          </li>
        ))}
      </ul>

      {tab === 'execucao' && (
        <>
          {exercise.objective && (
            <Section icon={Target} title="Objetivo">
              <p className="small text-muted-2 mb-3" style={{ lineHeight: 1.65 }}>{exercise.objective}</p>
              <div className="row g-2">
                {exercise.capacity && <div className="col-md-6"><div className="vp-panel p-2 px-3"><div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>Capacidade</div><div className="small">{exercise.capacity}</div></div></div>}
                {exercise.muscles && <div className="col-md-6"><div className="vp-panel p-2 px-3"><div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>Músculos / habilidades</div><div className="small">{exercise.muscles}</div></div></div>}
              </div>
            </Section>
          )}

          {exercise.start && (
            <Section icon={ListChecks} title="Posição inicial">
              <p className="small text-muted-2 mb-0" style={{ lineHeight: 1.65 }}>{exercise.start}</p>
            </Section>
          )}

          <Section icon={Activity} title="Execução passo a passo">
            <ol className="vp-step-list">
              {(exercise.steps || []).map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </Section>
        </>
      )}

      {tab === 'erros' && (
        <>
          <Section icon={AlertTriangle} title="Erros comuns" tone="danger">
            <ul className="mb-0 small text-muted-2 d-grid gap-2" style={{ paddingLeft: '1.1rem' }}>
              {(exercise.errors || []).map((e, i) => <li key={i} style={{ lineHeight: 1.6 }}>{e}</li>)}
            </ul>
          </Section>
          <Section icon={Wrench} title="Como corrigir" tone="green">
            <ul className="mb-0 small text-muted-2 d-grid gap-2" style={{ paddingLeft: '1.1rem' }}>
              {(exercise.corrections || []).map((e, i) => <li key={i} style={{ lineHeight: 1.6 }}>{e}</li>)}
            </ul>
          </Section>
        </>
      )}

      {tab === 'progressao' && (
        <>
          <div className="row g-3">
            <div className="col-md-6">
              <Section icon={ArrowDown} title="Variação mais fácil">
                <p className="small text-muted-2 mb-0" style={{ lineHeight: 1.65 }}>{exercise.easier || '—'}</p>
              </Section>
            </div>
            <div className="col-md-6">
              <Section icon={ArrowUp} title="Variação mais difícil">
                <p className="small text-muted-2 mb-0" style={{ lineHeight: 1.65 }}>{exercise.harder || '—'}</p>
              </Section>
            </div>
          </div>
          <Section icon={ShieldCheck} title="Cuidados de segurança" tone="danger">
            <div className="vp-alert vp-alert-warn">
              <AlertTriangle size={17} className="mt-1 flex-shrink-0" />
              <div className="small" style={{ lineHeight: 1.6 }}>{exercise.safety || 'Mantenha execução controlada e interrompa em caso de dor.'}</div>
            </div>
          </Section>
          <div className="vp-panel p-3">
            <DataRow label="Fonte / validação técnica" value={exercise.validated_by || exercise.source || 'Biblioteca oficial'} />
            <DataRow label="Dificuldade" value={levelName(exercise.level)} />
            <DataRow label="Tipo" value={exercise.is_official ? 'Oficial (somente leitura)' : 'Personalizado'} />
          </div>
        </>
      )}
    </Modal>
  )
}
