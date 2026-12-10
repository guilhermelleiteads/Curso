import quiz1 from "./quiz1";
import quiz2 from "./quiz2";
import quiz3 from "./quiz3";
import quiz4 from "./quiz4";
import quiz5 from "./quiz5";
import quiz6 from "./quiz6";
import quiz7 from "./quiz7";
import quiz8 from "./quiz8";

const quizzes = [
  {
    id: 1,
    title: "🎯 01 - Sistemas de Coordenadas - Absolutas",
    description:"📖 Conteúdo: <br><br>• Plano cartesiano <br>• Sistemas de coordenadas <br>• Conceitos básicos de CNC <br><br>• 📝 Atividade: 10 questões",
    questions: quiz1,
    src: "https://www.youtube.com/embed/2EOmAjAPxYM",
  },
  {
  id: 2,
  title: "🧮 02 - Cabeçalho de programa/Calculo de RPM e avanço Linha D - FANUC",
  description: "📖 Conteúdo: <br><br>• Estrutura do cabeçalho de programa <br>• Cálculo de RPM <br>• Cálculo de avanço <br><br>• 📝 Atividade: 10 questões",
  questions: quiz2,
  src: "https://www.youtube.com/embed/OeX0a0JqT2M",
},
{
  id: 3,
  title: "↔️ 03 - Funções de Deslocamento Linear Linha D - Fanuc",
  description: "📖 Conteúdo: <br><br>• Funções de deslocamento linear <br>• Programação de movimentos em CNC <br><br>• 📝 Atividade: 10 questões",
  questions: quiz3,
  src: "https://www.youtube.com/embed/iYL_cY3JzV8",
},
{
  id: 4,
  title: "🛠️ 04 - Compensação de Raio da Ferramenta - Fanuc",
  description: "📖 Conteúdo: <br><br>• Compensação de raio <br>• Funções G40, G41 e G42 <br>• Ativação e cancelamento da compensação <br><br>• 📝 Atividade: 10 questões",
  questions: quiz4,
  src: "https://www.youtube.com/embed/X4UnAkrzpvg",
},
{
  id: 5,
  title: "🔄 05 - Interpolação Circular - Fanuc",
  description: "📖 Conteúdo: <br><br>• Movimentos circulares G2 e G3 <br>• Parâmetros I, J e R <br>• Arcos e avanço de usinagem <br><br>• 📝 Atividade: 10 questões",
  questions: quiz5,
  src: "https://www.youtube.com/embed/wRrsMv1Jefg",
},
{
  id: 6,
  title: "🕳️ 06 - Ciclos de Furação e Rosqueamento - Fanuc",
  description: "📖 Conteúdo: <br><br>• Ciclos G81 e G84 <br>• Cancelamento com G80 <br>• Parâmetros de avanço e retorno <br><br>• 📝 Atividade: 10 questões",
  questions: quiz6,
  src: "https://www.youtube.com/embed/6fTxgX7p1Fs",
},
{
  id: 7,
  title: "🔁 07 - Subprogramas - Fanuc",
  description: "📖 Conteúdo: <br><br>• Chamadas M98 e retornos M99 <br>• Repetições de subprogramas <br>• Coordenadas incrementais e compensação de raio <br><br>• 📝 Atividade: 7 questões",
  questions: quiz7,
  src: "https://www.youtube.com/embed/KfcfpxVfnVU",
},
{
  id: 8,
  title: "⚙️ 08 - Perfil Sextavado com Quarto Eixo - D800",
  description: "📖 Conteúdo: <br><br>• Posicionamento do quarto eixo MGR <br>• Subprogramas M98/M99 <br>• Coordenadas incrementais G91 <br>• Simulação gráfica G196 <br><br>• 📝 Atividade: 10 questões",
  questions: quiz8,
  src: "https://www.youtube.com/embed/VPn9uOAa8o4",
},
];

export default quizzes;
