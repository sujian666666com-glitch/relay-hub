import type { RuntimeSnapshot } from "../models";
import type { RuntimeAdapter } from "./base";
import { claudeAdapter } from "./claude";
import { codexAdapter } from "./codex";
import { hermesAdapter } from "./hermes";
import { openclawAdapter } from "./openclaw";

export interface RuntimeAdapterRegistration {
  runtimeId: RuntimeSnapshot["runtimeId"];
  adapter: RuntimeAdapter;
}

export const runtimeAdapters: RuntimeAdapterRegistration[] = [
  { runtimeId: "claude", adapter: claudeAdapter },
  { runtimeId: "codex", adapter: codexAdapter },
  { runtimeId: "openclaw", adapter: openclawAdapter },
  { runtimeId: "hermes", adapter: hermesAdapter },
];

export async function discoverRuntimeSnapshots(
  registrations: RuntimeAdapterRegistration[] = runtimeAdapters,
): Promise<RuntimeSnapshot[]> {
  const settled = await Promise.allSettled(registrations.map(async ({ adapter }) => adapter.discover()));

  return settled.flatMap((result) => {
    if (result.status !== "fulfilled" || result.value === null) {
      return [];
    }

    return [result.value];
  });
}

export * from "./base";
export * from "./claude";
export * from "./codex";
export * from "./hermes";
export * from "./openclaw";
export * from "./shared";
