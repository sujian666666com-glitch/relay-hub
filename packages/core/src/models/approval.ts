import type { HandoffPacket } from "./relay";

export const APPROVAL_STATUSES = ["pending", "approved", "rejected", "edited"] as const;

export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];

export interface ApprovalRequest {
  approvalId: string;
  jobId: string;
  stepId: string;
  requestedAt: Date;
  resolvedAt?: Date;
  status: ApprovalStatus;
  requestReason: string;
  reviewerNote?: string;
  originalPacket: HandoffPacket;
  editedPacket?: HandoffPacket;
}

export interface FeedbackPacket {
  fromApprovalId: string;
  reason: string;
  suggestions: string[];
  rejectedFields: string[];
}
