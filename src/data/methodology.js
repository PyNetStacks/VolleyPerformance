// ============================================================
// METODOLOGIA POR POSIÇÃO
// Define prioridades de conteúdo, capacidades-chave, avaliações
// específicas e observações técnicas usadas pelo gerador de planos.
// ============================================================

export const POSITION_METHODOLOGY = {
  levantador: {
    title: 'Levantador — o cérebro do sistema',
    summary:
      'O levantador precisa de precisão de contato, deslocamento eficiente e leitura constante do bloqueio. O treino combina volume técnico de qualidade com estabilidade de tronco e reação curta.',
    focus: { levantamento: 3.0, tecnica: 2.2, 'visao-de-jogo': 2.4, coordenacao: 1.7, agilidade: 1.5, forca: 1.3, mobilidade: 1.1, impulsao: 1.0, defesa: 1.0, recuperacao: 1.0 },
    capacities: ['Precisão de levantamento', 'Levantamento de frente e de costas', 'Distribuição de jogo', 'Deslocamento até a bola', 'Posicionamento', 'Leitura de bloqueio', 'Tomada de decisão', 'Velocidade de reação', 'Coordenação', 'Força e estabilidade'],
    keyTests: ['precisao-levantamento', 'deslocamento-4m', 'reacao-visual'],
    notes: [
      'Volume alto de contatos, sempre com alvo e critério de qualidade — nunca "levantar por levantar".',
      'Treine a distribuição com o mesmo gesto para todas as opções: o bloqueio não deve ler a escolha.',
      'Inclua trabalho de força de tronco, pois a estabilidade sustenta a precisão no contato.'
    ]
  },
  oposto: {
    title: 'Oposto — potência e transição',
    summary:
      'O oposto concentra o maior volume de ataques e saques. O plano equilibra potência, repetição de salto e transição defesa-ataque, com atenção à recuperação do ombro.',
    focus: { ataque: 3.0, saque: 2.3, impulsao: 2.2, forca: 1.8, bloqueio: 1.5, transicao: 1.0, resistencia: 1.4, defesa: 1.0, mobilidade: 1.0, recuperacao: 1.2 },
    capacities: ['Ataque', 'Saque', 'Bloqueio', 'Transição', 'Impulsão', 'Força', 'Resistência'],
    keyTests: ['altura-salto', 'precisao-ataque', 'saque-alvo'],
    notes: [
      'Controle o volume total de saltos: potência cai com fadiga e o risco de lesão sobe.',
      'Ataque e saque no mesmo dia apenas com volume moderado; separe as sessões mais intensas.',
      'Trabalhe a transição (defesa → aproximação → ataque) como bloco específico, não como improviso.'
    ]
  },
  ponteiro: {
    title: 'Ponteiro — equilíbrio técnico e volume',
    summary:
      'O ponteiro acumula recepção, ataque, defesa e saque. O plano prioriza consistência técnica sob fadiga e construção física para sustentar volume.',
    focus: { recepcao: 2.6, ataque: 2.4, defesa: 1.9, saque: 1.8, impulsao: 1.7, forca: 1.6, resistencia: 1.5, mobilidade: 1.1, tecnica: 1.4, recuperacao: 1.0 },
    capacities: ['Recepção', 'Ataque', 'Passada de ataque', 'Impulsão', 'Defesa', 'Saque', 'Resistência', 'Estabilidade'],
    keyTests: ['recepcao-alvo', 'altura-salto', 'resistencia-rally'],
    notes: [
      'Recepção vem antes de ataque no mesmo dia: a qualidade do passe define o ritmo do jogo.',
      'Inclua séries de recepção com fadiga leve para simular fim de set.',
      'Fortaleça ombro e core para sustentar o volume de ataques da temporada.'
    ]
  },
  central: {
    title: 'Central — velocidade e tempo de salto',
    summary:
      'O central joga em janelas curtas e explosivas. O foco é tempo de salto, deslocamento lateral de bloqueio, ataque de primeiro tempo e reação.',
    focus: { bloqueio: 3.2, impulsao: 2.4, agilidade: 2.0, velocidade: 1.6, forca: 1.7, ataque: 1.9, mobilidade: 1.2, coordenacao: 1.2, recuperacao: 1.0 },
    capacities: ['Bloqueio', 'Deslocamento lateral', 'Tempo de salto', 'Ataque de primeiro tempo', 'Velocidade de reação', 'Impulsão'],
    keyTests: ['tempo-bloqueio', 'altura-salto', 'deslocamento-lateral'],
    notes: [
      'Bloqueio é decisão antes de ser salto: treine leitura e tempo, não apenas altura.',
      'Deslocamento lateral de bloqueio deve ser curto, com parada clara antes do salto.',
      'Volume de saltos do central é o mais alto do time: periodize a recuperação.'
    ]
  },
  libero: {
    title: 'Líbero — leitura, reação e controle',
    summary:
      'O líbero sustenta o sistema defensivo. O plano é dominado por recepção, defesa, deslocamento e leitura, com força de pernas e estabilidade.',
    focus: { recepcao: 3.2, defesa: 3.0, agilidade: 2.3, velocidade: 1.7, coordenacao: 1.5, 'visao-de-jogo': 1.8, forca: 1.4, mobilidade: 1.2, resistencia: 1.2, recuperacao: 1.1 },
    capacities: ['Recepção', 'Defesa', 'Velocidade de reação', 'Deslocamento lateral', 'Controle corporal', 'Posicionamento', 'Leitura de ataque'],
    keyTests: ['recepcao-alvo', 'defesa-reacao', 'deslocamento-lateral'],
    notes: [
      'Leitura antes da bola: observe ombro, braço e bloqueio para antecipar a direção.',
      'Volume alto de contatos baixos exige força de pernas consistente durante a semana.',
      'Treine a comunicação: o líbero organiza a defesa e precisa de voz ativa.'
    ]
  },
  universal: {
    title: 'Universal — base completa e adaptável',
    summary:
      'O atleta universal precisa de fundamentos equilibrados e capacidade de assumir funções diferentes. O plano distribui estímulos técnicos e físicos sem especializar cedo demais.',
    focus: { tecnica: 2.0, recepcao: 1.5, ataque: 1.5, defesa: 1.4, levantamento: 1.3, saque: 1.3, bloqueio: 1.2, forca: 1.5, impulsao: 1.3, agilidade: 1.3, mobilidade: 1.2, coordenacao: 1.3, 'visao-de-jogo': 1.2, recuperacao: 1.0 },
    capacities: ['Fundamentos equilibrados', 'Adaptação de função', 'Leitura de jogo', 'Base física geral'],
    keyTests: ['controle-bola', 'altura-salto', 'deslocamento-4m'],
    notes: [
      'Alterne os fundamentos ao longo da semana para evitar monotonia e especialização precoce.',
      'Inclua tarefas de decisão para desenvolver leitura de jogo desde o início.',
      'A base física geral sustenta qualquer especialização futura.'
    ]
  }
}

