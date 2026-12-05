-- ============================================================
-- VOLLEY PERFORMANCE — SEED DA BIBLIOTECA OFICIAL
-- Gerado automaticamente a partir de src/data/exercises.js
-- 45 exercícios • 18 categorias
-- Reexecutável: usa upsert pelo slug.
-- ============================================================

insert into public.account_types (id, name, description, sort_order) values
  ('aluno','Aluno vinculado','Atleta vinculado a um professor ou turma.',1),
  ('professor','Professor / Treinador','Gerencia turmas, alunos e treinos.',2),
  ('independente','Atleta independente','Monta os próprios treinos.',3),
  ('assistido','Treinador inteligente','Programa gerado a partir do questionário.',4),
  ('admin','Administração','Acesso restrito à administração da plataforma.',99)
on conflict (id) do update set name = excluded.name, description = excluded.description, sort_order = excluded.sort_order;

insert into public.exercises
  (slug, owner_id, is_official, status, name, description, category, positions, level,
   objective, capacity, muscles, equipment, locations, sets, reps, duration_min, rest,
   intensity, start_position, steps, errors, corrections, easier, harder, safety, media_url, source, validated_by)
values
(
  'tec-001', null, true, 'aprovado', 'Toque de controle na parede', 'Construir consistência no toque por cima e controle de bola.', 'tecnica',
  array['levantador','universal','libero'], 'iniciante', 'Construir consistência no toque por cima e controle de bola.', 'Controle de bola e coordenação mãos-olhos', 'Dedos, antebraço, ombro, core',
  array['Bola de voleibol','Parede'], array['Quadra','Casa'], '3', '30 toques', 10,
  '45 s', 'Baixa (RPE 3-4)', 'De pé a 1,5 m da parede, pés na largura dos ombros, bola na altura do peito.', array['Segure a bola com as duas mãos formando um triângulo com polegares e indicadores.','Lance a bola 40 cm acima da cabeça e posicione as mãos acima da testa.','Receba a bola na polpa dos dedos, nunca na palma, absorvendo o impacto com os cotovelos levemente flexionados.','Estenda pernas, tronco e braços ao mesmo tempo para empurrar a bola para a parede.','Toque o mesmo ponto da parede 30 vezes seguidas sem deixar a bola cair.','Mantenha o olhar na bola e o tronco estável durante toda a série.'], array['Bater a bola com a palma da mão (som seco)','Cotovelos muito abertos ou travados','Bola indo para trás da cabeça'], array['Pense em "amortecer e empurrar" com os dedos','Cotovelos a 45° do tronco','Ajuste o contato 5 cm à frente da testa'],
  'Faça sentado ou com bola mais leve, a 1 m da parede.', 'Alterne toque alto e toque baixo, ou aumente a distância para 3 m.', 'Unhas curtas. Interrompa se sentir dor na articulação dos dedos.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'tec-002', null, true, 'aprovado', 'Autopasse com deslocamento', 'Manter o controle do autopasse enquanto se desloca pela quadra.', 'tecnica',
  array['levantador','universal','ponteiro','oposto'], 'intermediario', 'Manter o controle do autopasse enquanto se desloca pela quadra.', 'Controle de bola em movimento e orientação espacial', 'Dedos, ombros, panturrilhas, core',
  array['Bola de voleibol'], array['Quadra'], '4', '20 m de deslocamento', 12,
  '60 s', 'Média (RPE 5)', 'Em pé na linha de fundo, bola nas mãos, joelhos levemente flexionados.', array['Faça um autopasse de 1,5 m de altura e dê o primeiro passo lateral.','Desloque-se em passadas curtas e rápidas, mantendo o tronco de frente.','Repita o autopasse a cada passo, sempre com as mãos acima da testa.','Ao chegar ao fim da linha, retorne em deslocamento lateral oposto.','Mantenha a bola dentro do seu "corredor" de visão periférica.','Termine com 10 autopasses parados para reequilibrar o padrão.'], array['Olhar para o chão durante o deslocamento','Passadas longas que desalinham o tronco','Autopasse muito baixo, forçando os dedos'], array['Olhar à frente, bola na periferia superior da visão','Passadas de 30-40 cm','Mantenha o ápice 1 m acima da cabeça'],
  'Deslocamento em linha reta, sem mudança de direção.', 'Adicione cones em zigue-zague e um passe de saída a cada 5 m.', 'Piso limpo e seco; tênis com boa aderência.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'tec-003', null, true, 'aprovado', 'Manchete com alvo fixo', 'Estabilizar a plataforma de manchete e a direção do passe.', 'tecnica',
  array['libero','ponteiro','central','universal'], 'iniciante', 'Estabilizar a plataforma de manchete e a direção do passe.', 'Precisão de manchete', 'Antebraço, ombros, quadríceps, glúteos',
  array['Bola de voleibol','Cones'], array['Quadra','Praia'], '4', '15 manchetes', 12,
  '60 s', 'Baixa/Média (RPE 4)', 'A 3 m de um alvo (cone ou caixa), pés afastados na largura dos ombros, bola na cintura.', array['Una as mãos com os polegares lado a lado e os antebraços formando uma superfície plana.','Flexione joelhos e quadril até a bola entrar na linha de visão, mantendo as costas retas.','Desloque o peso para a frente e estenda as pernas para encontrar a bola à frente do corpo.','Deixe a bola bater na parte interna dos antebraços, entre punho e cotovelo.','Direcione a bola empurrando o quadril e os ombros em direção ao alvo, sem "bater" com os braços.','Segure a pose final por 1 s para checar a direção do passe.'], array['Bater com os braços separados','Ficar ereto, sem flexionar os joelhos','Contato atrás do corpo'], array['Aproxime os cotovelos e trave os punhos','Desça até a bola, não espere que ela desça','Contato 20-30 cm à frente da linha do quadril'],
  'Use bola mais leve e distância de 2 m; permita quique antes da manchete.', 'Alvo móvel ou manchete após deslocamento lateral de 2 m.', 'Evite hiperextensão do punho; mantenha os joelhos alinhados aos pés.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'lev-001', null, true, 'aprovado', 'Levantamento de frente na parede', 'Automatizar o contato alto e a extensão simultânea do levantamento de frente.', 'levantamento',
  array['levantador'], 'iniciante', 'Automatizar o contato alto e a extensão simultânea do levantamento de frente.', 'Mecânica de levantamento e toque alto', 'Dedos, punhos, ombros, tríceps, core',
  array['Bola de voleibol','Parede'], array['Quadra','Casa'], '4', '20 levantamentos', 12,
  '45 s', 'Baixa (RPE 4)', 'De costas para a parede a 60 cm, bola nas mãos, um pé à frente do outro.', array['Posicione as mãos acima da testa, formando um triângulo com polegares e indicadores.','Flexione joelhos e quadril 10 cm, mantendo o tronco alto e o peso na parte da frente dos pés.','Lance a bola 30 cm acima das mãos e deixe-a voltar ao ponto de contato.','Ao tocar a bola, estenda tornozelos, joelhos, quadril e braços em sequência única.','Empurre a bola em arco alto até a parede, tocando sempre o mesmo ponto.','Recolha a bola com as mãos já em posição de contato para a repetição seguinte.'], array['Contato atrás da cabeça','Estender os braços antes das pernas','Cotovelos apontando para fora'], array['Contato à frente da testa, "olhando por baixo" da bola','Pense: pernas empurram, braços acompanham','Cotovelos alinhados ao eixo dos ombros'],
  'Sentado, sem deslocamento, com bola mais leve.', 'Afaste-se para 1,5 m e mantenha o arco de 2,5 m de altura.', 'Não trave os cotovelos no fim do movimento; mantenha leve flexão.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'lev-002', null, true, 'aprovado', 'Levantamento de costas (back set)', 'Executar o levantamento para trás com precisão e sem perder o equilíbrio.', 'levantamento',
  array['levantador'], 'intermediario', 'Executar o levantamento para trás com precisão e sem perder o equilíbrio.', 'Levantamento de costas e percepção espacial', 'Dedos, ombros, extensores da coluna, glúteos',
  array['Bola de voleibol','Parede'], array['Quadra'], '4', '15 repetições', 12,
  '60 s', 'Média (RPE 5)', 'De frente para a parede, a 1,2 m, bola na altura do peito.', array['Lance a bola acima e ligeiramente atrás da cabeça.','Leve o quadril 5 cm à frente e abra o peito, inclinando o tronco levemente para trás.','Coloque as mãos atrás da testa, com os dedos apontando para cima e para trás.','No contato, estenda pernas e quadril empurrando o corpo sob a bola.','Empurre a bola em arco para trás, em direção à parede, com os dedos por último.','Volte à posição neutra imediatamente, pronto para o próximo contato.'], array['Inclinar apenas a cabeça, sem o tronco','Contato muito baixo, na nuca','Perder o equilíbrio para trás'], array['Inclinação vem do quadril e do peito','Mãos atrás da testa, não atrás da nuca','Mantenha o peso nos metatarsos'],
  'Sem salto e com bola lançada por um parceiro a 1 m.', 'Alternar frente e costas sem aviso, com deslocamento de 1 m.', 'Atenção à lombar: mantenha o abdômen ativo durante toda a extensão.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'lev-003', null, true, 'aprovado', 'Deslocamento e levantamento com cone', 'Chegar à bola em deslocamento e ainda entregar um levantamento preciso.', 'levantamento',
  array['levantador'], 'intermediario', 'Chegar à bola em deslocamento e ainda entregar um levantamento preciso.', 'Deslocamento específico e estabilidade no contato', 'Pernas, core, ombros, dedos',
  array['Bola de voleibol','Cones'], array['Quadra'], '4', '8 repetições', 15,
  '75 s', 'Média/Alta (RPE 6-7)', 'Cone na posição 2/3, bola lançada por um parceiro 3 m à frente, em direção ao cone.', array['Parta da posição de expectativa, com os pés paralelos e o peso nos metatarsos.','Dê o primeiro passo na direção da bola, usando passadas curtas e rápidas.','Chegue antes da bola e pare com os pés paralelos, um à frente do outro.','Faça o contato alto, com as mãos acima da testa, mesmo em movimento.','Levante para a posição 4 (frente) ou 2 (costas), conforme o comando do parceiro.','Recupere a posição de base em 2 passos após o levantamento.'], array['Chegar atrasado e levantar com os braços baixos','Fazer o último passo longo demais','Não recuperar a base após o contato'], array['Antecipe a leitura do lançamento','Último passo curto para frear o corpo','Regra: contato, aterrissagem, base'],
  'Lançamento mais alto e mais lento, deslocamento de 2 m.', 'Dois lançamentos consecutivos com direções opostas.', 'Cuidado com colisões: defina corredores de deslocamento antes de iniciar.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'lev-004', null, true, 'aprovado', 'Distribuição 4-3-2 com leitura de bloqueio', 'Decidir a distribuição em função da leitura do bloqueio adversário.', 'levantamento',
  array['levantador'], 'avancado', 'Decidir a distribuição em função da leitura do bloqueio adversário.', 'Tomada de decisão e visão de jogo', 'Dedos, ombros, core, pernas',
  array['Bola de voleibol','Rede','Cones'], array['Quadra'], '4', '10 distribuições', 18,
  '90 s', 'Alta (RPE 7)', 'Levantador na posição 2/3, com dois bloqueadores de referência e atacantes nas posições 4, 3 e 2.', array['Antes do contato, faça uma varredura visual: bloqueio, atacantes disponíveis, passe.','Identifique quantos bloqueadores estão comprometidos com o central e onde está a brecha.','No contato, mantenha a bola alta e o tronco estável para preservar todas as opções.','Decida no último instante possível e execute o levantamento com o mesmo gesto para todas as opções.','Após a distribuição, observe a resposta do bloqueio e registre mentalmente o padrão.','A cada 5 repetições, troque o critério de decisão (bloqueio de 1, de 2, defesa aberta).'], array['Decidir antes de ver o bloqueio','Gestos diferentes que denunciam a escolha','Levantamento baixo que limita as opções'], array['Regra "olhos primeiro, mãos depois"','Padronize o tempo de contato e a altura','Mantenha o ápice 1 m acima da rede'],
  'Bloqueio estático (sem deslocamento) e apenas duas opções de ataque.', 'Bloqueio ativo + regra de pontuação que pune repetir a mesma escolha.', 'Aquecimento de ombro prévio; volume de saltos controlado.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'rec-001', null, true, 'aprovado', 'Recepção de saque em plataforma', 'Receber saque float com plataforma estável e passe para a zona de levantamento.', 'recepcao',
  array['libero','ponteiro','oposto','universal'], 'iniciante', 'Receber saque float com plataforma estável e passe para a zona de levantamento.', 'Recepção e precisão de passe', 'Antebraços, ombros, pernas, core',
  array['Bola de voleibol'], array['Quadra'], '5', '10 recepções', 15,
  '60 s', 'Média (RPE 5)', 'Na posição de recepção, 4 m da rede, joelhos flexionados, peso na parte da frente dos pés.', array['Adote base ampla (um pouco mais que a largura dos ombros) e tronco inclinado à frente.','Antes do saque, faça um pequeno movimento de "pulo de ajuste" para soltar as pernas.','Leia a trajetória e desloque-se com passos curtos até ficar atrás da bola.','Una as mãos e apresente a plataforma antes do contato, com os braços paralelos às coxas.','Deixe a bola bater na plataforma e redirecione com a extensão das pernas, não com os braços.','Termine o passe na zona de levantamento e recupere a base imediatamente.'], array['Receber com os braços altos e rígidos','Ficar plantado esperando a bola','Olhar para o alvo em vez da bola'], array['Plataforma baixa, na altura do quadril','Pulo de ajuste antes de cada saque','Olhos na bola até o contato, alvo na visão periférica'],
  'Saque por baixo, mais lento, a 6 m de distância.', 'Saque float com direção variada e alvo de passe de 1,5 m de diâmetro.', 'Não "chutar" a bola com os braços: risco de sobrecarga no ombro.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'rec-002', null, true, 'aprovado', 'Recepção com deslocamento lateral', 'Receber fora do corpo mantendo a qualidade do passe.', 'recepcao',
  array['libero','ponteiro'], 'intermediario', 'Receber fora do corpo mantendo a qualidade do passe.', 'Deslocamento lateral e controle de plataforma', 'Adutores, glúteos, core, antebraços',
  array['Bola de voleibol'], array['Quadra'], '4', '8 por lado', 15,
  '60 s', 'Média/Alta (RPE 6)', 'No centro de dois alvos, a 4 m da rede, parceiro com bola a 6 m.', array['Saia da posição neutra com um passo cruzado para o lado da bola.','Mantenha o tronco de frente para a rede durante o deslocamento.','No último passo, plante o pé externo e abra o quadril para alinhar a plataforma.','Apresente a plataforma à frente do corpo, mesmo que a bola esteja ao lado.','Redirecione com o tronco, girando levemente o quadril para o alvo.','Recupere o centro em 2 passos e prepare-se para a próxima leitura.'], array['Cruzar as pernas e perder o equilíbrio','Girar de costas para a rede','Plataforma atrás do corpo'], array['Passo cruzado seguido de passo de ajuste','Ombro interno apontando para o alvo','Sempre "abra" a plataforma para a bola'],
  'Deslocamento de 1 m e lançamento lento.', 'Dois saques consecutivos para lados opostos, com 3 s de intervalo.', 'Fortaleça adutores; evite abrir demais a passada em piso escorregadio.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'rec-003', null, true, 'aprovado', 'Recepção de saque viagem (topspin)', 'Absorver saque com rotação e manter passe jogável sob pressão.', 'recepcao',
  array['libero','ponteiro','oposto'], 'avancado', 'Absorver saque com rotação e manter passe jogável sob pressão.', 'Absorção de impacto e estabilidade sob pressão', 'Antebraços, ombros, core, pernas',
  array['Bola de voleibol'], array['Quadra'], '5', '8 recepções', 16,
  '75 s', 'Alta (RPE 7)', 'Posição de recepção a 4,5 m da rede, parceiro na linha de fundo contrária.', array['Recue 1 m em relação à posição de saque float: a bola chega mais rápida e mais funda.','Mantenha a plataforma mais firme e ligeiramente mais alta para absorver a rotação.','Receba a bola à frente do corpo e "ceda" 10 cm com os braços no impacto.','Não tente direcionar com força: use a energia da bola e apenas redirecione.','Se a bola estiver muito rápida, priorize altura de passe em vez de precisão.','Recupere a base e comunique ao levantador a qualidade do passe.'], array['Bater na bola em vez de absorver','Plataforma mole, que faz a bola "morrer"','Recuar tarde demais'], array['Cotovelos levemente flexionados no impacto','Punhos travados e antebraços firmes','Ajuste a profundidade antes do saque'],
  'Saque viagem em velocidade reduzida e distância menor.', 'Sequência de 3 saques com alvos diferentes, pontuando a qualidade do passe.', 'Proteja os antebraços em séries longas; interrompa se houver dor óssea.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'ata-001', null, true, 'aprovado', 'Passada de ataque em 4 passos', 'Automatizar a passada e a conversão de velocidade horizontal em salto.', 'ataque',
  array['ponteiro','oposto','central'], 'iniciante', 'Automatizar a passada e a conversão de velocidade horizontal em salto.', 'Mecânica de passada e impulsão', 'Glúteos, quadríceps, panturrilhas, core',
  array['Bola de voleibol','Rede'], array['Quadra','Praia'], '5', '6 saltos', 15,
  '75 s', 'Média (RPE 6)', 'Na linha de ataque, de frente para a rede, a 3 m do ponto de salto.', array['Passo 1 (direito): passo de aproximação, curto, com o tronco começando a inclinar.','Passo 2 (esquerdo): passo longo e acelerado, baixando o centro de gravidade.','Passo 3 (direito): passo de "freio", plantando o calcanhar e levando os braços para trás.','Passo 4: feche com o pé esquerdo à frente, joelhos flexionados, braços atrás do corpo.','Estenda pernas e braços simultaneamente, saltando para cima e à frente.','Aterrisse com os dois pés, joelhos flexionados, absorvendo o impacto.'], array['Passada longa demais que chega embaixo da rede','Parar antes de saltar','Aterrissar com as pernas estendidas'], array['Ritmo "curto-longo-curto-fecha"','Salto contínuo, sem pausa','Flexione joelhos e quadril na queda'],
  'Sem salto: apenas marcação dos 4 passos no chão.', 'Passada com bola lançada e ataque após o salto.', 'Aterrissagem em piso absorvente; não faça volume alto de saltos em dias consecutivos.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'ata-002', null, true, 'aprovado', 'Ataque com bola lançada (standing spike)', 'Desenvolver o contato alto e o golpe com o braço dominante.', 'ataque',
  array['ponteiro','oposto','universal'], 'iniciante', 'Desenvolver o contato alto e o golpe com o braço dominante.', 'Golpe e coordenação de braço', 'Ombro, peitoral, dorsais, core, dedos',
  array['Bola de voleibol'], array['Quadra'], '4', '8 ataques', 15,
  '60 s', 'Média (RPE 5)', 'Em pé a 2 m da rede, com a bola lançada pelo parceiro 1,5 m acima do ombro.', array['Posicione-se com o ombro não dominante apontando para a rede.','Abra o braço dominante para trás, com o cotovelo alto e a palma da mão para cima.','Salte (ou fique em pé, na versão inicial) e leve a mão livre à frente para "mirar".','No ponto mais alto, ataque com o braço estendido, contato na parte de cima da bola.','Flexione o punho no final do golpe, direcionando a bola para baixo e à frente.','Aterrisse equilibrado e já em posição de defesa.'], array['Cotovelo baixo no impacto','Bater com a palma em vez da mão aberta','Contato atrás da cabeça'], array['Cotovelo acima do ombro, "alto e atrás"','Mão firme, dedos abertos, punho ativo','Contato à frente da linha do ombro'],
  'Em pé, bola lançada mais alta e sem rede.', 'Com salto e alvo de 1 m² na quadra adversária.', 'Aquecimento de manguito rotador antes de qualquer série de ataques.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'ata-003', null, true, 'aprovado', 'Ataque de fundo (back row)', 'Atacar da linha de fundo com potência controlada e leitura de bloqueio.', 'ataque',
  array['ponteiro','oposto','libero'], 'avancado', 'Atacar da linha de fundo com potência controlada e leitura de bloqueio.', 'Potência de ataque e ajuste de trajetória', 'Cadeia posterior, ombro, core',
  array['Bola de voleibol','Rede'], array['Quadra'], '5', '8 ataques', 18,
  '90 s', 'Alta (RPE 8)', 'A 6 m da rede, com levantamento vindo da posição 2/3.', array['Ajuste a passada para saltar de trás da linha de 3 m.','Leia o bloqueio durante a aproximação, identificando a linha ou a diagonal.','Salte mantendo o tronco ligeiramente atrás da bola para atacar com ângulo.','No contato, acelere o braço e ajuste a direção com o ombro, não com o punho.','Escolha entre bola forte na diagonal, bola colocada na linha ou "shove" no bloqueio.','Aterrisse fora da zona de conflito e prepare a transição para defesa.'], array['Saltar de dentro da linha de 3 m','Sempre atacar a mesma direção','Perder o equilíbrio no ar'], array['Marque a linha com o pé de impulsão','Varie a direção a cada 3 ataques','Mantenha o core firme e os olhos no alvo'],
  'Levantamento mais alto e sem bloqueio.', 'Bloqueio de dois com regra de pontuação por eficiência.', 'Volume de saltos máximo de 60 por sessão para atletas avançados.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'blo-001', null, true, 'aprovado', 'Bloqueio individual — tempo de salto', 'Sincronizar o salto do bloqueio com o tempo do atacante.', 'bloqueio',
  array['central','ponteiro','oposto'], 'iniciante', 'Sincronizar o salto do bloqueio com o tempo do atacante.', 'Tempo de reação e timing de salto', 'Pernas, core, ombros',
  array['Bola de voleibol','Rede'], array['Quadra'], '4', '8 saltos', 12,
  '60 s', 'Média (RPE 5)', 'A 50 cm da rede, na posição 3, com um atacante do outro lado.', array['Adote posição de expectativa com as mãos na altura do peito e os pés paralelos.','Acompanhe a passada do atacante com os olhos, sem se antecipar.','Dê um passo de aproximação quando o atacante plantar o pé de impulsão.','Salte verticalmente com os braços estendidos acima da cabeça, mãos a 20 cm uma da outra.','Penetre as mãos 20-30 cm sobre a rede, com os dedos abertos e firmes.','Aterrisse com os dois pés e recupere a posição rapidamente.'], array['Saltar antes do atacante','Bater as mãos na rede','Olhar para a bola em vez do atacante'], array['Conte "passada, planta, salto" em voz alta','Mãos avançam na vertical, não na horizontal','Olhos na passada e no ombro do atacante'],
  'Atacante em ritmo lento, salto sem deslocamento.', 'Bloqueio com deslocamento de 2 m e atacante em velocidade real.', 'Não aterrisse com os pés sobre a linha central; cuidado com torção de tornozelo.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'blo-002', null, true, 'aprovado', 'Deslocamento lateral de bloqueio (2 passos)', 'Fechar o bloqueio duplo com deslocamento rápido e equilibrado.', 'bloqueio',
  array['central'], 'intermediario', 'Fechar o bloqueio duplo com deslocamento rápido e equilibrado.', 'Deslocamento lateral e leitura de jogo', 'Glúteos, adutores, panturrilhas',
  array['Rede','Cones'], array['Quadra'], '5', '6 deslocamentos', 14,
  '60 s', 'Alta (RPE 7)', 'Na posição 3, com cones marcando os pontos 2 e 4.', array['Parta da posição de expectativa, com o peso distribuído e as mãos prontas.','Dê um passo lateral curto com o pé mais próximo do lado de destino.','Aproxime o outro pé sem cruzar as pernas, mantendo a base estável.','Plante os pés paralelos antes de saltar, alinhando o ombro com o bloqueador parceiro.','Salte com os braços estendidos e feche o bloqueio (mãos próximas, sem espaços).','Aterrisse e retorne ao centro em 2 passos, pronto para a próxima leitura.'], array['Cruzar as pernas no deslocamento','Saltar em diagonal e invadir o parceiro','Chegar atrasado por passos longos'], array['Passo lateral + aproximação, nunca cruzado','Salto vertical após plantar','Use 4-6 passadas curtas em vez de 2 longas'],
  'Sem salto, apenas deslocamento e fechamento de mãos.', 'Leitura de levantamento com deslocamento para lados alternados.', 'Reforce tornozelos; use tornozeleira apenas se indicado por profissional.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'def-001', null, true, 'aprovado', 'Defesa baixa com reação', 'Defender bolas rasteiras com base baixa e reação rápida.', 'defesa',
  array['libero','ponteiro','oposto','universal'], 'iniciante', 'Defender bolas rasteiras com base baixa e reação rápida.', 'Reação e controle de bola baixa', 'Quadríceps, glúteos, core, antebraços',
  array['Bola de voleibol'], array['Quadra','Praia'], '4', '10 defesas', 12,
  '60 s', 'Média (RPE 6)', 'Na posição 5, joelhos flexionados, mãos à frente e abaixo da cintura.', array['Aguarde em base baixa, com o peso nos metatarsos e os calcanhares ligeiramente fora do chão.','Reaja ao estímulo (bola lançada) com o primeiro passo na direção correta.','Desloque-se com passadas curtas, mantendo a cabeça estável.','Abra a plataforma em direção à bola, com os braços paralelos ao chão.','Deixe a bola subir na plataforma, absorvendo com o corpo em vez de bater.','Levante-se rapidamente e recupere a base para o próximo estímulo.'], array['Ficar alto, com as pernas estendidas','Bater na bola com os braços','Cruzar os pés no primeiro passo'], array['Desça até que os joelhos cubram a ponta dos pés','Plataforma passiva, empurrando com as pernas','Primeiro passo sempre na direção da bola'],
  'Lançamento lento e próximo, bola mais leve.', 'Duas bolas seguidas com direções opostas e tempo de recuperação curto.', 'Evite hiperextensão lombar; mantenha o abdômen contraído.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'def-002', null, true, 'aprovado', 'Defesa de bola forte — posicionamento', 'Sustentar defesa de ataque forte sem perder a qualidade do controle.', 'defesa',
  array['libero','ponteiro'], 'intermediario', 'Sustentar defesa de ataque forte sem perder a qualidade do controle.', 'Absorção de impacto e posicionamento defensivo', 'Antebraços, core, pernas',
  array['Bola de voleibol'], array['Quadra'], '5', '8 defesas', 15,
  '75 s', 'Alta (RPE 7)', 'Posição 5/6, com atacante na posição 4 do outro lado.', array['Antes do ataque, leia o ombro e o braço do atacante para estimar a direção.','Ajuste a profundidade: 1 m à frente da linha de fundo para bolas na diagonal.','Mantenha a base baixa e as mãos um pouco mais altas para bolas fortes.','No impacto, "ceda" com os braços e o tronco para amortecer a bola.','Direcione a defesa para a zona 3, com altura suficiente para o levantador.','Recupere a posição e comunique a leitura ao bloqueio.'], array['Recuar até a linha de fundo e perder ângulo','Tentar "segurar" a bola com as mãos','Olhar para o bloqueio em vez do braço do atacante'], array['Fique 1 m à frente da linha, na diagonal do ataque','Use a plataforma e absorva com o corpo','Leia ombro, cotovelo e punho'],
  'Ataque em velocidade reduzida e direção anunciada.', 'Ataque com bloqueio e duas opções de direção.', 'Faça fortalecimento de antebraço e punho para séries repetidas de defesa forte.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'def-003', null, true, 'aprovado', 'Queda e recuperação (rolamento lateral)', 'Defender bolas distantes e voltar à posição com segurança.', 'defesa',
  array['libero','ponteiro','oposto'], 'avancado', 'Defender bolas distantes e voltar à posição com segurança.', 'Mergulho, rolamento e recuperação', 'Core, glúteos, ombros, pernas',
  array['Colchonete','Bola de voleibol'], array['Quadra','Academia convencional'], '4', '6 por lado', 15,
  '75 s', 'Alta (RPE 7)', 'Sobre colchonete, em base baixa, bola lançada 1,5 m ao lado.', array['Dê um passo largo na direção da bola e abaixe o quadril em direção ao chão.','Estenda o braço para alcançar a bola com a plataforma, mantendo o olhar nela.','Ao tocar o chão, role sobre o ombro e as costas, mantendo o queixo junto ao peito.','Complete o rolamento e use o impulso para voltar à posição de base.','Recupere o equilíbrio em 1-2 passos e prepare a próxima ação.','Repita para o outro lado, alternando o ombro de rolamento.'], array['Cair com a mão espalmada no chão','Rolar sobre a cabeça ou o pescoço','Perder a bola de vista'], array['Mão fechada e antebraço como apoio','Rolamento sobre o ombro, queixo no peito','Olhos na bola até o contato'],
  'Rolamento sem bola, em colchonete, em velocidade controlada.', 'Defesa com deslocamento de 3 m e recuperação com bola viva.', 'Obrigatório colchonete nas primeiras semanas; nunca execute em piso duro sem supervisão.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'saq-001', null, true, 'aprovado', 'Saque por baixo de precisão', 'Colocar o saque em alvos definidos com consistência.', 'saque',
  array['universal'], 'iniciante', 'Colocar o saque em alvos definidos com consistência.', 'Precisão de saque e controle de rotina', 'Ombro, core, pernas',
  array['Bola de voleibol'], array['Quadra'], '4', '10 saques', 12,
  '60 s', 'Baixa (RPE 4)', 'Atrás da linha de fundo, bola na mão não dominante, alvo (cone) na quadra adversária.', array['Posicione os pés em base estável, ombro não dominante apontando para o alvo.','Segure a bola na altura do quadril, com o braço estendido à frente.','Leve o braço dominante para trás, mantendo o punho firme e os dedos juntos.','Balance o braço à frente e acerte a parte de baixo da bola com o punho fechado.','Acompanhe o movimento do braço em direção ao alvo e mantenha o tronco estável.','Observe onde a bola caiu e ajuste 1 detalhe na próxima tentativa.'], array['Olhar para o chão no momento do impacto','Bater com a mão aberta','Rotina inconsistente entre saques'], array['Olhos no alvo, cabeça quieta','Punho fechado, superfície firme','Crie uma rotina de 3 passos e repita sempre'],
  'Alvo maior (2 m) e distância de 6 m.', 'Alvos nas zonas 1, 5 e 6, alternando a cada saque.', 'Aquecimento de ombro; evite séries longas com técnica fatigada.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'saq-002', null, true, 'aprovado', 'Saque float (tênis) consistente', 'Dominar o saque float com trajetória plana e sem rotação.', 'saque',
  array['ponteiro','central','oposto','levantador','universal'], 'intermediario', 'Dominar o saque float com trajetória plana e sem rotação.', 'Precisão e controle de trajetória', 'Ombro, core, cadeia posterior',
  array['Bola de voleibol'], array['Quadra'], '5', '8 saques', 15,
  '60 s', 'Média (RPE 6)', 'A 9 m da rede, bola na mão não dominante, alvo de 1,5 m na zona 5.', array['Adote a rotina: respire, olhe o alvo, acomode a bola na mão.','Lance a bola 80 cm à frente e 40 cm acima do ombro, sem rotação.','Dê 2-3 passos de aproximação e plante o pé de frente na direção do alvo.','Contate a bola no ponto mais alto possível, com a mão rígida e os dedos abertos.','Pare o movimento do braço no momento do impacto (golpe "seco", sem acompanhamento longo).','Observe a flutuação da bola e registre o resultado de cada saque.'], array['Lance alto demais e atrase o contato','Acompanhar o braço e gerar rotação','Bater com o punho em vez da mão firme'], array['Lance baixo e à frente, sempre no mesmo ponto','Interrompa o braço após o contato','Mão firme, dedos abertos, punho travado'],
  'Sem passos de aproximação e alvo maior.', 'Série de 10 saques com 7 acertos em alvo de 1 m, sob fadiga leve.', 'Volume máximo de 80 saques por sessão para evitar sobrecarga de ombro.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'saq-003', null, true, 'aprovado', 'Saque viagem com alvo (topspin)', 'Aplicar saque potente com rotação e colocação.', 'saque',
  array['ponteiro','oposto','universal'], 'avancado', 'Aplicar saque potente com rotação e colocação.', 'Potência de saque e precisão sob potência', 'Ombro, core, cadeia posterior, pernas',
  array['Bola de voleibol'], array['Quadra'], '5', '6 saques', 16,
  '90 s', 'Alta (RPE 8)', 'A 9 m da rede, alvo de 1 m na zona 1, bola na mão não dominante.', array['Faça a rotina completa: respiração, leitura do alvo, acomodação da bola.','Lance a bola 1,2 m à frente e ligeiramente à frente do ombro dominante.','Acelere a passada e plante o pé de impulsão apontando para o alvo.','No ponto alto, ataque a bola com a mão aberta, contato na parte de trás e de cima.','Promova a rotação com o movimento do punho para baixo e para frente.','Aterrisse dentro da quadra e prepare a defesa imediatamente.'], array['Lance a bola atrás da cabeça','Sacrificar precisão por potência','Não recuperar a posição após o saque'], array['Lance sempre à frente do ombro','Potência com alvo: 70% de força e 100% de direção','Saque é a primeira ação defensiva'],
  'Saque viagem com 60% de força e alvo de 2 m.', 'Série de 8 saques com 4 zonas alternadas e limite de 2 erros.', 'Monitorar dor de ombro; reduzir volume em semanas de competição.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'for-001', null, true, 'aprovado', 'Agachamento com peso corporal', 'Construir força de pernas e padrão de agachamento seguro.', 'forca',
  array['universal','levantador','central','ponteiro','oposto','libero'], 'iniciante', 'Construir força de pernas e padrão de agachamento seguro.', 'Força de membros inferiores', 'Quadríceps, glúteos, isquiotibiais, core',
  array['Nenhum equipamento adicional'], array['Casa','Academia convencional','Quadra'], '3', '12 repetições', 12,
  '60 s', 'Média (RPE 5-6)', 'Pés na largura dos ombros, pontas ligeiramente para fora, braços à frente do peito.', array['Distribua o peso igualmente entre os dois pés, com os calcanhares no chão.','Inicie o movimento levando o quadril para trás e para baixo, como se fosse sentar.','Desça até que as coxias fiquem próximas da paralela ao chão, mantendo o peito aberto.','Mantenha os joelhos alinhados com a direção dos pés, sem deixá-los cair para dentro.','Suba empurrando o chão com os pés inteiros, estendendo joelhos e quadril juntos.','Termine em pé, com o abdômen contraído, sem travar os joelhos.'], array['Levantar os calcanhares','Deixar os joelhos entrarem','Curvar a coluna no fundo do movimento'], array['Mantenha o peso no meio do pé','Empurre os joelhos para fora','Olhar à frente e peito aberto'],
  'Agachamento até um banco (caixa) para limitar a profundidade.', 'Agachamento com halteres ou pausa de 2 s no fundo.', 'Pare se sentir dor no joelho ou na lombar. Amplitude deve ser indolor.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'for-002', null, true, 'aprovado', 'Afundo com estabilidade', 'Força unilateral e controle do joelho para deslocamentos e saltos.', 'forca',
  array['universal','ponteiro','central','oposto'], 'intermediario', 'Força unilateral e controle do joelho para deslocamentos e saltos.', 'Força unilateral e estabilidade', 'Glúteos, quadríceps, adutores, core',
  array['Nenhum equipamento adicional','Halteres'], array['Casa','Academia convencional','Quadra'], '3', '10 por perna', 14,
  '75 s', 'Média/Alta (RPE 6-7)', 'Em pé, pés na largura do quadril, mãos na cintura ou com halteres leves.', array['Dê um passo à frente de aproximadamente 70 cm, mantendo o tronco ereto.','Desça o quadril verticalmente até o joelho de trás ficar próximo ao chão.','Mantenha o joelho da frente alinhado ao segundo dedo do pé.','Empurre o chão com o pé da frente para voltar à posição inicial.','Troque a perna e mantenha o mesmo tempo de descida em ambos os lados.','Ao final, faça 20 s de equilíbrio em uma perna para checar o controle.'], array['Passo curto que projeta o joelho à frente do pé','Inclinar o tronco à frente','Perder o equilíbrio para o lado'], array['Aumente o passo até o joelho ficar sobre o tornozelo','Peito aberto e olhar à frente','Ative o glúteo da perna de apoio'],
  'Afundo estático com apoio de uma mão na parede.', 'Afundo com halteres e pausa de 2 s na descida.', 'Evite se houver dor patelar; reduza a amplitude e procure avaliação.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'for-003', null, true, 'aprovado', 'Remada com elástico', 'Fortalece dorsais e manguito rotador, prevenindo lesões de ombro.', 'forca',
  array['universal','levantador','libero'], 'iniciante', 'Fortalece dorsais e manguito rotador, prevenindo lesões de ombro.', 'Força de costas e estabilidade escapular', 'Dorsais, romboides, bíceps, trapézio inferior',
  array['Elásticos'], array['Casa','Academia convencional','Quadra'], '3', '15 repetições', 10,
  '45 s', 'Baixa/Média (RPE 4-5)', 'Sentado ou em pé, elástico preso à frente na altura do peito, braços estendidos.', array['Segure o elástico com as duas mãos, palmas voltadas uma para a outra.','Ajuste a coluna ereta e o abdômen contraído, ombros longe das orelhas.','Puxe o elástico em direção ao peito, levando os cotovelos para trás.','Aproxime as escápulas no final do movimento, sem elevar os ombros.','Segure 1 s na contração e retorne lentamente, controlando a volta.','Mantenha o pescoço neutro durante toda a série.'], array['Encolher os ombros','Usar impulso do tronco','Soltar o elástico rapidamente'], array['Ombros para baixo e para trás','Tronco imóvel, movimento só nos braços','Conte 3 s na volta'],
  'Elástico mais leve e 10 repetições.', 'Pausa de 2 s na contração ou elástico mais forte.', 'Verifique o elástico antes de usar; nunca solte a tensão de forma brusca.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'for-004', null, true, 'aprovado', 'Prancha com toque no ombro', 'Estabilidade de core sob perturbação, essencial para o salto e a defesa.', 'forca',
  array['universal'], 'intermediario', 'Estabilidade de core sob perturbação, essencial para o salto e a defesa.', 'Estabilidade de tronco e antirrotação', 'Core, glúteos, ombros',
  array['Colchonete'], array['Casa','Academia convencional','Quadra'], '3', '20 toques (10 por lado)', 8,
  '45 s', 'Média (RPE 5)', 'Na posição de prancha alta, mãos sob os ombros, pés afastados na largura do quadril.', array['Alinhe cabeça, coluna e quadril em uma linha reta.','Contraia o abdômen e os glúteos para travar o tronco.','Retire uma mão do chão e toque o ombro oposto, sem girar o quadril.','Retorne a mão ao chão e repita com a outra mão.','Mantenha o ritmo lento e controlado, respirando normalmente.','Se o quadril começar a cair, encerre a série.'], array['Quadril subindo ou afundando','Rodar o tronco a cada toque','Prender a respiração'], array['Imagine um copo de água nas costas','Pés mais afastados para mais estabilidade','Respire a cada toque'],
  'Prancha nos joelhos, sem toque.', 'Prancha baixa (antebraços) com toque alternado.', 'Interrompa se sentir dor lombar; a contração deve ser abdominal, não lombar.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'for-005', null, true, 'aprovado', 'Panturrilha unilateral', 'Fortalece tornozelo e panturrilha para impulsão e prevenção de entorses.', 'forca',
  array['universal','central','ponteiro'], 'iniciante', 'Fortalece tornozelo e panturrilha para impulsão e prevenção de entorses.', 'Força de panturrilha e estabilidade de tornozelo', 'Gastrocnêmio, sóleo, tibial posterior',
  array['Nenhum equipamento adicional'], array['Casa','Quadra','Academia convencional'], '3', '12 por perna', 8,
  '45 s', 'Média (RPE 5)', 'Em pé em uma perna, com a ponta do pé em um degrau e o calcanhar no ar.', array['Apoie-se levemente na parede para manter o equilíbrio.','Desça o calcanhar lentamente até sentir alongamento na panturrilha.','Suba o mais alto possível, ficando na ponta do pé.','Segure 1 s no topo e desça em 3 s.','Mantenha o joelho estendido e o pé apontado à frente.','Complete todas as repetições antes de trocar de perna.'], array['Fazer o movimento rápido e com impulso','Girar o pé para fora','Amplitude muito curta'], array['Conte 3 s na descida','Pé apontado à frente','Busque amplitude total, sem dor'],
  'Com as duas pernas, apoiando na parede.', 'Com mochila leve nas costas ou pausa de 2 s no topo.', 'Se houver histórico de entorse, faça descalço em superfície estável e evolua devagar.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'res-001', null, true, 'aprovado', 'Intervalado em quadra 30-30', 'Desenvolver resistência específica para rallies longos.', 'resistencia',
  array['universal','ponteiro','oposto','libero'], 'intermediario', 'Desenvolver resistência específica para rallies longos.', 'Resistência anaeróbia e recuperação', 'Sistema cardiovascular, pernas, core',
  array['Cones'], array['Quadra','Pista de corrida','Academia ao ar livre'], '2 blocos', '8 x (30 s esforço / 30 s trote)', 20,
  '3 min entre blocos', 'Alta (RPE 7-8)', 'Cones marcando 9 m, tênis de quadra, após 8 min de aquecimento.', array['Faça 8 min de aquecimento progressivo (trote + mobilidade + deslocamentos).','No sinal, desloque-se em ritmo forte entre os cones por 30 s.','Nos 30 s seguintes, trotte leve, sem parar completamente.','Repita 8 vezes mantendo a qualidade do deslocamento.','Descanse 3 min e repita o bloco, se estiver com RPE abaixo de 8.','Finalize com 5 min de trote regenerativo e respiração controlada.'], array['Iniciar rápido demais e cair no final','Parar completamente na recuperação','Ignorar a técnica sob fadiga'], array['Primeiro intervalo a 80% do máximo','Recuperação ativa sempre','Qualidade acima de quantidade'],
  '4 x (20 s / 40 s), um bloco único.', '10 x (30 s / 30 s) com mudanças de direção a cada 10 s.', 'Hidratação antes, durante e depois. Não execute em calor extremo sem aclimatação.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'res-002', null, true, 'aprovado', 'Circuito de resistência de salto', 'Manter qualidade de salto com fadiga acumulada.', 'resistencia',
  array['central','ponteiro','oposto'], 'avancado', 'Manter qualidade de salto com fadiga acumulada.', 'Resistência de potência', 'Pernas, glúteos, panturrilhas, core',
  array['Cones','Caixa ou banco de treino'], array['Quadra','Academia convencional'], '3', '6 saltos por estação', 18,
  '2 min entre circuitos', 'Alta (RPE 8)', 'Quatro estações montadas: salto vertical, deslocamento lateral, box jump baixo, prancha.', array['Execute 6 saltos verticais máximos na estação 1, com pausa de 5 s entre eles.','Desloque-se lateralmente 3 m na estação 2, em base baixa.','Faça 6 subidas na caixa (40 cm) na estação 3, com aterrissagem suave.','Sustente prancha de 30 s na estação 4.','Passe para a estação seguinte com 30 s de trote leve.','Ao final do circuito, descanse 2 min e repita, monitorando a queda de altura de salto.'], array['Saltos com aterrissagem rígida','Perder a técnica na terceira estação','Descanso insuficiente entre circuitos'], array['Aterrissagem silenciosa, joelhos flexionados','Reduza repetições se a técnica cair','Respeite 2 min completos'],
  'Duas estações e 4 repetições por estação.', 'Adicione estação de bloqueio e aumente para 4 circuitos.', 'Volume alto de saltos: exige 48 h de recuperação e supervisão técnica.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'vel-001', null, true, 'aprovado', 'Sprint 5-10-5 (pro agility)', 'Melhorar aceleração, desaceleração e mudança de direção.', 'velocidade',
  array['universal','libero','ponteiro'], 'intermediario', 'Melhorar aceleração, desaceleração e mudança de direção.', 'Velocidade e agilidade com mudança de direção', 'Pernas, glúteos, core',
  array['Cones'], array['Quadra','Pista de corrida','Academia ao ar livre'], '4', '2 repetições', 12,
  '90 s', 'Alta (RPE 8)', 'Cones a 5 m, 10 m e 5 m formando uma linha; posição de saída em 3 apoios.', array['Aqueca com 10 min de trote e mobilidade de quadril e tornozelo.','No sinal, acelere 5 m até o cone central e toque o chão com a mão.','Gire e acelere 10 m até o cone oposto, tocando o chão novamente.','Retorne 5 m ao ponto de partida o mais rápido possível.','Desacelere de forma controlada após a linha final.','Descanse 90 s completos antes da próxima repetição.'], array['Desacelerar com o tronco ereto','Virar em círculos amplos','Pouco descanso entre repetições'], array['Baixe o centro de gravidade antes da curva','Plante o pé externo e cruze o interno','Mantenha 1:8 de trabalho:descanso'],
  'Distâncias de 3-6-3 m e ritmo de 80%.', 'Sprint com estímulo visual (luz/comando) e saída reativa.', 'Piso com aderência; aquecimento completo é obrigatório para evitar lesão de isquiotibiais.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'vel-002', null, true, 'aprovado', 'Corrida com cadência e técnica', 'Melhorar eficiência de corrida e postura para deslocamentos.', 'velocidade',
  array['universal'], 'iniciante', 'Melhorar eficiência de corrida e postura para deslocamentos.', 'Técnica de corrida e economia de movimento', 'Pernas, core, panturrilhas',
  array['Nenhum equipamento adicional'], array['Pista de corrida','Quadra','Praia'], '5', '40 m', 15,
  '60 s', 'Média (RPE 5)', 'Em pé na pista, tronco ereto, braços flexionados a 90°.', array['Corra 40 m em ritmo moderado, com passadas curtas e rápidas.','Mantenha os pés caindo sob o quadril, não à frente do corpo.','Conte 3 passos por segundo (cadência alta) e mantenha os ombros relaxados.','Olhe 10 m à frente, sem olhar os pés.','Na volta, caminhe 40 m recuperando a respiração pelo nariz.','Repita 5 vezes, mantendo a mesma sensação de leveza.'], array['Passada longa com calcanhar à frente','Ombros elevados e punhos cerrados','Tronco inclinado para trás'], array['Aumente a cadência, não o comprimento','Relaxe mandíbula e mãos','Inclinação vem do tornozelo'],
  '20 m em ritmo leve, 3 repetições.', '40 m em progressão 60-80-90% de esforço.', 'Superfície regular; aumente volume gradualmente (regra dos 10% semanais).', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'agi-001', null, true, 'aprovado', 'Escada de agilidade — padrões básicos', 'Coordenação de pés e frequência de passos.', 'agilidade',
  array['universal','libero'], 'iniciante', 'Coordenação de pés e frequência de passos.', 'Agilidade de pés e coordenação', 'Panturrilhas, tibiais, adutores, core',
  array['Escada de agilidade','Cones'], array['Quadra','Academia convencional','Casa'], '3', '4 passagens', 12,
  '60 s', 'Média (RPE 5)', 'No início da escada, joelhos levemente flexionados, braços à frente.', array['Padrão 1: um pé por quadrado, com contatos rápidos e leves.','Padrão 2: dois pés por quadrado (in-out), mantendo o ritmo.','Padrão 3: passo lateral, entrando e saindo da escada.','Mantenha o tronco estável e os braços em movimento coordenado.','Olhe à frente, sem olhar os pés.','Caminhe 30 s entre as passagens para recuperar.'], array['Olhar para os pés','Pisar forte e fazer barulho','Tronco balançando'], array['Olhar à frente, usar visão periférica','Contatos silenciosos na ponta dos pés','Core firme, braços ativos'],
  'Apenas o padrão 1, em ritmo lento.', 'Combine dois padrões e adicione recepção de bola ao final.', 'Escada fixa no chão para não escorregar.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'agi-002', null, true, 'aprovado', 'Reação a estímulo sonoro', 'Reduzir o tempo de reação a estímulos imprevisíveis.', 'agilidade',
  array['universal','libero','levantador'], 'intermediario', 'Reduzir o tempo de reação a estímulos imprevisíveis.', 'Tempo de reação e primeira passada', 'Pernas, core, sistema nervoso',
  array['Cones'], array['Quadra','Academia ao ar livre'], '4', '6 reações', 10,
  '60 s', 'Média/Alta (RPE 6)', 'No centro de quatro cones a 2 m, em base baixa, de costas para o parceiro.', array['Feche os olhos ou olhe para baixo, aguardando o comando.','Ao ouvir o sinal, identifique a direção e dê o primeiro passo.','Acelere 2 m até o cone indicado e toque-o com a mão.','Retorne ao centro e recupere a base imediatamente.','Varie os comandos: números, palmas, nomes dos cones.','Registre o tempo de reação subjetivo e a qualidade da primeira passada.'], array['Antecipar o comando','Primeiro passo longo e lento','Perder a base ao retornar'], array['Espere o sinal completo','Primeiro passo curto e explosivo','Retorno controlado em 2 passos'],
  'Comando visual e apenas dois cones.', 'Dois estímulos simultâneos com escolha (ex.: cor x número).', 'Não use em piso molhado; cuidado com colisões entre atletas.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'imp-001', null, true, 'aprovado', 'Salto vertical com contramovimento', 'Aumentar a altura de salto e a potência de membros inferiores.', 'impulsao',
  array['universal','central','ponteiro','oposto'], 'intermediario', 'Aumentar a altura de salto e a potência de membros inferiores.', 'Potência de salto', 'Glúteos, quadríceps, panturrilhas, core',
  array['Nenhum equipamento adicional'], array['Quadra','Academia convencional','Casa'], '4', '5 saltos', 12,
  '90 s', 'Alta (RPE 7-8)', 'Em pé, pés na largura dos ombros, mãos na cintura.', array['Faça um agachamento rápido até 1/4 da amplitude, levando os braços para trás.','Reverta imediatamente, estendendo tornozelos, joelhos e quadril.','Salte o mais alto possível, com os braços subindo à frente.','Aterrisse com os dois pés, joelhos flexionados e quadril para trás.','Absorva o impacto em 2 s e retorne à posição inicial.','Realize no máximo 5 saltos por série para preservar a qualidade.'], array['Pausa entre a descida e o salto','Aterrissagem com joelhos travados','Saltos com fadiga e perda de altura'], array['Movimento contínuo e explosivo','Aterrissagem silenciosa e macia','Encerre a série quando a altura cair'],
  'Salto com contramovimento sem máxima intensidade (70%).', 'Salto com carga leve (colete) ou salto sobre barreira baixa.', 'Máximo de 40 saltos de alta intensidade por sessão; 48 h entre sessões intensas.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'imp-002', null, true, 'aprovado', 'Saltos em caixa (box jump)', 'Desenvolver potência e taxa de produção de força.', 'impulsao',
  array['central','ponteiro','oposto'], 'avancado', 'Desenvolver potência e taxa de produção de força.', 'Potência explosiva', 'Glúteos, quadríceps, panturrilhas',
  array['Caixa ou banco de treino'], array['Academia convencional','Quadra'], '4', '5 saltos', 12,
  '2 min', 'Alta (RPE 8)', 'A 30 cm da caixa (40-50 cm), pés na largura do quadril.', array['Faça uma pequena flexão de joelhos e quadril, com os braços atrás.','Salte para cima e para frente, aterrissando com os dois pés na caixa.','Aterrisse com os joelhos flexionados, quadril para trás e tronco à frente.','Fique em pé completamente na caixa, estabilizando por 1 s.','Desça caminhando ou com um passo à frente, nunca saltando de volta.','Reorganize a posição e repita, mantendo a mesma altura.'], array['Saltar para descer da caixa','Aterrissar com uma perna antes da outra','Escolher caixa alta demais'], array['Desça sempre com um passo','Aterrissagem simétrica e silenciosa','Altura em que você aterrissa com controle'],
  'Caixa de 20-30 cm e saltos com pausa completa.', 'Aumente 5 cm apenas quando a aterrissagem estiver consistente.', 'Risco de lesão no tendão de Aquiles em aterrissagens duras. Nunca use caixa instável.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'mob-001', null, true, 'aprovado', 'Mobilidade de tornozelo na parede', 'Ganhar amplitude de dorsiflexão para agachar e saltar melhor.', 'mobilidade',
  array['universal','central','libero'], 'iniciante', 'Ganhar amplitude de dorsiflexão para agachar e saltar melhor.', 'Mobilidade de tornozelo', 'Sóleo, gastrocnêmio, cápsula posterior',
  array['Nenhum equipamento adicional'], array['Casa','Quadra','Academia convencional'], '3', '10 por lado', 6,
  '30 s', 'Baixa (RPE 2-3)', 'De frente para a parede, pé a 10 cm dela, joelho alinhado ao segundo dedo.', array['Mantenha o calcanhar totalmente apoiado no chão durante todo o movimento.','Leve o joelho à frente, em direção à parede, sem deixá-lo cair para dentro.','Pare no primeiro ponto de tensão, sem dor.','Segure 2 s e retorne lentamente.','Repita 10 vezes e compare a amplitude com o outro lado.','Se o joelho tocar a parede facilmente, afaste o pé 2 cm e recomece.'], array['Levantar o calcanhar','Forçar além do ponto de dor','Deixar o joelho entrar'], array['Pressão constante no calcanhar','Trabalhe em amplitude indolor','Empurre o joelho para fora com a mão, se necessário'],
  'Sentado, com faixa elástica tracionando o tornozelo.', 'Afaste o pé mais 2-3 cm da parede mantendo o calcanhar apoiado.', 'Não force se houver histórico de entorse recente; procure avaliação.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'mob-002', null, true, 'aprovado', 'Mobilidade de quadril 90/90', 'Ganhar rotação de quadril para bloqueio, defesa e agachamento.', 'mobilidade',
  array['universal','levantador','central'], 'intermediario', 'Ganhar rotação de quadril para bloqueio, defesa e agachamento.', 'Mobilidade de quadril', 'Glúteos, piriforme, adutores, iliopsoas',
  array['Colchonete'], array['Casa','Academia convencional','Quadra'], '3', '8 transições', 8,
  '30 s', 'Baixa (RPE 3)', 'Sentado no chão, perna da frente flexionada a 90° e a de trás também a 90°.', array['Sente com as costas eretas e as mãos apoiadas atrás do quadril.','Mantenha o pé da frente apoiado e o joelho alinhado ao tornozelo.','Gire o tronco em direção à perna da frente até sentir alongamento no glúteo.','Segure 3 s, respirando profundamente.','Transicione para o outro lado passando os dois joelhos pelo centro.','Repita 8 transições completas, sem usar as mãos para se impulsionar.'], array['Arredondar as costas','Forçar o joelho no chão com dor','Transição rápida e sem controle'], array['Alongue a coluna para cima antes de girar','Mantenha o joelho acima do tornozelo','Conte 3 s em cada lado'],
  'Sentado em uma cadeira, com rotação de tronco assistida.', 'Transição 90/90 sem apoio das mãos, com tronco ereto.', 'Evite se houver dor no quadril ou hérnia sintomática; procure orientação.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'coo-001', null, true, 'aprovado', 'Malabarismo com duas bolas', 'Desenvolver coordenação mãos-olhos e ritmo.', 'coordenacao',
  array['levantador','libero','universal'], 'intermediario', 'Desenvolver coordenação mãos-olhos e ritmo.', 'Coordenação visomotora', 'Mãos, antebraços, ombros, visão periférica',
  array['Bola de voleibol'], array['Casa','Quadra','Academia convencional'], '3', '30 s contínuos', 8,
  '45 s', 'Baixa (RPE 3)', 'Em pé, duas bolas de voleibol (ou tênis) nas mãos, cotovelos flexionados.', array['Lance a bola 1 da mão direita em arco de 40 cm, acima da altura dos olhos.','Quando a bola 1 estiver no ponto mais alto, lance a bola 2 da esquerda.','Receba a bola 1 com a esquerda e a bola 2 com a direita.','Mantenha os lançamentos na mesma altura e no mesmo ritmo.','Continue por 30 s sem deixar as bolas caírem.','Ao errar, recomece sem pausa e conte quantas repetições conseguiu.'], array['Lançar as bolas em alturas diferentes','Olhar apenas uma das bolas','Apertar as bolas com força'], array['Marque um ponto fixo de lançamento','Use visão periférica, olhos no centro','Mãos relaxadas, contato suave'],
  'Uma bola e um quique no chão entre lançamentos.', 'Três bolas ou malabarismo andando em linha reta.', 'Use bolas leves para não sobrecarregar os dedos.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'coo-002', null, true, 'aprovado', 'Escada de ritmo + passe', 'Executar fundamento técnico sob tarefa dupla de coordenação.', 'coordenacao',
  array['levantador','libero'], 'avancado', 'Executar fundamento técnico sob tarefa dupla de coordenação.', 'Coordenação com tarefa dupla', 'Pernas, core, ombros, mãos',
  array['Escada de agilidade','Bola de voleibol'], array['Quadra','Academia convencional'], '4', '6 passagens', 12,
  '60 s', 'Média/Alta (RPE 7)', 'Na escada de agilidade, com um parceiro a 2 m segurando uma bola.', array['Execute o padrão de escada em ritmo moderado.','Ao final da escada, receba um passe do parceiro com toque por cima.','Devolva o passe com precisão e retorne ao início da escada.','Mantenha o mesmo padrão de pés mesmo após o passe.','Varie o tipo de passe: toque, manchete, passe de costas.','Aumente a velocidade apenas quando o padrão permanecer limpo.'], array['Perder o padrão de pés ao receber a bola','Olhar apenas a bola','Acelerar antes de dominar'], array['Automatize a escada primeiro','Alterne a atenção: pés, depois bola','Progressão: lento e correto'],
  'Escada sem bola + passe parado em seguida.', 'Passe aleatório (alto, baixo, lateral) durante a escada.', 'Não execute em piso escorregadio; escada fixa.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'con-001', null, true, 'aprovado', 'Circuito metabólico 4 estações', 'Melhorar condicionamento geral com padrões úteis ao voleibol.', 'condicionamento',
  array['universal'], 'intermediario', 'Melhorar condicionamento geral com padrões úteis ao voleibol.', 'Condicionamento cardiorrespiratório e força resistente', 'Corpo inteiro',
  array['Cones','Colchonete','Halteres'], array['Academia convencional','Quadra','Casa'], '3', '40 s por estação', 22,
  '20 s entre estações / 2 min entre circuitos', 'Alta (RPE 7)', 'Quatro estações: agachamento, prancha, deslocamento lateral, remada com elástico.', array['Faça 8 min de aquecimento com mobilidade e trote leve.','Estação 1: agachamentos por 40 s em ritmo constante.','Estação 2: prancha com toque no ombro por 40 s.','Estação 3: deslocamento lateral entre cones por 40 s.','Estação 4: remada com elástico por 40 s.','Descanse 20 s entre estações e 2 min entre circuitos.'], array['Executar tudo em velocidade máxima e perder técnica','Ignorar o descanso','Não ajustar cargas'], array['Ritmo constante 7/10 de esforço','Use cronômetro','Carga que permita técnica perfeita'],
  '30 s de trabalho e 30 s de descanso, 2 circuitos.', 'Adicione 5ª estação de salto e 4 circuitos.', 'Hidratação e monitoramento de RPE. Interrompa se houver tontura ou dor no peito.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'men-001', null, true, 'aprovado', 'Rotina de pré-saque (respiração 4-6)', 'Criar rotina de concentração e controle de ativação antes do saque.', 'mental',
  array['universal'], 'iniciante', 'Criar rotina de concentração e controle de ativação antes do saque.', 'Regulação emocional e foco', 'Diafragma, atenção',
  array['Nenhum equipamento adicional'], array['Casa','Quadra','Outros'], '1', '10 repetições', 8,
  '—', 'Baixa', 'Em pé, atrás da linha de saque, bola na mão.', array['Inspire pelo nariz contando até 4, enchendo o abdômen.','Segure 1 s e expire pela boca contando até 6, lentamente.','Repita 3 ciclos, reduzindo a frequência cardíaca.','Escolha o alvo e diga mentalmente uma palavra-chave ("alto e longo").','Acomode a bola na mão e execute o saque com a mesma rotina sempre.','Após o saque, registre o resultado sem julgamento e reinicie a rotina.'], array['Mudar a rotina conforme o placar','Prender a respiração no saque','Pensar no erro anterior'], array['Rotina fixa de 3 passos','Expire no momento do impacto','Use palavra-chave para reiniciar'],
  'Praticar a respiração sentado, fora da quadra.', 'Aplicar a rotina em situação de pressão (saque com placar e consequência).', 'Se sentir tontura, respire normalmente e retome depois.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'men-002', null, true, 'aprovado', 'Visualização de jogada', 'Treinar tomada de decisão e confiança por meio da imagética.', 'mental',
  array['universal'], 'intermediario', 'Treinar tomada de decisão e confiança por meio da imagética.', 'Foco, antecipação e confiança', '—',
  array['Nenhum equipamento adicional'], array['Casa','Outros'], '1', '5 cenas', 10,
  '—', 'Baixa', 'Sentado ou deitado, olhos fechados, ambiente silencioso.', array['Respire profundamente 5 vezes para relaxar.','Escolha uma situação específica (ex.: recepção de saque float no 5).','Visualize em primeira pessoa: a posição dos pés, a trajetória da bola, o som do contato.','Inclua a decisão: para onde o passe vai e como você se reposiciona.','Repita a cena 5 vezes, sempre com o resultado desejado e realista.','Abra os olhos e anote uma frase sobre a sensação da execução.'], array['Visualizar apenas o erro','Cenas vagas e sem detalhe sensorial','Fazer com pressa'], array['Visualize a correção, não o erro','Inclua sensações: som, tato, visão','Reserve 10 min sem interrupções'],
  'Cena curta de 5 s, com áudio guiado.', 'Visualize situações de pressão com placar e adversário específico.', 'Não substitui treino técnico; é complemento.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'vis-001', null, true, 'aprovado', 'Leitura de bloqueio (vídeo + decisão)', 'Reconhecer padrões de bloqueio e escolher a melhor solução.', 'visao-de-jogo',
  array['levantador','ponteiro','oposto'], 'intermediario', 'Reconhecer padrões de bloqueio e escolher a melhor solução.', 'Leitura de jogo e tomada de decisão', '—',
  array['Nenhum equipamento adicional'], array['Casa','Quadra','Outros'], '1', '15 clipes', 15,
  '—', 'Baixa', 'Vídeo de jogos (próprio time ou referência) pausado antes da decisão.', array['Assista ao clipe até o momento anterior à decisão do levantador/atacante.','Pause e descreva em voz alta: quantos bloqueadores, onde está a brecha.','Escolha a ação que você executaria e justifique em uma frase.','Retome o vídeo e compare sua escolha com a do atleta.','Registre acertos e o padrão de erro (ex.: sempre escolher a diagonal).','Ao final, defina um foco para o próximo treino de quadra.'], array['Assistir passivamente sem pausar','Julgar sem justificar','Focar só no resultado do ponto'], array['Pause sempre antes da decisão','Justifique com base no posicionamento','Avalie o processo, não o ponto'],
  'Clipes curtos com apenas duas opções de ataque.', 'Clipes em velocidade real, sem pausa, com registro escrito.', 'Pausas visuais a cada 20 min para descanso ocular.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'vis-002', null, true, 'aprovado', 'Varredura de quadra (percepção)', 'Ampliar a visão periférica e a antecipação de posicionamento.', 'visao-de-jogo',
  array['levantador','libero','universal'], 'avancado', 'Ampliar a visão periférica e a antecipação de posicionamento.', 'Percepção espacial e antecipação', 'Visão periférica, pescoço, core',
  array['Bola de voleibol','Cones'], array['Quadra'], '3', '10 estímulos', 12,
  '60 s', 'Média (RPE 6)', 'No centro da quadra, olhos fixos em um alvo à frente (não na bola).', array['Um parceiro movimenta-se com a bola por diferentes zonas da quadra.','Mantenha os olhos no alvo fixo e perceba o parceiro pela visão periférica.','Ao sinal, aponte com a mão a zona onde o parceiro está.','Acerte a zona e imediatamente retorne o olhar ao alvo.','Aumente progressivamente a velocidade do parceiro.','Ao final, faça 5 min de passes mantendo a mesma consciência periférica.'], array['Mover a cabeça para seguir a bola','Perder o alvo fixo','Adivinhar sem observar'], array['Cabeça imóvel, apenas olhos','Use um ponto grande e contrastante','Peça feedback ao parceiro'],
  'Parceiro em ritmo lento e zonas amplas.', 'Dois parceiros simultâneos em zonas diferentes.', 'Faça pausas para evitar fadiga visual.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'rec-001-desc', null, true, 'aprovado', 'Alongamento leve pós-treino', 'Reduzir tensão muscular e facilitar a recuperação.', 'recuperacao',
  array['universal'], 'iniciante', 'Reduzir tensão muscular e facilitar a recuperação.', 'Flexibilidade e relaxamento', 'Panturrilhas, quadríceps, peitoral, dorsais',
  array['Colchonete'], array['Casa','Quadra','Academia convencional'], '1', '30 s por grupo', 12,
  '—', 'Muito baixa (RPE 2)', 'Após o treino, em ambiente calmo, respiração tranquila.', array['Alongue a panturrilha na parede por 30 s em cada perna.','Alongue o quadríceps em pé, segurando o pé atrás, 30 s por lado.','Abra o peitoral no batente da porta por 30 s.','Alongue os dorsais com as mãos na parede e quadril para trás, 30 s.','Respire profundamente em cada posição, sem balançar.','Finalize com 1 min de respiração lenta e deitado.'], array['Fazer alongamento balístico','Ir até a dor','Prender a respiração'], array['Mantenha posição estática','Alongue até tensão leve','Respire 4-6'],
  'Reduza para 20 s por grupo.', 'Adicione 5 min de respiração diafragmática guiada.', 'Não alongue intensamente músculo com lesão recente.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
),
(
  'rec-002-desc', null, true, 'aprovado', 'Respiração e down-regulation', 'Baixar a ativação após treinos intensos e melhorar o sono.', 'recuperacao',
  array['universal'], 'iniciante', 'Baixar a ativação após treinos intensos e melhorar o sono.', 'Recuperação autonômica', 'Diafragma',
  array['Nenhum equipamento adicional'], array['Casa','Outros'], '1', '5 min', 6,
  '—', 'Muito baixa', 'Deitado ou sentado confortavelmente, mãos no abdômen.', array['Inspire pelo nariz por 4 s, sentindo o abdômen expandir.','Expire pela boca por 6-8 s, lentamente.','Repita por 5 min, sem forçar.','Ao final, fique 1 min em silêncio observando a respiração natural.','Registre a sensação de recuperação (1-10) no app.','Evite telas por 20 min após a prática.'], array['Respirar pelo peito','Forçar expirações longas demais','Fazer enquanto usa o celular'], array['Mão no abdômen para sentir o movimento','Reduza para 4-5 se ficar desconfortável','Ambiente silencioso e escuro'],
  '3 min de respiração natural consciente.', '10 min com contagem 4-7-8.', 'Interrompa se sentir tontura.', null, 'Comissão técnica VOLLEY PERFORMANCE', 'Coordenação técnica VP'
)
on conflict (slug) do update set
  name = excluded.name, description = excluded.description, category = excluded.category,
  positions = excluded.positions, level = excluded.level, objective = excluded.objective,
  capacity = excluded.capacity, muscles = excluded.muscles, equipment = excluded.equipment,
  locations = excluded.locations, sets = excluded.sets, reps = excluded.reps,
  duration_min = excluded.duration_min, rest = excluded.rest, intensity = excluded.intensity,
  start_position = excluded.start_position, steps = excluded.steps, errors = excluded.errors,
  corrections = excluded.corrections, easier = excluded.easier, harder = excluded.harder,
  safety = excluded.safety, source = excluded.source, validated_by = excluded.validated_by,
  status = 'aprovado', is_official = true;
