import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

const addVeiaAstral = vi.fn();
const updateVeiaAstral = vi.fn();
vi.mock('service/storage', () => ({
  addVeiaAstral: (...args) => addVeiaAstral(...args),
  updateVeiaAstral: (...args) => updateVeiaAstral(...args),
  getUniversos: vi.fn().mockResolvedValue([{ id: 'u1', Nome: 'Prime' }]),
  getDivindades: vi.fn().mockResolvedValue([]),
  getVeiasAstrais: vi.fn().mockResolvedValue([]),
}));

const canCreate = vi.fn(() => true);
const canWrite = vi.fn(() => true);
vi.mock('context/AuthContext', () => ({
  useAuth: () => ({
    canCreate,
    canWrite,
    isAdmin: true,
    allowedUniversos: [],
    loadingPermissions: false,
  }),
}));

import NovaVeiaAstral from './NovaVeiaAstral';

const renderNova = state =>
  render(
    <MemoryRouter initialEntries={[{ pathname: '/veias-astrais/nova', state }]}>
      <NovaVeiaAstral />
    </MemoryRouter>,
  );

describe('NovaVeiaAstral (piloto da fase 2 do item 2 — useEntityFormGuard/FormPageHeader/ImagePreviewPanel/FormActions)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    canCreate.mockReturnValue(true);
    canWrite.mockReturnValue(true);
  });

  it('mostra "Nova Veia Astral" e o placeholder de preview antes de preencher a imagem', async () => {
    renderNova(undefined);

    await waitFor(() =>
      expect(screen.getByText('Nova Veia Astral')).toBeInTheDocument(),
    );
    expect(
      screen.getByText('Insira um link para ver o preview'),
    ).toBeInTheDocument();
  });

  it('cria um registro novo via addVeiaAstral ao preencher o nome e salvar', async () => {
    addVeiaAstral.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderNova(undefined);

    await waitFor(() =>
      expect(screen.getByText('Nova Veia Astral')).toBeInTheDocument(),
    );

    await user.type(screen.getByLabelText('Nome'), 'Veia do Sol');
    await user.click(
      screen.getByRole('button', { name: 'Salvar Veia Astral' }),
    );

    await waitFor(() => expect(addVeiaAstral).toHaveBeenCalledTimes(1));
    expect(updateVeiaAstral).not.toHaveBeenCalled();
  });

  it('mostra "Editar Veia Astral" com os dados preenchidos e salva via updateVeiaAstral', async () => {
    updateVeiaAstral.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderNova({
      veiaAstral: { id: 'v1', nome: 'Veia Antiga', universo: 'u1' },
    });

    await waitFor(() =>
      expect(screen.getByText('Editar Veia Astral')).toBeInTheDocument(),
    );
    expect(
      screen.getByText('Editando os dados de Veia Antiga'),
    ).toBeInTheDocument();
    expect(screen.getByDisplayValue('Veia Antiga')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Salvar Alterações' }));

    await waitFor(() =>
      expect(updateVeiaAstral).toHaveBeenCalledWith(
        'v1',
        expect.objectContaining({ nome: 'Veia Antiga' }),
      ),
    );
    expect(addVeiaAstral).not.toHaveBeenCalled();
  });

  it('volta para a listagem ao clicar em Voltar/Cancelar', async () => {
    const user = userEvent.setup();
    renderNova(undefined);

    await waitFor(() =>
      expect(screen.getByText('Nova Veia Astral')).toBeInTheDocument(),
    );

    await user.click(screen.getByRole('button', { name: '← Voltar' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
  });

  it('inclui as coordenadas no novo registro de Veia Astral', async () => {
    addVeiaAstral.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderNova(undefined);

    await waitFor(() =>
      expect(screen.getByText('Nova Veia Astral')).toBeInTheDocument(),
    );

    await user.type(screen.getByLabelText('Nome'), 'Veia Coordenada');
    await user.clear(screen.getByLabelText('Coordenada X'));
    await user.type(screen.getByLabelText('Coordenada X'), '1');
    await user.clear(screen.getByLabelText('Coordenada Y'));
    await user.type(screen.getByLabelText('Coordenada Y'), '2');
    await user.clear(screen.getByLabelText('Coordenada Z'));
    await user.type(screen.getByLabelText('Coordenada Z'), '3');

    await user.click(
      screen.getByRole('button', { name: 'Salvar Veia Astral' }),
    );

    await waitFor(() => expect(addVeiaAstral).toHaveBeenCalledTimes(1));
    expect(addVeiaAstral).toHaveBeenCalledWith(
      expect.objectContaining({
        nome: 'Veia Coordenada',
        posicao: { x: 1, y: 2, z: 3 },
      }),
    );
  });

  it('carrega coordenadas existentes e preserva os demais dados ao editar', async () => {
    updateVeiaAstral.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderNova({
      veiaAstral: {
        id: 'v1',
        nome: 'Veia Posicionada',
        universo: 'u1',
        descricao: 'Descrição preservada',
        posicao: { x: 4, y: 5, z: 6 },
      },
    });

    await waitFor(() =>
      expect(screen.getByText('Editar Veia Astral')).toBeInTheDocument(),
    );

    expect(screen.getByDisplayValue('4')).toBeInTheDocument();
    expect(screen.getByDisplayValue('5')).toBeInTheDocument();
    expect(screen.getByDisplayValue('6')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Coordenada X'));
    await user.type(screen.getByLabelText('Coordenada X'), '7');
    await user.click(screen.getByRole('button', { name: 'Salvar Alterações' }));

    await waitFor(() =>
      expect(updateVeiaAstral).toHaveBeenCalledWith(
        'v1',
        expect.objectContaining({
          nome: 'Veia Posicionada',
          descricao: 'Descrição preservada',
          posicao: { x: 7, y: 5, z: 6 },
        }),
      ),
    );
  });

  it('usa coordenadas iniciais ao editar uma veia antiga sem posicao', async () => {
    updateVeiaAstral.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderNova({
      veiaAstral: {
        id: 'v-old',
        nome: 'Veia Antiga Sem Coordenadas',
        universo: 'u1',
        custo: '2 PC',
      },
    });

    await waitFor(() =>
      expect(screen.getByText('Editar Veia Astral')).toBeInTheDocument(),
    );

    expect(screen.getByLabelText('Coordenada X')).toHaveValue(0);
    expect(screen.getByLabelText('Coordenada Y')).toHaveValue(0);
    expect(screen.getByLabelText('Coordenada Z')).toHaveValue(0);

    await user.click(screen.getByRole('button', { name: 'Salvar Alterações' }));

    await waitFor(() =>
      expect(updateVeiaAstral).toHaveBeenCalledWith(
        'v-old',
        expect.objectContaining({
          nome: 'Veia Antiga Sem Coordenadas',
          custo: '2 PC',
          posicao: { x: 0, y: 0, z: 0 },
        }),
      ),
    );
  });
});
