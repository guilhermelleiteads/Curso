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

test("does not show the certificate when the completed course average is below 70 percent", () => {
  const user = { id: "student-2", name: "Bruno Silva" };
  const courseTitle = "🎓 Curso Centro de Usinagem ROMI D800";
  const quizScores = Object.fromEntries(d800Quizzes.map((quiz) => [
    `${user.id}:${courseTitle}:${quiz.id}`,
    { grade: 6.9, correct: 7, total: 10 },
  ]));

  render(
    <HomePage
      user={user}
      d800Quizzes={d800Quizzes}
      quizScores={quizScores}
      onOpenCertificate={jest.fn()}
    />
  );

  expect(screen.queryByRole("button", { name: "Ver certificado" })).not.toBeInTheDocument();
});

test("shows the certificate when the completed course average is exactly 70 percent", () => {
  const user = { id: "student-3", name: "Carla Lima" };
  const courseTitle = "🎓 Curso Centro de Usinagem ROMI D800";
  const quizScores = Object.fromEntries(d800Quizzes.map((quiz) => [
    `${user.id}:${courseTitle}:${quiz.id}`,
    { grade: 7, correct: 7, total: 10 },
  ]));

  render(
    <HomePage
      user={user}
      d800Quizzes={d800Quizzes}
      quizScores={quizScores}
      onOpenCertificate={jest.fn()}
    />
  );

  expect(screen.getByRole("button", { name: "Ver certificado" })).toBeInTheDocument();
});