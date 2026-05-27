# Community Pulse AI

> AI-powered community health dashboard for Reddit moderators — built with Devvit + Google Gemini.

---

## What it does

Every time a post is created in your subreddit, Community Pulse:

1. Sends the post to **Gemini 2.0 Flash** for **sentiment + toxicity analysis**
2. Updates a **rolling health score** (0–100) for the community
3. Generates **alerts** when toxicity spikes or sentiment drops
4. Displays everything in a live **moderator dashboard**

---

## Project structure (learner version)

```
src/
├── main.ts                          # App entry point, settings, menu action
├── config/
│   └── constants.ts                 # Redis keys, alert thresholds
├── models/                          # TypeScript interfaces
│   ├── Alert.ts
│   ├── CommunityMetrics.ts
│   ├── DashboardData.ts
│   └── HealthScore.ts
├── services/
│   ├── ai/
│   │   └── aiAnalysis.ts            # ← Core: Gemini API call (sentiment + toxicity)
│   ├── analysis/
│   │   └── healthScoreService.ts    # Derives 0–100 score from metrics
│   └── alerts/
│       └── alertGenerator.ts        # Creates Alert objects from analysis results
├── storage/
│   └── redisStore.ts                # All Redis read/write helpers
├── triggers/
│   └── postCreated.ts               # Fires on every new post
└── ui/
    └── dashboard/
        └── CommunityDashboard.tsx   # The moderator-facing UI
```

---

## Setup

### 1. Install Devvit CLI

```bash
npm install -g devvit
devvit login
```

### 2. Create a new app

```bash
devvit new community-pulse-ai
# copy these source files in
```

Or clone this repo and run:

```bash
npm install
```

### 3. Set your Anthropic API key

```bash
devvit upload
devvit settings set geminiApiKey
# paste your key when prompted
```

### 4. Playtest locally

```bash
devvit playtest r/your_test_subreddit
```

### 5. Create the dashboard

In your subreddit, open the **Mod Tools** menu and click:

> 📊 Create Community Pulse Dashboard

---

## Health score formula

```
score = (sentiment × 0.5) − (toxicity × 0.5)
normalized to 0–100
```

| Score  | Label   |
|--------|---------|
| 70–100 | Healthy |
| 40–69  | Fair    |
| 0–39   | At Risk |

---

## Redis keys used

| Key pattern                        | Contents              |
|------------------------------------|-----------------------|
| `community:{sub}:metrics`          | CommunityMetrics JSON |
| `community:{sub}:health`           | HealthScore JSON      |
| `community:{sub}:alerts`           | Alert[] JSON (cap 10) |
| `post-analysis:{postId}`           | Raw post text         |

---

## Extending this (post-hackathon)

- Add `CommentCreate` trigger for comment-level analysis
- Add a `scheduler/hourlyAnalyzer.ts` for trend detection
- Add topic clustering using embeddings + cosine similarity
- Add duplicate post detection

---

## Built with

- [Devvit](https://developers.reddit.com/docs/devvit) — Reddit developer platform
- [Anthropic Claude API](https://docs.anthropic.com) — sentiment & toxicity analysis
- TypeScript, Redis (via Devvit)
