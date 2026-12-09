import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import d800Quizzes from "../content/d800";
import HomePage from "./HomePage";

test("opens the certificate with lesson descriptions and this student's saved scores", () => {
  const user = { id: "student-1", name: "Ana Souza" };
  const courseTitle = "🎓 Curso Centro de Usinagem ROMI D800";
  const onOpenCertificate = jest.fn();
  const quizScores = Object.fromEntries(d800Quizzes.map((quiz) => [
    `${user.id}:${courseTitle}:${quiz.id}`,
    { grade: 8, correct: 8, total: 10 },
  ]));

  render(
    <HomePage
      user={user}
      d800Quizzes={d800Quizzes}
      quizScores={quizScores}
      onOpenCertificate={onOpenCertificate}
    />
  );

  fireEvent.click(screen.getByRole("button", { name: "Ver certificado" }));

  expect(onOpenCertificate).toHaveBeenCalledWith(expect.objectContaining({
    courseTitle: "Curso Centro de Usinagem ROMI D800",
    finalGrade: 8,
    lessons: expect.arrayContaining([
      expect.objectContaining({
        title: d800Quizzes[0].title,
        description: d800Quizzes[0].description,
        score: quizScores[`${user.id}:${courseTitle}:1`],
      }),
    ]),
  }));
});