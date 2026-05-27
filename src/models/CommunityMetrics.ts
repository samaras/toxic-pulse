export interface CommunityMetrics {
  subreddit: string;
  totalPosts: number;
  totalComments: number;
  positiveSentiment: number;
  negativeSentiment: number;
  toxicityScore: number;
  engagementScore: number;
  timestamp: number;
}
