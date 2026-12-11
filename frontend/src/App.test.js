import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import gl250Quizzes from './content/gl250';
import universeQuizzes from './content/universo-mecanica';
import UsersPage from './pages/UsersPage';

const existingUser = {
  id: 1,
  name: 'Aluno',
  email: 'aluno@example.com',
  contentReleased: true,
  contentAccess: { universoMecanica: true, gl250: true, d800: true },
};

function apiResponse(status, data = {}) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  });
}

beforeEach(() => {
  localStorage.clear();
  global.fetch = jest.fn((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/login') {
      const body = JSON.parse(options.body || '{}');
      return body.email === existingUser.email && body.password === 'senha-segura'
        ? apiResponse(200, { user: existingUser })
        : apiResponse(401, { error: 'E-mail ou senha inválidos.' });
    }
    if (requestPath === '/api/auth/logout') return apiResponse(204);
    if (requestPath === '/api/users') return apiResponse(200, { users: [] });
    if (requestPath === '/api/results' && options.method === 'POST') {
      return apiResponse(200, { result: JSON.parse(options.body) });
    }
    if (requestPath === '/api/results') return apiResponse(200, { results: [] });
    return apiResponse(500, { error: 'Erro inesperado no teste.' });
  });
});

async function enterPlatform() {
  await screen.findByRole('heading', { name: /gl cursos e treinamentos/i });
  fireEvent.click(screen.getByRole('button', { name: /^entrar$/i }));
  await screen.findByRole('heading', { name: /entre na plataforma/i });
  fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: existingUser.email } });
  fireEvent.change(screen.getByLabelText(/^senha$/i), { target: { value: 'senha-segura' } });
  fireEvent.click(screen.getByRole('button', { name: /entrar na plataforma/i }));
  await screen.findByText(/olá, aluno/i);
}

test('rejects sign-in when the account does not exist', async () => {
  global.fetch.mockImplementation((url) =>
    url === '/api/auth/session'
      ? apiResponse(401)
      : apiResponse(401, { error: 'E-mail ou senha inválidos.' })
  );
  render(<App />);

  expect(await screen.findByRole('heading', { name: /gl cursos e treinamentos/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /^entrar$/i }));
  expect(await screen.findByRole('heading', { name: /entre na plataforma/i })).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: 'aluno@example.com' } });
  fireEvent.change(screen.getByLabelText(/^senha$/i), { target: { value: 'senha-segura' } });
  fireEvent.click(screen.getByRole('button', { name: /entrar na plataforma/i }));

  expect(await screen.findByRole('alert')).toHaveTextContent(/e-mail ou senha inválidos/i);
  expect(global.fetch).toHaveBeenLastCalledWith(expect.stringMatching(/\/api\/auth\/login$/), expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({ email: 'aluno@example.com', password: 'senha-segura' }),
  }));
});

