# Portfólio — Luis Eduardo Pelarin

Portfólio pessoal construído com **React 19 + TypeScript + Vite + Tailwind CSS v4 + Motion**, combinando presença editorial, leitura escaneável para recrutadores, micro-interações táteis 2D e mascote autoral em SVG.

---

## Como rodar localmente

```bash
npm install
npm run dev
```

### Validação completa (mesmos portões do CI)

```bash
npm run build
npm test
npm run lint
npm run format:check
npm audit --omit=dev --audit-level=high
```

---

## Como atualizar conteúdos e adicionar projetos

Todo o conteúdo do portfólio está centralizado e tipado em [`src/data/portfolio.ts`](src/data/portfolio.ts). Você não precisa editar componentes para atualizar textos, experiências ou projetos.

### 1. Editar dados pessoais, e-mail e experiências

Abra [`src/data/portfolio.ts`](src/data/portfolio.ts) e ajuste:

- `profile.email`: seu e-mail profissional para o botão de copiar em 1 clique.
- `about`: textos da seção **Sobre** e o bloco **Fora do código**.
- `experiences`: sua linha do tempo profissional com período, empresa, entregas e tags.

### 2. Adicionar seu Currículo em PDF

1. Coloque o arquivo PDF dentro da pasta `public/` (ex.: `public/curriculo-luis-eduardo.pdf`).
2. Em `src/data/portfolio.ts`, preencha `profile.resumeUrl` com `'curriculo-luis-eduardo.pdf'`.

### 3. Adicionar projetos no futuro

Atualmente a vitrine de projetos inicia com `featuredProjects = []` exibindo o estado **Vitrine em Curadoria**. Quando quiser publicar seus projetos:

1. Abra `src/data/portfolio.ts`.
2. Copie um dos modelos de `SAMPLE_PROJECTS` para dentro de `activeFeaturedProjects` (ou preencha diretamente `featuredProjects`).
3. Opcionalmente, adicione itens no catálogo completo (`archivedProjects`) para habilitar o modal **Ver arquivo completo de projetos**.
4. Assim que houver 1 ou mais itens em `featuredProjects`, a seção renderiza automaticamente os cards com métricas, tags e links para GitHub/Demo.

### 4. Personalizar diálogos do mascote interativo

As falas contextuais, dicas espontâneas e reações do personagem (`Edu`) ficam centralizadas em [`src/data/companionDialogues.ts`](src/data/companionDialogues.ts).
