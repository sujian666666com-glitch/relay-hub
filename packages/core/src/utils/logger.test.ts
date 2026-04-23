import assert from "node:assert/strict";
import test from "node:test";
import { Logger, resetLogSink, setLogLevel, setLogSink, type StructuredLogEntry } from "./logger";

function withCapture(fn: (collected: StructuredLogEntry[]) => void): void {
  const collected: StructuredLogEntry[] = [];
  setLogSink((entry) => collected.push(entry));
  try {
    fn(collected);
  } finally {
    resetLogSink();
    setLogLevel("info");
  }
}

test("Logger.create 基本字段与默认 service 注入", () => {
  withCapture((logs) => {
    const log = Logger.create({ service: "relay-service" });
    log.info("hello");
    assert.equal(logs.length, 1);
    assert.equal(logs[0]!.service, "relay-service");
    assert.equal(logs[0]!.level, "info");
    assert.equal(logs[0]!.message, "hello");
    assert.match(logs[0]!.timestamp, /T.*Z$/);
  });
});

test("Logger 自动注入 traceId/spanId/jobId 上下文", () => {
  withCapture((logs) => {
    const log = Logger.create({
      service: "indexer",
      traceId: "trace-1",
      spanId: "span-1",
      jobId: "job-1",
    });
    log.warn("syncing");
    assert.equal(logs[0]!.traceId, "trace-1");
    assert.equal(logs[0]!.spanId, "span-1");
    assert.equal(logs[0]!.jobId, "job-1");
  });
});

test("Logger.child 合并上下文，不污染父 logger", () => {
  withCapture((logs) => {
    const parent = Logger.create({ service: "relay-service", traceId: "t1" });
    const child = parent.child({ stepId: "step-1" });
    child.error("boom", { errorCode: "RH-TIMEOUT-001", result: "failure" });
    parent.info("parent only");

    assert.equal(logs[0]!.stepId, "step-1");
    assert.equal(logs[0]!.errorCode, "RH-TIMEOUT-001");
    assert.equal(logs[0]!.result, "failure");
    assert.equal(logs[0]!.traceId, "t1");
    assert.equal(logs[1]!.stepId, undefined);
  });
});

test("Logger 按 setLogLevel 过滤低级别日志", () => {
  withCapture((logs) => {
    setLogLevel("warn");
    const log = Logger.create({ service: "monitor" });
    log.debug("hidden");
    log.info("hidden");
    log.warn("kept");
    log.error("kept");
    assert.equal(logs.length, 2);
    assert.equal(logs[0]!.message, "kept");
  });
});
