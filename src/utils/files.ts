import { resolve } from "node:path";
import fsExtra from "fs-extra";

const { copy, ensureDir, pathExists } = fsExtra;

export interface CopyResult {
  name: string;
  source: string;
  destination: string;
  copied: boolean;
}

export async function copyDirIfExists(
  sourceDir: string,
  destinationDir: string,
  name: string,
): Promise<CopyResult> {
  const exists = await pathExists(sourceDir);
  if (!exists) {
    return { name, source: sourceDir, destination: destinationDir, copied: false };
  }
  await ensureDir(destinationDir);
  await copy(sourceDir, destinationDir, { overwrite: true });
  return { name, source: sourceDir, destination: destinationDir, copied: true };
}

export function joinDest(targetRoot: string, ...segments: string[]): string {
  return resolve(targetRoot, ...segments);
}

export async function ensureAgentsLinkOrCopy(targetAgents: string, targetProjectAgents: string): Promise<"link" | "copy" | "exists"> {
  const exists = await pathExists(targetAgents);
  if (exists) return "exists";

  const linkType = process.platform === "win32" ? "junction" : "dir";
  try {
    await ensureDir(resolve(targetAgents, ".."));
    await fsExtra.symlink(".codex/project-agents", targetAgents, linkType);
    return "link";
  } catch {
    await ensureDir(targetAgents);
    await copy(targetProjectAgents, targetAgents, { overwrite: true });
    return "copy";
  }
}
