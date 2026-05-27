import { resolve } from "node:path";
import { cwd } from "node:process";
import chalk from "chalk";
import fsExtra from "fs-extra";
import { getClaudeSourceDir, getCodexSourceDir, getPackageVersion } from "../utils/paths.js";
import { copyDirIfExists, ensureAgentsLinkOrCopy, joinDest } from "../utils/files.js";
import { confirm } from "../utils/prompt.js";

const { pathExists } = fsExtra;

const COMPONENTS = ["skills", "agents", "rules", "templates", "validation"] as const;
const CODEX_COMPONENTS = ["agents", "project-agents"] as const;

export interface InitOptions {
  force?: boolean;
}

export async function runInit(options: InitOptions = {}): Promise<void> {
  const targetRoot = cwd();
  const targetClaude = resolve(targetRoot, ".claude");
  const targetCodex = resolve(targetRoot, ".codex");
  const targetAgents = resolve(targetRoot, ".agents");
  const sourceClaude = getClaudeSourceDir();
  const sourceCodex = getCodexSourceDir();

  console.log(chalk.bold(`kspec v${getPackageVersion()}`));
  console.log(chalk.dim(`Instalando kspec em ${targetRoot}...\n`));

  const hasClaude = await pathExists(targetClaude);
  const hasCodex = await pathExists(targetCodex);
  if (hasClaude || hasCodex) {
    if (!options.force) {
      const proceed = await confirm(
        chalk.yellow(
          "Já existe uma pasta .claude/ e/ou .codex/ neste projeto. Sobrescrever os componentes do kspec?",
        ),
        false,
      );
      if (!proceed) {
        console.log(chalk.dim("Operação cancelada."));
        return;
      }
    }
  }

  for (const component of COMPONENTS) {
    const source = resolve(sourceClaude, component);
    const destination = joinDest(targetClaude, component);
    const result = await copyDirIfExists(source, destination, component);
    if (result.copied) {
      console.log(`${chalk.green("✔")} ${capitalize(component).padEnd(10)} ${chalk.dim(`(.claude/${component}/)`)}`);
    } else {
      console.log(`${chalk.gray("·")} ${capitalize(component).padEnd(10)} ${chalk.dim("(não encontrado no pacote)")}`);
    }
  }

  for (const component of CODEX_COMPONENTS) {
    const source = resolve(sourceCodex, component);
    const destination = joinDest(targetCodex, component);
    const result = await copyDirIfExists(source, destination, component);
    if (result.copied) {
      console.log(`${chalk.green("✔")} ${capitalize(component).padEnd(14)} ${chalk.dim(`(.codex/${component}/)`)}`);
    } else {
      console.log(`${chalk.gray("·")} ${capitalize(component).padEnd(14)} ${chalk.dim("(não encontrado no pacote)")}`);
    }
  }

  const agentsResult = await ensureAgentsLinkOrCopy(targetAgents, resolve(targetCodex, "project-agents"));
  printAgentsResult(agentsResult);

  printNextSteps();
}

function capitalize(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function printNextSteps(): void {
  console.log("");
  console.log(chalk.bold("Pronto! Próximos passos:"));
  console.log(`  1. Abra o projeto no Claude Code ou no Codex`);
  console.log(`  2. ${chalk.cyan("/kspec-bootstrap")} → gere o guia do projeto`);
  console.log(`  3. ${chalk.cyan("/kspec-version")}   → veja skills disponíveis`);
  console.log(`  4. ${chalk.cyan("/kspec-prd")}       → crie seu primeiro PRD`);
}

function printAgentsResult(result: "link" | "copy" | "exists"): void {
  if (result === "link") {
    console.log(`${chalk.green("✔")} Agents link     ${chalk.dim("(.agents -> .codex/project-agents)")}`);
  } else if (result === "copy") {
    console.log(`${chalk.yellow("!")} Agents copy     ${chalk.dim("(.agents/ copiado; symlink não disponível neste ambiente)")}`);
  } else {
    console.log(`${chalk.gray("·")} Agents         ${chalk.dim("(.agents/ já existe; preservado)")}`);
  }
}
