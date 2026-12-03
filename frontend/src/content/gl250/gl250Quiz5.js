const gl250Quiz5 = [
  {
    "question": "Qual é a principal finalidade do ciclo G71 nas máquinas da linha GL?",
    "options": [
      "Controlar exclusivamente a velocidade de rotação máxima do fuso.",
      "Executar apenas o acabamento final de um perfil previamente usinado.",
      "Realizar furações profundas com quebra de cavaco automática.",
      "Realizar o desbaste longitudinal de perfis externos ou internos através de múltiplas repetições."
    ],
    "answer": 3
  },
  {
    "question": "No primeiro bloco do ciclo G71, o que o parâmetro U representa?",
    "options": [
      "O avanço da ferramenta durante a operação de desbaste.",
      "A coordenada X do material bruto inicial.",
      "O sobremetal deixado para o acabamento no eixo X.",
      "A profundidade de corte por passada, medida no raio."
    ],
    "answer": 3
  },
  {
    "question": "O parâmetro R, localizado na primeira linha do ciclo G71, define qual comportamento da ferramenta?",
    "options": [
      "O afastamento incremental no eixo X ao final de cada passada de desbaste.",
      "A rotação constante do eixo árvore durante o ciclo.",
      "O raio final da peça após a execução do desbaste.",
      "O raio de arredondamento nos cantos do perfil."
    ],
    "answer": 0
  },
  {
    "question": "Como deve ser preenchido o parâmetro U no segundo bloco do ciclo G71 se a usinagem for interna?",
    "options": [
      "O parâmetro U deve ser omitido em usinagens internas.",
      "Com valor negativo.",
      "Com o dobro do valor usado em usinagens externas.",
      "Com valor positivo para garantir que o diâmetro aumente."
    ],
    "answer": 1
  },
  {
    "question": "Na descrição do perfil, qual a regra para a primeira linha (indicada pelo parâmetro P)?",
    "options": [
      "Deve conter obrigatoriamente um comando de rotação do fuso.",
      "Deve obrigatoriamente iniciar com um raio ou chanfro.",
      "É sempre programada em G0 e possui apenas coordenada no eixo X.",
      "Deve ser sempre programada em G1 com coordenadas X e Z."
    ],
    "answer": 3
  },
  {
    "question": "Se um perfil possui um chanfro de 2×45∘ e o diâmetro final deste chanfro é 20 mm, qual será a coordenada X inicial programada no bloco N100?",
    "options": [
      "22 mm.",
      "18 mm.",
      "16 mm.",
      "14 mm."
    ],
    "answer": 0
  },
  {
    "question": "Qual comando deve ser utilizado para realizar o acabamento do perfil após o ciclo G71?",
    "options": [
      "Comando G01 em modo contínuo.",
      "Comando M30.",
      "Ciclo G70.",
      "Ciclo G72."
    ],
    "answer": 2
  },
  {
    "question": "Em que situação o parâmetro W do ciclo G71 deve ser informado com um valor negativo?",
    "options": [
      "Sempre que a peça for feita de material duro.",
      "Quando a usinagem for realizada à esquerda.",
      "Apenas em trajetórias circulares (G2 ou G3).",
      "Quando o avanço F for superior a 0,5 mm/rev."
    ],
    "answer": 1
  },
  {
    "question": "Qual o propósito do comando G42 utilizado no exemplo de acabamento?",
    "options": [
      "Ativar a compensação de raio para trajetórias com usinagem externa à esquerda.",
      "Limitar a rotação máxima do spindle.",
      "Definir a velocidade de corte constante.",
      "Cancelar a compensação de raio da ferramenta."
    ],
    "answer": 0
  },
  {
    "question": "O que acontece automaticamente com a ferramenta após a conclusão dos ciclos G71 ou G70?",
    "options": [
      "Ela executa um movimento de limpeza de cavacos em G0.",
      "Ela retorna automaticamente ao ponto de aproximação programado antes do ciclo.",
      "Ela para imediatamente no último ponto do perfil usinado.",
      "Ela retorna ao ponto de troca de ferramentas."
    ],
    "answer": 1
  }
];

export default gl250Quiz5;