test('registers a profile through the API and enters the platform', async () => {
  const registeredUser = {
    id: 2,
    name: 'Maria Silva',
    email: 'maria@example.com',
    contentReleased: false,
    contentAccess: { universoMecanica: false, gl250: false, d800: false },
    requestedCourses: { universoMecanica: false, gl250: false, d800: false },
  };
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/session') return apiResponse(401);
    if (requestPath === '/api/auth/register') return apiResponse(201, { user: registeredUser });
    if (requestPath === '/api/auth/logout') return apiResponse(204);
    if (requestPath === '/api/auth/login') {
      const body = JSON.parse(options.body);
      return body.password === 'senha-segura'
        ? apiResponse(200, { user: registeredUser })
        : apiResponse(401, { error: 'E-mail ou senha inválidos.' });
    }
    return apiResponse(404);
  });
  render(<App />);
  await screen.findByRole('heading', { name: /gl cursos e treinamentos/i });
  fireEvent.click(screen.getByRole('button', { name: /^entrar$/i }));
  await screen.findByRole('heading', { name: /entre na plataforma/i });

  fireEvent.click(screen.getByRole('button', { name: /criar conta/i }));
  fireEvent.change(screen.getByLabelText(/nome completo/i), { target: { value: 'Maria Silva' } });
  fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: 'maria@example.com' } });
  fireEvent.change(screen.getByLabelText(/^senha$/i), { target: { value: 'senha-segura' } });
  fireEvent.change(screen.getByLabelText(/confirme a senha/i), { target: { value: 'senha-segura' } });
  expect(screen.queryByText(/solicitar acesso aos cursos/i)).not.toBeInTheDocument();
  expect(screen.queryByRole('checkbox', { name: /romi gl250/i })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /criar cadastro/i }));

  expect(await screen.findByText(/olá, maria silva/i)).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /solicitar acesso/i })).toHaveLength(3);
  expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/auth\/register$/), expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'senha-segura',
    }),
  }));

  fireEvent.click(screen.getByRole('button', { name: /^sair$/i }));
  await waitFor(() => expect(screen.getByRole('heading', { name: /gl cursos e treinamentos/i })).toBeInTheDocument());
  await waitFor(() => expect(screen.getByRole('button', { name: /^entrar$/i })).toBeInTheDocument());
  fireEvent.click(screen.getByRole('button', { name: /^entrar$/i }));
  await screen.findByRole('heading', { name: /entre na plataforma/i });
  fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: 'maria@example.com' } });
  fireEvent.change(screen.getByLabelText(/^senha$/i), { target: { value: 'senha-errada' } });
  fireEvent.click(screen.getByRole('button', { name: /entrar na plataforma/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/e-mail ou senha inválidos/i);

  fireEvent.change(screen.getByLabelText(/^senha$/i), { target: { value: 'senha-segura' } });
  fireEvent.click(screen.getByRole('button', { name: /entrar na plataforma/i }));
  await waitFor(() => expect(screen.getByText(/olá, maria silva/i)).toBeInTheDocument());
});

test('renders the initial menu with course and questionnaires cards', async () => {
  render(<App />);
  expect(await screen.findByRole('heading', { name: /gl cursos e treinamentos/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /^entrar$/i })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^usuários$/i })).not.toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /entrar para acessar/i })).toHaveLength(3);
  expect(screen.getByRole('img', { name: /evolução da mecânica/i })).toHaveAttribute(
    'src',
    '/images/courses/universo-mecanica.jpg'
  );
});

test('signs out and returns to the public learning center', async () => {
  render(<App />);
  await enterPlatform();
  fireEvent.click(screen.getByRole('button', { name: /^sair$/i }));

  expect(await screen.findByRole('heading', { name: /gl cursos e treinamentos/i })).toBeInTheDocument();
  expect(await screen.findByRole('button', { name: /^entrar$/i })).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/auth\/logout$/), expect.objectContaining({ method: 'POST' }));
});

test('redirects a visitor to login and opens a released course after sign-in', async () => {
  render(<App />);
  await screen.findByRole('heading', { name: /gl cursos e treinamentos/i });
  fireEvent.click(screen.getAllByRole('button', { name: /entrar para acessar/i })[1]);

  expect(await screen.findByRole('heading', { name: /entre na plataforma/i })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: existingUser.email } });
  fireEvent.change(screen.getByLabelText(/^senha$/i), { target: { value: 'senha-segura' } });
  fireEvent.click(screen.getByRole('button', { name: /entrar na plataforma/i }));

  expect(await screen.findByRole('heading', { name: /curso centro de torneamento romi gl250/i })).toBeInTheDocument();
});

test('restores an existing session on the public learning center', async () => {
  global.fetch.mockImplementation((url) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/session') return apiResponse(200, { user: existingUser });
    if (requestPath === '/api/results') return apiResponse(200, { results: [] });
    return apiResponse(404);
  });
  render(<App />);

  expect(await screen.findByText(/olá, aluno/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /^sair$/i })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /entre na plataforma/i })).not.toBeInTheDocument();
});

test('opens the D800 course menu and provides its manual', async () => {
  render(<App />);
  await enterPlatform();
  fireEvent.click(screen.getAllByRole('button', { name: /acessar curso/i })[1]);

  expect(screen.getByRole('heading', { name: /curso centro de usinagem romi d800/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /manual de programação e operação d800/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /abrir manual/i })).toHaveAttribute(
    'href',
    '/manuais/MANUAL%20DE%20PROGRAMA%C3%87%C3%83O%20E%20OPERA%C3%87%C3%83O%20D800.pdf'
  );
});

