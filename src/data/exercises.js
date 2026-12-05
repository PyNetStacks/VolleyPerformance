// ============================================================
// BIBLIOTECA OFICIAL DE EXERCÍCIOS
// Conteúdo técnico revisado (fonte: comissão técnica VOLLEY PERFORMANCE).
// A IA NÃO inventa exercícios: ela apenas seleciona e ordena itens desta base.
// Campos: id, name, category, positions, level, objective, capacity, muscles,
// equipment, locations, sets, reps, duration, rest, intensity, start,
// steps[], errors[], corrections[], easier, harder, safety, source
// ============================================================

const ex = (o) => ({
  is_official: true,
  status: 'aprovado',
  source: 'Comissão técnica VOLLEY PERFORMANCE',
  validated_by: 'Coordenação técnica VP',
  media_url: null,
  locations: ['Quadra'],
  equipment: ['Bola de voleibol'],
  positions: ['universal'],
  ...o
})

export const OFFICIAL_EXERCISES = [
  /* ------------------------------- TÉCNICA ------------------------------- */
  ex({
    id: 'tec-001', name: 'Toque de controle na parede', category: 'tecnica',
    level: 'iniciante', positions: ['levantador', 'universal', 'libero'],
    objective: 'Construir consistência no toque por cima e controle de bola.',
    capacity: 'Controle de bola e coordenação mãos-olhos', muscles: 'Dedos, antebraço, ombro, core',
    equipment: ['Bola de voleibol', 'Parede'], locations: ['Quadra', 'Casa'],
    sets: '3', reps: '30 toques', duration: 10, rest: '45 s', intensity: 'Baixa (RPE 3-4)',
    start: 'De pé a 1,5 m da parede, pés na largura dos ombros, bola na altura do peito.',
    steps: [
      'Segure a bola com as duas mãos formando um triângulo com polegares e indicadores.',
      'Lance a bola 40 cm acima da cabeça e posicione as mãos acima da testa.',
      'Receba a bola na polpa dos dedos, nunca na palma, absorvendo o impacto com os cotovelos levemente flexionados.',
      'Estenda pernas, tronco e braços ao mesmo tempo para empurrar a bola para a parede.',
      'Toque o mesmo ponto da parede 30 vezes seguidas sem deixar a bola cair.',
      'Mantenha o olhar na bola e o tronco estável durante toda a série.'
    ],
    errors: ['Bater a bola com a palma da mão (som seco)', 'Cotovelos muito abertos ou travados', 'Bola indo para trás da cabeça'],
    corrections: ['Pense em "amortecer e empurrar" com os dedos', 'Cotovelos a 45° do tronco', 'Ajuste o contato 5 cm à frente da testa'],
    easier: 'Faça sentado ou com bola mais leve, a 1 m da parede.',
    harder: 'Alterne toque alto e toque baixo, ou aumente a distância para 3 m.',
    safety: 'Unhas curtas. Interrompa se sentir dor na articulação dos dedos.'
  }),
  ex({
    id: 'tec-002', name: 'Autopasse com deslocamento', category: 'tecnica',
    level: 'intermediario', positions: ['levantador', 'universal', 'ponteiro', 'oposto'],
    objective: 'Manter o controle do autopasse enquanto se desloca pela quadra.',
    capacity: 'Controle de bola em movimento e orientação espacial', muscles: 'Dedos, ombros, panturrilhas, core',
    sets: '4', reps: '20 m de deslocamento', duration: 12, rest: '60 s', intensity: 'Média (RPE 5)',
    start: 'Em pé na linha de fundo, bola nas mãos, joelhos levemente flexionados.',
    steps: [
      'Faça um autopasse de 1,5 m de altura e dê o primeiro passo lateral.',
      'Desloque-se em passadas curtas e rápidas, mantendo o tronco de frente.',
      'Repita o autopasse a cada passo, sempre com as mãos acima da testa.',
      'Ao chegar ao fim da linha, retorne em deslocamento lateral oposto.',
      'Mantenha a bola dentro do seu "corredor" de visão periférica.',
      'Termine com 10 autopasses parados para reequilibrar o padrão.'
    ],
    errors: ['Olhar para o chão durante o deslocamento', 'Passadas longas que desalinham o tronco', 'Autopasse muito baixo, forçando os dedos'],
    corrections: ['Olhar à frente, bola na periferia superior da visão', 'Passadas de 30-40 cm', 'Mantenha o ápice 1 m acima da cabeça'],
    easier: 'Deslocamento em linha reta, sem mudança de direção.',
    harder: 'Adicione cones em zigue-zague e um passe de saída a cada 5 m.',
    safety: 'Piso limpo e seco; tênis com boa aderência.'
  }),
  ex({
    id: 'tec-003', name: 'Manchete com alvo fixo', category: 'tecnica',
    level: 'iniciante', positions: ['libero', 'ponteiro', 'central', 'universal'],
    objective: 'Estabilizar a plataforma de manchete e a direção do passe.',
    capacity: 'Precisão de manchete', muscles: 'Antebraço, ombros, quadríceps, glúteos',
    equipment: ['Bola de voleibol', 'Cones'], locations: ['Quadra', 'Praia'],
    sets: '4', reps: '15 manchetes', duration: 12, rest: '60 s', intensity: 'Baixa/Média (RPE 4)',
    start: 'A 3 m de um alvo (cone ou caixa), pés afastados na largura dos ombros, bola na cintura.',
    steps: [
      'Una as mãos com os polegares lado a lado e os antebraços formando uma superfície plana.',
      'Flexione joelhos e quadril até a bola entrar na linha de visão, mantendo as costas retas.',
      'Desloque o peso para a frente e estenda as pernas para encontrar a bola à frente do corpo.',
      'Deixe a bola bater na parte interna dos antebraços, entre punho e cotovelo.',
      'Direcione a bola empurrando o quadril e os ombros em direção ao alvo, sem "bater" com os braços.',
      'Segure a pose final por 1 s para checar a direção do passe.'
    ],
    errors: ['Bater com os braços separados', 'Ficar ereto, sem flexionar os joelhos', 'Contato atrás do corpo'],
    corrections: ['Aproxime os cotovelos e trave os punhos', 'Desça até a bola, não espere que ela desça', 'Contato 20-30 cm à frente da linha do quadril'],
    easier: 'Use bola mais leve e distância de 2 m; permita quique antes da manchete.',
    harder: 'Alvo móvel ou manchete após deslocamento lateral de 2 m.',
    safety: 'Evite hiperextensão do punho; mantenha os joelhos alinhados aos pés.'
  }),

  /* ---------------------------- LEVANTAMENTO ---------------------------- */
  ex({
    id: 'lev-001', name: 'Levantamento de frente na parede', category: 'levantamento',
    level: 'iniciante', positions: ['levantador'],
    objective: 'Automatizar o contato alto e a extensão simultânea do levantamento de frente.',
    capacity: 'Mecânica de levantamento e toque alto', muscles: 'Dedos, punhos, ombros, tríceps, core',
    equipment: ['Bola de voleibol', 'Parede'], locations: ['Quadra', 'Casa'],
    sets: '4', reps: '20 levantamentos', duration: 12, rest: '45 s', intensity: 'Baixa (RPE 4)',
    start: 'De costas para a parede a 60 cm, bola nas mãos, um pé à frente do outro.',
    steps: [
      'Posicione as mãos acima da testa, formando um triângulo com polegares e indicadores.',
      'Flexione joelhos e quadril 10 cm, mantendo o tronco alto e o peso na parte da frente dos pés.',
      'Lance a bola 30 cm acima das mãos e deixe-a voltar ao ponto de contato.',
      'Ao tocar a bola, estenda tornozelos, joelhos, quadril e braços em sequência única.',
      'Empurre a bola em arco alto até a parede, tocando sempre o mesmo ponto.',
      'Recolha a bola com as mãos já em posição de contato para a repetição seguinte.'
    ],
    errors: ['Contato atrás da cabeça', 'Estender os braços antes das pernas', 'Cotovelos apontando para fora'],
    corrections: ['Contato à frente da testa, "olhando por baixo" da bola', 'Pense: pernas empurram, braços acompanham', 'Cotovelos alinhados ao eixo dos ombros'],
    easier: 'Sentado, sem deslocamento, com bola mais leve.',
    harder: 'Afaste-se para 1,5 m e mantenha o arco de 2,5 m de altura.',
    safety: 'Não trave os cotovelos no fim do movimento; mantenha leve flexão.'
  }),
  ex({
    id: 'lev-002', name: 'Levantamento de costas (back set)', category: 'levantamento',
    level: 'intermediario', positions: ['levantador'],
    objective: 'Executar o levantamento para trás com precisão e sem perder o equilíbrio.',
    capacity: 'Levantamento de costas e percepção espacial', muscles: 'Dedos, ombros, extensores da coluna, glúteos',
    equipment: ['Bola de voleibol', 'Parede'], locations: ['Quadra'],
    sets: '4', reps: '15 repetições', duration: 12, rest: '60 s', intensity: 'Média (RPE 5)',
    start: 'De frente para a parede, a 1,2 m, bola na altura do peito.',
    steps: [
      'Lance a bola acima e ligeiramente atrás da cabeça.',
      'Leve o quadril 5 cm à frente e abra o peito, inclinando o tronco levemente para trás.',
      'Coloque as mãos atrás da testa, com os dedos apontando para cima e para trás.',
      'No contato, estenda pernas e quadril empurrando o corpo sob a bola.',
      'Empurre a bola em arco para trás, em direção à parede, com os dedos por último.',
      'Volte à posição neutra imediatamente, pronto para o próximo contato.'
    ],
    errors: ['Inclinar apenas a cabeça, sem o tronco', 'Contato muito baixo, na nuca', 'Perder o equilíbrio para trás'],
    corrections: ['Inclinação vem do quadril e do peito', 'Mãos atrás da testa, não atrás da nuca', 'Mantenha o peso nos metatarsos'],
    easier: 'Sem salto e com bola lançada por um parceiro a 1 m.',
    harder: 'Alternar frente e costas sem aviso, com deslocamento de 1 m.',
    safety: 'Atenção à lombar: mantenha o abdômen ativo durante toda a extensão.'
  }),
  ex({
    id: 'lev-003', name: 'Deslocamento e levantamento com cone', category: 'levantamento',
    level: 'intermediario', positions: ['levantador'],
    objective: 'Chegar à bola em deslocamento e ainda entregar um levantamento preciso.',
    capacity: 'Deslocamento específico e estabilidade no contato', muscles: 'Pernas, core, ombros, dedos',
    equipment: ['Bola de voleibol', 'Cones'], locations: ['Quadra'],
    sets: '4', reps: '8 repetições', duration: 15, rest: '75 s', intensity: 'Média/Alta (RPE 6-7)',
    start: 'Cone na posição 2/3, bola lançada por um parceiro 3 m à frente, em direção ao cone.',
    steps: [
      'Parta da posição de expectativa, com os pés paralelos e o peso nos metatarsos.',
      'Dê o primeiro passo na direção da bola, usando passadas curtas e rápidas.',
      'Chegue antes da bola e pare com os pés paralelos, um à frente do outro.',
      'Faça o contato alto, com as mãos acima da testa, mesmo em movimento.',
      'Levante para a posição 4 (frente) ou 2 (costas), conforme o comando do parceiro.',
      'Recupere a posição de base em 2 passos após o levantamento.'
    ],
    errors: ['Chegar atrasado e levantar com os braços baixos', 'Fazer o último passo longo demais', 'Não recuperar a base após o contato'],
    corrections: ['Antecipe a leitura do lançamento', 'Último passo curto para frear o corpo', 'Regra: contato, aterrissagem, base'],
    easier: 'Lançamento mais alto e mais lento, deslocamento de 2 m.',
    harder: 'Dois lançamentos consecutivos com direções opostas.',
    safety: 'Cuidado com colisões: defina corredores de deslocamento antes de iniciar.'
  }),
  ex({
    id: 'lev-004', name: 'Distribuição 4-3-2 com leitura de bloqueio', category: 'levantamento',
    level: 'avancado', positions: ['levantador'],
    objective: 'Decidir a distribuição em função da leitura do bloqueio adversário.',
    capacity: 'Tomada de decisão e visão de jogo', muscles: 'Dedos, ombros, core, pernas',
    equipment: ['Bola de voleibol', 'Rede', 'Cones'], locations: ['Quadra'],
    sets: '4', reps: '10 distribuições', duration: 18, rest: '90 s', intensity: 'Alta (RPE 7)',
    start: 'Levantador na posição 2/3, com dois bloqueadores de referência e atacantes nas posições 4, 3 e 2.',
    steps: [
      'Antes do contato, faça uma varredura visual: bloqueio, atacantes disponíveis, passe.',
      'Identifique quantos bloqueadores estão comprometidos com o central e onde está a brecha.',
      'No contato, mantenha a bola alta e o tronco estável para preservar todas as opções.',
      'Decida no último instante possível e execute o levantamento com o mesmo gesto para todas as opções.',
      'Após a distribuição, observe a resposta do bloqueio e registre mentalmente o padrão.',
      'A cada 5 repetições, troque o critério de decisão (bloqueio de 1, de 2, defesa aberta).'
    ],
    errors: ['Decidir antes de ver o bloqueio', 'Gestos diferentes que denunciam a escolha', 'Levantamento baixo que limita as opções'],
    corrections: ['Regra "olhos primeiro, mãos depois"', 'Padronize o tempo de contato e a altura', 'Mantenha o ápice 1 m acima da rede'],
    easier: 'Bloqueio estático (sem deslocamento) e apenas duas opções de ataque.',
    harder: 'Bloqueio ativo + regra de pontuação que pune repetir a mesma escolha.',
    safety: 'Aquecimento de ombro prévio; volume de saltos controlado.'
  }),

  /* ------------------------------ RECEPÇÃO ------------------------------ */
  ex({
    id: 'rec-001', name: 'Recepção de saque em plataforma', category: 'recepcao',
    level: 'iniciante', positions: ['libero', 'ponteiro', 'oposto', 'universal'],
    objective: 'Receber saque float com plataforma estável e passe para a zona de levantamento.',
    capacity: 'Recepção e precisão de passe', muscles: 'Antebraços, ombros, pernas, core',
    sets: '5', reps: '10 recepções', duration: 15, rest: '60 s', intensity: 'Média (RPE 5)',
    start: 'Na posição de recepção, 4 m da rede, joelhos flexionados, peso na parte da frente dos pés.',
    steps: [
      'Adote base ampla (um pouco mais que a largura dos ombros) e tronco inclinado à frente.',
      'Antes do saque, faça um pequeno movimento de "pulo de ajuste" para soltar as pernas.',
      'Leia a trajetória e desloque-se com passos curtos até ficar atrás da bola.',
      'Una as mãos e apresente a plataforma antes do contato, com os braços paralelos às coxas.',
      'Deixe a bola bater na plataforma e redirecione com a extensão das pernas, não com os braços.',
      'Termine o passe na zona de levantamento e recupere a base imediatamente.'
    ],
    errors: ['Receber com os braços altos e rígidos', 'Ficar plantado esperando a bola', 'Olhar para o alvo em vez da bola'],
    corrections: ['Plataforma baixa, na altura do quadril', 'Pulo de ajuste antes de cada saque', 'Olhos na bola até o contato, alvo na visão periférica'],
    easier: 'Saque por baixo, mais lento, a 6 m de distância.',
    harder: 'Saque float com direção variada e alvo de passe de 1,5 m de diâmetro.',
    safety: 'Não "chutar" a bola com os braços: risco de sobrecarga no ombro.'
  }),
  ex({
    id: 'rec-002', name: 'Recepção com deslocamento lateral', category: 'recepcao',
    level: 'intermediario', positions: ['libero', 'ponteiro'],
    objective: 'Receber fora do corpo mantendo a qualidade do passe.',
    capacity: 'Deslocamento lateral e controle de plataforma', muscles: 'Adutores, glúteos, core, antebraços',
    sets: '4', reps: '8 por lado', duration: 15, rest: '60 s', intensity: 'Média/Alta (RPE 6)',
    start: 'No centro de dois alvos, a 4 m da rede, parceiro com bola a 6 m.',
    steps: [
      'Saia da posição neutra com um passo cruzado para o lado da bola.',
      'Mantenha o tronco de frente para a rede durante o deslocamento.',
      'No último passo, plante o pé externo e abra o quadril para alinhar a plataforma.',
      'Apresente a plataforma à frente do corpo, mesmo que a bola esteja ao lado.',
      'Redirecione com o tronco, girando levemente o quadril para o alvo.',
      'Recupere o centro em 2 passos e prepare-se para a próxima leitura.'
    ],
    errors: ['Cruzar as pernas e perder o equilíbrio', 'Girar de costas para a rede', 'Plataforma atrás do corpo'],
    corrections: ['Passo cruzado seguido de passo de ajuste', 'Ombro interno apontando para o alvo', 'Sempre "abra" a plataforma para a bola'],
    easier: 'Deslocamento de 1 m e lançamento lento.',
    harder: 'Dois saques consecutivos para lados opostos, com 3 s de intervalo.',
    safety: 'Fortaleça adutores; evite abrir demais a passada em piso escorregadio.'
  }),
  ex({
    id: 'rec-003', name: 'Recepção de saque viagem (topspin)', category: 'recepcao',
    level: 'avancado', positions: ['libero', 'ponteiro', 'oposto'],
    objective: 'Absorver saque com rotação e manter passe jogável sob pressão.',
    capacity: 'Absorção de impacto e estabilidade sob pressão', muscles: 'Antebraços, ombros, core, pernas',
    sets: '5', reps: '8 recepções', duration: 16, rest: '75 s', intensity: 'Alta (RPE 7)',
    start: 'Posição de recepção a 4,5 m da rede, parceiro na linha de fundo contrária.',
    steps: [
      'Recue 1 m em relação à posição de saque float: a bola chega mais rápida e mais funda.',
      'Mantenha a plataforma mais firme e ligeiramente mais alta para absorver a rotação.',
      'Receba a bola à frente do corpo e "ceda" 10 cm com os braços no impacto.',
      'Não tente direcionar com força: use a energia da bola e apenas redirecione.',
      'Se a bola estiver muito rápida, priorize altura de passe em vez de precisão.',
      'Recupere a base e comunique ao levantador a qualidade do passe.'
    ],
    errors: ['Bater na bola em vez de absorver', 'Plataforma mole, que faz a bola "morrer"', 'Recuar tarde demais'],
    corrections: ['Cotovelos levemente flexionados no impacto', 'Punhos travados e antebraços firmes', 'Ajuste a profundidade antes do saque'],
    easier: 'Saque viagem em velocidade reduzida e distância menor.',
    harder: 'Sequência de 3 saques com alvos diferentes, pontuando a qualidade do passe.',
    safety: 'Proteja os antebraços em séries longas; interrompa se houver dor óssea.'
  }),

  /* -------------------------------- ATAQUE ------------------------------- */
  ex({
    id: 'ata-001', name: 'Passada de ataque em 4 passos', category: 'ataque',
    level: 'iniciante', positions: ['ponteiro', 'oposto', 'central'],
    objective: 'Automatizar a passada e a conversão de velocidade horizontal em salto.',
    capacity: 'Mecânica de passada e impulsão', muscles: 'Glúteos, quadríceps, panturrilhas, core',
    equipment: ['Bola de voleibol', 'Rede'], locations: ['Quadra', 'Praia'],
    sets: '5', reps: '6 saltos', duration: 15, rest: '75 s', intensity: 'Média (RPE 6)',
    start: 'Na linha de ataque, de frente para a rede, a 3 m do ponto de salto.',
    steps: [
      'Passo 1 (direito): passo de aproximação, curto, com o tronco começando a inclinar.',
      'Passo 2 (esquerdo): passo longo e acelerado, baixando o centro de gravidade.',
      'Passo 3 (direito): passo de "freio", plantando o calcanhar e levando os braços para trás.',
      'Passo 4: feche com o pé esquerdo à frente, joelhos flexionados, braços atrás do corpo.',
      'Estenda pernas e braços simultaneamente, saltando para cima e à frente.',
      'Aterrisse com os dois pés, joelhos flexionados, absorvendo o impacto.'
    ],
    errors: ['Passada longa demais que chega embaixo da rede', 'Parar antes de saltar', 'Aterrissar com as pernas estendidas'],
    corrections: ['Ritmo "curto-longo-curto-fecha"', 'Salto contínuo, sem pausa', 'Flexione joelhos e quadril na queda'],
    easier: 'Sem salto: apenas marcação dos 4 passos no chão.',
    harder: 'Passada com bola lançada e ataque após o salto.',
    safety: 'Aterrissagem em piso absorvente; não faça volume alto de saltos em dias consecutivos.'
  }),
  ex({
    id: 'ata-002', name: 'Ataque com bola lançada (standing spike)', category: 'ataque',
    level: 'iniciante', positions: ['ponteiro', 'oposto', 'universal'],
    objective: 'Desenvolver o contato alto e o golpe com o braço dominante.',
    capacity: 'Golpe e coordenação de braço', muscles: 'Ombro, peitoral, dorsais, core, dedos',
    sets: '4', reps: '8 ataques', duration: 15, rest: '60 s', intensity: 'Média (RPE 5)',
    start: 'Em pé a 2 m da rede, com a bola lançada pelo parceiro 1,5 m acima do ombro.',
    steps: [
      'Posicione-se com o ombro não dominante apontando para a rede.',
      'Abra o braço dominante para trás, com o cotovelo alto e a palma da mão para cima.',
      'Salte (ou fique em pé, na versão inicial) e leve a mão livre à frente para "mirar".',
      'No ponto mais alto, ataque com o braço estendido, contato na parte de cima da bola.',
      'Flexione o punho no final do golpe, direcionando a bola para baixo e à frente.',
      'Aterrisse equilibrado e já em posição de defesa.'
    ],
    errors: ['Cotovelo baixo no impacto', 'Bater com a palma em vez da mão aberta', 'Contato atrás da cabeça'],
    corrections: ['Cotovelo acima do ombro, "alto e atrás"', 'Mão firme, dedos abertos, punho ativo', 'Contato à frente da linha do ombro'],
    easier: 'Em pé, bola lançada mais alta e sem rede.',
    harder: 'Com salto e alvo de 1 m² na quadra adversária.',
    safety: 'Aquecimento de manguito rotador antes de qualquer série de ataques.'
  }),
  ex({
    id: 'ata-003', name: 'Ataque de fundo (back row)', category: 'ataque',
    level: 'avancado', positions: ['ponteiro', 'oposto', 'libero'],
    objective: 'Atacar da linha de fundo com potência controlada e leitura de bloqueio.',
    capacity: 'Potência de ataque e ajuste de trajetória', muscles: 'Cadeia posterior, ombro, core',
    equipment: ['Bola de voleibol', 'Rede'], locations: ['Quadra'],
    sets: '5', reps: '8 ataques', duration: 18, rest: '90 s', intensity: 'Alta (RPE 8)',
    start: 'A 6 m da rede, com levantamento vindo da posição 2/3.',
    steps: [
      'Ajuste a passada para saltar de trás da linha de 3 m.',
      'Leia o bloqueio durante a aproximação, identificando a linha ou a diagonal.',
      'Salte mantendo o tronco ligeiramente atrás da bola para atacar com ângulo.',
      'No contato, acelere o braço e ajuste a direção com o ombro, não com o punho.',
      'Escolha entre bola forte na diagonal, bola colocada na linha ou "shove" no bloqueio.',
      'Aterrisse fora da zona de conflito e prepare a transição para defesa.'
    ],
    errors: ['Saltar de dentro da linha de 3 m', 'Sempre atacar a mesma direção', 'Perder o equilíbrio no ar'],
    corrections: ['Marque a linha com o pé de impulsão', 'Varie a direção a cada 3 ataques', 'Mantenha o core firme e os olhos no alvo'],
    easier: 'Levantamento mais alto e sem bloqueio.',
    harder: 'Bloqueio de dois com regra de pontuação por eficiência.',
    safety: 'Volume de saltos máximo de 60 por sessão para atletas avançados.'
  }),

  /* ------------------------------- BLOQUEIO ------------------------------ */
  ex({
    id: 'blo-001', name: 'Bloqueio individual — tempo de salto', category: 'bloqueio',
    level: 'iniciante', positions: ['central', 'ponteiro', 'oposto'],
    objective: 'Sincronizar o salto do bloqueio com o tempo do atacante.',
    capacity: 'Tempo de reação e timing de salto', muscles: 'Pernas, core, ombros',
    equipment: ['Bola de voleibol', 'Rede'], locations: ['Quadra'],
    sets: '4', reps: '8 saltos', duration: 12, rest: '60 s', intensity: 'Média (RPE 5)',
    start: 'A 50 cm da rede, na posição 3, com um atacante do outro lado.',
    steps: [
      'Adote posição de expectativa com as mãos na altura do peito e os pés paralelos.',
      'Acompanhe a passada do atacante com os olhos, sem se antecipar.',
      'Dê um passo de aproximação quando o atacante plantar o pé de impulsão.',
      'Salte verticalmente com os braços estendidos acima da cabeça, mãos a 20 cm uma da outra.',
      'Penetre as mãos 20-30 cm sobre a rede, com os dedos abertos e firmes.',
      'Aterrisse com os dois pés e recupere a posição rapidamente.'
    ],
    errors: ['Saltar antes do atacante', 'Bater as mãos na rede', 'Olhar para a bola em vez do atacante'],
    corrections: ['Conte "passada, planta, salto" em voz alta', 'Mãos avançam na vertical, não na horizontal', 'Olhos na passada e no ombro do atacante'],
    easier: 'Atacante em ritmo lento, salto sem deslocamento.',
    harder: 'Bloqueio com deslocamento de 2 m e atacante em velocidade real.',
    safety: 'Não aterrisse com os pés sobre a linha central; cuidado com torção de tornozelo.'
  }),
  ex({
    id: 'blo-002', name: 'Deslocamento lateral de bloqueio (2 passos)', category: 'bloqueio',
    level: 'intermediario', positions: ['central'],
    objective: 'Fechar o bloqueio duplo com deslocamento rápido e equilibrado.',
    capacity: 'Deslocamento lateral e leitura de jogo', muscles: 'Glúteos, adutores, panturrilhas',
    equipment: ['Rede', 'Cones'], locations: ['Quadra'],
    sets: '5', reps: '6 deslocamentos', duration: 14, rest: '60 s', intensity: 'Alta (RPE 7)',
    start: 'Na posição 3, com cones marcando os pontos 2 e 4.',
    steps: [
      'Parta da posição de expectativa, com o peso distribuído e as mãos prontas.',
      'Dê um passo lateral curto com o pé mais próximo do lado de destino.',
      'Aproxime o outro pé sem cruzar as pernas, mantendo a base estável.',
      'Plante os pés paralelos antes de saltar, alinhando o ombro com o bloqueador parceiro.',
      'Salte com os braços estendidos e feche o bloqueio (mãos próximas, sem espaços).',
      'Aterrisse e retorne ao centro em 2 passos, pronto para a próxima leitura.'
    ],
    errors: ['Cruzar as pernas no deslocamento', 'Saltar em diagonal e invadir o parceiro', 'Chegar atrasado por passos longos'],
    corrections: ['Passo lateral + aproximação, nunca cruzado', 'Salto vertical após plantar', 'Use 4-6 passadas curtas em vez de 2 longas'],
    easier: 'Sem salto, apenas deslocamento e fechamento de mãos.',
    harder: 'Leitura de levantamento com deslocamento para lados alternados.',
    safety: 'Reforce tornozelos; use tornozeleira apenas se indicado por profissional.'
  }),

  /* -------------------------------- DEFESA ------------------------------- */
  ex({
    id: 'def-001', name: 'Defesa baixa com reação', category: 'defesa',
    level: 'iniciante', positions: ['libero', 'ponteiro', 'oposto', 'universal'],
    objective: 'Defender bolas rasteiras com base baixa e reação rápida.',
    capacity: 'Reação e controle de bola baixa', muscles: 'Quadríceps, glúteos, core, antebraços',
    equipment: ['Bola de voleibol'], locations: ['Quadra', 'Praia'],
    sets: '4', reps: '10 defesas', duration: 12, rest: '60 s', intensity: 'Média (RPE 6)',
    start: 'Na posição 5, joelhos flexionados, mãos à frente e abaixo da cintura.',
    steps: [
      'Aguarde em base baixa, com o peso nos metatarsos e os calcanhares ligeiramente fora do chão.',
      'Reaja ao estímulo (bola lançada) com o primeiro passo na direção correta.',
      'Desloque-se com passadas curtas, mantendo a cabeça estável.',
      'Abra a plataforma em direção à bola, com os braços paralelos ao chão.',
      'Deixe a bola subir na plataforma, absorvendo com o corpo em vez de bater.',
      'Levante-se rapidamente e recupere a base para o próximo estímulo.'
    ],
    errors: ['Ficar alto, com as pernas estendidas', 'Bater na bola com os braços', 'Cruzar os pés no primeiro passo'],
    corrections: ['Desça até que os joelhos cubram a ponta dos pés', 'Plataforma passiva, empurrando com as pernas', 'Primeiro passo sempre na direção da bola'],
    easier: 'Lançamento lento e próximo, bola mais leve.',
    harder: 'Duas bolas seguidas com direções opostas e tempo de recuperação curto.',
    safety: 'Evite hiperextensão lombar; mantenha o abdômen contraído.'
  }),
  ex({
    id: 'def-002', name: 'Defesa de bola forte — posicionamento', category: 'defesa',
    level: 'intermediario', positions: ['libero', 'ponteiro'],
    objective: 'Sustentar defesa de ataque forte sem perder a qualidade do controle.',
    capacity: 'Absorção de impacto e posicionamento defensivo', muscles: 'Antebraços, core, pernas',
    sets: '5', reps: '8 defesas', duration: 15, rest: '75 s', intensity: 'Alta (RPE 7)',
    start: 'Posição 5/6, com atacante na posição 4 do outro lado.',
    steps: [
      'Antes do ataque, leia o ombro e o braço do atacante para estimar a direção.',
      'Ajuste a profundidade: 1 m à frente da linha de fundo para bolas na diagonal.',
      'Mantenha a base baixa e as mãos um pouco mais altas para bolas fortes.',
      'No impacto, "ceda" com os braços e o tronco para amortecer a bola.',
      'Direcione a defesa para a zona 3, com altura suficiente para o levantador.',
      'Recupere a posição e comunique a leitura ao bloqueio.'
    ],
    errors: ['Recuar até a linha de fundo e perder ângulo', 'Tentar "segurar" a bola com as mãos', 'Olhar para o bloqueio em vez do braço do atacante'],
    corrections: ['Fique 1 m à frente da linha, na diagonal do ataque', 'Use a plataforma e absorva com o corpo', 'Leia ombro, cotovelo e punho'],
    easier: 'Ataque em velocidade reduzida e direção anunciada.',
    harder: 'Ataque com bloqueio e duas opções de direção.',
    safety: 'Faça fortalecimento de antebraço e punho para séries repetidas de defesa forte.'
  }),
  ex({
    id: 'def-003', name: 'Queda e recuperação (rolamento lateral)', category: 'defesa',
    level: 'avancado', positions: ['libero', 'ponteiro', 'oposto'],
    objective: 'Defender bolas distantes e voltar à posição com segurança.',
    capacity: 'Mergulho, rolamento e recuperação', muscles: 'Core, glúteos, ombros, pernas',
    equipment: ['Colchonete', 'Bola de voleibol'], locations: ['Quadra', 'Academia convencional'],
    sets: '4', reps: '6 por lado', duration: 15, rest: '75 s', intensity: 'Alta (RPE 7)',
    start: 'Sobre colchonete, em base baixa, bola lançada 1,5 m ao lado.',
    steps: [
      'Dê um passo largo na direção da bola e abaixe o quadril em direção ao chão.',
      'Estenda o braço para alcançar a bola com a plataforma, mantendo o olhar nela.',
      'Ao tocar o chão, role sobre o ombro e as costas, mantendo o queixo junto ao peito.',
      'Complete o rolamento e use o impulso para voltar à posição de base.',
      'Recupere o equilíbrio em 1-2 passos e prepare a próxima ação.',
      'Repita para o outro lado, alternando o ombro de rolamento.'
    ],
    errors: ['Cair com a mão espalmada no chão', 'Rolar sobre a cabeça ou o pescoço', 'Perder a bola de vista'],
    corrections: ['Mão fechada e antebraço como apoio', 'Rolamento sobre o ombro, queixo no peito', 'Olhos na bola até o contato'],
    easier: 'Rolamento sem bola, em colchonete, em velocidade controlada.',
    harder: 'Defesa com deslocamento de 3 m e recuperação com bola viva.',
    safety: 'Obrigatório colchonete nas primeiras semanas; nunca execute em piso duro sem supervisão.'
  }),

  /* --------------------------------- SAQUE ------------------------------- */
  ex({
    id: 'saq-001', name: 'Saque por baixo de precisão', category: 'saque',
    level: 'iniciante', positions: ['universal'],
    objective: 'Colocar o saque em alvos definidos com consistência.',
    capacity: 'Precisão de saque e controle de rotina', muscles: 'Ombro, core, pernas',
    sets: '4', reps: '10 saques', duration: 12, rest: '60 s', intensity: 'Baixa (RPE 4)',
    start: 'Atrás da linha de fundo, bola na mão não dominante, alvo (cone) na quadra adversária.',
    steps: [
      'Posicione os pés em base estável, ombro não dominante apontando para o alvo.',
      'Segure a bola na altura do quadril, com o braço estendido à frente.',
      'Leve o braço dominante para trás, mantendo o punho firme e os dedos juntos.',
      'Balance o braço à frente e acerte a parte de baixo da bola com o punho fechado.',
      'Acompanhe o movimento do braço em direção ao alvo e mantenha o tronco estável.',
      'Observe onde a bola caiu e ajuste 1 detalhe na próxima tentativa.'
    ],
    errors: ['Olhar para o chão no momento do impacto', 'Bater com a mão aberta', 'Rotina inconsistente entre saques'],
    corrections: ['Olhos no alvo, cabeça quieta', 'Punho fechado, superfície firme', 'Crie uma rotina de 3 passos e repita sempre'],
    easier: 'Alvo maior (2 m) e distância de 6 m.',
    harder: 'Alvos nas zonas 1, 5 e 6, alternando a cada saque.',
    safety: 'Aquecimento de ombro; evite séries longas com técnica fatigada.'
  }),
  ex({
    id: 'saq-002', name: 'Saque float (tênis) consistente', category: 'saque',
    level: 'intermediario', positions: ['ponteiro', 'central', 'oposto', 'levantador', 'universal'],
    objective: 'Dominar o saque float com trajetória plana e sem rotação.',
    capacity: 'Precisão e controle de trajetória', muscles: 'Ombro, core, cadeia posterior',
    sets: '5', reps: '8 saques', duration: 15, rest: '60 s', intensity: 'Média (RPE 6)',
    start: 'A 9 m da rede, bola na mão não dominante, alvo de 1,5 m na zona 5.',
    steps: [
      'Adote a rotina: respire, olhe o alvo, acomode a bola na mão.',
      'Lance a bola 80 cm à frente e 40 cm acima do ombro, sem rotação.',
      'Dê 2-3 passos de aproximação e plante o pé de frente na direção do alvo.',
      'Contate a bola no ponto mais alto possível, com a mão rígida e os dedos abertos.',
      'Pare o movimento do braço no momento do impacto (golpe "seco", sem acompanhamento longo).',
      'Observe a flutuação da bola e registre o resultado de cada saque.'
    ],
    errors: ['Lance alto demais e atrase o contato', 'Acompanhar o braço e gerar rotação', 'Bater com o punho em vez da mão firme'],
    corrections: ['Lance baixo e à frente, sempre no mesmo ponto', 'Interrompa o braço após o contato', 'Mão firme, dedos abertos, punho travado'],
    easier: 'Sem passos de aproximação e alvo maior.',
    harder: 'Série de 10 saques com 7 acertos em alvo de 1 m, sob fadiga leve.',
    safety: 'Volume máximo de 80 saques por sessão para evitar sobrecarga de ombro.'
  }),
  ex({
    id: 'saq-003', name: 'Saque viagem com alvo (topspin)', category: 'saque',
    level: 'avancado', positions: ['ponteiro', 'oposto', 'universal'],
    objective: 'Aplicar saque potente com rotação e colocação.',
    capacity: 'Potência de saque e precisão sob potência', muscles: 'Ombro, core, cadeia posterior, pernas',
    sets: '5', reps: '6 saques', duration: 16, rest: '90 s', intensity: 'Alta (RPE 8)',
    start: 'A 9 m da rede, alvo de 1 m na zona 1, bola na mão não dominante.',
    steps: [
      'Faça a rotina completa: respiração, leitura do alvo, acomodação da bola.',
      'Lance a bola 1,2 m à frente e ligeiramente à frente do ombro dominante.',
      'Acelere a passada e plante o pé de impulsão apontando para o alvo.',
      'No ponto alto, ataque a bola com a mão aberta, contato na parte de trás e de cima.',
      'Promova a rotação com o movimento do punho para baixo e para frente.',
      'Aterrisse dentro da quadra e prepare a defesa imediatamente.'
    ],
    errors: ['Lance a bola atrás da cabeça', 'Sacrificar precisão por potência', 'Não recuperar a posição após o saque'],
    corrections: ['Lance sempre à frente do ombro', 'Potência com alvo: 70% de força e 100% de direção', 'Saque é a primeira ação defensiva'],
    easier: 'Saque viagem com 60% de força e alvo de 2 m.',
    harder: 'Série de 8 saques com 4 zonas alternadas e limite de 2 erros.',
    safety: 'Monitorar dor de ombro; reduzir volume em semanas de competição.'
  }),

  /* --------------------------------- FORÇA ------------------------------- */
  ex({
    id: 'for-001', name: 'Agachamento com peso corporal', category: 'forca',
    level: 'iniciante', positions: ['universal', 'levantador', 'central', 'ponteiro', 'oposto', 'libero'],
    objective: 'Construir força de pernas e padrão de agachamento seguro.',
    capacity: 'Força de membros inferiores', muscles: 'Quadríceps, glúteos, isquiotibiais, core',
    equipment: ['Nenhum equipamento adicional'], locations: ['Casa', 'Academia convencional', 'Quadra'],
    sets: '3', reps: '12 repetições', duration: 12, rest: '60 s', intensity: 'Média (RPE 5-6)',
    start: 'Pés na largura dos ombros, pontas ligeiramente para fora, braços à frente do peito.',
    steps: [
      'Distribua o peso igualmente entre os dois pés, com os calcanhares no chão.',
      'Inicie o movimento levando o quadril para trás e para baixo, como se fosse sentar.',
      'Desça até que as coxias fiquem próximas da paralela ao chão, mantendo o peito aberto.',
      'Mantenha os joelhos alinhados com a direção dos pés, sem deixá-los cair para dentro.',
      'Suba empurrando o chão com os pés inteiros, estendendo joelhos e quadril juntos.',
      'Termine em pé, com o abdômen contraído, sem travar os joelhos.'
    ],
    errors: ['Levantar os calcanhares', 'Deixar os joelhos entrarem', 'Curvar a coluna no fundo do movimento'],
    corrections: ['Mantenha o peso no meio do pé', 'Empurre os joelhos para fora', 'Olhar à frente e peito aberto'],
    easier: 'Agachamento até um banco (caixa) para limitar a profundidade.',
    harder: 'Agachamento com halteres ou pausa de 2 s no fundo.',
    safety: 'Pare se sentir dor no joelho ou na lombar. Amplitude deve ser indolor.'
  }),
  ex({
    id: 'for-002', name: 'Afundo com estabilidade', category: 'forca',
    level: 'intermediario', positions: ['universal', 'ponteiro', 'central', 'oposto'],
    objective: 'Força unilateral e controle do joelho para deslocamentos e saltos.',
    capacity: 'Força unilateral e estabilidade', muscles: 'Glúteos, quadríceps, adutores, core',
    equipment: ['Nenhum equipamento adicional', 'Halteres'], locations: ['Casa', 'Academia convencional', 'Quadra'],
    sets: '3', reps: '10 por perna', duration: 14, rest: '75 s', intensity: 'Média/Alta (RPE 6-7)',
    start: 'Em pé, pés na largura do quadril, mãos na cintura ou com halteres leves.',
    steps: [
      'Dê um passo à frente de aproximadamente 70 cm, mantendo o tronco ereto.',
      'Desça o quadril verticalmente até o joelho de trás ficar próximo ao chão.',
      'Mantenha o joelho da frente alinhado ao segundo dedo do pé.',
      'Empurre o chão com o pé da frente para voltar à posição inicial.',
      'Troque a perna e mantenha o mesmo tempo de descida em ambos os lados.',
      'Ao final, faça 20 s de equilíbrio em uma perna para checar o controle.'
    ],
    errors: ['Passo curto que projeta o joelho à frente do pé', 'Inclinar o tronco à frente', 'Perder o equilíbrio para o lado'],
    corrections: ['Aumente o passo até o joelho ficar sobre o tornozelo', 'Peito aberto e olhar à frente', 'Ative o glúteo da perna de apoio'],
    easier: 'Afundo estático com apoio de uma mão na parede.',
    harder: 'Afundo com halteres e pausa de 2 s na descida.',
    safety: 'Evite se houver dor patelar; reduza a amplitude e procure avaliação.'
  }),
  ex({
    id: 'for-003', name: 'Remada com elástico', category: 'forca',
    level: 'iniciante', positions: ['universal', 'levantador', 'libero'],
    objective: 'Fortalece dorsais e manguito rotador, prevenindo lesões de ombro.',
    capacity: 'Força de costas e estabilidade escapular', muscles: 'Dorsais, romboides, bíceps, trapézio inferior',
    equipment: ['Elásticos'], locations: ['Casa', 'Academia convencional', 'Quadra'],
    sets: '3', reps: '15 repetições', duration: 10, rest: '45 s', intensity: 'Baixa/Média (RPE 4-5)',
    start: 'Sentado ou em pé, elástico preso à frente na altura do peito, braços estendidos.',
    steps: [
      'Segure o elástico com as duas mãos, palmas voltadas uma para a outra.',
      'Ajuste a coluna ereta e o abdômen contraído, ombros longe das orelhas.',
      'Puxe o elástico em direção ao peito, levando os cotovelos para trás.',
      'Aproxime as escápulas no final do movimento, sem elevar os ombros.',
      'Segure 1 s na contração e retorne lentamente, controlando a volta.',
      'Mantenha o pescoço neutro durante toda a série.'
    ],
    errors: ['Encolher os ombros', 'Usar impulso do tronco', 'Soltar o elástico rapidamente'],
    corrections: ['Ombros para baixo e para trás', 'Tronco imóvel, movimento só nos braços', 'Conte 3 s na volta'],
    easier: 'Elástico mais leve e 10 repetições.',
    harder: 'Pausa de 2 s na contração ou elástico mais forte.',
    safety: 'Verifique o elástico antes de usar; nunca solte a tensão de forma brusca.'
  }),
  ex({
    id: 'for-004', name: 'Prancha com toque no ombro', category: 'forca',
    level: 'intermediario', positions: ['universal'],
    objective: 'Estabilidade de core sob perturbação, essencial para o salto e a defesa.',
    capacity: 'Estabilidade de tronco e antirrotação', muscles: 'Core, glúteos, ombros',
    equipment: ['Colchonete'], locations: ['Casa', 'Academia convencional', 'Quadra'],
    sets: '3', reps: '20 toques (10 por lado)', duration: 8, rest: '45 s', intensity: 'Média (RPE 5)',
    start: 'Na posição de prancha alta, mãos sob os ombros, pés afastados na largura do quadril.',
    steps: [
      'Alinhe cabeça, coluna e quadril em uma linha reta.',
      'Contraia o abdômen e os glúteos para travar o tronco.',
      'Retire uma mão do chão e toque o ombro oposto, sem girar o quadril.',
      'Retorne a mão ao chão e repita com a outra mão.',
      'Mantenha o ritmo lento e controlado, respirando normalmente.',
      'Se o quadril começar a cair, encerre a série.'
    ],
    errors: ['Quadril subindo ou afundando', 'Rodar o tronco a cada toque', 'Prender a respiração'],
    corrections: ['Imagine um copo de água nas costas', 'Pés mais afastados para mais estabilidade', 'Respire a cada toque'],
    easier: 'Prancha nos joelhos, sem toque.',
    harder: 'Prancha baixa (antebraços) com toque alternado.',
    safety: 'Interrompa se sentir dor lombar; a contração deve ser abdominal, não lombar.'
  }),
  ex({
    id: 'for-005', name: 'Panturrilha unilateral', category: 'forca',
    level: 'iniciante', positions: ['universal', 'central', 'ponteiro'],
    objective: 'Fortalece tornozelo e panturrilha para impulsão e prevenção de entorses.',
    capacity: 'Força de panturrilha e estabilidade de tornozelo', muscles: 'Gastrocnêmio, sóleo, tibial posterior',
    equipment: ['Nenhum equipamento adicional'], locations: ['Casa', 'Quadra', 'Academia convencional'],
    sets: '3', reps: '12 por perna', duration: 8, rest: '45 s', intensity: 'Média (RPE 5)',
    start: 'Em pé em uma perna, com a ponta do pé em um degrau e o calcanhar no ar.',
    steps: [
      'Apoie-se levemente na parede para manter o equilíbrio.',
      'Desça o calcanhar lentamente até sentir alongamento na panturrilha.',
      'Suba o mais alto possível, ficando na ponta do pé.',
      'Segure 1 s no topo e desça em 3 s.',
      'Mantenha o joelho estendido e o pé apontado à frente.',
      'Complete todas as repetições antes de trocar de perna.'
    ],
    errors: ['Fazer o movimento rápido e com impulso', 'Girar o pé para fora', 'Amplitude muito curta'],
    corrections: ['Conte 3 s na descida', 'Pé apontado à frente', 'Busque amplitude total, sem dor'],
    easier: 'Com as duas pernas, apoiando na parede.',
    harder: 'Com mochila leve nas costas ou pausa de 2 s no topo.',
    safety: 'Se houver histórico de entorse, faça descalço em superfície estável e evolua devagar.'
  }),

  /* ------------------------------ RESISTÊNCIA ---------------------------- */
  ex({
    id: 'res-001', name: 'Intervalado em quadra 30-30', category: 'resistencia',
    level: 'intermediario', positions: ['universal', 'ponteiro', 'oposto', 'libero'],
    objective: 'Desenvolver resistência específica para rallies longos.',
    capacity: 'Resistência anaeróbia e recuperação', muscles: 'Sistema cardiovascular, pernas, core',
    equipment: ['Cones'], locations: ['Quadra', 'Pista de corrida', 'Academia ao ar livre'],
    sets: '2 blocos', reps: '8 x (30 s esforço / 30 s trote)', duration: 20, rest: '3 min entre blocos', intensity: 'Alta (RPE 7-8)',
    start: 'Cones marcando 9 m, tênis de quadra, após 8 min de aquecimento.',
    steps: [
      'Faça 8 min de aquecimento progressivo (trote + mobilidade + deslocamentos).',
      'No sinal, desloque-se em ritmo forte entre os cones por 30 s.',
      'Nos 30 s seguintes, trotte leve, sem parar completamente.',
      'Repita 8 vezes mantendo a qualidade do deslocamento.',
      'Descanse 3 min e repita o bloco, se estiver com RPE abaixo de 8.',
      'Finalize com 5 min de trote regenerativo e respiração controlada.'
    ],
    errors: ['Iniciar rápido demais e cair no final', 'Parar completamente na recuperação', 'Ignorar a técnica sob fadiga'],
    corrections: ['Primeiro intervalo a 80% do máximo', 'Recuperação ativa sempre', 'Qualidade acima de quantidade'],
    easier: '4 x (20 s / 40 s), um bloco único.',
    harder: '10 x (30 s / 30 s) com mudanças de direção a cada 10 s.',
    safety: 'Hidratação antes, durante e depois. Não execute em calor extremo sem aclimatação.'
  }),
  ex({
    id: 'res-002', name: 'Circuito de resistência de salto', category: 'resistencia',
    level: 'avancado', positions: ['central', 'ponteiro', 'oposto'],
    objective: 'Manter qualidade de salto com fadiga acumulada.',
    capacity: 'Resistência de potência', muscles: 'Pernas, glúteos, panturrilhas, core',
    equipment: ['Cones', 'Caixa ou banco de treino'], locations: ['Quadra', 'Academia convencional'],
    sets: '3', reps: '6 saltos por estação', duration: 18, rest: '2 min entre circuitos', intensity: 'Alta (RPE 8)',
    start: 'Quatro estações montadas: salto vertical, deslocamento lateral, box jump baixo, prancha.',
    steps: [
      'Execute 6 saltos verticais máximos na estação 1, com pausa de 5 s entre eles.',
      'Desloque-se lateralmente 3 m na estação 2, em base baixa.',
      'Faça 6 subidas na caixa (40 cm) na estação 3, com aterrissagem suave.',
      'Sustente prancha de 30 s na estação 4.',
      'Passe para a estação seguinte com 30 s de trote leve.',
      'Ao final do circuito, descanse 2 min e repita, monitorando a queda de altura de salto.'
    ],
    errors: ['Saltos com aterrissagem rígida', 'Perder a técnica na terceira estação', 'Descanso insuficiente entre circuitos'],
    corrections: ['Aterrissagem silenciosa, joelhos flexionados', 'Reduza repetições se a técnica cair', 'Respeite 2 min completos'],
    easier: 'Duas estações e 4 repetições por estação.',
    harder: 'Adicione estação de bloqueio e aumente para 4 circuitos.',
    safety: 'Volume alto de saltos: exige 48 h de recuperação e supervisão técnica.'
  }),

  /* ------------------------------- VELOCIDADE ---------------------------- */
  ex({
    id: 'vel-001', name: 'Sprint 5-10-5 (pro agility)', category: 'velocidade',
    level: 'intermediario', positions: ['universal', 'libero', 'ponteiro'],
    objective: 'Melhorar aceleração, desaceleração e mudança de direção.',
    capacity: 'Velocidade e agilidade com mudança de direção', muscles: 'Pernas, glúteos, core',
    equipment: ['Cones'], locations: ['Quadra', 'Pista de corrida', 'Academia ao ar livre'],
    sets: '4', reps: '2 repetições', duration: 12, rest: '90 s', intensity: 'Alta (RPE 8)',
    start: 'Cones a 5 m, 10 m e 5 m formando uma linha; posição de saída em 3 apoios.',
    steps: [
      'Aqueca com 10 min de trote e mobilidade de quadril e tornozelo.',
      'No sinal, acelere 5 m até o cone central e toque o chão com a mão.',
      'Gire e acelere 10 m até o cone oposto, tocando o chão novamente.',
      'Retorne 5 m ao ponto de partida o mais rápido possível.',
      'Desacelere de forma controlada após a linha final.',
      'Descanse 90 s completos antes da próxima repetição.'
    ],
    errors: ['Desacelerar com o tronco ereto', 'Virar em círculos amplos', 'Pouco descanso entre repetições'],
    corrections: ['Baixe o centro de gravidade antes da curva', 'Plante o pé externo e cruze o interno', 'Mantenha 1:8 de trabalho:descanso'],
    easier: 'Distâncias de 3-6-3 m e ritmo de 80%.',
    harder: 'Sprint com estímulo visual (luz/comando) e saída reativa.',
    safety: 'Piso com aderência; aquecimento completo é obrigatório para evitar lesão de isquiotibiais.'
  }),
  ex({
    id: 'vel-002', name: 'Corrida com cadência e técnica', category: 'velocidade',
    level: 'iniciante', positions: ['universal'],
    objective: 'Melhorar eficiência de corrida e postura para deslocamentos.',
    capacity: 'Técnica de corrida e economia de movimento', muscles: 'Pernas, core, panturrilhas',
    equipment: ['Nenhum equipamento adicional'], locations: ['Pista de corrida', 'Quadra', 'Praia'],
    sets: '5', reps: '40 m', duration: 15, rest: '60 s', intensity: 'Média (RPE 5)',
    start: 'Em pé na pista, tronco ereto, braços flexionados a 90°.',
    steps: [
      'Corra 40 m em ritmo moderado, com passadas curtas e rápidas.',
      'Mantenha os pés caindo sob o quadril, não à frente do corpo.',
      'Conte 3 passos por segundo (cadência alta) e mantenha os ombros relaxados.',
      'Olhe 10 m à frente, sem olhar os pés.',
      'Na volta, caminhe 40 m recuperando a respiração pelo nariz.',
      'Repita 5 vezes, mantendo a mesma sensação de leveza.'
    ],
    errors: ['Passada longa com calcanhar à frente', 'Ombros elevados e punhos cerrados', 'Tronco inclinado para trás'],
    corrections: ['Aumente a cadência, não o comprimento', 'Relaxe mandíbula e mãos', 'Inclinação vem do tornozelo'],
    easier: '20 m em ritmo leve, 3 repetições.',
    harder: '40 m em progressão 60-80-90% de esforço.',
    safety: 'Superfície regular; aumente volume gradualmente (regra dos 10% semanais).'
  }),

  /* -------------------------------- AGILIDADE ---------------------------- */
  ex({
    id: 'agi-001', name: 'Escada de agilidade — padrões básicos', category: 'agilidade',
    level: 'iniciante', positions: ['universal', 'libero'],
    objective: 'Coordenação de pés e frequência de passos.',
    capacity: 'Agilidade de pés e coordenação', muscles: 'Panturrilhas, tibiais, adutores, core',
    equipment: ['Escada de agilidade', 'Cones'], locations: ['Quadra', 'Academia convencional', 'Casa'],
    sets: '3', reps: '4 passagens', duration: 12, rest: '60 s', intensity: 'Média (RPE 5)',
    start: 'No início da escada, joelhos levemente flexionados, braços à frente.',
    steps: [
      'Padrão 1: um pé por quadrado, com contatos rápidos e leves.',
      'Padrão 2: dois pés por quadrado (in-out), mantendo o ritmo.',
      'Padrão 3: passo lateral, entrando e saindo da escada.',
      'Mantenha o tronco estável e os braços em movimento coordenado.',
      'Olhe à frente, sem olhar os pés.',
      'Caminhe 30 s entre as passagens para recuperar.'
    ],
    errors: ['Olhar para os pés', 'Pisar forte e fazer barulho', 'Tronco balançando'],
    corrections: ['Olhar à frente, usar visão periférica', 'Contatos silenciosos na ponta dos pés', 'Core firme, braços ativos'],
    easier: 'Apenas o padrão 1, em ritmo lento.',
    harder: 'Combine dois padrões e adicione recepção de bola ao final.',
    safety: 'Escada fixa no chão para não escorregar.'
  }),
  ex({
    id: 'agi-002', name: 'Reação a estímulo sonoro', category: 'agilidade',
    level: 'intermediario', positions: ['universal', 'libero', 'levantador'],
    objective: 'Reduzir o tempo de reação a estímulos imprevisíveis.',
    capacity: 'Tempo de reação e primeira passada', muscles: 'Pernas, core, sistema nervoso',
    equipment: ['Cones'], locations: ['Quadra', 'Academia ao ar livre'],
    sets: '4', reps: '6 reações', duration: 10, rest: '60 s', intensity: 'Média/Alta (RPE 6)',
    start: 'No centro de quatro cones a 2 m, em base baixa, de costas para o parceiro.',
    steps: [
      'Feche os olhos ou olhe para baixo, aguardando o comando.',
      'Ao ouvir o sinal, identifique a direção e dê o primeiro passo.',
      'Acelere 2 m até o cone indicado e toque-o com a mão.',
      'Retorne ao centro e recupere a base imediatamente.',
      'Varie os comandos: números, palmas, nomes dos cones.',
      'Registre o tempo de reação subjetivo e a qualidade da primeira passada.'
    ],
    errors: ['Antecipar o comando', 'Primeiro passo longo e lento', 'Perder a base ao retornar'],
    corrections: ['Espere o sinal completo', 'Primeiro passo curto e explosivo', 'Retorno controlado em 2 passos'],
    easier: 'Comando visual e apenas dois cones.',
    harder: 'Dois estímulos simultâneos com escolha (ex.: cor x número).',
    safety: 'Não use em piso molhado; cuidado com colisões entre atletas.'
  }),

  /* -------------------------------- IMPULSÃO ----------------------------- */
  ex({
    id: 'imp-001', name: 'Salto vertical com contramovimento', category: 'impulsao',
    level: 'intermediario', positions: ['universal', 'central', 'ponteiro', 'oposto'],
    objective: 'Aumentar a altura de salto e a potência de membros inferiores.',
    capacity: 'Potência de salto', muscles: 'Glúteos, quadríceps, panturrilhas, core',
    equipment: ['Nenhum equipamento adicional'], locations: ['Quadra', 'Academia convencional', 'Casa'],
    sets: '4', reps: '5 saltos', duration: 12, rest: '90 s', intensity: 'Alta (RPE 7-8)',
    start: 'Em pé, pés na largura dos ombros, mãos na cintura.',
    steps: [
      'Faça um agachamento rápido até 1/4 da amplitude, levando os braços para trás.',
      'Reverta imediatamente, estendendo tornozelos, joelhos e quadril.',
      'Salte o mais alto possível, com os braços subindo à frente.',
      'Aterrisse com os dois pés, joelhos flexionados e quadril para trás.',
      'Absorva o impacto em 2 s e retorne à posição inicial.',
      'Realize no máximo 5 saltos por série para preservar a qualidade.'
    ],
    errors: ['Pausa entre a descida e o salto', 'Aterrissagem com joelhos travados', 'Saltos com fadiga e perda de altura'],
    corrections: ['Movimento contínuo e explosivo', 'Aterrissagem silenciosa e macia', 'Encerre a série quando a altura cair'],
    easier: 'Salto com contramovimento sem máxima intensidade (70%).',
    harder: 'Salto com carga leve (colete) ou salto sobre barreira baixa.',
    safety: 'Máximo de 40 saltos de alta intensidade por sessão; 48 h entre sessões intensas.'
  }),
  ex({
    id: 'imp-002', name: 'Saltos em caixa (box jump)', category: 'impulsao',
    level: 'avancado', positions: ['central', 'ponteiro', 'oposto'],
    objective: 'Desenvolver potência e taxa de produção de força.',
    capacity: 'Potência explosiva', muscles: 'Glúteos, quadríceps, panturrilhas',
    equipment: ['Caixa ou banco de treino'], locations: ['Academia convencional', 'Quadra'],
    sets: '4', reps: '5 saltos', duration: 12, rest: '2 min', intensity: 'Alta (RPE 8)',
    start: 'A 30 cm da caixa (40-50 cm), pés na largura do quadril.',
    steps: [
      'Faça uma pequena flexão de joelhos e quadril, com os braços atrás.',
      'Salte para cima e para frente, aterrissando com os dois pés na caixa.',
      'Aterrisse com os joelhos flexionados, quadril para trás e tronco à frente.',
      'Fique em pé completamente na caixa, estabilizando por 1 s.',
      'Desça caminhando ou com um passo à frente, nunca saltando de volta.',
      'Reorganize a posição e repita, mantendo a mesma altura.'
    ],
    errors: ['Saltar para descer da caixa', 'Aterrissar com uma perna antes da outra', 'Escolher caixa alta demais'],
    corrections: ['Desça sempre com um passo', 'Aterrissagem simétrica e silenciosa', 'Altura em que você aterrissa com controle'],
    easier: 'Caixa de 20-30 cm e saltos com pausa completa.',
    harder: 'Aumente 5 cm apenas quando a aterrissagem estiver consistente.',
    safety: 'Risco de lesão no tendão de Aquiles em aterrissagens duras. Nunca use caixa instável.'
  }),

  /* ------------------------------- MOBILIDADE ---------------------------- */
  ex({
    id: 'mob-001', name: 'Mobilidade de tornozelo na parede', category: 'mobilidade',
    level: 'iniciante', positions: ['universal', 'central', 'libero'],
    objective: 'Ganhar amplitude de dorsiflexão para agachar e saltar melhor.',
    capacity: 'Mobilidade de tornozelo', muscles: 'Sóleo, gastrocnêmio, cápsula posterior',
    equipment: ['Nenhum equipamento adicional'], locations: ['Casa', 'Quadra', 'Academia convencional'],
    sets: '3', reps: '10 por lado', duration: 6, rest: '30 s', intensity: 'Baixa (RPE 2-3)',
    start: 'De frente para a parede, pé a 10 cm dela, joelho alinhado ao segundo dedo.',
    steps: [
      'Mantenha o calcanhar totalmente apoiado no chão durante todo o movimento.',
      'Leve o joelho à frente, em direção à parede, sem deixá-lo cair para dentro.',
      'Pare no primeiro ponto de tensão, sem dor.',
      'Segure 2 s e retorne lentamente.',
      'Repita 10 vezes e compare a amplitude com o outro lado.',
      'Se o joelho tocar a parede facilmente, afaste o pé 2 cm e recomece.'
    ],
    errors: ['Levantar o calcanhar', 'Forçar além do ponto de dor', 'Deixar o joelho entrar'],
    corrections: ['Pressão constante no calcanhar', 'Trabalhe em amplitude indolor', 'Empurre o joelho para fora com a mão, se necessário'],
    easier: 'Sentado, com faixa elástica tracionando o tornozelo.',
    harder: 'Afaste o pé mais 2-3 cm da parede mantendo o calcanhar apoiado.',
    safety: 'Não force se houver histórico de entorse recente; procure avaliação.'
  }),
  ex({
    id: 'mob-002', name: 'Mobilidade de quadril 90/90', category: 'mobilidade',
    level: 'intermediario', positions: ['universal', 'levantador', 'central'],
    objective: 'Ganhar rotação de quadril para bloqueio, defesa e agachamento.',
    capacity: 'Mobilidade de quadril', muscles: 'Glúteos, piriforme, adutores, iliopsoas',
    equipment: ['Colchonete'], locations: ['Casa', 'Academia convencional', 'Quadra'],
    sets: '3', reps: '8 transições', duration: 8, rest: '30 s', intensity: 'Baixa (RPE 3)',
    start: 'Sentado no chão, perna da frente flexionada a 90° e a de trás também a 90°.',
    steps: [
      'Sente com as costas eretas e as mãos apoiadas atrás do quadril.',
      'Mantenha o pé da frente apoiado e o joelho alinhado ao tornozelo.',
      'Gire o tronco em direção à perna da frente até sentir alongamento no glúteo.',
      'Segure 3 s, respirando profundamente.',
      'Transicione para o outro lado passando os dois joelhos pelo centro.',
      'Repita 8 transições completas, sem usar as mãos para se impulsionar.'
    ],
    errors: ['Arredondar as costas', 'Forçar o joelho no chão com dor', 'Transição rápida e sem controle'],
    corrections: ['Alongue a coluna para cima antes de girar', 'Mantenha o joelho acima do tornozelo', 'Conte 3 s em cada lado'],
    easier: 'Sentado em uma cadeira, com rotação de tronco assistida.',
    harder: 'Transição 90/90 sem apoio das mãos, com tronco ereto.',
    safety: 'Evite se houver dor no quadril ou hérnia sintomática; procure orientação.'
  }),

  /* ------------------------------ COORDENAÇÃO ---------------------------- */
  ex({
    id: 'coo-001', name: 'Malabarismo com duas bolas', category: 'coordenacao',
    level: 'intermediario', positions: ['levantador', 'libero', 'universal'],
    objective: 'Desenvolver coordenação mãos-olhos e ritmo.',
    capacity: 'Coordenação visomotora', muscles: 'Mãos, antebraços, ombros, visão periférica',
    equipment: ['Bola de voleibol'], locations: ['Casa', 'Quadra', 'Academia convencional'],
    sets: '3', reps: '30 s contínuos', duration: 8, rest: '45 s', intensity: 'Baixa (RPE 3)',
    start: 'Em pé, duas bolas de voleibol (ou tênis) nas mãos, cotovelos flexionados.',
    steps: [
      'Lance a bola 1 da mão direita em arco de 40 cm, acima da altura dos olhos.',
      'Quando a bola 1 estiver no ponto mais alto, lance a bola 2 da esquerda.',
      'Receba a bola 1 com a esquerda e a bola 2 com a direita.',
      'Mantenha os lançamentos na mesma altura e no mesmo ritmo.',
      'Continue por 30 s sem deixar as bolas caírem.',
      'Ao errar, recomece sem pausa e conte quantas repetições conseguiu.'
    ],
    errors: ['Lançar as bolas em alturas diferentes', 'Olhar apenas uma das bolas', 'Apertar as bolas com força'],
    corrections: ['Marque um ponto fixo de lançamento', 'Use visão periférica, olhos no centro', 'Mãos relaxadas, contato suave'],
    easier: 'Uma bola e um quique no chão entre lançamentos.',
    harder: 'Três bolas ou malabarismo andando em linha reta.',
    safety: 'Use bolas leves para não sobrecarregar os dedos.'
  }),
  ex({
    id: 'coo-002', name: 'Escada de ritmo + passe', category: 'coordenacao',
    level: 'avancado', positions: ['levantador', 'libero'],
    objective: 'Executar fundamento técnico sob tarefa dupla de coordenação.',
    capacity: 'Coordenação com tarefa dupla', muscles: 'Pernas, core, ombros, mãos',
    equipment: ['Escada de agilidade', 'Bola de voleibol'], locations: ['Quadra', 'Academia convencional'],
    sets: '4', reps: '6 passagens', duration: 12, rest: '60 s', intensity: 'Média/Alta (RPE 7)',
    start: 'Na escada de agilidade, com um parceiro a 2 m segurando uma bola.',
    steps: [
      'Execute o padrão de escada em ritmo moderado.',
      'Ao final da escada, receba um passe do parceiro com toque por cima.',
      'Devolva o passe com precisão e retorne ao início da escada.',
      'Mantenha o mesmo padrão de pés mesmo após o passe.',
      'Varie o tipo de passe: toque, manchete, passe de costas.',
      'Aumente a velocidade apenas quando o padrão permanecer limpo.'
    ],
    errors: ['Perder o padrão de pés ao receber a bola', 'Olhar apenas a bola', 'Acelerar antes de dominar'],
    corrections: ['Automatize a escada primeiro', 'Alterne a atenção: pés, depois bola', 'Progressão: lento e correto'],
    easier: 'Escada sem bola + passe parado em seguida.',
    harder: 'Passe aleatório (alto, baixo, lateral) durante a escada.',
    safety: 'Não execute em piso escorregadio; escada fixa.'
  }),

  /* ---------------------------- CONDICIONAMENTO -------------------------- */
  ex({
    id: 'con-001', name: 'Circuito metabólico 4 estações', category: 'condicionamento',
    level: 'intermediario', positions: ['universal'],
    objective: 'Melhorar condicionamento geral com padrões úteis ao voleibol.',
    capacity: 'Condicionamento cardiorrespiratório e força resistente', muscles: 'Corpo inteiro',
    equipment: ['Cones', 'Colchonete', 'Halteres'], locations: ['Academia convencional', 'Quadra', 'Casa'],
    sets: '3', reps: '40 s por estação', duration: 22, rest: '20 s entre estações / 2 min entre circuitos', intensity: 'Alta (RPE 7)',
    start: 'Quatro estações: agachamento, prancha, deslocamento lateral, remada com elástico.',
    steps: [
      'Faça 8 min de aquecimento com mobilidade e trote leve.',
      'Estação 1: agachamentos por 40 s em ritmo constante.',
      'Estação 2: prancha com toque no ombro por 40 s.',
      'Estação 3: deslocamento lateral entre cones por 40 s.',
      'Estação 4: remada com elástico por 40 s.',
      'Descanse 20 s entre estações e 2 min entre circuitos.'
    ],
    errors: ['Executar tudo em velocidade máxima e perder técnica', 'Ignorar o descanso', 'Não ajustar cargas'],
    corrections: ['Ritmo constante 7/10 de esforço', 'Use cronômetro', 'Carga que permita técnica perfeita'],
    easier: '30 s de trabalho e 30 s de descanso, 2 circuitos.',
    harder: 'Adicione 5ª estação de salto e 4 circuitos.',
    safety: 'Hidratação e monitoramento de RPE. Interrompa se houver tontura ou dor no peito.'
  }),

  /* --------------------------------- MENTAL ------------------------------ */
  ex({
    id: 'men-001', name: 'Rotina de pré-saque (respiração 4-6)', category: 'mental',
    level: 'iniciante', positions: ['universal'],
    objective: 'Criar rotina de concentração e controle de ativação antes do saque.',
    capacity: 'Regulação emocional e foco', muscles: 'Diafragma, atenção',
    equipment: ['Nenhum equipamento adicional'], locations: ['Casa', 'Quadra', 'Outros'],
    sets: '1', reps: '10 repetições', duration: 8, rest: '—', intensity: 'Baixa',
    start: 'Em pé, atrás da linha de saque, bola na mão.',
    steps: [
      'Inspire pelo nariz contando até 4, enchendo o abdômen.',
      'Segure 1 s e expire pela boca contando até 6, lentamente.',
      'Repita 3 ciclos, reduzindo a frequência cardíaca.',
      'Escolha o alvo e diga mentalmente uma palavra-chave ("alto e longo").',
      'Acomode a bola na mão e execute o saque com a mesma rotina sempre.',
      'Após o saque, registre o resultado sem julgamento e reinicie a rotina.'
    ],
    errors: ['Mudar a rotina conforme o placar', 'Prender a respiração no saque', 'Pensar no erro anterior'],
    corrections: ['Rotina fixa de 3 passos', 'Expire no momento do impacto', 'Use palavra-chave para reiniciar'],
    easier: 'Praticar a respiração sentado, fora da quadra.',
    harder: 'Aplicar a rotina em situação de pressão (saque com placar e consequência).',
    safety: 'Se sentir tontura, respire normalmente e retome depois.'
  }),
  ex({
    id: 'men-002', name: 'Visualização de jogada', category: 'mental',
    level: 'intermediario', positions: ['universal'],
    objective: 'Treinar tomada de decisão e confiança por meio da imagética.',
    capacity: 'Foco, antecipação e confiança', muscles: '—',
    equipment: ['Nenhum equipamento adicional'], locations: ['Casa', 'Outros'],
    sets: '1', reps: '5 cenas', duration: 10, rest: '—', intensity: 'Baixa',
    start: 'Sentado ou deitado, olhos fechados, ambiente silencioso.',
    steps: [
      'Respire profundamente 5 vezes para relaxar.',
      'Escolha uma situação específica (ex.: recepção de saque float no 5).',
      'Visualize em primeira pessoa: a posição dos pés, a trajetória da bola, o som do contato.',
      'Inclua a decisão: para onde o passe vai e como você se reposiciona.',
      'Repita a cena 5 vezes, sempre com o resultado desejado e realista.',
      'Abra os olhos e anote uma frase sobre a sensação da execução.'
    ],
    errors: ['Visualizar apenas o erro', 'Cenas vagas e sem detalhe sensorial', 'Fazer com pressa'],
    corrections: ['Visualize a correção, não o erro', 'Inclua sensações: som, tato, visão', 'Reserve 10 min sem interrupções'],
    easier: 'Cena curta de 5 s, com áudio guiado.',
    harder: 'Visualize situações de pressão com placar e adversário específico.',
    safety: 'Não substitui treino técnico; é complemento.'
  }),

  /* ------------------------------ VISÃO DE JOGO -------------------------- */
  ex({
    id: 'vis-001', name: 'Leitura de bloqueio (vídeo + decisão)', category: 'visao-de-jogo',
    level: 'intermediario', positions: ['levantador', 'ponteiro', 'oposto'],
    objective: 'Reconhecer padrões de bloqueio e escolher a melhor solução.',
    capacity: 'Leitura de jogo e tomada de decisão', muscles: '—',
    equipment: ['Nenhum equipamento adicional'], locations: ['Casa', 'Quadra', 'Outros'],
    sets: '1', reps: '15 clipes', duration: 15, rest: '—', intensity: 'Baixa',
    start: 'Vídeo de jogos (próprio time ou referência) pausado antes da decisão.',
    steps: [
      'Assista ao clipe até o momento anterior à decisão do levantador/atacante.',
      'Pause e descreva em voz alta: quantos bloqueadores, onde está a brecha.',
      'Escolha a ação que você executaria e justifique em uma frase.',
      'Retome o vídeo e compare sua escolha com a do atleta.',
      'Registre acertos e o padrão de erro (ex.: sempre escolher a diagonal).',
      'Ao final, defina um foco para o próximo treino de quadra.'
    ],
    errors: ['Assistir passivamente sem pausar', 'Julgar sem justificar', 'Focar só no resultado do ponto'],
    corrections: ['Pause sempre antes da decisão', 'Justifique com base no posicionamento', 'Avalie o processo, não o ponto'],
    easier: 'Clipes curtos com apenas duas opções de ataque.',
    harder: 'Clipes em velocidade real, sem pausa, com registro escrito.',
    safety: 'Pausas visuais a cada 20 min para descanso ocular.',
  }),
  ex({
    id: 'vis-002', name: 'Varredura de quadra (percepção)', category: 'visao-de-jogo',
    level: 'avancado', positions: ['levantador', 'libero', 'universal'],
    objective: 'Ampliar a visão periférica e a antecipação de posicionamento.',
    capacity: 'Percepção espacial e antecipação', muscles: 'Visão periférica, pescoço, core',
    equipment: ['Bola de voleibol', 'Cones'], locations: ['Quadra'],
    sets: '3', reps: '10 estímulos', duration: 12, rest: '60 s', intensity: 'Média (RPE 6)',
    start: 'No centro da quadra, olhos fixos em um alvo à frente (não na bola).',
    steps: [
      'Um parceiro movimenta-se com a bola por diferentes zonas da quadra.',
      'Mantenha os olhos no alvo fixo e perceba o parceiro pela visão periférica.',
      'Ao sinal, aponte com a mão a zona onde o parceiro está.',
      'Acerte a zona e imediatamente retorne o olhar ao alvo.',
      'Aumente progressivamente a velocidade do parceiro.',
      'Ao final, faça 5 min de passes mantendo a mesma consciência periférica.'
    ],
    errors: ['Mover a cabeça para seguir a bola', 'Perder o alvo fixo', 'Adivinhar sem observar'],
    corrections: ['Cabeça imóvel, apenas olhos', 'Use um ponto grande e contrastante', 'Peça feedback ao parceiro'],
    easier: 'Parceiro em ritmo lento e zonas amplas.',
    harder: 'Dois parceiros simultâneos em zonas diferentes.',
    safety: 'Faça pausas para evitar fadiga visual.'
  }),

  /* ------------------------------ RECUPERAÇÃO ---------------------------- */
  ex({
    id: 'rec-001-desc', name: 'Alongamento leve pós-treino', category: 'recuperacao',
    level: 'iniciante', positions: ['universal'],
    objective: 'Reduzir tensão muscular e facilitar a recuperação.',
    capacity: 'Flexibilidade e relaxamento', muscles: 'Panturrilhas, quadríceps, peitoral, dorsais',
    equipment: ['Colchonete'], locations: ['Casa', 'Quadra', 'Academia convencional'],
    sets: '1', reps: '30 s por grupo', duration: 12, rest: '—', intensity: 'Muito baixa (RPE 2)',
    start: 'Após o treino, em ambiente calmo, respiração tranquila.',
    steps: [
      'Alongue a panturrilha na parede por 30 s em cada perna.',
      'Alongue o quadríceps em pé, segurando o pé atrás, 30 s por lado.',
      'Abra o peitoral no batente da porta por 30 s.',
      'Alongue os dorsais com as mãos na parede e quadril para trás, 30 s.',
      'Respire profundamente em cada posição, sem balançar.',
      'Finalize com 1 min de respiração lenta e deitado.'
    ],
    errors: ['Fazer alongamento balístico', 'Ir até a dor', 'Prender a respiração'],
    corrections: ['Mantenha posição estática', 'Alongue até tensão leve', 'Respire 4-6'],
    easier: 'Reduza para 20 s por grupo.',
    harder: 'Adicione 5 min de respiração diafragmática guiada.',
    safety: 'Não alongue intensamente músculo com lesão recente.'
  }),
  ex({
    id: 'rec-002-desc', name: 'Respiração e down-regulation', category: 'recuperacao',
    level: 'iniciante', positions: ['universal'],
    objective: 'Baixar a ativação após treinos intensos e melhorar o sono.',
    capacity: 'Recuperação autonômica', muscles: 'Diafragma',
    equipment: ['Nenhum equipamento adicional'], locations: ['Casa', 'Outros'],
    sets: '1', reps: '5 min', duration: 6, rest: '—', intensity: 'Muito baixa',
    start: 'Deitado ou sentado confortavelmente, mãos no abdômen.',
    steps: [
      'Inspire pelo nariz por 4 s, sentindo o abdômen expandir.',
      'Expire pela boca por 6-8 s, lentamente.',
      'Repita por 5 min, sem forçar.',
      'Ao final, fique 1 min em silêncio observando a respiração natural.',
      'Registre a sensação de recuperação (1-10) no app.',
      'Evite telas por 20 min após a prática.'
    ],
    errors: ['Respirar pelo peito', 'Forçar expirações longas demais', 'Fazer enquanto usa o celular'],
    corrections: ['Mão no abdômen para sentir o movimento', 'Reduza para 4-5 se ficar desconfortável', 'Ambiente silencioso e escuro'],
    easier: '3 min de respiração natural consciente.',
    harder: '10 min com contagem 4-7-8.',
    safety: 'Interrompa se sentir tontura.'
  })
]

export const exerciseById = (id) => OFFICIAL_EXERCISES.find(e => e.id === id)
