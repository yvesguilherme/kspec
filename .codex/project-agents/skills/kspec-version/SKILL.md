---
name: "kspec-version"
description: "Exibe a vers\u00e3o atual do kspec e lista todas as skills e agents dispon\u00edveis."
---

> Ao iniciar a execução desta skill, exiba: **kspec v1.1.0 — kspec-version**

Exibe a versão atual do kspec instalada no projeto.

## Fluxo de Trabalho

### 1. Ler Versão (Obrigatório)

Ler o arquivo `VERSION` na raiz do repositório.

### 2. Listar Skills e Agents (Obrigatório)

Listar todas as skills em `.agents/skills/*/SKILL.md`. Se necessário para conferência de paridade, comparar com `.claude/skills/*/SKILL.md`.

Listar todos os subagents Codex em `.codex/agents/*.toml`. Se necessário para conferência de paridade, comparar com `.claude/agents/*/AGENT.md`.

### 3. Exibir Resultado (Obrigatório)

Apresentar ao usuário no formato:

```
kspec v{versão}

Skills:
  {name} v{version} — {description}
  ...

Agents:
  {name} v{version} — {description}
  ...
```

Se algum arquivo tiver `version` diferente do `VERSION`, sinalizar com ⚠️ ao lado.