test('opens the GL250 course, lists quizzes 1 to 9, and provides its manual', async () => {
  render(<App />);
  await enterPlatform();
  fireEvent.click(screen.getAllByRole('button', { name: /acessar curso/i })[0]);

  expect(screen.getByRole('heading', { name: /curso centro de torneamento romi gl250/i })).toBeInTheDocument();
  for (let quizNumber = 1; quizNumber <= 9; quizNumber += 1) {
    const formattedNumber = String(quizNumber).padStart(2, '0');
    expect(screen.getByRole('heading', { name: new RegExp(`${formattedNumber} -`, 'i') })).toBeInTheDocument();
  }
  expect(screen.getByRole('heading', { name: /manual centro de torneamento romi gl250/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /abrir manual/i })).toHaveAttribute(
    'href',
    '/manuais/MANUAL%20DE%20PROGRAMA%C3%87%C3%83O%20E%20OPERA%C3%87%C3%83O%20GL%20250.pdf'
  );

  fireEvent.click(screen.getAllByRole('button', { name: /iniciar aula/i })[0]);
  expect(screen.getByTitle(/01 - coordenadas no torno cnc/i)).toHaveAttribute(
    'src',
    'https://www.youtube.com/embed/lsI5Hw7F464'
  );
  fireEvent.click(screen.getByRole('button', { name: /iniciar quiz/i }));
  expect(screen.getByText(/no sistema de coordenadas da linha gl/i)).toBeInTheDocument();

  const firstQuiz = gl250Quizzes[0];
  firstQuiz.questions.forEach((question, index) => {
    fireEvent.click(screen.getByRole('button', { name: question.options[question.answer], exact: true }));
    fireEvent.click(screen.getByRole('button', { name: index === firstQuiz.questions.length - 1 ? /finalizar/i : /próxima/i }));
  });

  expect(screen.getByRole('heading', { name: /resultado final/i })).toBeInTheDocument();
  expect(await screen.findByText(/progresso salvo na sua conta/i)).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/results$/), expect.objectContaining({
    method: 'POST',
    body: expect.stringContaining('"courseKey":"gl250"'),
  }));
  fireEvent.click(screen.getByRole('button', { name: /voltar ao menu/i }));
  fireEvent.click(screen.getByRole('button', { name: /menu inicial/i }));
  expect(await screen.findByText(/1\/9 · 11%/i)).toBeInTheDocument();
});

test('lists and opens D800 quizzes 4 to 8', async () => {
  render(<App />);
  await enterPlatform();
  fireEvent.click(screen.getAllByRole('button', { name: /acessar curso/i })[1]);

  expect(screen.getByRole('heading', { name: /04 - compensação de raio/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /05 - interpolação circular/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /06 - ciclos de furação/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /07 - subprogramas/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /08 - perfil sextavado com quarto eixo/i })).toBeInTheDocument();
  fireEvent.click(screen.getAllByRole('button', { name: /iniciar aula/i })[3]);

  expect(screen.getByRole('heading', { name: /04 - compensação de raio/i })).toBeInTheDocument();
  expect(screen.getByTitle(/04 - compensação de raio/i)).toHaveAttribute(
    'src',
    'https://www.youtube.com/embed/X4UnAkrzpvg'
  );
});

test('opens the mechanics introduction as a five-module course', async () => {
  render(<App />);
  await enterPlatform();
  fireEvent.click(screen.getByRole('button', { name: /acessar introdução/i }));

  expect(screen.getByRole('heading', { name: /introdução - universo da mecânica/i })).toBeInTheDocument();
  for (let moduleNumber = 1; moduleNumber <= 5; moduleNumber += 1) {
    const formattedNumber = String(moduleNumber).padStart(2, '0');
    expect(screen.getByRole('heading', { name: new RegExp(`${formattedNumber} -`, 'i') })).toBeInTheDocument();
  }

  fireEvent.click(screen.getAllByRole('button', { name: /iniciar aula/i })[0]);
  fireEvent.click(screen.getByRole('button', { name: /iniciar quiz/i }));
  expect(screen.getByText(/na idade da pedra, como o homem primitivo fazia/i)).toBeInTheDocument();
});

test('shows the matching video in every mechanics lesson', async () => {
  render(<App />);
  await enterPlatform();
  fireEvent.click(screen.getByRole('button', { name: /acessar introdução/i }));

  universeQuizzes.forEach((quiz, index) => {
    fireEvent.click(screen.getAllByRole('button', { name: /iniciar aula/i })[index]);
    expect(screen.getByTitle(quiz.title)).toHaveAttribute('src', quiz.src);
    fireEvent.click(screen.getByRole('button', { name: /voltar/i }));
  });
});

