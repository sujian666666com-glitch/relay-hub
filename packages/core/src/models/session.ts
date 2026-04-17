import type { RuntimeId } from "./runtime";

export interface SessionSummary {
  sourceRuntime: RuntimeId;
  sessionId: string;
  title: string;
  cwd: string;
  projectPath: string;
  startedAt: Date;
  lastActiveAt: Date;
  messageCount: number;
  tags: string[];
}
