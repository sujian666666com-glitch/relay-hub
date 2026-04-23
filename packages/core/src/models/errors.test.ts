import assert from "node:assert/strict";
import test from "node:test";
import {
  ERROR_CODES,
  FAILURE_STRATEGIES,
  RelayError,
  isValidErrorCode,
} from "./errors";

test("FAILURE_STRATEGIES 覆盖所有 5 种 FailureType", () => {
  assert.equal(FAILURE_STRATEGIES.user_error.retryable, false);
  assert.equal(FAILURE_STRATEGIES.runtime_unavailable.retryable, true);
  assert.equal(FAILURE_STRATEGIES.parse_failed.retryable, true);
  assert.equal(FAILURE_STRATEGIES.timeout.retryable, true);
  assert.equal(FAILURE_STRATEGIES.internal_error.requiresHuman, true);
});

test("isValidErrorCode 校验 RH-CATEGORY-NUMBER 格式", () => {
  assert.equal(isValidErrorCode("RH-TIMEOUT-001"), true);
  assert.equal(isValidErrorCode("RH-USER-002"), true);
  assert.equal(isValidErrorCode("RH-INTERNAL-100"), true);
  assert.equal(isValidErrorCode("rh-timeout-001"), false);
  assert.equal(isValidErrorCode("RH-XX"), false);
  assert.equal(isValidErrorCode("RUNTIME-001"), false);
});

test("RelayError 默认按策略推导 retryable", () => {
  const err = new RelayError({
    failureType: "timeout",
    errorCode: ERROR_CODES.TIMEOUT_STEP,
    message: "step timed out",
  });
  assert.equal(err.failureType, "timeout");
  assert.equal(err.errorCode, "RH-TIMEOUT-001");
  assert.equal(err.retryable, true);
  assert.equal(err.message, "step timed out");
});

test("RelayError JSON 序列化与反序列化对称", () => {
  const original = new RelayError({
    failureType: "user_error",
    errorCode: ERROR_CODES.USER_INVALID_INPUT,
    message: "bad input",
    cause: new Error("boom"),
  });
  const json = original.toJSON();
  assert.equal(json.failureType, "user_error");
  assert.equal(json.retryable, false);
  assert.equal(typeof json.cause, "string");
  const restored = RelayError.fromJSON(json);
  assert.equal(restored.errorCode, original.errorCode);
  assert.equal(restored.failureType, original.failureType);
  assert.equal(restored.message, original.message);
});

test("RelayError 拒绝非法 FailureType / 错误码", () => {
  assert.throws(
    () =>
      new RelayError({
        failureType: "something" as never,
        errorCode: ERROR_CODES.TIMEOUT_STEP,
        message: "x",
      }),
    /Invalid FailureType/,
  );
  assert.throws(
    () =>
      new RelayError({
        failureType: "timeout",
        errorCode: "INVALID",
        message: "x",
      }),
    /Invalid error code/,
  );
});