test('opens the learning center while unreleased courses remain locked', async () => {
  const lockedUser = {
    ...existingUser,
    contentReleased: false,
    contentAccess: { universoMecanica: false, gl250: false, d800: false },
    requestedCourses: { universoMecanica: false, gl250: false, d800: false },
  };
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/login') return apiResponse(200, { user: lockedUser });
    if (requestPath === '/api/auth/logout') return apiResponse(204);
    return apiResponse(404);
  });
  render(<App />);

  await screen.findByRole('heading', { name: /gl cursos e treinamentos/i });
  fireEvent.click(screen.getByRole('button', { name: /^entrar$/i }));
  fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: lockedUser.email } });
  fireEvent.change(screen.getByLabelText(/^senha$/i), { target: { value: 'senha-segura' } });
  fireEvent.click(screen.getByRole('button', { name: /entrar na plataforma/i }));

  expect(await screen.findByRole('heading', { name: /gl cursos e treinamentos/i })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /solicitar acesso/i })).toHaveLength(3);
  expect(screen.getAllByRole('button', { name: /solicitar acesso/i }).every((button) => !button.disabled)).toBe(true);
});

test('only opens the course with an individual release', async () => {
  const partiallyReleasedUser = {
    ...existingUser,
    contentReleased: true,
    contentAccess: { universoMecanica: false, gl250: true, d800: false },
  };
  global.fetch.mockImplementation((url) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/login') return apiResponse(200, { user: partiallyReleasedUser });
    if (requestPath === '/api/auth/logout') return apiResponse(204);
    return apiResponse(404);
  });
  render(<App />);

  await screen.findByRole('heading', { name: /gl cursos e treinamentos/i });
  fireEvent.click(screen.getByRole('button', { name: /^entrar$/i }));
  fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: partiallyReleasedUser.email } });
  fireEvent.change(screen.getByLabelText(/^senha$/i), { target: { value: 'senha-segura' } });
  fireEvent.click(screen.getByRole('button', { name: /entrar na plataforma/i }));

  expect(await screen.findByRole('heading', { name: /gl cursos e treinamentos/i })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /solicitar acesso/i })).toHaveLength(2);
  expect(screen.getByRole('button', { name: /acessar curso/i })).toBeEnabled();
});

test('allows a signed-in student to request access to a locked course', async () => {
  const lockedUser = {
    ...existingUser,
    contentReleased: false,
    contentAccess: { universoMecanica: false, gl250: false, d800: false },
    requestedCourses: { universoMecanica: false, gl250: false, d800: false },
  };
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/login') return apiResponse(200, { user: lockedUser });
    if (requestPath === '/api/auth/request-access') {
      return apiResponse(200, {
        contentKey: 'gl250',
        requestedCourses: { ...lockedUser.requestedCourses, gl250: true },
      });
    }
    if (requestPath === '/api/results') return apiResponse(200, { results: [] });
    return apiResponse(404);
  });
  render(<App />);
  await enterPlatform();

  fireEvent.click(screen.getAllByRole('button', { name: /solicitar acesso/i })[1]);

  expect(await screen.findByRole('button', { name: /solicitação enviada/i })).toBeDisabled();
  expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/auth\/request-access$/), expect.objectContaining({
    method: 'PATCH',
    body: JSON.stringify({ contentKey: 'gl250' }),
  }));
});

test('explains when the published backend does not have the access request route', async () => {
  const lockedUser = {
    ...existingUser,
    contentReleased: false,
    contentAccess: { universoMecanica: false, gl250: false, d800: false },
    requestedCourses: { universoMecanica: false, gl250: false, d800: false },
  };
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/login') return apiResponse(200, { user: lockedUser });
    if (requestPath === '/api/auth/request-access') return apiResponse(404);
    if (requestPath === '/api/results') return apiResponse(200, { results: [] });
    return apiResponse(404);
  });
  render(<App />);
  await enterPlatform();
  fireEvent.click(screen.getAllByRole('button', { name: /solicitar acesso/i })[1]);

  expect(await screen.findByRole('alert')).toHaveTextContent(/atualize o serviço backend no render/i);
});

