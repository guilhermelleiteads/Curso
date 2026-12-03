const gl250Quiz6 = [
  {
    "question": "No ciclo de furação G74, qual é a finalidade específica do parâmetro R?",
    "options": [
      "Especificar o raio da ferramenta de furação.",
      "Definir o tempo de permanência no fundo do furo.",
      "Indicar o retorno incremental para a quebra de cavaco.",
      "Determinar o plano de referência para o início da furação."
    ],
    "answer": 2
  },
  {
    "question": "Se um programador deseja definir um incremento de corte de 15 mm no ciclo G74, qual valor deve ser inserido no parâmetro Q?",
    "options": [
      "150",
      "15",
      "1.500",
      "15000"
    ],
    "answer": 3
  },
  {
    "question": "Qual é a principal restrição mencionada ao utilizar a função G74 como ciclo de furação?",
    "options": [
      "Não se pode utilizar fluidos de corte durante o ciclo.",
      "O avanço F deve ser obrigatoriamente em milímetros por minuto.",
      "Não é permitido informar as funções X e U no mesmo bloco.",
      "A ferramenta deve ser obrigatoriamente uma broca de metal duro."
    ],
    "answer": 2
  },
  {
    "question": "No ciclo G83, para que serve o parâmetro P e como ele deve ser expresso?",
    "options": [
      "Representa o passo da rosca em milímetros.",
      "Representa a rotação do fuso em RPM.",
      "Representa a profundidade total do furo em milímetros.",
      "Representa o tempo de permanência no final de cada incremento em milésimos de segundo."
    ],
    "answer": 3
  },
  {
    "question": "Diferente do G74, qual comportamento físico a ferramenta apresenta no ciclo G83 durante a simulação?",
    "options": [
      "A ferramenta realiza a quebra de cavaco sem sair do material.",
      "A ferramenta gira em sentido anti-horário ao recuar.",
      "A ferramenta altera o avanço automaticamente conforme a profundidade.",
      "A ferramenta executa a descarga total de cavacos."
    ],
    "answer": 3
  },
  {
    "question": "O parâmetro R no ciclo G83 é definido como o plano de referência. Como é calculada sua coordenada?",
    "options": [
      "Através do diâmetro da peça dividido por dois.",
      "Em coordenada incremental em relação ao ponto de aproximação.",
      "Em coordenada absoluta em relação ao zero peça.",
      "Sempre como um valor positivo acima da face da peça."
    ],
    "answer": 2
  },
  {
    "question": "Qual é a função do código G80 no contexto de furação nas máquinas da linha GL?",
    "options": [
      "Ativar a refrigeração interna da broca.",
      "Iniciar o ciclo de furação com descarga de cavacos.",
      "Cancelar o ciclo G83, sendo uma função modal.",
      "Definir o limite máximo de rotação do fuso."
    ],
    "answer": 2
  },
  {
    "question": "No exemplo de programação do G74, por que o valor de Z foi definido como −74 para uma peça de 70 mm de comprimento?",
    "options": [
      "Porque o valor de Z deve ser sempre o dobro do incremento Q.",
      "Para garantir que a ferramenta passe por todo o material, adicionando 4 mm.",
      "Devido ao recuo de segurança obrigatório de 4 mm do comando Fanuc.",
      "Para compensar a dilatação térmica do material."
    ],
    "answer": 1
  },
  {
    "question": "Sobre a função G80, qual informação sobre sua ativação inicial está correta?",
    "options": [
      "Ela só é ativada se houver um erro no ciclo G83.",
      "Ela deve ser digitada manualmente antes de cada troca de ferramenta.",
      "Ela precisa do parâmetro F para ser ativada.",
      "Ela está ativa quando o comando é ligado."
    ],
    "answer": 3
  },
  {
    "question": "Qual é a unidade de medida do avanço f (ou F) utilizada nos exemplos de furação G74 e G83?",
    "options": [
      "Milímetros por rotação (mm/rot).",
      "Milímetros por minuto (mm/min).",
      "Polegadas por rotação (pol/rot).",
      "Metros por segundo (m/s)."
    ],
    "answer": 0
  }
];

export default gl250Quiz6;
