import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import d800Quizzes from "../content/d800";
import CertificatePage from "./CertificatePage";

test("shows the signed-in student's name and provides printing", () => {
  window.print = jest.fn();

  render(
    <CertificatePage
      user={{ name: "Ana Souza" }}
      courseTitle="Curso Centro de Usinagem ROMI D800"
      finalGrade={8.25}
      lessons={[
        {
          ...d800Quizzes[0],
          score: { grade: 8.3, correct: 5, total: 6 },
        },
      ]}
      onBack={jest.fn()}
    />
  );

  expect(screen.getByRole("heading", { name: "Ana Souza" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Curso Centro de Usinagem ROMI D800" })).toBeInTheDocument();
  expect(screen.getByText("8.3")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Histórico de rendimento" })).toBeInTheDocument();
  expect(screen.queryByText("❧")).not.toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Aula" })).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Temas e assuntos abordados" })).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Rendimento" })).toBeInTheDocument();
  expect(screen.getByText("Plano cartesiano · Sistemas de coordenadas · Conceitos básicos de CNC")).toBeInTheDocument();
  expect(screen.getByText("5/6 acertos")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Imprimir certificado" }));
  expect(window.print).toHaveBeenCalledTimes(1);
});