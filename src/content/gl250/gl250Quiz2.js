const gl250Quiz2 = [
  {
    "question": "Qual é a função do código 'n' no cabeçalho de um programa para tornos da linha GL?",
    "options": [
      "Definir a rotação máxima permitida para o cabeçote fixo.",
      "Identificar o número do programa no comando Fanuc utilizando quatro dígitos.",
      "Indicar o número da ferramenta que será utilizada na operação.",
      "Realizar a numeração dos blocos para facilitar a navegação e identificação de erros."
    ],
    "answer": 3
  },
  {
    "question": "De acordo com o material, por que é aconselhável programar códigos como G21 e G90 mesmo que já estejam ativos na máquina?",
    "options": [
      "Para garantir a reativação dos padrões caso algum parâmetro de máquina tenha sido alterado.",
      "Porque esses códigos aumentam a velocidade de processamento do comando Fanuc.",
      "Para evitar que a máquina entre em modo de espera (standby) durante a execução.",
      "Porque o comando Fanuc exige que todos os códigos G sejam repetidos em todos os blocos."
    ],
    "answer": 0
  },
  {
    "question": "Se um programador deseja definir o avanço da ferramenta em milímetros por rotação, qual código ele deve utilizar?",
    "options": [
      "G94",
      "G95",
      "G21",
      "G91"
    ],
    "answer": 1
  },
  {
    "question": "Qual é a finalidade do código G40 no bloco inicial do programa?",
    "options": [
      "Realizar a troca automática de ferramenta de forma segura.",
      "Definir o plano de trabalho como sendo o plano XZ.",
      "Ativar a compensação do raio da ponta da ferramenta para a direita.",
      "Cancelar qualquer compensação de raio de ferramenta previamente ativa."
    ],
    "answer": 3
  },
  {
    "question": "Sobre o sistema de coordenadas, qual é a diferença entre os códigos G90 e G91 apresentada no vídeo?",
    "options": [
      "O G90 define o zero peça e o G91 define o zero máquina.",
      "O G90 é utilizado para milímetros e o G91 para polegadas.",
      "O G90 define coordenadas absolutas e o G91 define coordenadas incrementais.",
      "O G90 controla a velocidade de corte e o G91 controla a rotação fixa."
    ],
    "answer": 2
  },
  {
    "question": "O que deve ser feito para adicionar uma observação no programa que não seja interpretada como comando pela máquina?",
    "options": [
      "Iniciar a linha com o caractere asterisco (*).",
      "Escrever o texto desejado entre parênteses.",
      "Utilizar o código 'T' antes do texto descritivo.",
      "Inserir o texto logo após o código 'O' de identificação."
    ],
    "answer": 1
  },
  {
    "question": "A função G54 é essencial no cabeçalho do programa para:",
    "options": [
      "Limitar a rotação máxima do fuso para evitar acidentes.",
      "Definir a origem de trabalho ou o zero peça para a execução da usinagem.",
      "Garantir que a máquina utilize a velocidade de corte constante.",
      "Indicar que a programação será feita em polegadas."
    ],
    "answer": 1
  },
  {
    "question": "Qual é a função do código G96 mencionado no final do trecho?",
    "options": [
      "Mudar a unidade de avanço de mm/rot para mm/min.",
      "Ativar o sistema de coordenadas incrementais.",
      "Definir que a rotação será calculada com base em uma velocidade de corte constante.",
      "Fixar a rotação do fuso em um valor constante independente do diâmetro."
    ],
    "answer": 2
  },
  {
    "question": "No comando Fanuc, como é composta a chamada de uma ferramenta usando o código 'T'?",
    "options": [
      "Pelo código T seguido da velocidade de corte desejada.",
      "Pelo código T seguido do número da ferramenta e o número do corretor.",
      "Apenas pelo código T e o diâmetro da ferramenta.",
      "Pelo código T e o tempo de vida útil da pastilha."
    ],
    "answer": 1
  },
  {
    "question": "O que caracteriza o chamado 'bloco de segurança' mencionado no desenvolvimento do programa?",
    "options": [
      "A verificação da pressão hidráulica da placa de fixação.",
      "O afastamento da torre para uma posição segura antes da troca de ferramenta.",
      "A ativação imediata do fluido de corte em alta pressão.",
      "O desligamento total da máquina em caso de erro de programação."
    ],
    "answer": 1
  }
];

export default gl250Quiz2;
