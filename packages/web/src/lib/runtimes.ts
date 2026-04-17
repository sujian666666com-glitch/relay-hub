import "server-only";
import { discoverRuntimes } from "@relay-hub/core/collectors/discovery";

export async function getRuntimeSnapshots() {
  return discoverRuntimes();
}
