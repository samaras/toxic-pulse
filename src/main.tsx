import { Devvit } from "@devvit/public-api";

// Enable required plugins
Devvit.configure({
  redditAPI: true,
  redis: true,
  http: true, // Required for the Gemini API fetch calls
});

// Register triggers
import "./triggers/postCreated.js";

// Register dashboard UI
import { CommunityDashboard } from "./ui/dashboard/CommunityDashboard.js";

// ------------------------------------------------------------------
// App settings  (set via `devvit settings set` or the mod settings UI)
// ------------------------------------------------------------------
Devvit.addSettings([
  {
    name: "geminiApiKey",
    label: "Gemini API Key",
    type: "string",
    isSecret: true,
    scope: "app",
  },
]);

// ------------------------------------------------------------------
// Custom post type — the dashboard lives here
// ------------------------------------------------------------------
Devvit.addCustomPostType({
  name: "Toxic Pulse Dashboard",
  description: "AI-powered toxicity monitor",
  render: CommunityDashboard,
});

// ------------------------------------------------------------------
// Menu action — lets mods create a dashboard post in one click
// ------------------------------------------------------------------
Devvit.addMenuItem({
  label: "📊 Create Toxic Pulse Dashboard",
  location: "subreddit",
  forUserType: "moderator",

  async onPress(_event, context) {
    const subreddit = await context.reddit.getCurrentSubreddit();

    await context.reddit.submitPost({
      subredditName: subreddit.name,
      title: "Toxic Pulse — Toxicity Dashboard",
      type: "Toxic Pulse Dashboard",
      preview: (
        <vstack alignment="center middle" width="100%" height="100%" backgroundColor="#0f0f0f">
          <text color="#ffffff" size="large">Loading dashboard…</text>
        </vstack>
      ),
    });

    context.ui.showToast("Dashboard post created!");
  },
});

export default Devvit;