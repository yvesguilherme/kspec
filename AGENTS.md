# AGENTS.md

Guia para agentes Codex ao trabalhar com o código deste repositório.

Este projeto é o **kspec** — um kit de especificações e padrões para projetos desenvolvidos com agentes de IA. Contém skills, agents, rules e templates para Codex, Claude Code e Agents (genérico). **Não contém código de aplicação executável.**

### Idioma

- **Código-fonte**: inglês (variáveis, funções, classes, comentários)
- **Specs e documentação de projeto** (PRD, tech spec, tasks, reviews): português (Brasil)

### Prioridades

- **`.agents/` é o source of truth para artefatos Codex** — as skills e subagents consumidos pelo Codex vivem em `.agents/` (neste repositório, `.agents/` aponta para `.codex/project-agents/`)
- **Sempre verifique as skills** antes de implementar — tarefas sem skills relevantes podem ser invalidadas
- **Não use workarounds** — prefira correções de causa raiz
- **Mantenha paridade** entre os diretórios de plataforma (`.agents/`, `.claude/`, `.codex/`) quando alterar assets compartilhados

### Estrutura do projeto

```text
/                                # Raiz do kspec
├── .agents/                     # Skills e subagents do Codex
├── .claude/                     # Configuração Claude Code
│   ├── skills/                  # Skills fonte do repositório
│   ├── agents/                  # Agents fonte do repositório
│   ├── rules/                   # Padrões de código por domínio
│   ├── templates/               # Templates usados pelas skills
│   └── validation/              # Validações de skills empresariais
├── .codex/
│   ├── agents/                  # Subagents Codex
│   └── project-agents/skills/   # Backing store de .agents/skills
├── spec/
│   └── tasks/                   # Artefatos gerados (PRDs, techspecs, tasks, reviews)
├── AGENTS.md                    # Este arquivo — guia para Codex
├── CLAUDE.md                    # Guia para Claude Code
├── README.md                    # Documentação pública do projeto
└── enterprise-skills-lock.json  # Lock de skills empresariais (versionamento)
```

### Skills do kspec

| Skill | Função |
| --- | --- |
| `kspec-ideia` | Brainstorm/discovery para decompor ideia em módulos |
| `kspec-prd` | Cria PRD a partir de solicitação de funcionalidade |
| `kspec-techspec` | Traduz PRD em especificação técnica |
| `kspec-tasks` | Quebra Tech Spec em tarefas incrementais |
| `kspec-implement` | Executa todas as tasks pendentes |
| `kspec-qa` | Quality Assurance (E2E, acessibilidade) |
| `kspec-bugfix` | Corrige bugs documentados pelo QA |
| `kspec-bootstrap` | Gera configuração para projeto existente |
| `kspec-version` | Exibe versão atual e lista skills/agents |

### Agents do kspec

| Agent | Acionado por | Função |
| --- | --- | --- |
| `kspec-task-runner` | `kspec-implement` | Implementa uma task em contexto isolado |
| `kspec-review-runner` | `kspec-implement` | Code review contra spec e rules |
| `kspec-qa-runner` | `kspec-qa` | Testa E2E, acessibilidade, visual |

### Rules

| Rule | Escopo |
| --- | --- |
| `code-standards.md` | Padrões gerais de código |
| `database.md` | Padrões de banco de dados |
| `logging.md` | Padrões de logging |

### Git

- **Não execute** `git restore`, `git reset`, `git clean`, `git checkout .` ou comandos destrutivos **sem permissão explícita do usuário**

### Anti-padrões

1. Pular ativação de skill
2. Executar comandos git destrutivos sem permissão do usuário
3. Evitar workarounds
