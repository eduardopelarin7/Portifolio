import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { ProjectsSection } from '../components/ProjectsSection';
import { SAMPLE_ARCHIVED_PROJECTS, SAMPLE_PROJECTS, portfolioData } from '../data/portfolio';

describe('Portfólio de Luis Eduardo Pelarin', () => {
  it('renderiza identidade e links reais do GitHub e LinkedIn', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Luis Eduardo Pelarin' }),
    ).toBeInTheDocument();

    const linkedinLinks = screen.getAllByRole('link', { name: /LinkedIn/i });
    expect(linkedinLinks.length).toBeGreaterThan(0);
    expect(linkedinLinks[0]).toHaveAttribute('href', portfolioData.profile.linkedin);

    const githubLinks = screen.getAllByRole('link', { name: /GitHub/i });
    expect(githubLinks.length).toBeGreaterThan(0);
    expect(githubLinks[0]).toHaveAttribute('href', portfolioData.profile.github);
  });

  it('usa apenas o tema escuro e não oferece alternância para tema claro', () => {
    render(<App />);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(screen.queryByRole('button', { name: /Ativar tema (claro|escuro)/i })).toBeNull();
  });

  it('copia o e-mail em 1 clique e exibe feedback visual no contato', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    render(<App />);

    const copyButtons = screen.getAllByRole('button', { name: /Copiar e-mail/i });
    await user.click(copyButtons[0]);

    expect(writeText).toHaveBeenCalledWith(portfolioData.profile.email);
    expect(await screen.findAllByText('E-mail copiado!')).not.toHaveLength(0);
    expect(screen.getByText(/E-mail pronto!/i)).toBeInTheDocument();
  });

  it('exibe estado inicial "Vitrine em Curadoria" quando ainda não há projetos cadastrados', () => {
    render(
      <ProjectsSection
        projects={[]}
        archivedProjects={[]}
        githubUrl={portfolioData.profile.github}
        isActive={false}
      />,
    );

    expect(screen.getByText(/Vitrine em Curadoria/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Projetos públicos chegando em breve/i }),
    ).toBeInTheDocument();
  });

  it('renderiza projetos em destaque, métricas e abre/fecha o Arquivo Completo quando houver projetos', async () => {
    const user = userEvent.setup();
    render(
      <ProjectsSection
        projects={SAMPLE_PROJECTS}
        archivedProjects={SAMPLE_ARCHIVED_PROJECTS}
        githubUrl={portfolioData.profile.github}
        isActive={true}
      />,
    );

    expect(screen.getByText('Painel de Operações & Pedidos Web')).toBeInTheDocument();
    expect(screen.getByText(/Resultado: -42% tempo médio/i)).toBeInTheDocument();

    const openArchiveButton = screen.getByRole('button', {
      name: /Ver arquivo completo de projetos/i,
    });
    await user.click(openArchiveButton);

    const dialog = screen.getByRole('dialog', { name: /Catálogo de Projetos/i });
    expect(dialog).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Delphi' }));
    expect(within(dialog).getByText('Conector de Sincronização Delphi ↔ API')).toBeInTheDocument();
    expect(within(dialog).queryByText('Painel de Operações & Pedidos Web')).not.toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
