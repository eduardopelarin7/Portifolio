# 🔄 Fluxo de Trabalho Git — Projeto Portifolio

Guia prático de uso diário para manter o repositório organizado com **Gitflow enxuto**, **CI bloqueante**, **versionamento SemVer** e **deploy automático no GitHub Pages**.

---

## 1. Estrutura de Branches

| Branch                     | Papel                                                           | Regra                                                                    |
| :------------------------- | :-------------------------------------------------------------- | :----------------------------------------------------------------------- |
| `main`                     | Produção (código publicado no GitHub Pages + releases `vX.Y.Z`) | Recebe código apenas via Pull Request da `develop` (ou `hotfix/`)        |
| `develop`                  | Integração contínua das entregas prontas                        | Base para novas branches de trabalho; recebe PRs das branches curtas     |
| `feature/*`, `fix/*`, etc. | Branches temporárias de desenvolvimento                         | Sempre criadas a partir da `develop` atualizada e removidas após o merge |

> ⚠️ **Evite commitar direto na `main` ou na `develop`.** Mesmo em projeto pessoal, trabalhar via PR mantém o histórico limpo, garante que o CI validou a entrega e aciona o pipeline de release/deploy corretamente.

---

## 2. Passo a Passo Diário

### 2.1. Atualizar a `develop` local

Antes de começar uma nova tarefa, garanta que sua `develop` está sincronizada com o remoto:

```bash
git checkout develop
git pull origin develop
```

### 2.2. Criar uma branch de trabalho

Crie a branch a partir da `develop` atualizada:

```bash
git checkout -b feature/secao-projetos
```

#### Prefixos aceitos

| Prefixo     | Quando usar                                                                  |
| :---------- | :--------------------------------------------------------------------------- |
| `feature/`  | Nova funcionalidade, página ou seção                                         |
| `fix/`      | Correção de bug ou ajuste visual                                             |
| `refactor/` | Refatoração de código sem mudança de comportamento                           |
| `style/`    | Ajustes de CSS, tokens visuais ou formatação                                 |
| `docs/`     | Atualização de documentação                                                  |
| `hotfix/`   | Correção urgente diretamente para a `main` (depois sincronizar na `develop`) |

> ✅ Use nomes em **minúsculo**, sem acentos, separados por `-` (ex.: `feature/modo-escuro`, `fix/responsividade-header`).  
> ❌ Evite nomes vagos como `feature/ajuste`, `fix/bug` ou `teste`.

### 2.3. Desenvolver e commitar (Conventional Commits)

Faça commits pequenos, lógicos e descritivos:

```bash
git add .
git commit -m "feat: adiciona grade responsiva de projetos na home"
git push -u origin feature/secao-projetos
```

| Prefixo                      | Quando usar                     | Impacto automático no SemVer (`main`)                     |
| :--------------------------- | :------------------------------ | :-------------------------------------------------------- |
| `feat:`                      | Nova funcionalidade             | `minor` (ex.: `0.1.0` → `0.2.0`)                          |
| `fix:`                       | Correção de bug                 | `patch` (ex.: `0.1.0` → `0.1.1`)                          |
| `refactor:`                  | Refatoração interna             | `patch`                                                   |
| `style:`                     | Estilo, layout e formatação     | `patch`                                                   |
| `perf:`                      | Otimização de desempenho/assets | `patch`                                                   |
| `docs:`                      | Documentação                    | `patch` (use rótulo `versao:pular` se não quiser release) |
| `test:`                      | Testes automatizados            | `patch`                                                   |
| `chore:`                     | Build, CI e dependências        | `patch`                                                   |
| `feat!:` / `BREAKING CHANGE` | Mudança estrutural incompatível | `major` (ex.: `0.2.1` → `1.0.0`)                          |

### 2.4. Validar localmente antes do Pull Request

Quando o projeto Frontend Node.js estiver inicializado (na raiz ou em `frontend/`), execute os mesmos comandos validados pelo CI (`.github/workflows/ci.yml`):

```bash
npm run build
npm test
npm run lint
npm run format:check
npm audit --omit=dev --audit-level=high
```

> 💡 **Scripts esperados no `package.json` ao iniciar o projeto:**
>
> ```json
> {
>   "scripts": {
>     "dev": "vite",
>     "build": "vite build",
>     "lint": "eslint .",
>     "format": "prettier --write .",
>     "format:check": "prettier --check .",
>     "test": "vitest run"
>   }
> }
> ```
>
> Enquanto o repositório ainda não tiver `package.json` (fase inicial de estrutura), o CI valida o fluxo sem falhar e emite apenas um aviso informativo. Assim que o `package.json` existir, o `package-lock.json` passa a ser obrigatório e todos os checks se tornam bloqueantes.

### 2.5. Sincronizar com a `develop` antes do PR

Antes de abrir o PR, incorpore eventuais alterações recentes da `develop`:

