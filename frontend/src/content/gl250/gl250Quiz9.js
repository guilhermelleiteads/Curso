const gl250Quiz9 = [
  {
    "question": "Qual é a função do código G97 no cabeçalho de um programa para ferramentas acionadas?",
    "options": [
      "Ativa a velocidade de corte constante conforme o diâmetro da peça.",
      "Define o avanço em milímetros por rotação.",
      "Define a rotação constante da ferramenta, pois o cálculo é baseado no seu diâmetro.",
      "Cancela compensações de raio de ponta de ferramenta."
    ],
    "answer": 2
  },
  {
    "question": "No comando Fanuc apresentado, o que identifica especificamente o acionamento da ferramenta motorizada na função S2=1500 M3?",
    "options": [
      "O código S2.",
      "O código M3.",
      "O código G97.",
      "O valor numérico 1500."
    ],
    "answer": 0
  },
  {
    "question": "Qual é o sentido de giro da ferramenta acionada quando se utiliza o código M3 no cabeçalho do programa?",
    "options": [
      "Sentido anti-horário.",
      "Sentido alternado conforme o esforço de corte.",
      "O sentido depende apenas do suporte ser axial ou radial.",
      "Sentido horário."
    ],
    "answer": 3
  },
  {
    "question": "Por que alguns suportes de ferramenta acionada podem apresentar a rotação invertida em relação ao comando programado?",
    "options": [
      "Porque o eixo C está desorientado no momento do acionamento.",
      "Devido ao conjunto de transmissão e engrenagens no interior do suporte.",
      "Para compensar a força centrípeta durante o fresamento axial.",
      "Devido a um erro de parametrização no comando Fanuc."
    ],
    "answer": 1
  },
  {
    "question": "Qual código é responsável pela orientação do eixo C no bloco N50?",
    "options": [
      "G54",
      "M30",
      "M19",
      "G28"
    ],
    "answer": 2
  },
  {
    "question": "Para que serve o código G94 no contexto de operações com ferramentas acionadas?",
    "options": [
      "Alterar o avanço para milímetros por minuto (mm/min).",
      "Ativar o modo de posicionamento em polegadas.",
      "Definir o avanço em milímetros por rotação (mm/rot).",
      "Garantir que a ferramenta se desloque apenas no eixo Z."
    ],
    "answer": 0
  },
  {
    "question": "No bloco N70, o deslocamento do eixo C é feito em qual unidade de medida?",
    "options": [
      "Milímetros.",
      "Polegadas.",
      "Graus.",
      "RPM."
    ],
    "answer": 2
  },
  {
    "question": "Qual é a referência utilizada para o primeiro posicionamento do eixo C no bloco N70?",
    "options": [
      "A posição final da última ferramenta utilizada.",
      "O zero peça G54 programado anteriormente.",
      "O zero máquina definido pelo G28.",
      "O centro geométrico da ferramenta axial."
    ],
    "answer": 1
  },
  {
    "question": "De acordo com a explicação do bloco N90, o que deve ser considerado ao fazer a aproximação nos eixos X e Z?",
    "options": [
      "Apenas o comprimento total da peça bruta.",
      "O sentido de giro M3 ou M4 definido no bloco N40.",
      "A velocidade de avanço rápido G0 configurada na máquina.",
      "O diâmetro da ferramenta e a adição de um valor de segurança."
    ],
    "answer": 3
  },
  {
    "question": "No exemplo do vídeo, que tipo de ferramenta é utilizada para usinar um perfil quadrado na face da peça?",
    "options": [
      "Ferramenta acionada radial.",
      "Ferramenta acionada axial.",
      "Inserto de torneamento convencional.",
      "Broca estacionária de centro."
    ],
    "answer": 1
  }
];

export default gl250Quiz9;
