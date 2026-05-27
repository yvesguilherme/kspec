---
name: "kspec-qa"
description: "Executa Quality Assurance da funcionalidade completa. Testa fluxos E2E com TestSprite MCP, verifica acessibilidade (WCAG 2.2), documenta bugs em bugs.md e gera relat\u00f3rio qa.md. Execute ap\u00f3s todas as tasks estarem implementadas e revisadas."
---

> Ao iniciar a execução desta skill, exiba: **kspec v1.1.0 — kspec-qa**

## Funcionalidade

Use esta skill com o slug da funcionalidade como entrada, no formato `<slug-funcionalidade>` (ex: `001-prd-auth`).

Se o slug não for informado, peça ao usuário para fornecê-lo antes de prosseguir.

### 0. Validação de Skills Empresariais (Obrigatório)

Siga as instruções em @.agents/validation/enterprise-skills-check.md para validar e instalar
as skills empresariais obrigatórias. NÃO prossiga para o próximo passo se a validação
bloquear a execução.

Delegue a execução ao agent `kspec-qa-runner` para rodar em contexto isolado — o QA produz output verboso que não deve consumir o contexto principal.

Passe ao agent:
- O caminho da funcionalidade: `@spec/tasks/$ARGUMENTS/`
- O PRD, TechSpec e Tasks da funcionalidade

Após o agent concluir, apresente ao usuário:
- Status: APROVADO ou REPROVADO
- Quantidade de bugs encontrados (se houver)
- Caminho do relatório `qa.md`
- Se reprovado, sugira executar `/kspec-bugfix` para corrigir os bugs