test('loads saved progress from the server for the signed-in student', async () => {
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/login') return apiResponse(200, { user: existingUser });
    if (requestPath === '/api/results') {
      return apiResponse(200, {
        results: [{
          courseKey: 'gl250',
          quizId: 1,
          grade: 8.5,
          correctCount: 17,
          questionCount: 20,
          completedAt: '2026-12-08T12:00:00.000Z',
        }],
      });
    }
    if (requestPath === '/api/auth/logout') return apiResponse(204);
    return apiResponse(404);
  });
  render(<App />);
  await enterPlatform();
  fireEvent.click(screen.getAllByRole('button', { name: /acessar curso/i })[0]);

  expect(await screen.findByText(/nota: 8\.5 — 17\/20 acertos/i)).toBeInTheDocument();
});

test('migrates only this student’s legacy results and preserves newer server results', async () => {
  const gl250Title = '⚙️ Curso Centro de Torneamento ROMI GL250';
  localStorage.setItem('quiz-scores', JSON.stringify({
    [`1:${gl250Title}:1`]: {
      grade: 8.5,
      correct: 17,
      total: 20,
      completedAt: '2026-12-01T12:00:00.000Z',
    },
    [`1:${gl250Title}:2`]: {
      grade: 7,
      correct: 14,
      total: 20,
      completedAt: '2026-12-01T12:00:00.000Z',
    },
    [`2:${gl250Title}:3`]: {
      grade: 9,
      correct: 18,
      total: 20,
      completedAt: '2026-12-01T12:00:00.000Z',
    },
  }));
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/login') return apiResponse(200, { user: existingUser });
    if (requestPath === '/api/results' && options.method === 'POST') {
      return apiResponse(200, { result: JSON.parse(options.body) });
    }
    if (requestPath === '/api/results') {
      return apiResponse(200, {
        results: [{
          courseKey: 'gl250',
          quizId: 2,
          grade: 9,
          correctCount: 18,
          questionCount: 20,
          completedAt: '2026-12-02T12:00:00.000Z',
        }],
      });
    }
    if (requestPath === '/api/auth/logout') return apiResponse(204);
    return apiResponse(404);
  });
  render(<App />);
  await enterPlatform();

  await waitFor(() => expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/results$/), expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({
      courseKey: 'gl250',
      quizId: 1,
      grade: 8.5,
      correctCount: 17,
      questionCount: 20,
      completedAt: '2026-12-01T12:00:00.000Z',
    }),
  })));
  expect(global.fetch.mock.calls.filter(([url, options]) => (
    new URL(url, 'http://localhost').pathname === '/api/results' && options?.method === 'POST'
  ))).toHaveLength(1);
  expect(JSON.parse(localStorage.getItem('quiz-scores'))[`1:${gl250Title}:1`]).toBeDefined();
});

test('migrates legacy scores with plain course titles, string numbers, and no completion date', async () => {
  const legacyKey = '1:Curso Centro de Torneamento ROMI GL250:1';
  localStorage.setItem('quiz-scores', JSON.stringify({
    [legacyKey]: { grade: '8.5', correct: '17', total: '20' },
  }));
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/login') return apiResponse(200, { user: existingUser });
    if (requestPath === '/api/results' && options.method === 'POST') {
      return apiResponse(200, { result: JSON.parse(options.body) });
    }
    if (requestPath === '/api/results') return apiResponse(200, { results: [] });
    if (requestPath === '/api/auth/logout') return apiResponse(204);
    return apiResponse(404);
  });
  render(<App />);
  await enterPlatform();

  await waitFor(() => expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/results$/), expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({
      courseKey: 'gl250',
      quizId: 1,
      grade: 8.5,
      correctCount: 17,
      questionCount: 20,
    }),
  })));
  expect(JSON.parse(localStorage.getItem('quiz-scores'))[legacyKey]).toBeDefined();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('keeps legacy scores and retries migration after the server recovers', async () => {
  const legacyKey = '1:⚙️ Curso Centro de Torneamento ROMI GL250:1';
  localStorage.setItem('quiz-scores', JSON.stringify({
    [legacyKey]: {
      grade: 8.5,
      correct: 17,
      total: 20,
      completedAt: '2026-12-01T12:00:00.000Z',
    },
  }));
  let migrationAttempts = 0;
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/login') return apiResponse(200, { user: existingUser });
    if (requestPath === '/api/results' && options.method === 'POST') {
      migrationAttempts += 1;
      return migrationAttempts === 1
        ? apiResponse(503, { error: 'Servidor temporariamente indisponível.' })
        : apiResponse(200, { result: JSON.parse(options.body) });
    }
    if (requestPath === '/api/results') return apiResponse(200, { results: [] });
    if (requestPath === '/api/auth/logout') return apiResponse(204);
    return apiResponse(404);
  });
  render(<App />);
  await enterPlatform();

  expect(await screen.findByRole('alert')).toHaveTextContent(/não foi possível migrar 1 resultado.*servidor temporariamente indisponível/i);
  expect(JSON.parse(localStorage.getItem('quiz-scores'))[legacyKey]).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: /tentar carregar novamente/i }));

  await waitFor(() => expect(migrationAttempts).toBe(2));
  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  expect(JSON.parse(localStorage.getItem('quiz-scores'))[legacyKey]).toBeDefined();
});

