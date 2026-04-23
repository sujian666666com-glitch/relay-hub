import type { RuntimeId } from "../models/runtime";

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface StructuredLogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  traceId?: string;
  spanId?: string;
  jobId?: string;
  stepId?: string;
  runtime?: RuntimeId;
  operation?: string;
  result?: "success" | "failure";
  errorCode?: string;
  durationMs?: number;
  service: string;
  metadata?: Record<string, unknown>;
}

export interface LoggerContext {
  service: string;
  traceId?: string;
  spanId?: string;
  jobId?: string;
  stepId?: string;
  runtime?: RuntimeId;
}

export type LogSink = (entry: StructuredLogEntry) => void;

const DEFAULT_SINK: LogSink = (entry) => {
  process.stderr.write(`${JSON.stringify(entry)}\n`);
};

let activeSink: LogSink = DEFAULT_SINK;

export function setLogSink(sink: LogSink): void {
  activeSink = sink;
}

export function resetLogSink(): void {
  activeSink = DEFAULT_SINK;
}

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

let minLevel: LogLevel = (process.env.RELAY_HUB_LOG_LEVEL as LogLevel | undefined) ?? "info";

export function setLogLevel(level: LogLevel): void {
  minLevel = level;
}

export class Logger {
  private constructor(private readonly ctx: LoggerContext) {}

  static create(ctx: LoggerContext): Logger {
    return new Logger(ctx);
  }

  child(extra: Partial<LoggerContext>): Logger {
    return new Logger({ ...this.ctx, ...extra });
  }

  debug(message: string, data?: Partial<StructuredLogEntry>): void {
    this.emit("debug", message, data);
  }

  info(message: string, data?: Partial<StructuredLogEntry>): void {
    this.emit("info", message, data);
  }

  warn(message: string, data?: Partial<StructuredLogEntry>): void {
    this.emit("warn", message, data);
  }

  error(message: string, data?: Partial<StructuredLogEntry>): void {
    this.emit("error", message, data);
  }

  private emit(level: LogLevel, message: string, data?: Partial<StructuredLogEntry>): void {
    if (LEVEL_RANK[level] < LEVEL_RANK[minLevel]) {
      return;
    }
    const entry: StructuredLogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      service: this.ctx.service,
      traceId: data?.traceId ?? this.ctx.traceId,
      spanId: data?.spanId ?? this.ctx.spanId,
      jobId: data?.jobId ?? this.ctx.jobId,
      stepId: data?.stepId ?? this.ctx.stepId,
      runtime: data?.runtime ?? this.ctx.runtime,
      operation: data?.operation,
      result: data?.result,
      errorCode: data?.errorCode,
      durationMs: data?.durationMs,
      metadata: data?.metadata,
    };
    activeSink(entry);
  }
}
