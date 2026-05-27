import { resolve } from "node:path";
import { cwd } from "node:process";
import chalk from "chalk";
import fsExtra from "fs-extra";
import { getClaudeSourceDir, getCodexSourceDir, getPackageVersion } from "../utils/paths.js";
import { copyDirIfExists, ensureAgentsLinkOrCopy, joinDest } from "../utils/files.js";

const { pathExists } = fsExtra;

const COMPONENTS = ["skills", "agents", "rules", "templates", "validation"] as const;
const CODEX_COMPONENTS = ["agents", "project-agents"] as const;

export async function runUpdate(): Promise<void> {
  const targetRoot = cwd();
  const targetClaude = resolve(targetRoot, ".claude");
  const targetCodex = resolve(targetRoot, ".codex");
  const targetAgents = resolve(targetRoot, ".agents");
  const sourceClaude = getClaudeSourceDir();
  const sourceCodex = getCodexSourceDir();
  const version = getPackageVersion();

  console.log(chalk.bold(`kspec v${version}`));
  console.log(chalk.dim(`Atualizando kspec em ${targetRoot}...\n`));

  const hasClaude = await pathExists(targetClaude);
  const hasCodex = await pathExists(targetCodex);
  if (!hasClaude && !hasCodex) {
    console.log(chalk.yellow("Pastas .claude/ e .codex/ não encontradas. Rode kspec init primeiro."));
    return;
  }

  if (hasClaude) {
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
  } else {
    console.log(`${chalk.gray("·")} Claude         ${chalk.dim("(.claude/ não encontrado; pulando)")}`);
  }

  if (hasCodex) {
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
  } else {
    console.log(`${chalk.gray("·")} Codex          ${chalk.dim("(.codex/ não encontrado; pulando)")}`);
  }

  console.log("");
  console.log(chalk.bold("Atualização concluída!"));
  console.log(chalk.dim(`  Para atualizar para uma versão mais nova do kspec:`));
  console.log(`  ${chalk.cyan("npm update -g @k77-dev/kspec")}`);
  console.log(`  ${chalk.cyan("kspec update")}`);
}

function capitalize(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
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
