## Tipo
- [ ] `feature` — Nova funcionalidade ou seção
- [ ] `fix` — Correção de bug ou ajuste visual
- [ ] `refactor` — Refatoração sem mudança de comportamento
- [ ] `hotfix` — Correção urgente em produção
- [ ] `docs` — Documentação
- [ ] `style` — Formatação, tokens ou CSS
- [ ] `perf` — Otimização de desempenho ou assets
- [ ] `test` — Adição ou ajuste de testes
- [ ] `chore` — Configuração, build ou dependências

---

## Versão da release e Deploy (apenas PR para a `main`)
O merge na `main` publica automaticamente uma **release SemVer** e faz o **deploy no GitHub Pages**. Sem tag anterior, a primeira versão é `v0.1.0`. Use **um** rótulo no PR para controlar o incremento; sem rótulo, vale o título no padrão Conventional Commits (`feat:` = minor, `!` ou `BREAKING CHANGE` = major, demais = patch):

- [ ] `versao:patch` — correções, ajustes visuais ou melhorias internas
- [ ] `versao:minor` — funcionalidade nova compatível
- [ ] `versao:major` — mudança estrutural/incompatível (ex.: v1.0.0)
- [ ] `versao:pular` — não gerar release/tag neste merge (ex.: ajuste apenas de documentação)
- [ ] `deploy:pular` — não publicar no GitHub Pages neste merge

---

## Objetivo
Descreva de forma clara e objetiva o que este PR entrega e qual problema ele resolve.

---

## Alterações realizadas
- 
- 
- 

---

## Impacto
Marque as áreas que este PR pode impactar:

- [ ] Layout / componente visual
- [ ] Conteúdo / projetos do portfólio
- [ ] Responsividade / tema claro-escuro
- [ ] SEO / acessibilidade / metadados
- [ ] Performance / assets
- [ ] Infraestrutura / CI-CD / dependências
- [ ] Nenhum impacto crítico

---

## Como testar
> Descreva o passo a passo objetivo para validar a entrega.

1. 
2. 
3. 

**Resultado esperado:**  

---

## Evidências
> Anexe print/vídeo para mudanças visuais ou informe a validação local executada.

- [ ] Print/vídeo desktop e mobile
- [ ] Resultado local de build e testes (`npm run build` / `npm test`)
- [ ] Sem evidência necessária (justifique abaixo)

> **Observações / Justificativa:**  

---

## Checklist geral (Projeto Pessoal)
- [ ] Build de produção validado localmente (`npm run build`)
- [ ] Testes, lint e formatação aprovados (`npm test`, `npm run lint`, `npm run format:check`)
- [ ] Sem vulnerabilidades altas/críticas em dependências de produção (`npm audit --omit=dev --audit-level=high`) e sem segredos expostos
- [ ] Branch atualizada com a branch de destino (`develop` ou `main`) e sem conflitos
- [ ] Auto-revisão completa do diff realizada antes do merge

---

## Checklist de Interface, Responsividade e Qualidade Web
> Preencha quando o PR criar ou modificar páginas, componentes ou estilos.

- [ ] **Responsividade:** Layout validado em mobile (`375px`) e desktop sem quebra ou rolagem horizontal indevida
- [ ] **Tema e contraste:** Modo claro/escuro e contraste verificados (quando aplicável)
- [ ] **Acessibilidade:** HTML semântico, atributo `alt` em imagens, foco por teclado visível e alvos de toque >= 44x44px
- [ ] **Performance e SEO:** Imagens/assets otimizados e metadados/títulos revisados
