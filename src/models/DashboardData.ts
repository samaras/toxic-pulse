import { HealthScore } from "./HealthScore.js";
import { Alert } from "./Alert.js";
import { CommunityMetrics } from "./CommunityMetrics.js";

export interface DashboardData {
  health: HealthScore;
  alerts: Alert[];
  metrics: CommunityMetrics;
  lastUpdated: number;
}
