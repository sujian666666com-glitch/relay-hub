import { discoverRuntimeSnapshots, runtimeAdapters } from "../adapters";
import type { RuntimeSnapshot } from "../models";

export async function discoverRuntimes(): Promise<RuntimeSnapshot[]> {
  return discoverRuntimeSnapshots(runtimeAdapters);
}