test('allows retrying a failed result save', async () => {
  let saveAttempts = 0;
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/auth/login') return apiResponse(200, { user: existingUser });
    if (requestPath === '/api/results' && options.method === 'POST') {
      saveAttempts += 1;
      return saveAttempts === 1
        ? apiResponse(503, { error: 'Servidor temporariamente indisponível.' })
        : apiResponse(200, { result: JSON.parse(options.body) });
    }
    if (requestPath === '/api/results') return apiResponse(200, { results: [] });
    if (requestPath === '/api/auth/logout') return apiResponse(204);
    return apiResponse(404);
  });
  render(<App />);
  await enterPlatform();
  fireEvent.click(screen.getByRole('button', { name: /acessar introdução/i }));
  fireEvent.click(screen.getAllByRole('button', { name: /iniciar aula/i })[0]);
  fireEvent.click(screen.getByRole('button', { name: /iniciar quiz/i }));

  const firstQuiz = universeQuizzes[0];
  firstQuiz.questions.forEach((question, index) => {
    fireEvent.click(screen.getByRole('button', { name: question.options[question.answer], exact: true }));
    fireEvent.click(screen.getByRole('button', { name: index === firstQuiz.questions.length - 1 ? /finalizar/i : /próxima/i }));
  });

  expect(await screen.findByRole('alert')).toHaveTextContent(/servidor temporariamente indisponível/i);
  fireEvent.click(screen.getByRole('button', { name: /tentar salvar novamente/i }));
  expect(await screen.findByText(/progresso salvo na sua conta/i)).toBeInTheDocument();
  expect(saveAttempts).toBe(2);
});

test('admin checkbox updates access to one content at a time', async () => {
  const listedUser = {
    id: 9,
    name: 'Aluno',
    email: 'novo@example.com',
    contentAccess: { universoMecanica: false, gl250: false, d800: false },
    isAdmin: false,
  };
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === `/api/users/${listedUser.id}/content` && options.method === 'PATCH') {
      return apiResponse(200, {
        id: listedUser.id,
        contentKey: 'universoMecanica',
        contentReleased: true,
        contentAccess: { universoMecanica: true, gl250: false, d800: false },
      });
    }
    if (requestPath === '/api/users') return apiResponse(200, { users: [listedUser] });
    return apiResponse(404);
  });
  render(<UsersPage onBack={jest.fn()} />);

  const accessCheckbox = await screen.findByRole('checkbox', { name: /universo da mecânica liberado para aluno/i });
  fireEvent.click(accessCheckbox);

  await waitFor(() => expect(accessCheckbox).toBeChecked());
  expect(global.fetch).toHaveBeenLastCalledWith(expect.stringMatching(/\/api\/users\/9\/content$/), expect.objectContaining({
    method: 'PATCH',
    body: JSON.stringify({ contentKey: 'universoMecanica', contentReleased: true }),
  }));
});

test('does not show a release as saved when the API does not confirm the individual permission', async () => {
  const listedUser = {
    id: 12,
    name: 'Aluno antigo',
    email: 'antigo@example.com',
    contentAccess: { universoMecanica: false, gl250: false, d800: false },
    isAdmin: false,
  };
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === `/api/users/${listedUser.id}/content` && options.method === 'PATCH') {
      return apiResponse(200, { id: listedUser.id, contentReleased: true });
    }
    if (requestPath === '/api/users') return apiResponse(200, { users: [listedUser] });
    return apiResponse(404);
  });
  render(<UsersPage onBack={jest.fn()} />);

  const accessCheckbox = await screen.findByRole('checkbox', { name: /universo da mecânica liberado para aluno antigo/i });
  fireEvent.click(accessCheckbox);

  expect(await screen.findByText(/api publicada não confirmou a liberação individual/i)).toBeInTheDocument();
  expect(accessCheckbox).not.toBeChecked();
});

