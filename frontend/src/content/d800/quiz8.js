const quiz8 = [
  {
    question:
      "Qual é a principal característica da variável do tipo #0 na programação de Macros B?",
    options: [
      "Ela funciona como um contador global de ciclos de usinagem.",
      "Ela é uma variável local que armazena o número do programa principal.",
      "Ela armazena o valor zero permanentemente para cálculos aritméticos.",
      "Ela é sempre nula, o que significa que nenhum valor pode ser atribuído a ela.",
    ],
    answer: 3,
  },
  {
    question:
      "Qual é a faixa de variáveis locais que são inicializadas como nulas e podem ser usadas para carregar dados em uma macro?",
    options: ["#100 a #149", "#1 a #100", "#500 a #531", "#1 a #33"],
    answer: 3,
  },
  {
    question:
      "Ao utilizar a chamada de macro simples G65, qual é a função do endereço L no bloco de comando?",
    options: [
      "Definir o número de repetições da execução da macro.",
      "Especificar o número da linha de retorno no programa principal.",
      "Indicar o tempo de espera (dwell) antes de iniciar a macro.",
      "Carregar o valor da variável local #12.",
    ],
    answer: 0,
  },
  {
    question:
      "De acordo com a Especificação de Argumentos I, a qual variável local o endereço X transfere seu valor?",
    options: ["#1", "#24", "#26", "#25"],
    answer: 1,
  },
  {
    question:
      "Qual é uma diferença fundamental entre a chamada de macro (G65) e a chamada de subprograma (M98)?",
    options: [
      "O comando G65 interrompe a máquina no modo bloco a bloco, ao contrário do M98.",
      "Com o G65, o nível de variáveis locais varia, enquanto com o M98 o nível não varia.",
      "O comando M98 permite a transferência de argumentos, enquanto o G65 não permite.",
      "O comando M98 é sempre incondicional, enquanto o G65 só é executado após comandos de movimento.",
    ],
    answer: 1,
  },
  {
    question:
      "Na estrutura de uma macro, como deve ser escrita uma expressão para especificar o número de uma variável dinamicamente?",
    options: [
      "Usando colchetes, como em #[#1+#2].",
      "Usando parênteses, como em #(1+2).",
      "Usando aspas simples, como em #'#1+1'.",
      "Usando chaves, como em #{#1*2}.",
    ],
    answer: 0,
  },
  {
    question:
      "O que acontece com as variáveis comuns #500 a #531 quando o comando da máquina é desligado?",
    options: [
      "Seus valores são resetados para nulo automaticamente.",
      "Elas são transferidas para o programa principal O0001.",
      "O comando emite um alarme exigindo o backup manual desses dados.",
      "Elas mantêm o último valor que a elas foi atribuído.",
    ],
    answer: 3,
  },
  {
    question:
      "Na Especificação de Argumentos II, quais letras podem ser usadas repetidamente para transferir até dez conjuntos de dados?",
    options: ["X, Y e Z", "A, B e C", "U, V e W", "I, J e K"],
    answer: 3,
  },
  {
    question:
      "Qual função macro torna a chamada de um subprograma modal até que seja cancelada?",
    options: ["G66", "M98", "G65", "G67"],
    answer: 0,
  },
  {
    question:
      "Ao aninhar macros, qual é o nível máximo de variáveis locais que o CNC pode armazenar, partindo do programa principal (Nível 0)?",
    options: [
      "Nível 4",
      "Nível 2",
      "Nível 10",
      "Ilimitado, dependendo apenas da memória da máquina.",
    ],
    answer: 0,
  },
];

export default quiz8;
