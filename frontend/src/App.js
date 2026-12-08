import React, { useState } from "react";
import quizzes from "./content/d800";
import gl250Quizzes from "./content/gl250";
import universeQuizzes from "./content/universo-mecanica";
import MenuPage from "./pages/MenuPage";
import LessonPage from "./pages/LessonPage";
import QuizPage from "./pages/QuizPage";
import ResultsPage from "./pages/ResultsPage";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import UsersPage from "./pages/UsersPage";
import { apiUrl } from "./api";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(false);
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [screen, setScreen] = useState("auth");
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [quizScores, setQuizScores] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("quiz-scores") || "{}");
    } catch {
      return {};
    }
  });
  const hasGranularAccess = currentUser?.contentAccess && typeof currentUser.contentAccess === "object";
  const contentAccess = Object.fromEntries(["universoMecanica", "gl250", "d800"].map((contentKey) => [
    contentKey,
    Boolean(currentUser?.isAdmin || (hasGranularAccess ? currentUser.contentAccess[contentKey] : currentUser?.contentReleased)),
  ]));
  const quizQuestions = selectedQuiz?.questions || [];

  const scoreStorageKey = selectedCourse
    ? `${currentUser?.id || currentUser?.email || "anonymous"}:${selectedCourse.title}:${selectedQuiz?.id || ""}`
    : "";

  const selectOption = (optionIndex) => {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [currentQuestion]: optionIndex,
    }));
  };

  const nextQuestion = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion((question) => question + 1);
    } else {
      setFinished(true);
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((question) => question - 1);
    }
  };

  const backToMenu = () => {
    setScreen("menu");
    setSelectedQuiz(null);
    setStarted(false);
    setCurrentQuestion(0);
    setFinished(false);
    setAnswers({});
  };

  const restartQuiz = () => {
    setStarted(false);
    setCurrentQuestion(0);
    setAnswers({});
    setFinished(false);
  };

  const returnHome = () => {
    setScreen("home");
    setSelectedQuiz(null);
    setSelectedCourse(null);
    setStarted(false);
    setCurrentQuestion(0);
    setFinished(false);
    setAnswers({});
  };

  const completeAccess = (user) => {
    setCurrentUser(user);
    setScreen("home");
  };

  const logout = async () => {
    try {
      await fetch(apiUrl("/api/auth/logout"), { method: "POST", credentials: "include" });
    } catch {
      // Close the local view even if the API is temporarily unavailable.
    } finally {
    setCurrentUser(null);
    setScreen("auth");
    }
  };

  if (isCheckingSession) {
    return <main className="access-loading" role="status">Verificando sessão...</main>;
  }

  if (screen === "auth") {
    return <AuthPage onAuthenticated={completeAccess} />;
  }

  if (screen === "users") {
    if (!currentUser?.isAdmin) {
      return (
        <main role="alert">
          <p>Acesso permitido apenas para administradores.</p>
          <button type="button" onClick={() => setScreen("home")}>Voltar</button>
        </main>
      );
    }
    return <UsersPage onBack={() => setScreen("home")} />;
  }

  if (screen === "home") {
    return (
      <HomePage
        user={currentUser}
        quizScores={quizScores}
        universeQuizzes={universeQuizzes}
        gl250Quizzes={gl250Quizzes}
        d800Quizzes={quizzes}
        contentAccess={contentAccess}
        onLogout={logout}
        onOpenUsers={() => setScreen("users")}
        onOpenCourse={() => {
          if (!contentAccess.d800) return;
          setSelectedCourse({
            title: "🎓 Curso Centro de Usinagem ROMI D800",
            quizzes,
          });
          setScreen("menu");
        }}
        onOpenGl250Course={() => {
          if (!contentAccess.gl250) return;
          setSelectedCourse({
            title: "⚙️ Curso Centro de Torneamento ROMI GL250",
            quizzes: gl250Quizzes,
          });
          setScreen("menu");
        }}
        onOpenQuestionnaires={() => {
          if (!contentAccess.universoMecanica) return;
          setSelectedCourse({
            title: "⚙️ Introdução - Universo da Mecânica",
            quizzes: universeQuizzes,
          });
          setScreen("menu");
        }}
      />
    );
  }

  if (screen === "menu") {
    return (
      <MenuPage
        quizzes={selectedCourse.quizzes}
        courseTitle={selectedCourse.title}
        quizScores={quizScores}
        currentUser={currentUser}
        title={selectedCourse.title}
        onBack={returnHome}
        onSelectQuiz={(quiz) => {
          setSelectedQuiz(quiz);
          setScreen("quiz");
        }}
      />
    );
  }

  if (!started) {
    return (
      <LessonPage
        quiz={selectedQuiz}
        onBack={backToMenu}
        onStart={() => setStarted(true)}
      />
    );
  }

  if (finished) {
    const correct = quizQuestions.filter(
      (question, index) => answers[index] === question.answer
    ).length;

    const grade = Number(((correct / quizQuestions.length) * 10).toFixed(1));
    if (scoreStorageKey && quizScores[scoreStorageKey]?.grade !== grade) {
      const updatedScores = {
        ...quizScores,
        [scoreStorageKey]: {
          grade,
          correct,
          total: quizQuestions.length,
          completedAt: new Date().toISOString(),
        },
      };
      setQuizScores(updatedScores);
      localStorage.setItem("quiz-scores", JSON.stringify(updatedScores));
    }

    return (
      <ResultsPage
        quiz={selectedQuiz}
        answers={answers}
        correct={correct}
        onRestart={restartQuiz}
        onBack={backToMenu}
      />
    );
  }

  return (
    <QuizPage
      quiz={selectedQuiz}
      currentQuestion={currentQuestion}
      answers={answers}
      onSelectOption={selectOption}
      onPrevious={previousQuestion}
      onNext={nextQuestion}
      onBack={backToMenu}
    />
  );
}