import type { RuntimeId } from "./runtime";

export interface SessionSummary {
  sourceRuntime: RuntimeId;
  sessionId: string;
  title: string;
  cwd: string;
  projectPath: string;
  sourcePath: string;
  sourceMtime: Date;
  sourceHash?: string;
  startedAt: Date;
  lastActiveAt: Date;
  messageCount: number;
  tags: string[];
}