// Metas de objetivo → categorias favorecidas
export const OBJECTIVE_WEIGHTS = {
  tecnica: { tecnica: 1.8, levantamento: 1.2, recepcao: 1.2, ataque: 1.1, defesa: 1.1 },
  precisao: { tecnica: 1.4, levantamento: 1.4, recepcao: 1.4, saque: 1.5, ataque: 1.2 },
  forca: { forca: 2.2 },
  resistencia: { resistencia: 2.0, condicionamento: 1.4 },
  velocidade: { velocidade: 1.9, agilidade: 1.5 },
  agilidade: { agilidade: 2.0, velocidade: 1.2 },
  impulsao: { impulsao: 2.2, forca: 1.2 },
  mobilidade: { mobilidade: 2.0, recuperacao: 1.2 },
  visao: { 'visao-de-jogo': 2.2, tecnica: 1.1 },
  posicionamento: { 'visao-de-jogo': 1.4, defesa: 1.4, recepcao: 1.2 },
  decisao: { 'visao-de-jogo': 1.8, levantamento: 1.1, ataque: 1.1 },
  peneiras: { tecnica: 1.3, impulsao: 1.3, velocidade: 1.2, resistencia: 1.1 },
  competicoes: { resistencia: 1.2, forca: 1.2, tecnica: 1.2, recuperacao: 1.2 },
  completo: { tecnica: 1.2, forca: 1.2, agilidade: 1.1, mobilidade: 1.1, defesa: 1.1, ataque: 1.1, recepcao: 1.1, impulsao: 1.1 }
}

