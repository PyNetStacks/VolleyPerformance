import { Clock, Repeat, Signal, PlayCircle, Image as ImageIcon, ShieldCheck } from 'lucide-react'
import { Chip } from './ui.jsx'
import { categoryName, levelName } from '../data/categories.js'

const LEVEL_TONE = { iniciante: 'green', intermediario: 'blue', avancado: 'amber' }

export default function ExerciseCard({ exercise, onClick, compact }) {
  if (!exercise) return null
  return (
    <button type="button" onClick={onClick}
      className="vp-card vp-card-hover w-100 text-start p-0 overflow-hidden"
      style={{ color: 'inherit', background: 'linear-gradient(168deg,rgba(27,33,43,.92),rgba(18,23,30,.96))' }}>
      <div className="vp-ex-thumb" style={{ borderRadius: 0, border: 0, borderBottom: '1px solid var(--vp-line)' }}>
        <span className="vp-ex-num">{categoryName(exercise.category)}</span>
        <div className="text-center px-3">
          {exercise.media_url
            ? <ImageIcon size={26} className="text-primary opacity-75" />
            : <PlayCircle size={30} className="text-primary opacity-50" />}
          <div className="text-muted-2 mt-1" style={{ fontSize: '.65rem' }}>
            {exercise.media_url ? 'Mídia demonstrativa' : 'Demonstração em vídeo não anexada'}
          </div>
        </div>
        {exercise.is_official && (
          <span className="position-absolute" style={{ top: '.5rem', right: '.55rem' }}>
            <ShieldCheck size={15} className="text-primary opacity-75" />
          </span>
        )}
      </div>
      <div className="p-3">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <h3 className="h6 mb-0" style={{ lineHeight: 1.35 }}>{exercise.name}</h3>
          <Chip tone={LEVEL_TONE[exercise.level]}>{levelName(exercise.level)}</Chip>
        </div>
        {!compact && (
          <p className="small text-muted-2 vp-clamp-2 mb-2" style={{ lineHeight: 1.5 }}>{exercise.objective}</p>
        )}
        <div className="d-flex flex-wrap gap-3 text-muted-2" style={{ fontSize: '.74rem' }}>
          {exercise.sets && <span className="d-flex align-items-center gap-1"><Repeat size={12} /> {exercise.sets}×{exercise.reps || '—'}</span>}
          {exercise.duration && <span className="d-flex align-items-center gap-1"><Clock size={12} /> {exercise.duration} min</span>}
          {exercise.intensity && <span className="d-flex align-items-center gap-1"><Signal size={12} /> {String(exercise.intensity).replace(/\s*\(.*\)/, '')}</span>}
        </div>
      </div>
    </button>
  )
}
