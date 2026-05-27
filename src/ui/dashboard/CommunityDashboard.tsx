import { Devvit } from "@devvit/public-api";
import { getMetrics, getHealth, getAlerts } from "../../storage/redisStore.js";
import type { HealthScore } from "../../models/HealthScore.js";
import type { Alert } from "../../models/Alert.js";
import type { CommunityMetrics } from "../../models/CommunityMetrics.js";

// ------------------------------------------------------------------
// Colour helpers
// ------------------------------------------------------------------

function healthColor(label: HealthScore["label"]): string {
  if (label === "Healthy")  return "#22c55e";
  if (label === "Fair")     return "#f59e0b";
  return "#ef4444";
}

function severityColor(severity: Alert["severity"]): string {
  if (severity === "high")   return "#ef4444";
  if (severity === "medium") return "#f59e0b";
  return "#6b7280";
}

function severityIcon(severity: Alert["severity"]): string {
  if (severity === "high")   return "🔴";
  if (severity === "medium") return "🟡";
  return "🔵";
}

// ------------------------------------------------------------------
// Main dashboard component
// ------------------------------------------------------------------

export const CommunityDashboard: Devvit.CustomPostComponent = (context) => {
  const subreddit = context.subredditName ?? "unknown";

  const { data, loading, error } = Devvit.useAsync(async () => {
    const [metrics, health, alerts] = await Promise.all([
      getMetrics(context.redis, subreddit),
      getHealth(context.redis, subreddit),
      getAlerts(context.redis, subreddit),
    ]);
    return { metrics, health, alerts };
  });

  // ------------------------------------------------------------------
  // Loading state
  // ------------------------------------------------------------------
  if (loading) {
    return (
      <vstack
        alignment="center middle"
        width="100%"
        height="100%"
        backgroundColor="#0f0f0f"
      >
        <text color="#ffffff" size="medium">Loading community data…</text>
      </vstack>
    );
  }

  // ------------------------------------------------------------------
  // Error state
  // ------------------------------------------------------------------
  if (error || !data) {
    return (
      <vstack
        alignment="center middle"
        width="100%"
        height="100%"
        backgroundColor="#0f0f0f"
      >
        <text color="#ef4444" size="medium">Could not load data.</text>
        <text color="#6b7280" size="small">Make sure a post has been created first.</text>
      </vstack>
    );
  }

  const { metrics, health, alerts } = data;

  // ------------------------------------------------------------------
  // Empty / no data yet
  // ------------------------------------------------------------------
  if (!metrics || !health) {
    return (
      <vstack
        alignment="center middle"
        width="100%"
        height="100%"
        backgroundColor="#0f0f0f"
        gap="small"
      >
        <text color="#ffffff" size="large" weight="bold">Community Pulse AI</text>
        <text color="#6b7280" size="medium">No data yet. Create a post to start analysis.</text>
      </vstack>
    );
  }

  // ------------------------------------------------------------------
  // Full dashboard
  // ------------------------------------------------------------------
  const color = healthColor(health.label);
  const recentAlerts = (alerts ?? []).slice(0, 3);

  return (
    <vstack
      width="100%"
      height="100%"
      backgroundColor="#0f0f0f"
      padding="medium"
      gap="medium"
    >
      {/* Header */}
      <hstack alignment="start middle" gap="small">
        <text color="#ffffff" size="xlarge" weight="bold">Community Pulse</text>
        <text color="#6b7280" size="small">r/{subreddit}</text>
      </hstack>

      {/* Health score card */}
      <vstack
        backgroundColor="#1a1a1a"
        cornerRadius="medium"
        padding="medium"
        gap="small"
        border="thin"
        borderColor={color}
      >
        <text color="#9ca3af" size="small" weight="bold">COMMUNITY HEALTH</text>
        <hstack alignment="start middle" gap="small">
          <text color={color} size="xxlarge" weight="bold">{health.overall}</text>
          <text color={color} size="large">/100</text>
          <spacer />
          <text
            color={color}
            size="medium"
            weight="bold"
          >
            {health.label}
          </text>
        </hstack>
        <hstack gap="large">
          <vstack gap="none">
            <text color="#9ca3af" size="xsmall">SENTIMENT</text>
            <text color="#22c55e" size="small" weight="bold">{health.sentiment}%</text>
          </vstack>
          <vstack gap="none">
            <text color="#9ca3af" size="xsmall">TOXICITY</text>
            <text color="#ef4444" size="small" weight="bold">{health.toxicity}%</text>
          </vstack>
          <vstack gap="none">
            <text color="#9ca3af" size="xsmall">POSTS ANALYZED</text>
            <text color="#ffffff" size="small" weight="bold">{metrics.totalPosts}</text>
          </vstack>
        </hstack>
      </vstack>

      {/* Alerts */}
      <vstack gap="small">
        <text color="#9ca3af" size="small" weight="bold">
          RECENT ALERTS ({recentAlerts.length})
        </text>

        {recentAlerts.length === 0 && (
          <vstack
            backgroundColor="#1a1a1a"
            cornerRadius="medium"
            padding="small"
          >
            <text color="#6b7280" size="small">No alerts. Community looks good ✓</text>
          </vstack>
        )}

        {recentAlerts.map((alert) => (
          <vstack
            key={alert.id}
            backgroundColor="#1a1a1a"
            cornerRadius="medium"
            padding="small"
            gap="none"
            border="thin"
            borderColor={severityColor(alert.severity)}
          >
            <hstack gap="small" alignment="start middle">
              <text size="small">{severityIcon(alert.severity)}</text>
              <text color="#ffffff" size="small" weight="bold" wrap>{alert.message}</text>
            </hstack>
            <text color="#6b7280" size="xsmall" wrap>{alert.recommendation}</text>
          </vstack>
        ))}
      </vstack>
    </vstack>
  );
};
