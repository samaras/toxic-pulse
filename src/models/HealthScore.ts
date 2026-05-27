export interface HealthScore {
  overall: number;  // 0–100
  toxicity: number; // raw 0–100 (lower = better)
  sentiment: number; // raw 0–100 (higher = better)
  label: "Healthy" | "Fair" | "At Risk";
}
