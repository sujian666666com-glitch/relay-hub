import { Command } from "commander";
import {
  ProviderService,
  RelayDatabase,
  type ProviderApiFormat,
  type ProviderRuntimeTarget,
} from "@relay-hub/core";

function parseTargets(value?: string): ProviderRuntimeTarget[] | undefined {
  if (!value) {
    return undefined;
  }
  return value.split(",").map((item) => item.trim()).filter(Boolean) as ProviderRuntimeTarget[];
}

function printJson(value: unknown): void {
  console.log(JSON.stringify(value, null, 2));
}

export function registerProvidersCommand(program: Command): void {
  const providers = program
    .command("providers")
    .description("管理供应商档案并切换 Codex / Claude / OpenClaw live 配置");

  providers
    .command("list")
    .description("列出供应商档案")
    .action(() => {
      const db = RelayDatabase.create();
      const service = new ProviderService(db);
      try {
        printJson({ providers: service.listProviders(), active: service.activeBindings() });
      } finally {
        db.close();
      }
    });

  providers
    .command("presets")
    .description("列出内置供应商预设")
    .action(() => {
      const db = RelayDatabase.create();
      const service = new ProviderService(db);
      try {
        printJson(service.presets());
      } finally {
        db.close();
      }
    });

  providers
    .command("add")
    .description("新增或更新供应商")
    .option("--id <id>", "供应商 ID")
    .option("--preset <id>", "从内置预设创建")
    .requiredOption("--name <name>", "供应商名称")
    .requiredOption("--base-url <url>", "API Base URL")
    .requiredOption("--api-key <key>", "API Key")
    .requiredOption("--model <model>", "默认模型")
    .option("--api-format <format>", "anthropic | openai_chat | openai_responses", "openai_responses")
    .option("--category <category>", "分类", "custom")
    .option("--runtimes <ids>", "逗号分隔：codex,claude,openclaw")
    .option("--notes <text>", "备注", "")
    .action((options: {
      id?: string;
      preset?: string;
      name: string;
      baseUrl: string;
      apiKey: string;
      model: string;
      apiFormat: ProviderApiFormat;
      category: string;
      runtimes?: string;
      notes: string;
    }) => {
      const db = RelayDatabase.create();
      const service = new ProviderService(db);
      try {
        const input = {
          id: options.id,
          name: options.name,
          baseUrl: options.baseUrl,
          apiKey: options.apiKey,
          model: options.model,
          apiFormat: options.apiFormat,
          category: options.category,
          runtimeTargets: parseTargets(options.runtimes),
          notes: options.notes,
        };
        const provider = options.preset
          ? service.createFromPreset(options.preset, options.apiKey, input)
          : service.upsertProvider(input);
        printJson(provider);
      } finally {
        db.close();
      }
    });

  providers
    .command("preview <providerId>")
    .description("预览切换供应商会修改的 live 配置")
    .option("--runtimes <ids>", "逗号分隔：codex,claude,openclaw")
    .action((providerId: string, options: { runtimes?: string }) => {
      const db = RelayDatabase.create();
      const service = new ProviderService(db);
      try {
        printJson(service.preview(providerId, parseTargets(options.runtimes)));
      } finally {
        db.close();
      }
    });

  providers
    .command("apply <providerId>")
    .description("确认切换供应商并写回 live 配置")
    .option("--runtimes <ids>", "逗号分隔：codex,claude,openclaw")
    .option("--confirm", "必须显式确认才允许写真实配置")
    .action((providerId: string, options: { runtimes?: string; confirm?: boolean }) => {
      if (!options.confirm) {
        console.error("Refusing to write live configs without --confirm. Run providers preview first.");
        process.exit(1);
      }
      const db = RelayDatabase.create();
      const service = new ProviderService(db);
      try {
        printJson(service.apply(providerId, parseTargets(options.runtimes)));
      } finally {
        db.close();
      }
    });

  providers
    .command("history")
    .description("查看供应商切换历史和备份")
    .action(() => {
      const db = RelayDatabase.create();
      const service = new ProviderService(db);
      try {
        printJson({ history: service.listHistory(), backups: service.listBackups() });
      } finally {
        db.close();
      }
    });

  providers
    .command("restore <backupId>")
    .description("从备份恢复某个 live 配置文件")
    .option("--confirm", "必须显式确认才允许恢复真实配置")
    .action((backupId: string, options: { confirm?: boolean }) => {
      if (!options.confirm) {
        console.error("Refusing to restore live config without --confirm.");
        process.exit(1);
      }
      const db = RelayDatabase.create();
      const service = new ProviderService(db);
      try {
        printJson(service.restoreBackup(backupId));
      } finally {
        db.close();
      }
    });
}
