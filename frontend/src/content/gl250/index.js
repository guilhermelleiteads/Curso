import gl250Quiz1 from "./gl250Quiz1";
import gl250Quiz2 from "./gl250Quiz2";
import gl250Quiz3 from "./gl250Quiz3";
import gl250Quiz4 from "./gl250Quiz4";
import gl250Quiz5 from "./gl250Quiz5";
import gl250Quiz6 from "./gl250Quiz6";
import gl250Quiz7 from "./gl250Quiz7";
import gl250Quiz8 from "./gl250Quiz8";
import gl250Quiz9 from "./gl250Quiz9";

const gl250Quizzes = [
  {
    id: 1,
    title: "📐 01 - Coordenadas no Torno CNC - Linha GL",
    description:
      "📖 Conteúdo: <br><br>• Coordenadas X e Z <br>• Programação diametral <br>• Zero peça e coordenadas absolutas <br><br>• 📝 Atividade: 8 questões",
    questions: gl250Quiz1,
    src: "https://www.youtube.com/embed/lsI5Hw7F464",
  },
  {
    id: 2,
    title: "🧮 02 - Cabeçalho e Funções Básicas do Programa",
    description:
      "📖 Conteúdo: <br><br>• Cabeçalho do programa <br>• Funções G21, G90, G95 e G96 <br>• Ferramentas e bloco de segurança <br><br>• 📝 Atividade: 10 questões",
    questions: gl250Quiz2,
    src: "https://www.youtube.com/embed/6_6ldLEoe2g",
  },
  {
    id: 3,
    title: "↔️ 03 - Funções G e Movimentos no Torno CNC",
    description:
      "📖 Conteúdo: <br><br>• Códigos modais e não modais <br>• Movimentos G0 e G1 <br>• Interpolação circular G2 e G3 <br><br>• 📝 Atividade: 10 questões",
    questions: gl250Quiz3,
    src: "https://www.youtube.com/embed/pi67VXxcPAQ",
  },
  {
    id: 4,
    title: "🛠️ 04 - Compensação do Raio da Ponta da Ferramenta",
    description:
      "📖 Conteúdo: <br><br>• Compensação de raio <br>• Funções G40, G41 e G42 <br>• Quadrantes e sentido de usinagem <br><br>• 📝 Atividade: 8 questões",
    questions: gl250Quiz4,
    src: "https://www.youtube.com/embed/XixLy4-esDQ",
  },
  {
    id: 5,
    title: "🔩 05 - Ciclo de Desbaste G71",
    description:
      "📖 Conteúdo: <br><br>• Desbaste longitudinal interno e externo <br>• Parâmetros U, W, R, P e Q <br>• Acabamento com ciclo G70 <br><br>• 📝 Atividade: 10 questões",
    questions: gl250Quiz5,
    src: "https://www.youtube.com/embed/pojmFtgzbxc",
  },
  {
    id: 6,
    title: "🕳️ 06 - Ciclos de Furação G74 e G83",
    description:
      "📖 Conteúdo: <br><br>• Ciclos de furação <br>• Quebra e descarga de cavacos <br>• Parâmetros e cancelamento com G80 <br><br>• 📝 Atividade: 10 questões",
    questions: gl250Quiz6,
    src: "https://www.youtube.com/embed/wZoJelosqn0",
  },
  {
    id: 7,
    title: "〰️ 07 - Ciclo de Canal G75",
    description:
      "📖 Conteúdo: <br><br>• Usinagem de canais <br>• Incrementos nos eixos X e Z <br>• Parâmetros P, Q, R e F <br><br>• 📝 Atividade: 10 questões",
    questions: gl250Quiz7,
    src: "https://www.youtube.com/embed/mBrH3dEwHus",
  },
  {
    id: 8,
    title: "🧵 08 - Ciclo de Rosqueamento G76",
    description:
      "📖 Conteúdo: <br><br>• Roscas métricas e NPT <br>• Parâmetros de corte e profundidade <br>• Cálculos de passo e conicidade <br><br>• 📝 Atividade: 10 questões",
    questions: gl250Quiz8,
    src: "https://www.youtube.com/embed/swPj0nPwB_Y",
  },
  {
    id: 9,
    title: "⚙️ 09 - Ferramentas Acionadas e Eixo C",
    description:
      "📖 Conteúdo: <br><br>• Ferramentas motorizadas <br>• Orientação e posicionamento do eixo C <br>• Operações de usinagem na face da peça <br><br>• 📝 Atividade: 10 questões",
    questions: gl250Quiz9,
    src: "https://www.youtube.com/embed/dc0oWSiHGMw",
  },
];

export default gl250Quizzes;
