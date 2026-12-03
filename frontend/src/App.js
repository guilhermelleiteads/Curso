import React, { useEffect, useState } from "react";
import quizzes from "./content/d800";
import gl250Quizzes from "./content/gl250";
import universeQuizzes from "./content/universo-mecanica";
import MenuPage from "./pages/MenuPage";
import LessonPage from "./pages/LessonPage";
import QuizPage from "./pages/QuizPage";
import ResultsPage from "./pages/ResultsPage";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import { apiUrl } from "./api";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [screen, setScreen] = useState("auth");
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const quizQuestions = selectedQuiz?.questions || [];

  useEffect(() => {
    let active = true;
    fetch(apiUrl("/api/auth/session"), { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) return null;
        const data = await response.json();
        return data.user;
      })
      .catch(() => null)
      .then((user) => {
        if (!active) return;
        setCurrentUser(user);
        setScreen(user ? "home" : "auth");
        setIsCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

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

  if (screen === "home") {
    return (
      <HomePage
        user={currentUser}
        onLogout={logout}
        onOpenCourse={() => {
          setSelectedCourse({
            title: "🎓 Curso Centro de Usinagem ROMI D800",
            quizzes,
          });
          setScreen("menu");
        }}
        onOpenGl250Course={() => {
          setSelectedCourse({
            title: "🎓 Curso Centro de Torneamento ROMI GL250",
            quizzes: gl250Quizzes,
          });
          setScreen("menu");
        }}
        onOpenQuestionnaires={() => {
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