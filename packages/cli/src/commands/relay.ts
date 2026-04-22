import { Command } from "commander";
import { RelayDatabase, RelayService, type HandoffPacket, type RuntimeId } from "@relay-hub/core";

function collect(value: string, previous: string[] = []): string[] {
  previous.push(value);
  return previous;
}

function printPacket(packet?: HandoffPacket): void {
  if (!packet) {
    console.log("Current Packet: none");
    return;
  }

  console.table([
    { field: "task_summary", value: packet.task_summary },
    { field: "current_state", value: packet.current_state || "—" },
    { field: "constraints", value: packet.constraints.join("\n") || "—" },
    { field: "files_or_paths", value: packet.files_or_paths.join("\n") || "—" },
    { field: "previous_outputs", value: packet.previous_outputs.join("\n") || "—" },
    { field: "next_expected_output", value: packet.next_expected_output },
    { field: "operator_note", value: packet.operator_note || "—" },
  ]);
}

export function registerRelayCommand(program: Command): void {
  const relay = program
    .command("relay")
    .description("创建、推进与查看 Relay 接力任务");

  relay
    .command("new")
    .description("创建一个新的串行接力任务")
    .requiredOption("--goal <text>", "任务目标")
    .requiredOption("--route <runtimes>", "逗号分隔的 runtime 路由，例如 claude,codex,openclaw")
    .requiredOption("--step-output <text>", "为每一步声明预期输出，可重复传入", collect, [])
    .option("--constraint <text>", "补充约束条件，可重复传入", collect, [])
    .option("--file <path>", "补充初始文件或路径，可重复传入", collect, [])
    .option("--note <text>", "操作备注")
    .action(async (options: {
      goal: string;
      route: string;
      stepOutput: string[];
      constraint?: string[];
      file?: string[];
      note?: string;
    }) => {
      const db = RelayDatabase.create();
      const service = new RelayService(db);

      try {
        const detail = await service.createRelayJob({
          goal: options.goal,
          route: options.route.split(",").map((item) => item.trim()).filter(Boolean) as RuntimeId[],
          stepOutputs: options.stepOutput,
          constraints: options.constraint ?? [],
          filesOrPaths: options.file ?? [],
          operatorNote: options.note,
        });

        console.log("Created relay job.");
        console.log(`Job ID: ${detail.job.jobId}`);
        console.log(`Status: ${detail.job.status}`);
        console.log(`Current Step: ${detail.job.steps.find((step) => step.status === "in_progress")?.stepId ?? "—"}`);
        printPacket(detail.currentPacket);
      } finally {
        db.close();
      }
    });

  relay
    .command("next <jobId>")
    .description("完成当前步骤并推进到下一步")
    .requiredOption("--actual-output <text>", "当前步骤的实际输出")
    .option("--artifact <path>", "关联的 artifact 路径，可重复传入", collect, [])
    .option("--session <id>", "关联的 session id，可重复传入", collect, [])
    .option("--note <text>", "本次推进的操作备注")
    .action(async (jobId: string, options: {
      actualOutput: string;
      artifact?: string[];
      session?: string[];
      note?: string;
    }) => {
      const db = RelayDatabase.create();
      const service = new RelayService(db);

      try {
        const detail = await service.advanceRelayJob({
          jobId,
          actualOutput: options.actualOutput,
          artifactPaths: options.artifact ?? [],
          relatedSessionIds: options.session ?? [],
          operatorNote: options.note,
        });

        console.log(`Advanced relay job: ${detail.job.jobId}`);
        console.log(`Status: ${detail.job.status}`);
        console.log(`Current Step: ${detail.job.steps.find((step) => step.status === "in_progress")?.stepId ?? "—"}`);
        printPacket(detail.currentPacket);
      } finally {
        db.close();
      }
    });

  relay
    .command("show <jobId>")
    .description("查看某个 Relay 任务的摘要、步骤与当前交接包")
    .action(async (jobId: string) => {
      const db = RelayDatabase.create();
      const service = new RelayService(db);

      try {
        const detail = await service.getRelayJob(jobId);
        const summary = {
          jobId: detail.job.jobId,
          goal: detail.job.goal,
          status: detail.job.status,
          createdAt: detail.job.createdAt.toISOString(),
          updatedAt: detail.job.updatedAt.toISOString(),
          artifacts: detail.resolvedArtifacts.length,
          unresolvedArtifactPaths: detail.unresolvedArtifactPaths.length,
          relatedSessions: detail.relatedSessionIds.length,
        };

        console.log("Job Summary");
        console.table([summary]);

        console.log("Steps");
        console.table(detail.job.steps.map((step) => ({
          stepId: step.stepId,
          route: `${step.fromRuntime} -> ${step.toRuntime}`,
          status: step.status,
          expectedOutput: step.expectedOutput,
          actualOutput: step.actualOutput ?? "—",
          startedAt: step.startedAt?.toISOString() ?? "—",
          finishedAt: step.finishedAt?.toISOString() ?? "—",
        })));

        console.log("Current Packet");
        printPacket(detail.currentPacket);

        if (detail.job.status === "completed") {
          console.log("Completed Outputs");
          console.table(detail.job.steps.map((step) => ({
            stepId: step.stepId,
            actualOutput: step.actualOutput ?? "—",
          })));
        }
      } finally {
        db.close();
      }
    });
}
