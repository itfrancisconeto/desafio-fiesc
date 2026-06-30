import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import ConfirmDialog from '../components/ConfirmDialog.jsx';
import PageHeader from '../components/PageHeader.jsx';
import PageMessages from '../components/PageMessages.jsx';
import LoginPage from '../pages/LoginPage.jsx';

const loginMock = vi.fn();

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    login: loginMock
  })
}));

describe('Frontend smoke tests', () => {
  it('renderiza mensagens de página', () => {
    render(
      <PageMessages
        message="Operação realizada com sucesso."
        error="Erro ao carregar dados."
      />
    );

    expect(screen.getByText('Operação realizada com sucesso.')).toBeInTheDocument();
    expect(screen.getByText('Erro ao carregar dados.')).toBeInTheDocument();
  });

  it('renderiza PageHeader com título, subtítulo e ação', () => {
    render(
      <PageHeader
        title="Usuários"
        subtitle="Listagem geral de usuários."
        action={<button>Novo usuário</button>}
      />
    );

    expect(screen.getByText('Usuários')).toBeInTheDocument();
    expect(screen.getByText('Listagem geral de usuários.')).toBeInTheDocument();
    expect(screen.getByText('Novo usuário')).toBeInTheDocument();
  });

  it('executa ações do ConfirmDialog', async () => {
    const user = userEvent.setup();

    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        open
        title="Excluir usuário"
        message="Confirma a exclusão deste usuário?"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByText('Excluir usuário')).toBeInTheDocument();
    expect(screen.getByText('Confirma a exclusão deste usuário?')).toBeInTheDocument();

    await user.click(screen.getByText('Cancelar'));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await user.click(screen.getByText('Confirmar'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('renderiza LoginPage e chama login ao enviar formulário', async () => {
    const user = userEvent.setup();

    loginMock.mockResolvedValueOnce();

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByText('FIESC Agenda')).toBeInTheDocument();
    expect(screen.getByText('Entrar')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /entrar/i }));

    expect(loginMock).toHaveBeenCalledWith(
      'admin@fiesc.local',
      'password123'
    );
  });
});