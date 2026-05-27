import { resolve } from "node:path";
import { cwd } from "node:process";
import { lstat, readlink } from "node:fs/promises";
import chalk from "chalk";
import fsExtra from "fs-extra";

const { pathExists } = fsExtra;

export async function runCheck(): Promise<void> {
  const root = cwd();
  const claudeDir = resolve(root, ".claude");
  const codexDir = resolve(root, ".codex");
  const agentsDir = resolve(root, ".agents");
  const codexProjectAgents = resolve(codexDir, "project-agents");

  const checks: Array<{ label: string; ok: boolean; detail?: string }> = [];

  const hasClaude = await pathExists(claudeDir);
  const hasClaudeSkills = await pathExists(resolve(claudeDir, "skills"));
  const hasClaudeAgents = await pathExists(resolve(claudeDir, "agents"));
  const hasClaudeValidation = await pathExists(resolve(claudeDir, "validation"));

  const hasCodex = await pathExists(codexDir);
  const hasCodexAgents = await pathExists(resolve(codexDir, "agents"));
  const hasCodexProjectAgents = await pathExists(codexProjectAgents);
  const hasCodexValidation = await pathExists(resolve(codexProjectAgents, "validation"));

  checks.push({ label: ".claude/", ok: hasClaude });
  checks.push({ label: ".claude/skills/", ok: hasClaudeSkills });
  checks.push({ label: ".claude/agents/", ok: hasClaudeAgents });
  checks.push({ label: ".claude/validation/", ok: hasClaudeValidation });

  checks.push({ label: ".codex/", ok: hasCodex });
  checks.push({ label: ".codex/agents/", ok: hasCodexAgents });
  checks.push({ label: ".codex/project-agents/", ok: hasCodexProjectAgents });
  checks.push({ label: ".codex/project-agents/validation/", ok: hasCodexValidation });

  const agentsExists = await pathExists(agentsDir);
  const agentsLinkDetail = await getAgentsLinkDetail(agentsDir);
  const hasAgentSkills = await pathExists(resolve(agentsDir, "skills"));
  const hasAgentRules = await pathExists(resolve(agentsDir, "rules"));
  const hasAgentTemplates = await pathExists(resolve(agentsDir, "templates"));
  const hasAgentValidation = await pathExists(resolve(agentsDir, "validation"));
  checks.push({
    label: ".agents/",
    ok: agentsExists,
    detail: agentsExists ? agentsLinkDetail : undefined,
  });
  checks.push({ label: ".agents/skills/", ok: hasAgentSkills });
  checks.push({ label: ".agents/rules/", ok: hasAgentRules });
  checks.push({ label: ".agents/templates/", ok: hasAgentTemplates });
  checks.push({ label: ".agents/validation/", ok: hasAgentValidation });

  console.log(chalk.bold("kspec check"));
  for (const check of checks) {
    const marker = check.ok ? chalk.green("✔") : chalk.red("✘");
    const detail = check.detail ? chalk.dim(`(${check.detail})`) : "";
    console.log(`${marker} ${check.label.padEnd(22)} ${detail}`);
  }

  if (!hasClaude && !hasCodex) {
    throw new Error("Nenhum artefato encontrado. Rode `kspec init` neste projeto.");
  }

  const claudeIncomplete = hasClaude && (!hasClaudeSkills || !hasClaudeAgents || !hasClaudeValidation);
  const agentsIncomplete = !agentsExists || !hasAgentSkills || !hasAgentRules || !hasAgentTemplates || !hasAgentValidation;
  const codexIncomplete = hasCodex && (!hasCodexAgents || !hasCodexProjectAgents || !hasCodexValidation || agentsIncomplete);

  if (claudeIncomplete || codexIncomplete) {
    throw new Error("Configuração incompleta. Rode `kspec init` ou `kspec update`.");
  }
}

async function getAgentsLinkDetail(agentsDir: string): Promise<string | undefined> {
  try {
    const stat = await lstat(agentsDir);
    if (!stat.isSymbolicLink()) return "dir";

    const link = await readlink(agentsDir);
    if (link.includes(".codex") && link.includes("project-agents")) {
      return ".codex/project-agents";
    }
    return link;
  } catch {
    return undefined;
  }
}
