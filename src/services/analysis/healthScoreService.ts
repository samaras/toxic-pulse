import { HealthScore } from "../../models/HealthScore.js";
import { CommunityMetrics } from "../../models/CommunityMetrics.js";
import { HEALTH } from "../../config/constants.js";

/**
 * Derives a 0–100 health score from rolling community metrics.
 *
 * Formula (learner-friendly):
 *   score = (sentiment * 0.5) - (toxicity * 0.5)
 *   normalized to 0–100
 *
 * Both inputs are expected as 0.0–1.0 averages across recent posts.
 */
export function calculateHealthScore(metrics: CommunityMetrics): HealthScore {
  const sentimentComponent = metrics.positiveSentiment * 0.5;
  const toxicityPenalty    = metrics.toxicityScore     * 0.5;

  const raw   = sentimentComponent - toxicityPenalty;         // -0.5 to +0.5
  const score = Math.round(Math.max(0, Math.min(100, (raw + 0.5) * 100))); // 0–100

  let label: HealthScore["label"];
  if (score >= HEALTH.HEALTHY_MIN)      label = "Healthy";
  else if (score >= HEALTH.FAIR_MIN)    label = "Fair";
  else                                  label = "At Risk";

  return {
    overall:   score,
    sentiment: Math.round(metrics.positiveSentiment * 100),
    toxicity:  Math.round(metrics.toxicityScore * 100),
    label,
  };
}
