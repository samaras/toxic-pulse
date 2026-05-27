import { RedisClient } from "@devvit/public-api";
import { CommunityMetrics } from "../models/CommunityMetrics.js";
import { HealthScore } from "../models/HealthScore.js";
import { Alert } from "../models/Alert.js";
import { KEYS, MAX_ALERTS } from "../config/constants.js";

// ------------------------------------------------------------------
// Metrics
// ------------------------------------------------------------------

export async function getMetrics(
  redis: RedisClient,
  subreddit: string
): Promise<CommunityMetrics | null> {
  const raw = await redis.get(KEYS.metrics(subreddit));
  return raw ? JSON.parse(raw) : null;
}

export async function saveMetrics(
  redis: RedisClient,
  subreddit: string,
  metrics: CommunityMetrics
): Promise<void> {
  await redis.set(KEYS.metrics(subreddit), JSON.stringify(metrics));
}

// ------------------------------------------------------------------
// Health
// ------------------------------------------------------------------

export async function getHealth(
  redis: RedisClient,
  subreddit: string
): Promise<HealthScore | null> {
  const raw = await redis.get(KEYS.health(subreddit));
  return raw ? JSON.parse(raw) : null;
}

export async function saveHealth(
  redis: RedisClient,
  subreddit: string,
  health: HealthScore
): Promise<void> {
  await redis.set(KEYS.health(subreddit), JSON.stringify(health));
}

// ------------------------------------------------------------------
// Alerts  (kept as a capped list)
// ------------------------------------------------------------------

export async function getAlerts(
  redis: RedisClient,
  subreddit: string
): Promise<Alert[]> {
  const raw = await redis.get(KEYS.alerts(subreddit));
  return raw ? JSON.parse(raw) : [];
}

export async function appendAlerts(
  redis: RedisClient,
  subreddit: string,
  newAlerts: Alert[]
): Promise<void> {
  if (newAlerts.length === 0) return;

  const existing = await getAlerts(redis, subreddit);
  const merged   = [...newAlerts, ...existing].slice(0, MAX_ALERTS); // newest first, cap at MAX
  await redis.set(KEYS.alerts(subreddit), JSON.stringify(merged));
}

// ------------------------------------------------------------------
// Raw post (for debugging / future use)
// ------------------------------------------------------------------

export async function saveRawPost(
  redis: RedisClient,
  postId: string,
  text: string
): Promise<void> {
  await redis.set(KEYS.rawPost(postId), text);
}
