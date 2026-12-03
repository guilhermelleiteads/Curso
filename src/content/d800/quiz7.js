const quiz7 = [
  {
    question:
      "Qual é a principal aplicação do uso de subprogramas em centros de usinagem com comando Fanuc, conforme descrito no vídeo?",
    options: [
      "Substituir o uso de coordenadas absolutas por coordenadas polares em todo o processo.",
      "Aumentar a velocidade de processamento do comando numérico durante a execução.",
      "Simplificar a programação de movimentos repetitivos e reduzir o tamanho dos programas.",
      "Permitir a troca automática de ferramentas sem a necessidade de códigos T.",
    ],
    answer: 2,
  },
  {
    question:
      "Na linha de comando M98 P1000 L5, o que representam as letras P e L respectivamente?",
    options: [
      "P indica o passo de profundidade e L a linha de retorno no programa principal.",
      "P refere-se à posição da ferramenta e L à largura do corte.",
      "P define o número do programa a ser buscado e L a quantidade de repetições.",
      "P é a velocidade de avanço e L é o número de camadas de acabamento.",
    ],
    answer: 2,
  },
  {
    question:
      "Por que o código G91 é utilizado logo no início do subprograma O1000?",
    options: [
      "Para ativar a compensação de raio de forma automática no eixo Z.",
      "Para definir que todas as coordenadas subsequentes do triângulo serão incrementais.",
      "Para permitir que a ferramenta penetre 2 mm em relação à posição atual em cada repetição.",
      "Para garantir que a ferramenta retorne ao ponto zero da máquina antes de cada passada.",
    ],
    answer: 2,
  },
  {
    question: "Qual é a função do código M99 dentro da estrutura de um subprograma?",
    options: [
      "Encerrar o programa principal e desligar o fuso.",
      "Cancelar as compensações de raio (G40) e altura (G49).",
      "Reiniciar o subprograma se as repetições não terminaram ou retornar ao programa principal após a conclusão.",
      "Mudar o sistema de coordenadas de trabalho de G54 para G55.",
    ],
    answer: 2,
  },
  {
    question:
      "Ao finalizar a execução das 5 repetições (L5), em qual ponto o processamento do código continua no programa principal?",
    options: [
      "No subprograma O1000, mas ignorando os comandos de penetração em Z.",
      "Exatamente no bloco logo abaixo da linha que contém o M98.",
      "No início do programa principal (O001), reiniciando todo o processo.",
      "No bloco 60, onde foi feita a aproximação inicial da ferramenta.",
    ],
    answer: 1,
  },
  {
    question:
      "Durante a usinagem do triângulo, quais códigos são utilizados para ativar e cancelar a compensação de raio da ferramenta?",
    options: [
      "G01 para ativar e G00 para cancelar.",
      "G43 para ativar e G49 para cancelar.",
      "G54 para ativar e G53 para cancelar.",
      "G41 para ativar e G40 para cancelar.",
    ],
    answer: 3,
  },
  {
    question:
      "Se o subprograma executa uma penetração de Z−2 em G91 e é repetido 5 vezes, qual será a profundidade final total atingida em Z?",
    options: ["2 mm", "7 mm", "5 mm", "10 mm"],
    answer: 3,
  },
];

export default quiz7;