// Avaliações específicas disponíveis na plataforma
export const EVALUATION_TESTS = [
  { id: 'recepcao-alvo', name: 'Recepção com alvo', unit: 'pontos', direction: 'up', instructions: '15 saques float para a zona 5. Cada passe que chega à zona de levantamento com altura jogável vale 1 ponto. Registre acertos e a nota de qualidade (1-5).', category: 'recepcao' },
  { id: 'precisao-levantamento', name: 'Precisão de levantamento', unit: 'pontos', direction: 'up', instructions: '20 levantamentos alternando frente e costas para alvos de 1 m nas posições 4 e 2. Vale 1 ponto cada bola que cai dentro do alvo.', category: 'levantamento' },
  { id: 'altura-salto', name: 'Altura de salto (CMJ)', unit: 'cm', direction: 'up', instructions: '3 saltos com contramovimento, mãos na cintura, em superfície firme. Registre a melhor marca. Descanse 60 s entre tentativas.', category: 'impulsao' },
  { id: 'precisao-ataque', name: 'Ataque com alvo', unit: 'pontos', direction: 'up', instructions: '10 ataques com levantamento real para alvos de 2 m na diagonal e na linha (5 cada). Vale 1 ponto por bola dentro do alvo; erro zera a tentativa.', category: 'ataque' },
  { id: 'saque-alvo', name: 'Saque em alvo', unit: 'pontos', direction: 'up', instructions: '10 saques para alvos de 1,5 m nas zonas 1 e 5 (5 cada). Vale 1 ponto por acerto. Registre também os erros.', category: 'saque' },
  { id: 'tempo-bloqueio', name: 'Tempo de bloqueio', unit: 'ms', direction: 'down', instructions: '10 bloqueios contra atacante em ritmo controlado. Avalie o tempo entre o plantio do atacante e o salto do bloqueador (vídeo em câmera lenta). Média das 10 tentativas.', category: 'bloqueio' },
  { id: 'defesa-reacao', name: 'Defesa e reação', unit: 'pontos', direction: 'up', instructions: '12 bolas atacadas/lançadas em direções variadas. Vale 1 ponto por defesa controlada para a zona 3. Registre quantas foram jogáveis.', category: 'defesa' },
  { id: 'deslocamento-4m', name: 'Deslocamento 4 m (ida e volta)', unit: 's', direction: 'down', instructions: '3 tentativas de 4 m de ida e volta com toque na linha, saindo da posição de recepção. Registre o melhor tempo e o tempo médio.', category: 'agilidade' },
  { id: 'deslocamento-lateral', name: 'Deslocamento lateral 6 m', unit: 's', direction: 'down', instructions: 'Deslocamento lateral de 6 m em base baixa, 2 tentativas, com 90 s de descanso. Registre o melhor tempo.', category: 'agilidade' },
  { id: 'resistencia-rally', name: 'Resistência de rally', unit: 'repetições', direction: 'up', instructions: 'Rallies de 20 s com 20 s de recuperação até a queda de 15% na qualidade técnica. Registre o número de rallies completados com qualidade.', category: 'resistencia' },
  { id: 'controle-bola', name: 'Controle de bola (30 s)', unit: 'toques', direction: 'up', instructions: 'Autopasses de 1,5 m por 30 s sem deixar a bola cair. Registre o número de toques válidos.', category: 'tecnica' },
  { id: 'reacao-visual', name: 'Reação visual', unit: 'ms', direction: 'down', instructions: '10 estímulos visuais com escolha de direção. Registre o tempo médio de reação e o número de escolhas corretas.', category: 'agilidade' }
]

export const testById = (id) => EVALUATION_TESTS.find(t => t.id === id)
