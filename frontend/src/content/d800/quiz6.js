const quiz6 = [
  {
    question:
      "No ciclo de furação simples G81, qual é o movimento realizado pela ferramenta imediatamente após atingir a profundidade final Z?",
    options: [
      "Parada temporária (dwell) no fundo do furo antes do recuo.",
      "Recuo em avanço controlado (G1) com a rotação ligada.",
      "Recuo em avanço rápido (G0) para fora do furo.",
      "Inversão da rotação para o sentido anti-horário e recuo em G1.",
    ],
    answer: 2,
  },
  {
    question: "Para o ciclo de rosqueamento G84, como deve ser calculado o valor do avanço F?",
    options: [
      "Multiplicando o passo do macho pela profundidade final Z.",
      "Utilizando um valor fixo de 100 mm/min para qualquer rosca.",
      "Dividindo a rotação (RPM) pelo diâmetro do macho.",
      "Multiplicando a rotação (RPM) pelo passo do macho.",
    ],
    answer: 3,
  },
  {
    question: "Qual é a função do código G80 na programação de centros de usinagem?",
    options: [
      "Encerrar o programa principal e retornar ao início.",
      "Cancelar qualquer ciclo de furação ou rosqueamento ativo.",
      "Ativar a compensação de raio da ferramenta.",
      "Ativar o modo de programação em milímetros.",
    ],
    answer: 1,
  },
  {
    question:
      "Ao utilizar o ciclo G84, o que o comando faz automaticamente ao atingir a profundidade Z programada?",
    options: [
      "Inverte o sentido de rotação para anti-horário e recua a ferramenta.",
      "Realiza um movimento de limpeza lateral para alargar o furo.",
      "Aumenta a rotação em 50% para facilitar a saída da ferramenta.",
      "Desliga o eixo árvore e aguarda um comando manual.",
    ],
    answer: 0,
  },
  {
    question: "Qual a diferença fundamental entre as funções G98 e G99 dentro de um ciclo fixo?",
    options: [
      "O G98 define avanço por minuto e o G99 avanço por rotação.",
      "O G98 é usado apenas para furação e o G99 apenas para rosqueamento.",
      "O G98 cancela o ciclo e o G99 reinicia o ciclo.",
      "O G98 recua para o Z inicial antes do ciclo, e o G99 recua para o plano R.",
    ],
    answer: 3,
  },
  {
    question:
      "O que representa o argumento R na linha de programação de um ciclo como o G81?",
    options: [
      "A rotação final desejada para o eixo árvore.",
      "O número de repetições que o furo deve executar no mesmo local.",
      "A coordenada de aproximação em avanço rápido (G0) no eixo Z.",
      "O raio da ferramenta de furação utilizado.",
    ],
    answer: 2,
  },
  {
    question:
      "De acordo com o material, para que serve o código M29 na operação de rosqueamento?",
    options: [
      "Para realizar a troca automática da ferramenta.",
      "Para ativar o rosqueamento rígido quando não se usa mandril flutuante.",
      "Para ligar o fluido de corte em alta pressão.",
      "Para indicar que a rosca possui sentido à esquerda.",
    ],
    answer: 1,
  },
  {
    question:
      "Se um programa define quatro furos em sequência, por que as coordenadas X e Y dos furos subsequentes são informadas sozinhas nos blocos seguintes?",
    options: [
      "Porque o comando assume que o centro da peça mudou para aquela posição.",
      "Porque a ferramenta de furação não permite movimentos em G0 entre os furos.",
      "Para economizar espaço na memória física do comando Fanuc.",
      "Porque os ciclos fixos são modais e permanecem ativos até serem cancelados.",
    ],
    answer: 3,
  },
  {
    question:
      "No exemplo prático do vídeo, qual a função do comando G43 acompanhado de H10 ou H11?",
    options: [
      "Definir o tempo de permanência da ferramenta no fundo do furo.",
      "Selecionar o sistema de coordenadas de trabalho G54.",
      "Ativar a compensação de comprimento (altura) da ferramenta.",
      "Limitar a rotação máxima do eixo árvore por segurança.",
    ],
    answer: 2,
  },
  {
    question:
      "Ao programar um rosqueamento M12 com passo de 1,75 mm e rotação de 300 RPM, qual o valor de F resultante?",
    options: ["300", "171,4", "1050", "525"],
    answer: 2,
  },
];

export default quiz6;
