// Redis key prefixes
export const KEYS = {
  metrics: (sub: string) => `community:${sub}:metrics`,
  health:  (sub: string) => `community:${sub}:health`,
  alerts:  (sub: string) => `community:${sub}:alerts`,
  rawPost: (postId: string) => `post-analysis:${postId}`,
} as const;

// Health score thresholds
export const HEALTH = {
  HEALTHY_MIN: 70,
  FAIR_MIN: 40,
} as const;

// Alert thresholds
export const ALERT = {
  TOXICITY_HIGH: 0.7,
  TOXICITY_MEDIUM: 0.4,
  SENTIMENT_LOW: 0.3,
} as const;

// Max alerts stored per subreddit
export const MAX_ALERTS = 10;