test('creates a new user with courses blocked and releases access separately', async () => {
  const createdUser = {
    id: 21,
    name: 'Nova aluna',
    email: 'nova@example.com',
    isAdmin: false,
    contentAccess: { universoMecanica: false, gl250: false, d800: false },
    requestedCourses: { universoMecanica: false, gl250: false, d800: false },
    created_at: '2026-12-08T12:00:00.000Z',
  };
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === '/api/users' && options.method === 'POST') {
      return apiResponse(201, { user: createdUser });
    }
    if (requestPath === `/api/users/${createdUser.id}/content` && options.method === 'PATCH') {
      return apiResponse(200, {
        id: createdUser.id,
        contentKey: 'd800',
        contentReleased: true,
        contentAccess: { universoMecanica: false, gl250: false, d800: true },
        requestedCourses: { universoMecanica: false, gl250: false, d800: false },
      });
    }
    if (requestPath === '/api/users') return apiResponse(200, { users: [] });
    return apiResponse(404);
  });
  render(<UsersPage onBack={jest.fn()} />);

  fireEvent.change(screen.getByLabelText(/^nome$/i), { target: { value: createdUser.name } });
  fireEvent.change(screen.getByLabelText(/^e-mail$/i), { target: { value: createdUser.email } });
  fireEvent.change(screen.getByLabelText(/senha inicial/i), { target: { value: 'senha-inicial-1' } });
  fireEvent.click(screen.getByRole('button', { name: /^criar usuário$/i }));

  expect(await screen.findByRole('status')).toHaveTextContent(/cursos bloqueados/i);
  expect(screen.getByText('nova@example.com')).toBeInTheDocument();
  expect(screen.getByRole('checkbox', { name: /universo da mecânica liberado para nova aluna/i })).not.toBeChecked();
  expect(screen.getByRole('checkbox', { name: /romi gl250 liberado para nova aluna/i })).not.toBeChecked();
  const d800AccessCheckbox = screen.getByRole('checkbox', { name: /romi d800 liberado para nova aluna/i });
  expect(d800AccessCheckbox).not.toBeChecked();
  expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/users$/), expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({
      name: 'Nova aluna',
      email: 'nova@example.com',
      password: 'senha-inicial-1',
    }),
  }));

  fireEvent.click(d800AccessCheckbox);
  await waitFor(() => expect(d800AccessCheckbox).toBeChecked());
  expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/users\/21\/content$/), expect.objectContaining({
    method: 'PATCH',
    body: JSON.stringify({ contentKey: 'd800', contentReleased: true }),
  }));
});

test('confirms user deletion and removes the account from the list after server success', async () => {
  const listedUser = {
    id: 31,
    name: 'Aluno para excluir',
    email: 'excluir@example.com',
    created_at: '2026-12-08T12:00:00.000Z',
    isAdmin: false,
    contentAccess: { universoMecanica: false, gl250: true, d800: false },
  };
  const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);
  global.fetch.mockImplementation((url, options = {}) => {
    const requestPath = new URL(url, 'http://localhost').pathname;
    if (requestPath === `/api/users/${listedUser.id}` && options.method === 'DELETE') return apiResponse(204);
    if (requestPath === '/api/users') return apiResponse(200, { users: [listedUser] });
    return apiResponse(404);
  });
  render(<UsersPage onBack={jest.fn()} />);

  fireEvent.click(await screen.findByRole('button', { name: /excluir aluno para excluir/i }));

  expect(confirmSpy).toHaveBeenCalledWith(expect.stringMatching(/sessões e resultados associados também serão removidos/i));
  await waitFor(() => expect(screen.queryByText('excluir@example.com')).not.toBeInTheDocument());
  expect(screen.getByRole('status')).toHaveTextContent(/usuário aluno para excluir excluído/i);
  expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/users\/31$/), expect.objectContaining({
    method: 'DELETE',
    credentials: 'include',
  }));
  confirmSpy.mockRestore();
});
