const gl250Quiz4 = [
  {
    "question": "Qual é a finalidade principal da função de compensação de raio da ponta da ferramenta em processos de usinagem?",
    "options": [
      "Corrigir diferenças de medidas geradas pelo deslocamento simultâneo nos eixos X e Z.",
      "Reduzir o desgaste do inserto ao evitar o contato lateral com a peça.",
      "Permitir que a ferramenta realize cortes em materiais de dureza elevada sem perder o centro.",
      "Aumentar a velocidade de avanço da ferramenta em cortes internos complexos."
    ],
    "answer": 0
  },
  {
    "question": "Sobre a função G40, qual das seguintes características é mencionada no material?",
    "options": [
      "Deve ser programada para ativar a compensação à direita da peça.",
      "Só pode ser utilizada após a conclusão de ciclos de furação.",
      "É uma função não-modal que precisa ser repetida em cada linha de comando.",
      "É um código modal que está ativo assim que o comando da máquina é ligado."
    ],
    "answer": 3
  },
  {
    "question": "Em qual situação a função G41 deve ser selecionada para a compensação do raio da ferramenta?",
    "options": [
      "Para cancelar a função G42 quando a ferramenta termina o curso de corte.",
      "Quando a ferramenta está à esquerda da peça, vista em relação ao sentido do curso de corte.",
      "Sempre que a usinagem for interna, independentemente do sentido do deslocamento.",
      "Quando a usinagem externa ocorre no sentido do contraponto para a placa."
    ],
    "answer": 1
  },
  {
    "question": "De acordo com as regras de programação, o que deve ser observado no primeiro deslocamento após a ativação da compensação de raio?",
    "options": [
      "A ferramenta já deve estar realizando o primeiro contato de desbaste no material.",
      "O valor do deslocamento deve ser exatamente igual ao diâmetro total da ferramenta.",
      "A compensação deve ser ativada apenas em movimentos rápidos (G00).",
      "O deslocamento deve ser maior que o valor do raio do inserto da ferramenta."
    ],
    "answer": 3
  },
  {
    "question": "Para uma usinagem externa no sentido da placa para o contraponto, qual função de compensação de raio deve ser utilizada?",
    "options": [
      "A função G31.",
      "A função G42.",
      "A função G41.",
      "A função G40."
    ],
    "answer": 1
  },
  {
    "question": "O que ocorre se as funções de compensação de raio (G41 ou G42) forem ativadas enquanto a ferramenta estiver em contato com o material?",
    "options": [
      "A ferramenta compensará automaticamente a pressão de corte exercida pelo material.",
      "O valor do raio do inserto será dobrado para compensar a resistência do material.",
      "A compensação pode falhar ou gerar erros de trajetória, pois o contato deve ser evitado na ativação.",
      "O comando cancelará automaticamente o programa por motivos de segurança."
    ],
    "answer": 2
  },
  {
    "question": "Para que a compensação seja efetuada com êxito, quais informações o operador deve inserir na página de 'offset' parâmetros?",
    "options": [
      "A velocidade de corte e o tipo de material do inserto.",
      "O diâmetro da peça e a rotação máxima do fuso.",
      "Apenas o comprimento total da ferramenta no eixo Z.",
      "O valor do raio do inserto e o quadrante correspondente."
    ],
    "answer": 3
  },
  {
    "question": "Se a usinagem for interna e o sentido do curso de corte for da placa para o contraponto, qual código deve ser empregado?",
    "options": [
      "Função G40.",
      "Função G41.",
      "Função G42.",
      "Função G01."
    ],
    "answer": 1
  }
];

export default gl250Quiz4;
