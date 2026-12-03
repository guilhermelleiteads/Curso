const gl250Quiz7 = [
  {
    "question": "O que representa o parâmetro R na primeira linha de programação do ciclo G75?",
    "options": [
      "O raio de arredondamento do fundo do canal.",
      "A coordenada de referência para o início do eixo X.",
      "A rotação final do fuso durante o ciclo.",
      "O retorno incremental para a quebra de cavaco."
    ],
    "answer": 3
  },
  {
    "question": "Qual é a unidade de medida correta para os parâmetros P e Q no comando Fanuc para o ciclo G75?",
    "options": [
      "Milímetro com ponto decimal.",
      "Milésimo de milímetro.",
      "Centésimo de milímetro.",
      "Polegadas por revolução."
    ],
    "answer": 1
  },
  {
    "question": "No ciclo G75, o que define o parâmetro X informado na segunda linha do comando?",
    "options": [
      "O incremento de corte em cada passada.",
      "A largura total da peça bruta.",
      "O ponto de troca de ferramenta.",
      "O diâmetro do fundo do canal."
    ],
    "answer": 3
  },
  {
    "question": "Se o programador deseja um incremento de corte de 3 mm no eixo X, como esse valor deve ser escrito no parâmetro P?",
    "options": [
      "3.0",
      "0.003",
      "3000",
      "300"
    ],
    "answer": 2
  },
  {
    "question": "Qual é a função do parâmetro Q quando utilizado para a criação de múltiplos canais?",
    "options": [
      "A quantidade total de canais a serem usinados.",
      "O tempo de espera no fundo do canal.",
      "A velocidade de rotação constante.",
      "A distância entre os canais ou incremento no eixo Z."
    ],
    "answer": 3
  },
  {
    "question": "Para onde a ferramenta retorna automaticamente após a conclusão da execução do ciclo G75?",
    "options": [
      "Ao diâmetro final X definido no ciclo.",
      "À origem da máquina (X0 Z0).",
      "Ao ponto de posicionamento inicial antes do ciclo.",
      "Ao ponto de troca de ferramenta definido no cabeçalho."
    ],
    "answer": 2
  },
  {
    "question": "No exemplo do vídeo, a ferramenta é posicionada em Z−33 antes do ciclo. Se o valor de Q é 14000, qual o significado prático desse valor?",
    "options": [
      "A peça deve girar a 14000 RPM.",
      "A ferramenta se deslocará 14 mm no eixo Z para o próximo canal.",
      "O avanço de trabalho será de 1.4 mm/rot.",
      "A ferramenta cortará 14 mm de profundidade no eixo X."
    ],
    "answer": 1
  },
  {
    "question": "Qual parâmetro define o avanço de trabalho durante o ciclo de canal G75?",
    "options": [
      "F",
      "P",
      "T",
      "S"
    ],
    "answer": 0
  },
  {
    "question": "O que indica o valor Z na segunda linha do ciclo G75?",
    "options": [
      "O início do primeiro canal.",
      "A coordenada final do ciclo no eixo longitudinal.",
      "A largura da ferramenta de canal.",
      "A posição de segurança para recuo rápido."
    ],
    "answer": 1
  },
  {
    "question": "De acordo com o material, qual a importância de posicionar a ferramenta na coordenada do primeiro canal antes de chamar o G75?",
    "options": [
      "Para calibrar o sensor de quebra de ferramenta.",
      "Para garantir que o fluido de corte esteja ligado.",
      "Para zerar as coordenadas de trabalho da máquina.",
      "Para estabelecer o ponto de partida do ciclo."
    ],
    "answer": 3
  }
];

export default gl250Quiz7;
