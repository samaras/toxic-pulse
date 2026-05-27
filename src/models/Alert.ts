export interface Alert {
  id: string;
  severity: "low" | "medium" | "high";
  type: "toxicity" | "sentiment" | "engagement";
  message: string;
  recommendation: string;
  createdAt: number;
}
