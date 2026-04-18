import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { codexAdapter } from "./codex";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixtureRoot = path.join(__dirname, "__fixtures__", "codex");

test("codexAdapter.listArtifacts 读取 prompts 与 log 产物", async () => {
  const previousHome = process.env.RELAY_HUB_CODEX_HOME;
  process.env.RELAY_HUB_CODEX_HOME = fixtureRoot;

  try {
    const artifacts = await codexAdapter.listArtifacts();

    assert.deepEqual(
      artifacts.map((artifact) => artifact.name).sort(),
      ["codex-tui.log", "logs_2.sqlite", "nested-prompt.md", "review-prompt.md"],
    );

    const promptArtifacts = artifacts.filter((artifact) => (artifact as { kind?: string; type?: string }).kind === "prompt");
    const logArtifacts = artifacts.filter((artifact) => (artifact as { kind?: string; type?: string }).kind === "log");

    assert.equal(promptArtifacts.length, 2);
    assert.equal(logArtifacts.length, 2);
    assert.ok(
      artifacts.every((artifact) => {
        const candidate = artifact as { mtime?: Date; size?: number };
        return candidate.mtime instanceof Date && typeof candidate.size === "number" && candidate.size > 0;
      }),
    );
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CODEX_HOME;
    } else {
      process.env.RELAY_HUB_CODEX_HOME = previousHome;
    }
  }
});

test("codexAdapter.listArtifacts 支持按 prompt/log 过滤", async () => {
  const previousHome = process.env.RELAY_HUB_CODEX_HOME;
  process.env.RELAY_HUB_CODEX_HOME = fixtureRoot;

  try {
    const prompts = await codexAdapter.listArtifacts({ type: "prompt" });
    const logs = await codexAdapter.listArtifacts({ type: "log" });

    assert.equal(prompts.length, 2);
    assert.ok(prompts.every((artifact) => artifact.path.includes("/prompts/")));

    assert.equal(logs.length, 2);
    assert.ok(logs.some((artifact) => artifact.name === "logs_2.sqlite"));
    assert.ok(logs.some((artifact) => artifact.name === "codex-tui.log"));
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CODEX_HOME;
    } else {
      process.env.RELAY_HUB_CODEX_HOME = previousHome;
    }
  }
});
