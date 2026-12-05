// Categorias oficiais da biblioteca. A ordem é usada nos filtros e no gerador.
export const CATEGORIES = [
  { id: 'tecnica', name: 'Técnica de voleibol', group: 'Técnico', color: '#247BFF', icon: 'Target' },
  { id: 'levantamento', name: 'Levantamento', group: 'Técnico', color: '#247BFF', icon: 'Hand' },
  { id: 'recepcao', name: 'Recepção', group: 'Técnico', color: '#247BFF', icon: 'Shield' },
  { id: 'ataque', name: 'Ataque', group: 'Técnico', color: '#247BFF', icon: 'Zap' },
  { id: 'bloqueio', name: 'Bloqueio', group: 'Técnico', color: '#247BFF', icon: 'Grid2x2' },
  { id: 'defesa', name: 'Defesa', group: 'Técnico', color: '#247BFF', icon: 'ShieldCheck' },
  { id: 'saque', name: 'Saque', group: 'Técnico', color: '#247BFF', icon: 'Send' },
  { id: 'forca', name: 'Força', group: 'Físico', color: '#22C55E', icon: 'Dumbbell' },
  { id: 'resistencia', name: 'Resistência', group: 'Físico', color: '#22C55E', icon: 'Activity' },
  { id: 'velocidade', name: 'Velocidade', group: 'Físico', color: '#22C55E', icon: 'Gauge' },
  { id: 'agilidade', name: 'Agilidade', group: 'Físico', color: '#22C55E', icon: 'Footprints' },
  { id: 'impulsao', name: 'Impulsão', group: 'Físico', color: '#22C55E', icon: 'ArrowUpFromLine' },
  { id: 'mobilidade', name: 'Mobilidade', group: 'Prevenção', color: '#F5A524', icon: 'Move3d' },
  { id: 'coordenacao', name: 'Coordenação motora', group: 'Prevenção', color: '#F5A524', icon: 'Brain' },
  { id: 'condicionamento', name: 'Condicionamento físico', group: 'Físico', color: '#22C55E', icon: 'HeartPulse' },
  { id: 'mental', name: 'Preparação mental', group: 'Mental', color: '#A78BFA', icon: 'BrainCircuit' },
  { id: 'visao-de-jogo', name: 'Visão de jogo', group: 'Tático', color: '#38BDF8', icon: 'Eye' },
  { id: 'recuperacao', name: 'Recuperação', group: 'Prevenção', color: '#F5A524', icon: 'Moon' }
]

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]))
export const categoryName = (id) => CATEGORY_MAP[id]?.name || id

export const POSITIONS = [
  { id: 'levantador', name: 'Levantador', short: 'LEV' },
  { id: 'oposto', name: 'Oposto', short: 'OPO' },
  { id: 'ponteiro', name: 'Ponteiro', short: 'PON' },
  { id: 'central', name: 'Central', short: 'CEN' },
  { id: 'libero', name: 'Líbero', short: 'LIB' },
  { id: 'universal', name: 'Universal', short: 'UNI' }
]
export const positionName = (id) => POSITIONS.find(p => p.id === id)?.name || 'Universal'

export const LEVELS = [
  { id: 'iniciante', name: 'Iniciante', desc: 'Aprendendo os fundamentos e a mecânica básica.' },
  { id: 'intermediario', name: 'Intermediário', desc: 'Executa os fundamentos com consistência em treino.' },
  { id: 'avancado', name: 'Avançado', desc: 'Alta consistência, joga em ritmo competitivo.' }
]
export const levelName = (id) => LEVELS.find(l => l.id === id)?.name || 'Intermediário'

export const EQUIPMENT = [
  'Bola de voleibol', 'Elásticos', 'Halteres', 'Cones', 'Colchonete',
  'Caixa ou banco de treino', 'Rede', 'Parede', 'Escada de agilidade', 'Nenhum equipamento adicional'
]

export const LOCATIONS = [
  'Quadra', 'Academia convencional', 'Academia ao ar livre', 'Pista de corrida',
  'Casa', 'Praia', 'Outros'
]

export const OBJECTIVES = [
  { id: 'tecnica', name: 'Melhorar técnica' },
  { id: 'precisao', name: 'Melhorar precisão' },
  { id: 'forca', name: 'Aumentar força' },
  { id: 'resistencia', name: 'Melhorar resistência' },
  { id: 'velocidade', name: 'Aumentar velocidade' },
  { id: 'agilidade', name: 'Melhorar agilidade' },
  { id: 'impulsao', name: 'Melhorar impulsão' },
  { id: 'mobilidade', name: 'Melhorar mobilidade' },
  { id: 'visao', name: 'Melhorar visão de jogo' },
  { id: 'posicionamento', name: 'Melhorar posicionamento' },
  { id: 'decisao', name: 'Melhorar tomada de decisão' },
  { id: 'peneiras', name: 'Preparação para peneiras' },
  { id: 'competicoes', name: 'Preparação para competições' },
  { id: 'completo', name: 'Desenvolvimento completo' }
]
export const objectiveName = (id) => OBJECTIVES.find(o => o.id === id)?.name || id

export const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export const WEEKDAYS_LONG = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

export const ACCOUNT_TYPES = [
  {
    id: 'aluno',
    name: 'Aluno vinculado',
    tagline: 'Treino guiado pelo seu professor',
    desc: 'Você tem um professor ou treinador. Entre com o código da turma, receba os treinos e registre suas atividades.',
    icon: 'Users',
    highlights: ['Treinos definidos pelo professor', 'Registro de execução', 'Feedback direto do treinador']
  },
  {
    id: 'professor',
    name: 'Professor / Treinador',
    tagline: 'Gerencie atletas e turmas',
    desc: 'Crie turmas, convide alunos, monte treinos, acompanhe avaliações e a evolução de cada atleta.',
    icon: 'ClipboardList',
    highlights: ['Turmas e códigos de convite', 'Construtor de treinos', 'Painel individual por atleta']
  },
  {
    id: 'independente',
    name: 'Atleta independente',
    tagline: 'Monte sua própria rotina',
    desc: 'Liberdade total para criar exercícios, organizar treinos, definir cronogramas e acompanhar seu histórico.',
    icon: 'Dumbbell',
    highlights: ['Biblioteca completa', 'Treinos próprios', 'Cronograma semanal']
  },
  {
    id: 'assistido',
    name: 'Treinador inteligente',
    tagline: 'Plano gerado para o seu perfil',
    desc: 'Responda um questionário e receba um programa periodizado, específico para sua posição, nível e objetivos.',
    icon: 'Sparkles',
    highlights: ['Questionário guiado', 'Programa por posição', 'Adaptação por desempenho']
  }
]
export const accountTypeName = (id) => ACCOUNT_TYPES.find(t => t.id === id)?.name || 'Atleta'
