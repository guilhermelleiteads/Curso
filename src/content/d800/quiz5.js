const quiz5 = [
  {
    question:
      "De acordo com o material, quais são os dois códigos principais utilizados para realizar o deslocamento circular em comandos Fanuc?",
    options: ["X e Y", "I e J", "G2 e G3", "G0 e G1"],
    answer: 2,
  },
  {
    question: "Qual é a principal diferença entre as funções G2 e G3 na usinagem?",
    options: [
      "O plano de trabalho: G2 é para o plano XY e G3 para o plano XZ.",
      "A velocidade: G2 é para desbaste e G3 para acabamento.",
      "O sentido do deslocamento: G2 é horário e G3 é anti-horário.",
      "O tipo de ferramenta: G2 é para fresas e G3 para brocas.",
    ],
    answer: 2,
  },
  {
    question:
      "Para realizar uma interpolação circular completa de 360°, qual método de programação é obrigatoriamente exigido?",
    options: [
      "Combinação de G1 com G2.",
      "Uso exclusivo dos códigos I e J.",
      "Uso de coordenadas polares absolutas.",
      "Uso exclusivo do código R.",
    ],
    answer: 1,
  },
  {
    question:
      "O que representam os parâmetros I e J em um bloco de interpolação circular?",
    options: [
      "O valor do raio final multiplicado pelo avanço programado.",
      "As coordenadas absolutas do centro da circunferência no plano cartesiano.",
      "A distância entre o ponto inicial e o ponto final do arco em linha reta.",
      "A distância incremental da posição inicial do arco até o centro da circunferência.",
    ],
    answer: 3,
  },
  {
    question:
      "Ao utilizar o código R para programar um arco, qual é a condição mencionada para sua aplicação no vídeo?",
    options: [
      "O raio deve ser maior que o diâmetro da ferramenta utilizada.",
      "O arco deve obrigatoriamente começar no eixo X.",
      "A ferramenta deve estar com a compensação de altura desligada.",
      "A circunferência deve ter uma abertura inferior a 180°.",
    ],
    answer: 3,
  },
  {
    question: "Qual a finalidade de utilizar o código G0 no início do programa de exemplo?",
    options: [
      "Realizar movimentos em vazio para ganhar tempo na aproximação.",
      "Ativar a rotação do fuso em sentido horário.",
      "Definir o plano de trabalho XY.",
      "Executar o primeiro corte de desbaste no perfil da peça.",
    ],
    answer: 0,
  },
  {
    question:
      "Após finalizar uma interpolação circular (G2 ou G3) e desejar continuar o contorno em linha reta, qual comando deve ser ativado?",
    options: ["G0", "G40", "F", "G1"],
    answer: 3,
  },
  {
    question:
      "No exemplo prático do vídeo, para o primeiro arco horário (G2), quais foram os valores calculados para os parâmetros I e J?",
    options: [
      "I=11.36 e J=−9.8",
      "I=65 e J=15",
      "I=15 e J=0",
      "I=−11.36 e J=9.8",
    ],
    answer: 0,
  },
  {
    question:
      "O que ocorre com o avanço (F) durante uma interpolação circular se nenhum novo valor for inserido no bloco G2 ou G3?",
    options: [
      "O movimento é executado automaticamente na velocidade máxima (G0).",
      "A máquina para o movimento por falta de informação de velocidade.",
      "A máquina respeita o último avanço programado anteriormente.",
      "O avanço é reduzido em 50% por segurança para evitar vibrações.",
    ],
    answer: 2,
  },
  {
    question:
      "Qual é a sequência correta de preparação da ferramenta descrita no exemplo antes de iniciar o contorno da peça?",
    options: [
      "Compensação de altura e cancelamento imediato da compensação de raio.",
      "Compensação de raio, descida em Z, posicionamento XY e fim do programa.",
      "Posicionamento XY, compensação de altura (Z), descida para profundidade e compensação de raio.",
      "Uso de G2, seguido de G0 e depois compensação de altura.",
    ],
    answer: 2,
  },
];

export default quiz5;
