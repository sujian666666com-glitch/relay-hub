const baseUrl = process.argv[2] ?? "http://localhost:8888";

const pageChecks = [
  { path: "/", expectedTexts: ["Dashboard", "仪表盘"] },
  { path: "/dashboard", expectedTexts: ["Dashboard", "仪表盘"] },
  { path: "/sessions", expectedTexts: ["Sessions", "会话"] },
  { path: "/artifacts", expectedTexts: ["Artifacts", "资产"] },
  { path: "/monitor", expectedTexts: ["System Monitor", "系统监控"] },
  { path: "/relay", expectedTexts: ["Relay Jobs", "接力任务"] },
  { path: "/providers", expectedTexts: ["Provider Switch", "供应商切换"] },
  { path: "/analytics", expectedTexts: ["Analytics", "分析"] },
];

const apiChecks = [
  {
    path: "/api/runtimes",
    validate(payload) {
      return Array.isArray(payload) && payload.length === 4;
    },
    errorMessage: "应返回 4 个 runtime 快照",
  },
  {
    path: "/api/sessions",
    validate(payload) {
      return Array.isArray(payload) && payload.every((item) => (
        item
        && isParsableDate(item.startedAt)
        && isParsableDate(item.lastActiveAt)
        && isParsableDate(item.sourceMtime)
      ));
    },
    errorMessage: "应返回 session 数组，且时间字段必须可解析",
  },
  {
    path: "/api/artifacts",
    validate(payload) {
      return Array.isArray(payload) && payload.every((item) => (
        item
        && isParsableDate(item.createdAt)
        && isParsableDate(item.mtime)
        && (item.lastUsedAt === undefined || isParsableDate(item.lastUsedAt))
      ));
    },
    errorMessage: "应返回 artifact 数组，且时间字段必须可解析",
  },
  {
    path: "/api/monitor",
    validate(payload) {
      return Boolean(payload) && Array.isArray(payload.runtimes) && Array.isArray(payload.events);
    },
    errorMessage: "应返回 runtimes/events 结构",
  },
  {
    path: "/api/relay",
    validate(payload) {
      return Array.isArray(payload) && payload.every((item) => (
        item
        && typeof item.jobId === "string"
        && typeof item.goal === "string"
        && typeof item.status === "string"
        && isParsableDate(item.createdAt)
        && isParsableDate(item.updatedAt)
        && typeof item.totalSteps === "number"
        && typeof item.completedSteps === "number"
      ));
    },
    errorMessage: "应返回 relay job summary 数组，且时间字段必须可解析",
  },
  {
    path: "/api/analytics",
    validate(payload) {
      return Boolean(payload) && typeof payload === "object";
    },
    errorMessage: "应返回 analytics 对象",
  },
  {
    path: "/api/providers",
    validate(payload) {
      return Boolean(payload) && Array.isArray(payload.providers) && Array.isArray(payload.presets);
    },
    errorMessage: "应返回 providers/presets 结构",
  },
];

function isParsableDate(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

async function fetchText(path) {
  const response = await fetchWithRetry(path);
  if (!response.ok) {
    throw new Error(`${path} 返回 ${response.status}`);
  }

  return response.text();
}

async function fetchJson(path) {
  const response = await fetchWithRetry(path);
  if (!response.ok) {
    throw new Error(`${path} 返回 ${response.status}`);
  }

  return response.json();
}

async function fetchWithRetry(path, attempts = 3) {
  let lastResponse;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const response = await fetch(new URL(path, baseUrl));
    lastResponse = response;
    if (response.ok) {
      return response;
    }

    if (attempt < attempts) {
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }

  return lastResponse;
}

async function runPageChecks() {
  for (const check of pageChecks) {
    const html = await fetchText(check.path);
    if (!check.expectedTexts.some((expectedText) => html.includes(expectedText))) {
      throw new Error(`${check.path} 未包含任一预期文案: ${check.expectedTexts.join(" / ")}`);
    }

    console.log(`PASS page ${check.path}`);
  }
}

async function runApiChecks() {
  for (const check of apiChecks) {
    const payload = await fetchJson(check.path);
    if (!check.validate(payload)) {
      throw new Error(`${check.path} 校验失败: ${check.errorMessage}`);
    }

    console.log(`PASS api ${check.path}`);
  }
}

async function main() {
  console.log(`Smoke checking ${baseUrl}`);
  await runPageChecks();
  await runApiChecks();
  console.log("Smoke check passed.");
}

main().catch((error) => {
  console.error(`Smoke check failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
