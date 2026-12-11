import React, { useCallback, useEffect, useState } from "react";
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
import UserProgressPage from "./pages/UserProgressPage";
import CertificatePage from "./pages/CertificatePage";
import ApostilasPage from "./pages/ApostilasPage";
import { apiUrl } from "./api";

const COURSE_TITLES = {
  universoMecanica: "⚙️ Introdução - Universo da Mecânica",
  gl250: "⚙️ Curso Centro de Torneamento ROMI GL250",
  d800: "🎓 Curso Centro de Usinagem ROMI D800",
};
const COURSE_KEYS_BY_TITLE = Object.fromEntries(
  Object.entries(COURSE_TITLES).map(([courseKey, title]) => [title, courseKey])
);
const COURSE_QUIZ_COUNTS = { universoMecanica: 5, gl250: 9, d800: 8 };

function resolveLegacyCourseKey(title) {
  if (COURSE_KEYS_BY_TITLE[title]) return COURSE_KEYS_BY_TITLE[title];
  const normalizedTitle = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (normalizedTitle.includes("universo") && normalizedTitle.includes("mecanica")) return "universoMecanica";
  if (normalizedTitle.includes("gl250") || (normalizedTitle.includes("torneamento") && normalizedTitle.includes("romi"))) return "gl250";
  if (normalizedTitle.includes("d800") || (normalizedTitle.includes("usinagem") && normalizedTitle.includes("romi"))) return "d800";
  return null;
}

