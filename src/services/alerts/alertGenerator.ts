import { Alert } from "../../models/Alert.js";
import { AnalysisResult } from "../ai/aiAnalysis.js";
import { ALERT } from "../../config/constants.js";

/**
 * Generates zero or more alerts from a single post's analysis result.
 * Kept simple: one check per concern.
 */
export function generateAlerts(result: AnalysisResult, postTitle: string): Alert[] {
  const alerts: Alert[] = [];
  const now = Date.now();

  // --- Toxicity check ---
  if (result.toxicity >= ALERT.TOXICITY_HIGH) {
    alerts.push({
      id: `alert-${now}-tox-high`,
      severity: "high",
      type: "toxicity",
      message: `High toxicity detected in: "${postTitle.slice(0, 60)}"`,
      recommendation: "Review immediately. Consider removing or locking the post.",
      createdAt: now,
    });
  } else if (result.toxicity >= ALERT.TOXICITY_MEDIUM) {
    alerts.push({
      id: `alert-${now}-tox-med`,
      severity: "medium",
      type: "toxicity",
      message: `Moderate toxicity in: "${postTitle.slice(0, 60)}"`,
      recommendation: "Monitor comments. Warn users if escalation continues.",
      createdAt: now,
    });
  }

  // --- Sentiment check ---
  if (result.sentiment <= ALERT.SENTIMENT_LOW) {
    alerts.push({
      id: `alert-${now}-sent`,
      severity: "low",
      type: "sentiment",
      message: `Negative sentiment post: "${postTitle.slice(0, 60)}"`,
      recommendation: "Keep an eye on community mood. No action needed yet.",
      createdAt: now,
    });
  }

  return alerts;
}
