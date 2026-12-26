import type { BaseEntity } from "@/types";

export type RepairStatus =
  | "received"
  | "diagnosing"
  | "awaiting_parts"
  | "in_repair"
  | "ready"
  | "completed";

export interface RepairTicket extends BaseEntity {
  ticketNumber: string;
  customerName: string;
  deviceType: string;
  issueSummary: string;
  status: RepairStatus;
  estimatedCost?: number;
}