```bash
git checkout develop
git pull origin develop
git checkout feature/secao-projetos
git merge develop --no-edit
```

Resolva conflitos localmente e rode novamente build/testes antes de dar `git push`.

### 2.6. Abrir Pull Request e revisar o próprio diff

1. Para integrar uma entrega diária: abra o PR **de `feature/...` para `develop`**.
2. Para publicar uma versão em produção: abra o PR **de `develop` para `main`**.
3. Preencha o template [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md).
4. Faça uma auto-revisão cuidadosa na aba **Files changed** do GitHub (conferindo se não sobrou `console.log`, arquivo temporário, chave ou mudança fora do escopo).
5. Aguarde o check **`Frontend (Node 24)`** ficar verde antes de concluir o merge.

---

## 3. Política de Versionamento SemVer e Deploy (`main`)

O workflow [`.github/workflows/release.yml`](.github/workflows/release.yml) roda automaticamente **somente quando um PR para a `main` é mesclado** (ou por disparo manual na `main`):

1. **Portão de qualidade:** Reexecuta o CI completo (`ci.yml`) sobre o commit exato mesclado na `main`. Se falhar, nada é publicado.
2. **Cálculo da próxima versão SemVer:**
   - Se ainda não houver tag `vX.Y.Z` no repositório, a primeira release é **`v0.1.0`**.
   - Nas seguintes, a prioridade para definir o incremento é:
     1. **Rótulo no PR:** `versao:major`, `versao:minor` ou `versao:patch` (prevalece o maior se houver mais de um).
     2. **Título do PR (Conventional Commits):** `!` ou `BREAKING CHANGE` → `major`; `feat:` → `minor`.
     3. **Padrão:** `patch`.
   - **`versao:pular`:** pula a criação de tag/release neste merge (útil para ajustes apenas de documentação).
   - **`deploy:pular`:** pula o deploy no GitHub Pages neste merge.
3. **Publicação atômica da Release:** Cria a release como _draft_ com notas automáticas + cabeçalho do PR, publica a tag `vX.Y.Z` e confirma que a tag aponta para o commit mesclado.
4. **Deploy no GitHub Pages:** Executa `GITHUB_PAGES=true npm run build`, localiza a saída estática (`dist/`, `out/` ou `build/`), garante `.nojekyll` e publica via `actions/deploy-pages`.

### Disparo manual (Actions → Release → Run workflow)

Use na branch `main` quando precisar:

- Publicar uma versão específica (ex.: preencher `versao` com `1.0.0` para promover o portfólio para v1);
- Apenas republicar o site no GitHub Pages sem gerar nova tag (marcar `apenas_deploy = true`).

---

## 4. Configuração Inicial Recomendada no GitHub

Faça uma única vez no repositório (`eduardopelarin7/Portifolio`) pelo navegador:

1. **GitHub Pages:**
   - Acesse **Settings → Pages → Build and deployment**.
   - Em **Source**, selecione **GitHub Actions**.
   - _Observação (Vite / Next.js / Astro):_ se publicar no endereço padrão `https://eduardopelarin7.github.io/Portifolio/` (sem domínio customizado), configure o caminho base quando `GITHUB_PAGES=true` (ex.: no `vite.config.js`: `base: process.env.GITHUB_PAGES ? '/Portifolio/' : '/'`).
2. **Rótulos opcionais do repositório (Issues → Labels):**
   - `versao:major`, `versao:minor`, `versao:patch`, `versao:pular`, `deploy:pular`.
3. **Proteção de Branch (Settings → Rules → Rulesets ou Branches):**
   - Para a `main` (e opcionalmente `develop`):
     - Exigir Pull Request antes do merge;
     - Exigir status check **`Frontend (Node 24)`** aprovado;
     - **Não** exigir aprovação de outro revisor (como é projeto pessoal, você mesmo valida via auto-revisão + CI).

---

## 5. Erros Comuns a Evitar

| Situação                                               | Por que evitar                                                                               |
| :----------------------------------------------------- | :------------------------------------------------------------------------------------------- |
| Commitar direto na `main` ou `develop`                 | Pula o CI, desorganiza o histórico e impede o disparo correto do `release.yml` via PR        |
| Esquecer de versionar `package-lock.json`              | O CI usa `npm ci` para garantir builds reprodutíveis e bloqueia a execução sem o lockfile    |
| Subir código sem rodar `npm run lint` / `format:check` | O CI reprova por formatação ou regra do ESLint que leva segundos para corrigir localmente    |
| Manter branch aberta por semanas                       | Aumenta conflitos com a `develop` e dificulta a auto-revisão do diff                         |
| Versionar `.env` ou tokens pessoais                    | Expõe credenciais no histórico público do GitHub                                             |
| Ignorar `base` no build para GitHub Pages              | Sem domínio próprio, rotas e assets podem quebrar em `/Portifolio/` se o bundler assumir `/` |
