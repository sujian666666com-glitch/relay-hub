import { FAILURE_TYPES, type FailureType } from "./relay";

export interface FailureStrategy {
  /** 是否可由 retry 引擎自动重试 */
  retryable: boolean;
  /** 是否需要人工介入 */
  requiresHuman: boolean;
  /** 推荐的最大自动重试次数（仅作为默认策略，可被 step 自身 retryPolicy 覆盖） */
  defaultMaxRetries: number;
}

/**
 * Phase 4 失败类型分层默认策略。
 * - user_error：参数/输入错误，不重试，需用户修正。
 * - runtime_unavailable：runtime 不可达/崩溃，可重试。
 * - parse_failed：解析 adapter 输出失败，有限重试。
 * - timeout：超时，可重试（结合退避）。
 * - internal_error：系统内部错误，需人工介入。
 */
export const FAILURE_STRATEGIES: Record<FailureType, FailureStrategy> = {
  user_error: { retryable: false, requiresHuman: false, defaultMaxRetries: 0 },
  runtime_unavailable: { retryable: true, requiresHuman: false, defaultMaxRetries: 3 },
  parse_failed: { retryable: true, requiresHuman: false, defaultMaxRetries: 2 },
  timeout: { retryable: true, requiresHuman: false, defaultMaxRetries: 3 },
  internal_error: { retryable: false, requiresHuman: true, defaultMaxRetries: 0 },
};

const ERROR_CODE_PATTERN = /^RH-[A-Z_]+-[0-9]{3,}$/;

export function isValidErrorCode(code: string): boolean {
  return ERROR_CODE_PATTERN.test(code);
}

export interface RelayErrorJSON {
  name: "RelayError";
  failureType: FailureType;
  errorCode: string;
  message: string;
  retryable: boolean;
  cause?: string;
}

/**
 * Phase 4 统一的 relay 失败异常。
 * 错误码格式：`RH-{CATEGORY}-{NUMBER}`，例如 `RH-TIMEOUT-001`。
 */
export class RelayError extends Error {
  readonly failureType: FailureType;
  readonly errorCode: string;
  readonly retryable: boolean;
  readonly cause?: unknown;

  constructor(input: {
    failureType: FailureType;
    errorCode: string;
    message: string;
    retryable?: boolean;
    cause?: unknown;
  }) {
    super(input.message);
    this.name = "RelayError";
    if (!FAILURE_TYPES.includes(input.failureType)) {
      throw new Error(`Invalid FailureType: ${input.failureType}`);
    }
    if (!isValidErrorCode(input.errorCode)) {
      throw new Error(`Invalid error code (expected RH-CATEGORY-NUMBER): ${input.errorCode}`);
    }
    this.failureType = input.failureType;
    this.errorCode = input.errorCode;
    this.retryable = input.retryable ?? FAILURE_STRATEGIES[input.failureType].retryable;
    this.cause = input.cause;
  }

  toJSON(): RelayErrorJSON {
    return {
      name: "RelayError",
      failureType: this.failureType,
      errorCode: this.errorCode,
      message: this.message,
      retryable: this.retryable,
      cause: this.cause === undefined ? undefined : String(this.cause),
    };
  }

  static fromJSON(input: RelayErrorJSON): RelayError {
    return new RelayError({
      failureType: input.failureType,
      errorCode: input.errorCode,
      message: input.message,
      retryable: input.retryable,
      cause: input.cause,
    });
  }
}

/** 常用错误码常量集合（按 FailureType 分组）。可被服务层逐步扩充。 */
export const ERROR_CODES = {
  USER_INVALID_ROUTE:        "RH-USER-001",
  USER_INVALID_INPUT:        "RH-USER-002",
  RUNTIME_UNAVAILABLE:       "RH-RUNTIME-001",
  RUNTIME_PROCESS_CRASHED:   "RH-RUNTIME-002",
  PARSE_HANDOFF_FAILED:      "RH-PARSE-001",
  PARSE_OUTPUT_INVALID:      "RH-PARSE-002",
  TIMEOUT_STEP:              "RH-TIMEOUT-001",
  TIMEOUT_JOB:               "RH-TIMEOUT-002",
  INTERNAL_DB_FAILURE:       "RH-INTERNAL-001",
  INTERNAL_UNEXPECTED:       "RH-INTERNAL-002",
} as const;

export type RelayErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
