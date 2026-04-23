import { randomBytes } from "node:crypto";

export type SpanStatus = "ok" | "error";

export type SpanAttributeValue = string | number | boolean;

export interface SpanEvent {
  timestamp: Date;
  name: string;
  attributes: Record<string, SpanAttributeValue>;
}

export interface TraceContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  operationName: string;
  serviceName: string;
  startTime: Date;
  endTime?: Date;
  status: SpanStatus;
  attributes: Record<string, SpanAttributeValue>;
  events: SpanEvent[];
}

const TRACE_ID_BYTES = 16;
const SPAN_ID_BYTES = 8;

export function generateTraceId(): string {
  return randomBytes(TRACE_ID_BYTES).toString("hex");
}

export function generateSpanId(): string {
  return randomBytes(SPAN_ID_BYTES).toString("hex");
}

export function createSpan(
  traceId: string,
  parentSpanId: string | undefined,
  operationName: string,
  serviceName: string,
): TraceContext {
  return {
    traceId,
    spanId: generateSpanId(),
    parentSpanId,
    operationName,
    serviceName,
    startTime: new Date(),
    status: "ok",
    attributes: {},
    events: [],
  };
}

export class SpanBuilder {
  private readonly span: TraceContext;

  constructor(span: TraceContext) {
    this.span = span;
  }

  setAttribute(key: string, value: SpanAttributeValue): this {
    this.span.attributes[key] = value;
    return this;
  }

  addEvent(name: string, attributes: Record<string, SpanAttributeValue> = {}): this {
    this.span.events.push({
      timestamp: new Date(),
      name,
      attributes,
    });
    return this;
  }

  setStatus(status: SpanStatus): this {
    this.span.status = status;
    return this;
  }

  end(endTime: Date = new Date()): TraceContext {
    this.span.endTime = endTime;
    return this.span;
  }

  context(): TraceContext {
    return this.span;
  }
}

export function startSpan(
  traceId: string,
  parentSpanId: string | undefined,
  operationName: string,
  serviceName: string,
): SpanBuilder {
  return new SpanBuilder(createSpan(traceId, parentSpanId, operationName, serviceName));
}
