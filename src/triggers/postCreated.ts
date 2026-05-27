import { Devvit } from "@devvit/public-api";
import { analyzePost } from "../services/ai/aiAnalysis.js";
import { generateAlerts } from "../services/alerts/alertGenerator.js";
import { calculateHealthScore } from "../services/analysis/healthScoreService.js";
import {
  getMetrics,
  saveMetrics,
  saveHealth,
  appendAlerts,
  saveRawPost,
} from "../storage/redisStore.js";
import type { CommunityMetrics } from "../models/CommunityMetrics.js";

Devvit.addTrigger({
  event: "PostCreate",

  async onEvent(event, context) {
    const post      = event.post;
    const subreddit = event.subreddit?.name ?? "unknown";
    const apiKey    = await context.settings.get<string>("geminiApiKey") ?? "";

    if (!apiKey) {
      console.error("[CommunityPulse] No Gemini API key configured.");
      return;
    }

    // 1. Store raw text
    await saveRawPost(
      context.redis,
      post.id,
      `${post.title}\n${post.body ?? ""}`
    );

    // 2. Analyse with Gemini
    let result;
    try {
      result = await analyzePost(post.title, post.body ?? "", apiKey);
    } catch (err) {
      console.error("[CommunityPulse] AI analysis failed:", err);
      return;
    }

    // 3. Update rolling metrics (simple running average)
    const existing = await getMetrics(context.redis, subreddit);

    const n = (existing?.totalPosts ?? 0) + 1;

    const metrics: CommunityMetrics = {
      subreddit,
      totalPosts:        n,
      totalComments:     existing?.totalComments ?? 0,
      positiveSentiment: rollingAvg(existing?.positiveSentiment ?? 0, result.sentiment,     n),
      negativeSentiment: rollingAvg(existing?.negativeSentiment ?? 1, 1 - result.sentiment, n),
      toxicityScore:     rollingAvg(existing?.toxicityScore     ?? 0, result.toxicity,       n),
      engagementScore:   existing?.engagementScore ?? 0.5,
      timestamp:         Date.now(),
    };

    await saveMetrics(context.redis, subreddit, metrics);

    // 4. Recalculate health score
    const health = calculateHealthScore(metrics);
    await saveHealth(context.redis, subreddit, health);

    // 5. Generate and store alerts
    const newAlerts = generateAlerts(result, post.title);
    await appendAlerts(context.redis, subreddit, newAlerts);

    console.log(
      `[CommunityPulse] Processed post "${post.title}" | ` +
      `sentiment=${result.sentiment.toFixed(2)} toxicity=${result.toxicity.toFixed(2)} ` +
      `health=${health.overall} (${health.label})`
    );
  },
});

// Simple incremental running average
function rollingAvg(prev: number, newVal: number, n: number): number {
  return (prev * (n - 1) + newVal) / n;
}