function readStoredScores() {
  try {
    const scores = JSON.parse(localStorage.getItem("quiz-scores") || "{}");
    return scores && typeof scores === "object" && !Array.isArray(scores) ? scores : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [progressLoadError, setProgressLoadError] = useState("");
  const [accessRequestError, setAccessRequestError] = useState("");
  const [resultSaveStatus, setResultSaveStatus] = useState("idle");
  const [resultSaveError, setResultSaveError] = useState("");
  const [pendingResult, setPendingResult] = useState(null);
  const [screen, setScreen] = useState("home");
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [selectedProgressUser, setSelectedProgressUser] = useState(null);
  const [pendingCourseKey, setPendingCourseKey] = useState(null);
  const [quizScores, setQuizScores] = useState(readStoredScores);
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
      finishQuiz();
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((question) => question - 1);
    }
  };

  const migrateLegacyProgress = useCallback(async (user, localScores, serverResults) => {
    const userPrefixes = [...new Set([user?.id, user?.email].filter(Boolean).map((value) => `${value}:`))];
    const serverResultsByQuiz = new Map(serverResults.map((item) => [`${item.courseKey}:${item.quizId}`, item]));
    const issues = [];

    for (const [storageKey, score] of Object.entries(localScores)) {
      const prefix = userPrefixes.find((candidate) => storageKey.startsWith(candidate));
      if (!prefix) continue;

      const scoreKey = storageKey.slice(prefix.length);
      const lastSeparator = scoreKey.lastIndexOf(":");
      if (lastSeparator < 0) {
        issues.push("uma entrada local tem uma chave inválida");
        continue;
      }

      const courseTitle = scoreKey.slice(0, lastSeparator);
      const courseKey = resolveLegacyCourseKey(courseTitle);
      const quizId = Number(scoreKey.slice(lastSeparator + 1));
      const grade = Number(score?.grade ?? score?.nota);
      const correctCount = Number(score?.correct ?? score?.correctCount);
      const questionCount = Number(score?.total ?? score?.questionCount);
      const hasCompletedAt = Boolean(score?.completedAt);
      const completedAt = hasCompletedAt ? new Date(score.completedAt) : null;
      const validScore = Number.isFinite(grade)
        && grade >= 0
        && grade <= 10
        && Number.isSafeInteger(correctCount)
        && Number.isSafeInteger(questionCount)
        && questionCount > 0
        && questionCount <= 100
        && correctCount >= 0
        && correctCount <= questionCount
        && grade === Number(((correctCount / questionCount) * 10).toFixed(1))
        && (!completedAt || !Number.isNaN(completedAt.getTime()));

      if (!courseKey) {
        issues.push("um resultado local usa um nome de curso não reconhecido");
        continue;
      }
      if (!Number.isSafeInteger(quizId) || quizId < 1 || quizId > COURSE_QUIZ_COUNTS[courseKey]) {
        issues.push(`um resultado local tem número de quiz inválido no curso ${courseKey}`);
        continue;
      }

      const existingResult = serverResultsByQuiz.get(`${courseKey}:${quizId}`);
      const serverTime = new Date(existingResult?.completedAt || "").getTime();
      const localTime = completedAt?.getTime();
      if (existingResult && (!Number.isFinite(localTime) || (Number.isFinite(serverTime) && serverTime >= localTime))) continue;

      if (!validScore) {
        issues.push(`o resultado local do curso ${courseKey}, quiz ${quizId}, tem nota ou contagem incompatível`);
        continue;
      }

      try {
        const migratedResult = {
          courseKey,
          quizId,
          grade,
          correctCount,
          questionCount,
        };
        if (completedAt) migratedResult.completedAt = completedAt.toISOString();
        const response = await fetch(apiUrl("/api/results"), {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(migratedResult),
        });
        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(result.error || "O servidor recusou um resultado antigo.");
        }
      } catch (requestError) {
        issues.push(requestError.message);
      }
    }

    return issues.length
      ? `Não foi possível migrar ${issues.length} resultado(s) local(is). Primeira causa: ${issues[0]}. O cache foi mantido.`
      : "";
  }, []);

  const loadProgress = useCallback(async (user) => {
    setProgressLoadError("");
    try {
      const response = await fetch(apiUrl("/api/results"), { credentials: "include" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Não foi possível carregar o progresso.");

      const userKey = user?.id || user?.email || "anonymous";
      const serverResults = result.results || [];
      const migrationError = await migrateLegacyProgress(user, readStoredScores(), serverResults);
      if (migrationError) setProgressLoadError(migrationError);

      const serverScores = serverResults.reduce((scores, item) => {
        const courseTitle = COURSE_TITLES[item.courseKey];
        if (!courseTitle) return scores;
        scores[`${userKey}:${courseTitle}:${item.quizId}`] = {
          grade: Number(item.grade),
          correct: Number(item.correctCount),
          total: Number(item.questionCount),
          completedAt: item.completedAt,
        };
        return scores;
      }, {});

      setQuizScores((current) => {
        const updatedScores = { ...current, ...serverScores };
        localStorage.setItem("quiz-scores", JSON.stringify(updatedScores));
        return updatedScores;
      });
      if (!migrationError) setProgressLoadError("");
    } catch (requestError) {
      setProgressLoadError(requestError.message);
    }
  }, [migrateLegacyProgress]);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const response = await fetch(apiUrl("/api/auth/session"), { credentials: "include" });
        if (!response.ok) return;
        const result = await response.json().catch(() => ({}));
        if (!active || !result.user) return;
        setCurrentUser(result.user);
        loadProgress(result.user);
      } catch {
        // Keep the learning center available when session restoration is offline.
      } finally {
        if (active) setIsCheckingSession(false);
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, [loadProgress]);

  const saveResult = async (result) => {
    setResultSaveStatus("saving");
    setResultSaveError("");
    try {
      const response = await fetch(apiUrl("/api/results"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result),
      });
      const responseBody = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(responseBody.error || "Não foi possível salvar o resultado no servidor.");
      setResultSaveStatus("saved");
    } catch (requestError) {
      setResultSaveStatus("error");
      setResultSaveError(requestError.message);
    }
  };

  const finishQuiz = () => {
    const correct = quizQuestions.filter(
      (question, index) => answers[index] === question.answer
    ).length;
    const grade = Number(((correct / quizQuestions.length) * 10).toFixed(1));
    const completedAt = new Date().toISOString();
    const updatedScores = {
      ...quizScores,
      [scoreStorageKey]: { grade, correct, total: quizQuestions.length, completedAt },
    };
    const result = {
      courseKey: selectedCourse.key,
      quizId: selectedQuiz.id,
      grade,
      correctCount: correct,
      questionCount: quizQuestions.length,
      completedAt,
    };

    setQuizScores(updatedScores);
    localStorage.setItem("quiz-scores", JSON.stringify(updatedScores));
    setPendingResult(result);
    setFinished(true);
    saveResult(result);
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

  const openCourse = (courseKey, user = currentUser) => {
    const courses = {
      universoMecanica: {
        key: "universoMecanica",
        title: "⚙️ Introdução - Universo da Mecânica",
        quizzes: universeQuizzes,
      },
      gl250: {
        key: "gl250",
        title: "⚙️ Curso Centro de Torneamento ROMI GL250",
        quizzes: gl250Quizzes,
      },
      d800: {
        key: "d800",
        title: "🎓 Curso Centro de Usinagem ROMI D800",
        quizzes,
      },
    };
    const hasCourseAccess = user?.isAdmin
      || (user?.contentAccess && typeof user.contentAccess === "object"
        ? user.contentAccess[courseKey]
        : user?.contentReleased);

    if (!user) {
      setPendingCourseKey(courseKey);
      setScreen("auth");
      return;
    }
    if (!hasCourseAccess || !courses[courseKey]) return;

    setPendingCourseKey(null);
    setSelectedCourse(courses[courseKey]);
    setScreen("menu");
  };

  const completeAccess = (user) => {
    setCurrentUser(user);
    loadProgress(user);
    if (pendingCourseKey) {
      const courseKey = pendingCourseKey;
      setPendingCourseKey(null);
      const hasCourseAccess = user.isAdmin
        || (user.contentAccess && typeof user.contentAccess === "object"
          ? user.contentAccess[courseKey]
          : user.contentReleased);
      if (hasCourseAccess) {
        openCourse(courseKey, user);
        return;
      }
    }
    setScreen("home");
  };

  const requestCourseAccess = async (contentKey) => {
    setAccessRequestError("");
    try {
      const response = await fetch(apiUrl("/api/auth/request-access"), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentKey }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const errorMessage = result.error
          || (response.status === 404
            ? "A API publicada ainda não tem a função de solicitar acesso. Atualize o serviço backend no Render e tente novamente."
            : `A API recusou a solicitação de acesso (HTTP ${response.status}).`);
        throw new Error(errorMessage);
      }
      setCurrentUser((user) => ({
        ...user,
        requestedCourses: { ...user.requestedCourses, ...result.requestedCourses },
      }));
    } catch (requestError) {
      setAccessRequestError(requestError.message);
    }
  };

  const logout = async () => {
    try {
      await fetch(apiUrl("/api/auth/logout"), { method: "POST", credentials: "include" });
    } catch {
      // Close the local view even if the API is temporarily unavailable.
    } finally {
      setCurrentUser(null);
      setPendingCourseKey(null);
      setScreen("home");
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
    return (
      <UsersPage
        onBack={() => setScreen("home")}
        onSelectUser={(user) => {
          setSelectedProgressUser(user);
          setScreen("userProgress");
        }}
      />
    );
  }

  if (screen === "userProgress") {
    if (!currentUser?.isAdmin) {
      return (
        <main role="alert">
          <p>Acesso permitido apenas para administradores.</p>
          <button type="button" onClick={() => setScreen("home")}>Voltar</button>
        </main>
      );
    }
    if (!selectedProgressUser) {
      return <UsersPage onBack={() => setScreen("home")} onSelectUser={(user) => setSelectedProgressUser(user)} />;
    }
    return (
      <UserProgressPage
        user={selectedProgressUser}
        onBack={() => setScreen("users")}
      />
    );
  }

  if (screen === "certificate") {
    if (!currentUser || !selectedCertificate) {
      returnHome();
      return null;
    }
    return (
      <CertificatePage
        user={currentUser}
        courseTitle={selectedCertificate.courseTitle}
        finalGrade={selectedCertificate.finalGrade}
        lessons={selectedCertificate.lessons}
        onBack={returnHome}
      />
    );
  }

  if (screen === "apostilas") {
    if (!currentUser) {
      setScreen("auth");
      return null;
    }
    return <ApostilasPage onBack={returnHome} />;
  }

  if (screen === "home") {
    return (
      <HomePage
        user={currentUser}
        quizScores={quizScores}
        progressLoadError={progressLoadError}
        accessRequestError={accessRequestError}
        onRetryProgress={() => loadProgress(currentUser)}
        universeQuizzes={universeQuizzes}
        gl250Quizzes={gl250Quizzes}
        d800Quizzes={quizzes}
        contentAccess={contentAccess}
        onLogout={logout}
        onLogin={() => {
          setPendingCourseKey(null);
          setScreen("auth");
        }}
        onOpenUsers={() => setScreen("users")}
        onOpenCourse={() => openCourse("d800")}
        onOpenGl250Course={() => openCourse("gl250")}
        onOpenApostilas={() => setScreen("apostilas")}
        onOpenQuestionnaires={() => openCourse("universoMecanica")}
        onOpenCertificate={(certificate) => {
          setSelectedCertificate(certificate);
          setScreen("certificate");
        }}
        onRequestAccess={requestCourseAccess}
      />
    );
  }

  if (screen === "menu") {
    return (
      <MenuPage
        quizzes={selectedCourse.quizzes}
        manual={selectedCourse.key === "gl250" ? {
          title: "MANUAL DE PROGRAMAÇÃO E OPERAÇÃO GL250",
          href: `${process.env.PUBLIC_URL}/manuais/MANUAL%20DE%20PROGRAMA%C3%87%C3%83O%20E%20OPERA%C3%87%C3%83O%20GL%20250.pdf`,
        } : selectedCourse.key === "d800" ? {
          title: "MANUAL DE PROGRAMAÇÃO E OPERAÇÃO D800",
          href: `${process.env.PUBLIC_URL}/manuais/MANUAL%20DE%20PROGRAMA%C3%87%C3%83O%20E%20OPERA%C3%87%C3%83O%20D800.pdf`,
        } : null}
        courseTitle={selectedCourse.title}
        quizScores={quizScores}
        currentUser={currentUser}
        title={selectedCourse.title}
        onBack={returnHome}
        onSelectQuiz={(quiz) => {
          setSelectedQuiz(quiz);
          setResultSaveStatus("idle");
          setResultSaveError("");
          setPendingResult(null);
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
        saveStatus={resultSaveStatus}
        saveError={resultSaveError}
        onRetrySave={() => pendingResult && saveResult(pendingResult)}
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