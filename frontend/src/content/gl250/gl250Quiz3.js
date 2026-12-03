const gl250Quiz3 = [
  {
    "question": "De acordo com o material, qual é a principal característica que define os códigos G modais?",
    "options": [
      "Eles são utilizados exclusivamente para ciclos de furação e rosqueamento.",
      "Eles funcionam apenas no bloco de programação em que foram inseridos.",
      "Eles permanecem ativos na memória da máquina até que outro código do mesmo grupo seja executado.",
      "Eles requerem reprogramação em todas as linhas do código para garantir a segurança."
    ],
    "answer": 2
  },
  {
    "question": "Qual é a aplicação correta do código G0 em máquinas da linha GL?",
    "options": [
      "Executar movimentos de aproximação e afastamento sem contato com a peça.",
      "Realizar interpolações circulares em alta precisão.",
      "Definir a velocidade de corte constante durante a usinagem.",
      "Controlar o avanço linear em ângulos específicos com velocidade programada."
    ],
    "answer": 0
  },
  {
    "question": "No comando Fanuc da linha GL, qual é o valor do avanço rápido (G0) permitido pela máquina?",
    "options": [
      "30 mm/rotação",
      "15 m/min",
      "30 m/min",
      "100 m/min"
    ],
    "answer": 2
  },
  {
    "question": "Como deve ser programado o avanço de trabalho ao utilizar o código G1 em um torno CNC?",
    "options": [
      "Automaticamente pela máquina, sem necessidade de intervenção do programador.",
      "Através do argumento R, definindo o raio de corte.",
      "Utilizando o código F, geralmente em milímetros por rotação.",
      "Através da função S, que define a rotação do eixo árvore."
    ],
    "answer": 2
  },
  {
    "question": "Qual a diferença entre os códigos de interpolação circular G2 e G3?",
    "options": [
      "G2 é um código modal e G3 é um código não modal.",
      "G2 requer o argumento R, enquanto G3 utiliza apenas coordenadas X e Z.",
      "G2 é utilizado para sentido horário e G3 para sentido anti-horário.",
      "G2 realiza movimentos lineares e G3 realiza movimentos circulares."
    ],
    "answer": 2
  },
  {
    "question": "Códigos como G71, G74 e G76 são citados como exemplos de que tipo de função?",
    "options": [
      "Códigos de desligamento de emergência da máquina.",
      "Funções modais de movimento rápido.",
      "Funções não modais, geralmente referentes a ciclos de usinagem.",
      "Argumentos auxiliares para a definição de raios."
    ],
    "answer": 2
  },
  {
    "question": "Ao programar uma interpolação circular com G2 ou G3, qual argumento é obrigatório para definir a geometria do arco?",
    "options": [
      "O argumento R, que representa o valor do raio a ser interpolado.",
      "O argumento F, para definir a força de corte.",
      "O código G0 para acelerar o processo de interpolação.",
      "O argumento Z, que deve ser sempre zero em arcos."
    ],
    "answer": 0
  },
  {
    "question": "Qual código G deve ser utilizado se o programador desejar realizar um corte em linha reta com um ângulo de 45∘?",
    "options": [
      "G3",
      "G2",
      "G1",
      "G0"
    ],
    "answer": 2
  },
  {
    "question": "O que acontece com um código não modal após a execução do bloco de programa onde ele foi inserido?",
    "options": [
      "Ele é automaticamente substituído pelo código G0.",
      "Ele perde sua validade e não afeta os blocos subsequentes.",
      "Ele permanece ativo até que a máquina seja desligada.",
      "Ele gera um erro de programação se não for cancelado manualmente."
    ],
    "answer": 1
  },
  {
    "question": "Segundo o vídeo, onde o programador deve buscar informações adicionais sobre funções preparatórias mais complexas?",
    "options": [
      "Em catálogos de ferramentas de corte.",
      "No manual de programação e operação do equipamento.",
      "Diretamente no painel da máquina através da tecla de ajuda.",
      "Consultando apenas a tabela de códigos básicos fornecida no vídeo."
    ],
    "answer": 1
  }
];

export default gl250Quiz3;
