const baseUrl = process.argv[2] ?? "http://localhost:8888";

const pageChecks = [
  { path: "/", expectedText: "Dashboard" },
  { path: "/dashboard", expectedText: "Dashboard" },
  { path: "/sessions", expectedText: "Sessions" },
  { path: "/artifacts", expectedText: "Artifacts" },
  { path: "/monitor", expectedText: "System Monitor" },
  { path: "/relay", expectedText: "Relay Jobs" },
  { path: "/analytics", expectedText: "Analytics" },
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
      return Array.isArray(payload);
    },
    errorMessage: "应返回 session 数组",
  },
  {
    path: "/api/artifacts",
    validate(payload) {
      return Array.isArray(payload);
    },
    errorMessage: "应返回 artifact 数组",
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
      return Array.isArray(payload);
    },
    errorMessage: "应返回 relay job 数组",
  },
  {
    path: "/api/analytics",
    validate(payload) {
      return Boolean(payload) && typeof payload === "object";
    },
    errorMessage: "应返回 analytics 对象",
  },
];

async function fetchText(path) {
  const response = await fetch(new URL(path, baseUrl));
  if (!response.ok) {
    throw new Error(`${path} 返回 ${response.status}`);
  }

  return response.text();
}

async function fetchJson(path) {
  const response = await fetch(new URL(path, baseUrl));
  if (!response.ok) {
    throw new Error(`${path} 返回 ${response.status}`);
  }

  return response.json();
}

async function runPageChecks() {
  for (const check of pageChecks) {
    const html = await fetchText(check.path);
    if (!html.includes(check.expectedText)) {
      throw new Error(`${check.path} 未包含预期文案: ${check.expectedText}`);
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
