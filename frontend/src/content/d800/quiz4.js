const quiz4 = [
  {
    question:
      "Qual é a principal vantagem de utilizar a compensação de raio da ferramenta em centros de usinagem?",
    options: [
      "Permitir o uso de ferramentas de qualquer comprimento sem alterar o programa.",
      "Permitir que o contorno seja programado utilizando as dimensões reais do componente.",
      "Aumentar a velocidade de avanço da ferramenta automaticamente durante cantos internos.",
      "Eliminar a necessidade de definir o ponto zero peça.",
    ],
    answer: 1,
  },
  {
    question:
      "Qual código deve ser utilizado quando a ferramenta está posicionada à esquerda do perfil programado, seguindo o sentido do deslocamento?",
    options: ["G42", "G43", "G40", "G41"],
    answer: 3,
  },
  {
    question:
      "O que significa dizer que as funções G40, G41 e G42 são modais?",
    options: [
      "Elas permanecem ativas até que outra função da mesma família as cancele ou altere.",
      "Elas dependem da rotação do fuso (S) para serem validadas.",
      "Elas só funcionam em ciclos fixos de furação.",
      "Elas precisam ser repetidas em todos os blocos de coordenadas do perfil.",
    ],
    answer: 0,
  },
  {
    question:
      "Como deve ser feita a análise para determinar se a ferramenta está à esquerda ou à direita do perfil?",
    options: [
      "Analisando a posição estática da ferramenta em relação ao centro da mesa.",
      "Verificando se a ferramenta gira no sentido horário (M03) ou anti-horário (M04).",
      "Acompanhando dinamicamente o sentido do deslocamento da ferramenta ao longo do contorno.",
      "Observando se a peça está fixa no lado fixo ou móvel da morsa.",
    ],
    answer: 2,
  },
  {
    question:
      "Para que a compensação de raio funcione corretamente, onde o operador deve informar o valor do raio da ferramenta no comando Fanuc?",
    options: [
      "Na página de offset, especificamente na coluna 'raio geometria'.",
      "Diretamente no programa principal, junto ao código G41 ou G42.",
      "Na página de parâmetros de rede e comunicação.",
      "Na coluna de 'comprimento geometria' para compensar o diâmetro.",
    ],
    answer: 0,
  },
  {
    question:
      "Qual é a regra crítica sobre o primeiro deslocamento realizado logo após a ativação da compensação de raio?",
    options: [
      "O deslocamento deve ser exatamente igual ao diâmetro da ferramenta.",
      "O deslocamento deve ser maior que o raio da ferramenta utilizada.",
      "O deslocamento deve ser menor que 1 mm para garantir precisão.",
      "A ferramenta deve realizar um movimento em arco (G02 ou G03).",
    ],
    answer: 1,
  },
  {
    question:
      "Em relação ao contato com o material, qual cuidado deve ser tomado ao ativar as funções G41 ou G42?",
    options: [
      "A compensação só pode ser ativada com o fuso desligado.",
      "A ferramenta não deve estar em contato com o material a ser usinado no momento da ativação.",
      "A ferramenta deve estar mergulhada no material para garantir a estabilidade.",
      "O contato é obrigatório para que o sensor de toque calibre o raio.",
    ],
    answer: 1,
  },
  {
    question:
      "No exemplo citado, uma fresa de raio 8 mm (diâmetro 16 mm) move-se de X−65 para X−50. Por que este movimento é considerado correto para ativar a compensação?",
    options: [
      "Porque o movimento é positivo no eixo X.",
      "Porque o diâmetro da ferramenta é maior que a distância percorrida.",
      "Porque a ferramenta está se aproximando do centro da peça (X0).",
      "Porque o deslocamento de 15 mm é maior que o raio da ferramenta (8 mm).",
    ],
    answer: 3,
  },
  {
    question:
      "Ao realizar o fresamento interno de um furo, como deve ser determinada a escolha entre G41 e G42?",
    options: [
      "Deve-se analisar o deslocamento da ferramenta para verificar se ela percorre o contorno por dentro à esquerda ou à direita.",
      "Para fresamento interno, a compensação de raio é desativada automaticamente.",
      "Usa-se apenas o diâmetro da ferramenta, ignorando os códigos G41 e G42.",
      "Sempre se usa G41 para furos e G42 para contornos externos por padrão.",
    ],
    answer: 0,
  },
  {
    question: "O que ocorre no bloco de programa que contém o código G40?",
    options: [
      "O comando inverte o lado da compensação de esquerda para direita.",
      "A compensação de raio é desativada e a ferramenta retorna à sua trajetória sem o deslocamento lateral.",
      "O raio da ferramenta é apagado da memória de offset.",
      "A ferramenta para imediatamente e o fuso é desligado.",
    ],
    answer: 1,
  },
];

export default quiz4;
