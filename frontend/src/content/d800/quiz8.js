const quiz8 = [
  {
    question:
      "Como o quarto eixo (opcional MGR) é utilizado na programação do perfil sextavado apresentada na aula?",
    options: [
      "De forma simultânea, interpolando os quatro eixos continuamente durante todo o corte.",
      "De forma indexada/posicionada, parando em uma posição angular específica enquanto os demais eixos executam a usinagem.",
      "Apenas para o faceamento inicial da peça antes da troca de ferramenta.",
      "Em rotação contínua de alta velocidade, substituindo o eixo-árvore principal.",
    ],
    answer: 1,
  },
  {
    question:
      "Considerando uma fresa de 16 mm de diâmetro e um sextavado de 10 mm de comprimento, por que a ferramenta é posicionada na coordenada X2?",
    options: [
      "Porque em X0 apenas o raio da fresa (8 mm) estaria na área de corte, sendo necessário avançar para X2 para usinar os 10 mm de uma só vez.",
      "Para deixar 2 mm de sobremetal para acabamento posterior no eixo X.",
      "Porque o comando exige um deslocamento mínimo de 2 mm para ativar a compensação de raio.",
      "Para evitar que o centro da fresa toque na face da peça durante o giro do eixo A.",
    ],
    answer: 0,
  },
  {
    question:
      "Na aproximação inicial de segurança antes da chamada do subprograma, qual deve ser a ordem recomendada de movimento dos eixos?",
    options: [
      "Aproximar primeiro o eixo Z e, somente depois, posicionar os eixos X, Y e A.",
      "Movimentar todos os eixos simultaneamente em G0 diretamente até a profundidade final de corte.",
      "Aproximar primeiramente nos eixos X, Y e A e, em um segundo momento, realizar a aproximação no eixo Z.",
      "Indexar o eixo A por último, após o primeiro passe de corte no eixo Z.",
    ],
    answer: 2,
  },
  {
    question:
      "A origem no eixo Z está no centro da peça (diâmetro 50 mm, metade igual a 25 mm). Considerando um afastamento de segurança de 5 mm, qual é a coordenada Z de aproximação inicial?",
    options: ["Z25", "Z30", "Z40", "Z50"],
    answer: 1,
  },
  {
    question:
      "Qual função é utilizada no programa principal para chamar o subprograma de usinagem da face e quantas vezes ele deve ser repetido?",
    options: [
      "M99, repetido 4 vezes.",
      "G91, repetido 2 vezes.",
      "M98, repetido 6 vezes.",
      "M30, repetido 6 vezes.",
    ],
    answer: 2,
  },
  {
    question:
      "Cada face do sextavado exige a remoção de 5 mm de material. Para não remover tudo em um único passe, qual recurso é adotado no subprograma?",
    options: [
      "Ativa-se G91 e aplica-se um incremento de 2,5 mm no eixo Z, removendo o material em duas passadas.",
      "Altera-se o zero peça em 2,5 mm a cada linha do programa principal.",
      "Programa-se o eixo X para avançar 2,5 mm em coordenadas absolutas.",
      "Utiliza-se o código G196 para dividir automaticamente a profundidade de corte.",
    ],
    answer: 0,
  },
  {
    question:
      "Ao término da primeira passada no eixo Y, como a ferramenta é afastada no eixo Z para reposicionamento?",
    options: [
      "Com avanço lento de corte (G1) de 2,5 mm em coordenadas absolutas.",
      "Ativando G91 e afastando 8 mm em movimento rápido (G0), pois não há contato com a peça.",
      "Retornando diretamente ao ponto de troca de ferramenta no programa principal.",
      "Girando o eixo A em 60° antes de recuar a ferramenta no eixo Z.",
    ],
    answer: 1,
  },
  {
    question:
      "Após concluir os dois passes de uma face dentro do subprograma, qual incremento angular deve ser aplicado ao eixo A antes do retorno para a próxima face?",
    options: ["30°", "45°", "60°", "90°"],
    answer: 2,
  },
  {
    question:
      "No encerramento do processo, qual código finaliza o subprograma e qual código libera a abertura da porta da máquina ao final do programa principal?",
    options: [
      "M99 encerra o subprograma; M36 libera a abertura da porta antes do M30.",
      "M30 encerra o subprograma; M98 libera a abertura da porta.",
      "M98 encerra o subprograma; M99 libera a abertura da porta.",
      "G91 encerra o subprograma; G196 libera a abertura da porta.",
    ],
    answer: 0,
  },
  {
    question:
      "Para executar corretamente a simulação gráfica da usinagem no quarto eixo, qual ajuste de código e configuração da peça bruta deve ser feito?",
    options: [
      "Definir peça bruta retangular, manter G19 inalterado e zerar o comprimento da peça.",
      "Definir peça bruta cilíndrica com o mesmo valor para comprimento e origem peça Z, e alterar o código G19 para G196.",
      "Desativar a compensação de altura da ferramenta e remover o bloco de chamada M98.",
      "Configurar o diâmetro da peça bruta como 40 mm e alterar M30 para M99.",
    ],
    answer: 1,
  },
];

export default quiz8;
